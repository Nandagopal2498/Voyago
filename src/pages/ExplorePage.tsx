import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Compass,
  X,
  MapPin,
  Plane,
  Hotel,
  ArrowRight,
  ArrowUp,
  Heart,
  LayoutGrid,
  List,
  ChevronDown,
  Check,
} from 'lucide-react';
import destinations from '../data/destinations.json';
import { DestinationGuide } from '../types/voyago';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { FloatingAIChat } from '../components/FloatingAIChat';
import { DestinationCard } from '../components/DestinationCard';
import { Button, Card, Chip } from '../components/ui';
import { useVoyagoStore } from '../store/useVoyagoStore';
import { formatINR } from '../lib/format';
import { isInSeason, getToday } from '../lib/dateUtils';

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
type SortType = 'Recommended' | 'Price: Low to High' | 'Price: High to Low' | 'Best time now';

export function ExplorePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { favourites, setPendingTripConfig } = useVoyagoStore();
  const [customDest, setCustomDest] = useState('');
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(() => searchParams.get('q') || '');
  const [filter, setFilter] = useState<FilterType>(() => (searchParams.get('filter') as FilterType) || 'All');
  const [sortBy, setSortBy] = useState<SortType>(() => (searchParams.get('sort') as SortType) || 'Recommended');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() =>
    searchParams.get('view') === 'list' ? 'list' : 'grid'
  );
  const [sortOpen, setSortOpen] = useState(false);
  const [monthFilter, setMonthFilter] = useState<string>('Any');
  const [durationFilter, setDurationFilter] = useState<string>('Any');
  const [favToast, setFavToast] = useState('');
  const [quickViewDest, setQuickViewDest] = useState<DestinationGuide | null>(null);
  const [quickViewFlights, setQuickViewFlights] = useState(false);
  const [isBarSticky, setIsBarSticky] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query), 150);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const onScroll = () => {
      setIsBarSticky(window.scrollY > 140);
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const next = new URLSearchParams();
    if (debouncedQuery.trim()) next.set('q', debouncedQuery.trim());
    if (filter !== 'All') next.set('filter', filter);
    if (sortBy !== 'Recommended') next.set('sort', sortBy);
    if (viewMode === 'list') next.set('view', 'list');
    setSearchParams(next, { replace: true });
  }, [debouncedQuery, filter, sortBy, viewMode, setSearchParams]);

  const filtered = (destinations as DestinationGuide[]).filter((d) => {
    const q = debouncedQuery.trim().toLowerCase();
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
        ? isInSeason(d.bestTime, getToday())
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

    const matchesDuration =
      durationFilter === 'Any' ? true : d.daysCount === Number(durationFilter);

    const matchesMonth =
      monthFilter === 'Any'
        ? true
        : isInSeason(
            d.bestTime,
            new Date(2026, ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(monthFilter), 15)
          );

    return matchesQuery && matchesFilter && matchesDuration && matchesMonth;
  });

  const list = [...filtered].sort((a, b) => {
    if (sortBy === 'Price: Low to High') return a.estimatedCost - b.estimatedCost;
    if (sortBy === 'Price: High to Low') return b.estimatedCost - a.estimatedCost;
    if (sortBy === 'Best time now') {
      const sa = isInSeason(a.bestTime, getToday()) ? 0 : 1;
      const sb = isInSeason(b.bestTime, getToday()) ? 0 : 1;
      return sa - sb;
    }
    return 0;
  });

  const handleFavToast = (added: boolean, name: string) => {
    setFavToast(added ? `Added ${name.split(',')[0]} to favourites` : `Removed ${name.split(',')[0]} from favourites`);
    window.setTimeout(() => setFavToast(''), 2200);
  };

  const hasActiveFilters =
    query.trim().length > 0 ||
    filter !== 'All' ||
    sortBy !== 'Recommended' ||
    monthFilter !== 'Any' ||
    durationFilter !== 'Any';

  const resetFilters = () => {
    setQuery('');
    setFilter('All');
    setSortBy('Recommended');
    setMonthFilter('Any');
    setDurationFilter('Any');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)] animate-fade-in-up">
      <Navbar />
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 flex-1 pb-12">
        <div className="rounded-3xl p-6 bg-gradient-to-r from-[#005C55]/8 via-transparent to-[#FD651E]/8 border border-[var(--color-outline-subtle)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-heading font-bold text-3xl">Explore destinations</h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Pick a place, see the best time to go, and plan in seconds.
            </p>
            <p className="text-[11px] text-[var(--color-outline)] mt-0.5">
              Flights not included · All estimates in ₹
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
              className="w-full pl-10 pr-9 py-2 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] text-sm focus:outline-none focus:border-[#005C55] focus-visible:ring-2 focus-visible:ring-[#005C55]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sticky Filter Pills, Result Count, View Toggle & Custom Sort */}
        <div
          className={`sticky top-16 z-20 py-2.5 px-3 rounded-2xl bg-[var(--color-surface)]/95 backdrop-blur-md transition-shadow duration-200 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
            isBarSticky ? 'shadow-md border border-[var(--color-outline-subtle)]' : ''
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5 py-0.5 flex-1 min-w-0">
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
              <Chip
                key={f}
                selected={filter === f}
                onClick={() => setFilter(f)}
                className="shrink-0 !px-2.5 !py-1 !text-[11px] active:scale-95 transition-all duration-200"
              >
                {f}
              </Chip>
            ))}
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-2.5 text-xs shrink-0">
            <span className="whitespace-nowrap font-medium text-[var(--color-text-secondary)]">
              {list.length} {list.length === 1 ? 'destination' : 'destinations'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="whitespace-nowrap text-[#005C55] dark:text-[#80D5CB] font-semibold hover:underline cursor-pointer"
              >
                Clear all
              </button>
            )}
            <select
              aria-label="Filter by month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] text-xs font-medium focus:outline-none focus:border-[#005C55] cursor-pointer"
            >
              <option value="Any">Any month</option>
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select
              aria-label="Filter by duration"
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] text-xs font-medium focus:outline-none focus:border-[#005C55] cursor-pointer"
            >
              <option value="Any">Any days</option>
              <option value="3">3 days</option>
              <option value="4">4 days</option>
              <option value="5">5 days</option>
            </select>
            <div className="inline-flex rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`p-1.5 rounded-full cursor-pointer transition-colors ${
                  viewMode === 'grid' ? 'bg-[#005C55] text-white' : 'text-[var(--color-text-secondary)]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`p-1.5 rounded-full cursor-pointer transition-colors ${
                  viewMode === 'list' ? 'bg-[#005C55] text-white' : 'text-[var(--color-text-secondary)]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] text-xs font-medium hover:border-[#005C55] cursor-pointer transition-colors"
              >
                <span>{sortBy}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${sortOpen ? 'rotate-180' : ''}`} />
              </button>
              {sortOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 mt-1.5 w-44 rounded-2xl bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] shadow-xl p-1.5 z-30 animate-fade-in-up"
                >
                  {(['Recommended', 'Price: Low to High', 'Price: High to Low', 'Best time now'] as SortType[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      role="option"
                      aria-selected={sortBy === opt}
                      onClick={() => {
                        setSortBy(opt);
                        setSortOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 rounded-xl text-left text-xs flex items-center justify-between cursor-pointer transition-colors ${
                        sortBy === opt
                          ? 'bg-[#005C55]/10 text-[#005C55] dark:text-[#80D5CB] font-semibold'
                          : 'hover:bg-[var(--color-surface-container)]'
                      }`}
                    >
                      <span>{opt}</span>
                      {sortBy === opt && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {list.length === 0 ? (
          <Card className="p-10 text-center space-y-3 max-w-md mx-auto">
            <div className="w-11 h-11 rounded-full bg-[#005C55]/10 text-[#005C55] dark:text-[#80D5CB] flex items-center justify-center mx-auto">
              {filter === 'Favourites' ? <Heart className="w-5 h-5" /> : <Compass className="w-5 h-5" />}
            </div>
            <h2 className="font-heading font-bold text-base">
              {filter === 'Favourites' && favourites.length === 0
                ? 'No favourites yet'
                : 'No destinations match. Clear filters'}
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {filter === 'Favourites' && favourites.length === 0
                ? 'Tap the heart on any destination card to save it to your favourites.'
                : 'Try clearing your search or choosing another filter.'}
            </p>
            <Button variant="secondary" onClick={resetFilters} className="!text-xs">
              Clear all
            </Button>
          </Card>
        ) : (
          <div className={viewMode === 'list' ? 'space-y-4' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'}>
            {list.map((dest, idx) => (
              <div
                key={dest.slug}
                style={{ animationDelay: `${idx * 60}ms` }}
                className="animate-fade-in-up"
              >
                <DestinationCard
                  dest={dest}
                  viewMode={viewMode}
                  highlightQuery={debouncedQuery}
                  onFavouriteToggle={handleFavToast}
                  onQuickView={() => {
                    setQuickViewDest(dest);
                    setQuickViewFlights(false);
                  }}
                  onClick={() => navigate(`/destination/${dest.slug}`)}
                />
              </div>
            ))}
            {viewMode === 'grid' && list.length % 4 === 2 && (
              <Card className="sm:col-span-2 p-6 flex flex-col justify-center gap-4 bg-gradient-to-br from-[#005C55]/8 via-[var(--color-surface-card)] to-[#FD651E]/8 border-dashed border-2 border-[#005C55]/30 transition-all">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#005C55]/10 text-[#005C55] dark:text-[#80D5CB]">
                    <Compass className="w-3 h-3" /> Custom itinerary
                  </span>
                  <h2 className="font-heading font-bold text-xl">Have somewhere else in mind?</h2>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    Enter any city or region to build a routed day-by-day itinerary tailored to your dates, travelers, and ₹ budget.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={customDest}
                    onChange={(e) => setCustomDest(e.target.value)}
                    placeholder="Type a city (e.g. Udaipur, Reykjavik)..."
                    aria-label="Custom destination"
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] text-xs focus:outline-none focus:border-[#005C55] focus-visible:ring-2 focus-visible:ring-[#005C55]"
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
                    className="!text-xs w-full justify-center"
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

                <div className="grid grid-cols-3 gap-3 pt-2.5 border-t border-[var(--color-outline-subtle)] text-[11px] text-[var(--color-text-secondary)]">
                  {[
                    ['1', 'Pick any city'],
                    ['2', 'Set dates & ₹'],
                    ['3', 'Live map route'],
                  ].map(([n, label]) => (
                    <div key={n} className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#005C55] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {n}
                      </span>
                      <span className="truncate">{label}</span>
                    </div>
                  ))}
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

      {favToast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-[#005C55] text-white text-xs font-semibold shadow-lg animate-fade-in-up"
        >
          {favToast}
        </div>
      )}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-20 sm:bottom-24 right-5 z-30 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] shadow-md text-xs font-medium text-[var(--color-text-primary)] hover:border-[#005C55] transition-all duration-200 animate-fade-in-up cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55]"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Top</span>
        </button>
      )}
      <FloatingAIChat />
    </div>
  );
}
