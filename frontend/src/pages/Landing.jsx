import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'

// Animated counter hook
function useCounter(target, duration = 1800) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return count
}

const steps = [
  { n: '01', icon: 'upload_file',  title: 'Upload your CV',        desc: 'Candidates upload their CV in PDF or DOCX format. Our engine reads and extracts every skill, experience, and qualification automatically.' },
  { n: '02', icon: 'work',         title: 'Recruiter posts a job',  desc: 'Recruiters describe the role and list required skills. The more detail, the more accurate the AI matching.' },
  { n: '03', icon: 'psychology',   title: 'AI computes the match',  desc: 'Our transformer model encodes both texts into semantic vectors and computes a precise compatibility score between 0 and 100.' },
  { n: '04', icon: 'leaderboard',  title: 'Ranked results',         desc: 'Recruiters see candidates ranked best-first. No more reading 200 CVs manually — the best matches are always at the top.' },
]

const techStack = [
  { label: 'Node.js', sublabel: 'Backend API' },
  { label: 'React',   sublabel: 'Frontend' },
  { label: 'MongoDB', sublabel: 'Database' },
  { label: 'Python',  sublabel: 'AI Engine' },
  { label: 'MiniLM',  sublabel: 'Transformer' },
  { label: 'TF-IDF',  sublabel: 'NLP' },
]

export default function Landing() {
  const c1 = useCounter(95)
  const c2 = useCounter(10)
  const c3 = useCounter(80)

  return (
    <div className="landing">

      {/* ── Navbar ─────────────────────────────────── */}
      <nav className="landing-nav">
        <div className="landing-nav-logo">Talent<span>AI</span></div>
        <div style={{ display:'flex', alignItems:'center', gap:32 }}>
          {['How it works', 'Technology', 'For Candidates', 'For Recruiters'].map(l => (
            <span key={l} className="landing-nav-link" style={{ cursor:'pointer' }}>{l}</span>
          ))}
        </div>
        <div className="landing-nav-actions">
          <Link to="/login"><button className="btn btn-ghost">Sign In</button></Link>
          <Link to="/register"><button className="btn btn-primary">Get Started</button></Link>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────── */}
      <section style={{ background:'var(--surface)', borderBottom:'1px solid rgba(196,198,205,0.2)' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'80px 60px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:80, alignItems:'center' }}>

          {/* Left */}
          <div>
            <div style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'5px 14px', background:'var(--secondary-fixed)', borderRadius:'var(--radius-full)', fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--on-secondary-container)', marginBottom:24 }}>
              <span className="material-symbols-outlined" style={{ fontSize:14 }}>psychology</span>
              Master Thesis Project — AI Recruitment
            </div>

            <h1 style={{ fontFamily:'var(--font-headline)', fontSize:'clamp(36px,4.5vw,58px)', fontWeight:800, color:'var(--primary)', lineHeight:1.06, letterSpacing:'-0.03em', marginBottom:20 }}>
              Stop reading CVs.<br />
              <span style={{ background:'linear-gradient(135deg, var(--secondary), var(--tertiary-fixed-dim))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                Let the AI rank them.
              </span>
            </h1>

            <p style={{ fontSize:16, color:'var(--on-surface-variant)', lineHeight:1.8, marginBottom:36, maxWidth:480 }}>
              A full-stack recruitment platform where a transformer neural network
              reads every CV and scores it against your job description — in milliseconds.
            </p>

            <div style={{ display:'flex', gap:14, marginBottom:48 }}>
              <Link to="/register"><button className="btn btn-primary btn-lg">Start for free →</button></Link>
              <Link to="/login"><button className="btn btn-ghost btn-lg">Sign in</button></Link>
            </div>

            {/* Animated counters */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:2 }}>
              {[
                { val: `${c1}%`, label:'Matching accuracy' },
                { val: `${c2}×`,  label:'Faster screening' },
                { val: `${c3}ms`, label:'Score per CV' },
              ].map(s => (
                <div key={s.label} style={{ background:'var(--surface-container-lowest)', padding:'18px 20px', borderRadius: s.label==='Matching accuracy'?'var(--radius) 0 0 var(--radius)' : s.label==='Score per CV'?'0 var(--radius) var(--radius) 0' : '0' }}>
                  <div style={{ fontFamily:'var(--font-headline)', fontSize:26, fontWeight:800, color:'var(--secondary)', letterSpacing:'-0.03em' }}>{s.val}</div>
                  <div style={{ fontSize:12, color:'var(--on-surface-variant)', marginTop:2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — live score card */}
          <div>
            <div style={{ background:'var(--surface-container-lowest)', borderRadius:'var(--radius)', padding:28, boxShadow:'var(--shadow-float)' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
                <div>
                  <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:15, color:'var(--primary)' }}>Senior Backend Developer</div>
                  <div style={{ fontSize:12, color:'var(--on-surface-variant)', marginTop:2 }}>Posted by TechCorp · Node.js, MongoDB, Docker</div>
                </div>
                <span className="material-symbols-outlined" style={{ color:'var(--secondary)', fontSize:22 }}>work</span>
              </div>

              <div className="label-upper" style={{ marginBottom:14 }}>AI Candidate Ranking</div>

              {[
                { name:'Amina K.',   role:'5y Node.js',       score:91, color:'#006397' },
                { name:'Yusuf M.',   role:'3y Backend Dev',   score:74, color:'#2e7d32' },
                { name:'Sara B.',    role:'2y Full-Stack',     score:47, color:'#e65100' },
                { name:'Karim L.',   role:'1y Junior Dev',     score:22, color:'#6d4c41' },
              ].map((c, i) => {
                const barColor = c.score >= 70 ? '#2e7d32' : c.score >= 40 ? '#ef6c00' : '#e53935'
                return (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14, padding:'10px 12px', background: i===0 ? 'rgba(0,99,151,0.05)' : 'transparent', borderRadius:'var(--radius-sm)', border: i===0 ? '1px solid rgba(0,99,151,0.15)' : '1px solid transparent' }}>
                    <div style={{ width:28, fontFamily:'var(--font-headline)', fontWeight:800, fontSize:14, color: i===0 ? 'var(--secondary)' : 'var(--outline)', textAlign:'center' }}>
                      {i+1}
                    </div>
                    <div style={{ width:34, height:34, borderRadius:'var(--radius-sm)', background:c.color, display:'grid', placeItems:'center', fontSize:11, fontWeight:700, color:'white', fontFamily:'var(--font-headline)', flexShrink:0 }}>
                      {c.name.split(' ').map(n=>n[0]).join('')}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:13, fontWeight:600, color:'var(--primary)' }}>{c.name}</div>
                      <div style={{ fontSize:11, color:'var(--on-surface-variant)' }}>{c.role}</div>
                    </div>
                    <div style={{ width:130 }}>
                      <div style={{ height:5, background:'var(--surface-container-highest)', borderRadius:'var(--radius-full)', overflow:'hidden', marginBottom:3 }}>
                        <div style={{ height:'100%', width:`${c.score}%`, background:barColor, borderRadius:'var(--radius-full)' }} />
                      </div>
                      <div style={{ fontSize:11, fontWeight:700, color:barColor, textAlign:'right' }}>{c.score}%</div>
                    </div>
                  </div>
                )
              })}

              <div style={{ marginTop:16, padding:'10px 14px', background:'var(--secondary-fixed)', borderRadius:'var(--radius-sm)', fontSize:12, color:'var(--on-secondary-container)', fontWeight:600, display:'flex', alignItems:'center', gap:8 }}>
                <span className="material-symbols-outlined" style={{ fontSize:14 }}>bolt</span>
                4 candidates ranked in 0.8 seconds
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ────────────────────────────── */}
      <section style={{ background:'var(--surface-container-low)', padding:'80px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 60px' }}>
          <div style={{ marginBottom:48 }}>
            <div className="label-upper" style={{ marginBottom:10 }}>Process</div>
            <h2 style={{ fontFamily:'var(--font-headline)', fontSize:32, fontWeight:800, color:'var(--primary)', letterSpacing:'-0.03em' }}>
              How it works
            </h2>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:24 }}>
            {steps.map((s, i) => (
              <div key={i} style={{ position:'relative' }}>
                {/* Connector line */}
                {i < steps.length - 1 && (
                  <div style={{ position:'absolute', top:24, left:'calc(50% + 24px)', right:'-50%', height:1, background:'rgba(196,198,205,0.4)', zIndex:0 }} />
                )}
                <div style={{ background:'var(--surface-container-lowest)', borderRadius:'var(--radius)', padding:'24px 20px', position:'relative', zIndex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
                    <div style={{ width:40, height:40, borderRadius:'var(--radius-sm)', background:'linear-gradient(135deg,var(--primary),var(--primary-container))', display:'grid', placeItems:'center', flexShrink:0 }}>
                      <span className="material-symbols-outlined" style={{ fontSize:18, color:'white' }}>{s.icon}</span>
                    </div>
                    <span style={{ fontFamily:'var(--font-headline)', fontSize:11, fontWeight:800, color:'var(--on-surface-variant)', letterSpacing:'0.1em' }}>{s.n}</span>
                  </div>
                  <h3 style={{ fontFamily:'var(--font-headline)', fontSize:15, fontWeight:700, color:'var(--primary)', marginBottom:8, letterSpacing:'-0.02em' }}>{s.title}</h3>
                  <p style={{ fontSize:12, color:'var(--on-surface-variant)', lineHeight:1.7 }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Two roles section ───────────────────────── */}
      <section style={{ background:'var(--surface)', padding:'80px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 60px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:32 }}>

          {/* Candidate */}
          <div style={{ background:'var(--surface-container-lowest)', borderRadius:'var(--radius)', padding:36, boxShadow:'var(--shadow-ambient)' }}>
            <div style={{ width:48, height:48, borderRadius:'var(--radius-sm)', background:'var(--secondary-fixed)', display:'grid', placeItems:'center', marginBottom:20 }}>
              <span className="material-symbols-outlined" style={{ fontSize:24, color:'var(--secondary)' }}>person</span>
            </div>
            <div className="label-upper" style={{ marginBottom:8, color:'var(--secondary)' }}>For Candidates</div>
            <h3 style={{ fontFamily:'var(--font-headline)', fontSize:22, fontWeight:800, color:'var(--primary)', marginBottom:12, letterSpacing:'-0.02em' }}>
              Your CV,<br />presented at its best
            </h3>
            <p style={{ fontSize:14, color:'var(--on-surface-variant)', lineHeight:1.75, marginBottom:24 }}>
              Upload once, apply everywhere. Track your application status in real time.
              The AI understands your experience even when the words don't match exactly.
            </p>
            <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:10 }}>
              {['Upload PDF or DOCX CV', 'Apply to jobs in one click', 'Track application status', 'Build a skills profile'].map(f => (
                <li key={f} style={{ display:'flex', alignItems:'center', gap:10, fontSize:13, color:'var(--on-surface-variant)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize:16, color:'var(--secondary)' }}>check_circle</span>
                  {f}
                </li>
              ))}
            </ul>
            <div style={{ marginTop:28 }}>
              <Link to="/register"><button className="btn btn-secondary">Join as candidate →</button></Link>
            </div>
          </div>

          {/* Recruiter */}
          <div style={{ background:'var(--gradient-primary)', borderRadius:'var(--radius)', padding:36 }}>
            <div style={{ width:48, height:48, borderRadius:'var(--radius-sm)', background:'rgba(255,255,255,0.12)', display:'grid', placeItems:'center', marginBottom:20 }}>
              <span className="material-symbols-outlined" style={{ fontSize:24, color:'white' }}>domain</span>
            </div>
            <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.6)', marginBottom:8 }}>For Recruiters</div>
            <h3 style={{ fontFamily:'var(--font-headline)', fontSize:22, fontWeight:800, color:'white', marginBottom:12, letterSpacing:'-0.02em' }}>
              Find the right person,<br />not just the right keywords
            </h3>
            <p style={{ fontSize:14, color:'rgba(255,255,255,0.75)', lineHeight:1.75, marginBottom:24 }}>
              Post a job, let the AI screen all applicants, and get a ranked list in seconds.
              Accept, reject, or review candidates with one click.
            </p>
            <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:10 }}>
              {['Post job offers with skill requirements', 'AI ranks every applicant automatically', 'View CV inline or download', 'Manage application status pipeline'].map(f => (
                <li key={f} style={{ display:'flex', alignItems:'center', gap:10, fontSize:13, color:'rgba(255,255,255,0.8)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize:16, color:'rgba(255,255,255,0.9)' }}>check_circle</span>
                  {f}
                </li>
              ))}
            </ul>
            <div style={{ marginTop:28 }}>
              <Link to="/register"><button className="btn btn-ghost" style={{ color:'white', borderColor:'rgba(255,255,255,0.3)' }}>Join as recruiter →</button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tech Stack ──────────────────────────────── */}
      <section style={{ background:'var(--surface-container-low)', padding:'60px 0', borderTop:'1px solid rgba(196,198,205,0.2)' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 60px' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:24 }}>
            <div>
              <div className="label-upper" style={{ marginBottom:6 }}>Technology Stack</div>
              <p style={{ fontSize:13, color:'var(--on-surface-variant)' }}>Built with modern, production-grade tools</p>
            </div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
              {techStack.map(t => (
                <div key={t.label} style={{ background:'var(--surface-container-lowest)', borderRadius:'var(--radius-sm)', padding:'10px 18px', textAlign:'center' }}>
                  <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:14, color:'var(--primary)' }}>{t.label}</div>
                  <div style={{ fontSize:11, color:'var(--on-surface-variant)', marginTop:1 }}>{t.sublabel}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA footer ──────────────────────────────── */}
      <section style={{ background:'var(--gradient-primary)', padding:'80px 60px', textAlign:'center' }}>
        <div style={{ maxWidth:600, margin:'0 auto' }}>
          <h2 style={{ fontFamily:'var(--font-headline)', fontSize:36, fontWeight:800, color:'white', letterSpacing:'-0.03em', marginBottom:16 }}>
            Ready to hire smarter?
          </h2>
          <p style={{ fontSize:16, color:'rgba(255,255,255,0.75)', lineHeight:1.7, marginBottom:36 }}>
            Create your account and experience AI-powered recruitment in under 5 minutes.
          </p>
          <div style={{ display:'flex', gap:14, justifyContent:'center' }}>
            <Link to="/register"><button className="btn btn-lg" style={{ background:'white', color:'var(--primary)', fontWeight:700 }}>Create free account →</button></Link>
            <Link to="/login"><button className="btn btn-ghost btn-lg" style={{ color:'white', borderColor:'rgba(255,255,255,0.3)' }}>Sign in</button></Link>
          </div>
        </div>
      </section>

    </div>
  )
}
