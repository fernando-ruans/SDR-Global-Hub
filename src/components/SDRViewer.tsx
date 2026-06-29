import { useCallback } from 'react'
import type { SDRServer } from '../types'
import { formatFrequency, getCategoryBadge } from '../lib/frequency'
import { X, ExternalLink, Heart, Users, MapPin, RefreshCw } from 'lucide-react'

interface SDRViewerProps {
  server: SDRServer
  onClose: () => void
  isFavorite: boolean
  onToggleFavorite: () => void
  onRefresh: () => void
}

export function SDRViewer({ server, onClose, isFavorite, onToggleFavorite, onRefresh }: SDRViewerProps) {
  const handleIframeLoad = useCallback(() => {
    onRefresh()
  }, [onRefresh])

  const httpUrl = server.url.startsWith('https')
    ? server.url.replace('https', 'http')
    : server.url

  return (
    <div className="flex flex-col h-full bg-dark">
      <div className="flex items-center justify-between px-4 py-2.5 bg-dark-100 border-b border-dark-300/50">
        <div className="flex items-center gap-3 min-w-0">
          <MapPin size={14} className="text-neon-green flex-shrink-0" />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white truncate">{server.name}</h3>
            <p className="text-[11px] text-muted truncate">{server.location}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 mr-2">
            {server.frequencies.slice(0, 2).map((f, i) => (
              <span key={i} className={getCategoryBadge(f.band)}>
                {formatFrequency(f)}
              </span>
            ))}
            <span className="flex items-center gap-1 text-xs text-muted font-mono">
              <Users size={11} /> {server.users}
            </span>
          </div>
          <button
            onClick={onToggleFavorite}
            className="btn-ghost p-2"
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart
              size={15}
              className={isFavorite ? 'fill-neon-red text-neon-red' : 'text-muted'}
            />
          </button>
          <a
            href={httpUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost p-2"
            title="Open in new tab"
          >
            <ExternalLink size={15} />
          </a>
          <button onClick={onClose} className="btn-ghost p-2" title="Close">
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="flex-1 relative bg-black">
        <iframe
          src={httpUrl}
          className="absolute inset-0 w-full h-full"
          style={{ border: 'none' }}
          title={server.name}
          allow="microphone; autoplay"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          loading="lazy"
          onLoad={handleIframeLoad}
        />

        <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
          <div className="px-3 py-1.5 rounded-full bg-dark/80 backdrop-blur-sm border border-dark-300/50 text-[10px] text-muted font-mono flex items-center gap-2">
            <RefreshCw size={10} className="animate-spin-slow" />
            <span>
              {server.url.startsWith('https')
                ? 'Some SDRs may not load via HTTPS. Trying alternate connection...'
                : 'If the SDR does not load, the server may be offline'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
