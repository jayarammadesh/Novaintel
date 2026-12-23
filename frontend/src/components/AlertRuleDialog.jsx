import { useState } from 'react'
import { useWorkspace } from '../context/workspaceStore'
import './AlertRuleDialog.css'

export function AlertRuleDialog({ onClose }) {
  const { createAlertRule } = useWorkspace()
  const [name, setName] = useState('')
  const [monitor, setMonitor] = useState('Patent')
  const [keyword, setKeyword] = useState('')
  const [threshold, setThreshold] = useState('High impact')
  const [frequency, setFrequency] = useState('Instant')
  const submit = async (event) => {
    event.preventDefault()
    await createAlertRule({ name: name.trim() || `${monitor} intelligence watch`, monitor, keyword: keyword.trim() || 'All tracked intelligence', threshold, frequency })
    onClose()
  }
  return <div className="alert-rule-scrim" role="presentation" onMouseDown={onClose}><form className="alert-rule-dialog" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}><header><div><p className="eyebrow">Alert automation</p><h2>New alert rule</h2></div><button type="button" onClick={onClose} aria-label="Close alert rule dialog">×</button></header><label>Rule name<input placeholder="e.g. Competitor patent activity" value={name} onChange={(event) => setName(event.target.value)} autoFocus /></label><div className="alert-field-row"><label>Monitor<select value={monitor} onChange={(event) => setMonitor(event.target.value)}>{['Patent', 'Research', 'Regulation', 'Company', 'Technology'].map((item) => <option key={item}>{item}</option>)}</select></label><label>Delivery<select value={frequency} onChange={(event) => setFrequency(event.target.value)}>{['Instant', 'Daily digest', 'Weekly digest'].map((item) => <option key={item}>{item}</option>)}</select></label></div><label>Keywords or topic<input placeholder="e.g. solid-state electrolyte" value={keyword} onChange={(event) => setKeyword(event.target.value)} /></label><fieldset><legend>Notify when</legend>{['High impact', 'Medium impact', 'Any new record'].map((item) => <button type="button" key={item} onClick={() => setThreshold(item)} className={threshold === item ? 'active-threshold' : ''}>{item}</button>)}</fieldset><footer><button type="button" className="ghost-button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit">Activate rule <span>→</span></button></footer></form></div>
}
