import { useState, useEffect, useCallback } from 'react'
import type { SDRServer } from '../types'

const STORAGE_KEYS = {
  favorites: 'sdr-hub-favorites',
  history: 'sdr-hub-history',
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.favorites)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const [history, setHistory] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.history)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history))
  }, [history])

  const toggleFavorite = useCallback((serverId: string) => {
    setFavorites(prev =>
      prev.includes(serverId)
        ? prev.filter(id => id !== serverId)
        : [serverId, ...prev]
    )
  }, [])

  const isFavorite = useCallback((serverId: string) => {
    return favorites.includes(serverId)
  }, [favorites])

  const addToHistory = useCallback((serverId: string) => {
    setHistory(prev => {
      const filtered = prev.filter(id => id !== serverId)
      return [serverId, ...filtered].slice(0, 20)
    })
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
  }, [])

  const getFavorites = useCallback((servers: SDRServer[]): SDRServer[] => {
    return servers.filter(s => favorites.includes(s.id))
  }, [favorites])

  const getHistoryServers = useCallback((servers: SDRServer[]): SDRServer[] => {
    return history
      .map(id => servers.find(s => s.id === id))
      .filter((s): s is SDRServer => s !== undefined)
  }, [history])

  return {
    favorites,
    history,
    toggleFavorite,
    isFavorite,
    addToHistory,
    clearHistory,
    getFavorites,
    getHistoryServers,
  }
}
