import { useState, useMemo } from 'react'
import type { SDRServer, BandPreset, Continent } from './types'
import { useSDRServers, filterServers } from './hooks/useSDRServers'
import { useFavorites } from './hooks/useFavorites'
import { Sidebar } from './components/Sidebar'
import { WorldMap } from './components/WorldMap'
import { SDRViewer } from './components/SDRViewer'
import { RefreshCw, AlertTriangle, WifiOff } from 'lucide-react'

function LoadingScreen() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-dark gap-4">
      <div className="relative">
        <RefreshCw size={32} className="text-neon-green animate-spin" />
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-neon-cyan rounded-full animate-ping" />
      </div>
      <div className="text-sm text-muted font-mono">Connecting to SDR network...</div>
      <div className="text-[10px] text-muted/40 font-mono">Fetching stations from websdr.org</div>
    </div>
  )
}

function ErrorScreen({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-dark gap-4 px-6">
      <div className="p-4 rounded-full bg-neon-red/10 border border-neon-red/20">
        <WifiOff size={28} className="text-neon-red" />
      </div>
      <div className="text-center">
        <h2 className="text-lg font-semibold text-white mb-2">Connection Error</h2>
        <p className="text-sm text-muted max-w-md">{message}</p>
      </div>
      <div className="p-3 rounded-lg bg-dark-200 border border-dark-300 text-xs text-muted font-mono max-w-md">
        <div className="flex items-start gap-2">
          <AlertTriangle size={12} className="text-neon-amber flex-shrink-0 mt-0.5" />
          <span>
            Make sure the Vite dev server proxy is running. The scraper needs to fetch data
            from websdr.org through the proxy endpoint <code className="text-neon-cyan">/api/websdr/</code>.
          </span>
        </div>
      </div>
      <button onClick={onRetry} className="btn-primary mt-2">
        <RefreshCw size={14} className="inline mr-1.5" />
        Retry Connection
      </button>
    </div>
  )
}

export default function App() {
  const { servers, loading, error, refresh } = useSDRServers()
  const {
    toggleFavorite,
    isFavorite,
    addToHistory,
    getFavorites,
    getHistoryServers,
  } = useFavorites()

  const [selectedServer, setSelectedServer] = useState<SDRServer | null>(null)
  const [search, setSearch] = useState('')
  const [selectedBands, setSelectedBands] = useState<BandPreset[]>(['ALL'])
  const [selectedContinent, setSelectedContinent] = useState<Continent | 'ALL'>('ALL')
  const [countryFilter, setCountryFilter] = useState('')
  const [sortBy, setSortBy] = useState<'users' | 'name' | 'location'>('users')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [minUsers, setMinUsers] = useState(0)

  const filteredServers = useMemo(() =>
    filterServers(servers, {
      search,
      bands: selectedBands,
      continent: selectedContinent,
      country: countryFilter,
      sortBy,
      sortOrder,
      minUsers,
    }),
    [servers, search, selectedBands, selectedContinent, countryFilter, sortBy, sortOrder, minUsers]
  )

  const favoritesList = useMemo(() => getFavorites(servers), [servers, getFavorites])
  const historyList = useMemo(() => getHistoryServers(servers), [servers, getHistoryServers])

  const handleSelectServer = (server: SDRServer | null) => {
    if (server) {
      setSelectedServer(server)
      addToHistory(server.id)
    } else {
      setSelectedServer(null)
    }
  }

  if (loading) return <LoadingScreen />
  if (error) return <ErrorScreen message={error} onRetry={refresh} />

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-dark">
      <div className="flex-shrink-0 w-full sm:w-[380px] lg:w-[420px] xl:w-[460px] z-20">
        <Sidebar
          servers={servers}
          filteredServers={filteredServers}
          selectedServer={selectedServer}
          onSelectServer={handleSelectServer}
          isFavorite={isFavorite}
          onToggleFavorite={toggleFavorite}
          favoritesList={favoritesList}
          historyList={historyList}
          search={search}
          onSearchChange={setSearch}
          selectedBands={selectedBands}
          onBandsChange={setSelectedBands}
          selectedContinent={selectedContinent}
          onContinentChange={setSelectedContinent}
          countryFilter={countryFilter}
          onCountryFilterChange={setCountryFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          sortOrder={sortOrder}
          onSortOrderChange={setSortOrder}
          minUsers={minUsers}
          onMinUsersChange={setMinUsers}
        />
      </div>

      <div className="flex-1 relative z-10">
        {selectedServer ? (
          <SDRViewer
            server={selectedServer}
            onClose={() => setSelectedServer(null)}
            isFavorite={isFavorite(selectedServer.id)}
            onToggleFavorite={() => toggleFavorite(selectedServer.id)}
            onRefresh={() => {}}
          />
        ) : (
          <WorldMap
            servers={filteredServers}
            selectedServer={null}
            onSelectServer={handleSelectServer}
          />
        )}
      </div>
    </div>
  )
}
