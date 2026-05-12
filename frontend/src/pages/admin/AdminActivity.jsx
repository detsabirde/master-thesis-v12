import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

export default function AdminActivity() {
  const [users, setUsers]     = useState([])
  const [apps, setApps]       = useState([])
  const [jobs, setJobs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab]         = useState('users')
  const [roleFilter, setRoleFilter] = useState('all')
  const [search, setSearch]   = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/admin/users'),
      api.get('/admin/recent'),
    ]).then(([u, r]) => {
      setUsers(u.data || [])
      setApps(r.data?.recentApps || [])
      setJobs(r.data?.recentJobs || [])
    }).finally(() => setLoading(false))
  }, [])

  const filteredUsers = users
    .filter(u => roleFilter === 'all' || u.role === roleFilter)
    .filter(u => !search || `${u.fname} ${u.lname} ${u.email}`.toLowerCase().includes(search.toLowerCase()))

  const handleToggleBlock = async (userId, blocked) => {
    try {
      await api.put(`/admin/users/${userId}`, { blocked: !blocked })
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, blocked: !blocked } : u))
    } catch {}
  }

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      await api.delete(`/admin/users/${userId}`)
      setUsers(prev => prev.filter(u => u._id !== userId))
    } catch {}
  }

  const roleBadge = { candidate:'badge-accepted', recruiter:'badge-reviewed', admin:'badge-pending' }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>System Activity</h1>
          <p>Monitor platform activity, manage users, and maintain role control</p>
        </div>

        {/* Tab bar */}
        <div className="tab-bar" style={{ marginBottom:20 }}>
          {[
            { key:'users', label:'All Users', icon:'group' },
            { key:'apps',  label:'Recent Applications', icon:'description' },
            { key:'jobs',  label:'Recent Jobs', icon:'work' },
          ].map(t => (
            <button key={t.key} className={`tab-btn${tab === t.key ? ' active' : ''}`} onClick={() => setTab(t.key)}>
              <span className="material-symbols-outlined" style={{ fontSize:16 }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card" style={{ textAlign:'center', padding:40 }}>
            <div className="spinner" style={{ width:32, height:32, margin:'0 auto 12px' }} />
            <div style={{ fontSize:14, color:'var(--on-surface-variant)' }}>Loading system data…</div>
          </div>
        ) : (
          <>
            {/* USERS TAB */}
            {tab === 'users' && (
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                {/* Filters */}
                <div className="card" style={{ padding:'14px 20px' }}>
                  <div className="flex gap-12" style={{ alignItems:'center', flexWrap:'wrap' }}>
                    <input className="form-input" style={{ flex:1, minWidth:200 }} placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
                    <div style={{ display:'flex', gap:8 }}>
                      {['all','candidate','recruiter','admin'].map(r => (
                        <button key={r} onClick={() => setRoleFilter(r)}
                          className={`btn btn-sm ${roleFilter === r ? 'btn-primary' : 'btn-outline'}`}
                          style={{ textTransform:'capitalize' }}>{r}</button>
                      ))}
                    </div>
                    <div style={{ fontSize:13, color:'var(--on-surface-variant)', whiteSpace:'nowrap' }}>
                      {filteredUsers.length} of {users.length} users
                    </div>
                  </div>
                </div>

                <div className="card" style={{ padding:0 }}>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>User</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Company</th>
                          <th>Status</th>
                          <th>Joined</th>
                          <th style={{ textAlign:'center' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map(u => (
                          <tr key={u._id}>
                            <td>
                              <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                                <div style={{ width:32, height:32, borderRadius:'var(--radius-sm)', background: u.avatarColor || '#006397', display:'grid', placeItems:'center', fontSize:11, fontWeight:700, color:'white', flexShrink:0 }}>
                                  {u.fname?.[0]}{u.lname?.[0]}
                                </div>
                                <div style={{ fontWeight:600, fontSize:13, color:'var(--primary)' }}>{u.fname} {u.lname}</div>
                              </div>
                            </td>
                            <td style={{ fontSize:12, color:'var(--on-surface-variant)' }}>{u.email}</td>
                            <td><span className={`badge ${roleBadge[u.role] || ''}`}>{u.role}</span></td>
                            <td style={{ fontSize:12 }}>{u.company || '—'}</td>
                            <td>
                              {u.blocked
                                ? <span className="badge badge-rejected">Blocked</span>
                                : u.role === 'recruiter' && !u.isApproved
                                ? <span className="badge badge-pending">Pending</span>
                                : <span className="badge badge-accepted">Active</span>}
                            </td>
                            <td style={{ fontSize:12, color:'var(--on-surface-variant)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                            <td>
                              <div style={{ display:'flex', gap:6, justifyContent:'center' }}>
                                {u.role !== 'admin' && (
                                  <button
                                    className={`btn btn-sm ${u.blocked ? 'btn-outline' : 'btn-ghost'}`}
                                    onClick={() => handleToggleBlock(u._id, u.blocked)}
                                    title={u.blocked ? 'Unblock' : 'Block'}>
                                    <span className="material-symbols-outlined" style={{ fontSize:14 }}>{u.blocked ? 'lock_open' : 'block'}</span>
                                  </button>
                                )}
                                {u.role !== 'admin' && (
                                  <button className="btn btn-sm btn-ghost" style={{ color:'#b71c1c' }}
                                    onClick={() => handleDeleteUser(u._id)}
                                    title="Delete user">
                                    <span className="material-symbols-outlined" style={{ fontSize:14 }}>delete</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* APPLICATIONS TAB */}
            {tab === 'apps' && (
              <div className="card" style={{ padding:0 }}>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Candidate</th><th>Job</th><th>Score</th><th>Status</th><th>Date</th></tr>
                    </thead>
                    <tbody>
                      {apps.length === 0 && (
                        <tr><td colSpan={5} style={{ textAlign:'center', color:'var(--on-surface-variant)', padding:24 }}>No recent applications.</td></tr>
                      )}
                      {apps.map(a => (
                        <tr key={a._id}>
                          <td style={{ fontWeight:600 }}>{a.candidate?.fname} {a.candidate?.lname}</td>
                          <td style={{ color:'var(--on-surface-variant)', fontSize:13 }}>{a.job?.title || '—'}</td>
                          <td>{a.matchingScore != null
                            ? <span style={{ fontWeight:700, color: a.matchingScore >= 70 ? '#2e7d32' : '#e65100' }}>{Math.round(a.matchingScore)}%</span>
                            : <span style={{ color:'var(--outline)' }}>—</span>}
                          </td>
                          <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                          <td style={{ fontSize:12, color:'var(--on-surface-variant)' }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* JOBS TAB */}
            {tab === 'jobs' && (
              <div className="card" style={{ padding:0 }}>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Job Title</th><th>Recruiter</th><th>Skills</th><th>Posted</th></tr>
                    </thead>
                    <tbody>
                      {jobs.length === 0 && (
                        <tr><td colSpan={4} style={{ textAlign:'center', color:'var(--on-surface-variant)', padding:24 }}>No recent jobs.</td></tr>
                      )}
                      {jobs.map(j => (
                        <tr key={j._id}>
                          <td style={{ fontWeight:600 }}>{j.title}</td>
                          <td style={{ fontSize:13, color:'var(--on-surface-variant)' }}>{j.createdBy?.fname} {j.createdBy?.lname}</td>
                          <td>
                            <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                              {j.requiredSkills?.slice(0, 3).map(s => <span key={s} className="skill-tag" style={{ fontSize:10 }}>{s}</span>)}
                              {j.requiredSkills?.length > 3 && <span style={{ fontSize:11, color:'var(--on-surface-variant)' }}>+{j.requiredSkills.length - 3}</span>}
                            </div>
                          </td>
                          <td style={{ fontSize:12, color:'var(--on-surface-variant)' }}>{new Date(j.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
