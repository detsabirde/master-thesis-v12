import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

export default function MyJobs() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [editModal, setEditModal] = useState(null)
  const [editForm, setEditForm] = useState({ title:'', description:'', requiredSkills:'' })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState({ type:'', text:'' })

  const fetchJobs = () => {
    api.get('/jobs').then(r => setJobs(r.data)).finally(() => setLoading(false))
  }
  useEffect(() => { fetchJobs() }, [])

  const openEdit = (job) => {
    setEditForm({ title: job.title, description: job.description, requiredSkills: (job.requiredSkills||[]).join(', ') })
    setEditModal(job)
  }

  const saveEdit = async () => {
    setSaving(true)
    try {
      await api.put(`/jobs/${editModal._id}`, {
        title: editForm.title,
        description: editForm.description,
        requiredSkills: editForm.requiredSkills.split(',').map(s=>s.trim()).filter(Boolean),
      })
      setMsg({ type:'success', text:'Job updated.' })
      setEditModal(null)
      fetchJobs()
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Update failed.' })
    } finally { setSaving(false) }
  }

  const deleteJob = async (id) => {
    if (!confirm('Delete this job? All applications will be lost.')) return
    await api.delete(`/jobs/${id}`)
    setJobs(jobs.filter(j => j._id !== id))
    setMsg({ type:'success', text:'Job deleted.' })
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="flex-between" style={{ marginBottom: 32 }}>
          <div>
            <h1 style={{ fontFamily:'var(--font-headline)', fontSize:28, fontWeight:800, color:'var(--primary)', letterSpacing:'-0.03em' }}>My Jobs</h1>
            <p style={{ color:'var(--on-surface-variant)', marginTop:4, fontSize:14 }}>Manage your postings and review applicants</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/post-job')}>
            <span className="material-symbols-outlined" style={{ fontSize:16 }}>add</span>
            Post New Job
          </button>
        </div>

        {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom:24 }}>{msg.text}</div>}

        {loading ? (
          <div className="empty-state"><div className="spinner" style={{ width:28, height:28 }} /></div>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💼</div>
            <div className="empty-state-title">No jobs posted yet</div>
            <div className="empty-state-sub">Create your first job offer to start receiving applications</div>
          </div>
        ) : (
          <div className="card-grid card-grid-2">
            {jobs.map(job => (
              <div className="job-card" key={job._id}>
                <div className="job-card-title">{job.title}</div>
                <div className="job-card-desc">{job.description}</div>
                {job.requiredSkills?.length > 0 && (
                  <div className="job-card-skills">
                    {job.requiredSkills.map(s => <span key={s} className="skill-tag">{s}</span>)}
                  </div>
                )}
                <div className="job-card-footer">
                  <span className="job-card-date">{new Date(job.createdAt).toLocaleDateString()}</span>
                  <div className="flex gap-8">
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/applicants/${job._id}`)}>
                      <span className="material-symbols-outlined" style={{ fontSize:14 }}>group</span>
                      Applicants
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(job)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteJob(job._id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Job</h3>
              <button className="modal-close" onClick={() => setEditModal(null)}>✕</button>
            </div>
            <div className="form-stack">
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input className="form-input" value={editForm.title} onChange={e => setEditForm({...editForm, title:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={editForm.description} onChange={e => setEditForm({...editForm, description:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Required Skills</label>
                <input className="form-input" value={editForm.requiredSkills} onChange={e => setEditForm({...editForm, requiredSkills:e.target.value})} />
              </div>
              <div className="flex gap-10" style={{ justifyContent:'flex-end' }}>
                <button className="btn btn-ghost" onClick={() => setEditModal(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={saveEdit} disabled={saving}>
                  {saving ? <><span className="spinner" /> Saving…</> : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
