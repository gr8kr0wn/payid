import React from 'react';
import { RegionCode } from '../types';
import { SUPPORTED_REGIONS } from '../data/regions';
import {
  Search,
  Moon,
  User,
  ShoppingCart,
  ChevronDown,
  Menu,
  Crown,
  MapPin
} from 'lucide-react';

interface TopHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  currentRegion: RegionCode;
  cartCount: number;
  onOpenCart: () => void;
  onToggleAdmin: () => void;
  onOpenMobileMenu: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  searchQuery,
  onSearchChange,
  currentRegion,
  cartCount,
  onOpenCart,
  onToggleAdmin,
  onOpenMobileMenu
}) => {
  const region = SUPPORTED_REGIONS[currentRegion];

  return (
    <header className="sticky top-0 z-30 bg-[#080a14]/90 backdrop-blur-xl border-b border-[#1a2138] px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 overflow-hidden">
      
      {/* Mobile Menu & Brand */}
      <div className="flex items-center gap-3 lg:hidden">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="p-2 rounded-xl bg-[#11162b] border border-[#1e264a] text-slate-300 hover:text-white"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white">
            <Crown className="w-4 h-4" />
          </div>
          <span className="font-black text-white text-lg font-heading">GameVault</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex-1 max-w-xl hidden sm:block min-w-0">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search V-Bucks, Gift Cards..."
            aria-label="Search for V-Bucks, Gift Cards"
            className="w-full bg-[#11162b] border border-[#1e264a] focus:border-blue-500 text-white placeholder-slate-400 text-xs sm:text-sm rounded-full pl-11 pr-4 py-2.5 outline-none transition-colors truncate"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 ml-auto">

        {/* Detected Region Display (read-only pill) */}
        <div
          title={`Store region auto-detected from your location: ${region.name}`}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#11162b] border border-[#1e264a] text-xs font-bold text-slate-300 select-none"
        >
          <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>{region.flag} {region.currency}</span>
        </div>

        {/* Theme Indicator Pill */}
        <button
          type="button"
          title="Dark Gaming Mode Active"
          className="hidden md:flex w-9 h-9 rounded-full bg-[#11162b] border border-[#1e264a] items-center justify-center text-slate-300 hover:text-white transition-colors"
        >
          <Moon className="w-4 h-4" />
        </button>

        {/* Account / Admin Dropdown */}
        <button
          onClick={onToggleAdmin}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#11162b] border border-[#1e264a] hover:border-purple-500/50 text-xs font-bold text-slate-200 hover:text-white transition-colors"
          title="Open Seller Admin Panel"
        >
          <div className="w-6 h-6 rounded-full bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <User className="w-3.5 h-3.5" />
          </div>
          <span>Account</span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>

        {/* Cart Button */}
        <button
          onClick={onOpenCart}
          aria-label="Open Cart"
          className="relative w-10 h-10 rounded-full bg-[#11162b] border border-[#1e264a] hover:border-blue-500 flex items-center justify-center text-slate-200 hover:text-white transition-all"
        >
          <ShoppingCart className="w-4 h-4" />
          <span className={`absolute -top-1 -right-1 w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center ${
            cartCount > 0 ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/40' : 'bg-[#1e264a] text-slate-300'
          }`}>
            {cartCount}
          </span>
        </button>

      </div>

    </header>
  );
};
