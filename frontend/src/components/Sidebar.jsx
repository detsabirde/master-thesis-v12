import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { cn } from '@/lib/utils'

const candidateLinks = [
  { section: 'Main', links: [
    { to: '/dashboard',     icon: 'dashboard',      label: 'Dashboard' },
    { to: '/jobs',          icon: 'search',         label: 'Browse Jobs' },
    { to: '/job-match',     icon: 'travel_explore', label: 'Job Match' },
    { to: '/saved-jobs',    icon: 'bookmark',       label: 'Saved Jobs' },
    { to: '/applications',  icon: 'description',    label: 'Applications' },
  ]},
  { section: 'CV & Profile', links: [
    { to: '/upload-cv',    icon: 'upload_file',    label: 'My CVs' },
    { to: '/cv-builder',   icon: 'edit_document',  label: 'CV Builder' },
    { to: '/cv-analysis',  icon: 'analytics',      label: 'CV Analysis' },
  ]},
  { section: 'AI Tools', links: [
    { to: '/cover-letter',   icon: 'edit_note',   label: 'Cover Letter' },
    { to: '/skill-gap',      icon: 'psychology',  label: 'Skill Gap' },
    { to: '/interview-prep', icon: 'quiz',        label: 'Interview Prep' },
    { to: '/learning-path',  icon: 'route',       label: 'Learning Path' },
    { to: '/courses',        icon: 'school',      label: 'Courses' },
  ]},
]

const recruiterLinks = [
  { section: 'Main', links: [
    { to: '/recruiter-dashboard', icon: 'dashboard',  label: 'Dashboard' },
    { to: '/my-jobs',             icon: 'work',       label: 'My Jobs' },
    { to: '/post-job',            icon: 'add_circle', label: 'Post a Job' },
  ]},
  { section: 'Insights', links: [
    { to: '/recruiter-analytics', icon: 'bar_chart', label: 'Analytics' },
    { to: '/company-profile',     icon: 'domain',    label: 'Company Profile' },
  ]},
]

const adminLinks = [
  { section: 'Admin Panel', links: [
    { to: '/admin',           icon: 'admin_panel_settings', label: 'Overview' },
    { to: '/admin/users',     icon: 'group',                label: 'Users' },
    { to: '/admin/approve',   icon: 'verified',             label: 'Approvals' },
    { to: '/admin/analytics', icon: 'bar_chart',            label: 'Analytics' },
    { to: '/admin/activity',  icon: 'monitor_heart',        label: 'Activity' },
  ]},
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const sections = user?.role === 'admin'
    ? adminLinks
    : user?.role === 'recruiter'
    ? recruiterLinks
    : candidateLinks

  const initials = user ? `${user.fname?.[0] || ''}${user.lname?.[0] || ''}`.toUpperCase() : '?'
  const avatarBg = user?.avatarColor || '#3b3b3b'

  return (
    <aside className="w-[236px] min-w-[236px] bg-sidebar border-r border-sidebar-border flex flex-col h-screen overflow-y-auto">

      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-sidebar-border mb-2">
        <span className="text-[18px] font-extrabold text-foreground tracking-tight">
          Talent<span className="text-[--brand]">AI</span>
        </span>
        {user?.role === 'admin' && (
          <span className="text-[9px] font-bold bg-destructive/20 text-destructive px-1.5 py-0.5 rounded">ADMIN</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 pb-2 flex flex-col gap-px">
        {sections.map(section => (
          <div key={section.section}>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground px-2 pt-3 pb-1">
              {section.section}
            </span>
            {section.links.map(({ to, icon, label }) => (
              <NavLink key={to} to={to}
                className={({ isActive }) => cn(
                  "flex items-center gap-2.5 px-2.5 py-[7px] rounded-[7px] text-[13px] font-medium no-underline transition-all duration-150",
                  isActive
                    ? "bg-sidebar-accent text-foreground font-semibold"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                )}>
                <span className="material-symbols-outlined text-[17px] flex-shrink-0">{icon}</span>
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-2 pb-4 pt-3 border-t border-sidebar-border flex flex-col gap-1.5">
        <NavLink to="/profile"
          className={({ isActive }) => cn(
            "flex items-center gap-2.5 px-2.5 py-[7px] rounded-[7px] text-[13px] font-medium no-underline transition-all",
            isActive
              ? "bg-sidebar-accent text-foreground"
              : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          )}>
          <span className="material-symbols-outlined text-[17px]">manage_accounts</span>
          Profile & Settings
        </NavLink>

        {/* User row */}
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg mt-1">
          <div
            className="w-7 h-7 rounded-md grid place-items-center text-[11px] font-bold text-white flex-shrink-0"
            style={{ background: avatarBg }}>
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-semibold text-foreground truncate">{user?.fname} {user?.lname}</div>
            <div className="text-[11px] text-muted-foreground capitalize">
              {user?.role === 'recruiter' && user?.company ? user.company : user?.role}
              {user?.role === 'recruiter' && !user?.isApproved &&
                <span className="text-warning ml-1 text-[9px]">⏳ Pending</span>}
            </div>
          </div>
        </div>

        <button
          onClick={() => { logout(); navigate('/') }}
          className="flex items-center gap-2 px-2.5 py-[7px] rounded-[7px] text-[13px] font-medium text-muted-foreground bg-transparent border-none cursor-pointer w-full transition-all hover:bg-destructive/10 hover:text-destructive/80">
          <span className="material-symbols-outlined text-[17px]">logout</span>
          Log out
        </button>
      </div>
    </aside>
  )
}
