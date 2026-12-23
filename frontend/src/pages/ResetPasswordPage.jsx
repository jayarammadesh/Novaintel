import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { apiClient } from '../services/apiClient'
import './LoginPage.css'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const token = params.get('token')
  const submit = async (event) => {
    event.preventDefault(); setError('')
    if (password !== confirmation) { setError('The two passwords do not match.'); return }
    setLoading(true)
    try { const result = await apiClient.resetPassword(token, password); setMessage(result.message) } catch (requestError) { setError(requestError.message) } finally { setLoading(false) }
  }
  return <main className="login-page"><section className="login-brand"><div className="login-mark">N</div><span>NOVA<span>INTEL</span></span></section><form className="login-card" onSubmit={submit}><p className="eyebrow"><span className="live-dot" />Account recovery</p><h1>Create a new password</h1><p>Your new password must contain at least eight characters.</p>{!token ? <div className="login-error">This reset link is incomplete. Request a new link.</div> : message ? <div className="login-success">{message} <Link to="/login">Sign in now</Link></div> : <><label>New password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength="8" required autoFocus /></label><label>Confirm new password<input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} minLength="8" required /></label>{error && <div className="login-error">{error}</div>}<button className="login-submit" disabled={loading}>{loading ? 'Resetting…' : 'Reset password'} <span>→</span></button></>}<div className="login-switch"><Link to="/login">Back to sign in</Link></div></form></main>
}
