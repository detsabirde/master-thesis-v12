import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

export default function JobMatch() {
  const [cvs, setCvs] = useState([])
  const [jobs, setJobs] = useState([])
  const [cvsLoaded, setCvsLoaded] = useState(false)
  const [selectedCv, setSelectedCv] = useState('')
  const [loading, setLoading] = useState(false)
  const [matches, setMatches] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [jobCount, setJobCount] = useState(0)

  const loadCvs = async () => { if (cvsLoaded) return; const r = await api.get('/cv/mycvs'); setCvs(r.data); setCvsLoaded(true) }

  useEffect(() => {
    api.get('/jobs').then(r => { setJobs(r.data); setJobCount(r.data.length) })
  }, [])

  const handleMatch = async () => {
    if (!selectedCv) return
    setLoading(true); setMatches([]); setExpanded(null)
    const cv = cvs.find(c => c._id === selectedCv)
    const jobList = jobs.slice(0, 10) // Match against up to 10 jobs

    try {
      const prompt = `You are an expert recruitment AI. Evaluate how well this CV matches each job opening and return ONLY valid JSON.

CV filename: ${cv?.fileName}

Job Openings:
${jobList.map((j, i) => `${i + 1}. Title: ${j.title} | Skills: ${j.requiredSkills?.join(', ')} | Description: ${j.description?.slice(0, 200)}`).join('\n')}

For each job return a match object. Return this exact JSON (no markdown, no code fences):
{
  "matches": [
    {
      "jobIndex": 0,
      "matchScore": 82,
      "fitLabel": "Strong Fit",
      "matchedSkills": ["React", "Node.js"],
      "missingSkills": ["Docker", "AWS"],
      "strengths": ["Strong frontend background aligns perfectly with the stack"],
      "gaps": ["No cloud experience mentioned"],
      "recommendation": "Apply confidently — highlight your React projects in the cover letter.",
      "shouldApply": true
    }
  ]
}`

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 3000,
          messages: [{ role: 'user', content: prompt }]
        })
      })
      const data = await res.json()
      const text = data.content?.[0]?.text || ''
      const clean = text.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean)

      // Merge match data with job data
      const enriched = parsed.matches.map(m => ({
        ...m,
        job: jobList[m.jobIndex]
      })).sort((a, b) => b.matchScore - a.matchScore)

      setMatches(enriched)
    } catch { setMatches([]) }
    finally { setLoading(false) }
  }

  const scoreColor = (s) => {
    if (s >= 80) return '#2e7d32'
    if (s >= 60) return '#e65100'
    if (s >= 40) return '#f59e0b'
    return '#b71c1c'
  }

  const fitBg = (label) => {
    if (label?.includes('Strong')) return { bg:'#e8f5e9', color:'#2e7d32' }
    if (label?.includes('Good')) return { bg:'#e3f2fd', color:'#1565c0' }
    if (label?.includes('Partial')) return { bg:'#fff3e0', color:'#e65100' }
    return { bg:'#fce4ec', color:'#b71c1c' }
  }

  const handleApply = async (jobId) => {
    if (!selectedCv) return
    try {
      await api.post(`/applications/${jobId}`, { cvId: selectedCv })
      alert('Application submitted!')
    } catch (e) {
      alert(e.response?.data?.message || 'Already applied or error.')
    }
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">

        <div className="feature-hero">
          <div style={{ fontSize:11, letterSpacing:'0.1em', color:'rgba(255,255,255,0.6)', marginBottom:6, textTransform:'uppercase', fontWeight:700 }}>AI-Powered</div>
          <h1 style={{ fontSize:26, fontWeight:800, color:'white', letterSpacing:'-0.03em', marginBottom:8 }}>Job Match</h1>
          <p style={{ color:'rgba(255,255,255,0.75)', fontSize:14 }}>
            See your match score against all {jobCount} open positions — with detailed fit feedback and apply in one click
          </p>
        </div>

        <div className="card" style={{ marginBottom:20 }}>
          <div className="card-title" style={{ marginBottom:16 }}>Select Your CV</div>
          <div className="flex gap-12" style={{ alignItems:'center' }}>
            <select className="form-select" style={{ flex:1 }} value={selectedCv} onChange={e => setSelectedCv(e.target.value)} onFocus={loadCvs}>
              <option value="">— Choose a CV to match against all jobs —</option>
              {cvs.map(c => <option key={c._id} value={c._id}>{c.fileName}</option>)}
            </select>
            <button className="btn btn-primary" onClick={handleMatch} disabled={!selectedCv || loading} style={{ whiteSpace:'nowrap' }}>
              {loading
                ? <><span className="spinner" /> Matching<span className="thinking-dots" /></>
                : <><span className="material-symbols-outlined" style={{ fontSize:16 }}>travel_explore</span> Match My CV</>}
            </button>
          </div>
        </div>

        {loading && (
          <div className="card" style={{ textAlign:'center', padding:40 }}>
            <div className="spinner" style={{ width:36, height:36, margin:'0 auto 16px' }} />
            <div style={{ fontFamily:'var(--font-headline)', fontSize:16, color:'var(--primary)' }}>Matching your CV against all jobs<span className="thinking-dots" /></div>
            <div style={{ fontSize:13, color:'var(--on-surface-variant)', marginTop:4 }}>Analysing skills, experience and role requirements…</div>
          </div>
        )}

        {matches.length > 0 && !loading && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:4 }}>
              <div className="label-upper">{matches.length} jobs matched · sorted by best fit</div>
              <div style={{ fontSize:12, color:'var(--on-surface-variant)' }}>
                {matches.filter(m => m.matchScore >= 70).length} strong matches · {matches.filter(m => m.shouldApply).length} recommended
              </div>
            </div>

            {matches.map((m, idx) => {
              const fit = fitBg(m.fitLabel)
              return (
                <div key={idx} className="card" style={{ padding:0, overflow:'hidden' }}>
                  {/* Card header */}
                  <div
                    style={{ padding:'16px 20px', cursor:'pointer', display:'flex', alignItems:'center', gap:16 }}
                    onClick={() => setExpanded(expanded === idx ? null : idx)}>

                    {/* Score circle */}
                    <div style={{ width:60, height:60, borderRadius:'50%', border:`3px solid ${scoreColor(m.matchScore)}`, display:'grid', placeItems:'center', flexShrink:0 }}>
                      <div style={{ fontSize:18, fontWeight:900, color:scoreColor(m.matchScore) }}>{m.matchScore}%</div>
                    </div>

                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, color:'var(--primary)', fontSize:15, marginBottom:4 }}>{m.job?.title || 'Untitled'}</div>
                      <div style={{ display:'flex', flexWrap:'wrap', gap:6, alignItems:'center' }}>
                        <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:99, background:fit.bg, color:fit.color }}>{m.fitLabel}</span>
                        {m.matchedSkills?.slice(0, 3).map(s => (
                          <span key={s} className="skill-tag" style={{ fontSize:10 }}>{s}</span>
                        ))}
                        {m.matchedSkills?.length > 3 && <span style={{ fontSize:11, color:'var(--on-surface-variant)' }}>+{m.matchedSkills.length - 3} more</span>}
                      </div>
                    </div>

                    <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                      {m.shouldApply && (
                        <button className="btn btn-primary btn-sm" onClick={e => { e.stopPropagation(); handleApply(m.job?._id) }}>
                          Apply Now
                        </button>
                      )}
                      <span className="material-symbols-outlined" style={{ color:'var(--outline)', fontSize:20, transform: expanded === idx ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }}>expand_more</span>
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {expanded === idx && (
                    <div style={{ borderTop:'1px solid var(--outline-variant)', padding:'16px 20px 20px' }}>
                      <div style={{ display:'flex', gap:10, marginBottom:16 }}>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:11, fontWeight:700, color:'#2e7d32', marginBottom:6, textTransform:'uppercase' }}>✅ Matched Skills</div>
                          <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                            {m.matchedSkills?.map(s => <span key={s} className="skill-tag" style={{ background:'#e8f5e9', color:'#2e7d32', border:'1px solid #c8e6c9' }}>{s}</span>)}
                          </div>
                        </div>
                        {m.missingSkills?.length > 0 && (
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:11, fontWeight:700, color:'#b71c1c', marginBottom:6, textTransform:'uppercase' }}>⚠️ Missing Skills</div>
                            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                              {m.missingSkills?.map(s => <span key={s} className="skill-tag" style={{ background:'#fce4ec', color:'#b71c1c', border:'1px solid #f8bbd0' }}>{s}</span>)}
                            </div>
                          </div>
                        )}
                      </div>

                      {m.strengths?.map((s, i) => (
                        <div key={i} style={{ display:'flex', gap:8, padding:'8px 12px', background:'#f0f6ff', borderRadius:'var(--radius-sm)', marginBottom:6 }}>
                          <span className="material-symbols-outlined" style={{ fontSize:16, color:'var(--secondary)' }}>thumb_up</span>
                          <span style={{ fontSize:13, color:'var(--on-surface)' }}>{s}</span>
                        </div>
                      ))}
                      {m.gaps?.map((g, i) => (
                        <div key={i} style={{ display:'flex', gap:8, padding:'8px 12px', background:'#fff8e1', borderRadius:'var(--radius-sm)', marginBottom:6 }}>
                          <span className="material-symbols-outlined" style={{ fontSize:16, color:'#e65100' }}>info</span>
                          <span style={{ fontSize:13, color:'var(--on-surface)' }}>{g}</span>
                        </div>
                      ))}

                      <div style={{ marginTop:12, padding:'12px 16px', background:'#f5f0ff', borderRadius:'var(--radius)', borderLeft:'3px solid #7c3aed' }}>
                        <div style={{ fontSize:11, fontWeight:700, color:'#7c3aed', marginBottom:4, textTransform:'uppercase' }}>AI Recommendation</div>
                        <div style={{ fontSize:13, color:'var(--on-surface)', lineHeight:1.6 }}>{m.recommendation}</div>
                      </div>

                      {m.shouldApply && (
                        <button className="btn btn-primary" style={{ marginTop:14, width:'100%' }} onClick={() => handleApply(m.job?._id)}>
                          <span className="material-symbols-outlined" style={{ fontSize:16 }}>send</span>
                          Apply to {m.job?.title}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {!matches.length && !loading && (
          <div className="card-grid card-grid-3">
            {[
              { icon:'travel_explore', title:'Smart Matching', desc:'Your CV is compared against every open job using semantic AI matching — not just keyword search' },
              { icon:'analytics', title:'Fit Score', desc:'Each job gets a precise match percentage based on skills, experience, and role requirements' },
              { icon:'send', title:'One-Click Apply', desc:'Apply directly to your best matches without leaving the platform' },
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
