import React from 'react';
import { Product, RegionCode } from '../types';
import { SUPPORTED_REGIONS, formatPrice } from '../data/regions';
import { Zap, ShoppingBag, ShieldCheck, Sparkles } from 'lucide-react';

interface CardItemProps {
  product: Product;
  currentRegion: RegionCode;
  onInstantBuy: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  stockCount: number;
}

export const CardItem: React.FC<CardItemProps> = ({
  product,
  currentRegion,
  onInstantBuy,
  onAddToCart,
  stockCount
}) => {
  const region = SUPPORTED_REGIONS[currentRegion];
  const price = product.prices[region.currency] || product.prices.USD;
  const originalPrice = product.originalPrices[region.currency] || product.originalPrices.USD;
  const savings = Math.max(0, Math.round((originalPrice - price) * 100) / 100);

  return (
    <div className="group relative flex flex-col card card-hover overflow-hidden">
      
      {/* Tag */}
      {product.tag && (
        <div className="absolute top-3 left-3 z-20">
          <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md ${
            product.badgeColor === 'gold'
              ? 'bg-amber-400 text-black'
              : product.badgeColor === 'purple'
              ? 'bg-purple-600 text-white'
              : product.badgeColor === 'red'
              ? 'bg-rose-500 text-white'
              : 'bg-gaming-accent text-white'
          }`}>
            {product.tag}
          </span>
        </div>
      )}

      {/* Stock pill */}
      <div className="absolute top-3 right-3 z-20">
        <span className="flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-full bg-black/50 backdrop-blur-sm text-emerald-300 border border-emerald-500/30">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          {stockCount > 0 ? `${stockCount} In Stock` : 'Instant Ready'}
        </span>
      </div>

      {/* Card Graphic Header */}
      <div className={`relative h-44 w-full bg-gradient-to-br ${product.imageGradient} p-5 flex flex-col justify-between overflow-hidden`}>
        {product.image && (
          <img
            src={product.image}
            alt={product.title}
            className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1124] via-black/30 to-transparent pointer-events-none" />

        {/* Brand stamp */}
        <div className="relative z-10 flex items-center justify-between text-white/80 text-[10px] font-black tracking-widest uppercase">
          <span>FORTNITE</span>
          <span className="bg-black/30 backdrop-blur-sm px-2 py-0.5 rounded text-white/90">DIGITAL CODE</span>
        </div>

        {/* Amount */}
        <div className="relative z-10 my-auto text-center">
          <div className="flex items-center justify-center gap-2.5">
            <div className="w-11 h-11 rounded-full bg-gradient-to-b from-yellow-300 to-amber-500 p-0.5 shadow-xl flex items-center justify-center text-black font-display text-3xl font-bold border-2 border-white/50 leading-none pt-1">
              V
            </div>
            <div className="text-left">
              <span className="font-display text-4xl sm:text-5xl font-semibold text-white tracking-wide leading-none block drop-shadow-md">
                {product.vbucksAmount.toLocaleString()}
              </span>
              <span className="text-[10px] font-black tracking-widest text-yellow-300 uppercase block -mt-0.5">
                V-BUCKS
              </span>
            </div>
          </div>

          {product.bonusAmount > 0 && (
            <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/40 backdrop-blur-md border border-yellow-400/30 text-yellow-300 text-[10px] font-bold">
              <Sparkles className="w-3 h-3" />
              <span>+{product.bonusAmount.toLocaleString()} free bonus</span>
            </div>
          )}
        </div>

        {/* Platforms */}
        <div className="relative z-10 text-center text-[9px] font-semibold text-white/60 tracking-wider">
          PC • PS5 • XBOX • SWITCH • MOBILE
        </div>
      </div>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
        
        <div>
          <h3 className="text-base font-extrabold text-white leading-snug">
            {product.title}
          </h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">
            {product.description}
          </p>
        </div>

        {/* Activation */}
        <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-gaming-surface border border-gaming-border text-[11px]">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-slate-300 truncate">{region.flag} {region.name} account only</span>
          <span className="text-slate-500 font-semibold ml-auto shrink-0">{region.code}</span>
        </div>

        {/* Price */}
        <div className="pt-3 border-t border-gaming-border flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-white tracking-tight">
                {formatPrice(price, currentRegion)}
              </span>
              {savings > 0 && (
                <span className="text-xs text-slate-600 line-through">
                  {formatPrice(originalPrice, currentRegion)}
                </span>
              )}
            </div>
            {savings > 0 && (
              <span className="text-[10px] text-emerald-400 font-bold">
                Save {formatPrice(savings, currentRegion)}
              </span>
            )}
          </div>
          <span className="text-[10px] text-slate-500 font-semibold text-right leading-tight">
            16-digit code<br />email delivery
          </span>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onAddToCart(product)}
            className="btn-secondary text-xs px-3 py-2.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>

          <button
            onClick={() => onInstantBuy(product)}
            className="btn-primary text-xs px-3 py-2.5"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Buy Now</span>
          </button>
        </div>

      </div>
    </div>
  );
};
