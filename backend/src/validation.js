export class InputError extends Error {
  constructor(message) { super(message); this.status = 400 }
}

const text = (value, field, { min = 1, max = 200, optional = false } = {}) => {
  if (optional && (value === undefined || value === null)) return undefined
  if (typeof value !== 'string') throw new InputError(`${field} must be text.`)
  const normalized = value.trim()
  if (normalized.length < min || normalized.length > max) throw new InputError(`${field} must be between ${min} and ${max} characters.`)
  return normalized
}
const oneOf = (value, field, values) => {
  if (!values.includes(value)) throw new InputError(`${field} is not valid.`)
  return value
}
const bool = (value, field) => {
  if (typeof value !== 'boolean') throw new InputError(`${field} must be true or false.`)
  return value
}

export function validateCollectionInput(collection, payload, partial = false) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new InputError('Request body must be an object.')
  if (collection === 'watchlist') return {
    ...(partial ? {} : { kind: text(payload.kind, 'kind', { max: 40 }), recordId: text(payload.recordId, 'recordId', { max: 160 }) }),
    ...(payload.kind !== undefined && partial ? { kind: text(payload.kind, 'kind', { max: 40 }) } : {}),
    ...(payload.recordId !== undefined && partial ? { recordId: text(payload.recordId, 'recordId', { max: 160 }) } : {}),
    ...(payload.title !== undefined || !partial ? { title: text(payload.title, 'title', { max: 180 }) } : {}),
    ...(payload.route !== undefined || !partial ? { route: text(payload.route, 'route', { max: 220 }) } : {}),
    ...(payload.badge !== undefined || !partial ? { badge: text(payload.badge, 'badge', { max: 40 }) } : {}),
  }
  if (collection === 'briefs') return {
    ...(payload.title !== undefined || !partial ? { title: text(payload.title, 'title', { max: 180 }) } : {}),
    ...(payload.decision !== undefined || !partial ? { decision: text(payload.decision, 'decision', { max: 2000 }) } : {}),
    ...(payload.priority !== undefined || !partial ? { priority: oneOf(payload.priority, 'priority', ['High', 'Medium', 'Low']) } : {}),
    ...(payload.status !== undefined ? { status: oneOf(payload.status, 'status', ['draft', 'active', 'archived']) } : partial ? {} : { status: 'draft' }),
    ...(payload.records !== undefined || !partial ? { records: Array.isArray(payload.records) && payload.records.length <= 100 ? payload.records : (() => { throw new InputError('records must contain at most 100 items.') })() } : {}),
  }
  if (collection === 'alertRules') return {
    ...(payload.name !== undefined || !partial ? { name: text(payload.name, 'name', { max: 140 }) } : {}),
    ...(payload.monitor !== undefined || !partial ? { monitor: oneOf(payload.monitor, 'monitor', ['Patent', 'Research', 'Regulation', 'Company', 'Technology']) } : {}),
    ...(payload.keyword !== undefined || !partial ? { keyword: text(payload.keyword, 'keyword', { max: 180 }) } : {}),
    ...(payload.threshold !== undefined || !partial ? { threshold: oneOf(payload.threshold, 'threshold', ['High impact', 'Medium impact', 'Any new record']) } : {}),
    ...(payload.frequency !== undefined || !partial ? { frequency: oneOf(payload.frequency, 'frequency', ['Instant', 'Daily digest', 'Weekly digest']) } : {}),
    ...(payload.enabled !== undefined ? { enabled: bool(payload.enabled, 'enabled') } : partial ? {} : { enabled: true }),
  }
  if (collection === 'alerts' && partial) return { read: bool(payload.read, 'read') }
  throw new InputError('This collection cannot be changed directly.')
}

export function validateImportInput(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new InputError('Import data must be an object.')
  const recordType = oneOf(payload.recordType, 'recordType', ['research', 'company', 'patent', 'regulation'])
  const sourceName = text(payload.sourceName, 'sourceName', { max: 120 })
  const permittedSources = { research: ['OpenAlex', 'Crossref'], company: ['GLEIF', 'SEC EDGAR'], patent: ['USPTO Open Data Portal', 'European Patent Office'], regulation: ['Regulations.gov'] }
  if (!permittedSources[recordType].includes(sourceName)) throw new InputError('This source is not approved for import.')
  const sourceUrl = text(payload.sourceUrl, 'sourceUrl', { max: 1000 })
  if (!/^https:\/\//i.test(sourceUrl)) throw new InputError('Source URL must be a secure HTTPS link.')
  const publicationDate = payload.publicationDate ? new Date(payload.publicationDate) : null
  if (publicationDate && Number.isNaN(publicationDate.getTime())) throw new InputError('Publication date is invalid.')
  return {
    recordType, title: text(payload.title, 'title', { max: 500 }), sourceName,
    sourceType: text(payload.sourceType, 'sourceType', { max: 180 }), sourceUrl,
    externalId: text(payload.externalId, 'externalId', { max: 300 }), publicationDate,
    retrievedAt: new Date(), licenseInfo: payload.licenseInfo ? text(payload.licenseInfo, 'licenseInfo', { max: 300 }) : null,
    reuseNote: text(payload.reuseNote, 'reuseNote', { max: 500 }),
    metadata: payload.metadata && typeof payload.metadata === 'object' && !Array.isArray(payload.metadata) ? payload.metadata : {},
  }
}
