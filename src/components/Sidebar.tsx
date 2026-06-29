import { useState } from 'react'
import type { SDRServer, BandPreset, Continent } from '../types'
import { FilterPanel } from './FilterPanel'
import { ServerList } from './ServerList'
import { List, SlidersHorizontal, Heart, History, Satellite } from 'lucide-react'

type Tab = 'filters' | 'favorites' | 'history'

interface SidebarProps {
  servers: SDRServer[]
  filteredServers: SDRServer[]
  selectedServer: SDRServer | null
  onSelectServer: (server: SDRServer) => void
  isFavorite: (id: string) => boolean
  onToggleFavorite: (id: string) => void
  favoritesList: SDRServer[]
  historyList: SDRServer[]

  search: string
  onSearchChange: (value: string) => void
  selectedBands: BandPreset[]
  onBandsChange: (bands: BandPreset[]) => void
  selectedContinent: Continent | 'ALL'
  onContinentChange: (continent: Continent | 'ALL') => void
  countryFilter: string
  onCountryFilterChange: (value: string) => void
  sortBy: 'users' | 'name' | 'location'
  onSortByChange: (value: 'users' | 'name' | 'location') => void
  sortOrder: 'asc' | 'desc'
  onSortOrderChange: (value: 'asc' | 'desc') => void
  minUsers: number
  onMinUsersChange: (value: number) => void
}

export function Sidebar(props: SidebarProps) {
  const [tab, setTab] = useState<Tab>('filters')
  const [showFilters, setShowFilters] = useState(true)

  const tabs: { id: Tab; icon: typeof List; label: string; count?: number }[] = [
    { id: 'filters', icon: List, label: 'Servers', count: props.filteredServers.length },
    { id: 'favorites', icon: Heart, label: 'Favorites', count: props.favoritesList.length },
    { id: 'history', icon: History, label: 'History', count: props.historyList.length },
  ]

  return (
    <div className="h-full flex flex-col bg-dark-50/50 border-r border-dark-300/40">
      <div className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 border-b border-dark-300/40">
        <Satellite size={16} className="text-neon-green" />
        <span className="text-sm font-bold text-white tracking-wider">SDR Global Hub</span>
        <button
          onClick={() => setShowFilters(!showFilters)}
          data-active={showFilters}
          className="btn-ghost ml-auto p-1.5 data-[active=true]:bg-dark-300/50 data-[active=true]:text-neon-cyan"
          title="Toggle filters"
        >
          <SlidersHorizontal size={14} />
        </button>
      </div>

      <div className="flex-shrink-0 flex border-b border-dark-300/40">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            data-active={tab === t.id}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium
                       text-muted hover:text-white transition-colors
                       data-[active=true]:text-neon-cyan data-[active=true]:border-b-2 data-[active=true]:border-neon-cyan"
          >
            <t.icon size={12} />
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span className="text-[10px] font-mono opacity-60">{t.count}</span>
            )}
          </button>
        ))}
      </div>

      {showFilters && tab === 'filters' && (
        <div className="flex-shrink-0 border-b border-dark-300/40" style={{ maxHeight: '45%' }}>
          <FilterPanel
            search={props.search}
            onSearchChange={props.onSearchChange}
            selectedBands={props.selectedBands}
            onBandsChange={props.onBandsChange}
            selectedContinent={props.selectedContinent}
            onContinentChange={props.onContinentChange}
            countryFilter={props.countryFilter}
            onCountryFilterChange={props.onCountryFilterChange}
            sortBy={props.sortBy}
            onSortByChange={props.onSortByChange}
            sortOrder={props.sortOrder}
            onSortOrderChange={props.onSortOrderChange}
            minUsers={props.minUsers}
            onMinUsersChange={props.onMinUsersChange}
            totalServers={props.servers.length}
            filteredCount={props.filteredServers.length}
          />
        </div>
      )}

      {tab === 'filters' && (
        <ServerList
          servers={props.filteredServers}
          selectedServer={props.selectedServer}
          onSelectServer={props.onSelectServer}
          isFavorite={props.isFavorite}
          onToggleFavorite={props.onToggleFavorite}
        />
      )}

      {tab === 'favorites' && (
        <ServerList
          servers={props.favoritesList}
          selectedServer={props.selectedServer}
          onSelectServer={props.onSelectServer}
          isFavorite={props.isFavorite}
          onToggleFavorite={props.onToggleFavorite}
        />
      )}

      {tab === 'history' && (
        <ServerList
          servers={props.historyList}
          selectedServer={props.selectedServer}
          onSelectServer={props.onSelectServer}
          isFavorite={props.isFavorite}
          onToggleFavorite={props.onToggleFavorite}
        />
      )}
    </div>
  )
}
