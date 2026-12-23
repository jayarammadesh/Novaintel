import { Link, Navigate, useParams } from 'react-router-dom'
import { intelligenceSignals, organizations, patentFamilies, regulatoryUpdates, researchPapers } from '../data/intelligenceData'
import { useWorkspace } from '../context/workspaceStore'
import './EntityProfilePage.css'

const allRecords = [...intelligenceSignals, ...organizations, ...patentFamilies, ...researchPapers, ...regulatoryUpdates]
const date = (value) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${value}T00:00:00`))

function routeFor(record) {
  if (intelligenceSignals.includes(record)) return `/signals/${record.id}`
  if (organizations.includes(record)) return `/companies/${record.id}`
  if (patentFamilies.includes(record)) return `/patents/${record.id}`
  if (researchPapers.includes(record)) return `/research/${record.id}`
  return `/regulations/${record.id}`
}

function relatedTo(record, kind) {
  if (kind === 'signal') return record.linkedEntities.map((id) => allRecords.find((candidate) => candidate.id === id)).filter(Boolean)
  if (kind === 'company') return [...patentFamilies.filter((patent) => patent.assigneeId === record.id), ...intelligenceSignals.filter((signal) => signal.linkedEntities.includes(record.id))]
  if (kind === 'patent') return [organizations.find((company) => company.id === record.assigneeId), ...intelligenceSignals.filter((signal) => signal.linkedEntities.includes(record.id))].filter(Boolean)
  if (kind === 'research') return intelligenceSignals.filter((signal) => signal.linkedEntities.includes(record.id) || signal.label.toLowerCase().includes(record.topic.split(' ')[0].toLowerCase()))
  return intelligenceSignals.filter((signal) => signal.linkedEntities.includes(record.id) || signal.summary.toLowerCase().includes(record.topics[0].toLowerCase()))
}

function resolveProfile(kind, id) {
  if (kind === 'signal') {
    const record = intelligenceSignals.find((item) => item.id === id)
    return record && { record, label: 'Signal detail', title: record.label.replace('\n', ' '), badge: record.type, score: record.confidence, scoreLabel: 'Signal confidence', summary: record.summary, stats: [['Status', record.status], ['Evidence', `${record.evidence.length} sources`], ['Linked records', record.linkedEntities.length]], evidence: record.evidence.map((item) => `${item.kind} · ${item.detail}`) }
  }
  if (kind === 'company') {
    const record = organizations.find((item) => item.id === id)
    return record && { record, label: 'Company profile', title: record.name, badge: record.kind, score: record.activityScore, scoreLabel: 'Activity score', summary: `${record.name} is a ${record.kind.toLowerCase()} headquartered in ${record.headquarters}, with active work in ${record.focus.join(' and ')}.`, stats: [['Headquarters', record.headquarters], ['Employees', record.employees.toLocaleString()], ['Focus areas', record.focus.length]], evidence: record.focus.map((item) => `Strategic focus · ${item}`) }
  }
  if (kind === 'patent') {
    const record = patentFamilies.find((item) => item.id === id)
    return record && { record, label: 'Patent profile', title: record.title, badge: record.legalStatus, score: record.overlapRisk === 'high' ? 83 : 62, scoreLabel: 'Overlap risk', summary: `A ${record.legalStatus.toLowerCase()} ${record.jurisdiction} patent family focused on ${record.technology.toLowerCase()}.`, stats: [['Jurisdiction', record.jurisdiction], ['Filed', date(record.filingDate)], ['Technology', record.technology]], evidence: [`Legal status · ${record.legalStatus}`, `Claim-overlap risk · ${record.overlapRisk}`, `Assignee relationship · linked`] }
  }
  if (kind === 'research') {
    const record = researchPapers.find((item) => item.id === id)
    return record && { record, label: 'Research topic profile', title: record.title, badge: record.momentum, score: record.citations, scoreLabel: 'Early citations', summary: `A recent ${record.topic.toLowerCase()} study from ${record.institution} authored by ${record.authors.join(' and ')}.`, stats: [['Published', date(record.publishedOn)], ['Institution', record.institution], ['Topic', record.topic]], evidence: [`Authors · ${record.authors.join(', ')}`, `Research momentum · ${record.momentum}`, `Citations captured · ${record.citations}`] }
  }
  const record = regulatoryUpdates.find((item) => item.id === id)
  return record && { record, label: 'Regulatory update profile', title: record.title, badge: record.impact, score: record.impact === 'high' ? 86 : 64, scoreLabel: 'Impact assessment', summary: `A ${record.stage.toLowerCase()} development in ${record.jurisdiction} affecting ${record.topics.join(' and ')}.`, stats: [['Jurisdiction', record.jurisdiction], ['Stage', record.stage], ['Effective', date(record.effectiveDate)]], evidence: record.topics.map((item) => `Affected topic · ${item}`) }
}

function sourceInfoFor(kind) {
  if (kind === 'signal') return {
    source: 'NOVAINTEL', type: 'Derived intelligence object', record: 'Signal analysis', usage: 'Signals are analyses, not copies of external records. Publish only when linked evidence is verified.', url: null,
  }
  return {
    source: 'Source unavailable', type: 'Demo workspace record', record: 'Not verified for external reuse', usage: 'This demonstration record is not a verified external source. Use live source search before treating it as evidence.', url: null,
  }
}

export function EntityProfilePage({ kind }) {
  const { id } = useParams()
  const { isSaved, toggleWatchlist } = useWorkspace()
  const profile = resolveProfile(kind, id)
  if (!profile) return <Navigate to="/canvas" replace />
  const { record } = profile
  const related = relatedTo(record, kind)
  const sourceInfo = sourceInfoFor(kind)
  const saved = isSaved(kind, id)
  const saveRecord = { kind, id, title: profile.title, route: routeFor(record), badge: profile.badge }

  return <section className="workspace-content entity-profile"><Link className="back-link" to={kind === 'signal' ? '/canvas' : `/${kind === 'company' ? 'competitors' : kind === 'research' ? 'research' : `${kind}s`}`}>← Back to {kind === 'company' ? 'Competitor Observatory' : kind === 'signal' ? 'Intelligence Canvas' : `${kind[0].toUpperCase()}${kind.slice(1)} Observatory`}</Link><div className="profile-hero"><div><p className="eyebrow"><span className="live-dot" />{profile.label}</p><div className="profile-title-line"><span className={`profile-icon ${kind}`}>{kind === 'signal' ? '✦' : kind === 'company' ? '◇' : kind === 'patent' ? '◉' : kind === 'research' ? '⌁' : '▣'}</span><div><span className="profile-badge">{profile.badge}</span><h1>{profile.title}</h1></div></div><p className="description">{profile.summary}</p></div><div className="profile-actions"><button className={`ghost-button ${saved ? 'is-saved' : ''}`} onClick={() => toggleWatchlist(saveRecord)}>{saved ? '✓ Saved to watchlist' : '☆ Save to watchlist'}</button><button className="primary-button">Create brief <span>↗</span></button></div></div><div className="profile-grid"><section className="profile-main"><article className="profile-score"><div><span>{profile.scoreLabel}</span><strong>{profile.score}<small>{kind === 'research' ? '' : '/100'}</small></strong></div><div className="score-meter"><i style={{ width: `${Math.min(profile.score, 100)}%` }} /></div><p>Based on the connected evidence currently captured in this workspace.</p></article><article className="profile-card"><div className="profile-card-heading"><div><p className="eyebrow">Evidence summary</p><h2>What we know</h2></div><span>{profile.evidence.length} findings</span></div><ul className="profile-evidence">{profile.evidence.map((item) => <li key={item}><i>✓</i>{item}</li>)}</ul></article><article className="profile-card"><div className="profile-card-heading"><div><p className="eyebrow">Connected intelligence</p><h2>Related records</h2></div><span>{related.length} linked</span></div>{related.length ? <div className="related-list">{related.map((item) => <Link key={item.id} to={routeFor(item)}><span>{intelligenceSignals.includes(item) ? '✦' : organizations.includes(item) ? '◇' : patentFamilies.includes(item) ? '◉' : '⌁'}</span><div><strong>{item.title ?? item.name ?? item.label?.replace('\n', ' ')}</strong><small>{item.technology ?? item.topic ?? item.kind ?? item.type}</small></div><i>→</i></Link>)}</div> : <p className="empty-related">No linked records are available yet.</p>}</article></section><aside className="profile-side"><article className="profile-facts"><p className="eyebrow">Record facts</p>{profile.stats.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</article><article className="profile-card source-license"><p className="eyebrow">Source & license</p><h2>{sourceInfo.source}</h2><div><span>Source type</span><strong>{sourceInfo.type}</strong></div><div><span>Record</span><strong>{sourceInfo.record}</strong></div><p>{sourceInfo.usage}</p>{sourceInfo.url && <a href={sourceInfo.url} target="_blank" rel="noreferrer">Open official source ↗</a>}</article><article className="profile-recommendation"><p className="eyebrow">Recommended next step</p><h2>{kind === 'patent' ? 'Review claim overlap' : kind === 'regulation' ? 'Assign impact assessment' : 'Add to decision brief'}</h2><p>Bring this evidence into the next portfolio discussion with its connected intelligence.</p><button>Open workflow <span>→</span></button></article></aside></div></section>
}
