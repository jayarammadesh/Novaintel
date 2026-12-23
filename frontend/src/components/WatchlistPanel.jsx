import { Link } from 'react-router-dom'
import { useWorkspace } from '../context/workspaceStore'
import './WatchlistPanel.css'

export function WatchlistPanel({ onClose }) {
  const { watchlist, toggleWatchlist } = useWorkspace()
  return <div className="watchlist-scrim" role="presentation" onMouseDown={onClose}><aside className="watchlist-panel" aria-label="Saved watchlist" onMouseDown={(event) => event.stopPropagation()}><header><div><p className="eyebrow">Persistent workspace</p><h2>Watchlist</h2></div><button onClick={onClose} aria-label="Close watchlist">×</button></header>{watchlist.length ? <div className="watchlist-items">{watchlist.map((item) => <div key={`${item.kind}-${item.id}`}><Link to={item.route} onClick={onClose}><span>{item.kind === 'signal' ? '✦' : item.kind === 'company' ? '◇' : item.kind === 'patent' ? '◉' : item.kind === 'research' ? '⌁' : '▣'}</span><section><strong>{item.title}</strong><small>{item.badge}</small></section><i>→</i></Link><button onClick={() => toggleWatchlist(item)} aria-label={`Remove ${item.title} from watchlist`}>×</button></div>)}</div> : <div className="empty-watchlist"><span>☆</span><strong>Your watchlist is ready.</strong><p>Save a signal, company, patent, research record, or regulation from its detail view.</p></div>}<footer>{watchlist.length} saved {watchlist.length === 1 ? 'record' : 'records'}</footer></aside></div>
}
