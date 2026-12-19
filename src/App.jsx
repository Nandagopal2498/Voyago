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
  ChevronDown,
} from 'lucide-react';
import { Button, Chip, Card } from './components/ui';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer';
import { DestinationCard } from './components/DestinationCard';
import { DateRangePicker, getDefaultDateRange } from './components/DateRangePicker';
import { sanitizeDateRange, isInSeason, getToday, addDays, formatDateRange } from './lib/dateUtils';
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
  const { pendingTripConfig, setPendingTripConfig, recentlyViewed, clearRecentlyViewed } = useVoyagoStore();
  const [heroIdx, setHeroIdx] = useState(0);
  const [popularBestNowOnly, setPopularBestNowOnly] = useState(false);
  const [openFaq, setOpenFaq] = useState(-1);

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
  const [activeTemplate, setActiveTemplate] = useState('');

  useEffect(() => {
    if (heroPaused) return;
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % heroSlides.length), 6000);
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
                      {isOffSeasonForm && matchedDest && (
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#B45309] dark:text-[#FBBF24]">
                          <span>Off-season for {destination.split(',')[0]} ({matchedDest.bestTime} best)</span>
                          <button
                            type="button"
                            onClick={() => {
                              const base = getToday();
                              for (let offset = 1; offset <= 12; offset++) {
                                const cand = new Date(base.getFullYear(), base.getMonth() + offset, 10);
                                if (isInSeason(matchedDest.bestTime, cand)) {
                                  setDates(formatDateRange(cand, addDays(cand, Math.max(1, daysCount - 1))));
                                  break;
                                }
                              }
                            }}
                            className="underline text-[#005C55] dark:text-[#80D5CB] hover:opacity-80 cursor-pointer"
                          >
                            Switch to best month
                          </button>
                        </div>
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

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
          <div className="mb-5">
            <h2 className="font-heading font-bold text-xl">Quick-start templates</h2>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Pick a trip style to pre-fill travelers, budget, and pace in one tap.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { title: 'Weekend Getaway', desc: 'Short 2–3 day escape with slow mornings and zero rush.', travelers: 2, budget: 45000, style: 'Relaxed' },
              { title: 'Honeymoon', desc: 'Boutique stays, sunset cruises, and private dining.', travelers: 2, budget: 180000, style: 'Luxury' },
              { title: 'Backpacking', desc: 'Hostels, local transit passes, and street food trails.', travelers: 1, budget: 35000, style: 'Budget' },
              { title: 'Family Trip', desc: 'Kid-friendly parks, easy transfers, and balanced pacing.', travelers: 4, budget: 140000, style: 'Family' },
              { title: 'Solo Trip', desc: 'Walkable neighborhoods, cafés, and flexible cultural stops.', travelers: 1, budget: 75000, style: 'Cultural' },
            ].map((tpl) => (
              <Card
                key={tpl.title}
                onClick={() => {
                  setTravelers(tpl.travelers);
                  setBudget(tpl.budget);
                  setTravelStyle(tpl.style);
                  setActiveTemplate(tpl.title);
                  setTimeout(() => setActiveTemplate(''), 1200);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`p-4 flex flex-col justify-between gap-4 cursor-pointer hover:border-[#005C55]/50 hover:-translate-y-0.5 hover:shadow-md transition-all ${
                  activeTemplate === tpl.title ? 'ring-2 ring-[#005C55] border-[#005C55]' : ''
                }`}
              >
                <div className="space-y-1.5">
                  <h3 className="font-heading font-bold text-sm">{tpl.title}</h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">{tpl.desc}</p>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[var(--color-outline-subtle)]">
                  <span className="text-[var(--color-text-secondary)]">
                    {tpl.travelers} {tpl.travelers === 1 ? 'guest' : 'guests'}
                  </span>
                  <span className="tabular-nums font-semibold text-[#005C55] dark:text-[#80D5CB]">
                    {formatINR(tpl.budget)}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <h2 className="font-heading font-bold text-2xl">Popular destinations</h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">Tap any destination to explore local highlights or build an instant itinerary.</p>
            </div>
            <div className="flex items-center gap-3">
              <Chip
                selected={popularBestNowOnly}
                onClick={() => setPopularBestNowOnly((v) => !v)}
              >
                Best time now
              </Chip>
              <button type="button" onClick={() => navigate('/explore')} className="inline-flex items-center gap-1 text-xs font-semibold text-[#005C55] dark:text-[#80D5CB] hover:underline cursor-pointer">
                <span>View all destinations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {destinations
              .slice(0, 4)
              .filter((d) => !popularBestNowOnly || isInSeason(d.bestTime, getToday()))
              .map((dest) => (
                <DestinationCard
                  key={dest.slug}
                  dest={dest}
                  onClick={() => navigate(`/destination/${dest.slug}`)}
                />
              ))}
          </div>
        </section>

        {(() => {
          const popularSlugs = new Set(destinations.slice(0, 4).map((d) => d.slug));
          const recentList = recentlyViewed
            .filter((slug) => !popularSlugs.has(slug))
            .map((slug) => destinations.find((d) => d.slug === slug))
            .filter(Boolean);
          if (recentList.length === 0) return null;
          return (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading font-bold text-xl">Recently viewed</h2>
                <button
                  type="button"
                  onClick={clearRecentlyViewed}
                  className="text-xs font-medium text-[var(--color-text-secondary)] hover:text-[#BA1A1A] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55] rounded px-2 py-1"
                >
                  Clear
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {recentList.map((dest) => (
                  <DestinationCard
                    key={dest.slug}
                    dest={dest}
                    onClick={() => navigate(`/destination/${dest.slug}`)}
                  />
                ))}
              </div>
            </section>
          );
        })()}

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="mb-6">
            <h2 className="font-heading font-bold text-2xl">How Voyago works</h2>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">From rough idea to a shareable, map-backed itinerary in three quick steps.</p>
          </div>
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            <div className="hidden md:block absolute top-11 left-[16%] right-[16%] border-t-2 border-dashed border-[#005C55]/25 pointer-events-none" />
            {[
              { num: 1, step: 'Set your vibe', desc: 'Enter where you are headed, your dates, budget, and interests—no sign-up or account needed.', icon: SlidersHorizontal },
              { num: 2, step: 'Get a routed plan', desc: 'Voyago sequences morning, afternoon, and evening stops with realistic transit times and costs.', icon: RouteIcon },
              { num: 3, step: 'Tweak & share', desc: 'Ask the AI assistant to slow down a day or swap spots, then save locally or share via link.', icon: MessageSquare },
            ].map(({ num, step, desc, icon: Icon }) => (
              <Card key={step} className="relative z-10 p-6 space-y-3 h-full flex flex-col">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#005C55]/10 dark:bg-[#80D5CB]/15 text-[#005C55] dark:text-[#80D5CB] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="w-6 h-6 rounded-full bg-[#005C55] text-white text-xs font-bold flex items-center justify-center">
                    {num}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-base">{num}. {step}</h3>
                <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">{desc}</p>
              </Card>
            ))}
          </div>
        </section>

        <section id="faq" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-[800px] mx-auto">
            <div className="mb-5 text-center">
              <h2 className="font-heading font-bold text-2xl">Frequently asked questions</h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">Everything you need to know before planning your route.</p>
            </div>
            <div className="space-y-3">
              {[
                { q: 'Is it free?', a: 'Yes. Planning itineraries, viewing destination guides, exporting trips, and saving locally in your browser are completely free.' },
                { q: 'Do I need to log in?', a: 'No account or login is required. Your drafts, favourites, notes, and saved trips stay in this browser.' },
                { q: 'Where are trips saved?', a: 'Trips are saved locally in your browser storage (localStorage). You can also copy a shareable link or export a JSON backup on My Trips.' },
                { q: 'How accurate are prices?', a: 'All hotel rates, food prices, and entry costs in ₹ are planning estimates based on typical mid-range rates and exclude flights.' },
              ].map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <Card key={item.q} className="overflow-hidden transition-all duration-250">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55]"
                    >
                      <span className="font-heading font-bold text-sm">{item.q}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 text-[var(--color-text-secondary)] transition-transform duration-250 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    <div
                      className={`grid transition-all duration-250 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 pb-4 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                          {item.a}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16">
          <Card className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#005C55]/10 via-[var(--color-surface-card)] to-[#FD651E]/10 border-[#005C55]/20">
            <div className="space-y-1">
              <h2 className="font-heading font-bold text-xl">Ready for your next trip?</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Pick a destination, tune your ₹ budget, and get a day-by-day route in seconds.
              </p>
            </div>
            <Button
              onClick={() => {
                document.getElementById('planner-form')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group shrink-0"
            >
              <span>Plan my trip</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Card>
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
