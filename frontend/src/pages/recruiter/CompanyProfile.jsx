import { useState, useEffect } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

export default function CompanyProfile() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    company: user?.company || '',
    companyWebsite: user?.companyWebsite || '',
    companySize: user?.companySize || '',
    companyIndustry: user?.companyIndustry || '',
    companyLocation: user?.companyLocation || '',
    companyDescription: user?.companyDescription || '',
    companyTagline: user?.companyTagline || '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [logoColor, setLogoColor] = useState(user?.avatarColor || '#006397')

  const SIZE_OPTIONS = ['1–10', '11–50', '51–200', '201–500', '500–1000', '1000+']
  const INDUSTRY_OPTIONS = ['Technology', 'Finance', 'Healthcare', 'E-commerce', 'Education', 'Marketing', 'Consulting', 'Media', 'Real Estate', 'Manufacturing', 'Other']

  const handleSave = async () => {
    setSaving(true); setSaved(false)
    try {
      const r = await api.put('/auth/profile', { ...form, avatarColor: logoColor })
      updateUser(r.data.user)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {}
    finally { setSaving(false) }
  }

  const initials = form.company
    ? form.company.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : (user?.fname?.[0] || '') + (user?.lname?.[0] || '')

  const PALETTE = ['#006397','#2e7d32','#b71c1c','#6a1b9a','#e65100','#1565c0','#00838f','#4e342e','#37474f','#558b2f']

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">

        <div className="feature-hero">
          <h1 style={{ fontSize:26, fontWeight:800, color:'white', letterSpacing:'-0.03em', marginBottom:8 }}>Company Profile</h1>
          <p style={{ color:'rgba(255,255,255,0.75)', fontSize:14 }}>
            Set up your company profile to attract top candidates
            {!user?.isApproved && <span style={{ marginLeft:8, background:'rgba(245,158,11,0.2)', border:'1px solid rgba(245,158,11,0.4)', borderRadius:6, padding:'2px 8px', fontSize:11, fontWeight:700 }}>⏳ Pending Approval</span>}
          </p>
        </div>

        {!user?.isApproved && (
          <div className="alert alert-error" style={{ marginBottom:20, display:'flex', alignItems:'center', gap:10 }}>
            <span className="material-symbols-outlined">info</span>
            <span>Your account is pending admin approval. You can update your profile, but job postings will be visible once approved.</span>
          </div>
        )}

        <div className="card-grid card-grid-2" style={{ alignItems:'start' }}>

          {/* Logo & Branding */}
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="card">
              <div className="card-title" style={{ marginBottom:16 }}>Logo & Branding</div>
              <div style={{ display:'flex', justifyContent:'center', marginBottom:20 }}>
                <div style={{ width:96, height:96, borderRadius:20, background:logoColor, display:'grid', placeItems:'center', fontSize:32, fontWeight:900, color:'white', boxShadow:'0 4px 16px rgba(0,0,0,0.15)' }}>
                  {initials || '?'}
                </div>
              </div>
              <div style={{ fontSize:12, color:'var(--on-surface-variant)', marginBottom:8, textAlign:'center' }}>Brand colour</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8, justifyContent:'center', marginBottom:12 }}>
                {PALETTE.map(c => (
                  <div key={c} onClick={() => setLogoColor(c)}
                    style={{ width:28, height:28, borderRadius:8, background:c, cursor:'pointer', border: logoColor === c ? '3px solid var(--primary)' : '2px solid transparent', boxSizing:'border-box' }} />
                ))}
              </div>
              <input type="color" className="form-input" value={logoColor} onChange={e => setLogoColor(e.target.value)} style={{ height:36 }} />
            </div>

            {/* Preview Card */}
            <div className="card">
              <div className="card-title" style={{ marginBottom:16 }}>Preview</div>
              <div style={{ border:'1px solid var(--outline-variant)', borderRadius:'var(--radius)', padding:16 }}>
                <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:12 }}>
                  <div style={{ width:44, height:44, borderRadius:10, background:logoColor, display:'grid', placeItems:'center', fontSize:16, fontWeight:900, color:'white', flexShrink:0 }}>{initials || '?'}</div>
                  <div>
                    <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, color:'var(--primary)', fontSize:14 }}>{form.company || 'Your Company'}</div>
                    <div style={{ fontSize:12, color:'var(--on-surface-variant)' }}>{form.companyTagline || 'Your tagline here'}</div>
                  </div>
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {form.companyIndustry && <span className="skill-tag">{form.companyIndustry}</span>}
                  {form.companySize && <span className="skill-tag">{form.companySize} employees</span>}
                  {form.companyLocation && <span className="skill-tag">📍 {form.companyLocation}</span>}
                </div>
                {form.companyDescription && (
                  <div style={{ fontSize:12, color:'var(--on-surface-variant)', marginTop:10, lineHeight:1.6 }}>{form.companyDescription.slice(0, 120)}{form.companyDescription.length > 120 ? '…' : ''}</div>
                )}
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="card">
            <div className="card-title" style={{ marginBottom:20 }}>Company Information</div>

            <div className="form-group" style={{ marginBottom:14 }}>
              <label className="form-label">Company Name *</label>
              <input className="form-input" value={form.company} onChange={e => setForm({...form, company:e.target.value})} placeholder="Acme Corp" />
            </div>

            <div className="form-group" style={{ marginBottom:14 }}>
              <label className="form-label">Tagline</label>
              <input className="form-input" value={form.companyTagline} onChange={e => setForm({...form, companyTagline:e.target.value})} placeholder="Building the future of work" />
            </div>

            <div className="form-group" style={{ marginBottom:14 }}>
              <label className="form-label">Website</label>
              <input className="form-input" type="url" value={form.companyWebsite} onChange={e => setForm({...form, companyWebsite:e.target.value})} placeholder="https://acme.com" />
            </div>

            <div className="form-grid form-grid-2" style={{ marginBottom:14 }}>
              <div className="form-group">
                <label className="form-label">Industry</label>
                <select className="form-select" value={form.companyIndustry} onChange={e => setForm({...form, companyIndustry:e.target.value})}>
                  <option value="">— Select —</option>
                  {INDUSTRY_OPTIONS.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Company Size</label>
                <select className="form-select" value={form.companySize} onChange={e => setForm({...form, companySize:e.target.value})}>
                  <option value="">— Select —</option>
                  {SIZE_OPTIONS.map(s => <option key={s} value={s}>{s} employees</option>)}
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom:14 }}>
              <label className="form-label">Location</label>
              <input className="form-input" value={form.companyLocation} onChange={e => setForm({...form, companyLocation:e.target.value})} placeholder="London, UK" />
            </div>

            <div className="form-group" style={{ marginBottom:20 }}>
              <label className="form-label">Company Description</label>
              <textarea className="form-textarea" rows={5} value={form.companyDescription} onChange={e => setForm({...form, companyDescription:e.target.value})} placeholder="Tell candidates what your company does, your culture, and why they should join…" />
              <div style={{ fontSize:11, color:'var(--on-surface-variant)', marginTop:4 }}>{form.companyDescription.length} / 800 characters</div>
            </div>

            <div className="flex gap-10">
              <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.company}>
                {saving
                  ? <><span className="spinner" /> Saving…</>
                  : <><span className="material-symbols-outlined" style={{ fontSize:16 }}>save</span> Save Profile</>}
              </button>
              {saved && (
                <div style={{ display:'flex', alignItems:'center', gap:6, color:'#2e7d32', fontSize:14, fontWeight:600 }}>
                  <span className="material-symbols-outlined" style={{ fontSize:18 }}>check_circle</span> Saved!
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
