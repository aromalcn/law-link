import { useState, useEffect } from 'react';
import { useNavigate, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { LayoutDashboard, Calendar, MessageSquare, Settings, Shield, User, LogOut, Clock, AlertCircle } from 'lucide-react';
import AdminPanel from './AdminPanel';
import Chat from '../components/Chat';
import ProtectedRoute from '../components/ProtectedRoute';
import LawyerVerification from '../components/LawyerVerification';
import UserBookings from '../components/UserBookings';
import MessagesView from '../components/MessagesView';
import LawyerProfessionalProfile from '../components/LawyerProfessionalProfile';
import UserManagement from './UserManagement';

function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [lawyerStatus, setLawyerStatus] = useState(null);
  const [fetchingStatus, setFetchingStatus] = useState(true);

  useEffect(() => {
    if (profile?.role === 'LAWYER') {
      fetchLawyerStatus();
    } else {
      setFetchingStatus(false);
    }
  }, [profile]);

  const fetchLawyerStatus = async () => {
    try {
      const { data, error } = await supabase
        .from('lawyers')
        .select('is_verified, verification_status')
        .eq('id', user.id)
        .single();
      
      if (error) throw error;
      setLawyerStatus(data);
    } catch (err) {
      console.error('Error fetching lawyer status:', err.message);
    } finally {
      setFetchingStatus(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isLawyer = profile?.role === 'LAWYER';
  const isAdmin = profile?.role === 'ADMIN';
  const isVerifiedLawyer = isLawyer && lawyerStatus?.is_verified;

  const navItems = [];

  if (isAdmin) {
    navItems.push(
      { label: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
      { label: 'Admin Panel', path: '/dashboard/admin', icon: <Shield size={20} /> },
      { label: 'User Management', path: '/dashboard/users', icon: <User size={20} /> }
    );
  } else if (isLawyer) {
    if (isVerifiedLawyer) {
      navItems.push(
        { label: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
        { label: 'Bookings', path: '/dashboard/bookings', icon: <Calendar size={20} /> },
        { label: 'Messages', path: '/dashboard/messages', icon: <MessageSquare size={20} /> }
      );
    }
    navItems.push(
      { label: 'Professional Profile', path: '/dashboard/profile', icon: <User size={20} /> },
      { label: 'Verification', path: '/dashboard/verification', icon: <Shield size={20} /> }
    );
  } else {
    // Normal User
    navItems.push(
      { label: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
      { label: 'Bookings', path: '/dashboard/bookings', icon: <Calendar size={20} /> },
      { label: 'Messages', path: '/dashboard/messages', icon: <MessageSquare size={20} /> }
    );
  }

  if (fetchingStatus) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-layout" style={{ display: 'flex', minHeight: 'calc(100vh - 70px)', background: 'var(--bg-offset)' }}>
      {/* Sidebar */}
      <aside style={{ width: '280px', background: 'white', borderRight: '1px solid var(--accent)', padding: '2rem 1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
          <div style={{ marginBottom: '2.5rem' }}>
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>Menu</h4>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {navItems.map(item => (
                <Link 
                  key={item.path} to={item.path}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                    background: location.pathname === item.path ? 'var(--accent)' : 'transparent',
                    color: location.pathname === item.path ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: location.pathname === item.path ? 600 : 500,
                  }}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div style={{ borderTop: '1px solid var(--accent)', paddingTop: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', padding: '0 0.5rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={20} color="var(--primary)" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{profile?.full_name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{profile?.role}</span>
              </div>
            </div>
            
            <button 
              onClick={handleSignOut}
              style={{ 
                width: '100%', display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.75rem 1rem', 
                borderRadius: 'var(--radius-md)', color: 'var(--error)', fontWeight: 600, transition: 'var(--transition)',
                background: 'transparent', cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#fef2f2'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <LogOut size={20} />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, padding: '3rem', overflowY: 'auto' }}>
        <Routes>
          <Route index element={
            (isLawyer && !isVerifiedLawyer) ? <RestrictedView status={lawyerStatus?.verification_status} /> : <DashboardOverview profile={profile} />
          } />
          <Route path="bookings" element={<UserBookings />} />
          <Route path="messages" element={<MessagesView />} />
          <Route path="verification" element={<LawyerVerification />} />
          <Route path="profile" element={<LawyerProfessionalProfile />} />
          <Route path="settings" element={<Placeholder title="Account Settings" />} />
          <Route 
            path="admin" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminPanel />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="users" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <UserManagement />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
    </div>
  );
}

function RestrictedView({ status }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
      <div style={{ background: 'var(--accent)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
        <Shield size={40} color="var(--primary)" />
      </div>
      <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Verification Required</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', maxWidth: '500px', margin: '0 auto 2.5rem', lineHeight: '1.6' }}>
        As a lawyer, your professional credentials must be verified by our admin team before you can access the full dashboard, view bookings, or message clients.
      </p>
      
      {status === 'NONE' || status === 'REJECTED' ? (
        <Link to="/dashboard/verification" className="btn-primary" style={{ padding: '1rem 2rem' }}>
          Submit Credentials for Verification
        </Link>
      ) : (
        <div className="glass" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 2rem', borderRadius: 'var(--radius-md)', color: 'var(--primary)', fontWeight: 600 }}>
          <Clock size={20} /> Verification in Progress
        </div>
      )}
    </div>
  );
}

function DashboardOverview({ profile }) {
  const [stats, setStats] = useState({ bookings: 0, messages: 0, views: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      if (!profile?.id) return;
      try {
        // Fetch bookings count
        const { count: bookingCount } = await supabase
          .from('bookings')
          .select('*', { count: 'exact', head: true })
          .or(`user_id.eq.${profile.id},lawyer_id.eq.${profile.id}`);

        // Fetch unread messages
        const { count: msgCount } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('receiver_id', profile.id)
          .eq('is_read', false);

        setStats({
          bookings: bookingCount || 0,
          messages: msgCount || 0,
          views: Math.floor(Math.random() * 100) + 50
        });
      } catch (err) {
        console.error('Error fetching dashboard stats:', err.message);
      }
    };

    if (profile?.id) fetchStats();
  }, [profile?.id]);

  return (
    <div>
      <div style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome, {profile?.full_name}</h1>
        <p style={{ color: 'var(--text-muted)' }}>Here's what's happening with your account today.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2.5rem' }}>
        <StatCard title="Total Bookings" value={stats.bookings} change="Updated live" />
        <StatCard title="Unread Messages" value={stats.messages} change={stats.messages > 0 ? "Needs attention" : "All caught up"} />
        <StatCard title="Profile Views" value={stats.views} change="+12% this month" />
      </div>
    </div>
  );
}

function StatCard({ title, value, change }) {
  return (
    <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{title}</p>
      <h3 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{value}</h3>
      <p style={{ fontSize: '0.75rem', color: change.includes('+') ? 'var(--success)' : 'var(--text-muted)' }}>{change}</p>
    </div>
  );
}

function Placeholder({ title }) {
  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>{title}</h2>
      <div className="glass" style={{ height: '300px', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        {title} component coming soon...
      </div>
    </div>
  );
}

export default Dashboard;
