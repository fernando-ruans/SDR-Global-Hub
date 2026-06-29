export interface SDRServer {
  id: string
  name: string
  location: string
  country: string
  continent: string
  url: string
  lat: number
  lng: number
  frequencies: FrequencyRange[]
  users: number
  antenna: string
  status: 'online' | 'offline'
  lastSeen: number
}

export interface FrequencyRange {
  start: number
  end: number
  unit: 'kHz' | 'MHz'
  band: BandCategory
  bandName: string
}

export type BandCategory = 'HF' | 'VHF' | 'UHF' | 'SHF'

export type BandPreset =
  | '160m' | '80m' | '60m' | '40m' | '30m' | '20m'
  | '17m' | '15m' | '12m' | '10m' | '11m'
  | '6m' | '2m' | '1.25m'
  | '70cm' | '23cm'
  | 'HF' | 'VHF' | 'UHF' | 'ALL'

export type Continent =
  | 'AF' | 'AS' | 'EU' | 'NA' | 'SA' | 'OC' | 'AN' | 'OTHER'

export interface FilterState {
  search: string
  bands: BandPreset[]
  continent: Continent | 'ALL'
  country: string
  sortBy: 'users' | 'name' | 'location'
  sortOrder: 'asc' | 'desc'
  minUsers: number
}
