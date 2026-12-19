export function getToday(now: Date = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function addDays(d: Date, days: number): Date {
  const res = new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
  return new Date(res.getFullYear(), res.getMonth(), res.getDate());
}

export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDate(str: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return dt;
}

export function isBeforeToday(d: Date, now: Date = new Date()): boolean {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() < getToday(now).getTime();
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

export function getDefaultDateRange(now: Date = new Date()): {
  start: Date;
  end: Date;
  startStr: string;
  endStr: string;
  formatted: string;
  days: number;
} {
  const start = getToday(now);
  const end = addDays(start, 3);
  return {
    start,
    end,
    startStr: formatDate(start),
    endStr: formatDate(end),
    formatted: formatDateRange(start, end),
    days: 4,
  };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function parseFormattedDateRange(formatted: string): { start: Date; end: Date } | null {
  if (!formatted) return null;
  // Match "18 Dec – 21 Dec, 2026"
  const sameYear = /^(\d{1,2})\s+([A-Za-z]{3})\s*[–-]\s*(\d{1,2})\s+([A-Za-z]{3}),\s*(\d{4})$/.exec(
    formatted.trim()
  );
  if (sameYear) {
    const sMon = MONTHS.indexOf(sameYear[2]);
    const eMon = MONTHS.indexOf(sameYear[4]);
    const y = Number(sameYear[5]);
    if (sMon !== -1 && eMon !== -1) {
      return {
        start: new Date(y, sMon, Number(sameYear[1])),
        end: new Date(y, eMon, Number(sameYear[3])),
      };
    }
  }
  // Match "31 Dec 2026 – 3 Jan 2027"
  const crossYear = /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})\s*[–-]\s*(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/.exec(
    formatted.trim()
  );
  if (crossYear) {
    const sMon = MONTHS.indexOf(crossYear[2]);
    const eMon = MONTHS.indexOf(crossYear[5]);
    if (sMon !== -1 && eMon !== -1) {
      return {
        start: new Date(Number(crossYear[3]), sMon, Number(crossYear[1])),
        end: new Date(Number(crossYear[6]), eMon, Number(crossYear[4])),
      };
    }
  }
  // Match single day "18 Dec, 2026"
  const single = /^(\d{1,2})\s+([A-Za-z]{3}),\s*(\d{4})$/.exec(formatted.trim());
  if (single) {
    const mon = MONTHS.indexOf(single[2]);
    if (mon !== -1) {
      const d = new Date(Number(single[3]), mon, Number(single[1]));
      return { start: d, end: d };
    }
  }
  return null;
}

export function sanitizeDateRange(
  formatted: string | undefined,
  now: Date = new Date()
): { start: Date; end: Date; formatted: string } {
  const parsed = formatted ? parseFormattedDateRange(formatted) : null;
  if (!parsed || isBeforeToday(parsed.start, now)) {
    const def = getDefaultDateRange(now);
    return { start: def.start, end: def.end, formatted: def.formatted };
  }
  if (parsed.end.getTime() < parsed.start.getTime()) {
    const end = addDays(parsed.start, 3);
    return { start: parsed.start, end, formatted: formatDateRange(parsed.start, end) };
  }
  return {
    start: parsed.start,
    end: parsed.end,
    formatted: formatDateRange(parsed.start, parsed.end),
  };
}

export function isInSeason(bestTime: string, date: Date = getToday()): boolean {
  if (!bestTime) return true;
  const idx = date.getMonth();
  const mon = MONTHS[idx];
  if (bestTime.includes(mon)) return true;
  const ranges = [...bestTime.matchAll(/([A-Za-z]{3})\s*[–-]\s*([A-Za-z]{3})/g)];
  if (ranges.length === 0) return true;
  return ranges.some(([, s, e]) => {
    const si = MONTHS.indexOf(s);
    const ei = MONTHS.indexOf(e);
    if (si === -1 || ei === -1) return false;
    return si <= ei ? idx >= si && idx <= ei : idx >= si || idx <= ei;
  });
}
