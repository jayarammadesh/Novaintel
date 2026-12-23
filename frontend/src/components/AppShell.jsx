import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useWorkspace } from '../context/workspaceStore'
import { useAuth } from '../context/authStore'
import { SearchDialog } from './SearchDialog'
import { WatchlistPanel } from './WatchlistPanel'
import { BriefDialog } from './BriefDialog'
import './AppShell.css'

const navigation = [['canvas', '◈', 'Intelligence Canvas'], ['research', '⌁', 'Research Observatory'], ['patents', '◉', 'Patent Radar'], ['competitors', '◇', 'Competitor Observatory'], ['regulations', '▣', 'Regulatory Radar'], ['fusion', '✦', 'Signal Fusion'], ['graph', '⌘', 'Technology Graph'], ['timeline', '◷', 'Intelligence Timeline'], ['agents', '◌', 'AI Agent Control Room'], ['alerts', '⚑', 'Strategic Alerts'], ['imports', '⇩', 'Imported Intelligence']]

export function AppShell({ children }) {
  const location = useLocation()
  const { watchlist, unreadAlertCount } = useWorkspace()
  const { user, signOut } = useAuth()
  const [searchOpen, setSearchOpen] = useState(false)
  const [watchlistOpen, setWatchlistOpen] = useState(false)
  const [briefDialogOpen, setBriefDialogOpen] = useState(false)
  const active = navigation.find(([path]) => location.pathname.includes(path))?.[2] ?? 'Intelligence Canvas'

  useEffect(() => {
    const openSearch = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearchOpen(true) }
    }
    window.addEventListener('keydown', openSearch)
    return () => window.removeEventListener('keydown', openSearch)
  }, [])

  return <div className="app-shell"><aside className="sidebar"><NavLink to="/canvas" className="brand" aria-label="NovaIntel home"><span className="brand-mark">N</span><span>NOVA<span>INTEL</span></span></NavLink><div className="workspace"><span className="workspace-dot" /> ORBITAL ENERGY <button aria-label="Switch workspace">⌄</button></div><nav aria-label="Primary navigation">{navigation.map(([path, icon, label]) => <NavLink key={path} to={`/${path}`} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><span className="nav-icon">{icon}</span>{label}{path === 'alerts' && unreadAlertCount > 0 && <span className="alert-count">{unreadAlertCount}</span>}</NavLink>)}</nav><NavLink className="briefs-nav-link" to="/briefs">▤ <span>Decision Briefs</span></NavLink><div className="sidebar-footer"><div className="user-avatar">{user?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() ?? 'U'}</div><div><strong>{user?.name ?? 'Account'}</strong><small>Secure workspace</small></div><button onClick={signOut} aria-label="Sign out" title="Sign out">↪</button></div></aside><main className="main-panel"><header className="topbar"><div className="crumb"><span>Workspace</span><b>/</b>{active}</div><div className="top-actions"><button className="search-button" onClick={() => setSearchOpen(true)} aria-label="Search intelligence">⌕ <span>Search intelligence...</span><kbd>⌘ K</kbd></button><button className="watchlist-button" onClick={() => setWatchlistOpen(true)} aria-label="Open watchlist">☆ <span>Watchlist</span>{watchlist.length > 0 && <b>{watchlist.length}</b>}</button><NavLink className="icon-button alerts-button" to="/alerts" aria-label="Open alerts">◌{unreadAlertCount > 0 && <i>{unreadAlertCount}</i>}</NavLink><button className="brief-button" onClick={() => setBriefDialogOpen(true)}>Create brief <span>+</span></button></div></header>{children}</main>{searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}{watchlistOpen && <WatchlistPanel onClose={() => setWatchlistOpen(false)} />}{briefDialogOpen && <BriefDialog onClose={() => setBriefDialogOpen(false)} />}</div>
}
