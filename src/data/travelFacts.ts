export interface TravelFacts {
  plugType: string;
  voltage: string;
  currency: string;
  paymentTip: string;
  climateNote: string;
}

export const TRAVEL_FACTS: Record<string, TravelFacts> = {
  kyoto: {
    plugType: 'Type A/B',
    voltage: '100V',
    currency: 'JPY (¥)',
    paymentTip: 'ICOCA / Suica transit card & cash for temples',
    climateNote: 'Crisp mornings; pack layers',
  },
  tokyo: {
    plugType: 'Type A/B',
    voltage: '100V',
    currency: 'JPY (¥)',
    paymentTip: 'Suica / Pasmo transit card & contactless cards',
    climateNote: 'Cool evenings; comfortable walking shoes',
  },
  santorini: {
    plugType: 'Type C/F',
    voltage: '230V',
    currency: 'EUR (€)',
    paymentTip: 'Contactless card & small Euro cash for buses',
    climateNote: 'Cool and windy in winter; pack a windbreaker',
  },
  'amalfi-coast': {
    plugType: 'Type C/F/L',
    voltage: '230V',
    currency: 'EUR (€)',
    paymentTip: 'Contactless card & Euro coins for local buses',
    climateNote: 'Coastal breeze; sturdy shoes for cliffside steps',
  },
  lisbon: {
    plugType: 'Type C/F',
    voltage: '230V',
    currency: 'EUR (€)',
    paymentTip: 'Viva Viagem transit card & contactless cards',
    climateNote: 'Hilly cobblestone streets; grippy walking shoes',
  },
  paris: {
    plugType: 'Type C/E',
    voltage: '230V',
    currency: 'EUR (€)',
    paymentTip: 'Navigo Easy / contactless card',
    climateNote: 'Layered coat & scarf for riverside walks',
  },
  ubud: {
    plugType: 'Type C/F',
    voltage: '230V',
    currency: 'IDR (Rp)',
    paymentTip: 'Indonesian Rupiah cash for markets & warungs',
    climateNote: 'Warm & humid; breathable cotton & insect repellent',
  },
  goa: {
    plugType: 'Type C/D/M',
    voltage: '230V',
    currency: 'INR (₹)',
    paymentTip: 'UPI & cash for beach shacks',
    climateNote: 'Warm & sunny; sunscreen, sunglasses & hat',
  },
  jaipur: {
    plugType: 'Type C/D/M',
    voltage: '230V',
    currency: 'INR (₹)',
    paymentTip: 'UPI & small cash for bazaars and forts',
    climateNote: 'Sunny days, cool evenings; light layers',
  },
  manali: {
    plugType: 'Type C/D/M',
    voltage: '230V',
    currency: 'INR (₹)',
    paymentTip: 'UPI & cash (ATMs can be sparse in passes)',
    climateNote: 'Cold mountain air; thermal layers, gloves & beanie',
  },
};

export interface PackingItem {
  id: string;
  label: string;
  category: 'Documents' | 'Clothing' | 'Tech' | 'Health' | 'Misc';
  checked: boolean;
}

export function generatePackingList(
  destination: string,
  weather: Array<{ condition?: string }> = []
): PackingItem[] {
  const slug = destination.toLowerCase();
  const key = Object.keys(TRAVEL_FACTS).find((k) => slug.includes(k.replace('-', ' ')) || slug.includes(k));
  const facts = key ? TRAVEL_FACTS[key] : null;
  const hasRain = weather.some((w) => /rain|shower/i.test(w.condition || ''));

  const items: PackingItem[] = [
    { id: 'doc-1', label: 'Passport / Government ID & booking confirmations', category: 'Documents', checked: false },
    { id: 'doc-2', label: facts ? `Payment: ${facts.paymentTip}` : 'Cards & local cash', category: 'Documents', checked: false },
    { id: 'cloth-1', label: 'Comfortable walking shoes', category: 'Clothing', checked: false },
    { id: 'cloth-2', label: facts ? facts.climateNote : 'Weather-appropriate layered clothing', category: 'Clothing', checked: false },
    ...(hasRain
      ? [{ id: 'cloth-rain', label: 'Light rain jacket or compact umbrella', category: 'Clothing' as const, checked: false }]
      : []),
    {
      id: 'tech-1',
      label: facts ? `Power adapter (${facts.plugType}, ${facts.voltage}) & phone charger` : 'Universal power adapter & phone charger',
      category: 'Tech',
      checked: false,
    },
    { id: 'tech-2', label: 'Portable power bank', category: 'Tech', checked: false },
    { id: 'health-1', label: 'Personal medicines & basic first-aid kit', category: 'Health', checked: false },
    { id: 'misc-1', label: 'Reusable water bottle & daypack', category: 'Misc', checked: false },
  ];

  return items;
}
