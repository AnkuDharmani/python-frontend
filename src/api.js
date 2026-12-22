const BASE = import.meta.env.VITE_API_URL

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token')
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  }).catch(() => { throw new Error('Cannot reach the API. Is it running?') })
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.removeItem('token')
      window.location.assign('/login')
    }
    const detail = data?.detail
    throw new Error(Array.isArray(detail)
      ? detail.map(d => `${d.loc.at(-1)}: ${d.msg}`).join('. ')
      : detail || 'Something went wrong')
  }
  return data
}
