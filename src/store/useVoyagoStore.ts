import { create } from 'zustand';
import { Itinerary, ChatMessage } from '../types/voyago';
import { buildFallbackItinerary } from '../lib/ai';
import { getDefaultDateRange } from '../components/DateRangePicker';

const TRIPS_KEY = 'voyago_trips_v3';
const THEME_KEY = 'voyago_theme';

function loadTrips(): Itinerary[] {
  try {
    // Clear legacy pre-seeded trips once
    localStorage.removeItem('voyago_trips_v2');
    localStorage.removeItem('voyago_trips');
    const raw = localStorage.getItem(TRIPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface VoyagoState {
  dark: boolean;
  toggleDark: () => void;
  trips: Itinerary[];
  activeItinerary: Itinerary;
  setActiveItinerary: (itinerary: Itinerary) => void;
  saveTrip: (itinerary: Itinerary) => void;
  deleteTrip: (id: string) => void;
  clearAllTrips: () => void;
  favourites: string[];
  toggleFavourite: (slug: string) => void;
  recentlyViewed: string[];
  addRecentlyViewed: (slug: string) => void;
  clearRecentlyViewed: () => void;
  pendingTripConfig: {
    destination: string;
    dates: string;
    travelers: number;
    budget: number;
    travelStyle: string;
    interests: string[];
  } | null;
  setPendingTripConfig: (cfg: VoyagoState['pendingTripConfig']) => void;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  messages: ChatMessage[];
  addMessage: (msg: ChatMessage) => void;
}

export const useVoyagoStore = create<VoyagoState>((set, get) => ({
  dark: (() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  })(),
  toggleDark: () =>
    set((state) => {
      const next = !state.dark;
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', next);
      return { dark: next };
    }),
  trips: loadTrips(),
  activeItinerary:
    loadTrips()[0] ||
    buildFallbackItinerary({
      destination: 'Kyoto, Japan',
      dates: getDefaultDateRange().formatted,
      travelers: 2,
      budget: 120000,
      travelStyle: 'Cultural',
      interests: ['Temples', 'Nature'],
    }),
  setActiveItinerary: (itinerary) => set({ activeItinerary: itinerary }),
  saveTrip: (itinerary) => {
    if (
      !itinerary ||
      !Array.isArray(itinerary.days) ||
      itinerary.days.length === 0 ||
      itinerary.days.every((d) => !d.activities || d.activities.length === 0)
    ) {
      return;
    }
    const destKey = itinerary.destination.trim().toLowerCase();
    const dateKey = itinerary.dates.trim().toLowerCase();
    const filtered = get().trips.filter(
      (t) =>
        t.id !== itinerary.id &&
        !(t.destination.trim().toLowerCase() === destKey && t.dates.trim().toLowerCase() === dateKey)
    );
    const updated = [itinerary, ...filtered];
    set({ trips: updated, activeItinerary: itinerary });
    try {
      localStorage.setItem(TRIPS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  },
  deleteTrip: (id) => {
    const updated = get().trips.filter((t) => t.id !== id);
    set({ trips: updated });
    try {
      localStorage.setItem(TRIPS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  },
  clearAllTrips: () => {
    set({ trips: [] });
    try {
      localStorage.setItem(TRIPS_KEY, JSON.stringify([]));
    } catch {
      // ignore
    }
  },
  favourites: (() => {
    try {
      const raw = localStorage.getItem('voyago_favourites');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  })(),
  toggleFavourite: (slug) =>
    set((state) => {
      const next = state.favourites.includes(slug)
        ? state.favourites.filter((s) => s !== slug)
        : [...state.favourites, slug];
      try {
        localStorage.setItem('voyago_favourites', JSON.stringify(next));
      } catch {
        // ignore
      }
      return { favourites: next };
    }),
  recentlyViewed: (() => {
    try {
      const raw = localStorage.getItem('voyago_recent');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  })(),
  addRecentlyViewed: (slug) =>
    set((state) => {
      const next = [slug, ...state.recentlyViewed.filter((s) => s !== slug)].slice(0, 4);
      try {
        localStorage.setItem('voyago_recent', JSON.stringify(next));
      } catch {
        // ignore
      }
      return { recentlyViewed: next };
    }),
  clearRecentlyViewed: () => {
    try {
      localStorage.removeItem('voyago_recent');
    } catch {
      // ignore
    }
    set({ recentlyViewed: [] });
  },
  pendingTripConfig: (() => {
    try {
      const raw = localStorage.getItem('voyago_pending_trip');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })(),
  setPendingTripConfig: (cfg) => {
    try {
      if (cfg) localStorage.setItem('voyago_pending_trip', JSON.stringify(cfg));
      else localStorage.removeItem('voyago_pending_trip');
    } catch {
      // ignore
    }
    set({ pendingTripConfig: cfg });
  },
  chatOpen: false,
  setChatOpen: (open) => set({ chatOpen: open }),
  messages: [],
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
}));
