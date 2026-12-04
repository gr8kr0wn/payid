import React, { useEffect, useState } from 'react';
import { RegionCode } from '../types';
import { SUPPORTED_REGIONS } from '../data/regions';
import { ArrowRight, Zap, ShieldCheck, Clock, Star, MapPin } from 'lucide-react';

interface LandingPageProps {
  currentRegion: RegionCode;
  isDetecting: boolean;
  onEnterStore: () => void;
}

const TRUST_STATS = [
  { value: '50K+', label: 'Happy Customers' },
  { value: '< 60s', label: 'Delivery Time' },
  { value: '100%', label: 'Verified Codes' },
  { value: '24/7', label: 'Support' },
];

const FEATURES = [
  {
    icon: Zap,
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10 border-cyan-500/20',
    title: 'Instant Delivery',
    desc: 'Your V-Bucks code appears on screen in under 60 seconds — no waiting, no emails.',
  },
  {
    icon: ShieldCheck,
    color: 'text-purple-400',
    bg: 'bg-purple-500/10 border-purple-500/20',
    title: '100% Official Codes',
    desc: 'Every code is sourced from authorized distributors and verified before sale.',
  },
  {
    icon: Clock,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
    title: 'Always In Stock',
    desc: 'All V-Bucks packages, Crew Passes, and Epic Balance cards available 24/7.',
  },
  {
    icon: Star,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20',
    title: 'Region-Matched Prices',
    desc: 'Your local currency and regional pricing auto-detected from your location.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  currentRegion,
  isDetecting,
  onEnterStore,
}) => {
  const region = SUPPORTED_REGIONS[currentRegion];
  const [visible, setVisible] = useState(false);

  // Fade in on mount
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 60);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className={`min-h-screen bg-[#060810] text-slate-100 flex flex-col transition-opacity duration-700 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* ── Top bar ── */}
      <header className="flex items-center justify-between px-6 sm:px-10 py-5 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <span className="font-black text-white text-lg leading-none">V</span>
          </div>
          <span className="font-black text-white text-xl tracking-tight">
            V-Store<span className="text-cyan-400">.FN</span>
          </span>
        </div>

        {/* Region pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-slate-300">
          {isDetecting ? (
            <>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>Detecting location…</span>
            </>
          ) : (
            <>
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>{region.flag} {region.name} · {region.currency}</span>
            </>
          )}
        </div>
      </header>

      {/* ── Hero ── */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 sm:py-24 relative overflow-hidden">

        {/* Background glow blobs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-10 left-1/4 w-[400px] h-[300px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-20 right-10 w-[300px] h-[200px] bg-purple-600/10 rounded-full blur-[90px] pointer-events-none" />

        {/* Eyebrow badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs font-bold uppercase tracking-widest mb-8">
          <Zap className="w-3.5 h-3.5" />
          Official Fortnite V-Bucks · Instant Digital Delivery
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black text-white leading-[0.9] tracking-tight max-w-4xl">
          Top Up Your{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500">
            V-Bucks
          </span>
          <br />
          <span className="text-4xl sm:text-6xl lg:text-7xl text-slate-300 font-extrabold">
            In Seconds.
          </span>
        </h1>

        {/* Subheadline */}
        <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-xl leading-relaxed">
          Verified codes delivered straight to your screen — no account needed,
          no delays. {!isDetecting && `Prices shown in ${region.currency} for ${region.country}.`}
        </p>

        {/* CTA Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={onEnterStore}
            className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-base shadow-2xl shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <span>Shop V-Bucks Now</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={onEnterStore}
            className="text-sm font-semibold text-slate-400 hover:text-white underline underline-offset-4 transition-colors"
          >
            Browse the full store →
          </button>
        </div>

        {/* Trust stat strip */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10">
          {TRUST_STATS.map((s) => (
            <div key={s.label} className="flex flex-col items-center gap-1">
              <span className="text-3xl sm:text-4xl font-black text-white">{s.value}</span>
              <span className="text-xs text-slate-500 font-medium">{s.label}</span>
            </div>
          ))}
        </div>
      </main>

      {/* ── Feature cards ── */}
      <section className="px-6 sm:px-10 pb-16 max-w-5xl mx-auto w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="flex flex-col gap-3 p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/15 transition-colors"
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${f.bg} ${f.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white mb-1">{f.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Footer note ── */}
      <footer className="text-center pb-8 px-6 text-[11px] text-slate-700">
        V-Store is an independent retailer and is not affiliated with Epic Games, Inc.
        Fortnite and V-Bucks are trademarks of Epic Games, Inc.
      </footer>
    </div>
  );
};
