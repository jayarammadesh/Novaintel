import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { currentUser, login, register, requestPasswordReset, resetPassword, requireAuth } from './auth.js'
import { createId, createImportedRecord, createPrivateRecord, deleteImportedRecord, deletePrivateRecord, findSignal, listImportedRecords, listPrivateRecords, listSignals, updatePrivateRecord } from './database.js'
import { searchLiveSources } from './liveSources.js'
import { runAlertMonitor, startAlertMonitoring } from './alertJobs.js'
import { configureMonitoring, reportError } from './monitoring.js'
import { log } from './logger.js'
import { validateCollectionInput, validateImportInput } from './validation.js'

/* global process */

const app = express()
const port = Number(process.env.PORT || 4000)
const isProduction = process.env.NODE_ENV === 'production'
const isVercel = Boolean(process.env.VERCEL)
const defaultOrigins = isVercel
  ? [
      process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '',
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    ].filter(Boolean)
  : isProduction ? [] : ['http://localhost:5173']
const clientOrigin = process.env.CLIENT_ORIGIN || ''
const allowedOrigins = [...new Set([...clientOrigin.split(',').map((origin) => origin.trim()).filter(Boolean), ...defaultOrigins])]

if (isProduction && !isVercel && !allowedOrigins.length) throw new Error('CLIENT_ORIGIN must be set in production.')

configureMonitoring()
if (isProduction) app.set('trust proxy', 1)
process.on('unhandledRejection', (reason) => reportError(reason instanceof Error ? reason : new Error(String(reason)), { scope: 'unhandledRejection' }))
process.on('uncaughtException', (error) => {
  reportError(error, { scope: 'uncaughtException' })
  setTimeout(() => process.exit(1), 250).unref()
})
app.disable('x-powered-by')
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin(origin, callback) { if (!origin || allowedOrigins.includes(origin)) return callback(null, true); return callback(new Error('This origin is not allowed.')) } }))
app.use(express.json({ limit: '20kb' }))
app.use((request, response, next) => {
  const started = Date.now()
  const requestId = crypto.randomUUID()
  request.requestId = requestId
  response.setHeader('X-Request-Id', requestId)
  response.on('finish', () => log('info', 'request.completed', { requestId, method: request.method, path: request.path, status: response.statusCode, durationMs: Date.now() - started }))
  next()
})
const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: Number(process.env.API_RATE_LIMIT || 300), standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many requests. Please try again later.' } })
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: Number(process.env.AUTH_RATE_LIMIT || 10), standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many authentication attempts. Please try again later.' } })
app.use('/api', apiLimiter)

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'novaintel-api', timestamp: new Date().toISOString() })
})

app.post('/api/auth/register', authLimiter, (request, response, next) => register(request, response).catch(next))
app.post('/api/auth/login', authLimiter, (request, response, next) => login(request, response).catch(next))
app.get('/api/auth/me', requireAuth, (request, response, next) => currentUser(request, response).catch(next))
app.post('/api/auth/forgot-password', authLimiter, (request, response, next) => requestPasswordReset(request, response).catch(next))
app.post('/api/auth/reset-password', authLimiter, (request, response, next) => resetPassword(request, response).catch(next))

app.get('/api/signals', async (_request, response, next) => {
  try { response.json(await listSignals()) } catch (error) { next(error) }
})

app.get('/api/signals/:id', async (request, response, next) => {
  try {
    const signal = await findSignal(request.params.id)
    if (!signal) return response.status(404).json({ error: 'Signal not found' })
    response.json(signal)
  } catch (error) { next(error) }
})

app.get('/api/live/search', requireAuth, async (request, response, next) => {
  const query = typeof request.query.q === 'string' ? request.query.q.trim() : ''
  const types = typeof request.query.types === 'string' ? request.query.types.split(',').map((type) => type.trim()) : undefined
  if (query.length < 2 || query.length > 180) return response.status(400).json({ error: 'Enter a search query between 2 and 180 characters.' })
  try { response.json(await searchLiveSources(query, types)) } catch (error) { next(error) }
})

app.get('/api/imports', requireAuth, async (request, response, next) => {
  try { response.json(await listImportedRecords(request.user.id)) } catch (error) { next(error) }
})

app.post('/api/imports', requireAuth, async (request, response, next) => {
  try {
    const fields = validateImportInput(request.body)
    const record = await createImportedRecord({ id: createId('import'), ownerId: request.user.id, ...fields })
    response.status(201).json(record)
  } catch (error) { next(error) }
})

app.delete('/api/imports/:id', requireAuth, async (request, response, next) => {
  try {
    if (!await deleteImportedRecord(request.params.id, request.user.id)) return response.status(404).json({ error: 'Imported record not found' })
    response.status(204).end()
  } catch (error) { next(error) }
})

app.post('/api/jobs/alerts/run', requireAuth, async (request, response, next) => {
  try { response.json(await runAlertMonitor({ ownerId: request.user.id })) } catch (error) { next(error) }
})

function collectionRoutes(collection, prefix) {
  app.get(`/api/${collection}`, requireAuth, async (request, response, next) => {
    try { response.json(await listPrivateRecords(collection, request.user.id)) } catch (error) { next(error) }
  })
  app.post(`/api/${collection}`, requireAuth, async (request, response, next) => {
    try {
      // Identity and ownership always come from the authenticated session, never the browser.
      if (collection === 'alerts') return response.status(405).json({ error: 'Alerts are created only by the monitoring service.' })
      const fields = validateCollectionInput(collection, request.body)
      const record = { ...fields, id: createId(prefix), ownerId: request.user.id, createdAt: new Date().toISOString() }
      response.status(201).json(await createPrivateRecord(collection, record))
    } catch (error) { next(error) }
  })
  app.patch(`/api/${collection}/:id`, requireAuth, async (request, response, next) => {
    try {
      // Do not permit a client to move a record to another account or rewrite its identity.
      const changes = validateCollectionInput(collection, request.body, true)
      const record = await updatePrivateRecord(collection, request.params.id, request.user.id, { ...changes, updatedAt: new Date().toISOString() })
      if (!record) return response.status(404).json({ error: `${collection} record not found` })
      response.json(record)
    } catch (error) { next(error) }
  })
  app.delete(`/api/${collection}/:id`, requireAuth, async (request, response, next) => {
    try {
      if (!await deletePrivateRecord(collection, request.params.id, request.user.id)) return response.status(404).json({ error: `${collection} record not found` })
      response.status(204).end()
    } catch (error) { next(error) }
  })
}

collectionRoutes('watchlist', 'watch')
collectionRoutes('briefs', 'brief')
collectionRoutes('alertRules', 'rule')
collectionRoutes('alerts', 'alert')

app.use((error, _request, response, _next) => {
  void _next
  reportError(error, { requestId: _request.requestId, path: _request.path, method: _request.method })
  response.status(error.status || 500).json({ error: error.status ? error.message : 'The NOVAINTEL API could not complete this request.', requestId: _request.requestId })
})

if (!isVercel) {
  app.listen(port, () => {
    console.log(`NOVAINTEL API listening on http://localhost:${port}`)
    const monitorEnabled = process.env.ENABLE_ALERT_MONITOR === 'true' || process.env.NODE_ENV !== 'production'
    if (monitorEnabled) startAlertMonitoring(Number(process.env.ALERT_CHECK_INTERVAL_MINUTES || 30))
    else console.log('Alert monitor is disabled in this API service. Start one dedicated worker in production.')
  })
}

export default app
