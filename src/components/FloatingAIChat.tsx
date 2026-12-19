import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, X, Send, Check, AlertCircle } from 'lucide-react';
import { useVoyagoStore } from '../store/useVoyagoStore';
import { sendChatWithAI } from '../lib/ai';
import { Itinerary } from '../types/voyago';

export function FloatingAIChat() {
  const {
    chatOpen,
    setChatOpen,
    messages,
    addMessage,
    activeItinerary,
    setActiveItinerary,
    saveTrip,
  } = useVoyagoStore();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasError, setHasError] = useState(false);
  const { pathname } = useLocation();
  const isItineraryPage = pathname === '/itinerary';
  const quickChips = isItineraryPage
    ? ['Make Day 2 relaxed', 'Add food places', 'Cheaper options', 'Rainy day backup']
    : ['Plan a 4-day Kyoto trip', 'Suggest budget trips under ₹50,000'];
  const [undoSnapshots, setUndoSnapshots] = useState<Record<string, Itinerary>>({});
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 120);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const haversineKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const handleSend = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text) return;
    if (text.length > 500) {
      addMessage({
        id: `a-${Date.now()}`,
        sender: 'ai',
        text: 'Message is too long (max 500 characters). Please shorten your request.',
      });
      return;
    }
    setInput('');
    setHasError(false);
    addMessage({ id: `u-${Date.now()}`, sender: 'user', text });
    setIsTyping(true);

    const snapshot = activeItinerary;
    const res = await sendChatWithAI(text, activeItinerary);
    setIsTyping(false);

    if (res.isError) {
      setHasError(true);
      addMessage({
        id: `a-${Date.now()}`,
        sender: 'ai',
        text: "Couldn't update right now, please try again",
      });
      return;
    }

    const msgId = `a-${Date.now()}`;
    if (res.updatedDays) {
      const refAct = snapshot?.days?.flatMap((d) => d.activities || []).find(
        (a) => typeof a.lat === 'number' && typeof a.lng === 'number'
      );
      const allValid = res.updatedDays.every((d) =>
        (d.activities || []).every(
          (a) =>
            typeof a.lat === 'number' &&
            typeof a.lng === 'number' &&
            (!refAct || haversineKm(refAct.lat!, refAct.lng!, a.lat, a.lng) <= 40)
        )
      );
      if (!allValid) {
        const dest = activeItinerary?.destination || 'this destination';
        addMessage({
          id: msgId,
          sender: 'ai',
          text: `I can only add places near ${dest}. Try a place in ${dest} or start a new trip.`,
        });
        return;
      }
      const updated = { ...activeItinerary, days: res.updatedDays };
      setActiveItinerary(updated);
      setUndoSnapshots((prev) => ({ ...prev, [msgId]: snapshot }));
      addMessage({
        id: msgId,
        sender: 'ai',
        text: res.reply,
        changeTag: 'Itinerary updated live',
        canUndo: true,
      });
    } else {
      addMessage({
        id: msgId,
        sender: 'ai',
        text: res.reply,
      });
    }
  };

  const handleUndoChat = (msgId: string) => {
    const prev = undoSnapshots[msgId];
    if (!prev) return;
    setActiveItinerary(prev);
    saveTrip(prev);
  };

  return (
    <>
      {chatOpen && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-40 w-[calc(100vw-2rem)] sm:w-88 rounded-2xl bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] shadow-2xl overflow-hidden flex flex-col max-h-[500px] animate-slide-up-chat">
          <div className="px-4 py-3 border-b border-[var(--color-outline-subtle)] flex items-center justify-between bg-[var(--color-surface)]">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#005C55] text-white flex items-center justify-center">
                <MessageSquare className="w-3.5 h-3.5" />
              </span>
              <div>
                <p className="font-heading font-bold text-xs">Voyago AI</p>
                <p className="text-[10px] text-[var(--color-text-secondary)]">
                  Live itinerary editor
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close AI chat"
              className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-3 overflow-y-auto flex-1 text-xs">
            {messages.length === 0 && (
              <div className="max-w-[85%] rounded-2xl px-3.5 py-2.5 bg-[var(--color-surface-container)] text-[var(--color-text-primary)]">
                <p className="leading-relaxed">
                  Hi! 👋 I&apos;m Voyago AI. How can I help you with your{' '}
                  {activeItinerary.destination} trip?
                </p>
              </div>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 space-y-2 ${
                    m.sender === 'user'
                      ? 'bg-[#005C55] text-white'
                      : 'bg-[var(--color-surface-container)] text-[var(--color-text-primary)]'
                  }`}
                >
                  <p className="leading-relaxed">{m.text}</p>
                  {m.canUndo && (
                    <div className="pt-1.5 border-t border-[var(--color-outline-subtle)] flex items-center justify-between gap-2 text-[10px]">
                      <span className="inline-flex items-center gap-1 text-[#005C55] dark:text-[#80D5CB] font-medium">
                        <Check className="w-3 h-3" />
                        {m.changeTag}
                      </span>
                      {undoSnapshots[m.id] && (
                        <button
                          type="button"
                          onClick={() => handleUndoChat(m.id)}
                          className="px-2 py-0.5 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] font-medium cursor-pointer"
                        >
                          Undo
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--color-surface-container)] text-[11px] text-[var(--color-text-secondary)]">
                <span>••• Voyago AI is typing...</span>
              </div>
            )}

            {hasError && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#FFDAD6] dark:bg-[#93000A]/40 text-[#BA1A1A] dark:text-[#FFB4AB] text-[11px]">
                <span className="inline-flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  AI is busy, try again
                </span>
                <button
                  type="button"
                  onClick={() => handleSend('Retry')}
                  className="px-2.5 py-0.5 rounded-full bg-[#BA1A1A] text-white font-semibold cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}
          </div>

          <div className="p-3 border-t border-[var(--color-outline-subtle)] space-y-2 bg-[var(--color-surface)]">
            <div className="flex flex-wrap gap-1.5">
              {quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSend(chip)}
                  className="px-2.5 py-1 rounded-full border border-[var(--color-outline-subtle)] bg-[var(--color-surface-card)] text-[10px] font-medium hover:border-[#005C55] cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                maxLength={500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. add a cheap local food spot"
                className="flex-1 px-3 py-2 rounded-full bg-[var(--color-surface-card)] border border-[var(--color-outline-subtle)] text-xs focus:outline-none focus:border-[#005C55]"
              />
              {input.length >= 400 && (
                <span className="text-[10px] tabular-nums text-[var(--color-text-secondary)] shrink-0">
                  {input.length}/500
                </span>
              )}
              <button
                type="submit"
                aria-label="Send message"
                className="w-8 h-8 rounded-full bg-[#005C55] text-white flex items-center justify-center hover:bg-[#0F766E] cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setChatOpen(!chatOpen)}
        aria-label="Ask Voyago AI"
        className={`fixed bottom-5 right-5 z-40 inline-flex items-center rounded-full bg-[#A73A00] hover:bg-[#FD651E] text-white text-sm font-semibold shadow-lg transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FD651E] focus-visible:ring-offset-2 ${
          isScrolled && !chatOpen ? 'p-3.5' : 'p-3.5 sm:gap-2 sm:px-5 sm:py-3'
        }`}
      >
        <MessageSquare className="w-4 h-4 shrink-0" />
        <span
          className={`hidden sm:inline overflow-hidden whitespace-nowrap transition-all duration-300 ${
            isScrolled && !chatOpen ? 'max-w-0 opacity-0' : 'max-w-[140px] opacity-100'
          }`}
        >
          Ask Voyago AI
        </span>
      </button>
    </>
  );
}
