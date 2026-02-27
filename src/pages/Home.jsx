import { Scale, Shield, Clock, Users, ArrowRight, Search, Quote, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero" style={{ 
        padding: '10rem 0 8rem', 
        background: 'radial-gradient(circle at top right, #f1f5f9, #ffffff, #f8fafc)',
        position: 'relative'
      }}>
        <div className="container">
          <div style={{ maxWidth: '850px', margin: '0 auto', textAlign: 'center' }} className="fade-up">
            <div className="badge fade-up delay-1" style={{ 
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem', 
              padding: '0.6rem 1.25rem', borderRadius: '2rem', background: 'white',
              fontSize: '0.875rem', fontWeight: 600, color: 'var(--primary)', marginBottom: '2.5rem',
              boxShadow: 'var(--shadow-sm)', border: '1px solid var(--accent)'
            }}>
              <Shield size={16} color="var(--secondary)" />
              The Gold Standard in Legal Discovery
            </div>
            
            <h1 className="fade-up delay-2" style={{ 
              fontSize: '5rem', 
              lineHeight: '1.4', 
              marginBottom: '1rem', 
              letterSpacing: '-0.03em'
            }}>
              Precision <span className="text-gradient" style={{ 
                display: 'inline-block', 
                paddingBottom: '0.4em', 
                marginBottom: '-0.4em',
                verticalAlign: 'baseline'
              }}>Advocacy</span>. <br />
              Total Transparency.
            </h1>
            
            <p className="fade-up delay-3" style={{ fontSize: '1.35rem', color: 'var(--text-muted)', marginBottom: '3.5rem', maxWidth: '700px', marginInline: 'auto', lineHeight: '1.6' }}>
              Connect with top-tier legal specialists vetted for excellence. LawLink is the secure bridge to your legal resolution.
            </p>
            
            <div className="fade-up" style={{ animationDelay: '0.4s', display: 'flex', gap: '1.25rem', justifyContent: 'center' }}>
              <Link to="/lawyers" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1.25rem 2.5rem', fontSize: '1.125rem' }}>
                Secure Counsel <ArrowRight size={20} />
              </Link>
              <Link to="/register" className="btn-secondary" style={{ padding: '1.25rem 2.5rem', fontSize: '1.125rem' }}>
                Join the Network
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section style={{ padding: '3rem 0', background: 'white', borderTop: '1px solid var(--accent)', borderBottom: '1px solid var(--accent)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '4rem', opacity: 0.5 }}>
          {['Global Legal Award 2024', 'Verified by Bar Association', '256-bit Encryption', 'Privacy First Platform'].map(trust => (
            <div key={trust} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              <CheckCircle size={16} /> {trust}
            </div>
          ))}
        </div>
      </section>

      {/* Focus Area Grid */}
      <section style={{ padding: '8rem 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '4rem', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem', lineHeight: '1.1' }}>Specialized Support for <span style={{ color: 'var(--secondary)' }}>High-Stakes</span> Cases.</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', marginBottom: '3rem', lineHeight: '1.7' }}>
                Whether you're navigating complex corporate mergers or sensitive family matters, our specialists bring decades of proven expertise to your side.
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <ShortFeature icon={<Shield />} text="Rigorous Vetting" />
                <ShortFeature icon={<Clock />} text="24/7 Availability" />
                <ShortFeature icon={<Users />} text="Client Confidentiality" />
                <ShortFeature icon={<Scale />} text="Fair Market Rates" />
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              {['Corporate Law', 'Family Law', 'Real Estate', 'Dispute Resolution'].map((area, i) => (
                <div key={area} className="glass" style={{ 
                  padding: '3rem 2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center',
                  transform: i % 2 === 0 ? 'translateY(-20px)' : 'translateY(20px)',
                  transition: 'var(--transition)'
                }}>
                  <h4 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{area}</h4>
                  <div style={{ width: '30px', height: '2px', background: 'var(--secondary)', margin: '1rem auto' }}></div>
                  <Link to="/lawyers" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--primary)' }}>Explore Experts</Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '8rem 0', background: 'var(--bg-offset)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Success Stories</h2>
            <p style={{ color: 'var(--text-muted)' }}>Join thousands of satisfied clients who found resolution through LawLink.</p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2.5rem' }}>
            <TestimonialCard 
              name="Marcus Sterling" 
              role="CEO, Sterling Tech" 
              text="LawLink connected me with a corporate litigator who understood the nuances of venture capital within 48 hours. Absolute game changer." 
            />
            <TestimonialCard 
              name="Sarah Jenkins" 
              role="Private Client" 
              text="The transparency in rates and the ease of communication made a very stressful family matter manageable. I felt protected at every step." 
            />
            <TestimonialCard 
              name="Aria Rodriguez" 
              role="Startup Founder" 
              text="Finding a specialized IP lawyer used to be a nightmare. On LawLink, the vetting process gave me the confidence I needed to move forward." 
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '8rem 0' }}>
        <div className="container">
          <div style={{ 
            background: 'var(--primary)', color: 'white', padding: '6rem 4rem', borderRadius: 'var(--radius-lg)',
            textAlign: 'center', position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ 
              position: 'absolute', top: '-50%', right: '-20%', width: '500px', height: '500px',
              background: 'radial-gradient(circle, var(--primary-light), transparent)', borderRadius: '50%', opacity: 0.5
            }}></div>
            
            <h2 style={{ color: 'white', fontSize: '3rem', marginBottom: '1.5rem', position: 'relative' }}>Ready to Protect Your Interests?</h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.25rem', marginBottom: '3rem', maxWidth: '600px', marginInline: 'auto' }}>
              Join the thousands who trust LawLink for their legal safety and professional discovery.
            </p>
            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
              <Link to="/register" className="btn-secondary" style={{ padding: '1rem 3rem', background: 'white', color: 'var(--primary)' }}>Create Account</Link>
              <Link to="/lawyers" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600 }}>Browse Specialists <ArrowRight size={20} /></Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ShortFeature({ icon, text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem', background: 'white', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ color: 'var(--secondary)' }}>{icon}</div>
      <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{text}</span>
    </div>
  );
}

function TestimonialCard({ text, name, role }) {
  return (
    <div className="glass" style={{ padding: '3rem', borderRadius: 'var(--radius-lg)', position: 'relative' }}>
      <Quote size={40} color="var(--secondary)" style={{ opacity: 0.2, position: 'absolute', top: '2rem', left: '2rem' }} />
      <p style={{ fontSize: '1.125rem', fontStyle: 'italic', marginBottom: '2.5rem', position: 'relative', lineHeight: '1.8' }}>"{text}"</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }}></div>
        <div>
          <div style={{ fontWeight: 700 }}>{name}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{role}</div>
        </div>
      </div>
    </div>
  );
}

export default Home;
