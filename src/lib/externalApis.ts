import { getToday, addDays, formatDate, parseFormattedDateRange } from './dateUtils';

export interface WeatherCardData {
  dayLabel: string;
  condition: string;
  temp: string;
  icon: 'sun' | 'cloud-sun' | 'rain';
}

export function parseStartDate(dates: string): Date {
  const parsed = parseFormattedDateRange(dates);
  if (parsed) return parsed.start;
  return getToday();
}

export function getDayCountFromDates(dates: string): number {
  const parsed = parseFormattedDateRange(dates);
  if (parsed && parsed.end >= parsed.start) {
    return Math.max(1, Math.round((parsed.end.getTime() - parsed.start.getTime()) / 86400000) + 1);
  }
  return 4;
}

export function buildDayLabels(dates: string, count: number): string[] {
  const start = parseStartDate(dates);
  return Array.from({ length: count }, (_, i) => {
    const d = addDays(start, i);
    const dayNum = d.getDate();
    const mon = d.toLocaleString('en-US', { month: 'short' });
    return `Day ${i + 1} - ${dayNum} ${mon}`;
  });
}

export interface GeocodedPlace {
  name: string;
  city: string;
  state: string;
  country: string;
  lat: number;
  lng: number;
  displayName: string;
}

export async function searchPlacesNominatim(query: string): Promise<GeocodedPlace[]> {
  const q = query.trim();
  if (!q) return [];
  const fetchNom = async (countryBias: boolean) => {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&addressdetails=1&limit=5${
      countryBias ? '&countrycodes=in' : ''
    }`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return [];
    return (await res.json()) as any[];
  };
  try {
    let rows = await fetchNom(true);
    if (!rows || rows.length === 0) rows = await fetchNom(false);
    return (rows || []).map((r) => {
      const addr = r.address || {};
      const city = addr.city || addr.town || addr.village || addr.county || r.name || q;
      const state = addr.state || '';
      const country = addr.country || '';
      return {
        name: r.name || q,
        city,
        state,
        country,
        lat: Number(r.lat),
        lng: Number(r.lon),
        displayName: [r.name, city !== r.name ? city : '', state, country].filter(Boolean).join(', '),
      };
    });
  } catch {
    return [];
  }
}

export async function geocodeDestination(
  destination: string
): Promise<{ lat: number; lng: number } | null> {
  const places = await searchPlacesNominatim(destination);
  if (places.length > 0) {
    return { lat: places[0].lat, lng: places[0].lng };
  }
  try {
    const query = encodeURIComponent(destination.split(',')[0].trim());
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=1&language=en&format=json`
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      return { lat: data.results[0].latitude, lng: data.results[0].longitude };
    }
  } catch {
    // ignore
  }
  return null;
}

function wmoToCondition(code: number): { condition: string; icon: 'sun' | 'cloud-sun' | 'rain' } {
  if (code <= 1) return { condition: 'Sunny', icon: 'sun' };
  if (code <= 3) return { condition: 'Partly Cloudy', icon: 'cloud-sun' };
  if (code >= 51) return { condition: 'Light Rain', icon: 'rain' };
  return { condition: 'Clear Breeze', icon: 'cloud-sun' };
}

export async function fetchWeatherForTrip(
  destination: string,
  dates: string,
  numDays: number
): Promise<WeatherCardData[]> {
  const start = parseStartDate(dates);
  const labels = buildDayLabels(dates, numDays);
  const coords = await geocodeDestination(destination);
  if (!coords) {
    return labels.map((dayLabel) => ({
      dayLabel,
      condition: 'Forecast not available yet',
      temp: '--°',
      icon: 'cloud-sun',
    }));
  }

  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}&daily=weathercode,temperature_2m_max&timezone=auto&forecast_days=16`
    );
    if (!res.ok) throw new Error('Weather error');
    const data = await res.json();
    const apiDates: string[] = data.daily?.time || [];
    const temps: number[] = data.daily?.temperature_2m_max || [];
    const codes: number[] = data.daily?.weathercode || [];

    return labels.map((dayLabel, i) => {
      const targetStr = formatDate(addDays(start, i));
      const idx = apiDates.indexOf(targetStr);
      if (idx === -1 || temps[idx] === undefined) {
        return {
          dayLabel,
          condition: 'Forecast not available yet',
          temp: '--°',
          icon: 'cloud-sun',
        };
      }
      const { condition, icon } = wmoToCondition(codes[idx] ?? 2);
      const temp = `${Math.round(temps[idx])}°`;
      return { dayLabel, condition, temp, icon };
    });
  } catch {
    return labels.map((dayLabel) => ({
      dayLabel,
      condition: 'Forecast not available yet',
      temp: '--°',
      icon: 'cloud-sun',
    }));
  }
}

const IMG_CACHE_KEY = 'voyago_img_cache_v3';

const REJECTED_IMAGE_PATTERNS = [
  '.svg',
  'map',
  'logo',
  'flag',
  'coat_of_arms',
  'icon',
  'diagram',
  'harry_potter',
  'philosopher%27s_stone',
  'poster',
  'album',
  'book_cover',
];

function isValidPlacePhotoUrl(url: string | null): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return !REJECTED_IMAGE_PATTERNS.some((p) => lower.includes(p));
}

export function normalizePlaceTitle(title: string): string {
  return title.replace(/Philosopher['’]s\s+Stone\s+(Path|Walk)/gi, "Philosopher's Path").trim();
}

function getCachedImage(key: string): string | null | undefined {
  try {
    const cache = JSON.parse(localStorage.getItem(IMG_CACHE_KEY) || '{}');
    return key in cache ? cache[key] : undefined;
  } catch {
    return undefined;
  }
}

function setCachedImage(key: string, url: string | null) {
  try {
    const cache = JSON.parse(localStorage.getItem(IMG_CACHE_KEY) || '{}');
    cache[key] = url;
    localStorage.setItem(IMG_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore
  }
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchWikiRestSummaryImage(title: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const src = data?.thumbnail?.source || data?.originalimage?.source || null;
    return isValidPlacePhotoUrl(src) ? src : null;
  } catch {
    return null;
  }
}

async function fetchWikiSearchImage(query: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        query
      )}&gsrlimit=1&prop=pageimages&format=json&pithumbsize=500&origin=*`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const pages = data?.query?.pages;
    if (!pages) return null;
    const firstKey = Object.keys(pages)[0];
    const src = pages[firstKey]?.thumbnail?.source || null;
    return isValidPlacePhotoUrl(src) ? src : null;
  } catch {
    return null;
  }
}

export async function fetchPlacePhoto(placeName: string, city?: string): Promise<string | null> {
  const cleanPlace = normalizePlaceTitle(placeName);
  const cleanCity = city ? city.split(',')[0].trim() : '';
  const cacheKey = cleanCity ? `${cleanPlace}, ${cleanCity}` : cleanPlace;

  const cached = getCachedImage(cacheKey);
  if (typeof cached === 'string' && cached.length > 0 && isValidPlacePhotoUrl(cached)) {
    return cached;
  }

  let src = await fetchWikiRestSummaryImage(cleanPlace);
  if (!src && cleanCity) {
    src = await fetchWikiSearchImage(`${cleanPlace} ${cleanCity}`);
  }
  if (!src) {
    src = await fetchWikiSearchImage(cleanPlace);
  }

  if (src) setCachedImage(cacheKey, src);
  return src;
}
