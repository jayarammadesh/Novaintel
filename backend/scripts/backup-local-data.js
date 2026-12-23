import { copyFile, mkdir } from 'node:fs/promises'

const source = new URL('../data/database.json', import.meta.url)
const directory = new URL('../backups/', import.meta.url)
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const target = new URL(`database-${stamp}.json`, directory)

await mkdir(directory, { recursive: true })
await copyFile(source, target)
console.log(`Local data backup created: ${target.pathname}`)
