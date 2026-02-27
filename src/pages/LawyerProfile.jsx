import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, MapPin, Briefcase, Calendar, MessageSquare, ShieldCheck, Award } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

function LawyerProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchLawyer = async () => {
      try {
        const { data, error } = await supabase
          .from('lawyers')
          .select('*, profiles(*)')
          .eq('id', id)
          .single();

        if (error) throw error;
        setLawyer(data);
      } catch (err) {
        console.error('Error fetching lawyer:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLawyer();
  }, [id]);

  const handleBook = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setActionLoading(true);
    try {
      const { error } = await supabase.from('bookings').insert([{
        user_id: user.id,
        lawyer_id: lawyer.id,
        booking_date: new Date().toISOString().split('T')[0],
        start_time: '10:00:00',
        total_price: lawyer.hourly_rate,
        status: 'PENDING'
      }]);

      if (error) throw error;
      alert('Booking request sent successfully!');
      navigate('/dashboard/bookings');
    } catch (err) {
      alert('Error booking: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleMessage = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setActionLoading(true);
    try {
      const { error } = await supabase.from('messages').insert([{
        sender_id: user.id,
        receiver_id: lawyer.id,
        content: `Hi ${lawyer.profiles?.full_name}, I'd like to consult with you.`
      }]);

      if (error) throw error;
      navigate('/dashboard/messages');
    } catch (err) {
      alert('Error starting chat: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="container" style={{ padding: '4rem 2rem' }}>Loading lawyer profile...</div>;
  if (!lawyer) return <div className="container" style={{ padding: '4rem 2rem' }}>Lawyer not found</div>;

  return (
    <div className="profile-page" style={{ padding: '4rem 0' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 350px', gap: '3rem' }}>
          
          {/* Main Info */}
          <div>
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', marginBottom: '3rem' }}>
              <div style={{ width: '150px', height: '150px', borderRadius: 'var(--radius-lg)', background: 'var(--accent)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Briefcase size={60} color="var(--primary)" />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <h1 style={{ fontSize: '2.5rem' }}>{lawyer.profiles?.full_name}</h1>
                  {lawyer.is_verified && <ShieldCheck color="var(--success)" fill="#d1fae5" size={28} />}
                </div>
                <p style={{ color: 'var(--secondary)', fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>{lawyer.specialty}</p>
                
                <div style={{ display: 'flex', gap: '2rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={18} /> {lawyer.location || 'Remote'}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Star size={18} color="var(--warning)" fill="currentColor" /> <strong>{lawyer.rating || '0.0'}</strong> ({lawyer.review_count || 0} reviews)</div>
                </div>
              </div>
            </div>

            <section style={{ marginBottom: '3rem' }}>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--accent)', paddingBottom: '0.5rem' }}>About the Lawyer</h3>
              <p style={{ lineHeight: '1.8', color: 'var(--text-main)', fontSize: '1.1rem' }}>{lawyer.bio || 'No biography provided yet.'}</p>
            </section>

            <section style={{ marginBottom: '3rem' }}>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--accent)', paddingBottom: '0.5rem' }}>Experience & Expertise</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div>
                  <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Award size={18} /> Credentials</h4>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <li style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>• {lawyer.experience_years} Years Active in Legal Practice</li>
                    <li style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>• Specialized in {lawyer.specialty}</li>
                  </ul>
                </div>
                <div>
                  <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Briefcase size={18} /> Contact Info</h4>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <li style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>• {lawyer.profiles?.email}</li>
                    <li style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>• {lawyer.location || 'Consultations via LawLink'}</li>
                  </ul>
                </div>
              </div>
            </section>
          </div>

          {/* Booking / Action Sidebar */}
          <aside>
            <div className="glass" style={{ padding: '2.5rem', borderRadius: 'var(--radius-lg)', position: 'sticky', top: '100px', border: '1px solid var(--accent)' }}>
              <div style={{ marginBottom: '2rem' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800 }}>${lawyer.hourly_rate}</span>
                <span style={{ color: 'var(--text-muted)' }}> / hour</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <button 
                  onClick={handleBook}
                  disabled={actionLoading || user?.id === lawyer.id}
                  className="btn-primary" style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}
                >
                  <Calendar size={20} /> {actionLoading ? 'Processing...' : 'Book Consultation'}
                </button>
                <button 
                  onClick={handleMessage}
                  disabled={actionLoading || user?.id === lawyer.id}
                  className="btn-secondary" style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}
                >
                  <MessageSquare size={20} /> Send Message
                </button>
              </div>

              <p style={{ marginTop: '2rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                Secure payment handling and privacy protection guaranteed.
              </p>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}

export default LawyerProfile;
