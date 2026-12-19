import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Compass,
  Landmark,
  Search,
  Download,
  Upload,
  Copy,
  RotateCcw,
  Info,
  ArrowRight,
  X,
} from 'lucide-react';
import { useVoyagoStore } from '../store/useVoyagoStore';
import { formatINR } from '../lib/format';
import {
  formatDate,
  getToday,
  isBeforeToday,
  isInSeason,
  parseFormattedDateRange,
} from '../lib/dateUtils';
import destinations from '../data/destinations.json';
import { DestinationGuide, Itinerary } from '../types/voyago';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { FloatingAIChat } from '../components/FloatingAIChat';
import { Button, Card, Chip } from '../components/ui';

export function MyTripsPage() {
  const navigate = useNavigate();
  const { trips, saveTrip, deleteTrip, clearAllTrips, setActiveItinerary, favourites } =
    useVoyagoStore();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'upcoming' | 'newest' | 'budget'>('upcoming');
  const [favOnly, setFavOnly] = useState(false);
  const [undoTrip, setUndoTrip] = useState<Itinerary | null>(null);
  const [toastMsg, setToastMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const [showImportInfo, setShowImportInfo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (text: string, isError = false) => {
    setToastMsg({ text, isError });
    window.setTimeout(() => setToastMsg(null), 3500);
  };

  const today = getToday();

  const filtered = trips.filter((t) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q || t.destination.toLowerCase().includes(q) || t.dates.toLowerCase().includes(q);
    if (!matchesQ) return false;
    if (favOnly) {
      const slugMatch = (destinations as DestinationGuide[]).find((d) =>
        t.destination.toLowerCase().includes(d.name.split(',')[0].toLowerCase())
      );
      return slugMatch ? favourites.includes(slugMatch.slug) : false;
    }
    return true;
  });

  const displayedTrips = [...filtered].sort((a, b) => {
    if (sortBy === 'budget') return b.budget - a.budget;
    if (sortBy === 'upcoming') {
      const pa = parseFormattedDateRange(a.dates);
      const pb = parseFormattedDateRange(b.dates);
      const aPast = pa ? isBeforeToday(pa.end, today) : false;
      const bPast = pb ? isBeforeToday(pb.end, today) : false;
      if (aPast !== bPast) return aPast ? 1 : -1;
      return (pa?.start.getTime() ?? 0) - (pb?.start.getTime() ?? 0);
    }
    return 0;
  });

  const handleExportAll = () => {
    if (trips.length === 0) return;
    const payload = { version: 1, exportedAt: formatDate(getToday()), trips };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voyago-trips-${formatDate(getToday())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${trips.length} ${trips.length === 1 ? 'trip' : 'trips'}`);
  };

  const handleExportSingle = (trip: Itinerary) => {
    const payload = { version: 1, exportedAt: formatDate(getToday()), trips: [trip] };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeSlug = trip.destination.split(',')[0].toLowerCase().replace(/\s+/g, '-');
    a.download = `voyago-${safeSlug}-${formatDate(getToday())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${trip.destination}`);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('File is too large (max 2 MB).', true);
      return;
    }
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.trips)) {
        showToast('Invalid Voyago backup file (expected version 1).', true);
        return;
      }
      const existingIds = new Set(trips.map((t) => t.id));
      const validTrips = parsed.trips.filter(
        (t: any) => t && t.id && t.destination && Array.isArray(t.days) && !existingIds.has(t.id)
      );
      validTrips.forEach((t: any) => saveTrip(t));
      showToast(
        validTrips.length > 0
          ? `Imported ${validTrips.length} ${validTrips.length === 1 ? 'trip' : 'trips'}`
          : 'No new trips found (duplicates ignored).'
      );
    } catch {
      showToast('Could not read JSON file.', true);
    } finally {
      e.target.value = '';
    }
  };

  const handleDelete = (trip: Itinerary) => {
    if (!window.confirm(`Delete saved trip to ${trip.destination}?`)) return;
    deleteTrip(trip.id);
    setUndoTrip(trip);
    window.setTimeout(() => setUndoTrip((curr) => (curr?.id === trip.id ? null : curr)), 5000);
  };

  const handleDuplicate = (trip: Itinerary) => {
    const copy: Itinerary = {
      ...trip,
      id: `${trip.id}-copy-${Date.now()}`,
      destination: `${trip.destination} (Copy)`,
    };
    saveTrip(copy);
    showToast(`Duplicated ${trip.destination}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)] transition-colors duration-300">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col pb-24 animate-fade-in-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-heading font-bold text-3xl">My Trips</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums bg-[#005C55]/12 text-[#005C55] dark:bg-[#80D5CB]/15 dark:text-[#80D5CB]">
                {trips.length}
              </span>
            </div>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Saved locally in this browser—clearing browser data deletes them.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
            <div className="inline-flex items-center gap-1">
              <Button
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                className="!px-3.5 !py-2 !text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import</span>
              </Button>
              <button
                type="button"
                onClick={() => setShowImportInfo((v) => !v)}
                aria-label="Import format details"
                aria-expanded={showImportInfo}
                className="w-8 h-8 rounded-full border border-[var(--color-outline-subtle)] bg-[var(--color-surface-card)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[#005C55] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55]"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>

            {showImportInfo && (
              <div className="absolute right-0 top-11 z-30 w-64 p-3 rounded-2xl bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] shadow-lg text-xs text-[var(--color-text-secondary)] animate-fade-in-up">
                <div className="flex items-start justify-between gap-2">
                  <p className="leading-relaxed">
                    Accepts exported Voyago JSON backups (version 1, up to 2 MB). Duplicate IDs are skipped automatically.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowImportInfo(false)}
                    aria-label="Close import help"
                    className="text-[var(--color-outline)] hover:text-[var(--color-text-primary)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <Button
              variant="secondary"
              disabled={trips.length === 0}
              onClick={handleExportAll}
              className="!px-3.5 !py-2 !text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export all</span>
            </Button>

            {trips.length > 0 && (
              <>
                <Button
                  variant="secondary"
                  onClick={() => {
                    if (window.confirm('Clear all saved trips from this browser?')) {
                      clearAllTrips();
                    }
                  }}
                  className="!px-4 !py-2 !text-xs text-[#BA1A1A] dark:text-[#FFB4AB]"
                >
                  Clear all trips
                </Button>
                <Button onClick={() => navigate('/')} className="!px-4 !py-2 !text-xs">
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Trip</span>
                </Button>
              </>
            )}
          </div>
        </div>

        {trips.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[var(--color-outline)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search saved trips..."
                  aria-label="Search saved trips"
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] text-sm focus:outline-none focus:border-[#005C55]"
                />
              </div>
              <Chip selected={favOnly} onClick={() => setFavOnly((v) => !v)}>
                Favourites
              </Chip>
            </div>
            <div className="flex items-center gap-3 text-xs shrink-0">
              <span className="text-[var(--color-text-secondary)]">
                {displayedTrips.length} {displayedTrips.length === 1 ? 'trip' : 'trips'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'upcoming' | 'newest' | 'budget')}
                aria-label="Sort trips"
                className="px-3 py-1.5 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] text-xs font-medium focus:outline-none focus:border-[#005C55] cursor-pointer"
              >
                <option value="upcoming">Upcoming first</option>
                <option value="newest">Newest saved</option>
                <option value="budget">Budget: High to Low</option>
              </select>
            </div>
          </div>
        )}

        {displayedTrips.length === 0 ? (
          <div className="flex-1 flex flex-col justify-center space-y-8 py-4">
            <Card className="p-12 text-center space-y-4 max-w-md mx-auto">
              <div className="w-12 h-12 rounded-full bg-[#005C55]/10 text-[#005C55] dark:text-[#80D5CB] flex items-center justify-center mx-auto">
                <Compass className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="font-heading font-bold text-lg">
                  {trips.length > 0 ? 'No matching trips' : 'No saved trips yet'}
                </h2>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {trips.length > 0
                    ? 'Try clearing your search or filter to see all saved trips.'
                    : 'Plan your first trip in seconds and it will appear right here.'}
                </p>
              </div>
              {trips.length > 0 ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery('');
                    setFavOnly(false);
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button onClick={() => navigate('/')} className="group hover:shadow-lg transition-all">
                  <Plus className="w-4 h-4" />
                  <span>Plan a Trip</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              )}
            </Card>

            {trips.length === 0 && (
              <div className="space-y-3">
                <h3 className="font-heading font-bold text-sm text-center text-[var(--color-text-secondary)]">
                  Suggested destinations to get started
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
                  {(destinations as DestinationGuide[])
                    .filter((d) => isInSeason(d.bestTime, today))
                    .slice(0, 3)
                    .map((d, idx) => (
                      <Link
                        key={d.slug}
                        to={`/destination/${d.slug}`}
                        style={{ animationDelay: `${idx * 80}ms` }}
                        className="group rounded-2xl border border-[var(--color-outline-subtle)] bg-[var(--color-surface-card)] p-3.5 flex items-center gap-3 hover:border-[#005C55] hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55] transition-all duration-200 animate-fade-in-up"
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[var(--color-surface-container)]">
                          <img
                            src={d.heroImage}
                            alt={d.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[#15803D] text-white">
                            Best time
                          </span>
                          <div className="font-heading font-bold text-xs truncate text-[var(--color-text-primary)]">
                            {d.name}
                          </div>
                          <div className="tabular-nums text-[11px] text-[#005C55] dark:text-[#80D5CB]">
                            Est. {formatINR(d.estimatedCost)} for 2 guests · {d.daysCount} days
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[var(--color-text-secondary)] group-hover:translate-x-1 group-hover:text-[#005C55] transition-all shrink-0" />
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {displayedTrips.map((trip, idx) => {
              const parsed = parseFormattedDateRange(trip.dates);
              const isCompleted = parsed ? isBeforeToday(parsed.end, today) : false;
              return (
                <Card
                  key={trip.id}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  className="overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-lg transition-all duration-200 animate-fade-in-up"
                >
                  <div className="relative aspect-[16/10] bg-gradient-to-br from-[#005C55]/20 to-[#FD651E]/20 overflow-hidden flex items-center justify-center">
                    {trip.image ? (
                      <img
                        src={trip.image}
                        alt={trip.destination}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Landmark className="w-6 h-6 text-[#005C55] dark:text-[#80D5CB]" />
                    )}
                    {isCompleted && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-semibold">
                        Completed
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h2 className="font-heading font-bold text-base">
                          {trip.destination}
                        </h2>
                        <span className="tabular-nums text-xs font-semibold text-[#A73A00] dark:text-[#FFB596]">
                          {formatINR(trip.budget)}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                        {trip.dates} · {trip.travelers} {trip.travelers === 1 ? 'Traveler' : 'Travelers'} · {trip.travelStyle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--color-outline-subtle)]">
                      <Button
                        onClick={() => {
                          setActiveItinerary(trip);
                          navigate('/itinerary');
                        }}
                        className="!px-3.5 !py-1.5 !text-xs"
                      >
                        Open
                      </Button>
                      <div className="flex items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => handleDuplicate(trip)}
                          aria-label={`Duplicate ${trip.destination}`}
                          className="inline-flex items-center gap-1 text-[var(--color-text-secondary)] hover:text-[#005C55] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Duplicate</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportSingle(trip)}
                          aria-label={`Export ${trip.destination}`}
                          className="inline-flex items-center gap-1 text-[var(--color-text-secondary)] hover:text-[#005C55] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(trip)}
                          className="inline-flex items-center gap-1 font-medium text-[#BA1A1A] dark:text-[#FFB4AB] hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {undoTrip && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] shadow-xl flex items-center gap-3 text-xs animate-fade-in-up"
        >
          <span>Deleted {undoTrip.destination}</span>
          <button
            type="button"
            onClick={() => {
              saveTrip(undoTrip);
              setUndoTrip(null);
            }}
            className="inline-flex items-center gap-1 font-semibold text-[#005C55] dark:text-[#80D5CB] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Undo
          </button>
        </div>
      )}

      {toastMsg && (
        <div
          role="status"
          className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full text-xs font-semibold shadow-lg animate-fade-in-up ${
            toastMsg.isError ? 'bg-[#BA1A1A] text-white' : 'bg-[#005C55] text-white'
          }`}
        >
          {toastMsg.text}
        </div>
      )}

      <Footer />
      <FloatingAIChat />
    </div>
  );
}
