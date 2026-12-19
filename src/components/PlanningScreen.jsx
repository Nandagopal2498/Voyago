import React, { useEffect, useState } from 'react';
import {
  Plane,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Wallet,
  ArrowRight,
} from 'lucide-react';
import { Button, Card } from './ui';
import { VoyagoLogo } from './Navbar.tsx';
import { formatINR } from '../lib/format';

export function PlanningScreen({ tripConfig, progress = 15, isReady, onCancel, onComplete, onRetry }) {
  const [takingLong, setTakingLong] = useState(false);

  useEffect(() => {
    if (isReady) {
      setTakingLong(false);
      document.getElementById('view-ready-itinerary-btn')?.focus();
      return;
    }
    const timer = setTimeout(() => setTakingLong(true), 25000);
    return () => clearTimeout(timer);
  }, [isReady, progress]);

  const destination = tripConfig?.destination || 'your destination';
  const dates = tripConfig?.dates || '';
  const travelers = tripConfig?.travelers || 2;
  const budget = tripConfig?.budget || 120000;

  const steps = [
    {
      title: `Finding top places in ${destination}`,
      subtitle: 'Selecting stops, timings, and local highlights',
      status: progress >= 40 ? 'done' : 'active',
      icon: CheckCircle2,
    },
    {
      title: 'Optimizing route and travel time between stops',
      subtitle: 'Sequencing daily stops with coordinates and transit',
      status: progress >= 85 ? 'done' : progress >= 40 ? 'active' : 'pending',
      icon: RefreshCw,
    },
    {
      title: `Estimating budget within ${formatINR(budget)}`,
      subtitle: 'Balancing stay, food, transit, and activities',
      status: isReady ? 'done' : progress >= 85 ? 'active' : 'pending',
      icon: Wallet,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <header className="h-16 border-b border-[var(--color-outline-subtle)] bg-[var(--color-surface)] px-4 sm:px-6 flex items-center justify-between">
        <VoyagoLogo />
        <button
          type="button"
          onClick={onCancel}
          className="text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
        >
          Cancel
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <Card className="w-full max-w-lg p-6 sm:p-8 text-center space-y-6">
          <div className="relative w-16 h-16 mx-auto">
            <div className="w-16 h-16 rounded-full bg-[#005C55]/12 dark:bg-[#80D5CB]/15 flex items-center justify-center text-[#005C55] dark:text-[#80D5CB]">
              <Plane className="w-7 h-7" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#A73A00] text-white flex items-center justify-center shadow-sm border-2 border-[var(--color-surface-card)]">
              <Sparkles className="w-3 h-3" />
            </span>
          </div>

          <div className="space-y-2.5">
            <h1 className="font-heading font-bold text-xl sm:text-2xl text-[var(--color-text-primary)]">
              {isReady ? 'Your trip is ready' : 'Voyago is planning your trip...'}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-surface-container)] font-medium">{destination}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-surface-container)]">{dates}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-surface-container)]">{travelers} {travelers === 1 ? 'traveler' : 'travelers'}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-surface-container)] tabular-nums font-medium">{formatINR(budget)}</span>
            </div>
          </div>

          <div className="space-y-2 text-left">
            <div className="w-full h-2.5 rounded-full bg-[var(--color-surface-container)] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#005C55] to-[#14B8A6] shadow-[0_0_12px_rgba(20,184,166,0.4)] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div
              aria-live="polite"
              className="flex items-center justify-between tabular-nums text-xs text-[var(--color-text-secondary)]"
            >
              <span>
                {isReady
                  ? 'Itinerary ready!'
                  : progress < 40
                  ? 'Finding top places...'
                  : progress < 90
                  ? 'Optimizing daily route...'
                  : 'Estimating budget & weather...'}
              </span>
              <span>{progress}%</span>
            </div>
          </div>

          <div className="space-y-2.5 text-left">
            {steps.map((step) => {
              const Icon = step.icon;
              const isDone = step.status === 'done';
              const isActive = step.status === 'active';

              return (
                <div
                  key={step.title}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors ${
                    isActive
                      ? 'bg-[#005C55]/8 dark:bg-[#0F766E]/20 border-[#005C55]/40'
                      : isDone
                      ? 'bg-[var(--color-surface-container)]/70 border-transparent'
                      : 'bg-[var(--color-surface)] border-[var(--color-outline-subtle)] opacity-70'
                  }`}
                >
                  <div
                    className={`mt-0.5 shrink-0 ${
                      isDone || isReady
                        ? 'text-[#15803D] dark:text-[#4ADE80]'
                        : isActive
                        ? 'text-[#005C55] dark:text-[#80D5CB]'
                        : 'text-[var(--color-outline)]'
                    }`}
                  >
                    {isDone || isReady ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Icon className={`w-4 h-4 ${isActive ? 'animate-spin' : ''}`} />
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                      {step.title}
                    </p>
                    <p className="text-[11px] text-[var(--color-text-secondary)]">
                      {step.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-1 flex flex-col items-center gap-3">
            <Button
              id="view-ready-itinerary-btn"
              onClick={onComplete}
              disabled={!isReady}
              className="w-full sm:w-auto focus-visible:ring-2 focus-visible:ring-[#005C55] focus-visible:ring-offset-2"
            >
              <span>View ready itinerary</span>
              <ArrowRight className="w-4 h-4" />
            </Button>

            {takingLong && !isReady && (
              <div className="flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
                <span>Taking longer than usual...</span>
                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="font-semibold text-[#005C55] dark:text-[#80D5CB] hover:underline cursor-pointer"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
            <Button
              variant="secondary"
              onClick={onCancel}
              className="!text-xs"
            >
              Edit trip
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
