import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/authStore'
import './LoginPage.css'

export function LoginPage() {
  const { user, status, signIn, register } = useAuth()
  const [mode, setMode] = useState('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  if (user) return <Navigate to="/canvas" replace />
  const submit = async (event) => {
    event.preventDefault(); setError(''); setLoading(true)
    try { if (mode === 'signin') await signIn(email, password); else await register(name, email, password) } catch (requestError) { setError(requestError.message.replace(/^NOVAINTEL API request failed \(\d+\)$/, 'Unable to complete that request. Check that the backend is running.')) } finally { setLoading(false) }
  }
  return <main className="login-page"><section className="login-brand"><div className="login-mark">N</div><span>NOVA<span>INTEL</span></span></section><form className="login-card" onSubmit={submit}><p className="eyebrow"><span className="live-dot" />Secure workspace</p><h1>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h1><p>{mode === 'signin' ? 'Sign in to access your intelligence workspace.' : 'Your account keeps watchlists, briefs, and alerts private.'}</p>{mode === 'register' && <label>Name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" required /></label>}<label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label><label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" minLength="8" required /></label>{error && <div className="login-error">{error}</div>}<button className="login-submit" disabled={loading}>{loading ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'} <span>→</span></button>{mode === 'signin' && <div className="forgot-password"><Link to="/forgot-password">Forgot password?</Link></div>}<div className="login-switch">{mode === 'signin' ? 'New to NOVAINTEL?' : 'Already have an account?'} <button type="button" onClick={() => { setMode(mode === 'signin' ? 'register' : 'signin'); setError('') }}>{mode === 'signin' ? 'Create account' : 'Sign in'}</button></div><small>{status === 'checking' ? 'Checking your session...' : 'Local development authentication'}</small></form></main>
}
