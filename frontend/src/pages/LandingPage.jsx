import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <section style={{
        padding: '100px 0 80px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(108,99,255,0.12), transparent)',
          pointerEvents: 'none',
        }} />
        <div className="container fade-in">
          <div className="tag tag-accent" style={{ marginBottom: 20, display: 'inline-flex' }}>
            ✦ Milestone 1 & 2 Complete
          </div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(40px, 6vw, 72px)',
            fontWeight: 800,
            lineHeight: 1.1,
            marginBottom: 20,
          }}>
            Where Talent Meets<br />
            <span style={{ color: 'var(--accent)' }}>Opportunity</span>
          </h1>
          <p style={{ fontSize: 18, color: 'var(--text-2)', maxWidth: 520, margin: '0 auto 40px' }}>
            Connect top freelancers with companies hiring for tech roles.
            Post jobs, apply with one click, manage everything in one place.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Start as Freelancer</Link>
            <Link to="/register" className="btn btn-secondary btn-lg">Hire Talent</Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '60px 0 80px' }}>
        <div className="container">
          <div className="grid-3" style={{ gap: 20 }}>
            {[
              { icon: '🎯', title: 'Smart Matching', desc: 'Jobs are matched based on your skills, tech stack, and experience level.' },
              { icon: '⚡', title: 'Instant Apply', desc: 'Hit "I\'m Interested" and your profile is sent directly to the recruiter.' },
              { icon: '📬', title: 'Real-time Updates', desc: 'Get email and in-app notifications when your application status changes.' },
            ].map(f => (
              <div key={f.title} className="card card-elevated" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>{f.icon}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '40px 0 80px' }}>
        <div className="container">
          <div className="card" style={{
            textAlign: 'center', padding: '60px',
            background: 'linear-gradient(135deg, rgba(108,99,255,0.1), rgba(167,139,250,0.05))',
            border: '1px solid rgba(108,99,255,0.2)',
          }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, marginBottom: 12 }}>
              Ready to get started?
            </h2>
            <p style={{ color: 'var(--text-2)', marginBottom: 28 }}>
              Join thousands of freelancers and recruiters already on TalentBridge.
            </p>
            <Link to="/register" className="btn btn-primary btn-lg">Create Free Account</Link>
          </div>
        </div>
      </section>
    </div>
  )
}