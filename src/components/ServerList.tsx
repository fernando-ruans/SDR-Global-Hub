import type { SDRServer } from '../types'
import { formatFrequency, getCategoryBadge } from '../lib/frequency'
import { Users, Heart, MapPin, Antenna, Wifi } from 'lucide-react'

interface ServerListProps {
  servers: SDRServer[]
  selectedServer: SDRServer | null
  onSelectServer: (server: SDRServer) => void
  isFavorite: (id: string) => boolean
  onToggleFavorite: (id: string) => void
}

export function ServerList({
  servers,
  selectedServer,
  onSelectServer,
  isFavorite,
  onToggleFavorite,
}: ServerListProps) {
  if (servers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted gap-2 px-4">
        <Wifi size={24} className="opacity-30" />
        <p className="text-sm">No servers match your filters</p>
        <p className="text-xs">Try adjusting your search criteria</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="space-y-1.5 px-3 py-2">
        {servers.map(server => (
          <button
            key={server.id}
            onClick={() => onSelectServer(server)}
            data-active={selectedServer?.id === server.id}
            className="w-full text-left p-3 rounded-lg transition-all duration-150
                       bg-dark-100/50 hover:bg-dark-200/80 border border-transparent
                       data-[active=true]:bg-dark-200 data-[active=true]:border-neon-green/30
                       data-[active=true]:shadow-[0_0_10px_rgba(0,255,136,0.05)]
                       group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin size={10} className="text-neon-green flex-shrink-0" />
                  <span className="text-sm font-medium text-white truncate group-data-[active=true]:text-neon-green transition-colors">
                    {server.name}
                  </span>
                </div>
                <p className="text-[11px] text-muted truncate pl-[18px]">{server.location}</p>
              </div>
              <button
                onClick={e => { e.stopPropagation(); onToggleFavorite(server.id) }}
                className="flex-shrink-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Heart
                  size={13}
                  className={isFavorite(server.id) ? 'fill-neon-red text-neon-red' : 'text-muted'}
                />
              </button>
            </div>

            <div className="flex items-center gap-3 mt-2 pl-[18px]">
              <span className="flex items-center gap-1 text-[10px] text-muted font-mono">
                <Users size={10} /> {server.users}
              </span>
              {server.frequencies.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {server.frequencies.slice(0, 2).map((f, i) => (
                    <span key={i} className={getCategoryBadge(f.band)}>
                      {formatFrequency(f)}
                    </span>
                  ))}
                </div>
              )}
              {server.antenna && (
                <span className="flex items-center gap-1 text-[10px] text-muted" title={server.antenna}>
                  <Antenna size={10} />
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
