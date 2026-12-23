const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : null)

async function request(path, options = {}) {
  if (!apiBaseUrl) throw new Error('NOVAINTEL deployment configuration is missing VITE_API_BASE_URL.')
  const token = window.localStorage.getItem('novaintel-auth-token')
  let response
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
      ...options,
    })
  } catch {
    throw new Error('Cannot reach the NOVAINTEL backend. Start the server with: cd backend; npm run dev')
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.error || `NOVAINTEL API request failed (${response.status})`)
  }
  if (response.status === 204) return null
  return response.json()
}

export const apiClient = {
  list: (collection) => request(`/${collection}`),
  create: (collection, payload) => request(`/${collection}`, { method: 'POST', body: JSON.stringify(payload) }),
  update: (collection, id, payload) => request(`/${collection}/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (collection, id) => request(`/${collection}/${id}`, { method: 'DELETE' }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  liveSearch: (query) => request(`/live/search?q=${encodeURIComponent(query)}`),
  listImports: () => request('/imports'),
  importRecord: (payload) => request('/imports', { method: 'POST', body: JSON.stringify(payload) }),
  removeImport: (id) => request(`/imports/${id}`, { method: 'DELETE' }),
  runAlertCheck: () => request('/jobs/alerts/run', { method: 'POST' }),
  requestPasswordReset: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token, password) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }),
}
