import 'dotenv/config'
import { prisma, readLocalDatabase } from '../src/database.js'

const database = await readLocalDatabase()
const owned = (collection) => (database[collection] ?? []).filter((record) => record.ownerId)

await prisma.$transaction(async (transaction) => {
  for (const user of database.users ?? []) {
    await transaction.user.upsert({
      where: { id: user.id },
      update: { name: user.name, email: user.email, passwordHash: user.passwordHash },
      create: { ...user, createdAt: new Date(user.createdAt) },
    })
  }
  for (const signal of database.signals ?? []) await transaction.signal.upsert({ where: { id: signal.id }, update: signal, create: signal })
  for (const item of owned('watchlist')) await transaction.watchlistItem.upsert({ where: { ownerId_kind_recordId: { ownerId: item.ownerId, kind: item.kind, recordId: item.recordId } }, update: item, create: { ...item, createdAt: new Date(item.createdAt) } })
  for (const item of owned('briefs')) await transaction.brief.upsert({ where: { id: item.id }, update: item, create: { ...item, createdAt: new Date(item.createdAt), updatedAt: new Date(item.updatedAt ?? item.createdAt) } })
  for (const item of owned('alertRules')) await transaction.alertRule.upsert({ where: { id: item.id }, update: item, create: { ...item, createdAt: new Date(item.createdAt), updatedAt: new Date(item.updatedAt ?? item.createdAt), lastCheckedAt: item.lastCheckedAt ? new Date(item.lastCheckedAt) : null } })
  for (const item of owned('alerts')) await transaction.alertEvent.upsert({ where: { id: item.id }, update: item, create: { ...item, createdAt: new Date(item.createdAt), updatedAt: new Date(item.updatedAt ?? item.createdAt) } })
})
await prisma.$disconnect()
console.log('Local JSON data imported into PostgreSQL. Legacy unowned demo records were excluded.')
