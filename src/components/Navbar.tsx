import React, { useState } from 'react';
import { RegionCode } from '../types';
import { SUPPORTED_REGIONS } from '../data/regions';
import { 
  ShoppingCart, 
  SlidersHorizontal, 
  Menu, 
  X
} from 'lucide-react';

interface NavbarProps {
  currentRegion: RegionCode;
  onSelectRegion: (region: RegionCode) => void;
  cartCount: number;
  onOpenCart: () => void;
  isAdminOpen: boolean;
  onToggleAdmin: () => void;
  onOpenTerms: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRegion,
  onSelectRegion,
  cartCount,
  onOpenCart,
  isAdminOpen,
  onToggleAdmin,
  onOpenTerms
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-gaming-bg/85 backdrop-blur-xl border-b border-gaming-border/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        
        {/* Brand / Logo */}
        <a href="#" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-lg bg-gaming-accent flex items-center justify-center shadow-glow-accent transition-transform group-hover:scale-105">
            <span className="font-display text-2xl font-bold text-white leading-none pt-0.5">V</span>
          </div>
          <div className="hidden sm:block">
            <div className="text-lg font-extrabold tracking-tight text-white leading-none">
              V-STORE<span className="text-gaming-accent-soft">.FN</span>
            </div>
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">Instant Digital Codes</p>
          </div>
        </a>

        {/* Center Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-400">
          <a href="#catalog" className="hover:text-white transition-colors">Store</a>
          <a href="#redeem" className="hover:text-white transition-colors">How to Redeem</a>
          <a href="#trust" className="hover:text-white transition-colors">Reviews</a>
          <button onClick={onOpenTerms} className="hover:text-white transition-colors">Terms</button>
        </nav>

        {/* Right Action Bar */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Country / Currency Selector */}
          <select
            value={currentRegion}
            onChange={(e) => onSelectRegion(e.target.value as RegionCode)}
            aria-label="Select Country and Currency"
            className="appearance-none bg-gaming-surface border border-gaming-border hover:border-gaming-accent/50 text-white rounded-lg px-2.5 sm:px-3 py-2 pr-7 text-xs sm:text-sm font-semibold cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-gaming-accent/50"
          >
            {Object.values(SUPPORTED_REGIONS).map((reg) => (
              <option key={reg.code} value={reg.code} className="bg-gaming-card text-white">
                {reg.flag} {reg.country} ({reg.symbol})
              </option>
            ))}
          </select>

          {/* Admin Dashboard Toggle */}
          <button
            onClick={onToggleAdmin}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all border ${
              isAdminOpen
                ? 'bg-gaming-accent text-white border-gaming-accent'
                : 'bg-gaming-surface border-gaming-border text-slate-400 hover:text-white hover:border-gaming-accent/50'
            }`}
            title="Open Admin Management Panel"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>

          {/* Cart Button */}
          <button
            onClick={onOpenCart}
            aria-label={`Shopping Cart, ${cartCount} items`}
            className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-gaming-surface border border-gaming-border text-slate-200 hover:border-gaming-accent/60 hover:text-white transition-all active:scale-95"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-gaming-accent text-white font-bold text-[10px] rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center shadow-lg">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-gaming-surface border border-gaming-border text-slate-300"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gaming-border bg-gaming-surface/95 backdrop-blur-xl px-4 py-4 animate-fade-in">
          <nav className="flex flex-col gap-1 text-sm font-semibold">
            <a href="#catalog" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2.5 rounded-lg text-slate-300 hover:bg-gaming-hover hover:text-white transition-colors">
              Store Catalog
            </a>
            <a href="#redeem" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2.5 rounded-lg text-slate-300 hover:bg-gaming-hover hover:text-white transition-colors">
              How to Redeem
            </a>
            <a href="#trust" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2.5 rounded-lg text-slate-300 hover:bg-gaming-hover hover:text-white transition-colors">
              Reviews & FAQ
            </a>
            <button onClick={() => { setMobileMenuOpen(false); onOpenTerms(); }} className="text-left px-3 py-2.5 rounded-lg text-slate-300 hover:bg-gaming-hover hover:text-white transition-colors">
              Terms & Region Lock
            </button>
            <button
              onClick={() => { setMobileMenuOpen(false); onToggleAdmin(); }}
              className="flex items-center gap-2 mt-2 px-3 py-2.5 rounded-lg bg-gaming-accent/10 border border-gaming-accent/30 text-gaming-accent-soft font-bold"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Admin Panel</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
