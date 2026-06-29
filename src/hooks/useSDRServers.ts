import { useState, useEffect, useCallback } from 'react'
import type { SDRServer } from '../types'
import { fetchServers } from '../lib/scraper'

interface UseSDRServersReturn {
  servers: SDRServer[]
  loading: boolean
  error: string | null
  lastUpdated: number | null
  refresh: () => Promise<void>
}

export function useSDRServers(): UseSDRServersReturn {
  const [servers, setServers] = useState<SDRServer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<number | null>(null)

  const loadServers = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const data = await fetchServers()
      setServers(data)
      setLastUpdated(Date.now())
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load servers'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadServers()
  }, [loadServers])

  const refresh = useCallback(async () => {
    await loadServers()
  }, [loadServers])

  return { servers, loading, error, lastUpdated, refresh }
}

export function filterServers(
  servers: SDRServer[],
  filters: {
    search: string
    bands: string[]
    continent: string
    country: string
    sortBy: string
    sortOrder: string
    minUsers: number
  }
): SDRServer[] {
  let result = [...servers]

  if (filters.search) {
    const q = filters.search.toLowerCase()
    result = result.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.location.toLowerCase().includes(q) ||
      s.country.toLowerCase().includes(q)
    )
  }

  if (filters.continent && filters.continent !== 'ALL') {
    result = result.filter(s => s.continent === filters.continent)
  }

  if (filters.country) {
    result = result.filter(s =>
      s.country.toLowerCase().includes(filters.country.toLowerCase())
    )
  }

  if (filters.minUsers > 0) {
    result = result.filter(s => s.users >= filters.minUsers)
  }

  if (filters.bands.length > 0 && !filters.bands.includes('ALL')) {
    result = result.filter(s => {
      return s.frequencies.some(freq => {
        return filters.bands.some(band => {
          if (band === 'HF' || band === 'VHF' || band === 'UHF' || band === 'SHF') {
            return freq.band === band
          }
          return freq.bandName === band
        })
      })
    })
  }

  const sortBy = filters.sortBy || 'users'
  const sortOrder = filters.sortOrder || 'desc'

  result.sort((a, b) => {
    let cmp = 0
    if (sortBy === 'users') cmp = a.users - b.users
    else if (sortBy === 'name') cmp = a.name.localeCompare(b.name)
    else if (sortBy === 'location') cmp = a.location.localeCompare(b.location)
    return sortOrder === 'desc' ? -cmp : cmp
  })

  return result
}
