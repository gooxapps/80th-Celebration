import React, { useState, useEffect } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { EventSettings } from '../types';

interface HomePageProps {
  setCurrentTab: (tab: string) => void;
}

const DEFAULT_SETTINGS: EventSettings = {
  eventName: '80th Birthday Celebration of Mum E. O. Dada',
  honoreeName: 'Mum E. O. Dada',
  subtitle: 'A Life of Grace, Love and Impact',
  date: 'Saturday, 26th December, 2026',
  time: '12:00 Noon',
  venue: 'NUT Events Hall, Adjacent to Oluyole Police Station, Off Town Planning, Ring Road, Ibadan',
  dressCode: 'White attire with any shade of blue as headgear (gele) or cap.',
  rsvp: '08038008700, 08038186010',
  description:
    'With hearts full of gratitude to Almighty God, we warmly invite you to join our family in celebrating eighty remarkable years of grace, wisdom, and selfless love.'
};

const HERO_PORTRAITS = [
  {
    id: 'gold',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-03_at_12.22.08_PM_9ec7ba23.jpeg',
    alt: 'Mum E. O. Dada in gold and white lace attire',
    caption: 'Gold & Ivory Grace'
  },
  {
    id: 'blue',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-03_at_12.22.07_PM__1__bebb6627.jpeg',
    alt: 'Mum E. O. Dada in royal blue attire and coral beads',
    caption: 'Royal Blue Elegance'
  },
  {
    id: 'purple',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-03_at_12.22.07_PM_3790ce6f.jpeg',
    alt: 'Mum E. O. Dada in regal purple gele and lace attire',
    caption: 'Regal Celebration'
  }
];

export const HomePage: React.FC<HomePageProps> = ({ setCurrentTab }) => {
  const [settings, setSettings] = useState<EventSettings>(DEFAULT_SETTINGS);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && data.honoreeName) {
          setSettings((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {
        // Keep defaults quietly if offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const updateCountdown = () => {
      const eventDate = new Date('2026-12-26T12:00:00');
      const now = new Date();
      const difference = eventDate.getTime() - now.getTime();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyVenue = async () => {
    try {
      await navigator.clipboard.writeText(settings.venue);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2500);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const rsvpNumbers = settings.rsvp
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean);

  const featuredPortrait = HERO_PORTRAITS[featuredIndex];
  const companionPortraits = HERO_PORTRAITS.map((item, idx) => ({ ...item, idx })).filter(
    (item) => item.idx !== featuredIndex
  );

  return (
    <div className="min-h-screen bg-[#07142b] text-[#fbf8f1] overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative py-10 sm:py-16 lg:py-20 bg-gradient-to-b from-[#0a1b3a] via-[#07142b] to-[#050e1f]">
        {/* Subtle Gold Corner Filigree SVG */}
        <svg
          aria-hidden="true"
          className="hidden lg:block absolute top-6 left-6 w-24 h-24 text-[#d4af37]/30 pointer-events-none"
          viewBox="0 0 100 100"
          fill="none"
        >
          <path d="M2 60 V2 H60" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 42 V10 H42" stroke="currentColor" strokeWidth="1" />
          <circle cx="10" cy="10" r="2.5" fill="currentColor" />
        </svg>
        <svg
          aria-hidden="true"
          className="hidden lg:block absolute top-6 right-6 w-24 h-24 text-[#d4af37]/30 pointer-events-none rotate-90"
          viewBox="0 0 100 100"
          fill="none"
        >
          <path d="M2 60 V2 H60" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 42 V10 H42" stroke="currentColor" strokeWidth="1" />
          <circle cx="10" cy="10" r="2.5" fill="currentColor" />
        </svg>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: 3-Portrait Royal Triptych Showcase */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-stretch">
                {/* Main Featured Portrait */}
                <div className="sm:col-span-7 p-2 border border-[#d4af37]/50 rounded-2xl bg-[#0a1d40]/70 shadow-2xl">
                  <div className="relative aspect-[3/4] sm:h-full w-full rounded-xl overflow-hidden bg-[#0c2147]">
                    {!failedImages[featuredPortrait.id] ? (
                      <img
                        src={featuredPortrait.src}
                        alt={featuredPortrait.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [featuredPortrait.id]: true }))
                        }
                        className="w-full h-full object-cover object-top transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#0d234a] to-[#07142b]">
                        <span className="font-serif text-4xl text-[#f3d37a] mb-2">80</span>
                        <span className="font-serif text-lg text-white">{settings.honoreeName}</span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050e1f]/90 via-[#050e1f]/40 to-transparent px-4 py-3">
                      <p className="text-xs tracking-widest uppercase text-[#f3d37a] font-medium">
                        {featuredPortrait.caption}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Two Companion Portraits */}
                <div className="sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-3 sm:gap-4">
                  {companionPortraits.map((portrait) => (
                    <button
                      key={portrait.id}
                      type="button"
                      onClick={() => setFeaturedIndex(portrait.idx)}
                      aria-label={`Feature portrait: ${portrait.caption}`}
                      className="group p-1.5 border border-[#d4af37]/35 hover:border-[#f3d37a] rounded-xl bg-[#0a1d40]/60 shadow-lg transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37]"
                    >
                      <div className="relative aspect-[4/5] w-full rounded-lg overflow-hidden bg-[#0c2147]">
                        {!failedImages[portrait.id] ? (
                          <img
                            src={portrait.src}
                            alt={portrait.alt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [portrait.id]: true }))
                            }
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center p-3 text-center bg-[#0d234a]">
                            <span className="font-serif text-sm text-[#f3d37a]">
                              {portrait.caption}
                            </span>
                          </div>
                        )}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050e1f]/85 via-[#050e1f]/35 to-transparent px-3 py-2">
                          <p className="text-[11px] tracking-wider uppercase text-[#f3d37a] font-medium truncate">
                            {portrait.caption}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-xs tracking-[0.18em] uppercase text-[#e7c974]/90 text-center">
                {settings.honoreeName} · Celebrating 80 Glorious Years
              </p>
            </div>

            {/* Right: Invitation Typography & Primary Action */}
            <div className="lg:col-span-6 text-center lg:text-left space-y-6">
              <div className="space-y-3">
                <p
                  className="text-lg sm:text-xl italic text-[#f3d37a]"
                  style={{ fontFamily: 'var(--font-editorial)' }}
                >
                  You are cordially invited to the
                </p>
                <h1
                  className="font-serif font-bold text-[#fbf8f1] leading-[1.1] tracking-tight"
                  style={{
                    fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)',
                    textWrap: 'balance'
                  }}
                >
                  80th Birthday Celebration
                </h1>
                <p
                  className="text-xl sm:text-2xl italic text-slate-300"
                  style={{ fontFamily: 'var(--font-editorial)' }}
                >
                  of{' '}
                  <span className="not-italic font-serif font-semibold text-[#f3d37a] tracking-wide">
                    {settings.honoreeName}
                  </span>
                </p>
                <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto lg:mx-0 pt-1">
                  {settings.subtitle}
                </p>
              </div>

              <div className="w-24 h-px bg-[#d4af37]/50 mx-auto lg:mx-0" />

              {/* Clean Unboxed Key Event Facts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 py-3 text-left max-w-2xl mx-auto lg:mx-0 border-y border-white/10">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-[#d4af37] font-semibold mb-1">
                    Date
                  </p>
                  <p className="text-sm font-medium text-white">{settings.date}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-[#d4af37] font-semibold mb-1">
                    Time
                  </p>
                  <p className="text-sm font-medium text-white">{settings.time}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-[#d4af37] font-semibold mb-1">
                    Venue
                  </p>
                  <p className="text-sm font-medium text-white">NUT Events Hall, Ibadan</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-4">
                <button
                  type="button"
                  onClick={() => setCurrentTab('register')}
                  className="px-7 py-4 rounded-lg bg-[#d4af37] hover:bg-[#e3be47] text-[#07142b] font-bold text-sm sm:text-base tracking-wide transition-colors flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer shadow-lg"
                >
                  <span>Register for Your Invitation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#event-details"
                  className="px-7 py-4 rounded-lg border border-white/25 hover:border-[#d4af37]/70 hover:bg-white/5 text-white font-medium text-sm sm:text-base transition-colors text-center whitespace-nowrap"
                >
                  View Event Details
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Countdown Strip */}
      <section className="py-10 bg-[#050e1f] border-y border-amber-400/15">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <p className="text-center text-xs uppercase tracking-[0.22em] text-[#d4af37] font-semibold mb-6">
            Countdown to Saturday, 26th December, 2026
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 border border-white/10 rounded-xl bg-white/[0.02]">
            <div className="py-5 px-4 text-center">
              <span className="font-serif text-3xl sm:text-4xl font-bold text-[#f3d37a] tabular-nums block">
                {timeLeft.days}
              </span>
              <span className="text-xs uppercase tracking-widest text-slate-400 mt-1 block">
                Days
              </span>
            </div>
            <div className="py-5 px-4 text-center">
              <span className="font-serif text-3xl sm:text-4xl font-bold text-[#f3d37a] tabular-nums block">
                {timeLeft.hours}
              </span>
              <span className="text-xs uppercase tracking-widest text-slate-400 mt-1 block">
                Hours
              </span>
            </div>
            <div className="py-5 px-4 text-center">
              <span className="font-serif text-3xl sm:text-4xl font-bold text-[#f3d37a] tabular-nums block">
                {timeLeft.minutes}
              </span>
              <span className="text-xs uppercase tracking-widest text-slate-400 mt-1 block">
                Minutes
              </span>
            </div>
            <div className="py-5 px-4 text-center">
              <span className="font-serif text-3xl sm:text-4xl font-bold text-[#f3d37a] tabular-nums block">
                {timeLeft.seconds}
              </span>
              <span className="text-xs uppercase tracking-widest text-slate-400 mt-1 block">
                Seconds
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Warm Cream Editorial Event Details Section */}
      <section id="event-details" className="py-16 sm:py-24 bg-[#fbf8f1] text-[#0a1b3a]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Editorial Quote Header */}
          <div className="max-w-3xl mx-auto text-center mb-14 sm:mb-16">
            <p className="text-xs uppercase tracking-[0.22em] text-[#8a6518] font-semibold mb-3">
              Celebration Details
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#07142b] mb-5">
              A Milestone of Grace & Gratitude
            </h2>
            <p
              className="text-lg sm:text-2xl italic text-slate-700 leading-relaxed"
              style={{ fontFamily: 'var(--font-editorial)' }}
            >
              “{settings.description}”
            </p>
          </div>

          {/* 3-Column Clean Editorial Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 pt-8 border-t border-[#07142b]/10">
            {/* 01. Venue & Time */}
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8a6518]">
                01. Date & Venue
              </p>
              <h3 className="font-serif text-xl font-bold text-[#07142b]">
                {settings.date}
              </h3>
              <p className="text-sm font-semibold text-[#1e3a8a]">
                {settings.time} Prompt
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                {settings.venue}
              </p>
              <button
                type="button"
                onClick={handleCopyVenue}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#07142b] hover:text-[#8a6518] border border-[#07142b]/20 rounded-lg px-3.5 py-2 transition-colors cursor-pointer"
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Address Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Venue Address</span>
                  </>
                )}
              </button>
            </div>

            {/* 02. Dress Code */}
            <div className="space-y-4 pt-6 md:pt-0 border-t md:border-t-0 md:border-l border-[#07142b]/10 md:pl-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8a6518]">
                02. Dress Code
              </p>
              <h3 className="font-serif text-xl font-bold text-[#07142b]">
                White & Shades of Blue
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {settings.dressCode}
              </p>
              <div className="pt-1 flex items-center gap-3" aria-label="Color theme swatches">
                <span
                  className="w-7 h-7 rounded-full bg-white border border-slate-300 shadow-sm"
                  title="White Attire"
                />
                <span
                  className="w-7 h-7 rounded-full bg-[#93c5fd] border border-blue-200 shadow-sm"
                  title="Sky Blue"
                />
                <span
                  className="w-7 h-7 rounded-full bg-[#1d4ed8] border border-blue-900/20 shadow-sm"
                  title="Royal Blue"
                />
                <span
                  className="w-7 h-7 rounded-full bg-[#0a1b3a] border border-slate-900 shadow-sm"
                  title="Navy Blue"
                />
              </div>
            </div>

            {/* 03. RSVP & Digital Pass */}
            <div className="space-y-4 pt-6 md:pt-0 border-t md:border-t-0 md:border-l border-[#07142b]/10 md:pl-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8a6518]">
                03. RSVP & Guest Pass
              </p>
              <h3 className="font-serif text-xl font-bold text-[#07142b]">
                Enquiries & Assistance
              </h3>
              <div className="space-y-1.5 text-sm font-semibold text-[#07142b]">
                {rsvpNumbers.map((num) => (
                  <p key={num}>
                    <a href={`tel:${num}`} className="hover:text-[#1d4ed8] transition-colors">
                      {num}
                    </a>
                  </p>
                ))}
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Each guest receives a unique digital invitation code and QR pass valid for one person.
              </p>
              <button
                type="button"
                onClick={() => setCurrentTab('my-invitation')}
                className="text-xs font-semibold text-[#1d4ed8] hover:underline cursor-pointer"
              >
                Already registered? Retrieve your invitation →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Closing Registration Banner */}
      <section className="py-16 bg-[#07142b] text-center border-t border-amber-400/20">
        <div className="max-w-2xl mx-auto px-4 space-y-6">
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#fbf8f1]">
            We Look Forward to Celebrating With You
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Reserve your place in moments and download your personalized digital invitation pass for seamless entry at the hall.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => setCurrentTab('register')}
              className="w-full sm:w-auto px-8 py-4 rounded-lg bg-[#d4af37] hover:bg-[#e3be47] text-[#07142b] font-bold text-sm sm:text-base tracking-wide transition-colors cursor-pointer"
            >
              Register for Your Invitation
            </button>
            <button
              type="button"
              onClick={() => setCurrentTab('my-invitation')}
              className="w-full sm:w-auto px-8 py-4 rounded-lg border border-white/25 hover:border-[#d4af37]/70 text-white font-medium text-sm sm:text-base transition-colors cursor-pointer"
            >
              Find My Invitation
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
