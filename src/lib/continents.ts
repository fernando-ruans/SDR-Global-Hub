import type { Continent } from '../types'

export const CONTINENTS: { code: Continent | 'ALL' | 'OTHER'; name: string }[] = [
  { code: 'ALL', name: 'All Continents' },
  { code: 'AF', name: 'Africa' },
  { code: 'AS', name: 'Asia' },
  { code: 'EU', name: 'Europe' },
  { code: 'NA', name: 'North America' },
  { code: 'SA', name: 'South America' },
  { code: 'OC', name: 'Oceania' },
  { code: 'OTHER', name: 'Other' },
]
