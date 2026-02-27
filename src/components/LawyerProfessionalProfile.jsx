import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { Briefcase, MapPin, DollarSign, Clock, FileText, Save, CheckCircle } from 'lucide-react';

function LawyerProfessionalProfile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const [formData, setFormData] = useState({
    specialty: '',
    experience_years: 0,
    hourly_rate: 0,
    location: '',
    bio: ''
  });

  useEffect(() => {
    if (user) fetchProfessionalData();
  }, [user]);

  const fetchProfessionalData = async () => {
    try {
      const { data, error } = await supabase
        .from('lawyers')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setFormData({
          specialty: data.specialty || '',
          experience_years: data.experience_years || 0,
          hourly_rate: data.hourly_rate || 0,
          location: data.location || '',
          bio: data.bio || ''
        });
      }
    } catch (err) {
      console.error('Error fetching professional data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'experience_years' || name === 'hourly_rate' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from('lawyers')
        .upsert({
          id: user.id,
          ...formData,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
      setMessage({ type: 'success', text: 'Professional profile updated successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading profile data...</div>;

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.875rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>Professional Details</h2>
        <p style={{ color: 'var(--text-muted)' }}>This information will be displayed to potential clients in the discovery search.</p>
      </div>

      {message && (
        <div style={{ 
          padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem',
          background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
          color: message.type === 'success' ? '#065f46' : '#991b1b',
          display: 'flex', alignItems: 'center', gap: '0.75rem'
        }}>
          {message.type === 'success' ? <CheckCircle size={20} /> : null}
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass" style={{ padding: '2.5rem', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Specialty / Area of Law</label>
            <div style={{ position: 'relative' }}>
              <Briefcase size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <select 
                name="specialty" value={formData.specialty} onChange={handleChange} required
                style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none', background: 'white' }}
              >
                <option value="">Select Specialty</option>
                <option value="Family Law">Family Law</option>
                <option value="Corporate Law">Corporate Law</option>
                <option value="Criminal Defense">Criminal Defense</option>
                <option value="Real Estate Law">Real Estate Law</option>
                <option value="Intellectual Property">Intellectual Property</option>
                <option value="Employment Law">Employment Law</option>
                <option value="Tax Law">Tax Law</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Location / City</label>
            <div style={{ position: 'relative' }}>
              <MapPin size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                name="location" value={formData.location} onChange={handleChange} required
                placeholder="e.g. New York, NY"
                style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none' }}
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Years of Experience</label>
            <div style={{ position: 'relative' }}>
              <Clock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="number" name="experience_years" value={formData.experience_years} onChange={handleChange} required
                style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Hourly Consultation Rate ($)</label>
            <div style={{ position: 'relative' }}>
              <DollarSign size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="number" name="hourly_rate" value={formData.hourly_rate} onChange={handleChange} required
                style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none' }}
              />
            </div>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Professional Bio</label>
          <div style={{ position: 'relative' }}>
            <FileText size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
            <textarea 
              name="bio" value={formData.bio} onChange={handleChange} required
              placeholder="Tell clients about your background and expertise..."
              style={{ width: '100%', padding: '1rem 1rem 1rem 3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none', minHeight: '150px', resize: 'vertical', fontFamily: 'inherit' }}
            />
          </div>
        </div>

        <button 
          type="submit" disabled={saving} className="btn-primary"
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', padding: '1rem' }}
        >
          <Save size={20} />
          {saving ? 'Saving Changes...' : 'Save Professional Profile'}
        </button>
      </form>
    </div>
  );
}

export default LawyerProfessionalProfile;
