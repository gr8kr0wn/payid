import React from 'react';
import { ProductCategory, RegionCode } from '../types';
import { SUPPORTED_REGIONS } from '../data/regions';
import { Zap, ShieldCheck, Clock, Tag } from 'lucide-react';

interface HeroProps {
  currentRegion: RegionCode;
  selectedCategory: ProductCategory | 'all';
  onSelectCategory: (cat: ProductCategory | 'all') => void;
  onOpenTerms: () => void;
}

const CATEGORIES: { id: ProductCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Products' },
  { id: 'vbucks', label: 'V-Bucks Cards' },
  { id: 'crew', label: 'Crew Pass' },
  { id: 'balance', label: 'Epic Balance' },
];

const TRUST_POINTS = [
  { icon: ShieldCheck, title: '100% Official', sub: 'Authentic Epic codes' },
  { icon: Clock, title: 'Instant Reveal', sub: 'Delivered in 60s' },
  { icon: Tag, title: 'Code FORTNITE10', sub: '10% off at checkout' },
];

export const Hero: React.FC<HeroProps> = ({
  currentRegion,
  selectedCategory,
  onSelectCategory,
  onOpenTerms
}) => {
  const region = SUPPORTED_REGIONS[currentRegion];

  return (
    <section className="relative overflow-hidden bg-cyber-grid border-b border-gaming-border/60">
      {/* Ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/3 w-[600px] h-[400px] bg-gaming-accent/20 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-14 sm:pt-20 pb-10">
        <div className="max-w-3xl">
          {/* Eyebrow */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="badge-accent">
              <Zap className="w-3 h-3" />
              Delivery in &lt; 60 seconds
            </span>
            <span className="badge bg-gaming-card border-gaming-border text-slate-400">
              {region.flag} {region.name} Store
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-semibold uppercase tracking-wide text-white leading-[0.95]">
            Level Up Your Locker With{' '}
            <span className="text-gaming-accent-soft">V-Bucks</span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-400 max-w-xl leading-relaxed">
            Official, verified Fortnite V-Bucks codes and Crew Passes — revealed on screen and delivered to your inbox instantly.
          </p>

          {/* CTA row */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href="#catalog" className="btn-primary px-6 py-3 text-sm">
              Browse the Store
            </a>
            <button onClick={onOpenTerms} className="btn-secondary px-6 py-3 text-sm">
              Terms & Region Lock
            </button>
          </div>
        </div>

        {/* Trust strip */}
        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
          {TRUST_POINTS.map((p) => (
            <div key={p.title} className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gaming-accent/10 border border-gaming-accent/25 flex items-center justify-center text-gaming-accent-soft shrink-0">
                <p.icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white uppercase tracking-wide">{p.title}</div>
                <div className="text-[11px] text-slate-500">{p.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Category filter */}
        <div className="mt-10 segmented self-start" role="tablist" aria-label="Product categories">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.id)}
                className={`segmented-item ${active ? 'segmented-item-active' : 'segmented-item-inactive'}`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
