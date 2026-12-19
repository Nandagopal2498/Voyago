import { getDefaultDateRange, getToday, addDays, parseFormattedDateRange } from '../lib/dateUtils';

export function getWeatherDays(dates) {
  const start = (dates && parseFormattedDateRange(dates)?.start) || getToday();
  const templates = [
    { condition: 'Sunny', temp: '23°', icon: 'sun' },
    { condition: 'Partly Cloudy', temp: '21°', icon: 'cloud-sun' },
    { condition: 'Clear Breeze', temp: '24°', icon: 'sun' },
    { condition: 'Light Shower', temp: '19°', icon: 'rain' },
  ];
  return templates.map((t, idx) => {
    const d = addDays(start, idx);
    const label = `Day ${idx + 1} - ${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}`;
    return { day: label, ...t };
  });
}

export const WEATHER_DAYS = getWeatherDays();

export const PACKING_ITEMS = [
  { id: 'p1', label: 'Passport / ID & booking confirmations', checked: false },
  { id: 'p2', label: 'Comfortable walking shoes', checked: false },
  { id: 'p3', label: 'Weather-appropriate layered clothing', checked: false },
  { id: 'p4', label: 'Portable power bank & universal charger', checked: false },
  { id: 'p5', label: 'Personal medicines & reusable water bottle', checked: false },
];

export const MAP_PINS = [
  { id: 1, day: 1, label: 'Fushimi Inari', x: 42, y: 74, color: '#005C55' },
  { id: 2, day: 1, label: 'Nishiki', x: 54, y: 42, color: '#005C55' },
  { id: 3, day: 1, label: 'Gion', x: 66, y: 54, color: '#005C55' },
  { id: 4, day: 2, label: 'Arashiyama', x: 26, y: 34, color: '#A73A00' },
  { id: 5, day: 2, label: 'Kinkaku-ji', x: 44, y: 16, color: '#A73A00' },
  { id: 6, day: 3, label: 'Kiyomizu-dera', x: 76, y: 68, color: '#0F766E' },
  { id: 7, day: 4, label: 'Uji Tea', x: 58, y: 86, color: '#7F4025' },
];

export function createInitialItinerary(tripConfig) {
  const destination = tripConfig?.destination || 'Kyoto, Japan';
  const dates = tripConfig?.dates || getDefaultDateRange().formatted;
  const travelers = tripConfig?.travelers || 2;
  const budget = tripConfig?.budget || 1500;
  const travelStyle = tripConfig?.travelStyle || 'Cultural';
  const interests = tripConfig?.interests?.length ? tripConfig.interests : ['Temples', 'Nature'];

  return {
    id: tripConfig?.id || Date.now().toString(),
    destination,
    dates,
    travelers,
    budget,
    travelStyle,
    interests,
    pace: 'Balanced',
    stayCost: 780,
    transportCost: 240,
    days: [
      {
        dayNumber: 1,
        title: 'Day 1: Southern & Central Kyoto',
        activities: [
          {
            id: 'd1-1',
            slot: 'Morning · 08:30 AM',
            title: 'Fushimi Inari Shrine',
            duration: '2h 00m',
            description: 'Walk the lower torii trail before crowds arrive.',
            price: 0,
            tips: 'Open 24h · Arrive before 8:30 AM for quiet photos.',
            travelNext: '15 min drive · 5.2 km',
            image:
              'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=400&q=80',
          },
          {
            id: 'd1-2',
            slot: 'Afternoon · 12:30 PM',
            title: 'Nishiki Market Lunch Walk',
            duration: '1h 45m',
            description: 'Try grilled yuba, tamagoyaki, and Uji matcha sweets.',
            price: 28,
            tips: 'Most stalls open 10:00 AM–5:00 PM · Bring cash.',
            travelNext: '14 min walk · 1.1 km',
            image:
              'https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=400&q=80',
          },
          {
            id: 'd1-3',
            slot: 'Evening · 06:00 PM',
            title: 'Gion Lantern Stroll & Dinner',
            duration: '2h 30m',
            description: 'Hanamikoji Street and riverside izakaya dinner.',
            price: 40,
            tips: 'Respect private alleys · Best at dusk around 6:15 PM.',
            travelNext: null,
            image:
              'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=400&q=80',
          },
        ],
      },
      {
        dayNumber: 2,
        title: 'Day 2: Arashiyama & Golden Pavilion',
        activities: [
          {
            id: 'd2-1',
            slot: 'Morning · 08:00 AM',
            title: 'Arashiyama Bamboo Grove',
            duration: '2h 00m',
            description: 'Early walk through towering bamboo and Tenryu-ji garden.',
            price: 12,
            tips: 'Tenryu-ji garden opens at 8:30 AM · ¥500 entry.',
            travelNext: '22 min tram · 7.4 km',
            image:
              'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=400&q=80',
          },
          {
            id: 'd2-2',
            slot: 'Afternoon · 01:00 PM',
            title: 'Kinkaku-ji (Golden Pavilion)',
            duration: '1h 30m',
            description: 'Iconic gold-leaf Zen temple overlooking Mirror Pond.',
            price: 10,
            tips: 'Last entry 4:30 PM · Sunny afternoon gives best reflection.',
            travelNext: '15 min walk · 1.2 km',
            image:
              'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=400&q=80',
          },
          {
            id: 'd2-3',
            slot: 'Evening · 05:30 PM',
            title: 'Pontocho Alley Ramen & Tea',
            duration: '2h 00m',
            description: 'Cozy lantern-lit alley dining along the Kamogawa River.',
            price: 35,
            tips: 'Many counter-only spots · Arrive before 6:30 PM.',
            travelNext: null,
            image:
              'https://images.unsplash.com/photo-1554797589-7241bb691973?auto=format&fit=crop&w=400&q=80',
          },
        ],
      },
      {
        dayNumber: 3,
        title: 'Day 3: Higashiyama & Philosopher’s Path',
        activities: [
          {
            id: 'd3-1',
            slot: 'Morning · 09:00 AM',
            title: 'Kiyomizu-dera & Sannenzaka',
            duration: '2h 30m',
            description: 'Wooden hillside stage with panoramic city views.',
            price: 10,
            tips: 'Opens 6:00 AM · Browse pottery shops on Ninenzaka.',
            travelNext: '18 min bus · 3.8 km',
            image:
              'https://images.unsplash.com/photo-1504198453319-5ce911bafcde?auto=format&fit=crop&w=400&q=80',
          },
          {
            id: 'd3-2',
            slot: 'Afternoon · 02:00 PM',
            title: 'Philosopher’s Path Canal Walk',
            duration: '1h 45m',
            description: 'Peaceful stone path lined with cherry trees and cafés.',
            price: 18,
            tips: 'Stop at Nanzen-ji aqueduct along the way.',
            travelNext: null,
            image:
              'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?auto=format&fit=crop&w=400&q=80',
          },
        ],
      },
      {
        dayNumber: 4,
        title: 'Day 4: Uji Tea & Departure',
        activities: [
          {
            id: 'd4-1',
            slot: 'Morning · 09:30 AM',
            title: 'Byodo-in Temple & Uji Matcha',
            duration: '2h 30m',
            description: 'UNESCO Phoenix Hall and riverside matcha tasting.',
            price: 25,
            tips: '20 min JR Nara Line from Kyoto Station.',
            travelNext: null,
            image:
              'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=400&q=80',
          },
        ],
      },
    ],
  };
}
