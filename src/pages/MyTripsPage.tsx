import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash2, Compass, Landmark, Search, Download, Upload, Copy, RotateCcw } from 'lucide-react';
import { useVoyagoStore } from '../store/useVoyagoStore';
import { formatINR } from '../lib/format';
import { formatDate, getToday, getDefaultDateRange, isBeforeToday, parseFormattedDateRange } from '../lib/dateUtils';
import destinations from '../data/destinations.json';
import { DestinationGuide } from '../types/voyago';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { FloatingAIChat } from '../components/FloatingAIChat';
import { Button, Card } from '../components/ui';

export function MyTripsPage() {
  const navigate = useNavigate();
  const { trips, saveTrip, deleteTrip, clearAllTrips, setActiveItinerary, setPendingTripConfig } = useVoyagoStore();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'date'>('newest');
  const [undoTrip, setUndoTrip] = useState<typeof trips[0] | null>(null);
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = trips.filter((t) => {
    const q = query.trim().toLowerCase();
    return !q || t.destination.toLowerCase().includes(q) || t.dates.toLowerCase().includes(q);
  });

  const displayedTrips = [...filtered].sort((a, b) => {
    if (sortBy === 'date') {
      const da = parseFormattedDateRange(a.dates)?.start.getTime() ?? 0;
      const db = parseFormattedDateRange(b.dates)?.start.getTime() ?? 0;
      return da - db;
    }
    return 0;
  });

  const handleExport = () => {
    const payload = { version: 1, exportedAt: formatDate(getToday()), trips };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voyago-trips-${formatDate(getToday())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setImportError('File is too large (max 2 MB).');
      return;
    }
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.trips)) {
        setImportError('Invalid Voyago backup file.');
        return;
      }
      const existingIds = new Set(trips.map((t) => t.id));
      const validTrips = parsed.trips.filter(
        (t: any) => t && t.id && t.destination && Array.isArray(t.days) && !existingIds.has(t.id)
      );
      validTrips.forEach((t: any) => saveTrip(t));
    } catch {
      setImportError('Could not read JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 flex-1 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading font-bold text-3xl">My Trips</h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Saved locally in this browser—clearing browser data deletes them.
            </p>
            <p className="text-[11px] text-[var(--color-outline)] mt-0.5">
              Import accepts exported Voyago JSON backups (version 1, max 2 MB).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              className="!px-3.5 !py-2 !text-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import</span>
            </Button>
            {trips.length > 0 && (
              <>
                <Button variant="secondary" onClick={handleExport} className="!px-3.5 !py-2 !text-xs">
                  <Download className="w-3.5 h-3.5" />
                  <span>Export</span>
                </Button>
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

        {importError && (
          <div className="p-3 rounded-xl bg-[#FFDAD6] text-[#BA1A1A] text-xs font-medium">
            {importError}
          </div>
        )}

        {trips.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
            <div className="flex items-center gap-3 text-xs">
              <span className="text-[var(--color-text-secondary)]">
                {displayedTrips.length} {displayedTrips.length === 1 ? 'trip' : 'trips'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'date')}
                aria-label="Sort trips"
                className="px-3 py-1.5 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] text-xs font-medium focus:outline-none focus:border-[#005C55] cursor-pointer"
              >
                <option value="newest">Newest</option>
                <option value="date">Trip date</option>
              </select>
            </div>
          </div>
        )}

        {displayedTrips.length === 0 ? (
          <div className="space-y-8">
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
                    ? 'Try clearing your search to see all saved trips.'
                    : 'Plan your first trip in seconds and it will appear right here.'}
                </p>
              </div>
              {trips.length > 0 ? (
                <Button variant="secondary" onClick={() => setQuery('')}>
                  Clear search
                </Button>
              ) : (
                <Button onClick={() => navigate('/')}>
                  <Plus className="w-4 h-4" />
                  <span>Plan a Trip</span>
                </Button>
              )}
            </Card>

            {trips.length === 0 && (
              <div className="space-y-3">
                <h3 className="font-heading font-bold text-sm text-center text-[var(--color-text-secondary)]">
                  Suggested destinations to get started
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
                  {(destinations as DestinationGuide[]).slice(0, 3).map((d) => (
                    <Link
                      key={d.slug}
                      to="/"
                      onClick={() =>
                        setPendingTripConfig({
                          destination: d.name,
                          dates: getDefaultDateRange().formatted,
                          travelers: 2,
                          budget: d.estimatedCost,
                          travelStyle: 'Balanced',
                          interests: [],
                        })
                      }
                      className="rounded-2xl border border-[var(--color-outline-subtle)] bg-[var(--color-surface-card)] p-3 flex items-center gap-3 hover:border-[#005C55] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55] transition-all"
                    >
                      <img
                        src={d.heroImage}
                        alt={d.name}
                        loading="lazy"
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-heading font-bold text-xs truncate text-[var(--color-text-primary)]">
                          {d.name}
                        </div>
                        <div className="tabular-nums text-[11px] text-[#005C55] dark:text-[#80D5CB]">
                          Est. {formatINR(d.estimatedCost)} per trip
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {displayedTrips.map((trip) => (
              <Card key={trip.id} className="overflow-hidden flex flex-col">
                <div className="aspect-[16/10] bg-gradient-to-br from-[#005C55]/20 to-[#FD651E]/20 overflow-hidden flex items-center justify-center">
                  {trip.image ? (
                    <img
                      src={trip.image}
                      alt={trip.destination}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Landmark className="w-6 h-6 text-[#005C55] dark:text-[#80D5CB]" />
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-heading font-bold text-base">
                        {trip.destination}
                      </h2>
                      <span className="font-mono-num text-xs font-semibold text-[#A73A00] dark:text-[#FFB596]">
                        {formatINR(trip.budget)}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                      {trip.dates} · {trip.travelers} Travelers · {trip.travelStyle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--color-outline-subtle)]">
                    <Button
                      onClick={() => {
                        setActiveItinerary(trip);
                        navigate('/itinerary');
                      }}
                      className="!px-4 !py-1.5 !text-xs"
                    >
                      Open Itinerary
                    </Button>
                    <button
                      type="button"
                      onClick={() => deleteTrip(trip.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#BA1A1A] dark:text-[#FFB4AB] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Footer />
      <FloatingAIChat />
    </div>
  );
}
