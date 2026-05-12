import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

const DOMAINS = ['Frontend', 'Backend', 'Data Science', 'DevOps', 'AI/ML', 'Mobile', 'Cloud', 'Cybersecurity']

export default function LearningPath() {
  const [cvs, setCvs] = useState([])
  const [cvsLoaded, setCvsLoaded] = useState(false)
  const [selectedCv, setSelectedCv] = useState('')
  const [domain, setDomain] = useState('Frontend')
  const [level, setLevel] = useState('intermediate')
  const [loading, setLoading] = useState(false)
  const [path, setPath] = useState(null)
  const [progress, setProgress] = useState({}) // { moduleId: true/false }

  const loadCvs = async () => { if (cvsLoaded) return; const r = await api.get('/cv/mycvs'); setCvs(r.data); setCvsLoaded(true) }

  // Persist progress in localStorage
  const storageKey = `lp_progress_${selectedCv}_${domain}`
  useEffect(() => {
    if (selectedCv && domain) {
      const saved = localStorage.getItem(storageKey)
      if (saved) setProgress(JSON.parse(saved))
    }
  }, [selectedCv, domain])

  const toggleModule = (id) => {
    const updated = { ...progress, [id]: !progress[id] }
    setProgress(updated)
    localStorage.setItem(storageKey, JSON.stringify(updated))
  }

  const handleGenerate = async () => {
    setLoading(true); setPath(null)
    const cv = cvs.find(c => c._id === selectedCv)

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2500,
          messages: [{ role: 'user', content: `You are a learning path designer. Create a personalised learning roadmap and return ONLY valid JSON.

CV filename: ${cv?.fileName || 'Not provided'}
Domain: ${domain}
Level: ${level}

Return this exact JSON (no markdown, no code fences):
{
  "title": "Frontend Developer Roadmap",
  "summary": "A 12-week personalised learning plan...",
  "totalWeeks": 12,
  "weeklyHours": 8,
  "modules": [
    {
      "id": "m1",
      "week": "Week 1-2",
      "title": "Core Foundations",
      "description": "Solidify HTML5, CSS3 and JS ES6+ fundamentals",
      "skills": ["HTML5 semantics", "CSS Grid & Flexbox", "ES6+ syntax"],
      "resources": [
        {"type": "course", "name": "The Odin Project", "url": "https://theodinproject.com", "free": true},
        {"type": "docs", "name": "MDN Web Docs", "url": "https://developer.mozilla.org", "free": true}
      ],
      "project": "Build a responsive portfolio landing page",
      "estimatedHours": 16
    },
    {
      "id": "m2",
      "week": "Week 3-4",
      "title": "React Fundamentals",
      "description": "Components, props, state and hooks",
      "skills": ["Components", "useState/useEffect", "Props & lifting state"],
      "resources": [
        {"type": "course", "name": "React Official Docs", "url": "https://react.dev", "free": true},
        {"type": "video", "name": "Scrimba React course", "url": "https://scrimba.com", "free": false}
      ],
      "project": "Build a task manager with CRUD operations",
      "estimatedHours": 20
    }
  ],
  "certifications": [
    {"name": "Meta Front-End Developer Certificate", "platform": "Coursera", "estimatedMonths": 7, "free": false},
    {"name": "freeCodeCamp Responsive Web Design", "platform": "freeCodeCamp", "estimatedMonths": 2, "free": true}
  ],
  "jobReadyMilestone": "After Week 10 you should be ready to apply for junior roles"
}` }]
        })
      })
      const data = await res.json()
      const text = data.content?.[0]?.text || ''
      const clean = text.replace(/```json|```/g, '').trim()
      setPath(JSON.parse(clean))
      setProgress({})
    } catch { setPath(null) }
    finally { setLoading(false) }
  }

  const completedCount = path ? path.modules?.filter(m => progress[m.id]).length : 0
  const totalModules = path?.modules?.length || 0
  const progressPct = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0
  const totalHours = path?.modules?.reduce((sum, m) => sum + (m.estimatedHours || 0), 0) || 0
  const hoursLeft = path?.modules?.filter(m => !progress[m.id]).reduce((sum, m) => sum + (m.estimatedHours || 0), 0) || 0

  const resourceIcon = { course:'school', docs:'menu_book', video:'play_circle', book:'import_contacts', practice:'code' }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">

        <div className="feature-hero">
          <div style={{ fontSize:11, letterSpacing:'0.1em', color:'rgba(255,255,255,0.6)', marginBottom:6, textTransform:'uppercase', fontWeight:700 }}>AI-Powered</div>
          <h1 style={{ fontSize:26, fontWeight:800, color:'white', letterSpacing:'-0.03em', marginBottom:8 }}>Learning Path</h1>
          <p style={{ color:'rgba(255,255,255,0.75)', fontSize:14 }}>Your personalised week-by-week roadmap with curated resources, projects and progress tracking</p>
        </div>

        {/* Config */}
        <div className="card" style={{ marginBottom:20 }}>
          <div className="card-title" style={{ marginBottom:16 }}>Build Your Learning Path</div>
          <div className="form-group" style={{ marginBottom:12 }}>
            <label className="form-label">CV (optional — personalises the plan)</label>
            <select className="form-select" value={selectedCv} onChange={e => setSelectedCv(e.target.value)} onFocus={loadCvs}>
              <option value="">— No CV (use domain & level only) —</option>
              {cvs.map(c => <option key={c._id} value={c._id}>{c.fileName}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom:12 }}>
            <label className="form-label">Domain</label>
            <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
              {DOMAINS.map(d => (
                <button key={d} onClick={() => setDomain(d)}
                  className={`btn btn-sm ${domain === d ? 'btn-primary' : 'btn-outline'}`}>{d}</button>
              ))}
            </div>
          </div>
          <div className="form-group" style={{ marginBottom:16 }}>
            <label className="form-label">Current Level</label>
            <div style={{ display:'flex', gap:8 }}>
              {['beginner', 'intermediate', 'advanced'].map(l => (
                <button key={l} onClick={() => setLevel(l)}
                  className={`btn btn-sm ${level === l ? 'btn-primary' : 'btn-outline'}`} style={{ textTransform:'capitalize' }}>{l}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleGenerate} disabled={loading}>
            {loading
              ? <><span className="spinner" /> Building your path<span className="thinking-dots" /></>
              : <><span className="material-symbols-outlined" style={{ fontSize:16 }}>route</span> Generate My Learning Path</>}
          </button>
        </div>

        {loading && (
          <div className="card" style={{ textAlign:'center', padding:40 }}>
            <div className="spinner" style={{ width:36, height:36, margin:'0 auto 16px' }} />
            <div style={{ fontFamily:'var(--font-headline)', fontSize:16, color:'var(--primary)' }}>Building your {domain} roadmap<span className="thinking-dots" /></div>
            <div style={{ fontSize:13, color:'var(--on-surface-variant)', marginTop:4 }}>Curating resources and weekly milestones…</div>
          </div>
        )}

        {path && !loading && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

            {/* Progress Overview */}
            <div className="card-grid card-grid-4" style={{ '--col-min':'160px' }}>
              {[
                { label:'Progress', value:`${progressPct}%`, icon:'percent', color:'var(--secondary)' },
                { label:'Modules Done', value:`${completedCount}/${totalModules}`, icon:'task_alt', color:'#2e7d32' },
                { label:'Hours Left', value:`~${hoursLeft}h`, icon:'schedule', color:'#e65100' },
                { label:'Total Duration', value:`${path.totalWeeks} weeks`, icon:'calendar_month', color:'#7c3aed' },
              ].map(s => (
                <div className="stat-card" key={s.label}>
                  <span className="material-symbols-outlined" style={{ fontSize:20, color:s.color, marginBottom:6, display:'block' }}>{s.icon}</span>
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-value">{s.value}</div>
                </div>
              ))}
            </div>

            {/* Progress bar */}
            {completedCount > 0 && (
              <div className="card" style={{ padding:'14px 20px' }}>
                <div className="flex-between" style={{ marginBottom:8 }}>
                  <span style={{ fontSize:13, fontWeight:600, color:'var(--primary)' }}>Overall Progress</span>
                  <span style={{ fontSize:13, fontWeight:700, color:'var(--secondary)' }}>{progressPct}%</span>
                </div>
                <div style={{ height:10, background:'#e0e3e5', borderRadius:999, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${progressPct}%`, background:'linear-gradient(90deg,var(--secondary),#2e7d32)', borderRadius:999, transition:'width 0.5s ease' }} />
                </div>
                <div style={{ fontSize:12, color:'var(--on-surface-variant)', marginTop:6 }}>{path.summary}</div>
              </div>
            )}

            {/* Modules */}
            <div className="card-title" style={{ marginBottom:4 }}>📅 Weekly Modules</div>
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {path.modules?.map((m, idx) => {
                const done = !!progress[m.id]
                return (
                  <div key={m.id} className="card" style={{ opacity: done ? 0.75 : 1, borderLeft: done ? '4px solid #2e7d32' : '4px solid transparent', padding:'16px 20px' }}>
                    <div className="flex-between" style={{ marginBottom:10 }}>
                      <div style={{ display:'flex', gap:12, alignItems:'center' }}>
                        <div style={{ width:36, height:36, borderRadius:'50%', background: done ? '#e8f5e9' : 'var(--secondary)', color: done ? '#2e7d32' : 'white', display:'grid', placeItems:'center', flexShrink:0 }}>
                          {done
                            ? <span className="material-symbols-outlined" style={{ fontSize:20 }}>check</span>
                            : <span style={{ fontWeight:800, fontSize:14 }}>{idx + 1}</span>}
                        </div>
                        <div>
                          <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, color:'var(--primary)', fontSize:14 }}>{m.title}</div>
                          <div style={{ fontSize:12, color:'var(--on-surface-variant)' }}>{m.week} · ~{m.estimatedHours}h</div>
                        </div>
                      </div>
                      <button
                        className={`btn btn-sm ${done ? 'btn-outline' : 'btn-primary'}`}
                        onClick={() => toggleModule(m.id)}>
                        {done ? 'Undo' : 'Mark Done'}
                      </button>
                    </div>

                    <div style={{ fontSize:13, color:'var(--on-surface)', lineHeight:1.6, marginBottom:10 }}>{m.description}</div>

                    {m.skills?.length > 0 && (
                      <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:10 }}>
                        {m.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
                      </div>
                    )}

                    {m.project && (
                      <div style={{ display:'flex', gap:8, padding:'8px 12px', background:'#f5f0ff', borderRadius:'var(--radius-sm)', marginBottom:10 }}>
                        <span className="material-symbols-outlined" style={{ fontSize:16, color:'#7c3aed' }}>build</span>
                        <span style={{ fontSize:12, color:'#7c3aed', fontWeight:600 }}>Project: </span>
                        <span style={{ fontSize:12, color:'var(--on-surface)' }}>{m.project}</span>
                      </div>
                    )}

                    {m.resources?.length > 0 && (
                      <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                        {m.resources.map((r, ri) => (
                          <a key={ri} href={r.url} target="_blank" rel="noopener noreferrer"
                            style={{ display:'flex', alignItems:'center', gap:5, fontSize:12, padding:'4px 10px', borderRadius:'var(--radius-sm)', background: r.free ? '#e8f5e9' : '#e3f2fd', color: r.free ? '#2e7d32' : '#1565c0', border:`1px solid ${r.free ? '#c8e6c9' : '#bbdefb'}`, textDecoration:'none' }}>
                            <span className="material-symbols-outlined" style={{ fontSize:13 }}>{resourceIcon[r.type] || 'link'}</span>
                            {r.name}
                            {r.free && <span style={{ fontSize:9, fontWeight:700 }}>FREE</span>}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Certifications */}
            {path.certifications?.length > 0 && (
              <div className="card">
                <div className="card-title" style={{ marginBottom:16 }}>🏆 Recommended Certifications</div>
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {path.certifications.map((c, i) => (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:14, padding:'12px 16px', background:'#fffde7', borderRadius:'var(--radius)', border:'1px solid #fff9c4' }}>
                      <span className="material-symbols-outlined" style={{ fontSize:24, color:'#f59e0b' }}>workspace_premium</span>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:700, fontSize:13, color:'var(--primary)' }}>{c.name}</div>
                        <div style={{ fontSize:12, color:'var(--on-surface-variant)' }}>{c.platform} · ~{c.estimatedMonths} months</div>
                      </div>
                      <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:99, background: c.free ? '#e8f5e9' : '#fce4ec', color: c.free ? '#2e7d32' : '#b71c1c' }}>{c.free ? 'FREE' : 'PAID'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {path.jobReadyMilestone && (
              <div className="card" style={{ background:'linear-gradient(135deg,#e3f2fd,#f0f6ff)', border:'1px solid #bbdefb' }}>
                <div style={{ display:'flex', gap:12, alignItems:'center' }}>
                  <span className="material-symbols-outlined" style={{ fontSize:32, color:'var(--secondary)' }}>emoji_events</span>
                  <div>
                    <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, color:'var(--primary)', marginBottom:4 }}>Job-Ready Milestone</div>
                    <div style={{ fontSize:13, color:'var(--on-surface)', lineHeight:1.6 }}>{path.jobReadyMilestone}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {!path && !loading && (
          <div className="card-grid card-grid-3">
            {[
              { icon:'route', title:'Personalised Roadmap', desc:'Weekly learning plans tailored to your CV and target domain' },
              { icon:'task_alt', title:'Progress Tracking', desc:'Mark modules complete and track your journey to job-ready status' },
              { icon:'workspace_premium', title:'Certifications', desc:'Curated free and paid certifications that boost your profile' },
            ].map(f => (
              <div className="card" key={f.title}>
                <span className="material-symbols-outlined" style={{ fontSize:26, color:'var(--secondary)', marginBottom:12, display:'block' }}>{f.icon}</span>
                <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, color:'var(--primary)', marginBottom:6 }}>{f.title}</div>
                <div style={{ fontSize:12, color:'var(--on-surface-variant)', lineHeight:1.6 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
