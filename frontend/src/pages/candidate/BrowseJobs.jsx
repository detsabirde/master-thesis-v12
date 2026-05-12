import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

export default function BrowseJobs() {
  const [jobs, setJobs]       = useState([])
  const [saved, setSaved]     = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState(null)
  const [cvs, setCvs]         = useState([])
  const [selectedCv, setSelectedCv] = useState('')
  const [applying, setApplying]     = useState(false)
  const [msg, setMsg]         = useState({ type:'', text:'' })
  const [search, setSearch]   = useState('')

  useEffect(() => {
    Promise.all([api.get('/jobs'), api.get('/saved-jobs')])
      .then(([j, s]) => {
        setJobs(j.data)
        setSaved(new Set(s.data.map(sj => sj._id)))
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.description.toLowerCase().includes(search.toLowerCase()) ||
    (j.requiredSkills || []).some(s => s.toLowerCase().includes(search.toLowerCase()))
  )

  const toggleSave = async (jobId) => {
    if (saved.has(jobId)) {
      await api.delete(`/saved-jobs/${jobId}`)
      setSaved(prev => { const n = new Set(prev); n.delete(jobId); return n })
    } else {
      await api.post(`/saved-jobs/${jobId}`)
      setSaved(prev => new Set([...prev, jobId]))
    }
  }

  const openApply = async (job) => {
    setMsg({ type:'', text:'' }); setSelectedCv('')
    const r = await api.get('/cv/mycvs'); setCvs(r.data); setModal(job)
  }

  const submitApply = async () => {
    if (!selectedCv) return; setApplying(true)
    try {
      await api.post(`/applications/${modal._id}`, { cvId: selectedCv })
      setMsg({ type:'success', text:'Application submitted successfully!' }); setModal(null)
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Failed.' }); setModal(null)
    } finally { setApplying(false) }
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="flex-between" style={{ marginBottom:32 }}>
          <div className="page-header" style={{ marginBottom:0 }}>
            <h1>Browse Jobs</h1>
            <p>Find opportunities that match your profile</p>
          </div>
          <div style={{ position:'relative' }}>
            <span className="material-symbols-outlined" style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',fontSize:18,color:'var(--outline)' }}>search</span>
            <input className="form-input" placeholder="Search jobs or skills…" value={search}
              onChange={e => setSearch(e.target.value)} style={{ paddingLeft:38, minWidth:240 }} />
          </div>
        </div>

        {msg.text && <div className={`alert alert-${msg.type}`} style={{marginBottom:24}}>{msg.text}</div>}

        {loading ? (
          <div className="empty-state"><div className="spinner" style={{width:28,height:28}}/></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💼</div>
            <div className="empty-state-title">{search?'No matching jobs':'No jobs posted yet'}</div>
          </div>
        ) : (
          <div className="card-grid card-grid-2">
            {filtered.map(job => (
              <div className="job-card" key={job._id}>
                <div className="flex-between">
                  <div className="job-card-title">{job.title}</div>
                  <button className="btn btn-ghost btn-sm" onClick={() => toggleSave(job._id)} title={saved.has(job._id)?'Remove saved':'Save job'}>
                    <span className="material-symbols-outlined" style={{ fontSize:18, color: saved.has(job._id)?'var(--secondary)':'var(--outline)', fontVariationSettings: saved.has(job._id)?`'FILL' 1`:`'FILL' 0` }}>
                      bookmark
                    </span>
                  </button>
                </div>
                <div className="job-card-desc">{job.description}</div>
                {job.requiredSkills?.length > 0 && (
                  <div className="job-card-skills">
                    {job.requiredSkills.map(s => <span key={s} className="skill-tag">{s}</span>)}
                  </div>
                )}
                {job.createdBy && (
                  <div style={{ fontSize:12,color:'var(--on-surface-variant)',display:'flex',alignItems:'center',gap:4 }}>
                    <span className="material-symbols-outlined" style={{fontSize:13}}>person</span>
                    Posted by <strong style={{color:'var(--primary)',marginLeft:3}}>{job.createdBy.fname} {job.createdBy.lname}</strong>
                    {job.createdBy.company && <span style={{color:'var(--secondary)'}}> · {job.createdBy.company}</span>}
                  </div>
                )}
                <div className="job-card-footer">
                  <span className="job-card-date">{new Date(job.createdAt).toLocaleDateString()}</span>
                  <button className="btn btn-primary btn-sm" onClick={() => openApply(job)}>Apply Now</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Apply — {modal.title}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            {cvs.length === 0 ? (
              <div className="empty-state" style={{padding:'24px 0'}}>
                <div className="empty-state-sub">Upload a CV first from the "My CVs" section.</div>
              </div>
            ) : (
              <>
                <div className="form-group" style={{marginBottom:22}}>
                  <label className="form-label">Choose which CV to submit</label>
                  <select className="form-select" value={selectedCv} onChange={e => setSelectedCv(e.target.value)}>
                    <option value="">— Select a CV —</option>
                    {cvs.map(cv => <option key={cv._id} value={cv._id}>{cv.fileName}</option>)}
                  </select>
                </div>
                <div className="flex gap-10" style={{justifyContent:'flex-end'}}>
                  <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={submitApply} disabled={!selectedCv||applying}>
                    {applying ? <><span className="spinner"/> Submitting…</> : 'Submit Application'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
