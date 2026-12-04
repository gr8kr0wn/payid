import React, { useState } from 'react';
import { Product, RegionCode } from '../types';
import { SUPPORTED_REGIONS, formatPrice } from '../data/regions';
import { ShoppingCart, Zap, Flame, ArrowRight, Crown, Send, CheckCircle2 } from 'lucide-react';

interface VBucksPackagesProps {
  products: Product[];
  currentRegion: RegionCode;
  onAddToCart: (product: Product) => void;
  onInstantBuy: (product: Product) => void;
  onViewAll: () => void;
}

export const VBucksPackages: React.FC<VBucksPackagesProps> = ({
  products,
  currentRegion,
  onAddToCart,
  onInstantBuy,
  onViewAll
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const region = SUPPORTED_REGIONS[currentRegion];

  // Filter the 4 main V-Bucks packages
  const vbucksPackages = products.filter(p => p.category === 'vbucks').slice(0, 4);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) return;
    setNewsletterSubscribed(true);
  };

  return (
    <section id="packages" className="space-y-4">
      
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-xl sm:text-2xl font-black text-white font-heading">
            V-Bucks Packages
          </h2>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
            {region.flag} {region.country} Region ({region.currency})
          </span>
        </div>

        <button
          onClick={onViewAll}
          className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 5-Column Grid: 4 V-Bucks Cards + 1 Promo/Newsletter Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        
        {vbucksPackages.map((product) => {
          const price = product.prices[region.currency] || product.prices.USD;

          return (
            <div
              key={product.id}
              className={`relative rounded-2xl bg-[#0e1326] border transition-all duration-300 hover:-translate-y-1 p-4 flex flex-col justify-between group ${
                product.id === 'vbucks-13500'
                  ? 'border-purple-500/50 shadow-lg shadow-purple-900/20'
                  : 'border-[#1a223f] hover:border-blue-500/50'
              }`}
            >
              {/* Most Popular Pill */}
              {product.id === 'vbucks-13500' && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                  <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-[10px] font-black shadow-lg whitespace-nowrap">
                    <Flame className="w-3 h-3 text-amber-300 fill-amber-300" />
                    Most Popular
                  </span>
                </div>
              )}

              {/* Coin Graphic Container */}
              <div className="relative h-32 w-full rounded-xl overflow-hidden bg-[#0a0d1a] mb-3 flex items-center justify-center border border-[#1a223f]/60">
                <img
                  src={product.image || '/assets/images/vbucks_stack_coins.jpg'}
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0e1326] via-transparent to-transparent opacity-60" />

                {/* Region lock mini pill */}
                <span className="absolute bottom-1.5 right-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-sm text-slate-300 border border-white/10">
                  {region.flag} {region.code} Only
                </span>
              </div>

              {/* Card Text & Price */}
              <div className="text-center space-y-1 mb-4">
                <h3 className="text-sm sm:text-base font-black text-white">
                  {product.vbucksAmount.toLocaleString()} V-Bucks
                </h3>
                {product.bonusAmount > 0 && (
                  <p className="text-[10px] font-bold text-cyan-400">
                    +{product.bonusAmount.toLocaleString()} Bonus Included
                  </p>
                )}
                <div className="text-lg sm:text-xl font-black text-white font-heading pt-1">
                  {formatPrice(price, currentRegion)}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-1.5">
                <button
                  onClick={() => onAddToCart(product)}
                  className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-600/20 active:scale-95"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Add to Cart</span>
                </button>
                <button
                  onClick={() => onInstantBuy(product)}
                  className="w-full py-1.5 px-3 rounded-xl bg-[#141b35] hover:bg-[#1c264a] text-cyan-300 font-bold text-[11px] flex items-center justify-center gap-1 transition-colors border border-[#232e54]"
                >
                  <Zap className="w-3 h-3" />
                  <span>Instant Buy</span>
                </button>
              </div>

            </div>
          );
        })}

        {/* 5th Card: Exclusive Deals & Llama Newsletter Card */}
        <div className="relative rounded-2xl overflow-hidden border border-purple-500/40 bg-gradient-to-br from-[#191136] via-[#130e2b] to-[#0c0a1d] p-5 flex flex-col justify-between min-h-[280px] shadow-xl">
          
          {/* Llama Mascot Image on Right */}
          <img
            src="/assets/images/fortnite_llama_mascot.jpg"
            alt="Fortnite Llama"
            className="absolute -right-8 -bottom-4 w-44 h-44 object-cover rounded-full opacity-55 mix-blend-lighten pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#130e2b] via-[#130e2b]/80 to-transparent pointer-events-none" />

          <div className="relative z-10 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300">
              <Crown className="w-4 h-4" />
            </div>

            <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
              Limited Time Offer
            </span>

            <h3 className="text-lg font-black text-white leading-tight font-heading italic">
              Exclusive Deals Awaits!
            </h3>

            <p className="text-[11px] text-slate-300 leading-relaxed max-w-[190px]">
              Subscribe to our newsletter and get 10% off your next purchase!
            </p>
          </div>

          <div className="relative z-10 pt-4">
            {newsletterSubscribed ? (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Unlocked 10% OFF!</span>
                </div>
                <p className="text-[11px]">Use code: <strong className="text-amber-300 font-mono">FORTNITE10</strong></p>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex items-center gap-1.5">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 min-w-0 bg-white/95 text-black placeholder-slate-500 text-xs font-medium rounded-xl px-3 py-2.5 outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe for 10% off"
                  className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition-colors shrink-0 shadow-lg"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

        </div>

      </div>

    </section>
  );
};
