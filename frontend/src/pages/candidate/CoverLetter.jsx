import { useState, useRef } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

const TABS = ['Generate', 'Score & Grade', 'Improve']

export default function CoverLetter() {
  const [tab, setTab] = useState(0)
  const [cvs, setCvs] = useState([])
  const [jobs, setJobs] = useState([])
  const [cvsLoaded, setCvsLoaded] = useState(false)
  const [jobsLoaded, setJobsLoaded] = useState(false)

  // Generate tab
  const [genCv, setGenCv] = useState('')
  const [genJob, setGenJob] = useState('')
  const [genTone, setGenTone] = useState('professional')
  const [genResult, setGenResult] = useState('')
  const [genLoading, setGenLoading] = useState(false)

  // Score tab
  const [scoreLetter, setScoreLetter] = useState('')
  const [scoreJobDesc, setScoreJobDesc] = useState('')
  const [scoreResult, setScoreResult] = useState(null)
  const [scoreLoading, setScoreLoading] = useState(false)

  // Improve tab
  const [improvePara, setImprovePara] = useState('')
  const [improveContext, setImproveContext] = useState('')
  const [improveResult, setImproveResult] = useState('')
  const [improveLoading, setImproveLoading] = useState(false)

  const loadCvs = async () => {
    if (cvsLoaded) return
    const r = await api.get('/cv/mycvs'); setCvs(r.data); setCvsLoaded(true)
  }
  const loadJobs = async () => {
    if (jobsLoaded) return
    const r = await api.get('/jobs'); setJobs(r.data); setJobsLoaded(true)
  }

  const callClaude = async (prompt) => {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }]
      })
    })
    const data = await res.json()
    return data.content?.[0]?.text || ''
  }

  // ── Generate ──
  const handleGenerate = async () => {
    if (!genCv || !genJob) return
    setGenLoading(true); setGenResult('')
    const cv = cvs.find(c => c._id === genCv)
    const job = jobs.find(j => j._id === genJob)
    try {
      const text = await callClaude(`You are an expert career coach. Generate a compelling ${genTone} cover letter.

CV filename: ${cv?.fileName}
Job Title: ${job?.title}
Job Description: ${job?.description?.slice(0, 600)}
Required Skills: ${job?.requiredSkills?.join(', ')}

Write a full cover letter (3-4 paragraphs) that:
1. Opens with a strong hook referencing the specific role
2. Demonstrates relevant experience and skills
3. Shows genuine interest in the company/role
4. Closes with a confident call to action

Tone: ${genTone}. Do not include placeholder brackets — write it as if the candidate is highly qualified.`)
      setGenResult(text)
    } catch { setGenResult('Generation failed. Please try again.') }
    finally { setGenLoading(false) }
  }

  // ── Score ──
  const handleScore = async () => {
    if (!scoreLetter.trim()) return
    setScoreLoading(true); setScoreResult(null)
    try {
      const text = await callClaude(`You are a recruitment expert. Evaluate this cover letter and return ONLY valid JSON.

Cover Letter:
"""
${scoreLetter.slice(0, 1200)}
"""

Job Description (optional context):
"""
${scoreJobDesc.slice(0, 400)}
"""

Return this exact JSON structure (no markdown, no code fences):
{
  "overallScore": 78,
  "grade": "B+",
  "criteria": [
    {"name": "Relevance to Role", "score": 80, "comment": "..."},
    {"name": "Professional Tone", "score": 85, "comment": "..."},
    {"name": "Clarity & Structure", "score": 75, "comment": "..."},
    {"name": "Personalization", "score": 70, "comment": "..."},
    {"name": "Call to Action", "score": 80, "comment": "..."}
  ],
  "strengths": ["...", "..."],
  "improvements": ["...", "..."],
  "summary": "One sentence overall verdict."
}`)
      const clean = text.replace(/```json|```/g, '').trim()
      setScoreResult(JSON.parse(clean))
    } catch { setScoreResult({ error: 'Scoring failed. Please try again.' }) }
    finally { setScoreLoading(false) }
  }

  // ── Improve ──
  const handleImprove = async () => {
    if (!improvePara.trim()) return
    setImproveLoading(true); setImproveResult('')
    try {
      const text = await callClaude(`You are a professional cover letter editor. Improve the following paragraph.

Original paragraph:
"""
${improvePara}
"""

Context / goal: ${improveContext || 'Make it more compelling and professional'}

Provide:
1. **Improved version** — rewritten paragraph
2. **What changed** — 2-3 bullet points explaining key improvements
3. **Alternative opening sentence** — one alternative for variety`)
      setImproveResult(text)
    } catch { setImproveResult('Improvement failed. Please try again.') }
    finally { setImproveLoading(false) }
  }

  const gradeColor = (g) => {
    if (!g) return 'var(--outline)'
    const first = g[0]
    if (first === 'A') return '#2e7d32'
    if (first === 'B') return '#006397'
    if (first === 'C') return '#e65100'
    return '#b71c1c'
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">

        <div className="feature-hero">
          <div style={{ fontSize:11,letterSpacing:'0.1em',color:'rgba(255,255,255,0.6)',marginBottom:6,textTransform:'uppercase',fontWeight:700 }}>AI-Powered</div>
          <h1 style={{ fontSize:26,fontWeight:800,color:'white',letterSpacing:'-0.03em',marginBottom:8 }}>Cover Letter Studio</h1>
          <p style={{ color:'rgba(255,255,255,0.75)',fontSize:14 }}>Generate, score, and perfect your cover letters with AI guidance</p>
        </div>

        {/* Tabs */}
        <div className="tab-bar" style={{ marginBottom:24 }}>
          {TABS.map((t, i) => (
            <button key={t} className={`tab-btn${tab === i ? ' active' : ''}`} onClick={() => setTab(i)}>
              <span className="material-symbols-outlined" style={{ fontSize:16 }}>
                {['edit_note', 'grade', 'auto_fix_high'][i]}
              </span>
              {t}
            </button>
          ))}
        </div>

        {/* ── TAB 0: Generate ── */}
        {tab === 0 && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="card">
              <div className="card-title" style={{ marginBottom:16 }}>Cover Letter Details</div>
              <div className="form-grid form-grid-2" style={{ marginBottom:16 }}>
                <div className="form-group">
                  <label className="form-label">Select CV</label>
                  <select className="form-select" value={genCv} onChange={e => setGenCv(e.target.value)} onFocus={loadCvs}>
                    <option value="">— Choose your CV —</option>
                    {cvs.map(c => <option key={c._id} value={c._id}>{c.fileName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Select Job</label>
                  <select className="form-select" value={genJob} onChange={e => setGenJob(e.target.value)} onFocus={loadJobs}>
                    <option value="">— Choose a job —</option>
                    {jobs.map(j => <option key={j._id} value={j._id}>{j.title}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group" style={{ marginBottom:16 }}>
                <label className="form-label">Tone</label>
                <div style={{ display:'flex', gap:10 }}>
                  {['professional','confident','enthusiastic','concise'].map(t => (
                    <button key={t} onClick={() => setGenTone(t)}
                      className={`btn btn-sm ${genTone === t ? 'btn-primary' : 'btn-outline'}`}
                      style={{ textTransform:'capitalize' }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <button className="btn btn-primary" onClick={handleGenerate} disabled={!genCv || !genJob || genLoading}>
                {genLoading
                  ? <><span className="spinner" /> Generating<span className="thinking-dots" /></>
                  : <><span className="material-symbols-outlined" style={{ fontSize:16 }}>auto_awesome</span> Generate Cover Letter</>}
              </button>
            </div>

            {genLoading && (
              <div className="card" style={{ textAlign:'center', padding:40 }}>
                <div className="spinner" style={{ width:36, height:36, margin:'0 auto 16px' }} />
                <div style={{ fontFamily:'var(--font-headline)', fontSize:16, color:'var(--primary)' }}>Writing your cover letter<span className="thinking-dots" /></div>
                <div style={{ fontSize:13, color:'var(--on-surface-variant)', marginTop:4 }}>Tailoring content to the job requirements…</div>
              </div>
            )}

            {genResult && !genLoading && (
              <div className="card">
                <div className="flex-between" style={{ marginBottom:16 }}>
                  <div className="card-title">✉️ Generated Cover Letter</div>
                  <div className="flex gap-8">
                    <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(genResult)}>
                      <span className="material-symbols-outlined" style={{ fontSize:14 }}>content_copy</span> Copy
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={handleGenerate}>
                      <span className="material-symbols-outlined" style={{ fontSize:14 }}>refresh</span> Regenerate
                    </button>
                  </div>
                </div>
                <div className="ai-response-box" style={{ whiteSpace:'pre-wrap', lineHeight:1.8 }}>{genResult}</div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 1: Score & Grade ── */}
        {tab === 1 && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="card">
              <div className="card-title" style={{ marginBottom:16 }}>Paste Your Cover Letter</div>
              <div className="form-group" style={{ marginBottom:12 }}>
                <label className="form-label">Cover Letter Text</label>
                <textarea className="form-textarea" rows={8} placeholder="Paste your cover letter here…" value={scoreLetter} onChange={e => setScoreLetter(e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom:16 }}>
                <label className="form-label">Job Description (optional — improves accuracy)</label>
                <textarea className="form-textarea" rows={3} placeholder="Paste the job description for context…" value={scoreJobDesc} onChange={e => setScoreJobDesc(e.target.value)} />
              </div>
              <button className="btn btn-primary" onClick={handleScore} disabled={!scoreLetter.trim() || scoreLoading}>
                {scoreLoading
                  ? <><span className="spinner" /> Scoring<span className="thinking-dots" /></>
                  : <><span className="material-symbols-outlined" style={{ fontSize:16 }}>grade</span> Score My Cover Letter</>}
              </button>
            </div>

            {scoreLoading && (
              <div className="card" style={{ textAlign:'center', padding:40 }}>
                <div className="spinner" style={{ width:36, height:36, margin:'0 auto 16px' }} />
                <div style={{ fontFamily:'var(--font-headline)', fontSize:16, color:'var(--primary)' }}>Evaluating your letter<span className="thinking-dots" /></div>
              </div>
            )}

            {scoreResult && !scoreLoading && !scoreResult.error && (
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                {/* Overall score */}
                <div className="card" style={{ display:'flex', alignItems:'center', gap:32 }}>
                  <div style={{ textAlign:'center', minWidth:100 }}>
                    <div style={{ fontSize:52, fontWeight:900, color:gradeColor(scoreResult.grade), lineHeight:1 }}>{scoreResult.grade}</div>
                    <div style={{ fontSize:13, color:'var(--on-surface-variant)', marginTop:4 }}>Grade</div>
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:18, color:'var(--primary)', marginBottom:4 }}>
                      Overall Score: {scoreResult.overallScore}/100
                    </div>
                    <div style={{ height:10, background:'#e0e3e5', borderRadius:999, overflow:'hidden', marginBottom:10 }}>
                      <div style={{ height:'100%', width:`${scoreResult.overallScore}%`, background:`linear-gradient(90deg, var(--secondary), #006397)`, borderRadius:999, transition:'width 0.8s ease' }} />
                    </div>
                    <div style={{ fontSize:13, color:'var(--on-surface-variant)' }}>{scoreResult.summary}</div>
                  </div>
                </div>

                {/* Criteria breakdown */}
                <div className="card">
                  <div className="card-title" style={{ marginBottom:16 }}>Criteria Breakdown</div>
                  <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                    {scoreResult.criteria?.map(c => (
                      <div key={c.name}>
                        <div className="flex-between" style={{ marginBottom:4 }}>
                          <span style={{ fontSize:13, fontWeight:600, color:'var(--primary)' }}>{c.name}</span>
                          <span style={{ fontSize:13, fontWeight:700, color:'var(--secondary)' }}>{c.score}/100</span>
                        </div>
                        <div style={{ height:6, background:'#e0e3e5', borderRadius:999, overflow:'hidden', marginBottom:4 }}>
                          <div style={{ height:'100%', width:`${c.score}%`, background:'var(--secondary)', borderRadius:999 }} />
                        </div>
                        <div style={{ fontSize:11, color:'var(--on-surface-variant)' }}>{c.comment}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Strengths & Improvements */}
                <div className="card-grid card-grid-2">
                  <div className="card">
                    <div className="card-title" style={{ marginBottom:12 }}>✅ Strengths</div>
                    <ul style={{ margin:0, paddingLeft:18, display:'flex', flexDirection:'column', gap:8 }}>
                      {scoreResult.strengths?.map((s, i) => (
                        <li key={i} style={{ fontSize:13, color:'var(--on-surface)', lineHeight:1.5 }}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="card">
                    <div className="card-title" style={{ marginBottom:12 }}>🔧 Improvements</div>
                    <ul style={{ margin:0, paddingLeft:18, display:'flex', flexDirection:'column', gap:8 }}>
                      {scoreResult.improvements?.map((s, i) => (
                        <li key={i} style={{ fontSize:13, color:'var(--on-surface)', lineHeight:1.5 }}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
            {scoreResult?.error && <div className="alert alert-error">{scoreResult.error}</div>}
          </div>
        )}

        {/* ── TAB 2: Improve ── */}
        {tab === 2 && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="card">
              <div className="card-title" style={{ marginBottom:16 }}>Paragraph Improver</div>
              <div className="form-group" style={{ marginBottom:12 }}>
                <label className="form-label">Paste a paragraph to improve</label>
                <textarea className="form-textarea" rows={5} placeholder="Paste any paragraph from your cover letter…" value={improvePara} onChange={e => setImprovePara(e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom:16 }}>
                <label className="form-label">Improvement goal (optional)</label>
                <input className="form-input" placeholder="e.g. Make it more confident, add quantifiable achievements…" value={improveContext} onChange={e => setImproveContext(e.target.value)} />
              </div>
              <button className="btn btn-primary" onClick={handleImprove} disabled={!improvePara.trim() || improveLoading}>
                {improveLoading
                  ? <><span className="spinner" /> Improving<span className="thinking-dots" /></>
                  : <><span className="material-symbols-outlined" style={{ fontSize:16 }}>auto_fix_high</span> Improve Paragraph</>}
              </button>
            </div>

            {improveLoading && (
              <div className="card" style={{ textAlign:'center', padding:40 }}>
                <div className="spinner" style={{ width:36, height:36, margin:'0 auto 16px' }} />
                <div style={{ fontFamily:'var(--font-headline)', fontSize:16, color:'var(--primary)' }}>Enhancing your paragraph<span className="thinking-dots" /></div>
              </div>
            )}

            {improveResult && !improveLoading && (
              <div className="card">
                <div className="flex-between" style={{ marginBottom:16 }}>
                  <div className="card-title">✨ Improved Version</div>
                  <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(improveResult)}>
                    <span className="material-symbols-outlined" style={{ fontSize:14 }}>content_copy</span> Copy
                  </button>
                </div>
                <div className="ai-response-box">{improveResult}</div>
              </div>
            )}

            {!improveResult && !improveLoading && (
              <div className="card-grid card-grid-3">
                {[
                  { icon:'format_quote', title:'Opening Hook', desc:'Strengthen your opening sentence to grab the recruiter\'s attention immediately' },
                  { icon:'psychology', title:'Value Proposition', desc:'Clarify what unique value you bring to the role and company' },
                  { icon:'handshake', title:'Closing CTA', desc:'End with a confident, specific call to action that prompts a response' },
                ].map(f => (
                  <div className="card" key={f.title}>
                    <span className="material-symbols-outlined" style={{ fontSize:26, color:'var(--secondary)', marginBottom:12, display:'block' }}>{f.icon}</span>
                    <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, color:'var(--primary)', marginBottom:6 }}>{f.title}</div>
                    <div style={{ fontSize:12, color:'var(--on-surface-variant)', lineHeight:1.6 }}>{f.desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
