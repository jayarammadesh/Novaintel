import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiClient } from '../services/apiClient'
import './LoginPage.css'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError('')
    try { await apiClient.requestPasswordReset(email); setSent(true) } catch (requestError) { setError(requestError.message) } finally { setLoading(false) }
  }
  return <main className="login-page"><section className="login-brand"><div className="login-mark">N</div><span>NOVA<span>INTEL</span></span></section><form className="login-card" onSubmit={submit}><p className="eyebrow"><span className="live-dot" />Account recovery</p><h1>Reset your password</h1><p>Enter your account email. If it is registered, we will send a secure one-hour reset link.</p>{sent ? <div className="login-success">Check your email for the reset link. For local development, check the backend terminal.</div> : <><label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required autoFocus /></label>{error && <div className="login-error">{error}</div>}<button className="login-submit" disabled={loading}>{loading ? 'Sending…' : 'Send reset link'} <span>→</span></button></>}<div className="login-switch"><Link to="/login">Back to sign in</Link></div></form></main>
}
