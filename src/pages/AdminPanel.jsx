import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { UserCheck, UserX, Search, MoreVertical, Shield, Clock } from 'lucide-react';

function AdminPanel() {
  const [activeTab, setActiveTab] = useState('ANALYTICS');
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    totalMessages: 0,
    completedBookings: 0
  });

  useEffect(() => {
    fetchAllProfiles();
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      // Fetch bookings stats
      const { data: bookingsData, error: bError } = await supabase
        .from('bookings')
        .select('total_price, status');
      
      if (bError) throw bError;

      // Fetch message count
      const { count: msgCount, error: mError } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true });
      
      if (mError) throw mError;

      const revenue = bookingsData?.reduce((acc, b) => acc + (Number(b.total_price) || 0), 0) || 0;
      const completed = bookingsData?.filter(b => b.status === 'COMPLETED').length || 0;

      setStats({
        totalBookings: bookingsData?.length || 0,
        totalRevenue: revenue,
        totalMessages: msgCount || 0,
        completedBookings: completed
      });
    } catch (err) {
      console.error('Error fetching analytics:', err.message);
    }
  };

  const fetchAllProfiles = async () => {
    setLoading(true);
    try {
      // Fetch all profiles and join with lawyer data
      const { data, error } = await supabase
        .from('profiles')
        .select('*, lawyers(*)');

      if (error) throw error;
      setProfiles(data || []);
    } catch (err) {
      console.error('Error fetching profiles:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const lawyers = profiles.filter(p => p.role === 'LAWYER');
  const admins = profiles.filter(p => p.role === 'ADMIN');
  const regularUsers = profiles.filter(p => p.role === 'USER');

  const handleUpdateStatus = async (lawyerId, status) => {
    try {
      // First ensure the record exists in the lawyers table
      const { data: existing } = await supabase.from('lawyers').select('id').eq('id', lawyerId).single();
      
      let error;
      if (!existing) {
        ({ error } = await supabase.from('lawyers').insert({ id: lawyerId, verification_status: status, is_verified: status === 'APPROVED' }));
      } else {
        ({ error } = await supabase.from('lawyers').update({ verification_status: status, is_verified: status === 'APPROVED' }).eq('id', lawyerId));
      }

      if (error) throw error;
      
      // Refresh data
      fetchAllProfiles();
    } catch (err) {
      alert('Error updating status: ' + err.message);
    }
  };

  const handleViewDocument = async (path) => {
    if (!path) return;
    try {
      const { data, error } = await supabase.storage
        .from('lawyer-documents')
        .createSignedUrl(path, 60); // 60 seconds access
      
      if (error) throw error;
      window.open(data.signedUrl, '_blank');
    } catch (err) {
      alert('Error opening document: ' + err.message);
    }
  };

  const unverifiedLawyers = lawyers.filter(l => l.lawyers?.verification_status !== 'APPROVED');
  const displayList = activeTab === 'VERIFICATION' ? unverifiedLawyers : [];

  return (
    <div>
      <div style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Admin Control Center</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage platform performance and verify legal professionals.</p>
      </div>

      <div style={{ display: 'flex', gap: '2rem', borderBottom: '1px solid var(--accent)', marginBottom: '2rem', overflowX: 'auto' }}>
        {[
          { id: 'ANALYTICS', label: 'Platform Stats' },
          { id: 'VERIFICATION', label: 'Verification Queue', count: unverifiedLawyers.length },
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{ 
              padding: '1rem 0', fontWeight: 600, whiteSpace: 'nowrap',
              color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: activeTab === tab.id ? '2px solid var(--primary)' : 'none'
            }}
          >
            {tab.label} {tab.count !== undefined && `(${tab.count})`}
          </button>
        ))}
      </div>

      {activeTab === 'ANALYTICS' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          <AnalyticsCard title="Total Users" value={profiles.length} sub={`Clients: ${regularUsers.length} | Lawyers: ${lawyers.length}`} />
          <AnalyticsCard title="Platform Revenue" value={`$${stats.totalRevenue.toLocaleString()}`} sub="Total transaction volume" />
          <AnalyticsCard title="Consultations" value={stats.totalBookings} sub={`${stats.completedBookings} completed legal cases`} />
          <AnalyticsCard title="Secure Messages" value={stats.totalMessages} sub="Active communication logs" />
          
          <div className="glass" style={{ gridColumn: '1 / -1', padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Platform Health</h3>
            <div style={{ display: 'flex', gap: '4rem' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Pending Verifications</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--warning)' }}>{lawyers.filter(l => l.lawyers?.verification_status === 'PENDING').length}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Success Rate</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--success)' }}>
                  {stats.totalBookings > 0 ? Math.round((stats.completedBookings / stats.totalBookings) * 100) : 0}%
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading records...</div>
          ) : displayList.length === 0 ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>No records found.</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: 'var(--bg-offset)', textAlign: 'left' }}>
                <tr>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)' }}>User</th>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)' }}>Role</th>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)' }}>Professional Info</th>
                  <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status</th>
                  <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayList.map(item => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--accent)' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 600 }}>{item.full_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.email}</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.875rem' }}>
                      <span style={{ 
                        padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.7rem', fontWeight: 700,
                        background: item.role === 'ADMIN' ? '#eff6ff' : item.role === 'LAWYER' ? '#f5f3ff' : '#f8fafc',
                        color: item.role === 'ADMIN' ? 'var(--primary)' : item.role === 'LAWYER' ? 'var(--secondary)' : 'var(--text-muted)',
                        border: '1px solid currentColor'
                      }}>
                        {item.role}
                      </span>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.875rem' }}>
                      {item.role === 'LAWYER' ? (
                        <>
                          <div style={{ fontWeight: 500 }}>{item.lawyers?.specialty || 'No specialty set'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {item.lawyers?.bar_id || 'N/A'}</div>
                          {item.lawyers?.document_url && (
                            <button 
                              onClick={() => handleViewDocument(item.lawyers.document_url)}
                              style={{ fontSize: '0.7rem', color: 'var(--secondary)', fontWeight: 600, textDecoration: 'underline', marginTop: '0.25rem' }}
                            >
                              View License Document
                            </button>
                          )}
                        </>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>N/A</span>
                      )}
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      {item.role === 'LAWYER' ? (
                        <StatusBadge status={item.lawyers?.verification_status || 'NONE'} />
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Active</span>
                      )}
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        {item.role === 'LAWYER' && (item.lawyers?.verification_status === 'PENDING' || !item.lawyers) && (
                          <>
                            <button 
                              onClick={() => handleUpdateStatus(item.id, 'APPROVED')}
                              title="Approve" style={{ padding: '0.5rem', color: 'var(--success)', background: 'none', cursor: 'pointer' }}
                            >
                              <UserCheck size={18} />
                            </button>
                            <button 
                              onClick={() => handleUpdateStatus(item.id, 'REJECTED')}
                              title="Reject" style={{ padding: '0.5rem', color: 'var(--error)', background: 'none', cursor: 'pointer' }}
                            >
                              <UserX size={18} />
                            </button>
                          </>
                        )}
                        <button style={{ padding: '0.5rem', color: 'var(--text-muted)', background: 'none', cursor: 'pointer' }}><MoreVertical size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

function AnalyticsCard({ title, value, sub }) {
  return (
    <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.75rem' }}>{title}</div>
      <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>{value}</div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sub}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    APPROVED: { background: '#dcfce7', color: '#166534' },
    REJECTED: { background: '#fee2e2', color: '#991b1b' },
    PENDING: { background: '#fef3c7', color: '#92400e' },
    NONE: { background: '#f1f5f9', color: '#475569' }
  };

  const current = styles[status] || styles.NONE;

  return (
    <span style={{ 
      padding: '0.25rem 0.75rem', borderRadius: '1rem', 
      background: current.background, color: current.color, 
      fontSize: '0.75rem', fontWeight: 600 
    }}>
      {status}
    </span>
  );
}

export default AdminPanel;
