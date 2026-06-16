'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type ContactFormData = {
  name: string;
  email: string;
  company: string;
  message: string;
  service: string;
};

type FallbackChannels = {
  email?: string;
  bookingUrl?: string | null;
};

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<ContactFormData>({ name: '', email: '', company: '', message: '', service: 'general' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fallbackChannels, setFallbackChannels] = useState<FallbackChannels>({ email: 'hello@axiomforgearchitects.com', bookingUrl: null });
  const router = useRouter();

  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  const resetFormState = () => {
    setShowForm(false);
    setSubmitted(false);
    setSubmitting(false);
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFallbackChannels(data?.fallback ?? fallbackChannels);
        setSubmitError(data?.error ?? 'We could not send your message. Please use the fallback options below.');
        return;
      }

      setSubmitted(true);
      setFormData({ name: '', email: '', company: '', message: '', service: 'general' });
    } catch (error) {
      console.error('Contact submission failed', error);
      setSubmitError('Connection issue while sending your message. Please use the fallback options below.');
    } finally {
      setSubmitting(false);
    }
  };

  const goUC = () => router.push('/under-construction');

  const cyan = '#00C8E0';
  const blue = '#1B3A5C';
  const darkBg = '#0d1f35';

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: '#f4f6f8', minHeight: '100vh', overflowX: 'hidden' }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;900&family=Roboto+Mono:wght@300;400;500&display=swap" rel="stylesheet" />

      {/* CONTACT FORM MODAL */}
      {showForm && (
        <div onClick={(e) => e.target === e.currentTarget && resetFormState()} style={{ position: 'fixed', inset: 0, background: 'rgba(6,14,26,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ background: '#0d1f35', border: '1px solid rgba(0,200,224,0.25)', width: '100%', maxWidth: 560, padding: '48px 48px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
            <button onClick={resetFormState} style={{ position: 'absolute', top: 16, right: 20, background: 'none', border: 'none', color: 'rgba(176,181,200,0.5)', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            {!submitted ? (
              <>
                <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.4em', textTransform: 'uppercase', color: cyan, marginBottom: 12 }}>// Get In Touch</div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.05em', color: '#f0f2f5', marginBottom: 8, lineHeight: 1.1 }}>Start the<br/>Conversation</h2>
                <p style={{ fontSize: '.82rem', color: 'rgba(176,181,200,0.6)', marginBottom: 32, lineHeight: 1.8 }}>Tell us about your business and what you're trying to accomplish. We'll reach out within 24 hours.</p>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {[
                    { key: 'name', label: 'Full Name', type: 'text', placeholder: 'John Smith', required: true },
                    { key: 'email', label: 'Email Address', type: 'email', placeholder: 'john@company.com', required: true },
                    { key: 'company', label: 'Company', type: 'text', placeholder: 'Acme Corp', required: false },
                  ].map(({ key, label, type, placeholder }) => (
                    <div key={key}>
                      <label style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.5rem', letterSpacing: '.3em', textTransform: 'uppercase', color: 'rgba(176,181,200,0.5)', display: 'block', marginBottom: 6 }}>{label}</label>
                      <input
                        type={type}
                        placeholder={placeholder}
                        required={key !== 'company'}
                        disabled={submitting}
                        value={formData[key as keyof typeof formData]}
                        onChange={e => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
                        style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,200,224,0.15)', padding: '12px 16px', color: '#f0f2f5', fontFamily: "'Inter', sans-serif", fontSize: '.85rem', outline: 'none' }}
                      />
                    </div>
                  ))}
                  <div>
                    <label style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.5rem', letterSpacing: '.3em', textTransform: 'uppercase', color: 'rgba(176,181,200,0.5)', display: 'block', marginBottom: 6 }}>I'm Interested In</label>
                    <select
                      value={formData.service}
                      disabled={submitting}
                      onChange={e => setFormData(prev => ({ ...prev, service: e.target.value }))}
                      style={{ width: '100%', background: '#0d1f35', border: '1px solid rgba(0,200,224,0.15)', padding: '12px 16px', color: '#f0f2f5', fontFamily: "'Inter', sans-serif", fontSize: '.85rem', outline: 'none' }}
                    >
                      <option value="general">General Inquiry</option>
                      <option value="axiompilot">AxiomPilot — AI Strategy & Consulting</option>
                      <option value="agentforge">AgentForge — Workflow Automation & Agents</option>
                      <option value="both">Both Services</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.5rem', letterSpacing: '.3em', textTransform: 'uppercase', color: 'rgba(176,181,200,0.5)', display: 'block', marginBottom: 6 }}>Tell Us More</label>
                    <textarea
                      placeholder="What are you trying to accomplish? What's the biggest bottleneck in your operation right now?"
                      required
                      rows={4}
                      disabled={submitting}
                      value={formData.message}
                      onChange={e => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,200,224,0.15)', padding: '12px 16px', color: '#f0f2f5', fontFamily: "'Inter', sans-serif", fontSize: '.85rem', outline: 'none', resize: 'vertical' }}
                    />
                  </div>
                  {submitError && (
                    <div style={{ padding: '12px 14px', border: '1px solid rgba(255,160,160,0.45)', background: 'rgba(120,24,24,0.35)', color: '#ffd7d7', fontSize: '.8rem', lineHeight: 1.6 }}>
                      <div style={{ marginBottom: 8 }}>{submitError}</div>
                      <div>
                        Email us directly at{' '}
                        <a href={`mailto:${fallbackChannels.email ?? 'hello@axiomforgearchitects.com'}`} style={{ color: cyan }}>
                          {fallbackChannels.email ?? 'hello@axiomforgearchitects.com'}
                        </a>
                        {fallbackChannels.bookingUrl ? (
                          <>
                            {' '}or{' '}
                            <a href={fallbackChannels.bookingUrl} target="_blank" rel="noopener noreferrer" style={{ color: cyan }}>
                              book a call
                            </a>
                            .
                          </>
                        ) : (
                          '.'
                        )}
                      </div>
                    </div>
                  )}
                  <button type="submit" disabled={submitting} style={{ padding: '14px', background: cyan, border: 'none', color: '#0d1f35', fontFamily: "'Roboto Mono', monospace", fontSize: '.68rem', letterSpacing: '.3em', textTransform: 'uppercase', cursor: submitting ? 'wait' : 'pointer', marginTop: 8, opacity: submitting ? .7 : 1 }}>
                    {submitting ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 20 }}>✦</div>
                <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.4em', textTransform: 'uppercase', color: cyan, marginBottom: 12 }}>// Message Received</div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 900, textTransform: 'uppercase', color: '#f0f2f5', marginBottom: 16 }}>We'll Be In Touch</h2>
                <p style={{ fontSize: '.85rem', color: 'rgba(176,181,200,0.6)', lineHeight: 1.8, marginBottom: 32 }}>Thanks for reaching out. We'll get back to you within 24 hours.</p>
                <button onClick={resetFormState} style={{ padding: '12px 32px', background: 'transparent', border: '1px solid rgba(0,200,224,0.4)', color: cyan, fontFamily: "'Roboto Mono', monospace", fontSize: '.62rem', letterSpacing: '.2em', textTransform: 'uppercase', cursor: 'pointer' }}>Close</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* NAV */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: darkBg, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 48px', borderBottom: '1px solid rgba(0,200,224,0.2)' }}>
        <div style={{ fontSize: '1rem', fontWeight: 900, letterSpacing: '.14em', textTransform: 'uppercase', color: '#f0f2f5' }}>
          AXIOM<span style={{ color: cyan }}>/</span>FORGE
          <span style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.42rem', letterSpacing: '.3em', color: 'rgba(176,181,200,0.5)', display: 'block', marginTop: 2 }}>Architects</span>
        </div>
        <ul style={{ display: 'flex', gap: 28, listStyle: 'none' }}>
          {[['About', '#about'], ['Services', '#services'], ['AxiomPilot', '/under-construction'], ['AgentForge', '/under-construction'], ['Contact', '#contact']].map(([label, href]) => (
            <li key={label}>
              <a href={href} style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.58rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(176,181,200,0.7)', textDecoration: 'none' }}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      {/* HERO SPLIT */}
      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '92vh', position: 'relative' }}>
        <div style={{ position: 'absolute', left: '50%', top: 0, height: '100%', width: 2, background: 'linear-gradient(to bottom, transparent, #00C8E0 20%, #00C8E0 80%, transparent)', opacity: .35, zIndex: 10 }} />

        {/* AxiomPilot - Left */}
        <div style={{ background: 'linear-gradient(150deg, #081525 0%, #0d1f35 40%, #1B3A5C 100%)', padding: '80px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.4em', textTransform: 'uppercase', color: 'rgba(0,200,224,0.65)', marginBottom: 12 }}>Consulting Arm</div>
          <div style={{ fontSize: '2.8rem', marginBottom: 4 }}>✦</div>
          <div style={{ fontSize: 'clamp(2rem,3vw,2.8rem)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.05em', lineHeight: 1, marginBottom: 6, color: '#f0f2f5' }}>
            <strong style={{ color: '#5bb8ff' }}>Axiom</strong>Pilot
          </div>
          <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.3em', textTransform: 'uppercase', color: 'rgba(176,181,200,0.5)', marginBottom: 20 }}>Strategic AI Audit · Blueprints · Integration</div>
          <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'rgba(240,242,245,0.9)', marginBottom: 12 }}>Your AI strategy, built to last.</div>
          <p style={{ fontSize: '.88rem', lineHeight: 1.9, color: 'rgba(176,181,200,0.75)', marginBottom: 28 }}>We map your operational landscape, identify high-leverage AI opportunities, and build the strategic blueprint to get you there — with precision, clarity, and accountability.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 32 }}>
            {['AI Audits', 'Roadmaps', 'Governance', 'Strategy'].map(t => (
              <span key={t} style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.12em', textTransform: 'uppercase', padding: '5px 12px', background: 'rgba(0,200,224,0.1)', color: cyan, border: '1px solid rgba(0,200,224,0.25)' }}>{t}</span>
            ))}
          </div>
          <button onClick={goUC} style={{ display: 'inline-block', padding: '12px 30px', background: 'transparent', border: '1px solid rgba(0,200,224,0.6)', color: cyan, fontFamily: "'Roboto Mono', monospace", fontSize: '.62rem', letterSpacing: '.2em', textTransform: 'uppercase', cursor: 'pointer', alignSelf: 'flex-start' }}>
            Explore AxiomPilot →
          </button>
        </div>

        {/* AgentForge - Right */}
        <div style={{ background: 'linear-gradient(150deg, #dce4ed 0%, #e8edf4 50%, #f0f4f8 100%)', padding: '80px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.4em', textTransform: 'uppercase', color: '#00a8bf', marginBottom: 12 }}>Development Arm</div>
          <div style={{ fontSize: '2.8rem', marginBottom: 4 }}>⬡</div>
          <div style={{ fontSize: 'clamp(2rem,3vw,2.8rem)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.05em', lineHeight: 1, marginBottom: 6, color: '#0d1f35' }}>
            <strong style={{ color: '#007a8f' }}>Agent</strong>Forge
          </div>
          <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.3em', textTransform: 'uppercase', color: '#5a7a96', marginBottom: 20 }}>Agentic Workflows · Automation · Systems</div>
          <div style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0d2a3d', marginBottom: 12 }}>Your operations, running on autopilot.</div>
          <p style={{ fontSize: '.88rem', lineHeight: 1.9, color: '#2d4a62', marginBottom: 28 }}>We build and deploy the autonomous agents, intelligent workflows, and custom interfaces that transform your strategy into a living, breathing operational system.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 32 }}>
            {['AI Agents', 'Automation', 'Workflows', 'Systems'].map(t => (
              <span key={t} style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.12em', textTransform: 'uppercase', padding: '5px 12px', background: 'rgba(0,168,191,0.1)', color: '#007a8f', border: '1px solid rgba(0,168,191,0.25)' }}>{t}</span>
            ))}
          </div>
          <button onClick={goUC} style={{ display: 'inline-block', padding: '12px 30px', background: '#007a8f', border: '1px solid #007a8f', color: '#fff', fontFamily: "'Roboto Mono', monospace", fontSize: '.62rem', letterSpacing: '.2em', textTransform: 'uppercase', cursor: 'pointer', alignSelf: 'flex-start' }}>
            Explore AgentForge →
          </button>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" style={{ background: '#ffffff', padding: '80px 80px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center', borderTop: '3px solid #f0f4f8' }}>
        <div>
          <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.4em', textTransform: 'uppercase', color: cyan, marginBottom: 14 }}>// Who We Are</div>
          <h2 style={{ fontSize: 'clamp(1.8rem,2.5vw,2.4rem)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.04em', color: darkBg, marginBottom: 18, lineHeight: 1.1 }}>We Architect<br/>Your AI Future</h2>
          <p style={{ fontSize: '.92rem', lineHeight: 1.95, color: '#4a6070', marginBottom: 24 }}>Axiom/Forge Architects is an AI strategy and development firm built for companies ready to move beyond the hype. We don't just consult — we deploy. Through two specialized arms, we take organizations from audit to automation, turning AI potential into measurable operational results.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              ['Strategy First', 'Every engagement starts with a clear-eyed audit before a single line of code is written.'],
              ['End-to-End', 'From roadmap to deployed system — we own the outcome, not just the advice.'],
              ['Built to Scale', 'Systems designed to grow with your operation, not lock you into yesterday\'s stack.'],
              ['Measurable ROI', 'Every project tied to concrete outcomes: time saved, cost reduced, revenue unlocked.'],
            ].map(([title, body]) => (
              <div key={title} style={{ padding: '16px 20px', background: '#f4f8fb', borderLeft: '3px solid #00C8E0' }}>
                <div style={{ fontSize: '.8rem', fontWeight: 700, color: darkBg, marginBottom: 4 }}>{title}</div>
                <div style={{ fontSize: '.75rem', lineHeight: 1.7, color: '#5a7a96' }}>{body}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {[
            ['24+', 'Systems Deployed', 'End-to-end AI systems live in production'],
            ['187+', 'Workflows Automated', 'Manual processes replaced by intelligent agents'],
            ['4,300+', 'Hours Reclaimed', 'Per month across all client deployments'],
          ].map(([val, lbl, desc]) => (
            <div key={lbl} style={{ padding: '24px 28px', background: '#f4f8fb', borderLeft: '4px solid #1B3A5C', display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '2rem', fontWeight: 500, color: blue, minWidth: 80 }}>{val}</div>
              <div>
                <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.48rem', letterSpacing: '.25em', textTransform: 'uppercase', color: '#7a9ab0' }}>{lbl}</div>
                <div style={{ fontSize: '.78rem', color: '#4a6070', marginTop: 3 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" style={{ background: darkBg, padding: '80px 80px' }}>
        <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.4em', textTransform: 'uppercase', color: cyan, marginBottom: 14, textAlign: 'center' }}>// What We Do</div>
        <h2 style={{ fontSize: 'clamp(1.6rem,2.5vw,2.2rem)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.04em', color: '#f0f2f5', marginBottom: 8, textAlign: 'center', lineHeight: 1.1 }}>Two Arms. Every Capability.</h2>
        <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.2em', color: 'rgba(176,181,200,0.35)', textAlign: 'center', marginBottom: 56 }}>Strategy · Build · Deploy · Scale</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', gap: 0 }}>
          {/* Pilot Services */}
          <div style={{ paddingRight: 48 }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.08em', color: '#5bb8ff', marginBottom: 6 }}>AxiomPilot</div>
            <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.5rem', letterSpacing: '.25em', textTransform: 'uppercase', color: 'rgba(176,181,200,0.4)', marginBottom: 28 }}>Consulting Arm</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                ['Operational Efficiency Audit', 'A deep-dive analysis of your current workflows to identify where AI can deliver the highest ROI fastest.'],
                ['AI Implementation Roadmap', 'A prioritized, phased blueprint for deploying AI across your organization — realistic, sequenced, and built to execute.'],
                ['Risk & Governance Advisory', 'Frameworks to ensure your AI deployments are compliant, ethical, and enterprise-ready from day one.'],
                ['Technology Stack Evaluation', "Vendor-neutral assessment of which AI tools, platforms, and models actually fit your needs — and your budget."],
              ].map(([name, desc]) => (
                <div key={name} style={{ padding: '20px 22px', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.03)' }}>
                  <div style={{ fontSize: '.85rem', fontWeight: 700, color: '#f0f2f5', marginBottom: 6 }}>{name}</div>
                  <div style={{ fontSize: '.78rem', lineHeight: 1.75, color: 'rgba(176,181,200,0.6)' }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: 'linear-gradient(to bottom, transparent, rgba(0,200,224,0.3), transparent)', opacity: .25 }} />
          {/* Forge Services */}
          <div style={{ paddingLeft: 48 }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.08em', color: cyan, marginBottom: 6 }}>AgentForge</div>
            <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.5rem', letterSpacing: '.25em', textTransform: 'uppercase', color: 'rgba(176,181,200,0.4)', marginBottom: 28 }}>Development Arm</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                ['Autonomous Agent Design', 'Custom AI agents built to handle complex, multi-step tasks autonomously — so your team focuses on what matters.'],
                ['Automated Workflow Engineering', 'End-to-end workflow automation connecting your tools, data, and processes into a single intelligent pipeline.'],
                ['Custom Interface Implementation', 'Purpose-built dashboards and interfaces that give your team full visibility and control over their AI systems.'],
                ['System Integration & Deployment', 'Seamless integration with your existing stack — CRM, ERP, comms tools — deployed and running in production.'],
              ].map(([name, desc]) => (
                <div key={name} style={{ padding: '20px 22px', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.03)' }}>
                  <div style={{ fontSize: '.85rem', fontWeight: 700, color: '#f0f2f5', marginBottom: 6 }}>{name}</div>
                  <div style={{ fontSize: '.78rem', lineHeight: 1.75, color: 'rgba(176,181,200,0.6)' }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ background: '#f4f8fb', padding: '72px 80px', textAlign: 'center', borderTop: '1px solid #e0e8f0' }}>
        <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.4em', textTransform: 'uppercase', color: cyan, marginBottom: 14 }}>// Client Results</div>
        <h2 style={{ fontSize: 'clamp(1.4rem,2vw,1.9rem)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.04em', color: darkBg, marginBottom: 40, lineHeight: 1.1 }}>What Our Clients Say</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, maxWidth: 900, margin: '0 auto' }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ background: '#fff', border: '1px solid #e0e8f0', padding: '32px 28px', textAlign: 'left', borderTop: '3px solid #e0e8f0' }}>
              <div style={{ color: cyan, fontSize: '.8rem', letterSpacing: 2, marginBottom: 14 }}>★ ★ ★ ★ ★</div>
              <div style={{ fontSize: '.85rem', lineHeight: 1.85, color: '#4a6070', marginBottom: 20, fontStyle: 'italic' }}>"Testimonial coming soon."</div>
              <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.5rem', letterSpacing: '.2em', textTransform: 'uppercase', color: '#7a9ab0' }}>Client Name · Company</div>
              <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.48rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(0,200,224,0.4)', marginTop: 6 }}>// Coming Soon</div>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" style={{ background: darkBg, padding: '80px 80px', textAlign: 'center', borderTop: '1px solid rgba(0,200,224,0.12)' }}>
        <div style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.52rem', letterSpacing: '.4em', textTransform: 'uppercase', color: cyan, marginBottom: 14 }}>// Let's Build</div>
        <h2 style={{ fontSize: 'clamp(1.8rem,2.5vw,2.4rem)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.04em', color: '#f0f2f5', marginBottom: 12, lineHeight: 1.1 }}>Ready to Architect<br/>Your Next System?</h2>
        <p style={{ fontSize: '.92rem', lineHeight: 1.9, color: 'rgba(176,181,200,0.65)', maxWidth: 520, margin: '0 auto 40px' }}>Whether you need a strategic roadmap or a full deployment, we start with a conversation. No pitch decks, no fluff — just straight talk about what AI can actually do for your business.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 20, flexWrap: 'wrap' }}>
          <button onClick={() => { setSubmitted(false); setSubmitError(null); setShowForm(true); }} style={{ padding: '14px 44px', background: cyan, border: 'none', color: darkBg, fontFamily: "'Roboto Mono', monospace", fontSize: '.68rem', letterSpacing: '.28em', textTransform: 'uppercase', cursor: 'pointer' }}>
            Start the Conversation
          </button>
          <button onClick={goUC} style={{ padding: '14px 44px', background: 'transparent', border: '1px solid rgba(0,200,224,0.4)', color: cyan, fontFamily: "'Roboto Mono', monospace", fontSize: '.68rem', letterSpacing: '.28em', textTransform: 'uppercase', cursor: 'pointer' }}>
            View Services
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: '#060e1a', padding: '24px 80px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.5rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(138,143,168,0.4)' }}>Axiom / Forge Architects © 2025</span>
        <span style={{ fontFamily: "'Roboto Mono', monospace", fontSize: '.5rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(138,143,168,0.4)' }}>Strategy | Audit | Automation</span>
      </footer>
    </div>
  );
}
