import * as Sentry from '@sentry/node'
import { log } from './logger.js'

/* global process */

export function configureMonitoring() {
  if (!process.env.SENTRY_DSN) return false
  Sentry.init({ dsn: process.env.SENTRY_DSN, environment: process.env.NODE_ENV || 'development', sendDefaultPii: false })
  log('info', 'monitoring.enabled', { provider: 'sentry' })
  return true
}

export function reportError(error, context = {}) {
  log('error', 'request.failed', { message: error.message, ...context })
  if (process.env.SENTRY_DSN) Sentry.captureException(error, { extra: context })
}
