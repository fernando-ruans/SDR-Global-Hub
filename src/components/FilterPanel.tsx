import type { BandPreset, Continent } from '../types'
import { BAND_PRESETS } from '../lib/frequency'
import { CONTINENTS } from '../lib/continents'
import { Search, Users, Radio, Globe } from 'lucide-react'

interface FilterPanelProps {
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
  totalServers: number
  filteredCount: number
}

function ToggleSwitch({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: string; label: string }[]
  value: string
  onChange: (v: string) => void
  label: string
}) {
  return (
    <div>
      <span className="text-xs text-muted font-medium uppercase tracking-wider">{label}</span>
      <div className="flex gap-1 mt-1.5">
        {options.map(opt => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            data-active={value === opt.value}
            className="btn-filter flex-1 text-center"
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function FilterPanel({
  search, onSearchChange,
  selectedBands, onBandsChange,
  selectedContinent, onContinentChange,
  countryFilter, onCountryFilterChange,
  sortBy, onSortByChange,
  sortOrder, onSortOrderChange,
  minUsers, onMinUsersChange,
  totalServers, filteredCount,
}: FilterPanelProps) {
  const toggleBand = (band: BandPreset) => {
    if (band === 'ALL') {
      onBandsChange(['ALL'])
      return
    }
    const current = selectedBands.includes('ALL') ? [] : [...selectedBands]
    const idx = current.indexOf(band)
    if (idx >= 0) {
      current.splice(idx, 1)
    } else {
      current.push(band)
    }
    onBandsChange(current.length === 0 ? ['ALL'] : current)
  }

  return (
    <div className="h-full flex flex-col gap-4 p-4 overflow-y-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
          <Radio size={14} className="text-neon-green" />
          Filters
        </h2>
        <span className="text-xs text-muted font-mono">
          {filteredCount}/{totalServers}
        </span>
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="text"
          placeholder="Search servers..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          className="w-full bg-dark-200 border border-dark-400 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-muted/50
                     focus:outline-none focus:border-neon-cyan/50 focus:ring-1 focus:ring-neon-cyan/20 transition-all"
        />
      </div>

      <div className="space-y-3">
        <div>
          <span className="text-xs text-muted font-medium uppercase tracking-wider flex items-center gap-1.5 mb-2">
            <Radio size={12} /> Band
          </span>
          <div className="flex flex-wrap gap-1.5">
            {BAND_PRESETS.map(bp => (
              <button
                key={bp.preset}
                onClick={() => toggleBand(bp.preset)}
                data-active={selectedBands.includes(bp.preset) || (bp.preset === 'ALL' && selectedBands.length === 0) || (selectedBands.includes('ALL') && bp.preset === 'ALL')}
                className="btn-filter"
              >
                {bp.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-muted font-medium uppercase tracking-wider flex items-center gap-1.5 mb-2">
            <Globe size={12} /> Continent
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CONTINENTS.map(c => (
              <button
                key={c.code}
                onClick={() => onContinentChange(c.code)}
                data-active={selectedContinent === c.code}
                className="btn-filter"
              >
                {c.name === 'All Continents' ? 'All' : c.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-muted font-medium uppercase tracking-wider mb-2 block">Country</span>
          <input
            type="text"
            placeholder="Filter by country..."
            value={countryFilter}
            onChange={e => onCountryFilterChange(e.target.value)}
            className="w-full bg-dark-200 border border-dark-400 rounded-lg px-3 py-1.5 text-sm text-white placeholder:text-muted/50
                       focus:outline-none focus:border-neon-cyan/50 transition-all"
          />
        </div>

        <div>
          <span className="text-xs text-muted font-medium uppercase tracking-wider flex items-center gap-1.5 mb-2">
            <Users size={12} /> Min. Users
          </span>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={minUsers}
              onChange={e => onMinUsersChange(parseInt(e.target.value, 10))}
              className="flex-1 accent-neon-green h-1.5 bg-dark-400 rounded-full appearance-none cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
                         [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-neon-green [&::-webkit-slider-thumb]:shadow-lg"
            />
            <span className="text-xs font-mono text-muted w-8 text-right">{minUsers}</span>
          </div>
        </div>

        <ToggleSwitch
          label="Sort by"
          options={[
            { value: 'users', label: 'Users' },
            { value: 'name', label: 'Name' },
            { value: 'location', label: 'Location' },
          ]}
          value={sortBy}
          onChange={v => onSortByChange(v as 'users' | 'name' | 'location')}
        />

        <ToggleSwitch
          label="Order"
          options={[
            { value: 'desc', label: 'Desc' },
            { value: 'asc', label: 'Asc' },
          ]}
          value={sortOrder}
          onChange={v => onSortOrderChange(v as 'asc' | 'desc')}
        />
      </div>

      <div className="mt-auto pt-4 border-t border-dark-300">
        <div className="text-[10px] text-muted font-mono leading-relaxed">
          <div>Total: {totalServers} servers</div>
          <div>Filtered: {filteredCount} servers</div>
        </div>
      </div>
    </div>
  )
}
