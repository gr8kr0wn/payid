import React, { useState, useEffect, useRef } from 'react';
import { RegionCode, ProductCategory, Product, CartItem, Order } from './types';
import { DEFAULT_REGION } from './data/regions';
import { storeService } from './services/storeService';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { checkVisitorLocation, GeoCheckResult } from './services/geoService';

import { RegionBanner } from './components/RegionBanner';
import { LandingNavbar, PageRoute } from './components/LandingNavbar';
import { LandingHero } from './components/LandingHero';
import { ShopPage } from './components/pages/ShopPage';
import { AboutPage } from './components/pages/AboutPage';
import { FaqPage } from './components/pages/FaqPage';
import { ContactPage } from './components/pages/ContactPage';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { TermsModal } from './components/TermsModal';
import { AuthModal, AuthUser } from './components/AuthModal';
import { DemoModal } from './components/DemoModal';
import { GeoBlockedScreen } from './components/GeoBlockedScreen';
import { Loader2 } from 'lucide-react';

const USER_STORAGE_KEY = 'vbuy_auth_user_v1';

export const App: React.FC = () => {
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [currentRegion, setCurrentRegion] = useState<RegionCode>(DEFAULT_REGION);

  // IP Geo-Restriction check state
  const [geoStatus, setGeoStatus] = useState<'checking' | 'allowed' | 'blocked'>('checking');
  const [geoResult, setGeoResult] = useState<GeoCheckResult | null>(null);

  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch { return null; }
    }
    return null;
  });

  // Only prompt login when user chooses something to buy or clicks Login
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const pendingBuyActionRef = useRef<(() => void) | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [products, setProducts] = useState<Product[]>(storeService.getProducts());
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('vstore_cart_v1');
    if (saved) {
      try { return JSON.parse(saved); } catch { return []; }
    }
    return [];
  });

  // Modals & Panels state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  // Checkout specific payload
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [activeDiscountCode, setActiveDiscountCode] = useState<string | undefined>(undefined);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Check visitor IP location on mount against dynamic allowed regions
  useEffect(() => {
    let mounted = true;
    checkVisitorLocation().then((result) => {
      if (!mounted) return;
      const allowedRegions = storeService.getSettings().allowedRegions;
      const isAllowed =
        result.allowed &&
        (!result.mappedRegion || allowedRegions.includes(result.mappedRegion));

      setGeoResult(result);
      if (!isAllowed) {
        setGeoStatus('blocked');
      } else {
        setGeoStatus('allowed');
        if (result.mappedRegion) {
          setCurrentRegion(result.mappedRegion);
        }
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Sync Supabase auth session if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        const u = data.session.user;
        const authUser: AuthUser = {
          id: u.id,
          email: u.email || '',
          name: u.user_metadata?.full_name || u.email?.split('@')[0] || 'Player',
          provider: u.app_metadata?.provider === 'google' ? 'google' : 'email'
        };
        setUser(authUser);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authUser));
      }
    });
  }, []);

  // Subscribe to service updates
  useEffect(() => {
    const refresh = () => setProducts(storeService.getProducts());
    const unsub = storeService.subscribe(refresh);
    return () => unsub();
  }, []);

  // Save cart to local storage
  useEffect(() => {
    localStorage.setItem('vstore_cart_v1', JSON.stringify(cartItems));
  }, [cartItems]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleLoginSuccess = async (authUser: AuthUser) => {
    const status = await storeService.upsertAndCheckUser({
      ...authUser,
      countryCode: currentRegion
    });
    if (status.banned) {
      pendingBuyActionRef.current = null;
      showToast(`Account suspended: ${status.banReason}`);
      return;
    }

    setUser(authUser);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authUser));
    showToast(`Welcome, ${authUser.name}! Signed in via ${authUser.provider === 'google' ? 'Google' : 'Email'}.`);

    if (pendingBuyActionRef.current) {
      const action = pendingBuyActionRef.current;
      pendingBuyActionRef.current = null;
      action();
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    localStorage.removeItem(USER_STORAGE_KEY);
    showToast('Signed out successfully.');
  };

  const requireAuthThen = (action: () => void) => {
    if (!user) {
      pendingBuyActionRef.current = action;
      setIsAuthOpen(true);
      showToast('Please sign in with Google or Email to continue.');
      return;
    }
    action();
  };

  const handleAddToCart = (product: Product) => {
    requireAuthThen(() => {
      setCartItems(prev => {
        const existing = prev.find(item => item.product.id === product.id);
        if (existing) {
          return prev.map(item =>
            item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [...prev, { product, quantity: 1 }];
      });
      showToast(`Added ${product.title} to cart!`);
    });
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCartItems(prev =>
      prev.map(item => item.product.id === productId ? { ...item, quantity } : item)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleInstantBuy = (product: Product) => {
    requireAuthThen(() => {
      setCheckoutItems([{ product, quantity: 1 }]);
      setActiveDiscountCode(undefined);
      setIsCheckoutOpen(true);
    });
  };

  const handleProceedToCheckout = (appliedDiscountCode?: string) => {
    requireAuthThen(() => {
      setCheckoutItems(cartItems);
      setActiveDiscountCode(appliedDiscountCode);
      setIsCheckoutOpen(true);
    });
  };

  const handleOrderComplete = (_order: Order) => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  if (geoStatus === 'checking') {
    return (
      <div className="min-h-screen bg-[#070510] text-slate-100 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-700 flex items-center justify-center font-teko text-3xl font-black text-white shadow-lg shadow-purple-600/30">
          V
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
          <span>Verifying regional availability...</span>
        </div>
      </div>
    );
  }

  if (geoStatus === 'blocked' && geoResult) {
    return (
      <GeoBlockedScreen
        countryName={geoResult.countryName}
        countryCode={geoResult.countryCode}
        ip={geoResult.ip}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#070510] text-slate-100 flex flex-col font-sans">
      
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-[#120e24] border border-purple-500/60 text-white font-bold text-xs shadow-2xl flex items-center gap-2 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      <RegionBanner currentRegion={currentRegion} />

      <LandingNavbar
        activePage={activePage}
        onNavigate={setActivePage}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        user={user}
        onOpenLogin={() => {
          pendingBuyActionRef.current = null;
          setIsAuthOpen(true);
        }}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <LandingHero
            products={products}
            currentRegion={currentRegion}
            onShopNow={() => {
              setActivePage('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddToCart={handleAddToCart}
            onInstantBuy={handleInstantBuy}
            onWatchDemo={() => setIsDemoOpen(true)}
          />
        )}

        {activePage === 'shop' && (
          <ShopPage
            products={products}
            currentRegion={currentRegion}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onInstantBuy={handleInstantBuy}
            onAddToCart={handleAddToCart}
            getStock={(productId) => storeService.getStockForProduct(productId, currentRegion)}
          />
        )}

        {activePage === 'about' && (
          <AboutPage
            currentRegion={currentRegion}
            onOpenTerms={() => setIsTermsOpen(true)}
            onGoToShop={() => {
              setActivePage('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activePage === 'faq' && (
          <FaqPage
            onGoToContact={() => {
              setActivePage('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activePage === 'contact' && (
          <ContactPage user={user} />
        )}
      </main>

      <Footer
        onOpenTerms={() => setIsTermsOpen(true)}
        onNavigateContact={() => {
          setActivePage('contact');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          pendingBuyActionRef.current = null;
          setIsAuthOpen(false);
        }}
        onLoginSuccess={handleLoginSuccess}
        allowDismiss={true}
      />

      <DemoModal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        onStartShopping={() => {
          setActivePage('shop');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        currentRegion={currentRegion}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={checkoutItems}
        currentRegion={currentRegion}
        initialDiscountCode={activeDiscountCode}
        initialEmail={user?.email}
        userProvider={user?.provider}
        userId={user?.id}
        onOpenTerms={() => setIsTermsOpen(true)}
        onOrderComplete={handleOrderComplete}
      />

      <TermsModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
      />

    </div>
  );
};
