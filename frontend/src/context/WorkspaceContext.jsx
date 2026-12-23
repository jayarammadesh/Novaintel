import { useEffect, useMemo, useState } from 'react'
import { apiClient } from '../services/apiClient'
import { WorkspaceContext } from './workspaceStore'

export function WorkspaceProvider({ children }) {
  const [watchlist, setWatchlist] = useState([])
  const [briefs, setBriefs] = useState([])
  const [alertRules, setAlertRules] = useState([])
  const [alertEvents, setAlertEvents] = useState([])
  const [imports, setImports] = useState([])
  const [apiStatus, setApiStatus] = useState('loading')

  useEffect(() => {
    let active = true
    Promise.all([apiClient.list('watchlist'), apiClient.list('briefs'), apiClient.list('alertRules'), apiClient.list('alerts'), apiClient.listImports()])
      .then(([savedWatchlist, savedBriefs, savedRules, savedAlerts, savedImports]) => {
        if (!active) return
        setWatchlist(savedWatchlist)
        setBriefs(savedBriefs)
        setAlertRules(savedRules)
        setAlertEvents(savedAlerts)
        setImports(savedImports)
        setApiStatus('connected')
      })
      .catch(() => { if (active) setApiStatus('offline') })
    return () => { active = false }
  }, [])

  const value = useMemo(() => ({
    watchlist,
    briefs,
    alertRules,
    alertEvents,
    imports,
    refreshImports: async () => {
      const savedImports = await apiClient.listImports()
      setImports(savedImports)
      return savedImports
    },
    apiStatus,
    isSaved: (kind, id) => watchlist.some((record) => record.kind === kind && record.recordId === id),
    toggleWatchlist: async (record) => {
      const existing = watchlist.find((item) => item.kind === record.kind && item.recordId === record.id)
      if (existing) {
        await apiClient.remove('watchlist', existing.id)
        setWatchlist((current) => current.filter((item) => item.id !== existing.id))
      } else {
        const saved = await apiClient.create('watchlist', { ...record, recordId: record.id })
        setWatchlist((current) => [saved, ...current])
      }
    },
    createBrief: async ({ title, decision, priority, records }) => {
      const brief = await apiClient.create('briefs', { title, decision, priority, records, status: 'draft' })
      setBriefs((current) => [brief, ...current])
    },
    deleteBrief: async (id) => {
      await apiClient.remove('briefs', id)
      setBriefs((current) => current.filter((brief) => brief.id !== id))
    },
    unreadAlertCount: alertEvents.filter((alert) => !alert.read).length,
    createAlertRule: async ({ name, monitor, keyword, threshold, frequency }) => {
      const rule = await apiClient.create('alertRules', { name, monitor, keyword, threshold, frequency, enabled: true })
      setAlertRules((current) => [rule, ...current])
    },
    toggleAlertRule: async (id) => {
      const rule = alertRules.find((item) => item.id === id)
      if (!rule) return
      const updated = await apiClient.update('alertRules', id, { enabled: !rule.enabled })
      setAlertRules((current) => current.map((item) => item.id === id ? updated : item))
    },
    deleteAlertRule: async (id) => {
      await apiClient.remove('alertRules', id)
      setAlertRules((current) => current.filter((rule) => rule.id !== id))
    },
    markAlertRead: async (id) => {
      const updated = await apiClient.update('alerts', id, { read: true })
      setAlertEvents((current) => current.map((alert) => alert.id === id ? updated : alert))
    },
    markAllAlertsRead: async () => {
      const unread = alertEvents.filter((alert) => !alert.read)
      const updated = await Promise.all(unread.map((alert) => apiClient.update('alerts', alert.id, { read: true })))
      setAlertEvents((current) => current.map((alert) => updated.find((item) => item.id === alert.id) ?? alert))
    },
    runAlertCheck: async () => {
      const summary = await apiClient.runAlertCheck()
      const [savedRules, savedAlerts] = await Promise.all([apiClient.list('alertRules'), apiClient.list('alerts')])
      setAlertRules(savedRules)
      setAlertEvents(savedAlerts)
      return summary
    },
  }), [watchlist, briefs, alertRules, alertEvents, imports, apiStatus])

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}
