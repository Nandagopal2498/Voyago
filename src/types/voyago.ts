export interface Activity {
  id: string;
  slot: string;
  title: string;
  duration: string;
  description: string;
  price: number;
  tips: string;
  travelNext: string | null;
  image: string | null;
  lat?: number;
  lng?: number;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  activities: Activity[];
}

export interface Itinerary {
  id: string;
  destination: string;
  dates: string;
  travelers: number;
  budget: number;
  travelStyle: string;
  interests: string[];
  pace: 'Relaxed' | 'Balanced' | 'Packed';
  stayCost: number;
  transportCost: number;
  image: string;
  days: ItineraryDay[];
  weather?: {
    dayLabel: string;
    condition: string;
    temp: string;
    icon: 'sun' | 'cloud-sun' | 'rain';
  }[];
  createdAt: string;
}

export interface DestinationPlace {
  name: string;
  description: string;
  image: string;
}

export interface DestinationFood {
  name: string;
  description: string;
  priceRange: string;
}

export interface DestinationStay {
  tier: 'Budget' | 'Mid-range' | 'Luxury';
  name: string;
  description: string;
  pricePerNight: number;
}

export interface DestinationGuide {
  slug: string;
  name: string;
  country: string;
  tagline: string;
  summary: string;
  estimatedCost: number;
  daysCount: number;
  bestTime: string;
  dailyBudgetRange: string;
  heroImage: string;
  topPlaces: DestinationPlace[];
  localFood: DestinationFood[];
  stays: DestinationStay[];
  gettingAround: string;
  safetyTips: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  changeTag?: string;
  canUndo?: boolean;
}
