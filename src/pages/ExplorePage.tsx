import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Compass, X, MapPin, Plane, Hotel, ArrowRight } from 'lucide-react';
import destinations from '../data/destinations.json';
import { DestinationGuide } from '../types/voyago';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { FloatingAIChat } from '../components/FloatingAIChat';
import { DestinationCard } from '../components/DestinationCard';
import { Button, Card, Chip } from '../components/ui';
import { useVoyagoStore } from '../store/useVoyagoStore';
import { formatINR } from '../lib/format';

type FilterType =
  | 'All'
  | 'Best this month'
  | 'Beaches'
  | 'Mountains'
  | 'Heritage'
  | 'Romantic'
  | 'Adventure'
  | 'Food & Culture'
  | 'Under ₹50,000'
  | 'Favourites';
type SortType = 'Recommended' | 'Price: Low to High' | 'Price: High to Low';

function isBestThisMonth(bestTime: string): boolean {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentIdx = new Date().getMonth();
  const currentMon = months[currentIdx];
  if (bestTime.includes(currentMon)) return true;
  const ranges = [...bestTime.matchAll(/([A-Za-z]{3})\s*[–-]\s*([A-Za-z]{3})/g)];
  return ranges.some(([, s, e]) => {
    const si = months.indexOf(s);
    const ei = months.indexOf(e);
    if (si === -1 || ei === -1) return false;
    return si <= ei ? currentIdx >= si && currentIdx <= ei : currentIdx >= si || currentIdx <= ei;
  });
}

export function ExplorePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { favourites, setPendingTripConfig } = useVoyagoStore();
  const [customDest, setCustomDest] = useState('');
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [filter, setFilter] = useState<FilterType>(() => (searchParams.get('filter') as FilterType) || 'All');
  const [sortBy, setSortBy] = useState<SortType>(() => (searchParams.get('sort') as SortType) || 'Recommended');
  const [quickViewDest, setQuickViewDest] = useState<DestinationGuide | null>(null);
  const [quickViewFlights, setQuickViewFlights] = useState(false);

  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim()) next.set('q', query.trim());
    if (filter !== 'All') next.set('filter', filter);
    if (sortBy !== 'Recommended') next.set('sort', sortBy);
    setSearchParams(next, { replace: true });
  }, [query, filter, sortBy, setSearchParams]);

  const filtered = (destinations as DestinationGuide[]).filter((d) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.country.toLowerCase().includes(q) ||
      d.tagline.toLowerCase().includes(q);

    const text = `${d.tagline} ${(d.tags || []).join(' ')} ${d.overview || ''}`.toLowerCase();
    const matchesFilter =
      filter === 'All'
        ? true
        : filter === 'Best this month'
        ? isBestThisMonth(d.bestTime)
        : filter === 'Favourites'
        ? favourites.includes(d.slug)
        : filter === 'Under ₹50,000'
        ? d.estimatedCost < 50000
        : filter === 'Beaches'
        ? text.includes('beach') || text.includes('coastal') || text.includes('coves')
        : filter === 'Mountains'
        ? text.includes('mountain') || text.includes('himalayan') || text.includes('hill')
        : filter === 'Heritage'
        ? text.includes('heritage') || text.includes('temple') || text.includes('palace') || text.includes('shrine')
        : filter === 'Romantic'
        ? text.includes('romantic') || text.includes('sunset') || text.includes('caldera') || text.includes('café')
        : filter === 'Adventure'
        ? text.includes('adventure') || text.includes('hike') || text.includes('passes')
        : text.includes('food') || text.includes('culture') || text.includes('ramen') || text.includes('bazaar');

    return matchesQuery && matchesFilter;
  });

  const list = [...filtered].sort((a, b) => {
    if (sortBy === 'Price: Low to High') return a.estimatedCost - b.estimatedCost;
    if (sortBy === 'Price: High to Low') return b.estimatedCost - a.estimatedCost;
    return 0;
  });

  const hasActiveFilters = query.trim().length > 0 || filter !== 'All' || sortBy !== 'Recommended';

  const resetFilters = () => {
    setQuery('');
    setFilter('All');
    setSortBy('Recommended');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)] animate-fade-in-up">
      <Navbar />
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 flex-1 pb-12">
        <div className="rounded-3xl p-6 bg-gradient-to-r from-[#005C55]/8 via-transparent to-[#FD651E]/8 border border-[var(--color-outline-subtle)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-heading font-bold text-3xl">Explore destinations</h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Curated local guides with top places, food prices, and stay recommendations.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[var(--color-outline)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destinations..."
              aria-label="Search destinations"
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] text-sm focus:outline-none focus:border-[#005C55]"
            />
          </div>
        </div>

        {/* Filter Pills, Result Count & Sort */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap no-scrollbar">
            {(
              [
                'All',
                'Best this month',
                'Beaches',
                'Mountains',
                'Heritage',
                'Romantic',
                'Adventure',
                'Food & Culture',
                'Under ₹50,000',
                'Favourites',
              ] as FilterType[]
            ).map((f) => (
              <Chip key={f} selected={filter === f} onClick={() => setFilter(f)} className="shrink-0">
                {f}
              </Chip>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs shrink-0">
            <span className="whitespace-nowrap text-[var(--color-text-secondary)]">
              {list.length} {list.length === 1 ? 'destination' : 'destinations'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[#005C55] dark:text-[#80D5CB] font-semibold hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
            <select
              id="explore-sort"
              aria-label="Sort by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortType)}
              className="px-3 py-1.5 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] text-xs font-medium focus:outline-none focus:border-[#005C55] cursor-pointer"
            >
              <option value="Recommended">Recommended</option>
              <option value="Price: Low to High">Price: Low to High</option>
              <option value="Price: High to Low">Price: High to Low</option>
            </select>
          </div>
        </div>

        {list.length === 0 ? (
          <Card className="p-10 text-center space-y-3 max-w-md mx-auto">
            <div className="w-11 h-11 rounded-full bg-[#005C55]/10 text-[#005C55] dark:text-[#80D5CB] flex items-center justify-center mx-auto">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="font-heading font-bold text-base">No matching destinations</h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Try clearing your search or choosing another filter.
            </p>
            <Button variant="secondary" onClick={resetFilters} className="!text-xs">
              Clear filters
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {list.map((dest, idx) => (
              <div
                key={dest.slug}
                style={{ animationDelay: `${idx * 40}ms` }}
                className="animate-fade-in-up"
              >
                <DestinationCard
                  dest={dest}
                  onQuickView={() => {
                    setQuickViewDest(dest);
                    setQuickViewFlights(false);
                  }}
                  onClick={() => navigate(`/destination/${dest.slug}`)}
                />
              </div>
            ))}
            {list.length % 4 === 2 && (
              <Card className="sm:col-span-2 p-6 flex flex-col gap-4 bg-gradient-to-br from-[#005C55]/8 via-[var(--color-surface-card)] to-[#FD651E]/8 border-dashed border-2 border-[#005C55]/25">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#005C55]/10 text-[#005C55] dark:text-[#80D5CB]">
                    <Compass className="w-3 h-3" /> Custom itinerary
                  </span>
                  <h2 className="font-heading font-bold text-xl">Have somewhere else in mind?</h2>
                  <p className="text-xs text-[var(--color-text-secondary)] max-w-lg leading-relaxed">
                    Enter any city or region to build a routed day-by-day itinerary tailored to your dates, travelers, and ₹ budget.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={customDest}
                    onChange={(e) => setCustomDest(e.target.value)}
                    placeholder="Type a city (e.g. Udaipur, Reykjavik, Hanoi)..."
                    aria-label="Custom destination"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] text-xs focus:outline-none focus:border-[#005C55] focus-visible:ring-2 focus-visible:ring-[#005C55]"
                  />
                  <Button
                    onClick={() => {
                      if (customDest.trim()) {
                        setPendingTripConfig({
                          destination: customDest.trim(),
                          dates: '',
                          travelers: 2,
                          budget: 120000,
                          travelStyle: 'Balanced',
                          interests: [],
                        });
                      }
                      navigate('/');
                    }}
                    className="!text-xs shrink-0"
                  >
                    Plan a custom trip <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[var(--color-text-secondary)] mr-1">Ideas:</span>
                  {['Udaipur, India', 'Reykjavik, Iceland', 'Hanoi, Vietnam'].map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => setCustomDest(idea)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] hover:border-[#005C55] cursor-pointer transition-colors"
                    >
                      {idea}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--color-outline-subtle)] text-[11px] text-[var(--color-text-secondary)]">
                  <span>1. Pick any city</span>
                  <span>2. Set dates & ₹ budget</span>
                  <span>3. Get live route & map</span>
                </div>
              </Card>
            )}
          </div>
        )}
      </main>
      <Footer />
      {quickViewDest && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end"
          onClick={() => setQuickViewDest(null)}
        >
          <div
            className="w-full max-w-md bg-[var(--color-surface-card)] h-full shadow-2xl border-l border-[var(--color-outline-subtle)] p-6 overflow-y-auto flex flex-col gap-5 animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#005C55] dark:text-[#80D5CB]">
                Quick View
              </span>
              <button
                type="button"
                onClick={() => setQuickViewDest(null)}
                aria-label="Close quick view"
                className="w-8 h-8 rounded-full hover:bg-[var(--color-surface-container)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden aspect-[16/10] relative">
              <img
                src={quickViewDest.heroImage}
                alt={quickViewDest.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h2 className="font-heading font-bold text-2xl">{quickViewDest.name}</h2>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                {(quickViewDest.tags || []).join(' • ')}
              </p>
              <p className="text-sm text-[var(--color-text-secondary)] mt-3 leading-relaxed">
                {quickViewDest.overview || quickViewDest.tagline}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[var(--color-surface-container)] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">Estimated Trip Cost</span>
                <div className="inline-flex rounded-full bg-[var(--color-surface-card)] p-0.5 border border-[var(--color-outline-subtle)]">
                  <button
                    type="button"
                    onClick={() => setQuickViewFlights(false)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                      !quickViewFlights ? 'bg-[#005C55] text-white' : 'text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <Hotel className="w-3 h-3" /> Stay only
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickViewFlights(true)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                      quickViewFlights ? 'bg-[#005C55] text-white' : 'text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <Plane className="w-3 h-3" /> + Flights
                  </button>
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-[#005C55] dark:text-[#80D5CB]">
                {formatINR(quickViewFlights ? quickViewDest.estimatedCost + 18000 : quickViewDest.estimatedCost)}
                <span className="text-xs font-normal text-[var(--color-text-secondary)] ml-2">
                  · {quickViewDest.days} days / 2 guests
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-heading font-bold text-sm">Top Highlights</h3>
              <div className="space-y-2">
                {quickViewDest.topPlaces.slice(0, 3).map((place) => (
                  <div
                    key={place.name}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl border border-[var(--color-outline-subtle)]"
                  >
                    <MapPin className="w-4 h-4 text-[#A73A00] dark:text-[#FD651E] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold">{place.name}</div>
                      <div className="text-[11px] text-[var(--color-text-secondary)]">{place.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-auto pt-2 flex gap-2">
              <Button
                variant="primary"
                onClick={() => navigate(`/destination/${quickViewDest.slug}`)}
                className="flex-1 flex items-center justify-center gap-1.5"
              >
                Open Full Guide <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      <FloatingAIChat />
    </div>
  );
}
