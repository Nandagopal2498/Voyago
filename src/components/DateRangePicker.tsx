import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { getToday, formatDate } from '../lib/dateUtils';

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, days: number): Date {
  const res = new Date(d);
  res.setDate(res.getDate() + days);
  return startOfDay(res);
}

export function getDefaultDateRange(now: Date = new Date()): {
  start: Date;
  end: Date;
  formatted: string;
  days: number;
} {
  const today = startOfDay(now);
  const end = addDays(today, 3);
  return {
    start: today,
    end,
    formatted: formatDateRange(today, end),
    days: 4,
  };
}

export function formatDateRange(start: Date, end: Date): string {
  const sDay = start.getDate();
  const sMon = start.toLocaleString('en-US', { month: 'short' });
  const eDay = end.getDate();
  const eMon = end.toLocaleString('en-US', { month: 'short' });
  const year = end.getFullYear();
  if (start.getTime() === end.getTime()) {
    return `${sDay} ${sMon}, ${year}`;
  }
  if (start.getFullYear() === end.getFullYear()) {
    return `${sDay} ${sMon} – ${eDay} ${eMon}, ${year}`;
  }
  return `${sDay} ${sMon} ${start.getFullYear()} – ${eDay} ${eMon} ${year}`;
}

interface DateRangePickerProps {
  value: string;
  onChange: (formatted: string, start: Date, end: Date) => void;
}

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [today, setToday] = useState<Date>(() => startOfDay(new Date()));

  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [viewMonth, setViewMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [range, setRange] = useState<{ start: Date | null; end: Date | null }>(() => ({
    start: today,
    end: addDays(today, 3),
  }));
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [activePreset, setActivePreset] = useState<string>('From today');
  const containerRef = useRef<HTMLDivElement>(null);

  const draftStart = range.start;
  const draftEnd = range.end;

  useEffect(() => {
    const checkDateRollover = () => {
      const currentToday = startOfDay(new Date());
      if (currentToday.getTime() !== today.getTime()) {
        setToday(currentToday);
        if (!range.start || range.start < currentToday) {
          const newEnd = addDays(currentToday, 3);
          setRange({ start: currentToday, end: newEnd });
          setViewMonth(new Date(currentToday.getFullYear(), currentToday.getMonth(), 1));
          setActivePreset('From today');
          onChange(formatDateRange(currentToday, newEnd), currentToday, newEnd);
        }
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkDateRollover();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', checkDateRollover);

    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
    const timer = window.setTimeout(checkDateRollover, msUntilMidnight);
    const interval = window.setInterval(checkDateRollover, 60000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', checkDateRollover);
      window.clearTimeout(timer);
      window.clearInterval(interval);
    };
  }, [today, range.start, onChange]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const applyPreset = (s: Date, e: Date, presetName: string) => {
    setRange({ start: s, end: e });
    setActivePreset(presetName);
    setViewMonth(new Date(s.getFullYear(), s.getMonth(), 1));
    onChange(formatDateRange(s, e), s, e);
    setOpen(false);
  };

  const handlePreset = (preset: string) => {
    if (preset === 'From today') {
      applyPreset(today, addDays(today, 3), preset);
    } else if (preset === 'From tomorrow') {
      const tmrw = addDays(today, 1);
      applyPreset(tmrw, addDays(tmrw, 3), preset);
    } else if (preset === 'This weekend') {
      const dayOfWeek = today.getDay();
      const daysUntilSat = (6 - dayOfWeek + 7) % 7 || 7;
      const sat = addDays(today, daysUntilSat);
      applyPreset(sat, addDays(sat, 1), preset);
    } else if (preset === 'Next week') {
      const dayOfWeek = today.getDay();
      const daysUntilMon = (8 - dayOfWeek) % 7 || 7;
      const mon = addDays(today, daysUntilMon);
      applyPreset(mon, addDays(mon, 3), preset);
    } else if (preset === 'Next month') {
      const firstNext = new Date(today.getFullYear(), today.getMonth() + 1, 1);
      applyPreset(firstNext, addDays(firstNext, 3), preset);
    } else {
      setActivePreset('Custom');
    }
  };

  const handleDayClick = (day: Date) => {
    if (day < today) return;
    setActivePreset('Custom');
    if (!draftStart || (draftStart && draftEnd)) {
      setRange({ start: day, end: null });
    } else if (day < draftStart) {
      setRange({ start: day, end: null });
    } else {
      const s = draftStart;
      const e = day;
      setRange({ start: s, end: e });
      setHoverDate(null);
      if (Math.round((e.getTime() - s.getTime()) / 86400000) + 1 <= 30) {
        onChange(formatDateRange(s, e), s, e);
        setOpen(false);
      }
    }
  };

  const tripDays =
    draftStart && draftEnd
      ? Math.round((draftEnd.getTime() - draftStart.getTime()) / 86400000) + 1
      : 0;
  const exceedsMax = tripDays > 30;

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const previewEnd = draftStart && !draftEnd && hoverDate ? hoverDate : draftEnd;
  const rangeMin =
    draftStart && previewEnd ? (previewEnd < draftStart ? previewEnd : draftStart) : draftStart;
  const rangeMax =
    draftStart && previewEnd ? (previewEnd < draftStart ? draftStart : previewEnd) : draftEnd;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          if (!open && containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setOpenUpward(rect.bottom + 380 > window.innerHeight);
          }
          setOpen((o) => !o);
        }}
        className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] text-sm text-left text-[var(--color-text-primary)] focus:outline-none focus:border-[#005C55] cursor-pointer relative truncate"
      >
        <Calendar className="w-4 h-4 text-[var(--color-outline)] absolute left-3 top-1/2 -translate-y-1/2" />
        <span>{value || 'Select dates'}</span>
      </button>

      {open && (
        <div
          className={`absolute left-0 ${
            openUpward ? 'bottom-full mb-2' : 'top-full mt-2'
          } z-50 w-80 rounded-2xl bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] shadow-2xl p-4 space-y-3`}
        >
          {/* Quick Presets */}
          <div className="flex flex-wrap gap-1.5">
            {['From today', 'From tomorrow', 'This weekend', 'Next week', 'Next month', 'Custom'].map(
              (preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePreset(preset)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition-colors ${
                    activePreset === preset
                      ? 'bg-[#005C55] text-white border-[#005C55]'
                      : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] border-[var(--color-outline-subtle)] hover:border-[#005C55]'
                  }`}
                >
                  {preset}
                </button>
              )
            )}
          </div>

          {/* Month Header */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setViewMonth(new Date(year, month - 1, 1))}
              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[var(--color-surface-container)] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-heading font-bold text-xs">
              {viewMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <button
              type="button"
              onClick={() => setViewMonth(new Date(year, month + 1, 1))}
              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[var(--color-surface-container)] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-[var(--color-text-secondary)]">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {cells.map((day, idx) => {
              if (!day) return <span key={`empty-${idx}`} />;
              const isPast = day < today;
              const isStart = rangeMin && day.getTime() === rangeMin.getTime();
              const isEnd = rangeMax && day.getTime() === rangeMax.getTime();
              const inRange =
                rangeMin && rangeMax && day > rangeMin && day < rangeMax;

              return (
                <button
                  key={formatDate(day)}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleDayClick(day)}
                  onMouseEnter={() => {
                    if (draftStart && !draftEnd && !isPast) setHoverDate(day);
                  }}
                  className={`h-8 rounded-full font-mono-num text-[11px] transition-colors ${
                    isPast
                      ? 'text-[var(--color-outline)]/40 cursor-not-allowed'
                      : isStart || isEnd
                      ? 'bg-[#005C55] text-white font-bold cursor-pointer'
                      : inRange
                      ? 'bg-[#005C55]/15 text-[#005C55] dark:text-[#80D5CB] cursor-pointer'
                      : 'hover:bg-[var(--color-surface-container)] cursor-pointer'
                  }`}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>

          {exceedsMax && (
            <p className="text-[11px] font-medium text-[#BA1A1A] dark:text-[#FFB4AB]">
              Trips can be up to 30 days long.
            </p>
          )}

          {/* Footer: Clear & Apply */}
          <div className="pt-2 border-t border-[var(--color-outline-subtle)] flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setRange({ start: null, end: null });
                setHoverDate(null);
                setActivePreset('Custom');
              }}
              className="text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={!draftStart || !draftEnd || exceedsMax}
              onClick={() => {
                if (!draftStart || !draftEnd || exceedsMax) return;
                onChange(formatDateRange(draftStart, draftEnd), draftStart, draftEnd);
                setOpen(false);
              }}
              className="px-4 py-1.5 rounded-full bg-[#005C55] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
