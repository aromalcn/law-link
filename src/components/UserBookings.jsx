import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { Calendar, Clock, MapPin, User, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

function UserBookings() {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchBookings();
  }, [user]);

  const fetchBookings = async () => {
    try {
      const isLawyer = profile?.role === 'LAWYER';
      
      let query = supabase
        .from('bookings')
        .select(`
          *,
          user:profiles!bookings_user_id_fkey(full_name, email),
          lawyer:lawyers(
            profiles(full_name, email)
          )
        `)
        .order('booking_date', { ascending: false });

      if (isLawyer) {
        query = query.eq('lawyer_id', user.id);
      } else {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query;
      if (error) throw error;
      setBookings(data || []);
    } catch (err) {
      console.error('Error fetching bookings:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (bookingId, newStatus) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', bookingId);

      if (error) throw error;
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
    } catch (err) {
      alert('Error updating booking: ' + err.message);
    }
  };

  if (loading) return <div>Loading bookings...</div>;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>My Bookings</h2>
        <p style={{ color: 'var(--text-muted)' }}>Manage your upcoming and past legal consultations.</p>
      </div>

      {bookings.length === 0 ? (
        <div className="glass" style={{ padding: '4rem', textAlign: 'center', borderRadius: 'var(--radius-lg)', color: 'var(--text-muted)' }}>
          <Calendar size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
          <p>No bookings found.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {bookings.map(booking => (
            <div key={booking.id} className="glass" style={{ padding: '1.5rem 2rem', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                <div style={{ background: 'var(--accent)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center', minWidth: '80px' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)' }}>
                    {new Date(booking.booking_date).toLocaleString('default', { month: 'short' })}
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                    {new Date(booking.booking_date).getDate()}
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>
                    {profile?.role === 'LAWYER' ? booking.user?.full_name : booking.lawyer?.profiles?.full_name}
                  </h4>
                  <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={14} /> {booking.start_time.substring(0, 5)}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><User size={14} /> {profile?.role === 'LAWYER' ? 'Client' : 'Lawyer'}</span>
                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>${booking.total_price}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <StatusBadge status={booking.status} />
                
                {profile?.role === 'LAWYER' && booking.status === 'PENDING' && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => updateStatus(booking.id, 'CONFIRMED')}
                      className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}
                    >
                      Confirm
                    </button>
                    <button 
                      onClick={() => updateStatus(booking.id, 'CANCELLED')}
                      style={{ padding: '0.5rem 1rem', fontSize: '0.75rem', color: 'var(--error)', background: 'transparent', border: '1px solid var(--error)', borderRadius: 'var(--radius-md)' }}
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    CONFIRMED: { background: '#dcfce7', color: '#166534', icon: <CheckCircle size={14} /> },
    CANCELLED: { background: '#fee2e2', color: '#991b1b', icon: <XCircle size={14} /> },
    PENDING: { background: '#fef3c7', color: '#92400e', icon: <AlertCircle size={14} /> },
    COMPLETED: { background: '#f1f5f9', color: '#475569', icon: <CheckCircle size={14} /> }
  };

  const current = styles[status] || styles.PENDING;

  return (
    <span style={{ 
      display: 'flex', alignItems: 'center', gap: '0.4rem',
      padding: '0.4rem 0.875rem', borderRadius: '2rem', 
      background: current.background, color: current.color, 
      fontSize: '0.75rem', fontWeight: 700 
    }}>
      {current.icon}
      {status}
    </span>
  );
}

export default UserBookings;
