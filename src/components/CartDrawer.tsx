import React, { useState } from 'react';
import { CartItem, RegionCode, DiscountCode } from '../types';
import { SUPPORTED_REGIONS, formatPrice } from '../data/regions';
import { storeService } from '../services/storeService';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShieldAlert, 
  Tag, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  currentRegion: RegionCode;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToCheckout: (appliedDiscountCode?: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  currentRegion,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<DiscountCode | null>(null);
  const [promoMessage, setPromoMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const region = SUPPORTED_REGIONS[currentRegion];

  // Calculate subtotal
  const subtotal = items.reduce((sum, item) => {
    const price = item.product.prices[region.currency] || item.product.prices.USD;
    return sum + (price * item.quantity);
  }, 0);

  // Calculate discount
  let discountAmount = 0;
  if (appliedPromo) {
    const val = storeService.validateDiscountCode(appliedPromo.id, subtotal);
    if (val.valid) {
      discountAmount = val.discountAmount;
    }
  }

  const total = Math.max(0, subtotal - discountAmount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;

    const res = storeService.validateDiscountCode(promoInput, subtotal);
    if (res.valid && res.discount) {
      setAppliedPromo(res.discount);
      setPromoMessage({ type: 'success', text: res.message });
    } else {
      setPromoMessage({ type: 'error', text: res.message });
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput('');
    setPromoMessage(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-gaming-bg border-l border-gaming-border flex flex-col shadow-2xl animate-slide-up">
          
          {/* Header */}
          <div className="p-5 border-b border-gaming-border flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold uppercase tracking-wide text-white leading-none">
                Your Cart
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {items.length} {items.length === 1 ? 'item' : 'items'} • {region.flag} {region.name} store
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close Shopping Cart"
              className="flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-gaming-hover transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Region Warning Note */}
          <div className="px-5 py-2.5 bg-amber-500/[0.07] border-b border-amber-500/20 flex items-center gap-2 text-[11px] text-amber-200/90">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Codes are locked to <strong className="text-amber-300">{region.country}</strong> Epic Games accounts.</span>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {items.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-slate-500 text-sm">Your cart is empty.</p>
                <button onClick={onClose} className="btn-secondary mt-4 text-xs">
                  Browse V-Bucks Cards
                </button>
              </div>
            ) : (
              items.map((item) => {
                const itemPrice = item.product.prices[region.currency] || item.product.prices.USD;
                return (
                  <div
                    key={item.product.id}
                    className="p-3 rounded-xl bg-gaming-card border border-gaming-border flex items-center gap-3"
                  >
                    {/* Thumbnail */}
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${item.product.imageGradient} flex items-center justify-center font-display text-2xl font-semibold text-white shrink-0 leading-none pt-1`}>
                      V
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs sm:text-sm font-bold text-white truncate">
                        {item.product.title}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {region.flag} {region.code} • {formatPrice(itemPrice, currentRegion)} each
                      </p>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center border border-gaming-border rounded-lg bg-gaming-surface">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            className="p-1.5 text-slate-400 hover:text-white transition-colors"
                            title="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-1.5 text-xs font-bold text-white">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="p-1.5 text-slate-400 hover:text-white transition-colors"
                            title="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="text-slate-600 hover:text-red-400 transition-colors p-1.5"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Line Total */}
                    <div className="text-right">
                      <span className="text-sm font-extrabold text-white">
                        {formatPrice(itemPrice * item.quantity, currentRegion)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Promo Code Section */}
          {items.length > 0 && (
            <div className="px-5 py-4 border-t border-gaming-border space-y-3">
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Promo code"
                    aria-label="Promo code"
                    className="input pl-9 py-2 text-xs uppercase"
                  />
                </div>
                <button type="submit" className="btn-secondary text-xs px-4 py-2">
                  Apply
                </button>
              </form>

              {promoMessage && (
                <div className={`p-2.5 rounded-lg text-xs flex items-center justify-between gap-2 ${
                  promoMessage.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                    : 'bg-red-500/10 text-red-300 border border-red-500/30'
                }`}>
                  <div className="flex items-center gap-1.5">
                    {promoMessage.type === 'success' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    )}
                    <span>{promoMessage.text}</span>
                  </div>
                  {appliedPromo && (
                    <button onClick={handleRemovePromo} className="text-[10px] underline text-slate-400 hover:text-white shrink-0">
                      Remove
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Footer Checkout Summary */}
          {items.length > 0 && (
            <div className="p-5 border-t border-gaming-border bg-gaming-surface space-y-4">
              <div className="space-y-1.5 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-white">{formatPrice(subtotal, currentRegion)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Discount ({appliedPromo?.id})</span>
                    <span>-{formatPrice(discountAmount, currentRegion)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span className="text-emerald-400 font-bold">FREE</span>
                </div>

                <div className="pt-2.5 mt-1 border-t border-gaming-border flex justify-between items-baseline">
                  <span className="font-bold text-white">Total Due</span>
                  <span className="text-xl font-extrabold text-white">
                    {formatPrice(total, currentRegion)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onProceedToCheckout(appliedPromo?.id);
                }}
                className="w-full btn-primary py-3.5 text-sm"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
