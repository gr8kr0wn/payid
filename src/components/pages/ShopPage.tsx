import React from 'react';
import { Product, ProductCategory, RegionCode } from '../../types';
import { SUPPORTED_REGIONS } from '../../data/regions';
import { CardCatalog } from '../CardCatalog';
import { Sparkles, Tag } from 'lucide-react';

interface ShopPageProps {
  products: Product[];
  currentRegion: RegionCode;
  selectedCategory: ProductCategory | 'all';
  onSelectCategory: (cat: ProductCategory | 'all') => void;
  onInstantBuy: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  getStock: (productId: string) => number;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  products,
  currentRegion,
  selectedCategory,
  onSelectCategory,
  onInstantBuy,
  onAddToCart,
  getStock
}) => {
  const region = SUPPORTED_REGIONS[currentRegion];

  const categories: { id: ProductCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'All Products' },
    { id: 'vbucks', label: 'V-Bucks Cards' },
    { id: 'crew', label: 'Fortnite Crew Pass' },
    { id: 'balance', label: 'Epic Balance Cards' }
  ];

  return (
    <div className="bg-[#070510] min-h-[75vh] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Top Shop Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#160e2e] via-[#120d26] to-[#0d0a1a] border border-purple-500/30 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Official Digital Store • {region.flag} {region.name}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white font-heading italic">
              V-Buy Full Catalog
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Browse all V-Bucks tiers, Fortnite Crew subscriptions, and flexible Epic Balance gift cards. Every code is delivered in under 60 seconds.
            </p>
          </div>

          <div className="px-4 py-3 rounded-2xl bg-black/40 border border-purple-500/30 flex items-center gap-3 shrink-0">
            <Tag className="w-5 h-5 text-amber-400" />
            <div className="text-xs">
              <span className="text-slate-400 block">Active Promo Code</span>
              <strong className="text-amber-300 font-mono text-sm">FORTNITE10 (10% OFF)</strong>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg shadow-purple-600/30'
                  : 'bg-[#110d22] border border-purple-500/25 text-slate-300 hover:text-white hover:border-purple-400/50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

      </div>

      {/* Product Grid */}
      <CardCatalog
        products={products}
        currentRegion={currentRegion}
        selectedCategory={selectedCategory}
        onInstantBuy={onInstantBuy}
        onAddToCart={onAddToCart}
        getStock={getStock}
      />
    </div>
  );
};
