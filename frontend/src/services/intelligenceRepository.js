import { intelligenceSignals, organizations, patentFamilies, regulatoryUpdates, researchPapers, searchableRecords } from '../data/intelligenceData'

// This is the Phase 2 data boundary. UI components call this repository rather
// than knowing where records originate, so a live REST/GraphQL API can replace
// the demo collections without rewriting views.
const collections = {
  signal: intelligenceSignals,
  company: organizations,
  patent: patentFamilies,
  research: researchPapers,
  regulation: regulatoryUpdates,
}

export const intelligenceRepository = {
  list(kind) { return collections[kind] ?? [] },
  get(kind, id) { return (collections[kind] ?? []).find((record) => record.id === id) ?? null },
  search(query) {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
    if (!terms.length) return searchableRecords.slice(0, 7)
    return searchableRecords
      .map((record) => {
        const title = record.title.toLowerCase()
        const body = `${record.category} ${record.description}`.toLowerCase()
        const score = terms.reduce((total, term) => total + (title.startsWith(term) ? 6 : 0) + (title.includes(term) ? 4 : 0) + (body.includes(term) ? 1 : 0), 0)
        return { record, score }
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || a.record.title.localeCompare(b.record.title))
      .map(({ record }) => record)
  },
}
