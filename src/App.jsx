import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import {
  Compass,
  Sparkles,
  Search,
  Calendar,
  Minus,
  Plus,
  Umbrella,
  Mountain,
  Martini,
  Landmark,
  ShoppingBag,
  Trees,
  ArrowRight,
  SlidersHorizontal,
  Route as RouteIcon,
  MessageSquare,
  X,
} from 'lucide-react';
import { Button, Chip, Card } from './components/ui';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer';
import { DestinationCard } from './components/DestinationCard';
import { DateRangePicker, getDefaultDateRange } from './components/DateRangePicker';
import { sanitizeDateRange } from './lib/dateUtils';
import { getDayCountFromDates } from './lib/externalApis';
import { FloatingAIChat } from './components/FloatingAIChat';
import { PlanningScreen } from './components/PlanningScreen';
import { ItineraryPage } from './components/ItineraryPage';
import { ExplorePage } from './pages/ExplorePage';
import { DestinationDetailsPage } from './pages/DestinationDetailsPage';
import { MyTripsPage } from './pages/MyTripsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { GenerationFailedPage } from './pages/GenerationFailedPage';
import { useVoyagoStore } from './store/useVoyagoStore';
import { formatINR } from './lib/format';
import { generateItineraryWithAI } from './lib/ai';
import destinations from './data/destinations.json';

const TRAVEL_STYLES = ['Relaxed', 'Adventure', 'Cultural', 'Foodie', 'Family', 'Luxury', 'Budget'];
const DESTINATION_SUGGESTIONS = [
  'Kyoto, Japan',
  'Amalfi Coast, Italy',
  'Ubud, Bali',
  'Lisbon, Portugal',
  'Goa, India',
  'Jaipur, India',
  'Vijayawada, India',
  'Manali, India',
  'Tokyo, Japan',
  'Paris, France',
];
const INTERESTS = [
  { label: 'Beaches', icon: Umbrella },
  { label: 'Mountains', icon: Mountain },
  { label: 'Nightlife', icon: Martini },
  { label: 'Temples', icon: Landmark },
  { label: 'Shopping', icon: ShoppingBag },
  { label: 'Nature', icon: Trees },
];

function HomePage() {
  const navigate = useNavigate();
  const { pendingTripConfig, setPendingTripConfig, recentlyViewed } = useVoyagoStore();
  const [heroIdx, setHeroIdx] = useState(0);

  const heroSlides = ['goa', 'amalfi-coast', 'jaipur']
    .map((slug) => destinations.find((d) => d.slug === slug))
    .filter(Boolean)
    .map((d) => ({
      name: d.name,
      subtitle: `${d.daysCount} days · Est. ${formatINR(d.estimatedCost)} per trip · Best ${d.bestTime}`,
      badge: 'Featured',
      image: d.heroImage,
      budget: d.estimatedCost,
      style: 'Relaxed',
    }));

  const [heroPaused, setHeroPaused] = useState(false);
  const [shareFeedback, setShareFeedback] = useState('');

  useEffect(() => {
    if (heroPaused) return;
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % heroSlides.length), 5000);
    return () => clearInterval(t);
  }, [heroPaused]);

  const [destination, setDestination] = useState(
    () => pendingTripConfig?.destination || 'Kyoto, Japan'
  );
  const [startingCity, setStartingCity] = useState('Bengaluru, India');
  const [dates, setDates] = useState(
    () => sanitizeDateRange(pendingTripConfig?.dates).formatted
  );
  const [travelers, setTravelers] = useState(() => pendingTripConfig?.travelers || 2);
  const [budget, setBudget] = useState(() =>
    pendingTripConfig?.budget && pendingTripConfig.budget >= 15000
      ? pendingTripConfig.budget
      : 120000
  );
  const [travelStyle, setTravelStyle] = useState(
    () => pendingTripConfig?.travelStyle || 'Cultural'
  );
  const [selectedInterests, setSelectedInterests] = useState(
    () => pendingTripConfig?.interests || ['Temples', 'Nature']
  );
  const [formError, setFormError] = useState('');
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);

  const filteredDestinations = DESTINATION_SUGGESTIONS.filter((d) =>
    d.toLowerCase().includes(destination.trim().toLowerCase())
  ).slice(0, 5);

  const isFormValid =
    destination.trim().length > 0 && dates.trim().length > 0 && travelers >= 1 && budget >= 8000;

  const daysCount = getDayCountFromDates(dates);
  const nightsCount = Math.max(1, daysCount - 1);
  const matchedDest = destinations.find((d) =>
    destination.toLowerCase().includes(d.name.split(',')[0].toLowerCase())
  );
  const minStayPerNight = matchedDest?.stays?.[0]?.pricePerNight || 2500;
  const minRealisticBudget =
    minStayPerNight * nightsCount + 1200 * travelers * daysCount + 400 * travelers * daysCount;

  const toggleInterest = (label) => {
    setSelectedInterests((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handlePlanTrip = (e) => {
    e.preventDefault();
    console.log('Plan my trip clicked:', {
      destination,
      dates,
      travelers,
      budget,
      travelStyle,
      selectedInterests,
    });
    if (!destination.trim()) {
      setFormError('Please enter a destination to continue.');
      return;
    }
    if (!dates.trim()) {
      setFormError('Please select your travel dates to continue.');
      return;
    }
    if (travelers < 1) {
      setFormError('Please select at least 1 traveler.');
      return;
    }
    if (budget < 8000) {
      setFormError('Budget must be at least ₹8,000.');
      return;
    }
    setFormError('');
    setPendingTripConfig({
      destination: destination.trim(),
      dates: dates.trim(),
      travelers,
      budget,
      travelStyle,
      interests: selectedInterests,
    });
    navigate('/planning');
  };

  const sliderPercent = ((budget - 8000) / (1200000 - 8000)) * 100;

  const isOffSeasonForm = (() => {
    if (!matchedDest?.bestTime) return false;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dateMon = months.find((m) => dates.includes(m));
    if (!dateMon) return false;
    const mIdx = months.indexOf(dateMon);
    const best = matchedDest.bestTime;
    if (best.includes(dateMon)) return false;
    const rangeMatches = [...best.matchAll(/([A-Za-z]{3})\s*[–-]\s*([A-Za-z]{3})/g)];
    if (rangeMatches.length === 0) return false;
    return !rangeMatches.some(([, s, e]) => {
      const si = months.indexOf(s);
      const ei = months.indexOf(e);
      if (si === -1 || ei === -1) return false;
      return si <= ei ? mIdx >= si && mIdx <= ei : mIdx >= si || mIdx <= ei;
    });
  })();

  const handleSurpriseMe = () => {
    const pick = destinations[Math.floor(Math.random() * destinations.length)];
    setDestination(pick.name);
    setBudget(pick.estimatedCost);
    setTravelers(2);
    setFormError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <Navbar />

      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-12 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-6 animate-fade-in-up">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-surface-container)] text-[var(--color-text-secondary)] text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5 text-[#A73A00] dark:text-[#FD651E]" />
                <span>Instant AI itinerary · No login required</span>
              </div>

              <div className="space-y-3">
                <h1 className="font-heading font-bold text-4xl sm:text-[44px] leading-[1.12] tracking-tight">
                  Plan your next
                  <br />
                  trip in seconds.
                </h1>
                <p className="text-[15px] leading-relaxed text-[var(--color-text-secondary)] max-w-xl">
                  Pick a destination, tune your budget and pace, and get a day-by-day route saved right in your browser.
                </p>
              </div>

              <Card id="planner-form" className="p-5 sm:p-6 overflow-visible">
                <form onSubmit={handlePlanTrip} className="space-y-5">
                  <div>
                    <label htmlFor="destination-input" className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                      Destination
                    </label>
                    <div className="relative">
                      <Search className="w-4 h-4 text-[var(--color-outline)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="destination-input"
                        type="text"
                        value={destination}
                        onFocus={() => setShowDestSuggestions(true)}
                        onBlur={() => setTimeout(() => setShowDestSuggestions(false), 150)}
                        onChange={(e) => {
                          setDestination(e.target.value);
                          setShowDestSuggestions(true);
                        }}
                        placeholder="Where do you want to go?"
                        autoComplete="off"
                        className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] text-sm focus:outline-none focus:border-[#005C55]"
                      />
                      {destination && (
                        <button
                          type="button"
                          onClick={() => {
                            setDestination('');
                            setShowDestSuggestions(true);
                          }}
                          aria-label="Clear destination"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-outline)] hover:text-[var(--color-text-primary)] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                      {showDestSuggestions && filteredDestinations.length > 0 && (
                        <ul className="absolute left-0 right-0 top-full mt-1 z-40 rounded-xl bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] shadow-lg overflow-hidden py-1">
                          {filteredDestinations.map((item) => (
                            <li key={item}>
                              <button
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setDestination(item);
                                  setShowDestSuggestions(false);
                                  setFormError('');
                                }}
                                className="w-full text-left px-3.5 py-2 text-xs hover:bg-[var(--color-surface-container)] text-[var(--color-text-primary)] cursor-pointer flex items-center gap-2"
                              >
                                <Search className="w-3.5 h-3.5 text-[var(--color-outline)] shrink-0" />
                                <span>{item}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                    <div className="sm:col-span-5">
                      <span className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                        Dates
                      </span>
                      <DateRangePicker
                        value={dates}
                        onChange={(formatted) => setDates(formatted)}
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <span className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">Travelers</span>
                      <div className="flex items-center justify-between rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] px-2 py-1.5">
                        <button type="button" onClick={() => setTravelers((t) => Math.max(1, t - 1))} aria-label="Decrease travelers" className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[var(--color-surface-container)] cursor-pointer">
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono-num text-sm">{travelers}</span>
                        <button type="button" onClick={() => setTravelers((t) => Math.min(12, t + 1))} aria-label="Increase travelers" className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[var(--color-surface-container)] cursor-pointer">
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="sm:col-span-4 flex flex-col justify-between h-full pb-1">
                      <div className="flex items-center justify-between mb-2 gap-2">
                        <label htmlFor="budget-slider" className="text-xs font-medium text-[var(--color-text-secondary)]">
                          Budget <span className="text-[10px] opacity-75">(per trip)</span>
                        </label>
                        <div className="flex items-center gap-1">
                          <span className="tabular-nums text-xs text-[var(--color-text-secondary)]">₹</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={budget.toLocaleString('en-IN')}
                            aria-label="Budget amount in INR per trip"
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, '');
                              if (!digits) {
                                setBudget(8000);
                                return;
                              }
                              const val = Math.min(1200000, Number(digits));
                              setBudget(val);
                            }}
                            onBlur={() => setBudget((b) => Math.min(1200000, Math.max(8000, b)))}
                            className="w-24 text-right tabular-nums text-xs px-1.5 py-0.5 rounded border border-[var(--color-outline-subtle)] bg-[var(--color-surface)] focus:outline-none focus:border-[#005C55]"
                          />
                        </div>
                      </div>
                      <input
                        id="budget-slider"
                        type="range"
                        min={8000}
                        max={1200000}
                        step={1000}
                        value={budget}
                        onChange={(e) => setBudget(Number(e.target.value))}
                        style={{ background: `linear-gradient(to right, #005C55 ${sliderPercent}%, var(--color-surface-container) ${sliderPercent}%)` }}
                        className="voyago-slider w-full"
                      />
                      <div className="flex items-center justify-between tabular-nums text-[10px] text-[var(--color-outline)] mt-1">
                        <span>₹8,000</span>
                        <span>₹12,00,000</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[var(--color-text-secondary)] mb-2">Travel style</span>
                    <div className="flex flex-wrap gap-2">
                      {TRAVEL_STYLES.map((style) => (
                        <Chip key={style} selected={travelStyle === style} onClick={() => setTravelStyle(style)}>
                          {style}
                        </Chip>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[var(--color-text-secondary)] mb-2">Interests</span>
                    <div className="flex flex-wrap gap-2">
                      {INTERESTS.map(({ label, icon }) => (
                        <Chip key={label} icon={icon} selected={selectedInterests.includes(label)} onClick={() => toggleInterest(label)}>
                          {label}
                        </Chip>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p
                        className={`text-xs ${
                          formError || !isFormValid
                            ? 'text-[#BA1A1A] dark:text-[#FFB4AB] font-medium'
                            : 'text-[var(--color-text-secondary)]'
                        }`}
                      >
                        {formError
                          ? formError
                          : !destination.trim()
                          ? 'Enter a destination to continue'
                          : !dates.trim()
                          ? 'Select travel dates to continue'
                          : budget < minRealisticBudget
                          ? `Realistic minimum for ${destination.split(',')[0]} (${daysCount} days, ${travelers} ${
                              travelers === 1 ? 'traveler' : 'travelers'
                            }) is ${formatINR(minRealisticBudget)}.`
                          : (
                            <span>
                              Saved locally in your browser ·{' '}
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    const params = new URLSearchParams({
                                      destination,
                                      dates,
                                      travelers: String(travelers),
                                      budget: String(budget),
                                    });
                                    await navigator.clipboard.writeText(`${window.location.origin}/?${params.toString()}`);
                                    setShareFeedback('Link copied');
                                  } catch {
                                    setShareFeedback('Copy failed — copy URL from address bar');
                                  }
                                  setTimeout(() => setShareFeedback(''), 2500);
                                }}
                                className="underline hover:text-[#005C55] dark:hover:text-[#80D5CB] cursor-pointer"
                              >
                                {shareFeedback || 'Shareable link'}
                              </button>
                            </span>
                          )}
                      </p>
                      {isOffSeasonForm && (
                        <p className="text-[11px] font-medium text-[#B45309] dark:text-[#FBBF24]">
                          Off-season for {destination.split(',')[0]} ({matchedDest?.bestTime} best)
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="secondary" onClick={handleSurpriseMe} className="!px-4 !py-2.5 !text-xs">
                        <Sparkles className="w-3.5 h-3.5 text-[#A73A00] dark:text-[#FD651E]" />
                        <span>Surprise me</span>
                      </Button>
                      <Button type="submit">
                        <Sparkles className="w-4 h-4" />
                        <span>Plan my trip</span>
                      </Button>
                    </div>
                  </div>
                </form>
              </Card>
            </div>

            <div className="lg:col-span-5 lg:pt-12 animate-fade-in-up">
              {(() => {
                const slide = heroSlides[heroIdx];
                return (
                  <div
                    onClick={() => {
                      setDestination(slide.name);
                      setBudget(slide.budget);
                      setTravelStyle(slide.style);
                      setTravelers(2);
                      setFormError('');
                      document.getElementById('planner-form')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="relative rounded-3xl overflow-hidden shadow-xl aspect-[4/4.3] bg-[var(--color-surface-container)] cursor-pointer group"
                  >
                    {heroSlides.map((s, idx) => (
                      <img
                        key={s.name}
                        src={s.image}
                        alt={s.name}
                        className={`absolute inset-0 w-full h-full object-cover rounded-3xl transition-all duration-500 group-hover:scale-105 ${
                          idx === heroIdx ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                        }`}
                      />
                    ))}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 text-white space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FD651E] text-white text-[11px] font-semibold">
                          {slide.badge}
                        </span>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-white text-[11px] font-medium">
                          Load preset →
                        </span>
                      </div>
                      <h2 className="font-heading font-bold text-xl">{slide.name}</h2>
                      <p className="text-xs text-white/85 font-mono-num">{slide.subtitle}</p>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="font-heading font-bold text-2xl">Popular destinations</h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">Tap any destination to explore local highlights or build an instant itinerary.</p>
            </div>
            <button type="button" onClick={() => navigate('/explore')} className="inline-flex items-center gap-1 text-xs font-semibold text-[#005C55] dark:text-[#80D5CB] hover:underline cursor-pointer">
              <span>View all destinations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {destinations.slice(0, 4).map((dest) => (
              <DestinationCard
                key={dest.slug}
                dest={dest}
                onClick={() => navigate(`/destination/${dest.slug}`)}
              />
            ))}
          </div>
        </section>

        {recentlyViewed.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up">
            <h2 className="font-heading font-bold text-xl mb-4">Recently viewed</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {recentlyViewed
                .map((slug) => destinations.find((d) => d.slug === slug))
                .filter(Boolean)
                .map((dest) => (
                  <DestinationCard
                    key={dest.slug}
                    dest={dest}
                    onClick={() => navigate(`/destination/${dest.slug}`)}
                  />
                ))}
            </div>
          </section>
        )}

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20">
          <div className="mb-6">
            <h2 className="font-heading font-bold text-2xl">How Voyago works</h2>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">From rough idea to a shareable, map-backed itinerary in three quick steps.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {[
              { step: '1. Set your vibe', desc: 'Enter where you are headed, your dates, budget, and interests—no sign-up or account needed.', icon: SlidersHorizontal },
              { step: '2. Get a routed plan', desc: 'Voyago sequences morning, afternoon, and evening stops with realistic transit times and costs.', icon: RouteIcon },
              { step: '3. Tweak & share', desc: 'Ask the AI assistant to slow down a day or swap spots, then save locally or share via link.', icon: MessageSquare },
            ].map(({ step, desc, icon: Icon }) => (
              <Card key={step} className="p-6 space-y-3 h-full flex flex-col">
                <div className="w-9 h-9 rounded-xl bg-[#005C55]/10 dark:bg-[#80D5CB]/15 text-[#005C55] dark:text-[#80D5CB] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-heading font-bold text-base">{step}</h3>
                <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">{desc}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <Footer />

      <FloatingAIChat />
    </div>
  );
}

function PlanningRoute() {
  const navigate = useNavigate();
  const { pendingTripConfig, setPendingTripConfig, setActiveItinerary } = useVoyagoStore();
  const [isReady, setIsReady] = useState(false);
  const [progress, setProgress] = useState(25);
  const [attempt, setAttempt] = useState(0);
  const isLoadingRef = useRef(false);

  useEffect(() => {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;
    const ac = new AbortController();
    setIsReady(false);
    setProgress(25);
    const cfg = pendingTripConfig || {
      destination: 'Kyoto, Japan',
      dates: getDefaultDateRange().formatted,
      travelers: 2,
      budget: 120000,
      travelStyle: 'Cultural',
      interests: ['Temples', 'Nature'],
    };

    generateItineraryWithAI(
      cfg,
      (pct) => {
        if (!ac.signal.aborted) setProgress(pct);
      },
      ac.signal
    )
      .then(({ itinerary }) => {
        if (ac.signal.aborted) return;
        setActiveItinerary(itinerary);
        setProgress(100);
        setIsReady(true);
      })
      .catch((err) => {
        if (ac.signal.aborted) return;
        const errorType =
          err instanceof Error &&
          ['Rate limit reached', 'Network error', 'Invalid response', 'Missing GEMINI_API_KEY'].includes(err.message)
            ? err.message
            : 'Rate limit reached';
        navigate('/generation-failed', { state: { errorType } });
      })
      .finally(() => {
        isLoadingRef.current = false;
      });

    return () => {
      isLoadingRef.current = false;
      ac.abort();
    };
  }, [pendingTripConfig, setActiveItinerary, navigate, attempt]);

  return (
    <PlanningScreen
      tripConfig={pendingTripConfig}
      progress={progress}
      isReady={isReady}
      onRetry={() => setAttempt((a) => a + 1)}
      onCancel={() => {
        setPendingTripConfig(null);
        navigate('/', { replace: true });
      }}
      onComplete={() => navigate('/itinerary')}
    />
  );
}

function ItineraryRoute() {
  const navigate = useNavigate();
  const { activeItinerary, setActiveItinerary, saveTrip, trips, dark, toggleDark } = useVoyagoStore();

  return (
    <ItineraryPage
      itinerary={activeItinerary}
      onUpdateItinerary={setActiveItinerary}
      onSaveTrip={saveTrip}
      onRegenerate={() => navigate('/planning')}
      tripsCount={trips.length}
      dark={dark}
      onToggleDark={toggleDark}
      onNavigateHome={() => navigate('/')}
    />
  );
}

function SharedTripLoader() {
  const navigate = useNavigate();
  const { setActiveItinerary } = useVoyagoStore();
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const sharedTrip = params.get('trip') || params.get('share');
    if (sharedTrip) {
      try {
        const json = decodeURIComponent(escape(atob(sharedTrip)));
        const parsed = JSON.parse(json);
        if (parsed && parsed.destination && Array.isArray(parsed.days)) {
          setActiveItinerary(parsed);
          if (window.location.pathname !== '/itinerary') {
            navigate('/itinerary', { replace: true });
          }
        }
      } catch {
        // Ignore malformed share link
      }
    }
  }, [navigate, setActiveItinerary]);

  return null;
}

export default function App() {
  const { dark } = useVoyagoStore();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <BrowserRouter>
      <SharedTripLoader />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/planning" element={<PlanningRoute />} />
        <Route path="/itinerary" element={<ItineraryRoute />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/destination/:slug" element={<DestinationDetailsPage />} />
        <Route path="/trips" element={<MyTripsPage />} />
        <Route path="/generation-failed" element={<GenerationFailedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
