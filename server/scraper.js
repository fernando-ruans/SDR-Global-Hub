const SDR_API_URL = 'http://websdr.ewi.utwente.nl/~~websdrlistk?v=1&fmt=2&chseq=0';

const BAND_MAP = {
  m00: 'LF/MF', mlf: 'LF/MF',
  m160: '160m', m80: '80m', m60: '60m', m40: '40m',
  m30: '30m', m20: '20m', m17: '17m', m15: '15m',
  m12: '12m', m10: '10m', g10: '10m',
  m6: '6m', m2: '2m', m70: '70cm', muhf: 'UHF',
  m1: 'UHF',
  gray: 'Other',
  m0: 'LF',
};

const BAND_CATEGORY = {
  m00: 'LF', mlf: 'LF',
  m160: 'HF', m80: 'HF', m60: 'HF', m40: 'HF',
  m30: 'HF', m20: 'HF', m17: 'HF', m15: 'HF',
  m12: 'HF', m10: 'HF', g10: 'HF',
  m6: 'VHF', m2: 'VHF', m70: 'UHF', muhf: 'UHF',
  m1: 'UHF',
  gray: 'Other',
  m0: 'LF',
};

const CONTINENT_MAP = {
  eu: 'EU', na: 'NA', sa: 'SA', as: 'AS', r: 'OTHER',
};

function mapBand(bandClass, lowMHz) {
  const category = BAND_CATEGORY[bandClass] || 'OTHER';
  const bandName = BAND_MAP[bandClass] || 'Other';

  return {
    start: lowMHz,
    end: 0,
    unit: 'MHz',
    band: category === 'HF' ? 'HF' : category === 'VHF' ? 'VHF' : category === 'UHF' ? 'UHF' : 'SHF',
    bandName: bandName,
  };
}

function extractCountry(desc, qth) {
  const parts = (desc || '').split(',').map(s => s.trim());
  if (parts.length > 1) return parts[parts.length - 1];

  const countryKeywords = [
    'Brazil', 'USA', 'Canada', 'UK', 'Germany', 'France', 'Italy',
    'Spain', 'Netherlands', 'Japan', 'Australia', 'Russia', 'South Africa',
    'India', 'China', 'Sweden', 'Norway', 'Finland', 'Denmark', 'Poland',
    'Austria', 'Switzerland', 'Belgium', 'Ireland', 'Greece', 'Turkey',
    'Portugal', 'Argentina', 'Chile', 'Colombia', 'New Zealand',
    'South Korea', 'Taiwan', 'Indonesia', 'Thailand', 'Malaysia',
    'Philippines', 'Israel', 'Ukraine', 'Romania', 'Hungary',
    'Czech Republic', 'Slovakia', 'Croatia', 'Bulgaria', 'Serbia',
    'Iceland', 'Mexico', 'Puerto Rico',
  ];

  for (const c of countryKeywords) {
    if (desc.includes(c)) return c;
  }
  return parts[0] || 'Unknown';
}

function continentFromCoords(lat, lon) {
  if (lat > 36 && lon > -25 && lon < 40) return 'EU'
  if (lat > 25 && lon > -168 && lon < -51) return 'NA'
  if (lat < 12 && lon > -82 && lon < -33) return 'SA'
  if (lon >= 40) return 'AS'
  return 'OTHER'
}

function generateId(desc, url) {
  const base = desc.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const urlHash = url ? url.replace(/[^a-z0-9]/g, '').slice(-6) : '';
  return `sdr-${base}-${urlHash}`;
}

export async function fetchAndParseServers() {
  const response = await fetch(SDR_API_URL);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} fetching SDR list`);
  }

  let text = await response.text();
  const jsonStart = text.indexOf('[');
  if (jsonStart === -1) {
    throw new Error('Invalid response format (no JSON array found)');
  }
  text = text.substring(jsonStart);

  const rawData = JSON.parse(text);
  if (!Array.isArray(rawData)) {
    throw new Error('Invalid response format (not an array)');
  }

  const servers = rawData.map((s, index) => {
    const desc = s.desc || 'Unknown';
    const url = s.url || '';
    const country = extractCountry(desc, s.qth || '');
    const continent = continentFromCoords(s.lat, s.lon);
    const users = parseInt(s.users, 10) || 0;

    const bands = (s.bands || []).map(b => mapBand(b.c, b.l));
    const lastBand = s.bands && s.bands.length > 0 ? s.bands[s.bands.length - 1] : null;
    if (lastBand) {
      bands.forEach((b, i) => {
        const bandData = s.bands[i];
        if (bandData) {
          b.start = bandData.l;
          b.end = bandData.h;
          b.bandName = BAND_MAP[bandData.c] || b.bandName;
        }
      });
    }

    const id = generateId(desc, url);
    const lat = parseFloat(s.lat) || 0;
    const lng = parseFloat(s.lon) || 0;

    return {
      id,
      name: desc,
      location: desc,
      country,
      continent,
      url,
      lat,
      lng,
      frequencies: bands,
      users,
      antenna: s.bands?.[0]?.a || '',
      status: url ? 'online' : 'offline',
      lastSeen: Date.now(),
      mobile: !!s.mobile,
    };
  }).filter(s => s.lat !== 0 || s.lng !== 0);

  return servers;
}
