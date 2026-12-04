import React, { useState } from 'react';
import { Product, RegionCode } from '../types';
import { SUPPORTED_REGIONS, formatPrice } from '../data/regions';
import {
  Zap,
  Play,
  ShieldCheck,
  Headphones,
  ArrowRight,
  ShoppingCart,
  Crown,
  Gamepad2,
  CheckCircle2,
  Send
} from 'lucide-react';

interface LandingHeroProps {
  products: Product[];
  currentRegion: RegionCode;
  onShopNow: () => void;
  onAddToCart: (product: Product) => void;
  onInstantBuy: (product: Product) => void;
  onWatchDemo: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  products,
  currentRegion,
  onShopNow,
  onAddToCart,
  onInstantBuy,
  onWatchDemo
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const region = SUPPORTED_REGIONS[currentRegion];
  const vbucksPackages = products.filter((p) => p.category === 'vbucks').slice(0, 4);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setSubscribed(true);
  };

  return (
    <section className="vbuy-hero-section relative overflow-hidden bg-[#070510] pt-8 pb-14">
      
      {/* Background Character Artwork & Ambient Purple Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src="/assets/images/heroine_fortnite_banner.jpg"
          alt="Fortnite Hero Character"
          className="w-full h-[540px] object-cover object-top opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070510] via-[#070510]/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070510] via-[#070510]/40 to-[#070510]/60" />
        <div className="absolute top-12 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[130px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Hero Copy */}
        <div className="hero-keep-dark max-w-xl pt-4 sm:pt-8 pb-10 space-y-5">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#151029]/90 border border-purple-500/30 text-purple-300 text-xs font-bold shadow-lg">
            <Gamepad2 className="w-3.5 h-3.5 text-purple-400" />
            <span>Your Trusted V-Bucks Store • {region.flag} {region.name}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.05] tracking-tight italic font-heading">
            Get Your <br />
            <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              V-Bucks
            </span>{' '}
            Instantly!
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-md leading-relaxed">
            Top up your Fortnite account quickly, securely, and at the best prices. Play more, worry less.
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onShopNow}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg shadow-purple-600/35 transition-all active:scale-95"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>Shop V-Bucks</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onWatchDemo}
              className="px-5 py-3 rounded-full bg-[#120e24]/90 hover:bg-[#1c1636] border border-purple-500/30 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-purple-400 fill-purple-400" />
              <span>Watch Demo</span>
            </button>
          </div>

          {/* 3 Inline Trust Indicators */}
          <div className="pt-4 flex flex-wrap items-center gap-6 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white block leading-tight">100% Secure</span>
                <span className="text-[10px] text-slate-400">&amp; Reliable</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white block leading-tight">Instant Delivery</span>
                <span className="text-[10px] text-slate-400">In Seconds</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white block leading-tight">24/7 Support</span>
                <span className="text-[10px] text-slate-400">Always Here</span>
              </div>
            </div>
          </div>

        </div>

        {/* Docked "Choose Your Package" Glass Container */}
        <div className="mt-2 rounded-3xl bg-[#0d0a1a]/95 backdrop-blur-xl border border-purple-500/25 p-5 sm:p-6 shadow-2xl shadow-purple-950/50">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            
            {/* Left Intro Column */}
            <div className="lg:col-span-2 flex flex-col justify-between space-y-3 py-2">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[10px] font-bold">
                  <ShoppingCart className="w-3 h-3" />
                  <span>V-Bucks Packages</span>
                </div>

                <h2 className="text-2xl font-black text-white leading-tight font-heading italic">
                  Choose Your <br />
                  <span className="text-purple-400">Package</span>
                </h2>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Get more for less with our competitive prices.
                </p>
              </div>

              <div className="text-[10px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl px-2.5 py-1.5">
                {region.flag} {region.code} Region Only ({region.currency})
              </div>
            </div>

            {/* Middle 4 V-Bucks Package Cards */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {vbucksPackages.map((product) => {
                const price = product.prices[region.currency] || product.prices.USD;
                const isPopular = product.id === 'vbucks-2800';

                return (
                  <div
                    key={product.id}
                    className={`vbuy-pkg-card relative rounded-2xl p-3.5 flex flex-col justify-between text-center transition-all duration-300 hover:-translate-y-1 ${
                      isPopular
                        ? 'vbuy-pkg-popular bg-[#16102d] border-2 border-purple-500 shadow-lg shadow-purple-600/25'
                        : 'bg-[#110d22] border border-purple-500/20 hover:border-purple-400/60'
                    }`}
                  >
                    {isPopular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                        <span className="px-3 py-0.5 rounded-full bg-gradient-to-r from-purple-500 to-violet-600 text-white text-[10px] font-black shadow-md whitespace-nowrap">
                          Most Popular
                        </span>
                      </div>
                    )}

                    <div className="h-20 w-full rounded-xl overflow-hidden bg-[#0a0714] mb-2.5 flex items-center justify-center">
                      <img
                        src={product.image || '/assets/images/vbucks_stack_coins.jpg'}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-0.5 mb-3">
                      <h3 className="text-sm font-black text-white italic">
                        {product.vbucksAmount.toLocaleString()}
                      </h3>
                      <span className="text-[10px] text-slate-400 block">V-Bucks</span>
                      <div className="text-base sm:text-lg font-black text-white pt-1 font-heading">
                        {formatPrice(price, currentRegion)}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => onInstantBuy(product)}
                        className={`w-full py-2 px-2 rounded-full text-[11px] font-bold flex items-center justify-center gap-1 transition-all active:scale-95 ${
                          isPopular
                            ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-md shadow-purple-600/30 hover:opacity-95'
                            : 'bg-transparent border border-purple-500/40 text-slate-200 hover:bg-purple-600 hover:text-white hover:border-purple-500'
                        }`}
                      >
                        <span>Buy Now</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        className="w-full text-[10px] text-slate-400 hover:text-purple-300 transition-colors py-0.5"
                      >
                        + Add to Cart
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Special Deals & Offers Card */}
            <div className="vbuy-deals-card lg:col-span-3 relative rounded-2xl overflow-hidden bg-gradient-to-br from-purple-900/50 via-[#191136] to-[#0f0b21] border border-purple-500/35 p-4 flex flex-col justify-between">
              <img
                src="/assets/images/fortnite_llama_mascot.jpg"
                alt="Special Deals"
                className="absolute -right-6 -bottom-6 w-32 h-32 object-cover rounded-full opacity-40 mix-blend-lighten pointer-events-none"
              />

              <div className="relative z-10 space-y-1.5">
                <Crown className="w-5 h-5 text-purple-300" />
                <h3 className="text-base font-black text-white leading-tight italic font-heading">
                  Special Deals <br />
                  <span className="text-purple-300">&amp; Offers!</span>
                </h3>
                <p className="text-[11px] text-slate-300 leading-relaxed max-w-[170px]">
                  Don&apos;t miss out on exclusive deals and rewards.
                </p>
              </div>

              <div className="relative z-10 pt-3">
                {subscribed ? (
                  <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-[11px] text-emerald-200">
                    <div className="flex items-center gap-1 font-bold text-white">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>10% Off Unlocked!</span>
                    </div>
                    <span>Code: <strong className="text-amber-300 font-mono">FORTNITE10</strong></span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex items-center gap-1.5">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email for 10% off..."
                      className="flex-1 min-w-0 bg-black/50 border border-purple-500/40 text-white placeholder-slate-400 text-[11px] rounded-full px-3 py-2 outline-none focus:border-purple-400"
                    />
                    <button
                      type="submit"
                      aria-label="Stay Updated"
                      className="p-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white transition-colors shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Platform Trust Strip */}
        <div className="mt-8 text-center space-y-3">
          <p className="text-[11px] text-slate-400 font-medium tracking-wide">
            Trusted by Millions of Gamers Worldwide
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 text-slate-400 text-xs font-black tracking-widest uppercase opacity-75">
            <span className="hover:text-white transition-colors">PlayStation</span>
            <span className="hover:text-white transition-colors">Xbox</span>
            <span className="hover:text-white transition-colors">Epic Games</span>
            <span className="hover:text-white transition-colors">PC / Windows</span>
            <span className="hover:text-white transition-colors">Nintendo Switch</span>
          </div>
        </div>

      </div>
    </section>
  );
};
