import React, { useState } from 'react';
import { ArrowRight, Landmark, Heart } from 'lucide-react';
import { DestinationGuide } from '../types/voyago';
import { formatINR } from '../lib/format';
import { isInSeason, getToday } from '../lib/dateUtils';
import { useVoyagoStore } from '../store/useVoyagoStore';
import { Card } from './ui';

interface DestinationCardProps {
  dest: DestinationGuide;
  onClick?: () => void;
  bestThisMonth?: boolean;
  rating?: string;
  onQuickView?: () => void;
}

export function DestinationCard({
  dest,
  onClick,
  bestThisMonth = false,
  rating,
  onQuickView,
}: DestinationCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const { favourites, toggleFavourite } = useVoyagoStore();
  const isFav = favourites.includes(dest.slug);
  const inSeason = isInSeason(dest.bestTime, getToday());

  return (
    <Card
      onClick={onClick}
      className="overflow-hidden flex flex-col h-full cursor-pointer hover:border-[#005C55]/50 hover:ring-2 hover:ring-[#005C55]/15 dark:hover:ring-[#80D5CB]/15 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 group"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-[#005C55]/20 to-[#FD651E]/20">
        {!loaded && !errored && (
          <div className="absolute inset-0 animate-pulse bg-[var(--color-surface-container)]" />
        )}
        {errored && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-[var(--color-text-secondary)]">
            <Landmark className="w-6 h-6 text-[#005C55] dark:text-[#80D5CB]" />
            <span className="text-xs font-semibold">{dest.name}</span>
          </div>
        )}
        {!errored && (
          <img
            src={dest.heroImage}
            alt={dest.name}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setErrored(true)}
            className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
        <span
          className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold shadow-xs ${
            inSeason
              ? 'bg-[#15803D] text-white'
              : 'bg-black/75 text-white'
          }`}
        >
          {inSeason ? 'In season now' : 'Off-season now'}
        </span>
        {rating && (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-xs text-white text-[11px] font-semibold">
            ★ {rating}
          </span>
        )}
        {onQuickView && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView();
            }}
            className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#151F1E]/95 text-[#005C55] dark:text-[#80D5CB] text-[11px] font-semibold shadow-sm opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200 cursor-pointer"
          >
            Quick View
          </button>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavourite(dest.slug);
          }}
          aria-label={isFav ? `Remove ${dest.name} from favourites` : `Save ${dest.name} to favourites`}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 dark:bg-[#151F1E]/90 flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 transition-transform"
        >
          <Heart
            className={`w-4 h-4 transition-transform ${
              isFav ? 'fill-[#BA1A1A] text-[#BA1A1A] animate-heart-pop' : 'text-[var(--color-text-secondary)]'
            }`}
          />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-heading font-bold text-[15px] text-[var(--color-text-primary)]">
            {dest.name}
          </h3>
          <p className="tabular-nums text-[11px] font-medium text-[#005C55] dark:text-[#80D5CB] mt-0.5">
            Est. {formatINR(dest.estimatedCost)} per trip
          </p>
          <p className="tabular-nums text-[11px] text-[var(--color-text-secondary)]">
            Typical {dest.daysCount} days · 2 guests
          </p>
          <p className="text-[10px] text-[var(--color-text-secondary)] mt-0.5">
            Flights not included
          </p>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1.5 leading-relaxed">
            {dest.tagline}
          </p>
        </div>
        <div className="pt-2 border-t border-[var(--color-outline-subtle)] flex items-center justify-between text-[11px]">
          <span className="text-[var(--color-text-secondary)]">Best: {dest.bestTime}</span>
          <span className="font-semibold text-[#005C55] dark:text-[#80D5CB] inline-flex items-center gap-1">
            Explore <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-200" />
          </span>
        </div>
      </div>
    </Card>
  );
}
