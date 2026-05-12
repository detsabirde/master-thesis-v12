import { useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

export default function SkillGap() {
  const [cvs, setCvs] = useState([])
  const [jobs, setJobs] = useState([])
  const [cvsLoaded, setCvsLoaded] = useState(false)
  const [jobsLoaded, setJobsLoaded] = useState(false)
  const [selectedCv, setSelectedCv] = useState('')
  const [selectedJob, setSelectedJob] = useState('')
  const [targetRole, setTargetRole] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const loadCvs = async () => { if (cvsLoaded) return; const r = await api.get('/cv/mycvs'); setCvs(r.data); setCvsLoaded(true) }
  const loadJobs = async () => { if (jobsLoaded) return; const r = await api.get('/jobs'); setJobs(r.data); setJobsLoaded(true) }

  const handleAnalyse = async () => {
    if (!selectedCv) return
    setLoading(true); setResult(null)
    const cv = cvs.find(c => c._id === selectedCv)
    const job = jobs.find(j => j._id === selectedJob)
    const roleContext = job ? `${job.title}: ${job.requiredSkills?.join(', ')}` : (targetRole || 'General software development')

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [{ role: 'user', content: `You are a career skills advisor. Analyse skill gaps and return ONLY valid JSON.

CV filename: ${cv?.fileName}
Target role/skills: ${roleContext}

Return this exact JSON (no markdown, no code fences):
{
  "readinessScore": 65,
  "readinessLabel": "Partially Ready",
  "timeline": "3-6 months",
  "currentSkills": ["Python", "SQL", "React"],
  "missingSkills": [
    {"skill": "Docker", "importance": "high", "reason": "Required for deployment workflows"},
    {"skill": "TypeScript", "importance": "medium", "reason": "Preferred by modern teams"},
    {"skill": "System Design", "importance": "high", "reason": "Senior roles require architecture knowledge"}
  ],
  "learningPath": [
    {"phase": 1, "title": "Immediate Focus (Week 1–4)", "skills": ["Docker basics", "TypeScript fundamentals"], "resources": ["Docker official docs", "TypeScript handbook"]},
    {"phase": 2, "title": "Mid-term (Month 2–3)", "skills": ["Kubernetes intro", "System Design principles"], "resources": ["Designing Data-Intensive Applications", "ByteByteGo"]},
    {"phase": 3, "title": "Advanced (Month 4–6)", "skills": ["Cloud Architecture", "Microservices"], "resources": ["AWS Solutions Architect course", "microservices.io"]}
  ],
  "strengths": ["Strong programming fundamentals", "Full-stack experience"],
  "quickWins": ["Add Docker to your CV by completing a weekend project", "Take a free TypeScript course on freeCodeCamp"]
}` }]
        })
      })
      const data = await res.json()
      const text = data.content?.[0]?.text || ''
      const clean = text.replace(/```json|```/g, '').trim()
      setResult(JSON.parse(clean))
    } catch { setResult({ error: 'Analysis failed. Please try again.' }) }
    finally { setLoading(false) }
  }

  const readinessColor = (score) => {
    if (score >= 80) return '#2e7d32'
    if (score >= 60) return '#e65100'
    return '#b71c1c'
  }

  const importanceColor = { high: '#b71c1c', medium: '#e65100', low: '#2e7d32' }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">

        <div className="feature-hero">
          <div style={{ fontSize:11, letterSpacing:'0.1em', color:'rgba(255,255,255,0.6)', marginBottom:6, textTransform:'uppercase', fontWeight:700 }}>AI-Powered</div>
          <h1 style={{ fontSize:26, fontWeight:800, color:'white', letterSpacing:'-0.03em', marginBottom:8 }}>Skill Gap Analysis</h1>
          <p style={{ color:'rgba(255,255,255,0.75)', fontSize:14 }}>Discover your skill gaps, readiness score, and a personalised learning timeline</p>
        </div>

        <div className="card" style={{ marginBottom:20 }}>
          <div className="card-title" style={{ marginBottom:16 }}>Configure Analysis</div>
          <div className="form-grid form-grid-2" style={{ marginBottom:16 }}>
            <div className="form-group">
              <label className="form-label">Your CV *</label>
              <select className="form-select" value={selectedCv} onChange={e => setSelectedCv(e.target.value)} onFocus={loadCvs}>
                <option value="">— Select a CV —</option>
                {cvs.map(c => <option key={c._id} value={c._id}>{c.fileName}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Target Job (optional)</label>
              <select className="form-select" value={selectedJob} onChange={e => setSelectedJob(e.target.value)} onFocus={loadJobs}>
                <option value="">— Or type a target role below —</option>
                {jobs.map(j => <option key={j._id} value={j._id}>{j.title}</option>)}
              </select>
            </div>
          </div>
          {!selectedJob && (
            <div className="form-group" style={{ marginBottom:16 }}>
              <label className="form-label">Target Role / Skills (if no job selected)</label>
              <input className="form-input" placeholder="e.g. Senior Backend Engineer, DevOps Engineer, Data Scientist…" value={targetRole} onChange={e => setTargetRole(e.target.value)} />
            </div>
          )}
          <button className="btn btn-primary" onClick={handleAnalyse} disabled={!selectedCv || loading}>
            {loading
              ? <><span className="spinner" /> Analysing gaps<span className="thinking-dots" /></>
              : <><span className="material-symbols-outlined" style={{ fontSize:16 }}>psychology</span> Analyse Skill Gaps</>}
          </button>
        </div>

        {loading && (
          <div className="card" style={{ textAlign:'center', padding:40 }}>
            <div className="spinner" style={{ width:36, height:36, margin:'0 auto 16px' }} />
            <div style={{ fontFamily:'var(--font-headline)', fontSize:16, color:'var(--primary)' }}>Mapping your skill gaps<span className="thinking-dots" /></div>
            <div style={{ fontSize:13, color:'var(--on-surface-variant)', marginTop:4 }}>Building your personalised learning timeline…</div>
          </div>
        )}

        {result && !loading && !result.error && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

            {/* Readiness Overview */}
            <div className="card-grid card-grid-3">
              <div className="card" style={{ textAlign:'center' }}>
                <div style={{ fontSize:48, fontWeight:900, color:readinessColor(result.readinessScore), lineHeight:1 }}>{result.readinessScore}%</div>
                <div style={{ fontSize:14, fontWeight:700, color:'var(--primary)', marginTop:8 }}>{result.readinessLabel}</div>
                <div style={{ fontSize:12, color:'var(--on-surface-variant)', marginTop:4 }}>Readiness Score</div>
                <div style={{ height:8, background:'#e0e3e5', borderRadius:999, overflow:'hidden', marginTop:12 }}>
                  <div style={{ height:'100%', width:`${result.readinessScore}%`, background:readinessColor(result.readinessScore), borderRadius:999 }} />
                </div>
              </div>
              <div className="card" style={{ textAlign:'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize:40, color:'var(--secondary)', display:'block', marginBottom:8 }}>schedule</span>
                <div style={{ fontSize:20, fontWeight:800, color:'var(--primary)' }}>{result.timeline}</div>
                <div style={{ fontSize:13, color:'var(--on-surface-variant)', marginTop:4 }}>Estimated time to be job-ready</div>
              </div>
              <div className="card" style={{ textAlign:'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize:40, color:'#e65100', display:'block', marginBottom:8 }}>priority_high</span>
                <div style={{ fontSize:20, fontWeight:800, color:'var(--primary)' }}>{result.missingSkills?.filter(s => s.importance === 'high').length || 0}</div>
                <div style={{ fontSize:13, color:'var(--on-surface-variant)', marginTop:4 }}>High-priority skills to learn</div>
              </div>
            </div>

            {/* Current Skills vs Missing */}
            <div className="card-grid card-grid-2">
              <div className="card">
                <div className="card-title" style={{ marginBottom:12 }}>✅ Current Skills</div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {result.currentSkills?.map(s => (
                    <span key={s} className="skill-tag" style={{ background:'#e8f5e9', color:'#2e7d32', border:'1px solid #c8e6c9' }}>{s}</span>
                  ))}
                </div>
              </div>
              <div className="card">
                <div className="card-title" style={{ marginBottom:12 }}>⚠️ Missing Skills</div>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {result.missingSkills?.map(s => (
                    <div key={s.skill} style={{ display:'flex', alignItems:'flex-start', gap:10 }}>
                      <span style={{ fontSize:10, fontWeight:700, padding:'2px 6px', borderRadius:4, background: s.importance === 'high' ? '#fce4ec' : s.importance === 'medium' ? '#fff3e0' : '#e8f5e9', color: importanceColor[s.importance] || '#555', whiteSpace:'nowrap', marginTop:2 }}>{s.importance}</span>
                      <div>
                        <div style={{ fontWeight:600, fontSize:13, color:'var(--primary)' }}>{s.skill}</div>
                        <div style={{ fontSize:11, color:'var(--on-surface-variant)' }}>{s.reason}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Learning Path */}
            <div className="card">
              <div className="card-title" style={{ marginBottom:20 }}>🗺️ Your Learning Path</div>
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                {result.learningPath?.map((phase, idx) => (
                  <div key={phase.phase} style={{ display:'flex', gap:16 }}>
                    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', minWidth:36 }}>
                      <div style={{ width:36, height:36, borderRadius:'50%', background:'var(--secondary)', color:'white', display:'grid', placeItems:'center', fontWeight:800, fontSize:16, flexShrink:0 }}>{idx + 1}</div>
                      {idx < result.learningPath.length - 1 && <div style={{ width:2, flex:1, background:'#e0e3e5', marginTop:4 }} />}
                    </div>
                    <div className="card" style={{ flex:1, marginBottom:0, padding:'14px 16px' }}>
                      <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, color:'var(--primary)', marginBottom:8 }}>{phase.title}</div>
                      <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:10 }}>
                        {phase.skills?.map(s => <span key={s} className="skill-tag">{s}</span>)}
                      </div>
                      <div style={{ fontSize:12, color:'var(--on-surface-variant)' }}>
                        📚 Resources: {phase.resources?.join(' · ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Wins */}
            {result.quickWins?.length > 0 && (
              <div className="card">
                <div className="card-title" style={{ marginBottom:12 }}>⚡ Quick Wins</div>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {result.quickWins.map((w, i) => (
                    <div key={i} style={{ display:'flex', gap:10, padding:'10px 14px', background:'#f0f6ff', borderRadius:'var(--radius)', border:'1px solid #c8dff8' }}>
                      <span className="material-symbols-outlined" style={{ fontSize:18, color:'var(--secondary)', flexShrink:0 }}>bolt</span>
                      <span style={{ fontSize:13, color:'var(--on-surface)', lineHeight:1.5 }}>{w}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {result?.error && <div className="alert alert-error">{result.error}</div>}

        {!result && !loading && (
          <div className="card-grid card-grid-3">
            {[
              { icon:'analytics', title:'Readiness Score', desc:'Get a percentage score showing how ready you are for your target role' },
              { icon:'schedule', title:'Timeline Estimate', desc:'Understand how long it will take to close your skill gaps with focused learning' },
              { icon:'route', title:'Learning Path', desc:'A phased learning plan with specific resources to get you job-ready' },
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
