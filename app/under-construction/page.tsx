'use client';

export default function UnderConstruction() {
  return (
    <div style={{ background: '#0a0a10', color: '#f0f2f5', fontFamily: "'Inter', sans-serif", minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '20px' }}>
      <div>
        <div style={{ fontSize: '3rem', fontWeight: 900, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: '12px', color: '#00C8E0' }}>Coming Soon</div>
        <p style={{ fontSize: '1.1rem', color: '#b0b5c8', marginBottom: '32px', maxWidth: '500px' }}>This section is under construction. Check back soon for more.</p>
        <a href="/home" style={{ display: 'inline-block', padding: '12px 36px', background: '#00C8E0', color: '#0a0a10', fontFamily: "'Roboto Mono', monospace", fontSize: '.8rem', letterSpacing: '.2em', textTransform: 'uppercase', textDecoration: 'none', borderRadius: '4px' }}>
          Back to Home
        </a>
      </div>
    </div>
  );
}