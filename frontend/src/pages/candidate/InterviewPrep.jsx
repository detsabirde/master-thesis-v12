import { useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

const CATEGORIES = ['Behavioural', 'Technical', 'Situational', 'Role-Specific']
const DIFFICULTIES = ['Junior', 'Mid-level', 'Senior']

export default function InterviewPrep() {
  const [jobs, setJobs] = useState([])
  const [jobsLoaded, setJobsLoaded] = useState(false)
  const [selectedJob, setSelectedJob] = useState('')
  const [customRole, setCustomRole] = useState('')
  const [category, setCategory] = useState('Technical')
  const [difficulty, setDifficulty] = useState('Mid-level')
  const [count, setCount] = useState(5)
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [practiceQ, setPracticeQ] = useState(null)
  const [practiceAns, setPracticeAns] = useState('')
  const [feedback, setFeedback] = useState('')
  const [feedbackLoading, setFeedbackLoading] = useState(false)

  const loadJobs = async () => { if (jobsLoaded) return; const r = await api.get('/jobs'); setJobs(r.data); setJobsLoaded(true) }

  const handleGenerate = async () => {
    setLoading(true); setQuestions([]); setExpanded(null)
    const job = jobs.find(j => j._id === selectedJob)
    const roleContext = job ? `${job.title} — ${job.description?.slice(0, 300)}` : (customRole || 'Software Developer')

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2500,
          messages: [{ role: 'user', content: `You are a senior recruiter and interview coach. Generate interview questions and return ONLY valid JSON.

Role: ${roleContext}
Category: ${category}
Difficulty: ${difficulty}
Count: ${count}

Return this exact JSON (no markdown, no code fences):
{
  "questions": [
    {
      "id": 1,
      "question": "Tell me about a time you had to debug a complex production issue under pressure.",
      "category": "${category}",
      "difficulty": "${difficulty}",
      "why": "Tests problem-solving under stress and communication skills.",
      "sampleAnswer": "Structured 3-4 sentence model answer using the STAR method if behavioural, or technical walkthrough if technical.",
      "tips": ["Be specific with metrics", "Show your debugging process", "Highlight what you learned"],
      "followUps": ["What tools did you use?", "How did you prevent it from happening again?"]
    }
  ]
}` }]
        })
      })
      const data = await res.json()
      const text = data.content?.[0]?.text || ''
      const clean = text.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean)
      setQuestions(parsed.questions || [])
    } catch { setQuestions([]) }
    finally { setLoading(false) }
  }

  const handleFeedback = async () => {
    if (!practiceAns.trim() || !practiceQ) return
    setFeedbackLoading(true); setFeedback('')
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 800,
          messages: [{ role: 'user', content: `You are an interview coach. Give concise, actionable feedback on this answer.

Question: "${practiceQ.question}"
Candidate answer: "${practiceAns}"

Provide:
**Score: X/10**
**What worked well:** (2 points)
**What to improve:** (2 points)
**Suggested improvement:** (one better version of a key sentence)` }]
        })
      })
      const data = await res.json()
      setFeedback(data.content?.[0]?.text || '')
    } catch { setFeedback('Feedback failed. Please try again.') }
    finally { setFeedbackLoading(false) }
  }

  const difficultyColor = { Junior:'#2e7d32', 'Mid-level':'#e65100', Senior:'#b71c1c' }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">

        <div className="feature-hero">
          <div style={{ fontSize:11, letterSpacing:'0.1em', color:'rgba(255,255,255,0.6)', marginBottom:6, textTransform:'uppercase', fontWeight:700 }}>AI-Powered</div>
          <h1 style={{ fontSize:26, fontWeight:800, color:'white', letterSpacing:'-0.03em', marginBottom:8 }}>Interview Preparation</h1>
          <p style={{ color:'rgba(255,255,255,0.75)', fontSize:14 }}>AI-generated questions with model answers, follow-ups and real-time feedback on your practice answers</p>
        </div>

        {/* Config */}
        <div className="card" style={{ marginBottom:20 }}>
          <div className="card-title" style={{ marginBottom:16 }}>Generate Interview Questions</div>
          <div className="form-grid form-grid-2" style={{ marginBottom:16 }}>
            <div className="form-group">
              <label className="form-label">Job (optional)</label>
              <select className="form-select" value={selectedJob} onChange={e => setSelectedJob(e.target.value)} onFocus={loadJobs}>
                <option value="">— Or type a role below —</option>
                {jobs.map(j => <option key={j._id} value={j._id}>{j.title}</option>)}
              </select>
            </div>
            {!selectedJob && (
              <div className="form-group">
                <label className="form-label">Target Role</label>
                <input className="form-input" placeholder="e.g. React Developer, Data Engineer…" value={customRole} onChange={e => setCustomRole(e.target.value)} />
              </div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom:12 }}>
            <label className="form-label">Question Category</label>
            <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCategory(c)}
                  className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-outline'}`}>{c}</button>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom:16 }}>
            <label className="form-label">Difficulty Level</label>
            <div style={{ display:'flex', gap:8 }}>
              {DIFFICULTIES.map(d => (
                <button key={d} onClick={() => setDifficulty(d)}
                  className={`btn btn-sm ${difficulty === d ? 'btn-primary' : 'btn-outline'}`}>{d}</button>
              ))}
            </div>
          </div>

          <div className="flex gap-12" style={{ alignItems:'center' }}>
            <div className="form-group" style={{ marginBottom:0 }}>
              <label className="form-label">Number of questions</label>
              <select className="form-select" style={{ width:100 }} value={count} onChange={e => setCount(Number(e.target.value))}>
                {[3, 5, 8, 10].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" style={{ marginTop:16 }} onClick={handleGenerate} disabled={loading}>
              {loading
                ? <><span className="spinner" /> Generating<span className="thinking-dots" /></>
                : <><span className="material-symbols-outlined" style={{ fontSize:16 }}>quiz</span> Generate Questions</>}
            </button>
          </div>
        </div>

        {loading && (
          <div className="card" style={{ textAlign:'center', padding:40 }}>
            <div className="spinner" style={{ width:36, height:36, margin:'0 auto 16px' }} />
            <div style={{ fontFamily:'var(--font-headline)', fontSize:16, color:'var(--primary)' }}>Generating {count} {category} questions<span className="thinking-dots" /></div>
            <div style={{ fontSize:13, color:'var(--on-surface-variant)', marginTop:4 }}>Building model answers and follow-ups…</div>
          </div>
        )}

        {/* Questions List */}
        {questions.length > 0 && !loading && (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {questions.map((q, idx) => (
              <div key={q.id} className="card" style={{ padding:0, overflow:'hidden' }}>
                {/* Header */}
                <div
                  style={{ padding:'16px 20px', cursor:'pointer', display:'flex', alignItems:'flex-start', gap:14 }}
                  onClick={() => setExpanded(expanded === idx ? null : idx)}>
                  <div style={{ width:28, height:28, borderRadius:'50%', background:'var(--secondary)', color:'white', display:'grid', placeItems:'center', fontWeight:700, fontSize:13, flexShrink:0, marginTop:2 }}>{idx + 1}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, color:'var(--primary)', fontSize:14, lineHeight:1.4, marginBottom:6 }}>{q.question}</div>
                    <div style={{ display:'flex', gap:8 }}>
                      <span style={{ fontSize:10, fontWeight:700, padding:'2px 6px', borderRadius:4, background:'#e3f2fd', color:'#1565c0' }}>{q.category}</span>
                      <span style={{ fontSize:10, fontWeight:700, padding:'2px 6px', borderRadius:4, background:'#fce4ec', color: difficultyColor[q.difficulty] || '#555' }}>{q.difficulty}</span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined" style={{ color:'var(--outline)', fontSize:20, flexShrink:0, transform: expanded === idx ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }}>expand_more</span>
                </div>

                {/* Expanded */}
                {expanded === idx && (
                  <div style={{ borderTop:'1px solid var(--outline-variant)', padding:'0 20px 20px' }}>
                    <div style={{ paddingTop:16, marginBottom:16 }}>
                      <div style={{ fontSize:12, fontWeight:700, color:'var(--on-surface-variant)', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.05em' }}>Why interviewers ask this</div>
                      <div style={{ fontSize:13, color:'var(--on-surface)', lineHeight:1.6 }}>{q.why}</div>
                    </div>

                    <div style={{ marginBottom:16, background:'#f0f6ff', borderRadius:'var(--radius)', padding:'14px 16px', borderLeft:'3px solid var(--secondary)' }}>
                      <div style={{ fontSize:12, fontWeight:700, color:'var(--secondary)', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.05em' }}>💡 Model Answer</div>
                      <div style={{ fontSize:13, color:'var(--on-surface)', lineHeight:1.7 }}>{q.sampleAnswer}</div>
                    </div>

                    {q.tips?.length > 0 && (
                      <div style={{ marginBottom:16 }}>
                        <div style={{ fontSize:12, fontWeight:700, color:'var(--on-surface-variant)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.05em' }}>Pro Tips</div>
                        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                          {q.tips.map((t, ti) => (
                            <div key={ti} style={{ display:'flex', gap:8, fontSize:13, color:'var(--on-surface)' }}>
                              <span style={{ color:'var(--secondary)', fontWeight:700 }}>→</span> {t}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {q.followUps?.length > 0 && (
                      <div style={{ marginBottom:16 }}>
                        <div style={{ fontSize:12, fontWeight:700, color:'var(--on-surface-variant)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.05em' }}>Likely Follow-up Questions</div>
                        <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                          {q.followUps.map((f, fi) => (
                            <span key={fi} style={{ fontSize:12, padding:'4px 10px', borderRadius:'var(--radius-sm)', background:'#fff3e0', color:'#e65100', border:'1px solid #ffe0b2' }}>"{f}"</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Practice mode */}
                    <div style={{ borderTop:'1px solid var(--outline-variant)', paddingTop:16 }}>
                      <div style={{ fontSize:12, fontWeight:700, color:'var(--on-surface-variant)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.05em' }}>Practice Your Answer</div>
                      <textarea
                        className="form-textarea" rows={4}
                        placeholder="Write your answer here and get AI feedback…"
                        value={practiceQ?.id === q.id ? practiceAns : ''}
                        onChange={e => { setPracticeQ(q); setPracticeAns(e.target.value); setFeedback('') }}
                      />
                      <button className="btn btn-outline btn-sm" style={{ marginTop:8 }}
                        onClick={() => { setPracticeQ(q); handleFeedback() }}
                        disabled={!practiceAns.trim() || feedbackLoading}>
                        {feedbackLoading && practiceQ?.id === q.id
                          ? <><span className="spinner" /> Getting feedback<span className="thinking-dots" /></>
                          : <><span className="material-symbols-outlined" style={{ fontSize:14 }}>rate_review</span> Get AI Feedback</>}
                      </button>
                      {feedback && practiceQ?.id === q.id && (
                        <div className="ai-response-box" style={{ marginTop:12 }}>{feedback}</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!questions.length && !loading && (
          <div className="card-grid card-grid-3">
            {[
              { icon:'quiz', title:'Role-Specific Questions', desc:'Questions tailored to the exact job title and required skills' },
              { icon:'star', title:'Model Answers', desc:'STAR-method answers and technical walkthroughs for every question' },
              { icon:'rate_review', title:'Real-time Feedback', desc:'Practice your answers and get AI coaching on what to improve' },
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
