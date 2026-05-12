import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'

export default function RecruiterAnalytics() {
  const [jobs, setJobs] = useState([])
  const [allApps, setAllApps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/jobs').then(async r => {
      setJobs(r.data)
      let apps = []
      for (const job of r.data) {
        try {
          const a = await api.get(`/applications/job/${job._id}`)
          apps = [...apps, ...a.data.map(ap => ({ ...ap, jobTitle: job.title }))]
        } catch {}
      }
      setAllApps(apps)
    }).finally(() => setLoading(false))
  }, [])

  // Stats
  const total = allApps.length
  const pending  = allApps.filter(a => a.status === 'pending').length
  const reviewed = allApps.filter(a => a.status === 'reviewed').length
  const accepted = allApps.filter(a => a.status === 'accepted').length
  const rejected = allApps.filter(a => a.status === 'rejected').length
  const avgScore = allApps.filter(a => a.matchingScore != null).length > 0
    ? Math.round(allApps.filter(a => a.matchingScore != null).reduce((s, a) => s + a.matchingScore, 0) / allApps.filter(a => a.matchingScore != null).length)
    : null

  // Per-job pipeline
  const jobPipeline = jobs.map(job => {
    const apps = allApps.filter(a => a.jobTitle === job.title)
    const scores = apps.filter(a => a.matchingScore != null).map(a => a.matchingScore)
    return {
      ...job,
      appCount: apps.length,
      acceptedCount: apps.filter(a => a.status === 'accepted').length,
      avgScore: scores.length ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length) : null,
      conversionRate: apps.length > 0 ? Math.round((apps.filter(a => a.status === 'accepted').length / apps.length) * 100) : 0,
    }
  }).sort((a, b) => b.appCount - a.appCount)

  // Score distribution
  const scoreRanges = [
    { label:'90–100', count: allApps.filter(a => a.matchingScore >= 90).length, color:'#2e7d32' },
    { label:'70–89',  count: allApps.filter(a => a.matchingScore >= 70 && a.matchingScore < 90).length, color:'#1565c0' },
    { label:'50–69',  count: allApps.filter(a => a.matchingScore >= 50 && a.matchingScore < 70).length, color:'#e65100' },
    { label:'0–49',   count: allApps.filter(a => a.matchingScore != null && a.matchingScore < 50).length, color:'#b71c1c' },
    { label:'Unscored', count: allApps.filter(a => a.matchingScore == null).length, color:'#90a4ae' },
  ]
  const maxCount = Math.max(...scoreRanges.map(s => s.count), 1)

  const statusPct = (n) => total > 0 ? Math.round((n / total) * 100) : 0

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">

        <div className="feature-hero">
          <h1 style={{ fontSize:26, fontWeight:800, color:'white', letterSpacing:'-0.03em', marginBottom:8 }}>Recruitment Analytics</h1>
          <p style={{ color:'rgba(255,255,255,0.75)', fontSize:14 }}>Pipeline performance, score distributions and conversion insights across all your job listings</p>
        </div>

        {loading ? (
          <div className="card" style={{ textAlign:'center', padding:40 }}>
            <div className="spinner" style={{ width:32, height:32, margin:'0 auto 12px' }} />
            <div style={{ fontSize:14, color:'var(--on-surface-variant)' }}>Loading analytics…</div>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

            {/* KPI Row */}
            <div className="card-grid" style={{ gridTemplateColumns:'repeat(5,1fr)' }}>
              {[
                { label:'Total Applications', value:total, icon:'description', color:'var(--secondary)' },
                { label:'Pending', value:pending, icon:'hourglass_top', color:'#e65100' },
                { label:'Reviewed', value:reviewed, icon:'visibility', color:'#1565c0' },
                { label:'Accepted', value:accepted, icon:'check_circle', color:'#2e7d32' },
                { label:'Avg Match Score', value:avgScore != null ? `${avgScore}%` : '—', icon:'analytics', color:'#7c3aed' },
              ].map(s => (
                <div className="stat-card" key={s.label}>
                  <span className="material-symbols-outlined" style={{ fontSize:20, color:s.color, marginBottom:8, display:'block' }}>{s.icon}</span>
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-value">{s.value}</div>
                </div>
              ))}
            </div>

            {/* Status Breakdown + Score Distribution */}
            <div className="card-grid card-grid-2">
              {/* Status funnel */}
              <div className="card">
                <div className="card-title" style={{ marginBottom:20 }}>Application Status Funnel</div>
                {[
                  { label:'Pending', count:pending, color:'#e65100', bg:'#fff3e0' },
                  { label:'Reviewed', count:reviewed, color:'#1565c0', bg:'#e3f2fd' },
                  { label:'Accepted', count:accepted, color:'#2e7d32', bg:'#e8f5e9' },
                  { label:'Rejected', count:rejected, color:'#b71c1c', bg:'#fce4ec' },
                ].map(s => (
                  <div key={s.label} style={{ marginBottom:14 }}>
                    <div className="flex-between" style={{ marginBottom:4 }}>
                      <span style={{ fontSize:13, fontWeight:600, color:'var(--primary)' }}>{s.label}</span>
                      <span style={{ fontSize:13, fontWeight:700, color:s.color }}>{s.count} ({statusPct(s.count)}%)</span>
                    </div>
                    <div style={{ height:8, background:'#e0e3e5', borderRadius:999, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${statusPct(s.count)}%`, background:s.color, borderRadius:999, transition:'width 0.8s ease' }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Score distribution */}
              <div className="card">
                <div className="card-title" style={{ marginBottom:20 }}>Match Score Distribution</div>
                <div style={{ display:'flex', alignItems:'flex-end', gap:10, height:120, marginBottom:12 }}>
                  {scoreRanges.map(s => (
                    <div key={s.label} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                      <div style={{ fontSize:12, fontWeight:700, color:s.color }}>{s.count}</div>
                      <div style={{ width:'100%', height: Math.max(4, (s.count / maxCount) * 100), background:s.color, borderRadius:'4px 4px 0 0', transition:'height 0.6s ease' }} />
                    </div>
                  ))}
                </div>
                <div style={{ display:'flex', gap:10 }}>
                  {scoreRanges.map(s => (
                    <div key={s.label} style={{ flex:1, textAlign:'center', fontSize:10, color:'var(--on-surface-variant)', fontWeight:600 }}>{s.label}</div>
                  ))}
                </div>
              </div>
            </div>

            {/* Per-job table */}
            <div className="card">
              <div className="card-title" style={{ marginBottom:16 }}>Job Pipeline Overview</div>
              {jobPipeline.length === 0 ? (
                <div style={{ textAlign:'center', padding:24, color:'var(--on-surface-variant)', fontSize:13 }}>No jobs posted yet.</div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Job Title</th>
                        <th style={{ textAlign:'center' }}>Applicants</th>
                        <th style={{ textAlign:'center' }}>Avg Score</th>
                        <th style={{ textAlign:'center' }}>Accepted</th>
                        <th style={{ textAlign:'center' }}>Conversion</th>
                        <th>Score Bar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobPipeline.map(job => (
                        <tr key={job._id}>
                          <td style={{ fontWeight:600, color:'var(--primary)' }}>{job.title}</td>
                          <td style={{ textAlign:'center' }}>{job.appCount}</td>
                          <td style={{ textAlign:'center' }}>
                            {job.avgScore != null
                              ? <span style={{ fontWeight:700, color: job.avgScore >= 70 ? '#2e7d32' : '#e65100' }}>{job.avgScore}%</span>
                              : <span style={{ color:'var(--outline)' }}>—</span>}
                          </td>
                          <td style={{ textAlign:'center' }}>{job.acceptedCount}</td>
                          <td style={{ textAlign:'center' }}>
                            <span style={{ fontWeight:700, color: job.conversionRate >= 30 ? '#2e7d32' : '#e65100' }}>
                              {job.conversionRate}%
                            </span>
                          </td>
                          <td style={{ minWidth:120 }}>
                            <div style={{ height:6, background:'#e0e3e5', borderRadius:999, overflow:'hidden' }}>
                              <div style={{ height:'100%', width:`${job.avgScore || 0}%`, background:'var(--secondary)', borderRadius:999 }} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
