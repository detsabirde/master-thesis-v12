import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

export default function AdminApprovals() {
  const [recruiters, setRecruiters] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState({ type:'', text:'' })
  const [filter, setFilter] = useState('pending')

  const fetch = () => {
    setLoading(true)
    api.get('/admin/users?role=recruiter')
      .then(r => setRecruiters(r.data))
      .finally(() => setLoading(false))
  }
  useEffect(() => { fetch() }, [])

  const flash = (type, text) => { setMsg({type,text}); setTimeout(()=>setMsg({type:'',text:''}),3500) }

  const approve = async (id) => {
    await api.put(`/admin/users/${id}/approve`)
    setRecruiters(prev => prev.map(u => u._id===id ? {...u, isApproved:true} : u))
    flash('success', 'Recruiter approved! They can now post jobs.')
  }

  const reject = async (id) => {
    await api.put(`/admin/users/${id}/reject`)
    setRecruiters(prev => prev.map(u => u._id===id ? {...u, isApproved:false} : u))
    flash('error', 'Recruiter approval revoked.')
  }

  const filtered = recruiters.filter(r =>
    filter === 'all' ? true : filter === 'pending' ? !r.isApproved : r.isApproved
  )

  const pending   = recruiters.filter(r => !r.isApproved).length
  const approved  = recruiters.filter(r => r.isApproved).length

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header"><h1>Company Approvals</h1><p>Approve or reject recruiter accounts before they can post jobs</p></div>

        {msg.text && <div className={`alert alert-${msg.type}`} style={{marginBottom:20}}>{msg.text}</div>}

        {/* Stats */}
        <div className="card-grid card-grid-3" style={{ marginBottom:24 }}>
          <div className="admin-stat-card warning">
            <div className="stat-label">Pending Review</div>
            <div className="stat-value">{pending}</div>
          </div>
          <div className="admin-stat-card success">
            <div className="stat-label">Approved</div>
            <div className="stat-value">{approved}</div>
          </div>
          <div className="admin-stat-card">
            <div className="stat-label">Total Recruiters</div>
            <div className="stat-value">{recruiters.length}</div>
          </div>
        </div>

        <div className="flex gap-8" style={{ marginBottom:20 }}>
          {['pending','approved','all'].map(f => (
            <button key={f} className={`btn btn-sm ${filter===f?'btn-primary':'btn-ghost'}`} onClick={()=>setFilter(f)}>
              {f.charAt(0).toUpperCase()+f.slice(1)} {f==='pending'?`(${pending})`:f==='approved'?`(${approved})`:''}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="empty-state"><div className="spinner" style={{width:28,height:28}}/></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✅</div>
            <div className="empty-state-title">No {filter} recruiters</div>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {filtered.map(r => (
              <div key={r._id} className="card" style={{ display:'flex',alignItems:'center',gap:20,padding:'18px 24px' }}>
                <div style={{ width:44,height:44,borderRadius:'var(--radius-sm)',background:r.avatarColor||'#006397',display:'grid',placeItems:'center',fontSize:14,fontWeight:700,color:'white',flexShrink:0 }}>
                  {r.fname[0]}{r.lname[0]}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontFamily:'var(--font-headline)',fontWeight:700,fontSize:15,color:'var(--primary)' }}>{r.fname} {r.lname}</div>
                  <div style={{ fontSize:12,color:'var(--on-surface-variant)' }}>{r.email}</div>
                  {r.company && <div style={{ fontSize:12,color:'var(--secondary)',marginTop:2 }}>🏢 {r.company}</div>}
                </div>
                <div style={{ fontSize:12,color:'var(--outline)' }}>{new Date(r.createdAt).toLocaleDateString()}</div>
                <span className={`badge ${r.isApproved?'badge-accepted':'badge-pending'}`}>
                  {r.isApproved ? '✓ Approved' : '⏳ Pending'}
                </span>
                <div className="flex gap-8">
                  {!r.isApproved && (
                    <button className="btn btn-secondary btn-sm" onClick={() => approve(r._id)}>
                      <span className="material-symbols-outlined" style={{fontSize:14}}>check_circle</span>
                      Approve
                    </button>
                  )}
                  {r.isApproved && (
                    <button className="btn btn-danger btn-sm" onClick={() => reject(r._id)}>Revoke</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
