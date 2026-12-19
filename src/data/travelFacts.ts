export interface DestinationEssentials {
  emergency: Array<{ label: string; number: string }>;
  currencyTips: string[];
  phrases: Array<{ phrase: string; meaning: string }>;
}

export const DESTINATION_ESSENTIALS: Record<string, DestinationEssentials> = {
  kyoto: {
    emergency: [
      { label: 'Police', number: '110' },
      { label: 'Ambulance & Fire', number: '119' },
      { label: 'JNTO Visitor Hotline', number: '050-3816-2787' },
    ],
    currencyTips: [
      'Japanese Yen (JPY) is used everywhere.',
      '7-Eleven & Lawson ATMs accept international Visa/Mastercard.',
      'Keep ¥3,000–¥5,000 in cash for temple entry gates and market stalls.',
    ],
    phrases: [
      { phrase: 'Sumimasen', meaning: 'Excuse me / Sorry' },
      { phrase: 'Arigatou gozaimasu', meaning: 'Thank you' },
      { phrase: 'Kore wo kudasai', meaning: 'This one, please' },
    ],
  },
  tokyo: {
    emergency: [
      { label: 'Police', number: '110' },
      { label: 'Ambulance & Fire', number: '119' },
      { label: 'JNTO Visitor Hotline', number: '050-3816-2787' },
    ],
    currencyTips: [
      'Japanese Yen (JPY); load a Suica/Pasmo card for transit and convenience stores.',
      '7-Eleven & FamilyMart ATMs work reliably with international cards.',
      'Small ramen shops and shrines still prefer cash.',
    ],
    phrases: [
      { phrase: 'Sumimasen', meaning: 'Excuse me' },
      { phrase: 'Arigatou gozaimasu', meaning: 'Thank you' },
      { phrase: 'Eigo no menyuu wa arimasu ka?', meaning: 'Do you have an English menu?' },
    ],
  },
  'amalfi-coast': {
    emergency: [
      { label: 'EU Emergency', number: '112' },
      { label: 'Medical / Ambulance', number: '118' },
      { label: 'Coast Guard', number: '1530' },
    ],
    currencyTips: [
      'Euro (EUR); cards are widely accepted at hotels and restaurants.',
      'Keep €20–€40 in small bills for SITA bus tickets and lemon stands.',
      'Always choose to be charged in EUR at ATMs and card terminals.',
    ],
    phrases: [
      { phrase: 'Buongiorno', meaning: 'Good morning' },
      { phrase: 'Grazie mille', meaning: 'Thank you very much' },
      { phrase: 'Il conto, per favore', meaning: 'The bill, please' },
    ],
  },
  santorini: {
    emergency: [
      { label: 'EU Emergency', number: '112' },
      { label: 'Ambulance (EKAB)', number: '166' },
      { label: 'Tourist Police', number: '171' },
    ],
    currencyTips: [
      'Euro (EUR); contactless cards work almost everywhere.',
      'Carry Euro coins/small notes for KTEL buses and bakeries.',
      'Decline dynamic currency conversion and pay in EUR.',
    ],
    phrases: [
      { phrase: 'Kalimera', meaning: 'Good morning' },
      { phrase: 'Efharisto', meaning: 'Thank you' },
      { phrase: 'Parakalo', meaning: 'Please / You’re welcome' },
    ],
  },
  lisbon: {
    emergency: [
      { label: 'EU Emergency', number: '112' },
      { label: 'Health Line (SNS 24)', number: '808 24 24 24' },
      { label: 'Tourist Support', number: '800 296 296' },
    ],
    currencyTips: [
      'Euro (EUR); Multibanco ATMs do not charge extra local operator fees.',
      'Carry €10–€20 cash for vintage Tram 28 or small pastelarias.',
      'Always pay in EUR rather than INR at card machines.',
    ],
    phrases: [
      { phrase: 'Olá / Bom dia', meaning: 'Hello / Good morning' },
      { phrase: 'Obrigado / Obrigada', meaning: 'Thank you' },
      { phrase: 'A conta, por favor', meaning: 'The bill, please' },
    ],
  },
  paris: {
    emergency: [
      { label: 'EU Emergency', number: '112' },
      { label: 'Medical (SAMU)', number: '15' },
      { label: 'Police', number: '17' },
    ],
    currencyTips: [
      'Euro (EUR); contactless cards and Apple/Google Pay are accepted everywhere.',
      'Small bakeries may have a €5 card minimum—keep a few coins handy.',
      'Service is included by law; rounding up for great café service is optional.',
    ],
    phrases: [
      { phrase: 'Bonjour', meaning: 'Hello / Good day' },
      { phrase: 'Merci beaucoup', meaning: 'Thank you very much' },
      { phrase: "L'addition, s'il vous plaît", meaning: 'The bill, please' },
    ],
  },
  ubud: {
    emergency: [
      { label: 'National Emergency', number: '112' },
      { label: 'Police', number: '110' },
      { label: 'Ambulance', number: '118' },
    ],
    currencyTips: [
      'Indonesian Rupiah (IDR); use bank-branded ATMs inside supermarkets or banks.',
      'Carry cash for temple sarong rentals, markets, and small warungs.',
      'Count cash carefully as notes have many zeros.',
    ],
    phrases: [
      { phrase: 'Selamat pagi', meaning: 'Good morning' },
      { phrase: 'Terima kasih', meaning: 'Thank you' },
      { phrase: 'Berapa harganya?', meaning: 'How much is this?' },
    ],
  },
  goa: {
    emergency: [
      { label: 'National Emergency', number: '112' },
      { label: 'Ambulance', number: '108' },
      { label: 'Tourist Police', number: '0832-2420100' },
    ],
    currencyTips: [
      'Indian Rupee (₹); UPI (GPay/PhonePe) is accepted at almost every café and shack.',
      'Keep ₹500–₹1,500 cash for scooter parking and local markets.',
      'ATMs are plentiful in Panaji, Calangute, and Margao.',
    ],
    phrases: [
      { phrase: 'Dev boro dis dium', meaning: 'Good day (Konkani)' },
      { phrase: 'Dev boro korum', meaning: 'Thank you (Konkani)' },
      { phrase: 'Kitlo zalo?', meaning: 'How much is this?' },
    ],
  },
  jaipur: {
    emergency: [
      { label: 'National Emergency', number: '112' },
      { label: 'Ambulance', number: '108' },
      { label: 'Tourist Helpline', number: '1363' },
    ],
    currencyTips: [
      'Indian Rupee (₹); UPI works widely across shops, autos, and cafés.',
      'Keep small ₹10–₹100 notes for monument shoe-keeping and bazaar bargaining.',
      'Book official Rajasthan Tourism composite tickets online to skip queues.',
    ],
    phrases: [
      { phrase: 'Khamma Ghani', meaning: 'Respectful Rajasthani greeting' },
      { phrase: 'Dhanyavaad', meaning: 'Thank you' },
      { phrase: 'Yeh kitne ka hai?', meaning: 'How much does this cost?' },
    ],
  },
  manali: {
    emergency: [
      { label: 'National Emergency', number: '112' },
      { label: 'Ambulance', number: '108' },
      { label: 'District Control Room', number: '1077' },
    ],
    currencyTips: [
      'Indian Rupee (₹); UPI works in town, but network drops in high passes.',
      'Withdraw cash in Mall Road before heading toward Solang or Atal Tunnel.',
      'Carry small notes for local buses, cafés, and gear rentals.',
    ],
    phrases: [
      { phrase: 'Namaste', meaning: 'Hello / Greetings' },
      { phrase: 'Dhanyavaad / Shukriya', meaning: 'Thank you' },
      { phrase: 'Rasta kahan hai?', meaning: 'Which way is the road?' },
    ],
  },
};

export interface DestinationMeta {
  plugType: string;
  visaNote: string;
  timeZone: string;
  language: string;
  bestAirport: string;
}

export const DESTINATION_META: Record<string, DestinationMeta> = {
  kyoto: {
    plugType: 'Type A/B · 100V',
    visaNote: 'Japan Tourist Visa (sticker or eVisa required for Indian passport holders)',
    timeZone: 'JST (UTC+9)',
    language: 'Japanese (basic English in stations & hotels)',
    bestAirport: 'Kansai International (KIX) or Osaka Itami (ITM)',
  },
  tokyo: {
    plugType: 'Type A/B · 100V',
    visaNote: 'Japan Tourist Visa / eVisa required for Indian passport holders',
    timeZone: 'JST (UTC+9)',
    language: 'Japanese (English signage on transit)',
    bestAirport: 'Haneda (HND) or Narita (NRT)',
  },
  'amalfi-coast': {
    plugType: 'Type C/F/L · 230V',
    visaNote: 'Schengen Visa required for Indian passport holders',
    timeZone: 'CET/CEST (UTC+1 / UTC+2)',
    language: 'Italian (English widely understood in coastal towns)',
    bestAirport: 'Naples International (NAP) + ferry or transfer',
  },
  santorini: {
    plugType: 'Type C/F · 230V',
    visaNote: 'Schengen Visa required for Indian passport holders',
    timeZone: 'EET/EEST (UTC+2 / UTC+3)',
    language: 'Greek (English widely spoken)',
    bestAirport: 'Santorini Airport (JTR) or Athens (ATH) + ferry',
  },
  lisbon: {
    plugType: 'Type C/F · 230V',
    visaNote: 'Schengen Visa required for Indian passport holders',
    timeZone: 'WET/WEST (UTC+0 / UTC+1)',
    language: 'Portuguese (English widely spoken)',
    bestAirport: 'Humberto Delgado Airport (LIS)',
  },
  paris: {
    plugType: 'Type C/E · 230V',
    visaNote: 'Schengen Visa required for Indian passport holders',
    timeZone: 'CET/CEST (UTC+1 / UTC+2)',
    language: 'French (English spoken at museums & cafés)',
    bestAirport: 'Charles de Gaulle (CDG) or Orly (ORY)',
  },
  ubud: {
    plugType: 'Type C/F · 230V',
    visaNote: 'Visa on Arrival (e-VOA, ~₹2,700) available for Indian citizens',
    timeZone: 'WITA (UTC+8)',
    language: 'Indonesian / Balinese (English widely spoken)',
    bestAirport: 'Ngurah Rai International (DPS)',
  },
  goa: {
    plugType: 'Type C/D/M · 230V',
    visaNote: 'Domestic travel (no visa needed for Indian citizens)',
    timeZone: 'IST (UTC+5:30)',
    language: 'Konkani, English, Hindi & Marathi',
    bestAirport: 'Mopa (GOX) or Dabolim (GOI)',
  },
  jaipur: {
    plugType: 'Type C/D/M · 230V',
    visaNote: 'Domestic travel (no visa needed for Indian citizens)',
    timeZone: 'IST (UTC+5:30)',
    language: 'Hindi, Rajasthani & English',
    bestAirport: 'Jaipur International (JAI)',
  },
  manali: {
    plugType: 'Type C/D/M · 230V',
    visaNote: 'Domestic travel (carry ID for tunnel/pass permits)',
    timeZone: 'IST (UTC+5:30)',
    language: 'Hindi, Pahari & English',
    bestAirport: 'Bhuntar Kullu (KUU) or Chandigarh (IXC) + drive',
  },
};

export function getDestinationMeta(slug: string): DestinationMeta {
  return (
    DESTINATION_META[slug] || {
      plugType: 'Type C/A universal adapter recommended',
      visaNote: 'Check entry requirements for Indian passport holders before booking',
      timeZone: 'Local destination time',
      language: 'Local language & English',
      bestAirport: 'Nearest international or regional airport',
    }
  );
}

export function getDestinationEssentials(slug: string): DestinationEssentials {
  return (
    DESTINATION_ESSENTIALS[slug] || {
      emergency: [
        { label: 'Local Emergency', number: '112 / 911' },
        { label: 'Hotel / Host Desk', number: 'Keep saved offline' },
      ],
      currencyTips: [
        'Keep a backup card and small local cash for transit and markets.',
        'Notify your bank before international travel and pay in local currency.',
      ],
      phrases: [
        { phrase: 'Hello / Good morning', meaning: 'Polite local greeting' },
        { phrase: 'Thank you', meaning: 'Express gratitude' },
        { phrase: 'Excuse me', meaning: 'Ask for help politely' },
      ],
    }
  );
}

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
