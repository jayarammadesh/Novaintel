import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { apiClient } from '../services/apiClient'

export function ImportedRecordDetailPage() {
  const { id } = useParams(); const [record, setRecord] = useState(undefined)
  useEffect(() => { apiClient.listImports().then((items) => setRecord(items.find((item) => item.id === id) ?? null)) }, [id])
  if (record === undefined) return <section className="workspace-content"><p>Loading record…</p></section>
  if (!record) return <Navigate to="/imports" replace />
  return <section className="workspace-content"><Link className="back-link" to="/imports">← Back to Imported Intelligence</Link><p className="eyebrow"><span className="live-dot" />Private imported record</p><h1>{record.title}</h1><p className="description">Saved metadata with source provenance and reuse guidance.</p><article className="profile-card"><p className="eyebrow">Source & licence</p><h2>{record.sourceName}</h2><p>{record.reuseNote}</p><p>{record.licenseInfo || 'Licence not supplied by source.'}</p><a href={record.sourceUrl} target="_blank" rel="noreferrer">Open official source ↗</a></article></section>
}
