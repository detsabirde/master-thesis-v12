import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/index.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fname:'', lname:'', email:'', password:'', role:'candidate', company:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handle = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      await register(form)
      navigate(form.role === 'recruiter' ? '/recruiter-dashboard' : '/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="text-center mb-8">
          <p className="text-[28px] font-extrabold text-foreground tracking-tight mb-1">
            Talent<span className="text-[--brand]">AI</span>
          </p>
          <p className="text-[13px] text-muted-foreground">Create your account</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-7">
          {error && (
            <div className="flex items-center gap-2 bg-destructive/12 border border-destructive/25 text-destructive rounded-lg px-3 py-2.5 text-[13px] mb-5">
              <span className="material-symbols-outlined text-[16px]">error</span>
              {error}
            </div>
          )}

          <form onSubmit={handle} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>First name</Label>
                <Input placeholder="Jane" value={form.fname} onChange={e => set('fname', e.target.value)} required />
              </div>
              <div>
                <Label>Last name</Label>
                <Input placeholder="Doe" value={form.lname} onChange={e => set('lname', e.target.value)} required />
              </div>
            </div>

            <div>
              <Label>Email address</Label>
              <Input type="email" placeholder="you@example.com" value={form.email}
                onChange={e => set('email', e.target.value)} required />
            </div>

            <div>
              <Label>Password</Label>
              <Input type="password" placeholder="Min. 6 characters" value={form.password}
                onChange={e => set('password', e.target.value)} required minLength={6} />
            </div>

            <div>
              <Label>I am a…</Label>
              <Select value={form.role} onChange={e => set('role', e.target.value)}>
                <option value="candidate">Candidate — looking for a job</option>
                <option value="recruiter">Recruiter — hiring talent</option>
              </Select>
            </div>

            {form.role === 'recruiter' && (
              <div>
                <Label>Company name</Label>
                <Input placeholder="Acme Corp" value={form.company}
                  onChange={e => set('company', e.target.value)} required />
              </div>
            )}

            {form.role === 'recruiter' && (
              <div className="flex items-start gap-2.5 bg-warning/10 border border-warning/20 rounded-lg px-3 py-2.5">
                <span className="material-symbols-outlined text-warning text-[16px] mt-px">info</span>
                <p className="text-[12px] text-warning/90">Recruiter accounts require admin approval before you can post jobs.</p>
              </div>
            )}

            <Button type="submit" className="w-full mt-1" disabled={loading}>
              {loading ? <><span className="spinner" /> Creating account<span className="thinking-dots" /></> : 'Create account'}
            </Button>
          </form>

          <p className="text-center text-[13px] text-muted-foreground mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-foreground font-semibold hover:text-[--brand] transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
