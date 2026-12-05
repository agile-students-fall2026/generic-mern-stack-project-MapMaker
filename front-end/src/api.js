export default async function api(path, options = {}) {
  const response = await fetch('/api' + path, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  const data = response.status === 204 ? null : await response.json()
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/')) {
      window.dispatchEvent(new Event('session-expired'))
    }
    const error = new Error(data?.error || data?.message || 'Request failed.')
    error.status = response.status
    throw error
  }
  return data
}
