import { createAlertIfNew, createId, findUserById, listEnabledAlertRules, updateAlertDeliveries, updateRuleLastChecked } from './database.js'
import { searchLiveSources } from './liveSources.js'
import { deliverInstantAlert } from './notificationService.js'

const monitorTypes = {
  Research: ['research'],
  Technology: ['research'],
  Patent: ['patents'],
  Regulation: ['regulations'],
  Company: ['companies'],
}

let monitoringTimer
let running = false

const severityFor = (threshold) => threshold === 'High impact' ? 'high' : threshold === 'Medium impact' ? 'medium' : 'low'

function impactScore(record, source, keyword) {
  const title = String(record.title || record.name || '').toLowerCase()
  const terms = keyword.toLowerCase().split(/\s+/).filter(Boolean)
  const titleMatch = title.includes(keyword.toLowerCase()) ? 42 : terms.filter((term) => title.includes(term)).length * 8
  const citations = Math.min(28, Math.round(Math.log10((record.citations ?? 0) + 1) * 10))
  const publishedAt = record.date || record.postedDate
  const ageDays = publishedAt ? (Date.now() - new Date(publishedAt).getTime()) / 86400000 : Infinity
  const recency = ageDays <= 30 ? 20 : ageDays <= 365 ? 10 : 0
  const sourceScore = source === 'OpenAlex' || source === 'Regulations.gov' || source === 'USPTO Open Data Portal' ? 10 : 6
  return Math.min(100, titleMatch + citations + recency + sourceScore + (record.openAccess ? 3 : 0))
}

function meetsThreshold(score, threshold) {
  if (threshold === 'High impact') return score >= 70
  if (threshold === 'Medium impact') return score >= 45
  return score > 0
}

function validKeyword(rule) {
  return typeof rule.keyword === 'string' && rule.keyword.trim().length >= 2 && rule.keyword !== 'All tracked intelligence'
}

export async function runAlertMonitor({ ownerId } = {}) {
  if (running) return { status: 'already-running', rulesChecked: 0, alertsCreated: 0 }
  running = true
  const startedAt = new Date().toISOString()
  let rulesChecked = 0
  let alertsCreated = 0
  let sourcesUnavailable = 0
  let notificationsSent = 0
  let notificationsFailed = 0
  try {
    const rules = (await listEnabledAlertRules(ownerId)).filter(validKeyword)
    for (const rule of rules) {
      const result = await searchLiveSources(rule.keyword.trim(), monitorTypes[rule.monitor] ?? ['research'])
      rulesChecked += 1
      const liveSources = result.results.filter((source) => source.status === 'live')
      sourcesUnavailable += result.results.filter((source) => source.status !== 'live').length
      for (const source of liveSources) {
        for (const record of source.records) {
          const score = impactScore(record, source.source, rule.keyword)
          if (!meetsThreshold(score, rule.threshold)) continue
          const externalId = `${source.source}:${record.id}`
          const title = record.title || record.name || 'New intelligence record'
          const alert = {
            id: createId('alert'),
            ownerId: rule.ownerId,
            ruleId: rule.id,
            externalId,
            title,
            summary: `Impact score ${score}/100 · matched “${rule.keyword}” in ${source.source}.`,
            severity: severityFor(rule.threshold),
            impactScore: score,
            source: source.source,
            route: '/alerts',
            externalUrl: record.url || null,
            read: false,
            createdAt: new Date().toISOString(),
          }
          const savedAlert = await createAlertIfNew(alert)
          if (!savedAlert) continue
          alertsCreated += 1
          const user = await findUserById(rule.ownerId)
          if (user) {
            const deliveries = await deliverInstantAlert({ user, alert: savedAlert, rule })
            await updateAlertDeliveries(savedAlert.id, deliveries)
            notificationsSent += deliveries.filter((item) => item.status === 'sent').length
            notificationsFailed += deliveries.filter((item) => item.status === 'failed').length
          }
        }
      }
      await updateRuleLastChecked(rule.id, rule.ownerId)
    }
    return { status: 'completed', startedAt, rulesChecked, alertsCreated, sourcesUnavailable, notificationsSent, notificationsFailed }
  } finally {
    running = false
  }
}

export function startAlertMonitoring(intervalMinutes = 30) {
  const intervalMs = Math.max(5, intervalMinutes) * 60 * 1000
  if (monitoringTimer) clearInterval(monitoringTimer)
  monitoringTimer = setInterval(() => {
    runAlertMonitor().then((summary) => console.log(`Alert monitor completed: ${summary.alertsCreated} new alert(s).`)).catch((error) => console.error('Alert monitor failed:', error))
  }, intervalMs)
  console.log(`Alert monitor scheduled every ${Math.max(5, intervalMinutes)} minute(s).`)
}
