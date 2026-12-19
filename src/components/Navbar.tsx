import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Sun, Moon, Menu, X } from 'lucide-react';
import { useVoyagoStore } from '../store/useVoyagoStore';

export function VoyagoLogo() {
  const baseUrl = import.meta.env.BASE_URL || '/';

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
      return;
    }
    e.preventDefault();
    window.location.assign(baseUrl);
  };

  return (
    <a
      href={baseUrl}
      aria-label="Voyago home"
      onClick={handleLogoClick}
      className="inline-flex items-center gap-2.5 cursor-pointer relative z-10"
    >
      <span className="w-8 h-8 rounded-full bg-[#005C55] text-white flex items-center justify-center shadow-xs">
        <Compass className="w-4 h-4" />
      </span>
      <span className="font-heading font-bold text-lg tracking-tight text-[var(--color-text-primary)]">
        Voyago
      </span>
    </a>
  );
}

export function Navbar() {
  const { trips, dark, toggleDark } = useVoyagoStore();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === '/';
  const isExplore = pathname.startsWith('/explore') || pathname.startsWith('/destination');
  const isTrips = pathname.startsWith('/trips');

  const activeClass =
    'text-[#005C55] dark:text-[#80D5CB] font-semibold underline underline-offset-4';
  const inactiveClass =
    'text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]';

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-surface)] border-b border-[var(--color-outline-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <VoyagoLogo />

        <nav className="hidden sm:flex items-center gap-7 text-sm font-medium">
          <Link to="/" className={`transition-colors ${isHome ? activeClass : inactiveClass}`}>
            Plan a Trip
          </Link>
          <Link
            to="/explore"
            className={`transition-colors ${isExplore ? activeClass : inactiveClass}`}
          >
            Explore
          </Link>
          <Link
            to="/trips"
            className={`inline-flex items-center gap-1.5 transition-colors ${
              isTrips ? activeClass : inactiveClass
            }`}
          >
            <span>My Trips</span>
            {trips.length > 0 && (
              <span className="font-mono-num text-[11px] px-1.5 py-0.5 rounded-full bg-[var(--color-surface-container)] text-[var(--color-text-primary)]">
                {trips.length}
              </span>
            )}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDark}
            aria-label="Toggle light and dark mode"
            className="w-9 h-9 rounded-full border border-[var(--color-outline-subtle)] bg-[var(--color-surface-card)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-container)] transition-colors cursor-pointer"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="sm:hidden w-9 h-9 rounded-full border border-[var(--color-outline-subtle)] bg-[var(--color-surface-card)] flex items-center justify-center text-[var(--color-text-secondary)] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="sm:hidden border-t border-[var(--color-outline-subtle)] bg-[var(--color-surface)] px-4 py-3 flex flex-col gap-3 text-sm font-medium">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className={isHome ? activeClass : inactiveClass}
          >
            Plan a Trip
          </Link>
          <Link
            to="/explore"
            onClick={() => setMobileOpen(false)}
            className={isExplore ? activeClass : inactiveClass}
          >
            Explore
          </Link>
          <Link
            to="/trips"
            onClick={() => setMobileOpen(false)}
            className={`inline-flex items-center gap-1.5 ${isTrips ? activeClass : inactiveClass}`}
          >
            <span>My Trips</span>
            {trips.length > 0 && (
              <span className="font-mono-num text-[11px] px-1.5 py-0.5 rounded-full bg-[var(--color-surface-container)] text-[var(--color-text-primary)]">
                {trips.length}
              </span>
            )}
          </Link>
        </div>
      )}
    </header>
  );
}
