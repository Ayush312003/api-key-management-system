import { http } from './http'

export async function login({ email, password }) {
  const res = await http.post('/api/v1/auth/login', { email, password })
  return res.data
}

export async function me() {
  const res = await http.get('/api/v1/auth/me')
  return res.data
}

export async function getApiKeys() {
  const res = await http.get('/api/v1/api-keys')
  return res.data
}

export async function createApiKey({ name }) {
  const res = await http.post('/api/v1/api-keys', { name })
  return res.data
}

export async function revokeApiKey(id) {
  const res = await http.delete(`/api/v1/api-keys/${id}`)
  return res.data
}

export async function getSummary() {
  const res = await http.get('/api/v1/analytics/summary')
  return res.data
}

export async function getTopEndpoints() {
  const res = await http.get('/api/v1/analytics/top-endpoints')
  return res.data
}

