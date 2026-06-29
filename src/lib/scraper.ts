import type { SDRServer } from '../types'

const API_BASE = '/api'

export async function fetchServers(): Promise<SDRServer[]> {
  const response = await fetch(`${API_BASE}/servers`, {
    signal: AbortSignal.timeout(15000),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.message || `HTTP ${response.status}`)
  }

  const body = await response.json()

  if (!body.success) {
    throw new Error(body.error || 'Failed to fetch servers')
  }

  return body.data as SDRServer[]
}

export async function fetchServerById(id: string): Promise<SDRServer> {
  const response = await fetch(`${API_BASE}/servers/${encodeURIComponent(id)}`)

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const body = await response.json()

  if (!body.success) {
    throw new Error(body.error || 'Server not found')
  }

  return body.data as SDRServer
}
