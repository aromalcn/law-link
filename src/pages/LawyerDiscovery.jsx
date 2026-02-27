import { useState, useEffect } from 'react';
import { Search, Filter, Star, MapPin, Briefcase, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

function LawyerDiscovery() {
  const [searchTerm, setSearchTerm] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLawyers();
  }, [specialty]);

  const fetchLawyers = async () => {
    const timeout = setTimeout(() => {
      setLoading(false);
      console.warn('Lawyer fetch timed out.');
    }, 8000);

    try {
      let query = supabase
        .from('lawyers')
        .select('*, profiles(full_name, avatar_url)');

      if (specialty) {
        query = query.eq('specialty', specialty);
      }

      const { data, error } = await query;
      if (error) throw error;
      setLawyers(data || []);
    } catch (err) {
      console.error('Error fetching lawyers:', err.message);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  const filteredLawyers = lawyers.filter(l => {
    const term = searchTerm.toLowerCase();
    const name = l.profiles?.full_name?.toLowerCase() || '';
    const spec = l.specialty?.toLowerCase() || '';
    const bio = l.bio?.toLowerCase() || '';
    const location = l.location?.toLowerCase() || '';
    const experience = l.experience_years?.toString() || '';
    const rate = l.hourly_rate?.toString() || '';

    return (
      name.includes(term) || 
      spec.includes(term) || 
      bio.includes(term) || 
      location.includes(term) ||
      experience.includes(term) ||
      rate.includes(term)
    );
  });

  return (
    <div className="discovery-page" style={{ padding: '4rem 0' }}>
      <div className="container">
        <div style={{ marginBottom: '3rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Find Your Legal Partner</h1>
          <p style={{ color: 'var(--text-muted)' }}>Browse our network of vetted professional lawyers.</p>
        </div>

        {/* Filters & Search */}
        <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', marginBottom: '3rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 2, position: 'relative', minWidth: '300px' }}>
            <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" placeholder="Search by name or keyword..." 
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none' }}
            />
          </div>
          
          <div style={{ flex: 1, minWidth: '200px' }}>
            <select 
              value={specialty} onChange={(e) => setSpecialty(e.target.value)}
              style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none', background: 'white' }}
            >
              <option value="">All Specialties</option>
              <option value="Family Law">Family Law</option>
              <option value="Corporate Law">Corporate Law</option>
              <option value="Criminal Defense">Criminal Defense</option>
            </select>
          </div>

          <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={18} /> Filters
          </button>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Searching for legal specialists...</div>
        ) : filteredLawyers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>No lawyers found matching your criteria.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
            {filteredLawyers.map(lawyer => (
              <div key={lawyer.id} className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', transition: 'var(--transition)', border: '1px solid var(--accent)' }}>
                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div style={{ width: '80px', height: '80px', borderRadius: 'var(--radius-md)', background: 'var(--accent)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Briefcase size={32} color="var(--primary)" />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <h3 style={{ fontSize: '1.25rem' }}>{lawyer.profiles?.full_name}</h3>
                      {lawyer.is_verified && <ShieldCheck size={18} color="var(--success)" fill="#d1fae5" />}
                    </div>
                    <div style={{ color: 'var(--secondary)', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                      {lawyer.specialty || 'General Practice'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--warning)', fontSize: '0.875rem' }}>
                      <Star size={14} fill="currentColor" />
                      <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{lawyer.rating || '0.0'}</span>
                      <span style={{ color: 'var(--text-muted)' }}>({lawyer.review_count || 0} reviews)</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem', padding: '1rem', background: 'var(--bg-offset)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    <MapPin size={16} /> {lawyer.location || 'Remote'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    <Briefcase size={16} /> {lawyer.experience_years} years experience
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>${lawyer.hourly_rate}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}> / hour</span>
                  </div>
                  <Link to={`/lawyer/${lawyer.id}`} className="btn-primary" style={{ padding: '0.5rem 1.5rem', fontSize: '0.875rem' }}>
                    Consult Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default LawyerDiscovery;
