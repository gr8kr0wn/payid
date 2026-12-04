import React, { useState } from 'react';
import { Product, ProductCategory, RegionCode } from '../types';
import { CardItem } from './CardItem';
import { SUPPORTED_REGIONS } from '../data/regions';
import { Search, ShieldAlert } from 'lucide-react';

interface CardCatalogProps {
  products: Product[];
  currentRegion: RegionCode;
  selectedCategory: ProductCategory | 'all';
  onInstantBuy: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  getStock: (productId: string) => number;
}

export const CardCatalog: React.FC<CardCatalogProps> = ({
  products,
  currentRegion,
  selectedCategory,
  onInstantBuy,
  onAddToCart,
  getStock
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const region = SUPPORTED_REGIONS[currentRegion];

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.vbucksAmount.toString().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 scroll-mt-24">
      
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-gaming-border">
        <div>
          <div className="section-eyebrow mb-2">Store Catalog</div>
          <h2 className="section-title">Cards & Passes</h2>
          <p className="section-sub mt-2">
            Every code is verified and delivered automatically in under 60 seconds.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search V-Bucks or pack..."
            aria-label="Search products"
            className="input pl-10"
          />
        </div>
      </div>

      {/* Region Reminder */}
      <div className="mt-6 mb-8 flex items-center gap-3 p-3.5 rounded-xl bg-gaming-card border border-gaming-border">
        <div className="w-9 h-9 rounded-lg bg-gaming-surface border border-gaming-border flex items-center justify-center text-lg shrink-0">
          {region.flag}
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm text-slate-300">
            Prices & verified stock shown for <strong className="text-white">{region.country}</strong> ({region.currency})
          </p>
          <p className="text-[11px] text-slate-500 truncate">{region.accountWarning}</p>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => (
            <CardItem
              key={product.id}
              product={product}
              currentRegion={currentRegion}
              onInstantBuy={onInstantBuy}
              onAddToCart={onAddToCart}
              stockCount={getStock(product.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 card">
          <ShieldAlert className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No items found</h3>
          <p className="text-sm text-slate-400 mt-1">
            Try adjusting your search or switching categories.
          </p>
        </div>
      )}

    </section>
  );
};
