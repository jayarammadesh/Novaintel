/* global process */

async function postJson(url, payload, headers = {}) {
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(payload), signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error(`Delivery returned HTTP ${response.status}`)
}

function messageFor(alert) {
  return `NOVAINTEL ${alert.severity.toUpperCase()} alert: ${alert.title}\n${alert.summary}${alert.externalUrl ? `\nSource: ${alert.externalUrl}` : ''}`
}

const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character])

async function sendEmail(user, alert) {
  if (!process.env.RESEND_API_KEY) return { channel: 'email', status: 'not-configured' }
  await postJson('https://api.resend.com/emails', {
    from: process.env.EMAIL_FROM || 'NOVAINTEL <onboarding@resend.dev>',
    to: [user.email], subject: `NOVAINTEL: ${alert.title}`,
    html: `<h2>New ${escapeHtml(alert.severity)} intelligence alert</h2><p><strong>${escapeHtml(alert.title)}</strong></p><p>${escapeHtml(alert.summary)}</p>${alert.externalUrl ? `<p><a href="${encodeURI(alert.externalUrl)}">Open source record</a></p>` : ''}`,
  }, { Authorization: `Bearer ${process.env.RESEND_API_KEY}` })
  return { channel: 'email', status: 'sent' }
}

async function sendSlack(alert) {
  if (!process.env.SLACK_WEBHOOK_URL) return { channel: 'slack', status: 'not-configured' }
  await postJson(process.env.SLACK_WEBHOOK_URL, { text: messageFor(alert) })
  return { channel: 'slack', status: 'sent' }
}

async function sendTeams(alert) {
  if (!process.env.TEAMS_WEBHOOK_URL) return { channel: 'teams', status: 'not-configured' }
  await postJson(process.env.TEAMS_WEBHOOK_URL, { text: messageFor(alert) })
  return { channel: 'teams', status: 'sent' }
}

export async function deliverInstantAlert({ user, alert, rule }) {
  if (rule.frequency !== 'Instant') return [{ channel: 'in-app', status: 'saved-for-digest' }]
  const outcomes = []
  for (const send of [() => sendEmail(user, alert), () => sendSlack(alert), () => sendTeams(alert)]) {
    try { outcomes.push(await send()) } catch (error) { outcomes.push({ channel: 'external', status: 'failed', message: error.message }) }
  }
  return outcomes
}
