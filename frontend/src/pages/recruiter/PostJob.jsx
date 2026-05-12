import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

export default function PostJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title:'', description:'', requiredSkills:'' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/jobs', {
        title: form.title,
        description: form.description,
        requiredSkills: form.requiredSkills.split(',').map(s=>s.trim()).filter(Boolean),
      })
      navigate('/my-jobs')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post job.')
    } finally { setLoading(false) }
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="flex-center gap-12" style={{ marginBottom: 10 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/my-jobs')}>
            <span className="material-symbols-outlined" style={{ fontSize:16 }}>arrow_back</span>
            Back
          </button>
        </div>
        <div className="page-header">
          <h1>Post a Job</h1>
          <p>Create a new job offer for candidates to apply to</p>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24, alignItems:'start' }}>
          <div className="card">
            {error && <div className="alert alert-error" style={{ marginBottom:22 }}>{error}</div>}
            <form onSubmit={submit} className="form-stack">
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input className="form-input" name="title" placeholder="e.g. Senior Backend Developer"
                  value={form.title} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Job Description</label>
                <textarea className="form-textarea" name="description" style={{ minHeight:160 }}
                  placeholder="Describe the role, responsibilities, and what you're looking for…"
                  value={form.description} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Required Skills</label>
                <input className="form-input" name="requiredSkills"
                  placeholder="Node.js, MongoDB, React, Docker  (comma-separated)"
                  value={form.requiredSkills} onChange={handle} />
                <span className="text-sm text-muted" style={{ marginTop:4 }}>
                  These are used by the AI matching engine to evaluate candidates
                </span>
              </div>
              <div className="flex gap-12">
                <button type="button" className="btn btn-ghost" onClick={() => navigate('/my-jobs')}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner" /> Posting…</> : 'Publish Job →'}
                </button>
              </div>
            </form>
          </div>

          {/* Tips panel */}
          <div className="card" style={{ background:'var(--surface-container-low)' }}>
            <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:15, color:'var(--primary)', marginBottom:16 }}>
              Tips for better AI matching
            </div>
            {[
              { icon:'psychology', tip:'List specific technical skills — the AI uses these for exact matching.' },
              { icon:'description', tip:'Write a detailed description. More context = better NLP similarity scores.' },
              { icon:'bolt', tip:'Use industry-standard skill names (e.g. "Node.js" not "NodeJS").' },
            ].map((t, i) => (
              <div key={i} style={{ display:'flex', gap:12, marginBottom:16, alignItems:'flex-start' }}>
                <span className="material-symbols-outlined" style={{ fontSize:18, color:'var(--secondary)', flexShrink:0, marginTop:2 }}>{t.icon}</span>
                <span style={{ fontSize:13, color:'var(--on-surface-variant)', lineHeight:1.6 }}>{t.tip}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
