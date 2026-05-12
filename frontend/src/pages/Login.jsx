import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/index.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form, setForm]     = useState({ email:'', password:'' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const role = await login(form.email, form.password)
      if (role === 'admin')     navigate('/admin')
      else if (role === 'recruiter') navigate('/recruiter-dashboard')
      else                       navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-[380px]">

        {/* Logo */}
        <div className="text-center mb-8">
          <p className="text-[28px] font-extrabold text-foreground tracking-tight mb-1">
            Talent<span className="text-[--brand]">AI</span>
          </p>
          <p className="text-[13px] text-muted-foreground">Sign in to your account</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-7">
          {error && (
            <div className="flex items-center gap-2 bg-destructive/12 border border-destructive/25 text-destructive rounded-lg px-3 py-2.5 text-[13px] mb-5">
              <span className="material-symbols-outlined text-[16px]">error</span>
              {error}
            </div>
          )}

          <form onSubmit={handle} className="flex flex-col gap-4">
            <div>
              <Label>Email address</Label>
              <Input type="email" placeholder="you@example.com" autoComplete="email"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" placeholder="••••••••" autoComplete="current-password"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            </div>

            <Button type="submit" className="w-full mt-1" disabled={loading}>
              {loading ? <><span className="spinner" /> Signing in<span className="thinking-dots" /></> : 'Sign in'}
            </Button>
          </form>

          <p className="text-center text-[13px] text-muted-foreground mt-5">
            Don't have an account?{' '}
            <Link to="/register" className="text-foreground font-semibold hover:text-[--brand] transition-colors">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
