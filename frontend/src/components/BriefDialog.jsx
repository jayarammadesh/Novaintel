import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWorkspace } from '../context/workspaceStore'
import './BriefDialog.css'

export function BriefDialog({ onClose }) {
  const navigate = useNavigate()
  const { watchlist, createBrief } = useWorkspace()
  const [title, setTitle] = useState('Battery technology decision brief')
  const [decision, setDecision] = useState('Assess where to place the next strategic investment.')
  const [priority, setPriority] = useState('High')
  const [selectedIds, setSelectedIds] = useState(() => watchlist.map((record) => `${record.kind}-${record.id}`))
  const toggleRecord = (record) => {
    const id = `${record.kind}-${record.id}`
    setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])
  }
  const submit = async (event) => {
    event.preventDefault()
    await createBrief({ title: title.trim() || 'Untitled decision brief', decision: decision.trim(), priority, records: watchlist.filter((record) => selectedIds.includes(`${record.kind}-${record.id}`)) })
    onClose()
    navigate('/briefs')
  }
  return <div className="brief-scrim" role="presentation" onMouseDown={onClose}><form className="brief-dialog" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}><header><div><p className="eyebrow">Decision workflow</p><h2>Create a brief</h2></div><button type="button" onClick={onClose} aria-label="Close brief dialog">×</button></header><label>Brief title<input value={title} onChange={(event) => setTitle(event.target.value)} /></label><label>Decision to make<textarea value={decision} onChange={(event) => setDecision(event.target.value)} rows="3" /></label><fieldset><legend>Priority</legend>{['High', 'Medium', 'Low'].map((item) => <button type="button" key={item} onClick={() => setPriority(item)} className={priority === item ? 'active-priority' : ''}>{item}</button>)}</fieldset><section className="brief-records"><div><span>Include saved intelligence</span><b>{selectedIds.length} selected</b></div>{watchlist.length ? watchlist.map((record) => <label key={`${record.kind}-${record.id}`} className="brief-record"><input type="checkbox" checked={selectedIds.includes(`${record.kind}-${record.id}`)} onChange={() => toggleRecord(record)} /><span>{record.title}</span><small>{record.badge}</small></label>) : <p>Save intelligence to your watchlist first, then include it in a decision brief.</p>}</section><footer><button type="button" className="ghost-button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit">Create brief <span>→</span></button></footer></form></div>
}
