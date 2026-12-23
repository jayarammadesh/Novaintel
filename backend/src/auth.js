import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { createHash, randomBytes } from 'node:crypto'
import { createId, createResetToken, createUser, findActiveResetToken, findUserByEmail, findUserById, invalidateUserResetTokens, markResetTokenUsed, updateUserPassword } from './database.js'

/* global process */

const jwtSecret = process.env.JWT_SECRET || 'local-development-secret-change-before-deployment'
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  throw new Error('JWT_SECRET must be at least 32 characters in production.')
}
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, createdAt: user.createdAt })
const tokenFor = (user) => jwt.sign({ sub: user.id, email: user.email }, jwtSecret, { expiresIn: '8h' })
const hashResetToken = (token) => createHash('sha256').update(token).digest('hex')
const resetRequestWindow = new Map()

function canRequestReset(email) {
  const now = Date.now()
  const requests = (resetRequestWindow.get(email) ?? []).filter((time) => now - time < 15 * 60 * 1000)
  if (requests.length >= 3) return false
  requests.push(now); resetRequestWindow.set(email, requests)
  return true
}

async function sendResetEmail({ email, name, resetUrl }) {
  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === 'production') throw new Error('Email delivery is not configured.')
    console.log(`Development password reset link for ${email}: ${resetUrl}`)
    return
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || 'NOVAINTEL <onboarding@resend.dev>',
      to: [email],
      subject: 'Reset your NOVAINTEL password',
      html: `<p>Hello ${name},</p><p>Use the link below to reset your NOVAINTEL password. It expires in one hour and can be used once.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
    }),
  })
  if (!response.ok) throw new Error(`Email provider returned HTTP ${response.status}`)
}

export function requireAuth(request, response, next) {
  const authorization = request.headers.authorization
  if (!authorization?.startsWith('Bearer ')) return response.status(401).json({ error: 'Sign in is required.' })
  try {
    const payload = jwt.verify(authorization.slice(7), jwtSecret)
    request.user = { id: payload.sub, email: payload.email }
    next()
  } catch {
    response.status(401).json({ error: 'Your session has expired. Please sign in again.' })
  }
}

export async function register(request, response) {
  const { name = '', email = '', password = '' } = request.body ?? {}
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') return response.status(400).json({ error: 'Name, email address, and password must be text.' })
  const normalizedEmail = email.trim().toLowerCase()
  if (!name.trim() || !/^\S+@\S+\.\S+$/.test(normalizedEmail) || password.length < 8) {
    return response.status(400).json({ error: 'Enter a name, valid email address, and a password with at least 8 characters.' })
  }
  if (await findUserByEmail(normalizedEmail)) return response.status(409).json({ error: 'An account already uses this email address.' })
  const user = { id: createId('user'), name: name.trim(), email: normalizedEmail, passwordHash: await bcrypt.hash(password, 12), createdAt: new Date().toISOString() }
  await createUser(user)
  response.status(201).json({ token: tokenFor(user), user: publicUser(user) })
}

export async function login(request, response) {
  const { email = '', password = '' } = request.body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string') return response.status(400).json({ error: 'Email address and password must be text.' })
  const user = await findUserByEmail(email.trim().toLowerCase())
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return response.status(401).json({ error: 'Email or password is incorrect.' })
  response.json({ token: tokenFor(user), user: publicUser(user) })
}

export async function currentUser(request, response) {
  const user = await findUserById(request.user.id)
  if (!user) return response.status(401).json({ error: 'Account not found.' })
  response.json({ user: publicUser(user) })
}

export async function requestPasswordReset(request, response) {
  const normalizedEmail = String(request.body?.email ?? '').trim().toLowerCase()
  // Always use the same response so an attacker cannot discover registered addresses.
  const accepted = { message: 'If an account uses that email address, a password-reset link has been sent.' }
  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail) || !canRequestReset(normalizedEmail)) return response.status(202).json(accepted)
  const user = await findUserByEmail(normalizedEmail)
  if (!user) return response.status(202).json(accepted)
  const token = randomBytes(32).toString('base64url')
  await invalidateUserResetTokens(user.id)
  await createResetToken({
    id: createId('reset'), userId: user.id, tokenHash: hashResetToken(token),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(), createdAt: new Date().toISOString(), usedAt: null,
  })
  const vercelOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : ''
  const appUrl = process.env.APP_URL || process.env.CLIENT_ORIGIN || vercelOrigin || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173')
  if (!appUrl) throw new Error('APP_URL must be set in production before password reset can be used.')
  try { await sendResetEmail({ email: user.email, name: user.name, resetUrl: `${appUrl}/reset-password?token=${encodeURIComponent(token)}` }) } catch (error) { console.error('Password reset email was not delivered:', error.message) }
  return response.status(202).json(accepted)
}

export async function resetPassword(request, response) {
  const token = String(request.body?.token ?? '')
  const password = String(request.body?.password ?? '')
  if (!token || password.length < 8) return response.status(400).json({ error: 'Use a valid reset link and a password with at least 8 characters.' })
  const reset = await findActiveResetToken(hashResetToken(token))
  if (!reset) return response.status(400).json({ error: 'This password-reset link is invalid or has expired.' })
  const user = await findUserById(reset.userId)
  if (!user) return response.status(400).json({ error: 'This password-reset link is invalid or has expired.' })
  await updateUserPassword(user.id, await bcrypt.hash(password, 12))
  await markResetTokenUsed(reset.id)
  return response.json({ message: 'Your password has been reset. You can now sign in.' })
}
