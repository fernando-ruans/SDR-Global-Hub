import type { BandCategory, BandPreset, FrequencyRange } from '../types'

interface BandDef {
  preset: BandPreset
  category: BandCategory
  min: number
  max: number
  unit: 'kHz' | 'MHz'
  name: string
}

const BAND_DEFS: BandDef[] = [
  { preset: '160m',  category: 'HF', min: 1800,    max: 2000,    unit: 'kHz', name: '160m' },
  { preset: '80m',   category: 'HF', min: 3500,    max: 4000,    unit: 'kHz', name: '80m' },
  { preset: '60m',   category: 'HF', min: 5000,    max: 5500,    unit: 'kHz', name: '60m' },
  { preset: '40m',   category: 'HF', min: 7000,    max: 7300,    unit: 'kHz', name: '40m' },
  { preset: '30m',   category: 'HF', min: 10000,   max: 10150,   unit: 'kHz', name: '30m' },
  { preset: '20m',   category: 'HF', min: 14000,   max: 14350,   unit: 'kHz', name: '20m' },
  { preset: '17m',   category: 'HF', min: 18068,   max: 18168,   unit: 'kHz', name: '17m' },
  { preset: '15m',   category: 'HF', min: 21000,   max: 21450,   unit: 'kHz', name: '15m' },
  { preset: '12m',   category: 'HF', min: 24890,   max: 24990,   unit: 'kHz', name: '12m' },
  { preset: '10m',   category: 'HF', min: 28000,   max: 29700,   unit: 'kHz', name: '10m' },
  { preset: '11m',   category: 'HF', min: 26500,   max: 28000,   unit: 'kHz', name: '11m (CB)' },
  { preset: '6m',    category: 'VHF', min: 50,      max: 54,      unit: 'MHz', name: '6m' },
  { preset: '2m',    category: 'VHF', min: 144,     max: 148,     unit: 'MHz', name: '2m' },
  { preset: '1.25m', category: 'VHF', min: 220,     max: 225,     unit: 'MHz', name: '1.25m' },
  { preset: '70cm',  category: 'UHF', min: 420,     max: 450,     unit: 'MHz', name: '70cm' },
  { preset: '23cm',  category: 'SHF', min: 1240,    max: 1300,    unit: 'MHz', name: '23cm' },
]

export function categorizeFrequency(freqKhz: number): { category: BandCategory; bandName: string } {
  const freqMHz = freqKhz / 1000

  if (freqMHz < 30) return { category: 'HF', bandName: 'HF' }
  if (freqMHz < 300) return { category: 'VHF', bandName: 'VHF' }
  if (freqMHz < 3000) return { category: 'UHF', bandName: 'UHF' }
  return { category: 'SHF', bandName: 'SHF' }
}

export function detectBand(freqKhz: number): BandPreset {
  for (const def of BAND_DEFS) {
    const val = def.unit === 'MHz' ? freqKhz / 1000 : freqKhz
    if (val >= def.min && val <= def.max) return def.preset
  }
  return categorizeFrequency(freqKhz).category as BandPreset
}

export function parseFrequencyString(input: string): FrequencyRange[] {
  const ranges: FrequencyRange[] = []
  const freqRegex = /(\d[\d.,]*)\s*[-–]\s*(\d[\d.,]*)\s*(kHz|MHz)/gi
  let match

  while ((match = freqRegex.exec(input)) !== null) {
    const start = parseFloat(match[1].replace(',', '.'))
    const end = parseFloat(match[2].replace(',', '.'))
    const unit = match[3].toLowerCase() as 'kHz' | 'MHz'

    if (isNaN(start) || isNaN(end)) continue

    const freqKhz = unit === 'MHz' ? start * 1000 : start
    const { category, bandName } = categorizeFrequency(freqKhz)
    const band = detectBand(freqKhz)

    ranges.push({
      start,
      end,
      unit,
      band: category,
      bandName: band === category ? bandName : band,
    })
  }

  return ranges
}

export function getCategoryColor(category: BandCategory): string {
  switch (category) {
    case 'HF': return 'text-neon-green'
    case 'VHF': return 'text-neon-cyan'
    case 'UHF': return 'text-neon-amber'
    case 'SHF': return 'text-purple-400'
  }
}

export function getCategoryBadge(category: BandCategory): string {
  switch (category) {
    case 'HF': return 'badge-hf'
    case 'VHF': return 'badge-vhf'
    case 'UHF': return 'badge-uhf'
    case 'SHF': return 'badge-shf'
  }
}

export const BAND_PRESETS: { preset: BandPreset; label: string; category: BandCategory }[] = [
  { preset: 'ALL', label: 'All Bands', category: 'HF' },
  { preset: 'HF', label: 'HF', category: 'HF' },
  { preset: '80m', label: '80m', category: 'HF' },
  { preset: '40m', label: '40m', category: 'HF' },
  { preset: '20m', label: '20m', category: 'HF' },
  { preset: '11m', label: '11m', category: 'HF' },
  { preset: '10m', label: '10m', category: 'HF' },
  { preset: 'VHF', label: 'VHF', category: 'VHF' },
  { preset: '2m', label: '2m', category: 'VHF' },
  { preset: '6m', label: '6m', category: 'VHF' },
  { preset: 'UHF', label: 'UHF', category: 'UHF' },
  { preset: '70cm', label: '70cm', category: 'UHF' },
]

export function formatFrequency(range: FrequencyRange): string {
  const unit = range.unit
  const fmtStart = unit === 'MHz' ? range.start.toFixed(1) : Math.round(range.start).toString()
  const fmtEnd = unit === 'MHz' ? range.end.toFixed(1) : Math.round(range.end).toString()
  return `${fmtStart}–${fmtEnd} ${unit}`
}
