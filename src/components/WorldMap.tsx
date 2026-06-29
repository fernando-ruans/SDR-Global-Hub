import { useEffect, useMemo, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet'
import L from 'leaflet'
import type { SDRServer } from '../types'
import { formatFrequency, getCategoryBadge } from '../lib/frequency'
import { ExternalLink, Users, MapPin } from 'lucide-react'

const darkTileUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
const darkTileAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'

const serverIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="
    width: 12px; height: 12px;
    background: #00ff88;
    border: 2px solid #00d4ff;
    border-radius: 50%;
    box-shadow: 0 0 8px rgba(0,255,136,0.6), 0 0 20px rgba(0,212,255,0.3);
  "></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6],
})

const activeServerIcon = L.divIcon({
  className: 'custom-marker-active',
  html: `<div style="
    width: 18px; height: 18px;
    background: #00ff88;
    border: 3px solid #00d4ff;
    border-radius: 50%;
    box-shadow: 0 0 12px rgba(0,255,136,0.8), 0 0 30px rgba(0,212,255,0.5);
    animation: pulse 2s infinite;
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

function MapBounds({ servers }: { servers: SDRServer[] }) {
  const map = useMap()

  useEffect(() => {
    if (servers.length > 0) {
      const valid = servers.filter(s =>
        typeof s.lat === 'number' && typeof s.lng === 'number' &&
        !isNaN(s.lat) && !isNaN(s.lng)
      )
      if (valid.length > 0) {
        const bounds = L.latLngBounds(valid.map(s => [s.lat, s.lng]))
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 4 })
      }
    }
  }, [servers, map])

  return null
}

interface WorldMapProps {
  servers: SDRServer[]
  selectedServer: SDRServer | null
  onSelectServer: (server: SDRServer | null) => void
}

export function WorldMap({ servers, selectedServer, onSelectServer }: WorldMapProps) {
  const center: [number, number] = [20, 0]

  const handleServerClick = useCallback((server: SDRServer) => {
    onSelectServer(server)
  }, [onSelectServer])

  const markers = useMemo(() =>
    servers.filter(s =>
      typeof s.lat === 'number' && typeof s.lng === 'number' &&
      !isNaN(s.lat) && !isNaN(s.lng)
    ),
    [servers]
  )

  const tuneServer = useCallback((url: string) => {
    onSelectServer(servers.find(s => s.url === url) || null)
  }, [onSelectServer, servers])

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={center}
        zoom={2}
        zoomControl={false}
        className="w-full h-full"
        attributionControl={true}
        scrollWheelZoom={true}
      >
        <ZoomControl position="bottomright" />
        <TileLayer
          url={darkTileUrl}
          attribution={darkTileAttribution}
        />
        <MapBounds servers={markers} />

        {markers.map(server => (
          <Marker
            key={server.id}
            position={[server.lat, server.lng]}
            icon={selectedServer?.id === server.id ? activeServerIcon : serverIcon}
            eventHandlers={{
              click: () => handleServerClick(server),
            }}
          >
            <Popup>
              <div className="min-w-[200px] font-sans">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={12} className="text-neon-green flex-shrink-0" />
                    <span className="font-semibold text-sm text-white">{server.name}</span>
                  </div>
                </div>
                <div className="text-xs text-muted mb-2">{server.location}</div>
                {server.frequencies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {server.frequencies.slice(0, 3).map((f, i) => (
                      <span key={i} className={getCategoryBadge(f.band)}>
                        {formatFrequency(f)}
                      </span>
                    ))}
                    {server.frequencies.length > 3 && (
                      <span className="badge bg-dark-300 text-muted border border-dark-400">
                        +{server.frequencies.length - 3}
                      </span>
                    )}
                  </div>
                )}
                <div className="flex items-center gap-3 text-xs text-muted mb-2">
                  <span className="flex items-center gap-1">
                    <Users size={11} /> {server.users}
                  </span>
                </div>
                <button
                  onClick={() => tuneServer(server.url)}
                  className="w-full mt-1 btn-primary text-xs flex items-center justify-center gap-1.5"
                >
                  <ExternalLink size={12} />
                  Sintonizar Agora
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
