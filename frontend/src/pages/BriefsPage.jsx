import { Link } from 'react-router-dom'
import { useWorkspace } from '../context/workspaceStore'
import './BriefsPage.css'

const formatDate = (value) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))

export function BriefsPage() {
  const { briefs, deleteBrief } = useWorkspace()
  return <section className="workspace-content briefs-page"><div className="page-intro"><div><p className="eyebrow"><span className="live-dot" />Decision workspace</p><h1>Decision Briefs</h1><p className="description">Evidence-backed questions and decisions saved from your intelligence workspace.</p></div></div>{briefs.length ? <div className="brief-grid">{briefs.map((brief) => <article key={brief.id} className="brief-card"><div className="brief-card-top"><span className={`brief-priority ${brief.priority.toLowerCase()}`}>{brief.priority}</span><button onClick={() => deleteBrief(brief.id)} aria-label={`Delete ${brief.title}`}>×</button></div><h2>{brief.title}</h2><p>{brief.decision || 'No decision question captured yet.'}</p><div className="brief-record-summary"><span>Included intelligence</span><strong>{brief.records.length} {brief.records.length === 1 ? 'record' : 'records'}</strong></div>{brief.records.length ? <div className="brief-links">{brief.records.map((record) => <Link key={`${record.kind}-${record.id}`} to={record.route}>{record.title}<i>→</i></Link>)}</div> : <small className="no-brief-records">No records added</small>}<footer><span>Draft · {formatDate(brief.createdAt)}</span><button>Open brief →</button></footer></article>)}</div> : <div className="brief-empty"><span>▤</span><h2>Your first decision brief starts here.</h2><p>Save evidence to your watchlist, then use Create brief to turn it into an actionable strategic question.</p><Link to="/canvas">Explore Intelligence Canvas →</Link></div>}</section>
}
