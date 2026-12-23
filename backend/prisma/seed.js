import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const signals = [
  { id: 'solid', title: 'Solid-state electrolytes', type: 'Research', confidence: 92, summary: 'Research momentum and manufacturing activity converge around lower-temperature sulfide electrolyte systems.' },
  { id: 'dry', title: 'Dry electrode processing', type: 'Patent', confidence: 81, summary: 'Claim concentration is increasing around solvent-free coating and calendering processes.' },
]

for (const signal of signals) {
  await prisma.signal.upsert({ where: { id: signal.id }, update: signal, create: signal })
}

await prisma.$disconnect()
