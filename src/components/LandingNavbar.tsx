import React, { useState } from 'react';
import { AuthUser } from './AuthModal';
import {
  ShoppingCart,
  User,
  ChevronDown,
  Menu,
  X,
  LogOut
} from 'lucide-react';

export type PageRoute = 'home' | 'shop' | 'about' | 'faq' | 'contact';

interface LandingNavbarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: AuthUser | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  user,
  onOpenLogin,
  onLogout
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);

  const navLinks: { id: PageRoute; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop' },
    { id: 'about', label: 'About' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' }
  ];

  const handleNavClick = (page: PageRoute) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="vbuy-navbar sticky top-0 z-40 bg-[#070510]/85 backdrop-blur-xl border-b border-purple-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        
        {/* Brand Logo: V-Buy */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 group shrink-0 text-left"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-purple-600/30 group-hover:scale-105 transition-transform">
            <span className="font-teko text-3xl font-black text-white leading-none pt-0.5">V</span>
          </div>
          <div>
            <span className="text-xl font-black text-white tracking-tight font-heading block leading-none">
              V-Buy
            </span>
            <span className="text-[10px] text-slate-400 font-medium tracking-wide">
              Play More. Spend Less.
            </span>
          </div>
        </button>

        {/* Center Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
          {navLinks.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`relative py-1.5 transition-colors ${
                  isActive
                    ? 'text-white font-bold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-purple-500 after:rounded-full'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open Cart"
            className="relative w-9 h-9 rounded-full bg-[#120e24] border border-purple-500/25 hover:border-purple-400 flex items-center justify-center text-slate-200 hover:text-white transition-all"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-purple-600 text-white text-[10px] font-black flex items-center justify-center shadow-lg">
                {cartCount}
              </span>
            )}
          </button>

          {/* Login or Logged-in User Dropdown */}
          {user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#16102d] border border-purple-500/40 hover:border-purple-400 text-white text-xs font-bold transition-all"
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-500 to-cyan-400 flex items-center justify-center text-[10px] font-black text-white">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[100px] truncate">{user.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {accountDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-[#110d22] border border-purple-500/30 shadow-2xl p-2 space-y-1 z-50">
                  <div className="px-3 py-2 border-b border-purple-500/15">
                    <p className="text-xs font-bold text-white truncate">{user.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setAccountDropdownOpen(false); handleNavClick('contact'); }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-purple-500/15 transition-colors text-left"
                  >
                    <span>Customer Support</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAccountDropdownOpen(false); onLogout(); }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 transition-all active:scale-95"
            >
              <User className="w-3.5 h-3.5" />
              <span>Login</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-xl bg-[#120e24] border border-purple-500/25 text-slate-300"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-purple-500/20 bg-[#0b0818]/95 backdrop-blur-xl px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNavClick(link.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold ${
                activePage === link.id
                  ? 'bg-purple-600/25 text-white border border-purple-500/40'
                  : 'text-slate-300 hover:bg-purple-500/10 hover:text-white'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 border-t border-purple-500/15 space-y-2">
            {user ? (
              <>
                <div className="px-3 py-1 text-xs text-slate-400">
                  Signed in as <strong className="text-white">{user.email}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); onLogout(); }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-rose-500/10 text-rose-400 text-sm font-bold"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenLogin(); }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-bold"
              >
                <User className="w-4 h-4" />
                <span>Login with Google or Email</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
