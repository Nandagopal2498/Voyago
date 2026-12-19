import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Utensils,
  BedDouble,
  TrainFront,
  ShieldCheck,
  ArrowLeft,
  Heart,
} from 'lucide-react';
import destinations from '../data/destinations.json';
import { DestinationGuide } from '../types/voyago';
import { formatINR } from '../lib/format';
import { isInSeason, getToday, getDefaultDateRange } from '../lib/dateUtils';
import { useVoyagoStore } from '../store/useVoyagoStore';
import { Navbar } from '../components/Navbar';
import { FloatingAIChat } from '../components/FloatingAIChat';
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

  useEffect(() => {
    window.scrollTo(0, 0);
    if (guide?.slug) addRecentlyViewed(guide.slug);
  }, [guide?.slug, addRecentlyViewed]);

  const handlePlanHere = () => {
    setPendingTripConfig({
      destination: guide.name,
      dates: getDefaultDateRange().formatted,
      travelers: 2,
      budget: guide.estimatedCost,
      travelStyle: 'Cultural',
      interests: [],
    });
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)] animate-fade-in-up">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 flex-1 pb-24">
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[#005C55] dark:hover:text-[#80D5CB] cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Explore</span>
        </button>

        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="relative rounded-3xl overflow-hidden aspect-[16/10] shadow-md bg-[var(--color-surface-container)]">
              <img
                src={guide.heroImage}
                alt={guide.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => toggleFavourite(guide.slug)}
                aria-label={isFav ? `Remove ${guide.name} from favourites` : `Save ${guide.name} to favourites`}
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 dark:bg-[#151F1E]/90 flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 transition-transform"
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
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#005C55]/12 text-[#005C55] dark:bg-[#80D5CB]/15 dark:text-[#80D5CB]">
                {guide.country}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs tabular-nums bg-[var(--color-surface-container)] text-[var(--color-text-secondary)]">
                Est. {formatINR(guide.estimatedCost)} / {guide.daysCount} days · per trip for 2 guests, flights not included
              </span>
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
              <Card className="p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[11px] text-[var(--color-text-secondary)]">
                    Best time to visit
                  </p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      inSeason
                        ? 'bg-[#15803D] text-white'
                        : 'bg-[var(--color-surface-container)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    {inSeason ? 'In season now' : 'Off-season now'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                  {guide.bestTime}
                </p>
              </Card>
              <Card className="p-3.5 space-y-1">
                <p className="text-[11px] text-[var(--color-text-secondary)]">
                  Daily budget
                </p>
                <p className="text-xs tabular-nums font-semibold text-[#A73A00] dark:text-[#FFB596]">
                  {guide.dailyBudgetRange}
                </p>
              </Card>
            </div>

            <Button onClick={handlePlanHere} className="active:scale-[0.98] transition-transform">
              <Sparkles className="w-4 h-4" />
              <span>Plan a trip here</span>
            </Button>
          </div>
        </div>

        {/* Top Places to Visit */}
        <section className="space-y-4">
          <h2 className="font-heading font-bold text-xl">Top places to visit</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {guide.topPlaces.map((place) => (
              <Card key={place.name} className="overflow-hidden flex flex-col">
                <div className="aspect-[16/10] bg-[var(--color-surface-container)] overflow-hidden">
                  <img
                    src={place.image}
                    alt={place.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <h3 className="font-heading font-bold text-sm">{place.name}</h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    {place.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Local Food & Where to Stay */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                <div key={food.name} className="py-3 first:pt-0 last:pb-0 flex justify-between gap-4">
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
              {guide.stays.map((stay) => (
                <div
                  key={stay.name}
                  className="p-3.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] flex items-center justify-between gap-4"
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
                  <span className="tabular-nums text-xs font-semibold shrink-0">
                    {formatINR(stay.pricePerNight)}/nt
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Getting Around & Safety Tips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-5 space-y-2">
            <div className="flex items-center gap-2">
              <TrainFront className="w-4 h-4 text-[#005C55] dark:text-[#80D5CB]" />
              <h2 className="font-heading font-bold text-sm">Getting around</h2>
            </div>
            <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {guide.gettingAround}
            </p>
          </Card>

          <Card className="p-5 space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
              <h2 className="font-heading font-bold text-sm">Safety &amp; etiquette tips</h2>
            </div>
            <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {guide.safetyTips}
            </p>
          </Card>
        </div>
      </main>

      <FloatingAIChat />
    </div>
  );
}
