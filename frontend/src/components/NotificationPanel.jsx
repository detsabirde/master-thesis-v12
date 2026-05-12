import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import api from '../api/axios'

const typeIcon  = { application:'description', status:'update', match:'travel_explore', system:'info' }
const typeColor = { application:'text-blue-400', status:'text-emerald-400', match:'text-purple-400', system:'text-orange-400' }

export default function NotificationPanel() {
  const [notes, setNotes]   = useState([])
  const [open, setOpen]     = useState(false)
  const [loading, setLoading] = useState(false)
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    api.get('/notifications/unread-count').then(r => setUnread(r.data.count)).catch(() => {})
  }, [])

  const load = async () => {
    if (loading) return
    setLoading(true)
    try { const r = await api.get('/notifications'); setNotes(r.data) } catch {}
    finally { setLoading(false) }
  }

  const toggle = () => { const next = !open; setOpen(next); if (next) load() }
  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`)
    setNotes(p => p.map(n => n._id === id ? { ...n, read: true } : n))
    setUnread(p => Math.max(0, p - 1))
  }
  const markAll = async () => {
    await api.put('/notifications/read-all')
    setNotes(p => p.map(n => ({ ...n, read: true }))); setUnread(0)
  }
  const del = async (id) => {
    await api.delete(`/notifications/${id}`)
    setNotes(p => p.filter(n => n._id !== id))
  }

  return (
    <div className="relative">
      <button
        onClick={toggle}
        className="relative flex items-center gap-2 px-3 py-2 rounded-[7px] border border-border bg-transparent text-muted-foreground text-[13px] font-medium cursor-pointer hover:bg-muted hover:text-foreground transition-all">
        <span className="material-symbols-outlined text-[18px]">notifications</span>
        <span className="hidden sm:inline">Notifications</span>
        {unread > 0 && (
          <span className="bg-destructive text-destructive-foreground text-[10px] font-bold px-1.5 py-px rounded-full min-w-[16px] text-center">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} className="fixed inset-0 z-40" />
          <div className="absolute top-[calc(100%+8px)] right-0 w-[360px] bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <p className="text-[14px] font-semibold text-foreground">Notifications</p>
              {unread > 0 && (
                <button onClick={markAll} className="text-[12px] text-blue-400 font-medium cursor-pointer bg-transparent border-none">
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-[400px] overflow-y-auto">
              {loading && <div className="p-6 flex justify-center"><div className="spinner" /></div>}
              {!loading && notes.length === 0 && (
                <div className="p-8 text-center text-muted-foreground text-[13px]">
                  <span className="material-symbols-outlined text-[32px] block mb-2">notifications_none</span>
                  No notifications yet
                </div>
              )}
              {notes.map(n => (
                <div key={n._id}
                  className={cn("flex gap-3 px-4 py-3 border-b border-border last:border-0 items-start", !n.read && "bg-blue-500/5")}>
                  <span className={cn("material-symbols-outlined text-[18px] flex-shrink-0 mt-0.5", typeColor[n.type] || 'text-muted-foreground')}>
                    {typeIcon[n.type] || 'circle'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-[13px] text-foreground mb-0.5", !n.read && "font-semibold")}>{n.title}</p>
                    <p className="text-[12px] text-muted-foreground leading-snug">{n.message}</p>
                    <p className="text-[11px] text-border mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    {!n.read && (
                      <button onClick={() => markRead(n._id)} className="bg-transparent border-none cursor-pointer text-blue-400 p-0">
                        <span className="material-symbols-outlined text-[16px]">done</span>
                      </button>
                    )}
                    <button onClick={() => del(n._id)} className="bg-transparent border-none cursor-pointer text-muted-foreground p-0">
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
