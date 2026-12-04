import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { RegionCode } from '../types';
import { SUPPORTED_REGIONS } from '../data/regions';

interface HeroBannerProps {
  currentRegion: RegionCode;
  onShopNow: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ currentRegion, onShopNow }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const region = SUPPORTED_REGIONS[currentRegion];

  const slides = [
    {
      id: 'raven',
      badge: 'FORTNITE',
      badgeStyle: 'bg-blue-600/30 border-blue-400/40 text-blue-300',
      titleLine1: 'GET YOUR',
      titleHighlight: 'V-BUCKS',
      titleEnd: 'TODAY',
      highlightColor: 'text-cyan-400',
      subtitle: `Top up in seconds and get back to the action! Verified ${region.flag} ${region.name} codes.`,
      btnClass: 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black shadow-lg shadow-cyan-500/30',
      image: '/assets/images/raven_hero_banner.jpg',
      gradient: 'from-[#0b1024] via-[#0b1024]/90 to-transparent'
    },
    {
      id: 'heroine',
      badge: '⚡ Fast • Secure • Reliable',
      badgeStyle: 'bg-purple-600/30 border-purple-400/40 text-purple-300',
      titleLine1: 'Get Your',
      titleHighlight: 'V-Bucks',
      titleEnd: 'Instantly!',
      highlightColor: 'text-purple-400',
      subtitle: `Top up your Fortnite account with ease. Fast delivery, 100% secure (${region.currency} Store).`,
      btnClass: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30',
      image: '/assets/images/heroine_fortnite_banner.jpg',
      gradient: 'from-[#100a24] via-[#100a24]/90 to-transparent'
    }
  ];

  // Auto rotate every 7 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[activeSlide];

  return (
    <div className="relative rounded-3xl overflow-hidden border border-[#1e264a] shadow-2xl min-h-[300px] sm:min-h-[340px] flex items-center bg-[#0b1024]">
      
      {/* Background Character Image */}
      <img
        src={current.image}
        alt="Fortnite Character Banner"
        className="absolute inset-0 w-full h-full object-cover object-right transition-opacity duration-700"
      />

      {/* Left-to-right gradient overlay so text is crystal clear */}
      <div className={`absolute inset-0 bg-gradient-to-r ${current.gradient}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#080a14]/80 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 p-4 sm:p-10 lg:p-12 max-w-[90%] sm:max-w-xl space-y-4 overflow-hidden">
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-black uppercase tracking-wider ${current.badgeStyle}`}>
          <span>{current.badge}</span>
        </div>

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight font-heading italic tracking-tight break-words">
          {current.titleLine1} <br />
          <span className={current.highlightColor}>{current.titleHighlight}</span> {current.titleEnd}
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed line-clamp-3">
          {current.subtitle}
        </p>

        <div className="pt-2">
          <button
            onClick={onShopNow}
            className={`px-6 py-3 rounded-xl font-black text-xs sm:text-sm inline-flex items-center gap-2 transition-transform active:scale-95 hover:opacity-95 ${current.btnClass}`}
          >
            <span>Shop Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Controls: Dots & Arrows */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveSlide(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-2 rounded-full transition-all ${
              activeSlide === i ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>

      <div className="hidden sm:flex absolute bottom-4 right-5 z-20 items-center gap-2">
        <button
          onClick={() => setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)}
          aria-label="Previous Slide"
          className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 border border-white/10 text-white flex items-center justify-center transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
          aria-label="Next Slide"
          className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 border border-white/10 text-white flex items-center justify-center transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
