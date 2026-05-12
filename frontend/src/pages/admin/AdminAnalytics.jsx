import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/recent')])
      .then(([s, r]) => { setStats(s.data); setRecent(r.data) })
      .finally(() => setLoading(false))
  }, [])

  const total = stats ? (stats.candidates + stats.recruiters + (stats.admin || 1)) : 0
  const candidatePct = total > 0 ? Math.round((stats?.candidates / total) * 100) : 0
  const recruiterPct = total > 0 ? Math.round((stats?.recruiters / total) * 100) : 0

  const appStatus = stats ? [
    { label:'Pending', value:stats.pendingApps || 0, color:'#e65100' },
    { label:'Reviewed', value:stats.reviewedApps || 0, color:'#1565c0' },
    { label:'Accepted', value:stats.acceptedApps || 0, color:'#2e7d32' },
    { label:'Rejected', value:stats.rejectedApps || 0, color:'#b71c1c' },
  ] : []
  const maxApp = Math.max(...appStatus.map(s => s.value), 1)

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Platform Analytics</h1>
          <p>Usage metrics, user distribution and application performance</p>
        </div>

        {loading ? (
          <div className="card" style={{ textAlign:'center', padding:40 }}>
            <div className="spinner" style={{ width:32, height:32, margin:'0 auto 12px' }} />
            <div style={{ fontSize:14, color:'var(--on-surface-variant)' }}>Loading analytics…</div>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

            {/* Main KPI Row */}
            <div className="card-grid" style={{ gridTemplateColumns:'repeat(5,1fr)' }}>
              {[
                { label:'Total Users', value:total, icon:'people', color:'var(--secondary)' },
                { label:'Candidates', value:stats?.candidates, icon:'person', color:'#1565c0' },
                { label:'Recruiters', value:stats?.recruiters, icon:'domain', color:'#2e7d32' },
                { label:'Job Listings', value:stats?.jobs, icon:'work', color:'#e65100' },
                { label:'Applications', value:stats?.applications, icon:'description', color:'#7c3aed' },
              ].map(s => (
                <div className="admin-stat-card" key={s.label}>
                  <span className="material-symbols-outlined" style={{ fontSize:20, color:s.color, marginBottom:8, display:'block' }}>{s.icon}</span>
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-value">{s.value ?? '…'}</div>
                </div>
              ))}
            </div>

            <div className="card-grid card-grid-2">
              {/* User distribution */}
              <div className="card">
                <div className="card-title" style={{ marginBottom:20 }}>User Distribution</div>
                <div style={{ marginBottom:16 }}>
                  <div className="flex-between" style={{ marginBottom:6 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:'var(--primary)' }}>Candidates</span>
                    <span style={{ fontSize:13, fontWeight:700, color:'#1565c0' }}>{stats?.candidates} ({candidatePct}%)</span>
                  </div>
                  <div style={{ height:10, background:'#e0e3e5', borderRadius:999, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${candidatePct}%`, background:'#1565c0', borderRadius:999 }} />
                  </div>
                </div>
                <div style={{ marginBottom:16 }}>
                  <div className="flex-between" style={{ marginBottom:6 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:'var(--primary)' }}>Recruiters</span>
                    <span style={{ fontSize:13, fontWeight:700, color:'#2e7d32' }}>{stats?.recruiters} ({recruiterPct}%)</span>
                  </div>
                  <div style={{ height:10, background:'#e0e3e5', borderRadius:999, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${recruiterPct}%`, background:'#2e7d32', borderRadius:999 }} />
                  </div>
                </div>
                <div style={{ padding:'12px 16px', background:'#fff3e0', borderRadius:'var(--radius)', marginTop:8 }}>
                  <div style={{ fontSize:12, fontWeight:700, color:'#e65100' }}>Pending Recruiter Approvals</div>
                  <div style={{ fontSize:28, fontWeight:900, color:'#e65100', marginTop:4 }}>{stats?.pendingRecruiters || 0}</div>
                </div>
              </div>

              {/* Application status distribution */}
              <div className="card">
                <div className="card-title" style={{ marginBottom:20 }}>Application Status Distribution</div>
                {appStatus.map(s => (
                  <div key={s.label} style={{ marginBottom:14 }}>
                    <div className="flex-between" style={{ marginBottom:4 }}>
                      <span style={{ fontSize:13, fontWeight:600, color:'var(--primary)' }}>{s.label}</span>
                      <span style={{ fontSize:13, fontWeight:700, color:s.color }}>{s.value}</span>
                    </div>
                    <div style={{ height:8, background:'#e0e3e5', borderRadius:999, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${Math.round((s.value/maxApp)*100)}%`, background:s.color, borderRadius:999 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Health summary */}
            <div className="card-grid card-grid-3">
              {[
                {
                  icon:'verified_user',
                  label:'Platform Health',
                  value: stats?.pendingRecruiters > 5 ? 'Needs Attention' : 'Good',
                  color: stats?.pendingRecruiters > 5 ? '#e65100' : '#2e7d32',
                  desc: `${stats?.pendingRecruiters || 0} pending approvals`,
                },
                {
                  icon:'bar_chart',
                  label:'Engagement Rate',
                  value: stats?.candidates > 0 ? `${Math.min(100, Math.round((stats.applications / stats.candidates) * 100))}%` : '—',
                  color:'var(--secondary)',
                  desc:'Applications per candidate',
                },
                {
                  icon:'work_history',
                  label:'Jobs per Recruiter',
                  value: stats?.recruiters > 0 ? (stats.jobs / stats.recruiters).toFixed(1) : '—',
                  color:'#7c3aed',
                  desc:'Average postings per recruiter',
                },
              ].map(s => (
                <div className="card" key={s.label} style={{ textAlign:'center' }}>
                  <span className="material-symbols-outlined" style={{ fontSize:32, color:s.color, marginBottom:8, display:'block' }}>{s.icon}</span>
                  <div style={{ fontSize:28, fontWeight:900, color:s.color }}>{s.value}</div>
                  <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, color:'var(--primary)', marginTop:4 }}>{s.label}</div>
                  <div style={{ fontSize:12, color:'var(--on-surface-variant)', marginTop:4 }}>{s.desc}</div>
                </div>
              ))}
            </div>

            {/* Recent registrations */}
            {recent?.recentUsers?.length > 0 && (
              <div className="card">
                <div className="card-title" style={{ marginBottom:16 }}>Recent Registrations</div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
                    </thead>
                    <tbody>
                      {recent.recentUsers.map(u => (
                        <tr key={u._id}>
                          <td style={{ fontWeight:600 }}>{u.fname} {u.lname}</td>
                          <td style={{ color:'var(--on-surface-variant)', fontSize:12 }}>{u.email}</td>
                          <td><span className={`badge ${u.role === 'recruiter' ? 'badge-reviewed' : 'badge-accepted'}`}>{u.role}</span></td>
                          <td style={{ fontSize:12, color:'var(--on-surface-variant)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
