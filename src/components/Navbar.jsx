import { Link, useLocation } from 'react-router-dom';
import { Scale, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

function Navbar() {
  const { user, signOut } = useAuth();
  const location = useLocation();

  const hideDashboardBtn = ['/', '/login', '/register'].includes(location.pathname);

  return (
    <nav className="glass" style={{ position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid var(--accent)' }}>
      <div className="container" style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>
          <Scale size={28} color="var(--secondary)" />
          <span>Law<span style={{ color: 'var(--secondary)' }}>Link</span></span>
        </Link>
        
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', fontWeight: 500 }}>
          <Link to="/lawyers">Find Lawyers</Link>
          
          {user ? (
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              {!location.pathname.startsWith('/dashboard') && (
                <>
                  <Link to="/dashboard" className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>
                  <button 
                    onClick={signOut}
                    style={{ fontSize: '0.875rem', color: 'var(--error)', fontWeight: 600 }}
                  >
                    Sign Out
                  </button>
                </>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn-primary" style={{ color: 'white' }}>Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
