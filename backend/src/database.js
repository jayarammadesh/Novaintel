import { readFile, writeFile } from 'node:fs/promises'
import { PrismaClient } from '@prisma/client'

/* global process */
const databaseUrl = new URL('../data/database.json', import.meta.url)
export const prisma = new PrismaClient()
export const usingPostgres = () => Boolean(process.env.DATABASE_URL)

const modelFor = {
  watchlist: 'watchlistItem',
  briefs: 'brief',
  alertRules: 'alertRule',
  alerts: 'alertEvent',
}

export const createId = (prefix) => `${prefix}-${crypto.randomUUID()}`

export async function readLocalDatabase() {
  return JSON.parse(await readFile(databaseUrl, 'utf8'))
}

// Retained only as a local-development fallback and for the one-time import tool.
export async function readDatabase() {
  if (!usingPostgres()) return readLocalDatabase()
  const [users, signals, watchlist, briefs, alertRules, alerts, passwordResetTokens] = await Promise.all([
    prisma.user.findMany(), prisma.signal.findMany(), prisma.watchlistItem.findMany(), prisma.brief.findMany(), prisma.alertRule.findMany(), prisma.alertEvent.findMany(), prisma.passwordResetToken.findMany(),
  ])
  return { users, signals, watchlist, briefs, alertRules, alerts, passwordResetTokens }
}

// This whole-store writer is intentionally not used by production API routes.
export async function writeDatabase(database) {
  if (usingPostgres()) throw new Error('Whole-database writes are disabled when PostgreSQL is active.')
  await writeFile(databaseUrl, `${JSON.stringify(database, null, 2)}\n`, 'utf8')
}

export async function findUserByEmail(email) {
  if (usingPostgres()) return prisma.user.findUnique({ where: { email } })
  return (await readLocalDatabase()).users.find((user) => user.email === email) ?? null
}

export async function findUserById(id) {
  if (usingPostgres()) return prisma.user.findUnique({ where: { id } })
  return (await readLocalDatabase()).users.find((user) => user.id === id) ?? null
}

export async function createUser(user) {
  if (usingPostgres()) return prisma.user.create({ data: user })
  const database = await readLocalDatabase(); database.users.push(user); await writeDatabase(database); return user
}

export async function updateUserPassword(id, passwordHash) {
  if (usingPostgres()) return prisma.user.update({ where: { id }, data: { passwordHash } })
  const database = await readLocalDatabase(); const user = database.users.find((item) => item.id === id)
  if (!user) return null
  user.passwordHash = passwordHash; await writeDatabase(database); return user
}

export async function listSignals() {
  if (usingPostgres()) return prisma.signal.findMany({ orderBy: { updatedAt: 'desc' } })
  return (await readLocalDatabase()).signals
}

export async function findSignal(id) {
  if (usingPostgres()) return prisma.signal.findUnique({ where: { id } })
  return (await readLocalDatabase()).signals.find((item) => item.id === id) ?? null
}

export async function listPrivateRecords(collection, ownerId) {
  if (usingPostgres()) return prisma[modelFor[collection]].findMany({ where: { ownerId }, orderBy: { createdAt: 'desc' } })
  return (await readLocalDatabase())[collection].filter((item) => item.ownerId === ownerId)
}

export async function createPrivateRecord(collection, record) {
  if (usingPostgres()) return prisma[modelFor[collection]].create({ data: record })
  const database = await readLocalDatabase(); database[collection] = [record, ...database[collection]]; await writeDatabase(database); return record
}

export async function updatePrivateRecord(collection, id, ownerId, changes) {
  if (usingPostgres()) {
    const result = await prisma[modelFor[collection]].updateMany({ where: { id, ownerId }, data: changes })
    return result.count ? prisma[modelFor[collection]].findUnique({ where: { id } }) : null
  }
  const database = await readLocalDatabase(); const record = database[collection].find((item) => item.id === id && item.ownerId === ownerId)
  if (!record) return null
  Object.assign(record, changes); await writeDatabase(database); return record
}

export async function deletePrivateRecord(collection, id, ownerId) {
  if (usingPostgres()) return (await prisma[modelFor[collection]].deleteMany({ where: { id, ownerId } })).count > 0
  const database = await readLocalDatabase(); const before = database[collection].length
  database[collection] = database[collection].filter((item) => item.id !== id || item.ownerId !== ownerId)
  if (database[collection].length === before) return false
  await writeDatabase(database); return true
}

export async function createResetToken(record) {
  if (usingPostgres()) return prisma.passwordResetToken.create({ data: record })
  const database = await readLocalDatabase(); database.passwordResetTokens ??= []; database.passwordResetTokens.push(record); await writeDatabase(database); return record
}

export async function invalidateUserResetTokens(userId) {
  if (usingPostgres()) return prisma.passwordResetToken.updateMany({ where: { userId, usedAt: null }, data: { usedAt: new Date() } })
  const database = await readLocalDatabase(); for (const token of database.passwordResetTokens ?? []) if (token.userId === userId && !token.usedAt) token.usedAt = new Date().toISOString(); await writeDatabase(database)
}

export async function findActiveResetToken(tokenHash) {
  if (usingPostgres()) return prisma.passwordResetToken.findFirst({ where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } } })
  return (await readLocalDatabase()).passwordResetTokens?.find((item) => item.tokenHash === tokenHash && !item.usedAt && new Date(item.expiresAt) > new Date()) ?? null
}

export async function markResetTokenUsed(id) {
  if (usingPostgres()) return prisma.passwordResetToken.update({ where: { id }, data: { usedAt: new Date() } })
  const database = await readLocalDatabase(); const token = database.passwordResetTokens?.find((item) => item.id === id); if (token) { token.usedAt = new Date().toISOString(); await writeDatabase(database) }; return token
}

export async function listEnabledAlertRules(ownerId) {
  const where = { enabled: true, ...(ownerId ? { ownerId } : {}) }
  if (usingPostgres()) return prisma.alertRule.findMany({ where })
  return (await readLocalDatabase()).alertRules.filter((rule) => rule.enabled && (!ownerId || rule.ownerId === ownerId))
}

export async function createAlertIfNew(alert) {
  if (usingPostgres()) {
    try {
      return await prisma.alertEvent.create({ data: alert })
    } catch (error) {
      // PostgreSQL's unique index is the final protection if multiple job workers overlap.
      if (error.code === 'P2002') return null
      throw error
    }
  }
  const database = await readLocalDatabase()
  if (database.alerts.some((item) => item.ownerId === alert.ownerId && item.ruleId === alert.ruleId && item.externalId === alert.externalId)) return null
  database.alerts.unshift(alert); await writeDatabase(database); return alert
}

export async function updateRuleLastChecked(id, ownerId) {
  if (usingPostgres()) return prisma.alertRule.updateMany({ where: { id, ownerId }, data: { lastCheckedAt: new Date() } })
  const database = await readLocalDatabase(); const rule = database.alertRules.find((item) => item.id === id && item.ownerId === ownerId)
  if (rule) { rule.lastCheckedAt = new Date().toISOString(); await writeDatabase(database) }
  return rule
}

export async function updateAlertDeliveries(id, deliveries) {
  if (usingPostgres()) return prisma.alertEvent.update({ where: { id }, data: { deliveries } })
  const database = await readLocalDatabase(); const alert = database.alerts.find((item) => item.id === id)
  if (alert) { alert.deliveries = deliveries; await writeDatabase(database) }
  return alert
}

export async function listImportedRecords(ownerId) {
  if (usingPostgres()) return prisma.importedRecord.findMany({ where: { ownerId }, orderBy: { createdAt: 'desc' } })
  const database = await readLocalDatabase(); return (database.importedRecords ?? []).filter((record) => record.ownerId === ownerId)
}

export async function createImportedRecord(record) {
  if (usingPostgres()) return prisma.importedRecord.upsert({
    where: { ownerId_sourceName_externalId: { ownerId: record.ownerId, sourceName: record.sourceName, externalId: record.externalId } },
    update: { ...record, updatedAt: new Date() }, create: record,
  })
  const database = await readLocalDatabase(); database.importedRecords ??= []
  const existing = database.importedRecords.find((item) => item.ownerId === record.ownerId && item.sourceName === record.sourceName && item.externalId === record.externalId)
  if (existing) Object.assign(existing, record, { updatedAt: new Date().toISOString() }); else database.importedRecords.unshift(record)
  await writeDatabase(database); return existing ?? record
}

export async function deleteImportedRecord(id, ownerId) {
  if (usingPostgres()) return (await prisma.importedRecord.deleteMany({ where: { id, ownerId } })).count > 0
  const database = await readLocalDatabase(); const before = (database.importedRecords ?? []).length
  database.importedRecords = (database.importedRecords ?? []).filter((record) => record.id !== id || record.ownerId !== ownerId)
  if (database.importedRecords.length === before) return false
  await writeDatabase(database); return true
}
