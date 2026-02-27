import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { User, ShieldCheck, Mail, Lock, UserPlus, Eye, EyeOff } from 'lucide-react';

function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('USER');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: role,
          },
        },
      });

      if (authError) throw authError;

      // The trigger in Supabase handles profile creation.
      // Since email confirmation is not compulsory, we can proceed to dashboard
      // Note: Supabase sign-up usually returns a session immediately if email confirmation is off.
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ minHeight: 'calc(100vh - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="glass" style={{ width: '100%', maxWidth: '450px', padding: '3rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ background: 'var(--accent)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <UserPlus size={30} color="var(--primary)" />
          </div>
          <h2 style={{ fontSize: '2rem' }}>Create Account</h2>
          <p style={{ color: 'var(--text-muted)' }}>Join LawLink today</p>
        </div>

        {error && <div style={{ background: '#fee2e2', color: 'var(--error)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>{error}</div>}

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem' }}>
            <button 
              type="button" 
              onClick={() => setRole('USER')}
              style={{ 
                flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)', border: `1px solid ${role === 'USER' ? 'var(--primary)' : 'var(--accent)'}`,
                background: role === 'USER' ? 'var(--bg-offset)' : 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem'
              }}
            >
              <User size={20} color={role === 'USER' ? 'var(--primary)' : 'var(--text-muted)'} />
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>I am a Client</span>
            </button>
            <button 
              type="button" 
              onClick={() => setRole('LAWYER')}
              style={{ 
                flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)', border: `1px solid ${role === 'LAWYER' ? 'var(--primary)' : 'var(--accent)'}`,
                background: role === 'LAWYER' ? 'var(--bg-offset)' : 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem'
              }}
            >
              <ShieldCheck size={20} color={role === 'LAWYER' ? 'var(--primary)' : 'var(--text-muted)'} />
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>I am a Lawyer</span>
            </button>
          </div>

          <div style={{ position: 'relative' }}>
            <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" placeholder="Full Name" required 
              value={fullName} onChange={(e) => setFullName(e.target.value)}
              style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none' }}
            />
          </div>

          <div style={{ position: 'relative' }}>
            <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="email" placeholder="Email Address" required 
              value={email} onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none' }}
            />
          </div>

          <div style={{ position: 'relative' }}>
            <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type={showPassword ? "text" : "password"} placeholder="Password" required 
              value={password} onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '0.875rem 3rem 0.875rem 3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent)', outline: 'none' }}
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
              style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '1rem' }}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
