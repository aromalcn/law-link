-- LawLink Database Schema

-- 1. Profiles table (extends Supabase Auth)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  avatar_url TEXT,
  role TEXT CHECK (role IN ('USER', 'LAWYER', 'ADMIN')) DEFAULT 'USER',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Lawyer Profiles (additional info for lawyers)
CREATE TABLE lawyers (
  id UUID REFERENCES profiles(id) ON DELETE CASCADE PRIMARY KEY,
  specialty TEXT, -- Made nullable for initialization
  experience_years INTEGER DEFAULT 0,
  hourly_rate NUMERIC(10, 2) DEFAULT 0,
  bio TEXT,
  location TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  bar_id TEXT, -- Added for verification
  verification_status TEXT CHECK (verification_status IN ('PENDING', 'APPROVED', 'REJECTED', 'NONE')) DEFAULT 'NONE',
  verification_submitted_at TIMESTAMPTZ,
  document_url TEXT, -- URL to professional license/ID
  rating NUMERIC(3, 2) DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Note: To enable document uploads, run this SQL to create the bucket:
INSERT INTO storage.buckets (id, name, public) VALUES ('lawyer-documents', 'lawyer-documents', true);
-- and set up your RLS policies for storage.objects if needed.

-- 3. Bookings
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lawyer_id UUID REFERENCES lawyers(id) ON DELETE CASCADE NOT NULL,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  status TEXT CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED')) DEFAULT 'PENDING',
  total_price NUMERIC(10, 2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Messages (Chat System)
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT, -- Made nullable to allow file-only messages
  file_path TEXT,
  file_name TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Reviews
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lawyer_id UUID REFERENCES lawyers(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Basic Policies (can be refined later)
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Lawyer profiles are viewable by everyone" ON lawyers FOR SELECT USING (true);
CREATE POLICY "Lawyers can update own professional info" ON lawyers FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view their own bookings" ON bookings FOR SELECT USING (auth.uid() = user_id OR auth.uid() = lawyer_id);
CREATE POLICY "Users can create bookings" ON bookings FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their messages" ON messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can send messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update received messages" ON messages FOR UPDATE USING (auth.uid() = receiver_id);

-- 6. Triggers for automatic profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'USER')
  );

  -- Handle lawyer record creation if role is LAWYER
  IF (COALESCE(NEW.raw_user_meta_data->>'role', 'USER') = 'LAWYER') THEN
    INSERT INTO public.lawyers (id) VALUES (NEW.id);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 7. Admin Policies (Master access)
-- Note: SELECT is already covered by "Public profiles are viewable by everyone"

CREATE POLICY "Admins can update any profile" ON profiles FOR UPDATE USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'ADMIN'
);

CREATE POLICY "Admins can insert profiles" ON profiles FOR INSERT WITH CHECK (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'ADMIN'
);

CREATE POLICY "Admins can update lawyer status" ON lawyers FOR UPDATE USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'ADMIN'
);

CREATE POLICY "Admins can insert lawyer records" ON lawyers FOR INSERT WITH CHECK (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'ADMIN'
);

-- 8. Data Migration & Recovery (Run this if tables are empty)
-- This ensures all auth users have records in profiles and lawyers (if they are lawyers)
INSERT INTO public.profiles (id, full_name, email, role)
SELECT 
  id, 
  COALESCE(raw_user_meta_data->>'full_name', 'User'), 
  email, 
  COALESCE(raw_user_meta_data->>'role', 'USER')
FROM auth.users
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.lawyers (id)
SELECT id FROM public.profiles 
WHERE role = 'LAWYER'
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Lawyers can insert own record" ON lawyers FOR INSERT WITH CHECK (auth.uid() = id);

-- 9. Storage Policies (Run these to allow uploads)
-- Note: Replace 'lawyer-documents' with your actual bucket name if different.
CREATE POLICY "Lawyers can upload documents" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'lawyer-documents' AND auth.role() = 'authenticated'
);

CREATE POLICY "Lawyers can view own documents" ON storage.objects FOR SELECT USING (
  bucket_id = 'lawyer-documents' AND auth.role() = 'authenticated'
);

CREATE POLICY "Admins can view all documents" ON storage.objects FOR SELECT USING (
  bucket_id = 'lawyer-documents' AND (auth.jwt() -> 'user_metadata' ->> 'role') = 'ADMIN'
);

-- 10. Chat Documents Storage
INSERT INTO storage.buckets (id, name, public) VALUES ('chat-documents', 'chat-documents', true);

CREATE POLICY "Users can upload chat documents" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'chat-documents' AND auth.role() = 'authenticated'
);

CREATE POLICY "Users can view own chat documents" ON storage.objects FOR SELECT USING (
  bucket_id = 'chat-documents' AND auth.role() = 'authenticated'
);
