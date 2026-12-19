import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Utensils,
  BedDouble,
  TrainFront,
  ShieldCheck,
  ArrowLeft,
  Heart,
  PhoneCall,
  Banknote,
  Languages,
  Share2,
  X,
  Sun,
  CloudSun,
  CloudRain,
  Plug,
  Clock,
  Plane,
  FileCheck2,
  Landmark,
  Check,
} from 'lucide-react';
import destinations from '../data/destinations.json';
import { DestinationGuide } from '../types/voyago';
import { formatINR } from '../lib/format';
import { isInSeason, getToday, getDefaultDateRange, addDays, formatDateRange } from '../lib/dateUtils';
import { fetchWeatherForTrip, WeatherCardData } from '../lib/externalApis';
import { getDestinationEssentials, getDestinationMeta } from '../data/travelFacts';
import { useVoyagoStore } from '../store/useVoyagoStore';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { FloatingAIChat } from '../components/FloatingAIChat';
import { DestinationCard } from '../components/DestinationCard';
import { Button, Card } from '../components/ui';

export function DestinationDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { setPendingTripConfig, addRecentlyViewed, favourites, toggleFavourite } = useVoyagoStore();

  const guide =
    (destinations as DestinationGuide[]).find((d) => d.slug === slug) ||
    (destinations as DestinationGuide[])[0];

  const isFav = guide ? favourites.includes(guide.slug) : false;
  const inSeason = guide ? isInSeason(guide.bestTime, getToday()) : true;
  const essentials = getDestinationEssentials(guide.slug);
  const meta = getDestinationMeta(guide.slug);

  const [weather7, setWeather7] = useState<WeatherCardData[]>([]);
  const [sampleDays, setSampleDays] = useState<3 | 4 | 5>(
    (guide.daysCount === 3 || guide.daysCount === 5 ? guide.daysCount : 4) as 3 | 4 | 5
  );
  const [selectedStay, setSelectedStay] = useState<string>(guide.stays[1]?.name || guide.stays[0]?.name || '');
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string; desc: string } | null>(null);
  const [toast, setToast] = useState('');
  const [showStickyCta, setShowStickyCta] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2400);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (guide?.slug) addRecentlyViewed(guide.slug);
    setSelectedStay(guide.stays[1]?.name || guide.stays[0]?.name || '');
    const defaultStart = getToday();
    const range7 = formatDateRange(defaultStart, addDays(defaultStart, 6));
    fetchWeatherForTrip(guide.name, range7, 7)
      .then((res) => setWeather7(res))
      .catch(() => setWeather7([]));
  }, [guide?.slug, guide?.name, addRecentlyViewed]);

  useEffect(() => {
    const onScroll = () => setShowStickyCta(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handlePlanHere = (customDays?: number, stayBudgetOverride?: number) => {
    const daysToUse = customDays || guide.daysCount || 4;
    const start = getToday();
    const dates = formatDateRange(start, addDays(start, daysToUse - 1));
    setPendingTripConfig({
      destination: guide.name,
      dates,
      travelers: 2,
      budget: stayBudgetOverride || guide.estimatedCost,
      travelStyle: 'Balanced',
      interests: [],
    });
    navigate('/');
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Guide link copied');
    } catch {
      showToast('Copy URL from address bar');
    }
  };

  const nightsCount = Math.max(1, guide.daysCount - 1);
  const similarDests = (destinations as DestinationGuide[])
    .filter((d) => d.slug !== guide.slug)
    .slice(0, 3);

  const samplePlans: Record<3 | 4 | 5, string[]> = {
    3: [
      `Day 1: Arrival & walk around ${guide.topPlaces[0]?.name || guide.name}`,
      `Day 2: ${guide.topPlaces[1]?.name || 'Local highlights'} & ${guide.localFood[0]?.name || 'street food'}`,
      `Day 3: ${guide.topPlaces[2]?.name || 'Scenic viewpoints'} & departure`,
    ],
    4: [
      `Day 1: Arrival, neighborhood stroll & ${guide.localFood[0]?.name || 'welcome dinner'}`,
      `Day 2: Morning at ${guide.topPlaces[0]?.name || 'main landmark'} & sunset trail`,
      `Day 3: ${guide.topPlaces[1]?.name || 'Cultural district'} & ${guide.topPlaces[2]?.name || 'viewpoint'}`,
      `Day 4: Local café morning, souvenir walk & departure`,
    ],
    5: [
      `Day 1: Arrival & easy evening promenade`,
      `Day 2: Full day exploring ${guide.topPlaces[0]?.name || 'signature sights'}`,
      `Day 3: ${guide.topPlaces[1]?.name || 'Heritage walk'} & culinary tasting`,
      `Day 4: Day excursion to ${guide.topPlaces[2]?.name || 'nearby coast/hills'}`,
      `Day 5: Morning markets, slow lunch & departure`,
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)] animate-fade-in-up transition-colors duration-300">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 flex-1 pb-28">
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[#005C55] dark:hover:text-[#80D5CB] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55] rounded"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Explore</span>
        </button>

        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="relative rounded-3xl overflow-hidden aspect-[16/10] shadow-md bg-[var(--color-surface-container)] group">
              <img
                src={guide.heroImage}
                alt={guide.name}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <button
                type="button"
                title={isFav ? 'Remove from favourites' : 'Save to favourites'}
                onClick={() => {
                  const added = !isFav;
                  toggleFavourite(guide.slug);
                  showToast(added ? `Added ${guide.name.split(',')[0]} to favourites` : `Removed ${guide.name.split(',')[0]} from favourites`);
                }}
                aria-label={isFav ? `Remove ${guide.name} from favourites` : `Save ${guide.name} to favourites`}
                className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/95 dark:bg-[#151F1E]/95 flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55]"
              >
                <Heart
                  className={`w-4 h-4 transition-transform ${
                    isFav ? 'fill-[#BA1A1A] text-[#BA1A1A] animate-heart-pop' : 'text-[var(--color-text-secondary)]'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#005C55]/12 text-[#005C55] dark:bg-[#80D5CB]/15 dark:text-[#80D5CB]">
                  {guide.country}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs tabular-nums font-medium bg-[var(--color-surface-container)] text-[var(--color-text-primary)]">
                  Est. {formatINR(guide.estimatedCost)} · {guide.daysCount} days · 2 guests
                </span>
              </div>
              <p className="text-[11px] text-[var(--color-text-secondary)]">Flights not included</p>
            </div>

            <div className="space-y-2">
              <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[var(--color-text-primary)]">
                {guide.name}
              </h1>
              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {guide.summary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Card className="p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[11px] text-[var(--color-text-secondary)]">
                    Best time to visit
                  </p>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      inSeason ? 'bg-[#15803D] text-white' : 'bg-[#A73A00] text-white'
                    }`}
                  >
                    {inSeason ? 'Best time now' : 'Off-season'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                  {guide.bestTime}
                </p>
                <p className="text-[11px] text-[var(--color-text-secondary)]">
                  What to expect this month: {inSeason ? 'Pleasant weather · High crowds · Peak rates' : 'Cooler / quiet season · Lower crowds · Better deals'}
                </p>
              </Card>
              <Card className="p-3.5 space-y-1">
                <p className="text-[11px] text-[var(--color-text-secondary)]">
                  Daily budget
                </p>
                <p className="text-xs tabular-nums font-semibold text-[#A73A00] dark:text-[#FFB596]">
                  {guide.dailyBudgetRange}
                </p>
                <p className="text-[11px] text-[var(--color-text-secondary)]">
                  Avg {formatINR(Math.round(guide.estimatedCost / guide.daysCount))} / day (2 guests)
                </p>
              </Card>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button onClick={() => handlePlanHere()} className="active:scale-[0.98] transition-transform">
                <Sparkles className="w-4 h-4" />
                <span>Plan a trip here</span>
              </Button>
              <Button variant="secondary" onClick={handleShare} className="!text-xs">
                <Share2 className="w-3.5 h-3.5" />
                <span>Share guide</span>
              </Button>
            </div>
          </div>
        </div>

        {/* 7-Day Weather Forecast Strip */}
        {weather7.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg">Next 7 days forecast</h2>
              <span className="text-[11px] text-[var(--color-text-secondary)]">Source: Open-Meteo</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {weather7.map((w) => (
                <Card key={w.dayLabel} className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold truncate">{w.dayLabel.split(' - ')[1] || w.dayLabel}</p>
                    <p className="text-[10px] text-[var(--color-text-secondary)] truncate">{w.condition}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {w.icon === 'sun' ? (
                      <Sun className="w-3.5 h-3.5 text-[#FD651E]" />
                    ) : w.icon === 'rain' ? (
                      <CloudRain className="w-3.5 h-3.5 text-[#005C55] dark:text-[#80D5CB]" />
                    ) : (
                      <CloudSun className="w-3.5 h-3.5 text-[#005C55] dark:text-[#80D5CB]" />
                    )}
                    <span className="tabular-nums text-xs font-semibold">{w.temp}</span>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Top Places to Visit with Lightbox */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-xl">Top places to visit</h2>
            <span className="text-xs text-[var(--color-text-secondary)]">Tap any photo to zoom</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {guide.topPlaces.map((place, idx) => {
              const isUniquePhoto = Boolean(place.image && place.image !== guide.heroImage);
              return (
                <Card
                  key={place.name}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  onClick={() =>
                    isUniquePhoto &&
                    setLightboxImg({ src: place.image, title: place.name, desc: place.description })
                  }
                  className="overflow-hidden flex flex-col group hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-pointer animate-fade-in-up"
                >
                  <div className="relative aspect-[16/10] bg-gradient-to-br from-[#005C55]/20 to-[#FD651E]/20 overflow-hidden flex items-center justify-center">
                    {isUniquePhoto ? (
                      <img
                        src={place.image}
                        alt={place.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-400"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-[var(--color-text-secondary)]">
                        <Landmark className="w-6 h-6 text-[#005C55] dark:text-[#80D5CB]" />
                        <span className="text-xs font-semibold">{place.name}</span>
                      </div>
                    )}
                    <span className="absolute top-2.5 left-2.5 w-6 h-6 rounded-full bg-black/70 text-white text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <h3 className="font-heading font-bold text-sm">{place.name}</h3>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      {place.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Sample 3 / 4 / 5-Day Itineraries */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading font-bold text-xl">Sample itinerary outlines</h2>
            <div className="inline-flex rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] p-0.5">
              {([3, 4, 5] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSampleDays(d)}
                  className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                    sampleDays === d ? 'bg-[#005C55] text-white' : 'text-[var(--color-text-secondary)]'
                  }`}
                >
                  {d} Days
                </button>
              ))}
            </div>
          </div>
          <Card className="p-5 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {samplePlans[sampleDays].map((line) => (
                <div
                  key={line}
                  className="p-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] text-xs text-[var(--color-text-secondary)]"
                >
                  {line}
                </div>
              ))}
            </div>
            <div className="pt-1">
              <Button variant="secondary" onClick={() => handlePlanHere(sampleDays)} className="!text-xs">
                Customize this {sampleDays}-day plan →
              </Button>
            </div>
          </Card>
        </section>

        {/* Local Food & Where to Stay */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#A73A00] dark:text-[#FD651E]" />
                <h2 className="font-heading font-bold text-base">Local food to try</h2>
              </div>
              <span className="text-[10px] text-[var(--color-text-secondary)]">Estimated / sample prices</span>
            </div>
            <div className="divide-y divide-[var(--color-outline-subtle)]">
              {guide.localFood.map((food) => (
                <div key={food.name} className="py-3 first:pt-0 last:pb-0 flex justify-between gap-4 hover:bg-[var(--color-surface)]/60 rounded-lg px-1 transition-colors duration-200">
                  <div>
                    <p className="text-sm font-semibold">{food.name}</p>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                      {food.description}
                    </p>
                  </div>
                  <span className="tabular-nums text-xs font-medium text-[#A73A00] dark:text-[#FFB596] shrink-0">
                    {food.priceRange}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BedDouble className="w-4 h-4 text-[#005C55] dark:text-[#80D5CB]" />
                <h2 className="font-heading font-bold text-base">Where to stay by budget</h2>
              </div>
              <span className="text-[10px] text-[var(--color-text-secondary)]">Estimated / sample prices</span>
            </div>
            <div className="space-y-3">
              {guide.stays.map((stay) => {
                const stayTotal = stay.pricePerNight * nightsCount;
                const isSelected = selectedStay === stay.name;
                return (
                  <div
                    key={stay.name}
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-200 ${
                      isSelected
                        ? 'border-[#005C55] bg-[#005C55]/6'
                        : 'bg-[var(--color-surface)] border-[var(--color-outline-subtle)] hover:border-[#005C55]/50'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                        {stay.tier}
                      </span>
                      <p className="text-sm font-semibold">{stay.name}</p>
                      <p className="text-xs text-[var(--color-text-secondary)]">
                        {stay.description}
                      </p>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <div className="text-right">
                        <span className="tabular-nums text-xs font-semibold block">
                          {formatINR(stay.pricePerNight)}/nt
                        </span>
                        <span className="tabular-nums text-[10px] text-[var(--color-text-secondary)]">
                          Est. {formatINR(stayTotal)} for {nightsCount} {nightsCount === 1 ? 'night' : 'nights'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStay(stay.name);
                          showToast(`Selected ${stay.name}`);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#005C55] text-white inline-flex items-center gap-1'
                            : 'bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] hover:border-[#005C55]'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3 h-3" /> Selected
                          </>
                        ) : (
                          'Select'
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Getting Around & Safety Tips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <TrainFront className="w-4 h-4 text-[#005C55] dark:text-[#80D5CB]" />
              <h2 className="font-heading font-bold text-sm">Getting around</h2>
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)] list-disc pl-4">
              <li>{guide.gettingAround}</li>
              <li>Best airport: {meta.bestAirport}</li>
              <li>Download offline maps before heading out for transit connections.</li>
            </ul>
          </Card>

          <Card className="p-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
              <h2 className="font-heading font-bold text-sm">Safety &amp; etiquette tips</h2>
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)] list-disc pl-4">
              <li>{guide.safetyTips}</li>
              <li>Keep digital backups of your ID, passport, and hotel bookings offline.</li>
              <li>Respect photography signage at cultural and religious sites.</li>
            </ul>
          </Card>
        </div>

        {/* Travel Essentials */}
        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading font-bold text-base">Travel essentials</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#005C55]/10 text-[#005C55] dark:bg-[#80D5CB]/15 dark:text-[#80D5CB]">
              {guide.name}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] flex items-start gap-2.5">
              <Plug className="w-4 h-4 text-[#005C55] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Plug type</p>
                <p className="text-[var(--color-text-secondary)]">{meta.plugType}</p>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#005C55] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Time zone</p>
                <p className="text-[var(--color-text-secondary)]">{meta.timeZone}</p>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] flex items-start gap-2.5">
              <FileCheck2 className="w-4 h-4 text-[#A73A00] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Visa note (India)</p>
                <p className="text-[var(--color-text-secondary)]">{meta.visaNote}</p>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] flex items-start gap-2.5">
              <Plane className="w-4 h-4 text-[#005C55] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Language &amp; Airport</p>
                <p className="text-[var(--color-text-secondary)]">{meta.language}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#BA1A1A] dark:text-[#FFB4AB]">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Emergency numbers</span>
              </div>
              <div className="space-y-1.5 text-xs">
                {essentials.emergency.map((e) => (
                  <div key={e.label} className="flex items-center justify-between gap-2">
                    <span className="text-[var(--color-text-secondary)]">{e.label}</span>
                    <span className="tabular-nums font-semibold text-[var(--color-text-primary)]">{e.number}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#005C55] dark:text-[#80D5CB]">
                <Banknote className="w-3.5 h-3.5" />
                <span>Currency tips</span>
              </div>
              <ul className="space-y-1.5 text-xs text-[var(--color-text-secondary)] list-disc pl-4">
                {essentials.currencyTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#A73A00] dark:text-[#FD651E]">
                <Languages className="w-3.5 h-3.5" />
                <span>Common phrases</span>
              </div>
              <div className="space-y-1.5 text-xs">
                {essentials.phrases.map((p) => (
                  <div key={p.phrase} className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--color-text-primary)]">{p.phrase}</span>
                    <span className="text-[var(--color-text-secondary)] text-right">{p.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Similar Destinations */}
        <section className="space-y-4">
          <h2 className="font-heading font-bold text-xl">Similar destinations you may like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {similarDests.map((d) => (
              <DestinationCard
                key={d.slug}
                dest={d}
                onClick={() => navigate(`/destination/${d.slug}`)}
              />
            ))}
          </div>
        </section>
      </main>

      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="max-w-2xl w-full rounded-3xl overflow-hidden bg-[var(--color-surface-card)] shadow-2xl animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10]">
              <img src={lightboxImg.src} alt={lightboxImg.title} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                aria-label="Close photo lightbox"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-1">
              <h3 className="font-heading font-bold text-base">{lightboxImg.title}</h3>
              <p className="text-xs text-[var(--color-text-secondary)]">{lightboxImg.desc}</p>
            </div>
          </div>
        </div>
      )}

      {showStickyCta && (
        <div className="fixed bottom-4 left-4 z-30 hidden sm:flex items-center gap-3 px-4 py-2.5 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] shadow-xl animate-fade-in-up">
          <span className="text-xs font-semibold">{guide.name}</span>
          <span className="tabular-nums text-xs text-[#005C55] dark:text-[#80D5CB]">
            Est. {formatINR(guide.estimatedCost)}
          </span>
          <Button onClick={() => handlePlanHere()} className="!px-3.5 !py-1.5 !text-xs">
            Plan a trip here
          </Button>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-[#005C55] text-white text-xs font-semibold shadow-lg animate-fade-in-up"
        >
          {toast}
        </div>
      )}

      <Footer />
      <FloatingAIChat />
    </div>
  );
}
