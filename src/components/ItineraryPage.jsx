import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar,
  Users,
  Wallet,
  Undo2,
  Redo2,
  Pencil,
  RefreshCw,
  Link2,
  Download,
  Bookmark,
  Sun,
  CloudSun,
  CloudRain,
  Plus,
  GripVertical,
  Clock,
  ArrowLeftRight,
  Trash2,
  Car,
  Footprints,
  AlertTriangle,
  X,
  Landmark,
  Trees,
  Utensils,
  ShoppingBag,
  Mountain,
  BedDouble,
  Check,
} from 'lucide-react';
import { Navbar } from './Navbar.tsx';
import { FloatingAIChat } from './FloatingAIChat';
import { Button, Card } from './ui';
import { DateRangePicker } from './DateRangePicker';
import { RouteMap, DAY_COLORS } from './RouteMap';
import { useVoyagoStore } from '../store/useVoyagoStore';
import { formatINR } from '../lib/format';
import {
  buildDayLabels,
  fetchPlacePhoto,
  fetchWeatherForTrip,
  haversineKm,
  normalizePlaceTitle,
} from '../lib/externalApis';
import { PACKING_ITEMS } from '../data/itineraryData';
import destinations from '../data/destinations.json';

const NOTES_KEY = 'voyago_day_notes';
const PACKING_KEY = 'voyago_packing';

function parseSlotMinutes(slot = '') {
  const m = slot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return 9999;
  let h = Number(m[1]);
  const min = Number(m[2]);
  const ampm = m[3].toUpperCase();
  if (ampm === 'PM' && h !== 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

const FALLBACK_LANDMARK_PHOTO =
  'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=400&q=80';

function computeTransitFromCoords(act, nextAct) {
  if (
    act &&
    nextAct &&
    typeof act.lat === 'number' &&
    typeof act.lng === 'number' &&
    typeof nextAct.lat === 'number' &&
    typeof nextAct.lng === 'number'
  ) {
    const dist = haversineKm(act.lat, act.lng, nextAct.lat, nextAct.lng);
    if (dist < 1.5) {
      const mins = Math.max(4, Math.round(dist * 12));
      return `${mins} min walk · ${dist.toFixed(1)} km`;
    }
    const mins = Math.max(8, Math.round(dist * 3.5));
    return `${mins} min bus · ${dist.toFixed(1)} km`;
  }
  return formatTransitLabel(act?.travelNext || '15 min bus');
}
function formatTransitLabel(label = '') {
  const trimmed = label.trim();
  if (!trimmed) return '';
  if (/(walk|bus|train|drive|tram|taxi|metro|ferry|transit)/i.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed} bus`;
}

function PlaceThumbnail({ src, title }) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const t = title.toLowerCase();
  const CatIcon =
    t.includes('food') || t.includes('market') || t.includes('dinner') || t.includes('lunch') || t.includes('cafe')
      ? Utensils
      : t.includes('mall') || t.includes('shop') || t.includes('bazaar')
      ? ShoppingBag
      : t.includes('park') || t.includes('garden') || t.includes('forest')
      ? Trees
      : t.includes('hill') || t.includes('fort') || t.includes('mountain')
      ? Mountain
      : Landmark;

  const showImage = Boolean(src) && !errored;

  return (
    <div className="relative w-full sm:w-28 h-28 sm:h-24 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br from-[#005C55]/20 to-[#FD651E]/20 border border-[var(--color-outline-subtle)]">
      {(!showImage || !loaded) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center gap-1">
          <CatIcon className="w-5 h-5 text-[#005C55] dark:text-[#80D5CB]" />
          <span className="text-[10px] font-semibold text-[var(--color-text-secondary)] line-clamp-1">
            {title}
          </span>
        </div>
      )}
      {showImage && (
        <img
          src={src}
          alt={title}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`w-full h-full object-cover transition-opacity duration-200 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}

export function ItineraryPage({
  itinerary,
  onUpdateItinerary,
  onSaveTrip,
  onRegenerate,
  tripsCount,
  dark,
  onToggleDark,
  onNavigateHome,
}) {
  const { trips } = useVoyagoStore();
  const isSaved = trips.some((t) => t.id === itinerary.id);
  const fullDaysRef = useRef(itinerary.days);

  const [activeTab, setActiveTab] = useState(1); // 1..4 or 'packing'
  const [selectedActivityId, setSelectedActivityId] = useState(null);
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [openTipId, setOpenTipId] = useState(null);
  const [dragIndex, setDragIndex] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  useEffect(() => {
    fullDaysRef.current = itinerary.days;
  }, [itinerary.id]);

  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}');
    } catch {
      return {};
    }
  });

  const [packing, setPacking] = useState(() => {
    try {
      const saved = localStorage.getItem(PACKING_KEY);
      return saved ? JSON.parse(saved) : PACKING_ITEMS;
    } catch {
      return PACKING_ITEMS;
    }
  });

  // AI Chat state
  const [chatOpen, setChatOpen] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'user',
      text: 'Make Day 2 more relaxed',
    },
    {
      id: 'm2',
      sender: 'ai',
      text: 'Done! I trimmed Day 2 to two unhurried stops and added garden café time after Kinkaku-ji.',
      changeTag: 'Day 2 updated live',
      canUndo: true,
    },
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(PACKING_KEY, JSON.stringify(packing));
    } catch {
      // ignore
    }
  }, [packing]);

  // Fetch real weather if missing
  useEffect(() => {
    let cancelled = false;
    if (itinerary.weather && itinerary.weather.length > 0) return;
    fetchWeatherForTrip(itinerary.destination, itinerary.dates, itinerary.days.length).then(
      (weather) => {
        if (!cancelled) {
          onUpdateItinerary({ ...itinerary, weather });
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [itinerary.id]);

  // Fetch stop photos non-blockingly after itinerary opens
  useEffect(() => {
    let cancelled = false;
    const missing = itinerary.days.some((d) => d.activities.some((a) => !a.image));
    if (!missing) return;

    Promise.all(
      itinerary.days.map(async (d) => ({
        ...d,
        activities: await Promise.all(
          d.activities.map(async (a) => ({
            ...a,
            image: a.image || (await fetchPlacePhoto(a.title, itinerary.destination)),
          }))
        ),
      }))
    ).then((daysWithPhotos) => {
      if (cancelled) return;
      const firstPhoto = daysWithPhotos[0]?.activities.find((a) => a.image)?.image || itinerary.image;
      onUpdateItinerary({ ...itinerary, image: firstPhoto, days: daysWithPhotos });
    });

    return () => {
      cancelled = true;
    };
  }, [itinerary.id]);

  const commitChange = (nextItinerary) => {
    setHistory((prev) => [...prev, itinerary]);
    setFuture([]);
    onUpdateItinerary(nextItinerary);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setFuture((prev) => [itinerary, ...prev]);
    onUpdateItinerary(previous);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setHistory((prev) => [...prev, itinerary]);
    onUpdateItinerary(next);
  };

  const rawCurrentDay =
    typeof activeTab === 'number'
      ? itinerary.days.find((d) => d.dayNumber === activeTab) || itinerary.days[0]
      : null;

  const currentDay = rawCurrentDay
    ? {
        ...rawCurrentDay,
        activities: [...rawCurrentDay.activities].sort(
          (a, b) => parseSlotMinutes(a.slot) - parseSlotMinutes(b.slot)
        ),
      }
    : null;

  const nights = Math.max(1, itinerary.days.length - 1);
  const travelersCount = Math.max(1, itinerary.travelers || 1);
  const rooms = Math.max(1, Math.ceil(travelersCount / 2));
  let rawFood = 0;
  let rawTickets = 0;
  itinerary.days.forEach((d) => {
    d.activities.forEach((a) => {
      const price = (a.price || 0) * travelersCount;
      const t = a.title.toLowerCase();
      if (
        t.includes('food') ||
        t.includes('market') ||
        t.includes('dinner') ||
        t.includes('lunch') ||
        t.includes('cafe') ||
        t.includes('tea') ||
        t.includes('ramen')
      ) {
        rawFood += price;
      } else {
        rawTickets += price;
      }
    });
  });
  const stayCost = itinerary.stayCost ?? 36000;
  const transportCost = itinerary.transportCost ?? 18000;
  const baseDailyFood = 1200 * travelersCount * itinerary.days.length;
  const foodCost = baseDailyFood + rawFood;
  const ticketCost = rawTickets;
  const totalCost = stayCost + transportCost + foodCost + ticketCost;
  const overBudgetBy = totalCost - itinerary.budget;

  const matchedDest = destinations.find((d) =>
    itinerary.destination.toLowerCase().includes(d.name.split(',')[0].toLowerCase())
  );
  const isOffSeason = (() => {
    if (!matchedDest?.bestTime) return false;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dateMon = months.find((m) => itinerary.dates.includes(m));
    if (!dateMon) return false;
    const mIdx = months.indexOf(dateMon);
    const best = matchedDest.bestTime;
    if (best.includes(dateMon)) return false;
    // Check ranges like "Mar – May"
    const rangeMatches = [...best.matchAll(/([A-Za-z]{3})\s*[–-]\s*([A-Za-z]{3})/g)];
    if (rangeMatches.length === 0) return false;
    const inAnyRange = rangeMatches.some(([, s, e]) => {
      const si = months.indexOf(s);
      const ei = months.indexOf(e);
      if (si === -1 || ei === -1) return false;
      return si <= ei ? mIdx >= si && mIdx <= ei : mIdx >= si || mIdx <= ei;
    });
    return !inAnyRange;
  })();
  const stayOptions = matchedDest?.stays?.length
    ? matchedDest.stays.map((s) => ({ tier: s.tier, name: s.name, price: s.pricePerNight }))
    : [
        { tier: 'Budget', name: `${itinerary.destination.split(',')[0]} Budget Stay`, price: 4500 },
        { tier: 'Mid-range', name: `${itinerary.destination.split(',')[0]} Mid-range Stay`, price: 12000 },
        { tier: 'Luxury', name: `${itinerary.destination.split(',')[0]} Luxury Stay`, price: 30000 },
      ];

  const handleRemoveActivity = (actId) => {
    if (!currentDay) return;
    const nextDays = itinerary.days.map((d) =>
      d.dayNumber === currentDay.dayNumber
        ? { ...d, activities: d.activities.filter((a) => a.id !== actId) }
        : d
    );
    commitChange({ ...itinerary, days: nextDays });
  };

  const handleSwapActivity = (actId) => {
    if (!currentDay) return;
    const city = itinerary.destination.split(',')[0].trim();
    const swaps = [
      { title: `${city} Heritage Walk`, description: `Guided evening stroll through ${city}'s historic quarter.`, price: 450 },
      { title: `${city} Local Food Market`, description: `Sample regional street food and tea in ${city}.`, price: 650 },
      { title: `${city} Sunset Viewpoint`, description: `Scenic panoramic viewpoint and café stop in ${city}.`, price: 300 },
    ];
    const currentAct = currentDay.activities.find((a) => a.id === actId);
    const pick = swaps.find((s) => s.title !== currentAct?.title) || swaps[0];
    const nextDays = itinerary.days.map((d) =>
      d.dayNumber === currentDay.dayNumber
        ? {
            ...d,
            activities: d.activities.map((a) =>
              a.id === actId ? { ...a, ...pick, image: null } : a
            ),
          }
        : d
    );
    commitChange({ ...itinerary, days: nextDays });
  };

  const handleAddActivity = () => {
    const targetDay = typeof activeTab === 'number' ? activeTab : 1;
    const newAct = {
      id: `act-${Date.now()}`,
      slot: 'Afternoon · 03:30 PM',
      title: 'Local Matcha & Craft Alley',
      duration: '1h 30m',
      description: 'Browse handmade ceramics and sample roasted green tea.',
      price: 16,
      tips: 'Card & cash accepted · Quietest mid-afternoon.',
      travelNext: null,
      image:
        'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=400&q=80',
    };
    const nextDays = itinerary.days.map((d) =>
      d.dayNumber === targetDay ? { ...d, activities: [...d.activities, newAct] } : d
    );
    commitChange({ ...itinerary, days: nextDays });
    if (typeof activeTab !== 'number') setActiveTab(1);
  };

  const handleDrop = (dropIndex) => {
    if (dragIndex === null || dragIndex === dropIndex || !currentDay) return;
    const updated = [...currentDay.activities];
    const [moved] = updated.splice(dragIndex, 1);
    updated.splice(dropIndex, 0, moved);
    const reindexed = updated.map((act, idx) => ({
      ...act,
      travelNext:
        idx < updated.length - 1
          ? act.travelNext || '15 min transit'
          : null,
    }));
    const nextDays = itinerary.days.map((d) =>
      d.dayNumber === currentDay.dayNumber ? { ...d, activities: reindexed } : d
    );
    commitChange({ ...itinerary, days: nextDays });
    setDragIndex(null);
  };

  const handlePaceChange = (nextPace) => {
    const city = itinerary.destination.split(',')[0].trim();
    const baseDays = fullDaysRef.current || itinerary.days;
    const targetCount = nextPace === 'Relaxed' ? 2 : nextPace === 'Balanced' ? 3 : 4;

    const nextDays = itinerary.days.map((d, dIdx) => {
      const sourceActs =
        (baseDays[dIdx]?.activities?.length || 0) >= d.activities.length
          ? baseDays[dIdx].activities
          : d.activities;
      let nextActs = sourceActs.slice(0, targetCount);
      if (nextPace === 'Packed' && nextActs.length < 4) {
        const extra = {
          id: `packed-${d.dayNumber}-${Date.now()}`,
          slot: 'Evening · 07:30 PM',
          title: `${city} Evening Market & Tea`,
          duration: '1h 30m',
          description: `Extra evening stop for snacks and local crafts in ${city}.`,
          price: 450,
          tips: 'Great for relaxed evening browsing.',
          travelNext: null,
          image: null,
        };
        nextActs = [...nextActs, extra];
      }
      return {
        ...d,
        activities: nextActs.map((a, idx) => ({
          ...a,
          travelNext: idx < nextActs.length - 1 ? a.travelNext || '15 min' : null,
        })),
      };
    });

    commitChange({ ...itinerary, pace: nextPace, days: nextDays });
  };

  const handleTrimToBudget = () => {
    if (overBudgetBy <= 0) return;
    const cheapestStay = (stayOptions[0]?.price || 4500) * nights;
    let nextDays = itinerary.days;
    let currentTotal = cheapestStay + transportCost + foodCost + ticketCost;

    if (currentTotal > itinerary.budget) {
      nextDays = itinerary.days.map((d) => {
        if (currentTotal <= itinerary.budget) return d;
        const kept = d.activities.filter((a, idx) => {
          if (idx === 0 || (a.price || 0) === 0 || currentTotal <= itinerary.budget) return true;
          currentTotal -= (a.price || 0) * travelersCount;
          return false;
        });
        return { ...d, activities: kept };
      });
    }

    commitChange({ ...itinerary, stayCost: cheapestStay, days: nextDays });
    if (currentTotal <= itinerary.budget) {
      setStatusBanner(`Trimmed to fit within ${formatINR(itinerary.budget)}.`);
    } else {
      setStatusBanner(
        `Applied lowest possible total (${formatINR(currentTotal)}) using budget stay and free stops.`
      );
    }
    setTimeout(() => setStatusBanner(''), 4000);
  };

  const handleShareLink = () => {
    try {
      const compact = { ...itinerary };
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
      const shareUrl = `${window.location.origin}/itinerary?trip=${encoded}`;
      navigator.clipboard?.writeText(shareUrl).catch(() => {});
    } catch {
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
    }
    setStatusBanner('Shareable link copied to clipboard.');
    setTimeout(() => setStatusBanner(''), 2500);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  const handleSendChat = (textToSend) => {
    const text = (textToSend ?? chatInput).trim();
    if (!text) return;
    setChatInput('');
    setChatError(false);
    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      if (text.toLowerCase().includes('error')) {
        setChatError(true);
        return;
      }
      const aiMsg = {
        id: `a-${Date.now()}`,
        sender: 'ai',
        text: `Updated your ${itinerary.destination.split(',')[0]} plan for "${text}".`,
        changeTag: `Day ${typeof activeTab === 'number' ? activeTab : 1} updated live`,
        canUndo: true,
      };
      setMessages((prev) => [...prev, aiMsg]);
    }, 800);
  };

  const renderWeatherIcon = (icon) => {
    if (icon === 'rain') return <CloudRain className="w-4 h-4 text-[#005C55] dark:text-[#80D5CB]" />;
    if (icon === 'cloud-sun')
      return <CloudSun className="w-4 h-4 text-[#005C55] dark:text-[#80D5CB]" />;
    return <Sun className="w-4 h-4 text-[#FD651E]" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5 flex-1 pb-24">
        {statusBanner && (
          <div className="rounded-xl bg-[#005C55]/10 dark:bg-[#80D5CB]/15 text-[#005C55] dark:text-[#80D5CB] px-4 py-2.5 text-xs font-medium flex items-center justify-between">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner('')}
              className="cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Header Card */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#005C55]/12 text-[#005C55] dark:bg-[#80D5CB]/15 dark:text-[#80D5CB]">
                  {itinerary.travelStyle} &amp; {itinerary.interests[0] || 'Explore'}
                </span>
                <span className="text-[11px] text-[var(--color-text-secondary)]">
                  {isSaved ? 'Saved in browser' : 'Not saved yet'}
                </span>
                {isOffSeason && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#B45309]/15 text-[#B45309] dark:text-[#FBBF24]">
                    Off-season ({matchedDest?.bestTime} best)
                  </span>
                )}
              </div>

              {isEditingTitle ? (
                <input
                  type="text"
                  value={itinerary.destination}
                  onChange={(e) =>
                    onUpdateItinerary({ ...itinerary, destination: e.target.value })
                  }
                  onBlur={() => setIsEditingTitle(false)}
                  autoFocus
                  className="font-heading font-bold text-2xl sm:text-3xl bg-[var(--color-surface)] border border-[#005C55] rounded-lg px-2 py-0.5 outline-none"
                />
              ) : (
                <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[var(--color-text-primary)]">
                  {itinerary.destination}
                </h1>
              )}

              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--color-text-secondary)]">
                {isEditingTitle ? (
                  <div className="w-56">
                    <DateRangePicker
                      value={itinerary.dates}
                      onChange={(formatted) =>
                        onUpdateItinerary({ ...itinerary, dates: formatted })
                      }
                    />
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {itinerary.dates} ({itinerary.days.length} {itinerary.days.length === 1 ? 'day' : 'days'} / {Math.max(0, itinerary.days.length - 1)} {itinerary.days.length - 1 === 1 ? 'night' : 'nights'})
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  {itinerary.travelers} {itinerary.travelers === 1 ? 'Traveler' : 'Travelers'}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 tabular-nums font-semibold ${
                    overBudgetBy > 0
                      ? 'text-[#BA1A1A] dark:text-[#FFB4AB]'
                      : 'text-[#005C55] dark:text-[#80D5CB]'
                  }`}
                >
                  <Wallet className="w-3.5 h-3.5" />
                  {formatINR(totalCost)} Total (per trip) · Flights not included
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap lg:flex-nowrap items-center gap-1.5 shrink-0">
              <Button
                variant="secondary"
                disabled={history.length === 0}
                onClick={handleUndo}
                className="!px-2.5 !py-1.5 !text-xs whitespace-nowrap"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </Button>
              <Button
                variant="secondary"
                disabled={future.length === 0}
                onClick={handleRedo}
                className="!px-2.5 !py-1.5 !text-xs whitespace-nowrap"
              >
                <Redo2 className="w-3.5 h-3.5" />
                <span>Redo</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => setIsEditingTitle((v) => !v)}
                className="!px-2.5 !py-1.5 !text-xs whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </Button>
              <Button
                variant="secondary"
                onClick={onRegenerate}
                className="!px-2.5 !py-1.5 !text-xs whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Regenerate</span>
              </Button>
              <Button
                variant="secondary"
                onClick={handleShareLink}
                className="!px-2.5 !py-1.5 !text-xs whitespace-nowrap"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Share Link</span>
              </Button>
              <Button
                variant="secondary"
                onClick={handleDownloadPdf}
                className="!px-2.5 !py-1.5 !text-xs whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </Button>
              <Button
                onClick={() => {
                  onSaveTrip(itinerary);
                  setStatusBanner('Trip saved to your browser!');
                  setTimeout(() => setStatusBanner(''), 2500);
                }}
                className="!px-3.5 !py-1.5 !text-xs whitespace-nowrap"
              >
                {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                <span>{isSaved ? 'Saved' : 'Save Trip'}</span>
              </Button>
            </div>
          </div>
        </Card>

        {/* Weather Cards (dynamic from trip dates & Open-Meteo) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {buildDayLabels(itinerary.dates, itinerary.days.length).map((computedLabel, idx) => {
            const w = itinerary.weather?.[idx] || {
              condition: 'Forecast not available yet',
              temp: '--°',
              icon: 'cloud-sun',
            };
            const isActiveDay = activeTab === idx + 1;
            return (
              <Card
                key={computedLabel}
                onClick={() => setActiveTab(idx + 1)}
                className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-all duration-200 ${
                  isActiveDay
                    ? 'border-[#005C55] dark:border-[#80D5CB] ring-2 ring-[#005C55]/15 dark:ring-[#80D5CB]/15 shadow-sm'
                    : 'hover:border-[#005C55]/40'
                }`}
              >
                <div>
                  <p className="text-xs font-semibold text-[var(--color-text-primary)]">{computedLabel}</p>
                  <p className="text-[11px] text-[var(--color-text-secondary)]">{w.condition}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  {renderWeatherIcon(w.icon)}
                  <span className="tabular-nums text-sm font-semibold">{w.temp}</span>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Day Tabs, Pace, Activities, Notes, Budget */}
          <div className="lg:col-span-7 space-y-5">
            {/* Day Tabs + Add Activity */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5 bg-[var(--color-surface-container)] p-1 rounded-full">
                {itinerary.days.map((d) => (
                  <button
                    key={d.dayNumber}
                    type="button"
                    onClick={() => setActiveTab(d.dayNumber)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === d.dayNumber
                        ? 'bg-[#005C55] text-white dark:bg-[#0F766E]'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    Day {d.dayNumber}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setActiveTab('packing')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === 'packing'
                      ? 'bg-[#005C55] text-white dark:bg-[#0F766E]'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  Packing
                </button>
              </div>

              {activeTab !== 'packing' && (
                <Button
                  variant="secondary"
                  onClick={handleAddActivity}
                  className="!px-3.5 !py-1.5 !text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add activity</span>
                </Button>
              )}
            </div>

            {/* Pace Toggle Bar */}
            {activeTab !== 'packing' && (
            <Card className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[var(--color-text-secondary)]">
                Daily pace ·{' '}
                <strong className="text-[var(--color-text-primary)]">
                  {currentDay ? `${currentDay.activities.length} stops/day` : 'Checklist'}
                </strong>
              </span>
              <div className="flex items-center gap-1 bg-[var(--color-surface-container)] p-0.5 rounded-full">
                {['Relaxed', 'Balanced', 'Packed'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePaceChange(p)}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                      itinerary.pace === p
                        ? 'bg-[#005C55] text-white dark:bg-[#0F766E]'
                        : 'text-[var(--color-text-secondary)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </Card>
            )}

            {/* Day Plan or Packing Tab */}
            {activeTab === 'packing' ? (
              <Card className="p-5 space-y-3">
                <h2 className="font-heading font-bold text-lg">Packing Checklist</h2>
                <div className="space-y-2">
                  {packing.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[var(--color-surface-container)]/60 cursor-pointer text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() =>
                          setPacking((prev) =>
                            prev.map((p) =>
                              p.id === item.id ? { ...p, checked: !p.checked } : p
                            )
                          )
                        }
                        className="accent-[#005C55] w-4 h-4"
                      />
                      <span
                        className={
                          item.checked
                            ? 'line-through text-[var(--color-text-secondary)]'
                            : 'text-[var(--color-text-primary)]'
                        }
                      >
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              </Card>
            ) : (
              currentDay && (
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <h2 className="font-heading font-bold text-lg text-[var(--color-text-primary)]">
                      {currentDay.title}
                    </h2>
                    <span className="text-[11px] text-[var(--color-text-secondary)]">
                      Tap card for details · Drag to reorder
                    </span>
                  </div>

                  {currentDay.activities.map((act, idx) => (
                    <React.Fragment key={act.id}>
                      <Card
                        draggable
                        onClick={() => setSelectedActivityId(act.id)}
                        onDragStart={() => setDragIndex(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDrop(idx)}
                        className={`p-4 flex flex-col sm:flex-row gap-4 transition-colors cursor-pointer ${
                          selectedActivityId === act.id
                            ? 'border-[#005C55] ring-1 ring-[#005C55]/30'
                            : 'hover:border-[#005C55]/40'
                        }`}
                      >
                        <PlaceThumbnail src={act.image} title={act.title} />
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-[11px] text-[var(--color-text-secondary)]">
                              <GripVertical className="w-3.5 h-3.5 cursor-grab text-[var(--color-outline)]" />
                              <span
                                style={{
                                  backgroundColor:
                                    DAY_COLORS[(currentDay.dayNumber - 1) % DAY_COLORS.length],
                                }}
                                className="w-4 h-4 rounded-full text-white font-mono-num text-[10px] flex items-center justify-center"
                              >
                                {idx + 1}
                              </span>
                              <span>{act.slot}</span>
                            </div>
                            <span className="font-mono-num text-xs font-semibold text-[#A73A00] dark:text-[#FFB596]">
                              {act.price === 0 ? 'Free' : `Approx. ${formatINR(act.price)} / person`}
                            </span>
                          </div>

                          <h3 className="font-heading font-bold text-[15px] text-[var(--color-text-primary)]">
                            {normalizePlaceTitle(act.title)}
                          </h3>
                          <p className="text-xs text-[var(--color-text-secondary)]">
                            Duration: {act.duration} · {act.description}
                          </p>

                          {openTipId === act.id && (
                            <p className="text-[11px] bg-[var(--color-surface-container)] px-3 py-1.5 rounded-lg text-[var(--color-text-primary)]">
                              {act.tips}
                            </p>
                          )}

                          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenTipId((prev) => (prev === act.id ? null : act.id))
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:text-[#005C55] cursor-pointer"
                            >
                              <Clock className="w-3 h-3" />
                              <span>Hours &amp; tips</span>
                            </button>
                            <div className="flex items-center gap-2">
                              <a
                                href={
                                  typeof act.lat === 'number' && typeof act.lng === 'number'
                                    ? `https://www.google.com/maps/search/?api=1&query=${act.lat},${act.lng}`
                                    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                        `${normalizePlaceTitle(act.title)} ${itinerary.destination}`
                                      )}`
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[var(--color-surface-container)] hover:bg-[#005C55]/15 text-[#005C55] dark:text-[#80D5CB]"
                              >
                                <span>Open in Google Maps</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => handleSwapActivity(act.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[var(--color-surface-container)] hover:bg-[#005C55]/15 cursor-pointer"
                              >
                                <ArrowLeftRight className="w-3 h-3" />
                                <span>Swap</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveActivity(act.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium text-[#BA1A1A] dark:text-[#FFB4AB] hover:bg-[#FFDAD6]/60 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </Card>

                      {idx < currentDay.activities.length - 1 && (() => {
                        const transitText = computeTransitFromCoords(
                          act,
                          currentDay.activities[idx + 1]
                        );
                        return (
                          <div className="pl-6">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-surface-container)] text-[11px] font-mono-num text-[var(--color-text-secondary)]">
                              {transitText.includes('walk') ? (
                                <Footprints className="w-3 h-3" />
                              ) : (
                                <Car className="w-3 h-3" />
                              )}
                              {transitText}
                            </span>
                          </div>
                        );
                      })()}
                    </React.Fragment>
                  ))}

                  {/* End of Day / Itinerary pill + Day total */}
                  {currentDay.activities.length > 0 && (
                    <div className="pl-6 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-surface-container)] text-[11px] font-mono-num text-[var(--color-text-secondary)]">
                        {currentDay.dayNumber === itinerary.days.length
                          ? 'End of itinerary'
                          : `End of Day ${currentDay.dayNumber}`}
                        {' · '}
                        Day total:{' '}
                        {formatINR(
                          currentDay.activities.reduce(
                            (sum, a) => sum + (a.price || 0) * travelersCount,
                            0
                          )
                        )}{' '}
                        (stops for {travelersCount}{' '}
                        {travelersCount === 1 ? 'traveler' : 'travelers'})
                      </span>
                    </div>
                  )}

                  {/* Day Notes */}
                  <Card className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--color-text-primary)]">
                        Day {currentDay.dayNumber} notes
                      </span>
                      <span className="text-[11px] text-[var(--color-text-secondary)]">
                        Saved locally
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      value={notes[currentDay.dayNumber] || ''}
                      onChange={(e) =>
                        setNotes((prev) => ({
                          ...prev,
                          [currentDay.dayNumber]: e.target.value,
                        }))
                      }
                      placeholder={`Add reminders, booking codes, or food spots for Day ${currentDay.dayNumber}...`}
                      className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] p-2.5 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-outline)] focus:outline-none focus:border-[#005C55]"
                    />
                  </Card>
                </div>
              )
            )}

            {/* Budget Breakdown Card */}
            <Card className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading font-bold text-lg">Budget breakdown</h2>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-num text-sm">
                    <strong
                      className={
                        overBudgetBy > 0
                          ? 'text-[#BA1A1A] dark:text-[#FFB4AB]'
                          : 'text-[#15803D] dark:text-[#4ADE80]'
                      }
                    >
                      {formatINR(totalCost)}
                    </strong>{' '}
                    / {formatINR(itinerary.budget)}
                  </span>
                  {overBudgetBy > 0 && (
                    <Button
                      variant="secondary"
                      disabled={
                        stayCost <= (stayOptions[0]?.price || 4500) * nights && rawTickets === 0
                      }
                      onClick={handleTrimToBudget}
                      className="!px-3 !py-1 !text-[11px]"
                    >
                      {stayCost <= (stayOptions[0]?.price || 4500) * nights && rawTickets === 0
                        ? 'At lowest possible total'
                        : 'Trim to budget'}
                    </Button>
                  )}
                </div>
              </div>

              {overBudgetBy > 0 && (
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FFDAD6] dark:bg-[#93000A]/40 text-[#BA1A1A] dark:text-[#FFB4AB] text-xs font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    {stayCost <= (stayOptions[0]?.price || 4500) * nights
                      ? `Over budget by ${formatINR(overBudgetBy)} — this is above ${formatINR(
                          itinerary.budget
                        )} even with the budget stay. Remove paid stops or raise your budget.`
                      : `Over budget by ${formatINR(
                          overBudgetBy
                        )} — switch to a budget stay or remove paid stops to stay under ${formatINR(
                          itinerary.budget
                        )}.`}
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* Donut Chart (4 distinct categories) */}
                <div className="relative w-28 h-28 shrink-0">
                  {(() => {
                    const denom = Math.max(1, totalCost);
                    const pctStay = (stayCost / denom) * 88;
                    const pctFood = (foodCost / denom) * 88;
                    const pctTrans = (transportCost / denom) * 88;
                    const pctAct = (ticketCost / denom) * 88;
                    return (
                      <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="var(--color-surface-container)"
                          strokeWidth="4.5"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#005C55"
                          strokeWidth="4.5"
                          strokeDasharray={`${pctStay} 88`}
                          strokeDashoffset="0"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#FD651E"
                          strokeWidth="4.5"
                          strokeDasharray={`${pctFood} 88`}
                          strokeDashoffset={`-${pctStay}`}
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="4.5"
                          strokeDasharray={`${pctTrans} 88`}
                          strokeDashoffset={`-${pctStay + pctFood}`}
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#9333EA"
                          strokeWidth="4.5"
                          strokeDasharray={`${pctAct} 88`}
                          strokeDashoffset={`-${pctStay + pctFood + pctTrans}`}
                        />
                      </svg>
                    );
                  })()}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono-num text-xs font-bold">
                      {formatINR(totalCost)}
                    </span>
                    <span className="text-[10px] text-[var(--color-text-secondary)]">
                      {overBudgetBy > 0 ? `+${formatINR(overBudgetBy)} over` : 'On budget'}
                    </span>
                  </div>
                </div>

                {/* Category List */}
                <div className="grid grid-cols-2 gap-3 flex-1 w-full">
                  {[
                    { label: 'Stay', value: stayCost, color: '#005C55' },
                    { label: 'Food', value: foodCost, color: '#FD651E' },
                    { label: 'Transport', value: transportCost, color: '#2563EB' },
                    { label: 'Activities', value: ticketCost, color: '#9333EA' },
                  ].map((cat) => (
                    <div
                      key={cat.label}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--color-surface)] border border-[var(--color-outline-subtle)] text-xs"
                    >
                      <span className="inline-flex items-center gap-2 text-[var(--color-text-secondary)]">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.label}
                      </span>
                      <span className="font-mono-num font-semibold">{formatINR(cat.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Where to stay by budget */}
            <Card className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <BedDouble className="w-4 h-4 text-[#005C55] dark:text-[#80D5CB]" />
                <h2 className="font-heading font-bold text-base">Where to stay by budget</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {stayOptions.map((s) => {
                  const totalForStay = s.price * nights * rooms;
                  const isSelected = Math.abs(stayCost - totalForStay) < 10;
                  return (
                    <div
                      key={s.tier}
                      className={`p-3 rounded-xl text-left border transition-colors flex flex-col justify-between gap-2 ${
                        isSelected
                          ? 'bg-[#005C55]/10 border-[#005C55] dark:bg-[#80D5CB]/15 dark:border-[#80D5CB]'
                          : 'bg-[var(--color-surface)] border-[var(--color-outline-subtle)]'
                      }`}
                    >
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                          {s.tier}
                        </span>
                        <p className="text-xs font-semibold">{s.name}</p>
                        <p className="font-mono-num text-xs text-[#A73A00] dark:text-[#FFB596]">
                          {formatINR(s.price)}/nt · {nights} {nights === 1 ? 'night' : 'nights'} · {rooms} {rooms === 1 ? 'room' : 'rooms'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => commitChange({ ...itinerary, stayCost: totalForStay })}
                        className={`w-full py-1.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#005C55] text-white'
                            : 'bg-[var(--color-surface-container)] text-[var(--color-text-primary)] hover:bg-[#005C55] hover:text-white'
                        }`}
                      >
                        {isSelected ? 'Selected' : 'Select'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Right Column: Route Map Card */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-heading font-bold text-base">
                    {itinerary.destination.split(',')[0]} Route Map
                  </h2>
                  <p className="text-[11px] text-[var(--color-text-secondary)]">
                    Pins numbered &amp; color-coded by day
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-surface-container)] text-[11px] font-mono-num">
                  {itinerary.days.length} Days
                </span>
              </div>

              {/* Leaflet + OpenStreetMap Route Map */}
              <RouteMap
                days={itinerary.days}
                activeDay={activeTab}
                selectedActivityId={selectedActivityId}
                onSelectDay={setActiveTab}
              />

              {/* Day Legend */}
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--color-text-secondary)]">
                {itinerary.days.map((d, idx) => {
                  return (
                    <button
                      key={d.dayNumber}
                      type="button"
                      onClick={() => setActiveTab(d.dayNumber)}
                      className="inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--color-text-primary)]"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: DAY_COLORS[idx % DAY_COLORS.length] }}
                      />
                      <span>Day {d.dayNumber}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </main>

      <FloatingAIChat />
    </div>
  );
}
