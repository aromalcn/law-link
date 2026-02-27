import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { ShieldCheck, Upload, Clock, AlertCircle, CheckCircle } from 'lucide-react';

function LawyerVerification() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('NONE'); // NONE, PENDING, APPROVED, REJECTED
  const [barId, setBarId] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchVerificationStatus();
  }, [user]);

  const fetchVerificationStatus = async () => {
    try {
      const { data, error } = await supabase
        .from('lawyers')
        .select('verification_status, bar_id')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setStatus(data.verification_status || 'NONE');
        setBarId(data.bar_id || '');
      }
    } catch (err) {
      console.error('Error fetching verification:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file && status !== 'PENDING') {
      setMessage({ type: 'error', text: 'Please select a document to upload.' });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      let documentUrl = null;

      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}-${Math.random()}.${fileExt}`;
        const filePath = `verification-docs/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('lawyer-documents')
          .upload(filePath, file, { upsert: true });

        if (uploadError) throw uploadError;
        documentUrl = filePath;
      }

      const { error } = await supabase
        .from('lawyers')
        .upsert({
          id: user.id,
          bar_id: barId,
          document_url: documentUrl,
          verification_status: 'PENDING',
          verification_submitted_at: new Date().toISOString()
        });

      if (error) throw error;

      setStatus('PENDING');
      setMessage({ type: 'success', text: 'Verification documents submitted successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Loading verification status...</div>;

  return (
    <div style={{ maxWidth: '600px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldCheck size={24} color="var(--primary)" />
          Professional Verification
        </h2>
        <p style={{ color: 'var(--text-muted)' }}>Vetted lawyers receive a verification badge and higher ranking in discovery.</p>
      </div>

      {status === 'APPROVED' ? (
        <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--success)', background: '#f0fdf4' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--success)' }}>
            <CheckCircle size={32} />
            <div>
              <h3 style={{ marginBottom: '0.25rem' }}>Account Verified</h3>
              <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>Your Bar Council credentials have been verified. You now have full access to the platform.</p>
            </div>
          </div>
        </div>
      ) : status === 'PENDING' ? (
        <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--warning)', background: '#fffbeb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#92400e' }}>
            <Clock size={32} />
            <div>
              <h3 style={{ marginBottom: '0.25rem' }}>Verification Pending</h3>
              <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>Admin is currently reviewing your Bar Council ID. This usually takes 24-48 hours.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass" style={{ padding: '2.5rem', borderRadius: 'var(--radius-lg)' }}>
          {status === 'REJECTED' && (
            <div style={{ background: '#fef2f2', color: 'var(--error)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <AlertCircle size={20} />
              <span style={{ fontSize: '0.875rem' }}>Previous verification was rejected. Please check your details and re-submit.</span>
            </div>
          )}

          {message && (
            <div style={{ 
              background: message.type === 'success' ? '#f0fdf4' : '#fef2f2', 
              color: message.type === 'success' ? 'var(--success)' : 'var(--error)', 
              padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' 
            }}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.875rem' }}>Bar Council Enrollment Number</label>
              <input 
                type="text" required placeholder="e.g. BC/12345/2020"
                value={barId} onChange={(e) => setBarId(e.target.value)}
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none' }}
              />
            </div>

            <div style={{ border: '2px dashed var(--accent)', padding: '2rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <Upload size={32} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                {file ? `Selected: ${file.name}` : 'Upload a clear photo of your Bar ID Card'}
              </p>
              <input 
                type="file" id="lawyer-doc" accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileChange} style={{ display: 'none' }}
              />
              <button 
                type="button" className="btn-secondary" style={{ padding: '0.5rem 1.5rem' }}
                onClick={() => document.getElementById('lawyer-doc').click()}
              >
                {file ? 'Change File' : 'Select File'}
              </button>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Supports PNG, JPG, PDF (Max 5MB)</p>
            </div>

            <button type="submit" className="btn-primary" disabled={submitting} style={{ width: '100%' }}>
              {submitting ? 'Submitting...' : 'Submit for Verification'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default LawyerVerification;
