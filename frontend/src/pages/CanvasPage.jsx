import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { signalFilters } from '../data/intelligenceData'
import { useWorkspace } from '../context/workspaceStore'
import './CanvasFilters.css'

export function CanvasPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [selectedId, setSelectedId] = useState('solid')
  const [filter, setFilter] = useState('All signals')
  const [query, setQuery] = useState('')
  const [minimumConfidence, setMinimumConfidence] = useState(0)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const drag = useRef(null)
  const { imports } = useWorkspace()
  const typeMap = { research: 'Research', patent: 'Patent', company: 'Competitor', regulation: 'Regulation' }
  const positions = [[39, 41], [67, 24], [70, 66], [19, 22], [17, 69], [48, 80]]
  const intelligenceSignals = imports.map((record, index) => ({
    id: record.id,
    label: record.title,
    type: typeMap[record.recordType] || 'Market',
    confidence: 70,
    position: { x: positions[index % positions.length][0], y: positions[index % positions.length][1] },
    summary: `Imported from ${record.sourceName}. ${record.reuseNote || 'Source details are retained with this private record.'}`,
    evidence: [{ detail: `Official record: ${record.externalId || 'source record'}` }, { detail: `Imported ${record.retrievedAt ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(record.retrievedAt)) : 'recently'}` }, { detail: record.licenseInfo || 'License information retained with the import' }],
    action: 'Open imported record',
  }))
  const requestedSignal = searchParams.get('signal')
  const selectedSignalId = intelligenceSignals.some((signal) => signal.id === requestedSignal) ? requestedSignal : (intelligenceSignals.some((signal) => signal.id === selectedId) ? selectedId : intelligenceSignals[0]?.id)
  const selected = intelligenceSignals.find((signal) => signal.id === selectedSignalId)
  const visibleSignals = intelligenceSignals.filter((signal) => (filter === 'All signals' || signal.type === filter) && signal.confidence >= minimumConfidence && `${signal.label} ${signal.summary} ${signal.type}`.toLowerCase().includes(query.toLowerCase()))

  const selectSignal = (signalId) => { setSelectedId(signalId); if (requestedSignal) setSearchParams({}) }

  const startDrag = (event) => {
    drag.current = { x: event.clientX, y: event.clientY, offset }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const moveDrag = (event) => {
    if (!drag.current) return
    setOffset({ x: drag.current.offset.x + event.clientX - drag.current.x, y: drag.current.offset.y + event.clientY - drag.current.y })
  }

  if (!imports.length) return <section className="workspace-content canvas-content"><div className="page-intro"><div><p className="eyebrow"><span className="live-dot" />Decision canvas</p><h1>Intelligence Canvas</h1><p className="description">Your private canvas will connect research, patents, companies, and regulations after you import them.</p></div></div><div className="imports-empty"><span>◈</span><h2>Your canvas is ready</h2><p>Import supported public-source records to create private nodes and evidence connections here.</p></div></section>

  return <section className="workspace-content canvas-content">
    <div className="page-intro"><div><p className="eyebrow"><span className="live-dot" />Decision canvas</p><h1>Intelligence Canvas</h1><p className="description">Explore the connected research, patent, market, and policy signals behind your next decision.</p></div><div className="intro-actions"><button className="ghost-button" onClick={() => setOffset({ x: 0, y: 0 })}>⌘ Reset view</button><button className="primary-button">Create decision brief <span>↗</span></button></div></div>
    <div className="canvas-toolbar"><div className="filter-list">{signalFilters.map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'selected-filter' : ''}>{item}</button>)}</div><p><span className="canvas-pulse" /> Your private imported intelligence <b>·</b> Click a node for evidence</p></div>
    <div className="canvas-filter-controls"><label>⌕ <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter signals on this canvas" /></label><div className="confidence-control"><span>Confidence</span>{[0, 70, 80].map((value) => <button key={value} onClick={() => setMinimumConfidence(value)} className={minimumConfidence === value ? 'active-confidence' : ''}>{value ? `${value}+` : 'All'}</button>)}</div></div>
    <div className="interactive-canvas"><div className="canvas-viewport" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={() => { drag.current = null }} onPointerLeave={() => { drag.current = null }}><div className="canvas-map" style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}><svg className="connection-lines" viewBox="0 0 760 500" aria-hidden="true"><path d="M320 205 L509 120 L532 330 L365 400 L144 345 L144 110 L320 205"/><path d="M320 205 L532 330 M144 110 L365 400 M509 120 L365 400"/><circle cx="320" cy="205" r="53"/></svg>{visibleSignals.map((signal) => <button key={signal.id} onPointerDown={(event) => event.stopPropagation()} onClick={() => selectSignal(signal.id)} className={`signal-node ${signal.id === selectedSignalId ? 'selected-node' : ''} ${signal.type.toLowerCase()}`} style={{ left: `${signal.position.x}%`, top: `${signal.position.y}%` }}><span className="node-orbit"/><span className="node-score">{signal.confidence}</span><strong>{signal.label.split('\n').map((line) => <span key={line}>{line}</span>)}</strong><small>{signal.type}</small></button>)}</div><div className="canvas-compass"><span>N</span><i>⌖</i></div><div className="canvas-zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div></div><aside className="signal-detail"><div className="detail-heading"><div><p className="eyebrow">Selected imported record</p><span className={`type-pill ${selected.type.toLowerCase()}`}>{selected.type}</span></div><button aria-label="More signal options">•••</button></div><h2>{selected.label.replace('\n', ' ')}</h2><div className="detail-score"><span>Evidence confidence</span><strong>{selected.confidence}<small>/100</small></strong></div><p className="detail-summary">{selected.summary}</p><div className="evidence-heading"><span>Source details</span><b>{selected.evidence.length} items</b></div><ul className="evidence-list">{selected.evidence.map((item) => <li key={item.detail}><i>✓</i>{item.detail}</li>)}</ul><button className="signal-action" onClick={() => navigate(`/imports/${selected.id}`)}>{selected.action} <span>→</span></button></aside></div>
    <div className="canvas-footer"><div><span className="eyebrow">Signal fusion</span><strong>{visibleSignals.length} imported records in view</strong></div><p>Connections are based on the private records you imported. <button onClick={() => selectSignal(intelligenceSignals[0]?.id)}>See first imported record →</button></p></div>
  </section>
}
