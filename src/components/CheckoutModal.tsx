import React, { useState } from 'react';
import { CartItem, RegionCode, Order } from '../types';
import { SUPPORTED_REGIONS, formatPrice } from '../data/regions';
import { storeService } from '../services/storeService';
import confetti from 'canvas-confetti';
import {
  X,
  CreditCard,
  CheckCircle2,
  Lock,
  ChevronRight,
  Loader2,
  FileText,
  Mail,
  Clock
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  currentRegion: RegionCode;
  initialDiscountCode?: string;
  initialEmail?: string;
  userProvider?: 'google' | 'email';
  userId?: string;
  onOpenTerms: () => void;
  onOrderComplete: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  currentRegion,
  initialDiscountCode,
  initialEmail,
  userProvider,
  userId,
  onOpenTerms,
  onOrderComplete
}) => {
  const [step, setStep] = useState<'details' | 'payment' | 'processing' | 'success'>('details');
  const [customerEmail, setCustomerEmail] = useState(initialEmail || '');
  const [confirmRegionAccount, setConfirmRegionAccount] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paypal' | 'crypto' | 'apple_pay'>('card');
  const [discountCodeInput, setDiscountCodeInput] = useState(initialDiscountCode || '');
  const [discountFeedback, setDiscountFeedback] = useState<string | null>(null);

  // Card mock state
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');

  // Success state
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const region = SUPPORTED_REGIONS[currentRegion];
  const settings = storeService.getSettings();

  const subtotal = items.reduce((sum, item) => {
    const price = item.product.prices[region.currency] || item.product.prices.USD;
    return sum + price * item.quantity;
  }, 0);

  let discountAmount = 0;
  if (discountCodeInput.trim()) {
    const val = storeService.validateDiscountCode(discountCodeInput, subtotal, {
      regionCode: currentRegion,
      provider: userProvider,
      userEmail: customerEmail
    });
    if (val.valid) {
      discountAmount = val.discountAmount;
    }
  }

  const total = Math.max(0, subtotal - discountAmount);

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerEmail.trim() || !customerEmail.includes('@')) {
      alert('Please enter a valid email address for official code delivery.');
      return;
    }
    if (!confirmRegionAccount) {
      alert(`You must confirm your Epic Games account is registered in ${region.country}.`);
      return;
    }
    if (!agreeToTerms) {
      alert('You must accept the Terms and Conditions to proceed.');
      return;
    }
    setStep('payment');
  };

  const handleProcessPayment = () => {
    setStep('processing');

    setTimeout(async () => {
      try {
        const order = await storeService.processOrder({
          userId,
          customerEmail,
          regionCode: currentRegion,
          currency: region.currency,
          items: items.map(i => ({ productId: i.product.id, quantity: i.quantity })),
          discountCode: discountCodeInput.trim() || undefined,
          paymentMethod,
          provider: userProvider
        });

        setCompletedOrder(order);
        onOrderComplete(order);
        setStep('success');

        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err: any) {
        alert(err.message || 'Error processing transaction');
        setStep('payment');
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div
        className="bg-[#0e0a1e] border border-purple-500/40 rounded-3xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl shadow-purple-950/60 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-purple-500/20 flex items-center justify-between bg-[#140e29]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-500/15 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white font-heading">
                {step === 'success' ? 'Order Queued for Official Delivery!' : 'Secure Checkout'}
              </h2>
              <p className="text-[11px] text-slate-400">
                Region: <strong className="text-amber-300">{region.flag} {region.name}</strong> • Official Email Dispatch
              </p>
            </div>
          </div>
          {step !== 'processing' && (
            <button
              onClick={onClose}
              aria-label="Close Checkout Modal"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {step === 'details' && (
            <form onSubmit={handleProceedToPayment} className="space-y-4">
              <div className="p-3 rounded-2xl bg-[#15102b] border border-purple-500/25 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400">Cart Total ({items.length} items):</span>
                  <div className="text-lg font-black text-white font-heading">
                    {formatPrice(total, currentRegion)}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <span className="text-purple-300 font-bold block">Official Email Delivery</span>
                  <span className="text-slate-400 text-[10px]">From {settings.officialSenderEmail}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1.5">
                  Delivery Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="e.g. gamer@example.com"
                  className="w-full bg-[#15102b] border border-purple-500/25 focus:border-purple-400 text-white text-sm rounded-xl px-4 py-2.5 outline-none transition-colors"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Your verified 16-digit Epic Games code will be dispatched here by our official fulfillment desk.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Have a Promo Code? (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={discountCodeInput}
                    onChange={(e) => setDiscountCodeInput(e.target.value.toUpperCase())}
                    placeholder="e.g. FORTNITE10"
                    className="flex-1 bg-[#15102b] border border-purple-500/25 focus:border-purple-400 text-white text-sm uppercase rounded-xl px-4 py-2 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!discountCodeInput.trim()) return;
                      const res = storeService.validateDiscountCode(discountCodeInput, subtotal, {
                        regionCode: currentRegion,
                        provider: userProvider,
                        userEmail: customerEmail
                      });
                      setDiscountFeedback(res.message);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#15102b] border border-purple-500/30 hover:border-purple-400 text-xs font-bold text-purple-300"
                  >
                    Check
                  </button>
                </div>
                {discountFeedback && (
                  <p className="text-[11px] text-emerald-400 mt-1">{discountFeedback}</p>
                )}
              </div>

              {/* Strict Country Restriction Checkbox */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="confirmRegion"
                    checked={confirmRegionAccount}
                    onChange={(e) => setConfirmRegionAccount(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded text-amber-500 bg-[#15102b] border-purple-500/40 focus:ring-amber-400 cursor-pointer"
                  />
                  <label htmlFor="confirmRegion" className="text-xs text-amber-200 cursor-pointer leading-normal">
                    <strong className="text-white block font-bold mb-0.5">
                      Confirm Account Region: {region.flag} {region.country}
                    </strong>
                    I confirm that my Epic Games account is registered in <span className="underline font-semibold">{region.country}</span>.
                    I understand that digital codes cannot be activated on accounts registered in other countries.
                  </label>
                </div>
              </div>

              {/* Terms and Conditions Checkbox */}
              <div className="p-4 rounded-2xl bg-[#15102b] border border-purple-500/25 space-y-2">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="agreeTerms"
                    checked={agreeToTerms}
                    onChange={(e) => setAgreeToTerms(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded text-purple-500 bg-[#15102b] border-purple-500/40 focus:ring-purple-400 cursor-pointer"
                  />
                  <label htmlFor="agreeTerms" className="text-xs text-slate-300 cursor-pointer leading-normal">
                    <strong className="text-white block font-bold mb-0.5">
                      Terms &amp; Conditions Agreement <span className="text-red-400">*</span>
                    </strong>
                    I agree to the{' '}
                    <button
                      type="button"
                      onClick={onOpenTerms}
                      className="text-purple-400 hover:underline font-bold inline-flex items-center gap-0.5"
                    >
                      Terms &amp; Conditions <FileText className="w-3 h-3 inline" />
                    </button>
                    {' '}and explicitly acknowledge that digital codes are non-refundable once dispatched.
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={!confirmRegionAccount || !agreeToTerms || !customerEmail}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-purple-600 to-violet-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-600/30"
              >
                <span>Continue to Payment Method</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {step === 'payment' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-purple-500/20">
                <span>Deliver to: <strong className="text-white">{customerEmail}</strong></span>
                <button
                  onClick={() => setStep('details')}
                  className="text-purple-400 hover:underline text-xs"
                >
                  Edit details
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                  Select Payment Option (Sandbox Demo)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2.5 transition-all ${
                      paymentMethod === 'card'
                        ? 'bg-purple-600/20 border-purple-400 text-white'
                        : 'bg-[#15102b] border-purple-500/25 text-slate-300 hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-purple-400" />
                    <span>Credit / Debit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('paypal')}
                    className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2.5 transition-all ${
                      paymentMethod === 'paypal'
                        ? 'bg-blue-600/20 border-blue-400 text-white'
                        : 'bg-[#15102b] border-purple-500/25 text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="font-extrabold text-blue-400">P</span>
                    <span>PayPal Instant</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('crypto')}
                    className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2.5 transition-all ${
                      paymentMethod === 'crypto'
                        ? 'bg-amber-500/20 border-amber-400 text-white'
                        : 'bg-[#15102b] border-purple-500/25 text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="text-amber-400">₿</span>
                    <span>Crypto (BTC / USDT)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('apple_pay')}
                    className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2.5 transition-all ${
                      paymentMethod === 'apple_pay'
                        ? 'bg-white/20 border-white text-white'
                        : 'bg-[#15102b] border-purple-500/25 text-slate-300 hover:text-white'
                    }`}
                  >
                    <span></span>
                    <span>Apple / Google Pay</span>
                  </button>
                </div>
              </div>

              {paymentMethod === 'card' && (
                <div className="p-4 rounded-2xl bg-[#15102b] border border-purple-500/25 space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Card Number (Sandbox)</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-[#0e0a1e] border border-purple-500/25 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Expiry</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full bg-[#0e0a1e] border border-purple-500/25 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">CVC</label>
                      <input
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="w-full bg-[#0e0a1e] border border-purple-500/25 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-[#15102b] border border-purple-500/25 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Total Due:</span>
                  <span className="text-xl font-black text-white font-heading">
                    {formatPrice(total, currentRegion)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-emerald-400 font-bold block">256-Bit SSL Encrypted</span>
                  <span className="text-[10px] text-slate-400">Sandbox Test Mode</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleProcessPayment}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-purple-600 to-violet-600 hover:opacity-95 text-white font-black text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-purple-600/30"
              >
                <span>Authorize &amp; Pay {formatPrice(total, currentRegion)}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 'processing' && (
            <div className="py-12 text-center space-y-4">
              <Loader2 className="w-12 h-12 text-purple-400 animate-spin mx-auto" />
              <h3 className="text-lg font-black text-white">
                Confirming Payment &amp; Queuing Official Dispatch...
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Registering your {region.country} order for official email fulfillment.
              </p>
            </div>
          )}

          {step === 'success' && completedOrder && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-center space-y-2">
                <CheckCircle2 className="w-11 h-11 text-emerald-400 mx-auto" />
                <h3 className="text-lg font-black text-white">
                  Payment Approved! Order Queued for Delivery
                </h3>
                <p className="text-xs text-emerald-200">
                  Order ID: <span className="font-mono font-bold text-white">{completedOrder.id}</span>
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#15102b] border border-purple-500/30 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Official Email Dispatch Pending</h4>
                    <p className="text-xs text-slate-300">
                      Sending to <strong className="text-purple-300">{completedOrder.customerEmail}</strong>
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-purple-500/20 flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Fulfillment Status:</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[11px]">
                    PENDING EMAIL DISPATCH
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Our fulfillment desk dispatches verified 16-digit Epic Games codes directly from{' '}
                  <strong className="text-slate-200">{settings.officialSenderEmail}</strong>. Please check your inbox (and spam folder) shortly!
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-full bg-gradient-to-r from-purple-600 to-violet-600 text-white font-bold text-xs"
              >
                Done &amp; Return to Store
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
