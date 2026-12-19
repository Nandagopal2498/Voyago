import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CloudOff, RefreshCw } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { FloatingAIChat } from '../components/FloatingAIChat';
import { Button, Card } from '../components/ui';
import { useVoyagoStore } from '../store/useVoyagoStore';
import { formatINR } from '../lib/format';
import { getDefaultDateRange } from '../lib/dateUtils';

export type GenerationErrorType =
  | 'Rate limit reached'
  | 'Network error'
  | 'Invalid response'
  | 'Missing GEMINI_API_KEY';

export function GenerationFailedPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pendingTripConfig } = useVoyagoStore();

  const errorType: GenerationErrorType =
    (location.state as { errorType?: GenerationErrorType } | null)?.errorType ||
    'Rate limit reached';

  const [cooldown, setCooldown] = useState(errorType === 'Rate limit reached' ? 5 : 0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const trip = pendingTripConfig || {
    destination: 'Kyoto, Japan',
    dates: getDefaultDateRange().formatted,
    travelers: 2,
    budget: 125000,
    travelStyle: 'Cultural',
    interests: ['Temples', 'Nature'],
  };

  const cityName = trip.destination.split(',')[0];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 pb-24">
        <Card className="w-full max-w-lg p-8 text-center space-y-5 border-[#BA1A1A]/35 dark:border-[#FFB4AB]/30">
          <div className="w-14 h-14 rounded-full bg-[#FFDAD6] dark:bg-[#93000A]/50 text-[#BA1A1A] dark:text-[#FFB4AB] flex items-center justify-center mx-auto">
            <CloudOff className="w-6 h-6" />
          </div>

          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#FFDAD6] dark:bg-[#93000A]/50 text-[#BA1A1A] dark:text-[#FFB4AB] text-[11px] font-semibold">
              {errorType}
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="font-heading font-bold text-2xl">
              Failed to generate your trip plan
            </h1>
            <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {errorType === 'Missing GEMINI_API_KEY'
                ? 'Add your GEMINI_API_KEY in the .env file and restart the app.'
                : errorType === 'Rate limit reached'
                ? `Our AI planner hit a temporary rate limit while building your ${cityName} route. Your trip settings are still saved—try generating again in a moment.`
                : `Our AI planner hit a ${errorType.toLowerCase()} while building your ${cityName} route. Your trip settings are still saved—try generating again in a moment.`}
            </p>
          </div>

          {/* Summary Strip */}
          <div className="rounded-xl bg-[var(--color-surface-container)]/70 px-4 py-3 flex items-center justify-between gap-3 text-left">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                {trip.destination} · 4 Days
              </p>
              <p className="text-[11px] font-mono-num text-[var(--color-text-secondary)]">
                {trip.dates} · {trip.travelers} Travelers · {formatINR(trip.budget)}
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#005C55] dark:text-[#80D5CB] shrink-0">
              Draft saved
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button
              disabled={cooldown > 0}
              onClick={() => navigate('/planning')}
            >
              <RefreshCw className="w-4 h-4" />
              <span>{cooldown > 0 ? `Retry (${cooldown}s)` : 'Retry'}</span>
            </Button>
            <Button variant="secondary" onClick={() => navigate('/')}>
              Edit search
            </Button>
          </div>
        </Card>
      </main>

      <FloatingAIChat />
    </div>
  );
}
