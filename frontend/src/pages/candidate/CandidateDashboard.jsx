import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import NotificationPanel from '../../components/NotificationPanel'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

const statusVariant = { pending:'pending', reviewed:'reviewed', accepted:'accepted', rejected:'rejected' }

export default function CandidateDashboard() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [stats, setStats]   = useState({ applications:0, savedJobs:0, cvs:0 })
  const [recent, setRecent] = useState([])
  const [accepted, setAccepted] = useState(0)
  const [pending,  setPending]  = useState(0)

  useEffect(() => {
    Promise.all([api.get('/applications/mine'), api.get('/saved-jobs'), api.get('/cv/mycvs')])
      .then(([apps, saved, cvs]) => {
        const d = apps.data
        setStats({ applications: d.length, savedJobs: saved.data.length, cvs: cvs.data.length })
        setRecent(d.slice(0, 5))
        setAccepted(d.filter(a => a.status === 'accepted').length)
        setPending(d.filter(a => a.status === 'pending').length)
      })
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const quickActions = [
    { label:'Browse Jobs',    icon:'search',         path:'/jobs',          color:'text-blue-400',    bg:'bg-blue-500/10' },
    { label:'Job Match',      icon:'travel_explore', path:'/job-match',     color:'text-purple-400',  bg:'bg-purple-500/10' },
    { label:'CV Analysis',    icon:'analytics',      path:'/cv-analysis',   color:'text-emerald-400', bg:'bg-emerald-500/10' },
    { label:'Cover Letter',   icon:'edit_note',      path:'/cover-letter',  color:'text-orange-400',  bg:'bg-orange-500/10' },
    { label:'Skill Gap',      icon:'psychology',     path:'/skill-gap',     color:'text-red-400',     bg:'bg-red-500/10' },
    { label:'Interview Prep', icon:'quiz',           path:'/interview-prep',color:'text-cyan-400',    bg:'bg-cyan-500/10' },
    { label:'Learning Path',  icon:'route',          path:'/learning-path', color:'text-violet-400',  bg:'bg-violet-500/10' },
    { label:'Upload CV',      icon:'upload_file',    path:'/upload-cv',     color:'text-teal-400',    bg:'bg-teal-500/10' },
  ]

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">

        {/* Hero */}
        <div className="bg-card border border-border rounded-xl px-7 py-6 mb-7 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_90%_50%,oklch(0.72_0.19_47/0.07)_0%,transparent_70%)] pointer-events-none" />
          <div className="flex justify-between items-start relative">
            <div>
              <p className="text-[13px] text-muted-foreground mb-1">{greeting}</p>
              <h1 className="text-[24px] font-bold text-foreground tracking-tight mb-2">
                {user?.fname} {user?.lname} 👋
              </h1>
              <p className="text-[13px] text-muted-foreground">
                {stats.applications} applications · {stats.savedJobs} saved · {stats.cvs} CVs
              </p>
            </div>
            <NotificationPanel />
          </div>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-4 gap-3 mb-7">
          {[
            { label:'Applications',  value:stats.applications, icon:'description',  color:'text-blue-400' },
            { label:'Pending Review',value:pending,            icon:'hourglass_top', color:'text-orange-400' },
            { label:'Accepted',      value:accepted,           icon:'check_circle',  color:'text-emerald-400' },
            { label:'CVs Uploaded',  value:stats.cvs,          icon:'upload_file',   color:'text-purple-400' },
          ].map(s => (
            <Card key={s.label}>
              <span className={`material-symbols-outlined text-[20px] ${s.color} mb-2 block`}>{s.icon}</span>
              <p className="text-[12px] text-muted-foreground font-medium mb-1">{s.label}</p>
              <p className="text-[26px] font-bold text-foreground tracking-tight">{s.value}</p>
            </Card>
          ))}
        </div>

        {/* Quick actions */}
        <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-muted-foreground mb-3">AI Tools & Quick Actions</p>
        <div className="grid grid-cols-4 gap-3 mb-7">
          {quickActions.map(a => (
            <div
              key={a.label}
              onClick={() => navigate(a.path)}
              className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 cursor-pointer transition-all duration-150 hover:bg-muted hover:border-border/80 hover:-translate-y-px">
              <div className={`w-9 h-9 rounded-lg ${a.bg} grid place-items-center flex-shrink-0`}>
                <span className={`material-symbols-outlined text-[20px] ${a.color}`}>{a.icon}</span>
              </div>
              <span className="text-[13px] font-semibold text-foreground">{a.label}</span>
            </div>
          ))}
        </div>

        {/* Recent applications */}
        {recent.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-muted-foreground">Recent Applications</p>
              <Button variant="ghost" size="sm" onClick={() => navigate('/applications')}>View all →</Button>
            </div>
            <div className="border border-border rounded-xl overflow-hidden">
              <table className="w-full text-[13px] border-collapse">
                <thead>
                  <tr className="bg-muted">
                    <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Job</th>
                    <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Applied</th>
                    <th className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((a, i) => (
                    <tr key={a._id} className={`border-t border-border hover:bg-foreground/[0.02] ${i === recent.length-1 ? '' : ''}`}>
                      <td className="px-4 py-3 font-semibold text-foreground">{a.job?.title || '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground text-[12px]">{new Date(a.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant={statusVariant[a.status] || 'default'}>{a.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
