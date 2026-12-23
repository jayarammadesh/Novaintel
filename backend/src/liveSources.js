/* global process */

const maxResults = 8
const retrievedAt = () => new Date().toISOString()

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(9000) })
  if (!response.ok) throw new Error(`Source returned HTTP ${response.status}`)
  return response.json()
}

export async function searchResearch(query) {
  const url = new URL('https://api.openalex.org/works')
  url.searchParams.set('search', query)
  url.searchParams.set('per-page', String(maxResults))
  const payload = await fetchJson(url)
  return {
    source: 'OpenAlex',
    sourceType: 'Open scholarly metadata API',
    sourceUrl: 'https://docs.openalex.org/',
    usage: 'Metadata is linked to its original source. Full-text content is not copied or redistributed.',
    type: 'research',
    status: 'live',
    retrievedAt: retrievedAt(),
    total: payload.meta?.count ?? 0,
    records: (payload.results ?? []).map((work) => ({
      id: work.id?.split('/').pop(),
      recordId: work.id?.split('/').pop(),
      title: work.title || 'Untitled research work',
      date: work.publication_date || null,
      venue: work.primary_location?.source?.display_name || 'Unknown source',
      citations: work.cited_by_count ?? 0,
      authors: (work.authorships ?? []).slice(0, 3).map((author) => author.author?.display_name).filter(Boolean),
      institutions: [...new Set((work.authorships ?? []).flatMap((authorship) => (authorship.institutions ?? []).map((institution) => institution.display_name)).filter(Boolean))].slice(0, 3),
      doi: work.doi || null,
      openAccess: Boolean(work.open_access?.is_oa),
      license: work.best_oa_location?.license || null,
      reuse: work.best_oa_location?.license ? `Reuse subject to ${work.best_oa_location.license}.` : 'Access does not automatically grant reuse rights; follow the original source terms.',
      sourceName: 'OpenAlex',
      sourceType: 'Open scholarly metadata API',
      sourceUrl: work.id || work.doi || null,
      retrievedAt: retrievedAt(),
      url: work.doi || work.id,
    })),
  }
}

export async function searchCompanies(query) {
  const url = new URL('https://api.gleif.org/api/v1/lei-records')
  url.searchParams.set('filter[entity.legalName]', query)
  url.searchParams.set('page[size]', String(maxResults))
  const payload = await fetchJson(url)
  return {
    source: 'GLEIF',
    sourceType: 'Official global legal-entity reference data',
    sourceUrl: 'https://www.gleif.org/',
    usage: 'Official legal-entity reference metadata; follow GLEIF data terms for reuse.',
    type: 'company',
    status: 'live',
    retrievedAt: retrievedAt(),
    total: payload.meta?.pagination?.total ?? payload.data?.length ?? 0,
    records: (payload.data ?? []).map((record) => {
      const entity = record.attributes?.entity ?? {}
      return {
        id: record.id,
        recordId: record.id,
        name: entity.legalName?.name || 'Unnamed legal entity',
        lei: record.id,
        status: entity.status || 'Unknown',
        jurisdiction: entity.jurisdiction || null,
        country: entity.legalAddress?.country || null,
        sourceName: 'GLEIF',
        sourceType: 'Official global legal-entity reference data',
        sourceUrl: `https://search.gleif.org/#/search/lei/${record.id}`,
        reuse: 'Access does not automatically grant reuse rights; follow GLEIF data terms.',
        retrievedAt: retrievedAt(),
        url: `https://search.gleif.org/#/search/lei/${record.id}`,
      }
    }),
  }
}

export async function searchRegulations(query) {
  if (!process.env.REGULATIONS_GOV_API_KEY) {
    return { source: 'Regulations.gov', sourceType: 'Official U.S. regulatory database', sourceUrl: 'https://www.regulations.gov/', type: 'regulation', status: 'needs-api-key', message: 'Add REGULATIONS_GOV_API_KEY to backend/.env to enable this source.', records: [] }
  }
  const url = new URL('https://api.regulations.gov/v4/documents')
  url.searchParams.set('filter[searchTerm]', query)
  url.searchParams.set('page[size]', String(maxResults))
  url.searchParams.set('sort', '-postedDate')
  const payload = await fetchJson(url, { headers: { 'X-Api-Key': process.env.REGULATIONS_GOV_API_KEY } })
  return {
    source: 'Regulations.gov',
    sourceType: 'Official U.S. regulatory database',
    sourceUrl: 'https://www.regulations.gov/',
    usage: 'Official government record metadata; always follow the authoritative source link.',
    type: 'regulation',
    status: 'live',
    retrievedAt: retrievedAt(),
    total: payload.meta?.totalElements ?? payload.data?.length ?? 0,
    records: (payload.data ?? []).map((document) => ({
      id: document.id,
      recordId: document.id,
      title: document.attributes?.title || 'Untitled regulatory document',
      agency: document.attributes?.agencyId || 'US agency',
      documentType: document.attributes?.documentType || 'Document',
      postedDate: document.attributes?.postedDate || null,
      sourceName: 'Regulations.gov',
      sourceType: 'Official U.S. regulatory database',
      sourceUrl: `https://www.regulations.gov/document/${document.id}`,
      reuse: 'Access does not automatically grant reuse rights; follow the authoritative source terms.',
      retrievedAt: retrievedAt(),
      url: `https://www.regulations.gov/document/${document.id}`,
    })),
  }
}

export async function searchPatents(query) {
  // USPTO moved ODP access behind an API key. Keep the key on the server only.
  if (!process.env.USPTO_API_KEY) {
    return { source: 'USPTO Open Data Portal', sourceType: 'Official patent information service', sourceUrl: 'https://data.uspto.gov/', type: 'patent', status: 'needs-api-key', message: 'Add USPTO_API_KEY to backend/.env to enable live patent search.', records: [] }
  }
  return { source: 'USPTO Open Data Portal', sourceType: 'Official patent information service', sourceUrl: 'https://data.uspto.gov/', type: 'patent', status: 'configured', message: `Patent connector is configured for “${text(query)}”; select the official USPTO product endpoint before enabling production queries.`, records: [] }
}

const providers = { research: searchResearch, companies: searchCompanies, patents: searchPatents, regulations: searchRegulations }

export async function searchLiveSources(query, requestedTypes) {
  const selectedTypes = requestedTypes?.filter((type) => providers[type])?.length ? requestedTypes.filter((type) => providers[type]) : Object.keys(providers)
  const results = await Promise.all(selectedTypes.map(async (type) => {
    try { return await providers[type](query) } catch (error) {
      return { source: type, type, status: 'unavailable', message: error.message || 'The source did not respond.', records: [] }
    }
  }))
  return { query, searchedAt: new Date().toISOString(), results }
}
