import { Itinerary, ItineraryDay } from '../types/voyago';
import destinations from '../data/destinations.json';
import {
  fetchWeatherForTrip,
  geocodeDestination,
  getDayCountFromDates,
  haversineKm,
  normalizePlaceTitle,
} from './externalApis';

export function buildFallbackItinerary(params: {
  destination: string;
  dates: string;
  travelers: number;
  budget: number;
  travelStyle: string;
  interests: string[];
}): Itinerary {
  const matched = destinations.find((d) =>
    d.name.toLowerCase().includes(params.destination.split(',')[0].toLowerCase())
  );

  const days: ItineraryDay[] = [
    {
      dayNumber: 1,
      title: `Day 1: Arrival & Iconic ${params.destination.split(',')[0]}`,
      activities: [
        {
          id: 'd1-1',
          slot: 'Morning · 08:30 AM',
          title: matched?.topPlaces[0]?.name || 'Historic Old Town Walk',
          duration: '2h 00m',
          description:
            matched?.topPlaces[0]?.description ||
            'Explore the iconic landmarks before midday crowds.',
          price: 0,
          tips: 'Arrive early for quiet photos and cooler temperatures.',
          travelNext: '15 min drive · 5.2 km',
          image:
            matched?.topPlaces[0]?.image ||
            'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=400&q=80',
        },
        {
          id: 'd1-2',
          slot: 'Afternoon · 12:30 PM',
          title: matched?.localFood[0]?.name || 'Local Market Lunch Walk',
          duration: '1h 45m',
          description:
            matched?.localFood[0]?.description ||
            'Sample regional street food and artisan snacks.',
          price: 1800,
          tips: 'Most stalls accept both cash and contactless cards.',
          travelNext: '14 min walk · 1.1 km',
          image:
            'https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=400&q=80',
        },
        {
          id: 'd1-3',
          slot: 'Evening · 06:00 PM',
          title: 'Lantern District Stroll & Dinner',
          duration: '2h 30m',
          description: 'Evening walk through heritage lanes and riverside dinner.',
          price: 3200,
          tips: 'Best experienced at dusk.',
          travelNext: null,
          image:
            matched?.heroImage ||
            'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=400&q=80',
        },
      ],
    },
    {
      dayNumber: 2,
      title: `Day 2: Nature & Views`,
      activities: [
        {
          id: 'd2-1',
          slot: 'Morning · 08:00 AM',
          title: matched?.topPlaces[1]?.name || 'Scenic Morning Trail',
          duration: '2h 00m',
          description:
            matched?.topPlaces[1]?.description ||
            'Peaceful morning walk through lush scenery.',
          price: 900,
          tips: 'Wear comfortable walking shoes.',
          travelNext: '20 min transit · 6.5 km',
          image:
            matched?.topPlaces[1]?.image ||
            'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=400&q=80',
        },
        {
          id: 'd2-2',
          slot: 'Afternoon · 01:00 PM',
          title: matched?.topPlaces[2]?.name || 'Heritage Pavilion',
          duration: '1h 30m',
          description:
            matched?.topPlaces[2]?.description ||
            'Architectural landmark with garden views.',
          price: 850,
          tips: 'Afternoon light is ideal for photography.',
          travelNext: null,
          image:
            matched?.topPlaces[2]?.image ||
            'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=400&q=80',
        },
      ],
    },
    {
      dayNumber: 3,
      title: 'Day 3: Culture & Hidden Gems',
      activities: [
        {
          id: 'd3-1',
          slot: 'Morning · 09:30 AM',
          title: 'Artisan Quarter & Café Hop',
          duration: '2h 30m',
          description: 'Independent galleries, craft shops, and specialty coffee.',
          price: 1200,
          tips: 'Check local studio opening hours.',
          travelNext: null,
          image:
            'https://images.unsplash.com/photo-1504198453319-5ce911bafcde?auto=format&fit=crop&w=400&q=80',
        },
      ],
    },
    {
      dayNumber: 4,
      title: 'Day 4: Farewell & Local Treats',
      activities: [
        {
          id: 'd4-1',
          slot: 'Morning · 09:30 AM',
          title: matched?.localFood[1]?.name || 'Farewell Brunch & Souvenirs',
          duration: '2h 00m',
          description:
            matched?.localFood[1]?.description ||
            'Relaxed morning meal before heading to the station.',
          price: 1500,
          tips: 'Keep extra time for transit.',
          travelNext: null,
          image:
            'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=400&q=80',
        },
      ],
    },
  ];

  return {
    id: Date.now().toString(),
    destination: params.destination,
    dates: params.dates,
    travelers: params.travelers,
    budget: params.budget,
    travelStyle: params.travelStyle,
    interests: params.interests,
    pace: 'Balanced',
    stayCost: Math.round(params.budget * 0.48),
    transportCost: Math.round(params.budget * 0.16),
    image:
      matched?.heroImage ||
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
    days,
    createdAt: new Date().toISOString(),
  };
}

async function parseSlotMinutes(slot: string): number {
  const m = slot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return 9999;
  let h = Number(m[1]);
  const min = Number(m[2]);
  const ampm = m[3].toUpperCase();
  if (ampm === 'PM' && h !== 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

async function postGeminiAttempt(
  model: string,
  prompt: string,
  geminiKey: string,
  externalSignal?: AbortSignal
): Promise<Response> {
  const ac = new AbortController();
  const onAbort = () => ac.abort();
  externalSignal?.addEventListener('abort', onAbort);
  const tid = setTimeout(() => ac.abort(), 20000);
  try {
    return await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ac.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );
  } finally {
    clearTimeout(tid);
    externalSignal?.removeEventListener('abort', onAbort);
  }
}

async function callGemini(
  prompt: string,
  geminiKey: string,
  signal?: AbortSignal
): Promise<Response> {
  const primary = 'gemini-2.5-flash';
  const fallback = 'gemini-2.5-flash-lite';
  const delays = [1500, 3000];
  let lastRes: Response | null = null;

  // 2 attempts on lighter primary model with 1s and 2s delays
  for (let i = 0; i < 2; i++) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    try {
      const res = await postGeminiAttempt(primary, prompt, geminiKey, signal);
      lastRes = res;
      if (res.ok) return res;
      if (res.status !== 503 && res.status !== 429 && res.status !== 404) return res;
    } catch (err) {
      if (signal?.aborted) throw err;
    }
    if (i === 0) {
      await new Promise((r) => setTimeout(r, delays[0]));
    } else {
      await new Promise((r) => setTimeout(r, delays[1]));
    }
  }

  // Fallback model once
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  const fbRes = await postGeminiAttempt(fallback, prompt, geminiKey, signal);
  lastRes = fbRes;
  if (fbRes.ok || !lastRes) return fbRes;
  return lastRes;
}

const ITINERARY_CACHE_KEY = 'voyago_itinerary_cache_v1';

export async function generateItineraryWithAI(
  params: {
    destination: string;
    dates: string;
    travelers: number;
    budget: number;
    travelStyle: string;
    interests: string[];
  },
  onProgress?: (pct: number) => void,
  externalSignal?: AbortSignal
): Promise<{ itinerary: Itinerary }> {
  const geminiKey = import.meta.env.GEMINI_API_KEY;
  const numDays = getDayCountFromDates(params.dates);
  const cacheKey = `${params.destination.trim().toLowerCase()}::${numDays}::${params.travelStyle.toLowerCase()}`;

  try {
    const cache = JSON.parse(localStorage.getItem(ITINERARY_CACHE_KEY) || '{}');
    if (cache[cacheKey] && Array.isArray(cache[cacheKey].days)) {
      onProgress?.(100);
      return {
        itinerary: {
          ...cache[cacheKey],
          id: Date.now().toString(),
          dates: params.dates,
          travelers: params.travelers,
          budget: params.budget,
        },
      };
    }
  } catch {
    // ignore cache read errors
  }

  if (!geminiKey || !String(geminiKey).trim()) {
    throw new Error('Missing GEMINI_API_KEY');
  }

  onProgress?.(25);

  const prompt = `JSON only: ${numDays}-day itinerary for ${params.destination} (${params.dates}), ${params.travelers} travelers, budget ₹${params.budget}, style ${params.travelStyle}, interests ${params.interests.join(', ')}.
Rules:
- 3-4 real places per day within 40 km of ${params.destination} (official place name only in "title").
- Short 1-sentence descriptions.
- All prices as plain INR numbers within ₹${params.budget}.
- Include lat, lng for every stop.
Schema: { "days": [{ "dayNumber": 1, "title": "...", "activities": [{ "id": "d1-1", "slot": "Morning · 09:00 AM", "title": "...", "duration": "1h 30m", "description": "...", "price": 0, "tips": "...", "travelNext": "15 min", "lat": 0, "lng": 0 }] }] }`;

  let parsedDays: ItineraryDay[] | null = null;

  try {
    const res = await callGemini(prompt, geminiKey, externalSignal);
    if (res.status === 429 || res.status === 503) throw new Error('Rate limit reached');
    if (!res.ok) throw new Error('Network error');
    onProgress?.(60);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    let parsed: { days?: ItineraryDay[] };
    try {
      parsed = JSON.parse(text);
    } catch {
      const stripped = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      try {
        parsed = JSON.parse(stripped);
      } catch {
        throw new Error('Invalid response');
      }
    }
    if (!Array.isArray(parsed.days) || parsed.days.length === 0) {
      throw new Error('Invalid response');
    }
    parsedDays = parsed.days;
    onProgress?.(90);
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw externalSignal?.aborted ? err : new Error('Network error');
    }
    if (err instanceof Error && err.message === 'Rate limit reached') {
      const fb = buildFallbackItinerary(params);
      fb.days = fb.days.slice(0, numDays);
      fb.weather = await fetchWeatherForTrip(params.destination, params.dates, fb.days.length);
      onProgress?.(100);
      return { itinerary: fb };
    }
    if (err instanceof Error && ['Network error', 'Invalid response', 'Missing GEMINI_API_KEY'].includes(err.message)) {
      throw err;
    }
    throw new Error('Network error');
  }

  if (!parsedDays) throw new Error('Invalid response');

  const cityCenter = await geocodeDestination(params.destination);

  // Filter <= 40 km and sort chronologically by slot time within each day
  const enrichedDays: ItineraryDay[] = parsedDays.map((day, dIdx) => {
    let acts = (day.activities || []).filter((act) => {
      if (!cityCenter || typeof act.lat !== 'number' || typeof act.lng !== 'number') return true;
      return haversineKm(cityCenter.lat, cityCenter.lng, act.lat, act.lng) <= 40;
    });
    if (acts.length === 0) acts = day.activities || [];

    acts = [...acts].sort((a, b) => parseSlotMinutes(a.slot || '') - parseSlotMinutes(b.slot || ''));

    return {
      dayNumber: day.dayNumber || dIdx + 1,
      title: day.title || `Day ${dIdx + 1}`,
      activities: acts.map((act, aIdx) => {
        const isLast = aIdx === acts.length - 1;
        const cleanNext =
          isLast
            ? null
            : !act.travelNext || act.travelNext.toLowerCase().includes('end of day')
            ? '15 min transit'
            : act.travelNext;
        return {
          ...act,
          title: normalizePlaceTitle(act.title || ''),
          id: act.id || `d${dIdx + 1}-${aIdx + 1}`,
          price: Number(act.price) || 0,
          travelNext: cleanNext,
          image: act.image || null,
        };
      }),
    };
  });

  const weather = await fetchWeatherForTrip(params.destination, params.dates, enrichedDays.length);
  onProgress?.(100);

  const finalItinerary: Itinerary = {
    id: Date.now().toString(),
    destination: params.destination,
    dates: params.dates,
    travelers: params.travelers,
    budget: params.budget,
    travelStyle: params.travelStyle,
    interests: params.interests,
    pace: 'Balanced',
    stayCost: Math.round(params.budget * 0.3),
    transportCost: Math.round(params.budget * 0.15),
    image: enrichedDays[0]?.activities[0]?.image || '',
    days: enrichedDays,
    weather,
    createdAt: new Date().toISOString(),
  };

  try {
    const cache = JSON.parse(localStorage.getItem(ITINERARY_CACHE_KEY) || '{}');
    cache[cacheKey] = finalItinerary;
    localStorage.setItem(ITINERARY_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore cache write errors
  }

  return { itinerary: finalItinerary };
}

export async function sendChatWithAI(
  message: string,
  currentItinerary: Itinerary
): Promise<{ reply: string; updatedDays?: ItineraryDay[]; isError?: boolean }> {
  const geminiKey = import.meta.env.GEMINI_API_KEY;

  if (!geminiKey || !String(geminiKey).trim()) {
    return {
      reply: "Couldn't update right now, please try again",
      isError: true,
    };
  }

  const prompt = `You are Voyago AI, a live itinerary editor for ${currentItinerary.destination}.
Current itinerary JSON:
${JSON.stringify({ destination: currentItinerary.destination, budget: currentItinerary.budget, days: currentItinerary.days })}

User request: "${message}"

Rules:
- Mention ONLY places in ${currentItinerary.destination}.
- If the user sends a greeting (hi, hello, thanks) or asks a general question, reply warmly and concisely WITHOUT changing "days" (set "days": null).
- Only return an updated "days" array when the user explicitly asks to edit/modify the itinerary.
- All prices must be in Indian Rupees (₹) as plain numbers.
- Return ONLY valid JSON with keys:
  "reply": short 1-2 sentence reply mentioning only places in ${currentItinerary.destination}
  "days": null (if no edit requested) OR the full updated days array.`;

  try {
    const res = await callGemini(prompt, geminiKey);
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(text);
    if (!parsed.reply) {
      throw new Error('Invalid response');
    }
    return {
      reply: parsed.reply,
      updatedDays: Array.isArray(parsed.days) ? parsed.days : undefined,
    };
  } catch {
    return { reply: "Couldn't update right now, please try again", isError: true };
  }
}
