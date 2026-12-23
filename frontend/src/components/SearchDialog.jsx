import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { intelligenceRepository } from '../services/intelligenceRepository'
import { apiClient } from '../services/apiClient'
import { useWorkspace } from '../context/workspaceStore'
import './SearchDialog.css'

const typeIcons = { Signal: '✦', Research: '⌁', Patent: '◉', Organization: '◇', Regulation: '▣', Alert: '⚑' }
const iconFor = (type) => typeIcons[type === 'company' ? 'Organization' : type === 'regulation' ? 'Regulation' : type === 'patent' ? 'Patent' : 'Research']

export function SearchDialog({ onClose }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [liveSearch, setLiveSearch] = useState(null)
  const [liveError, setLiveError] = useState('')
  const [importingId, setImportingId] = useState('')
  const [importMessage, setImportMessage] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const { refreshImports } = useWorkspace()
  const results = useMemo(() => intelligenceRepository.search(query), [query])

  useEffect(() => { inputRef.current?.focus() }, [])
  useEffect(() => {
    if (query.trim().length < 2) return undefined
    const timer = window.setTimeout(() => apiClient.liveSearch(query).then(setLiveSearch).catch((error) => setLiveError(error.message)), 450)
    return () => window.clearTimeout(timer)
  }, [query])

  const importLiveRecord = async (record) => {
    const importId = `${record.source}-${record.recordId || record.id}`
    setImportingId(importId); setImportMessage('')
    try {
      await apiClient.importRecord({
        recordType: record.type, title: record.title || record.name, sourceName: record.source,
        sourceType: record.sourceType, sourceUrl: record.sourceUrl || record.url,
        externalId: record.recordId || record.id, publicationDate: record.date || record.postedDate || null,
        licenseInfo: record.license || null, reuseNote: record.reuse || 'Follow the original source terms.',
        metadata: { authors: record.authors || [], institutions: record.institutions || [], venue: record.venue || null, doi: record.doi || null, openAccess: record.openAccess ?? null, lei: record.lei || null, agency: record.agency || null, status: record.status || null },
      })
      await refreshImports()
      setImportMessage('Imported to your private workspace with source details.')
    } catch (error) { setImportMessage(error.message) } finally { setImportingId('') }
  }

  const openResult = (result) => { navigate(result.route); onClose() }
  const activeLiveSearch = liveSearch?.query === query ? liveSearch : null
  const liveRecords = activeLiveSearch?.results?.flatMap((source) => source.records.map((record) => ({ ...record, source: source.source, type: source.type, sourceType: record.sourceType || source.sourceType }))) ?? []
  const sourceStatus = activeLiveSearch?.results?.filter((source) => source.status !== 'live') ?? []

  return <div className="search-scrim" role="presentation" onMouseDown={onClose}><section className="search-dialog" role="dialog" aria-modal="true" aria-label="Search intelligence" onMouseDown={(event) => event.stopPropagation()}><div className="search-input-row"><span>⌕</span><input ref={inputRef} value={query} onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); setLiveSearch(null); setLiveError(''); setImportMessage('') }} placeholder="Search signals, companies, research, patents..." aria-label="Search intelligence"/><kbd>ESC</kbd></div><div className="search-results"><p className="search-label">{query ? `${results.length} workspace records` : 'Suggested intelligence'}</p>{results.map((result, index) => <button key={`${result.type}-${result.id}`} onClick={() => openResult(result)} className={`search-result ${index === activeIndex ? 'keyboard-active' : ''}`}><span className={`result-icon ${result.type.toLowerCase()}`}>{typeIcons[result.type]}</span><span><strong>{result.title}</strong><small>{result.description}</small></span><em>{result.type}</em><i>↗</i></button>)}{query.trim().length >= 2 && <section className="live-source-results"><p className="search-label">Live public-source results</p>{!activeLiveSearch && !liveError && <p className="live-loading">Searching connected sources…</p>}{liveError && <p className="live-error">{liveError}</p>}{importMessage && <p className="source-note">{importMessage}</p>}{liveRecords.map((record) => { const importId = `${record.source}-${record.recordId || record.id}`; return <div className="live-result" key={importId}><span className={`result-icon ${record.type}`}>{iconFor(record.type)}</span><a href={record.url} target="_blank" rel="noreferrer"><strong>{record.title || record.name}</strong><small>{record.source} · {record.venue || record.agency || record.jurisdiction || record.country || record.lei || 'Verified source record'}</small></a><em>{record.type}</em><button type="button" onClick={() => importLiveRecord(record)} disabled={importingId === importId}>{importingId === importId ? 'Saving…' : 'Import'}</button></div> })}{sourceStatus.map((source) => <p className="source-note" key={source.source}>{source.source}: {source.message || 'Source unavailable'}</p>)}</section>}</div><footer><span>Open source links before import</span><span>Only permitted metadata is saved</span></footer></section></div>
}
