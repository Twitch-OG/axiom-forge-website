'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const LINES = [
  { text: '> AXIOM-FORGE ARCHITECTS :: SYSTEM BOOT v1.0', cls: 'prompt' },
  { text: '> Scanning operational environment...', cls: 'system' },
  { text: '> Loading strategic intelligence modules... [OK]', cls: 'system' },
  { text: '> Initializing autonomous agent frameworks... [OK]', cls: 'system' },
  { text: '> Synchronizing hive mind protocols...', cls: 'system' },
  { text: '[████████████████████████] 100%', cls: 'warn' },
  { text: '', cls: '' },
  { text: '> INITIATING AXIOM FORGE ARCHITECTS.', cls: 'prompt' },
  { text: '', cls: '' },
  { text: '  Welcome, Architect.', cls: 'white' },
  { text: '  You are now entering the hive mind.', cls: 'white' },
];

export default function LandingPage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lines, setLines] = useState<{text:string;cls:string}[]>([]);
  const [done, setDone] = useState(false);

  // Matrix rain
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const chars = '01アイウエオ∑∆Ω≠∞ABCDEFX';
    let cols = Math.floor(canvas.width / 13);
    let drops = Array(cols).fill(0).map(() => Math.random() * -100);
    const interval = setInterval(() => {
      ctx.fillStyle = 'rgba(10,10,16,0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < cols; i++) {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = '#00C8E0';
        ctx.font = '13px monospace';
        ctx.fillText(ch, i * 13, drops[i] * 13);
        if (drops[i] * 13 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 0.5;
      }
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Typing effect
  useEffect(() => {
    let li = 0, ci = 0;
    let timeout: NodeJS.Timeout;
    function type() {
      if (li >= LINES.length) { setDone(true); return; }
      const line = LINES[li];
      if (ci < line.text.length) {
        setLines(prev => {
          const next = [...prev];
          if (ci === 0) next.push({ text: '', cls: line.cls });
          next[next.length - 1] = { text: line.text.slice(0, ci + 1), cls: line.cls };
          return next;
        });
        ci++;
        timeout = setTimeout(type, line.text[ci - 1] === '[' ? 12 : 35);
      } else {
        li++; ci = 0;
        timeout = setTimeout(type, li < LINES.length ? 120 : 200);
      }
    }
    timeout = setTimeout(type, 400);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div style={{ background: '#0a0a10', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Roboto Mono', monospace", overflow: 'hidden', position: 'relative' }}>
      <canvas ref={canvasRef} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', opacity: done ? 1 : 0, transition: 'opacity 2s', zIndex: 0 }} />
      
      {/* Corners */}
      {[['top:14px;left:14px;border-top:1px solid #00C8E0;border-left:1px solid #00C8E0','tl'],['top:14px;right:14px;border-top:1px solid #00C8E0;border-right:1px solid #00C8E0','tr'],['bottom:14px;left:14px;border-bottom:1px solid #00C8E0;border-left:1px solid #00C8E0','bl'],['bottom:14px;right:14px;border-bottom:1px solid #00C8E0;border-right:1px solid #00C8E0','br']].map(([s,k])=>(
        <div key={k} style={{ position:'fixed', width:30, height:30, opacity:.3, zIndex:5, ...Object.fromEntries((s as string).split(';').map(p=>{ const [k,v]=p.split(':'); return [k.trim().replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),v?.trim()]; })) }} />
      ))}

      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 700, padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* Terminal */}
        <div style={{ width: '100%', background: 'rgba(10,10,20,0.85)', border: '1px solid rgba(0,200,224,0.25)', borderRadius: 8 }}>
          <div style={{ background: 'rgba(0,200,224,0.08)', padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid rgba(0,200,224,0.15)' }}>
            {['#ff5f57','#ffbd2e','#28c840'].map((c,i) => <div key={i} style={{ width:10, height:10, borderRadius:'50%', background:c }} />)}
            <div style={{ fontSize:10, letterSpacing:'.2em', color:'rgba(176,181,200,0.6)', margin:'0 auto' }}>AXIOM-FORGE :: SYSTEM INIT</div>
          </div>
          <div style={{ padding: '24px 28px', minHeight: 220, fontSize: 13, lineHeight: 1.8 }}>
            {lines.map((l, i) => (
              <div key={i} style={{ color: l.cls==='prompt'?'#00C8E0':l.cls==='warn'?'#ffbd2e':l.cls==='white'?'#f0f2f5':'rgba(176,181,200,0.5)', display:'block' }}>{l.text || '\u00A0'}</div>
            ))}
            {!done && <span style={{ display:'inline-block', width:8, height:14, background:'#00C8E0', animation:'blink .6s step-end infinite', verticalAlign:'middle' }} />}
          </div>
        </div>

        {/* Brand reveal */}
        {done && (
          <div style={{ textAlign:'center', marginTop:28, opacity:1 }}>
            <div style={{ fontFamily:"'Inter',sans-serif", fontSize:'clamp(22px,4vw,36px)', fontWeight:900, letterSpacing:'.15em', textTransform:'uppercase', color:'#f0f2f5' }}>
              AXIOM<span style={{color:'#00C8E0'}}>/</span>FORGE
            </div>
            <div style={{ fontSize:10, letterSpacing:'.4em', color:'#8a8fa8', marginTop:4 }}>ARCHITECTS · STRATEGY | AUDIT | AUTOMATION</div>
            <button
              onClick={() => router.push('/home')}
              style={{ marginTop:24, padding:'12px 44px', background:'transparent', border:'1px solid #00C8E0', color:'#00C8E0', fontFamily:"'Roboto Mono',monospace", fontSize:11, letterSpacing:'.35em', textTransform:'uppercase', cursor:'pointer' }}
            >
              ENTER
            </button>
          </div>
        )}
      </div>

      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </div>
  );
}