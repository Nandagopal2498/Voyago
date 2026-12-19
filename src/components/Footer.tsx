import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { getToday } from '../lib/dateUtils';
import { useVoyagoStore } from '../store/useVoyagoStore';

export function Footer() {
  const year = getToday().getFullYear();
  const { setChatOpen } = useVoyagoStore();

  return (
    <footer className="border-t border-[var(--color-outline-subtle)] bg-[var(--color-surface-card)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 sm:pb-10 sm:pr-44 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs text-[var(--color-text-secondary)]">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#005C55] dark:text-[#80D5CB]" />
            <span className="font-heading font-bold text-sm text-[var(--color-text-primary)]">
              Voyago
            </span>
          </div>
          <p className="leading-relaxed">
            Local-first AI travel planner. Build day-by-day itineraries with interactive route maps and realistic ₹ budgets.
          </p>
          <p className="text-[11px] font-medium text-[#005C55] dark:text-[#80D5CB]">
            Trips are saved only in your browser.
          </p>
          <p className="text-[11px] opacity-80">
            © {year} Voyago · Estimates only, flights not included.
          </p>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[var(--color-text-primary)]">
            Quick links
          </h3>
          <nav className="flex flex-col gap-2" aria-label="Footer navigation">
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="hover:text-[#005C55] dark:hover:text-[#80D5CB] w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55] rounded"
            >
              Plan a Trip
            </Link>
            <Link
              to="/explore"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="hover:text-[#005C55] dark:hover:text-[#80D5CB] w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55] rounded"
            >
              Explore
            </Link>
            <Link
              to="/trips"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="hover:text-[#005C55] dark:hover:text-[#80D5CB] w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55] rounded"
            >
              My Trips
            </Link>
            <Link
              to="/#faq"
              onClick={() => {
                setTimeout(() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }), 50);
              }}
              className="hover:text-[#005C55] dark:hover:text-[#80D5CB] w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55] rounded"
            >
              FAQ
            </Link>
          </nav>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[var(--color-text-primary)]">
            About &amp; Privacy
          </h3>
          <div className="space-y-2 leading-relaxed">
            <p>
              <strong className="text-[var(--color-text-primary)]">About:</strong> Instant route planning with no account, login, or tracking cookies.
            </p>
            <p>
              <strong className="text-[var(--color-text-primary)]">Privacy:</strong> Your saved trips, notes, and favourites stay in localStorage on your device.
            </p>
            <p>
              <strong className="text-[var(--color-text-primary)]">Contact:</strong> Questions or ideas?{' '}
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="font-semibold text-[#005C55] dark:text-[#80D5CB] hover:underline cursor-pointer"
              >
                Open Ask Voyago AI
              </button>{' '}
              anytime.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
