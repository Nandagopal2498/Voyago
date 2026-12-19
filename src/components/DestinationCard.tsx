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
  highlightQuery?: string;
  viewMode?: 'grid' | 'list';
  onFavouriteToggle?: (added: boolean, name: string) => void;
}

function HighlightText({ text, query }: { text: string; query?: string }) {
  const q = query?.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-[#FD651E]/20 text-inherit rounded px-0.5">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export function DestinationCard({
  dest,
  onClick,
  bestThisMonth = false,
  rating,
  onQuickView,
  highlightQuery,
  viewMode = 'grid',
  onFavouriteToggle,
}: DestinationCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const { favourites, toggleFavourite } = useVoyagoStore();
  const isFav = favourites.includes(dest.slug);
  const inSeason = isInSeason(dest.bestTime, getToday());

  return (
    <Card
      onClick={onClick}
      className={`overflow-hidden flex h-full cursor-pointer hover:border-[#005C55]/50 hover:ring-2 hover:ring-[#005C55]/15 dark:hover:ring-[#80D5CB]/15 hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 group ${
        viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col'
      }`}
    >
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#005C55]/20 to-[#FD651E]/20 shrink-0 ${
          viewMode === 'list' ? 'aspect-[16/10] sm:w-64 sm:aspect-auto' : 'aspect-[16/10]'
        }`}
      >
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
            className={`w-full h-full object-cover group-hover:scale-[1.06] transition-all duration-400 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
        <span
          className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold shadow-xs inline-flex items-center gap-1.5 ${
            inSeason
              ? 'bg-[#15803D] text-white'
              : 'bg-[#A73A00] text-white'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          {inSeason ? 'Best time now' : 'Off-season'}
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
            const nextAdded = !isFav;
            toggleFavourite(dest.slug);
            onFavouriteToggle?.(nextAdded, dest.name);
          }}
          aria-label={isFav ? `Remove ${dest.name} from favourites` : `Save ${dest.name} to favourites`}
          className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white/95 dark:bg-[#151F1E]/95 flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55]"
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
            <HighlightText text={dest.name} query={highlightQuery} />
          </h3>
          <p className="tabular-nums text-[11px] font-medium text-[#005C55] dark:text-[#80D5CB] mt-0.5">
            Est. {formatINR(dest.estimatedCost)} for 2 guests · {dest.daysCount} days
          </p>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1.5 leading-relaxed">
            {dest.tagline}
          </p>
          {(dest.tags || []).length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {(dest.tags || []).slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full bg-[var(--color-surface-container)] text-[10px] font-medium text-[var(--color-text-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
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
