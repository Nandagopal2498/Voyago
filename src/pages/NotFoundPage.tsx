import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPinOff, Home, Briefcase } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { FloatingAIChat } from '../components/FloatingAIChat';
import { Button, Card } from '../components/ui';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-text-primary)]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 pb-24">
        <Card className="w-full max-w-md p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#005C55]/12 dark:bg-[#80D5CB]/15 text-[#005C55] dark:text-[#80D5CB] flex items-center justify-center mx-auto">
            <MapPinOff className="w-6 h-6" />
          </div>

          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#A73A00]/10 dark:bg-[#FD651E]/15 text-[#A73A00] dark:text-[#FFB596] font-mono-num text-[11px] font-semibold">
              404 · Route Not Found
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="font-heading font-bold text-2xl leading-snug">
              Looks like this route took a detour.
            </h1>
            <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
              The page or shared trip link you opened doesn&apos;t exist or was removed from this
              browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button onClick={() => navigate('/')}>
              <Home className="w-4 h-4" />
              <span>Back to Home</span>
            </Button>
            <Button variant="secondary" onClick={() => navigate('/trips')}>
              <Briefcase className="w-4 h-4" />
              <span>View My Trips</span>
            </Button>
          </div>
        </Card>
      </main>

      <FloatingAIChat />
    </div>
  );
}
