import React, { useState, useEffect } from 'react';
import { RegionCode, Review } from '../types';
import { SUPPORTED_REGIONS } from '../data/regions';
import { storeService } from '../services/storeService';
import { Star, ChevronDown, Send, CheckCircle2 } from 'lucide-react';

export const TrustSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [reviews, setReviews] = useState<Review[]>(storeService.getApprovedReviews());

  // Review submission form
  const [authorName, setAuthorName] = useState('');
  const [countryCode, setCountryCode] = useState<RegionCode>('US');
  const [productTitle, setProductTitle] = useState('2,800 V-Bucks Card');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    const refresh = () => setReviews(storeService.getApprovedReviews());
    const unsub = storeService.subscribe(refresh);
    return () => unsub();
  }, []);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) return;
    await storeService.submitReview({
      authorName: authorName.trim(),
      countryCode,
      productTitle,
      rating,
      comment: comment.trim()
    });
    setAuthorName('');
    setComment('');
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 5000);
  };

  const faqs = [
    {
      q: 'How are digital codes delivered?',
      a: 'Once your payment is confirmed, your order enters our official fulfillment queue and is dispatched to your email from delivery@v-buy.gg as soon as our verification completes.'
    },
    {
      q: 'Why are Fortnite V-Bucks cards country restricted?',
      a: 'Epic Games enforces regional currency lockouts on all digital gift cards. For example, a US card requires an Epic Games account with United States set as the country, while an EU card requires a European Eurozone account.'
    },
    {
      q: 'Can I get a refund if I buy a code for the wrong country?',
      a: 'No. Per our Terms & Conditions, once a digital code is dispatched to your email, all sales are final and non-refundable. Always verify your Epic Games account country before checkout.'
    },
    {
      q: 'Does this code work on PlayStation, Xbox, PC, and Switch?',
      a: 'Yes! Codes are redeemed at fortnite.com/vbuckscard where you select your platform. Fortnite supports the Shared Wallet across PC, PlayStation, Xbox, and Mobile. (Nintendo Switch balances remain local to Switch per Nintendo policy).'
    }
  ];

  return (
    <section id="trust" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-purple-500/15 scroll-mt-24">
      
      {/* Trust Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Star className="w-4 h-4 fill-amber-400" />
            <span>Trusted By 50,000+ Fortnite Gamers</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white font-heading">
            Verified Customer Reviews
          </h2>
        </div>

        <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#0e0a1e] border border-purple-500/25 shadow-lg">
          <div className="text-center">
            <span className="text-3xl font-black text-white font-heading">4.9</span>
            <span className="text-xs text-slate-400 block">out of 5.0</span>
          </div>
          <div className="border-l border-purple-500/20 pl-4">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Approved &amp; moderated reviews</p>
          </div>
        </div>
      </div>

      {/* Approved Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {reviews.map((rev) => {
          const flag = SUPPORTED_REGIONS[rev.countryCode]?.flag || '🌐';
          return (
            <div
              key={rev.id}
              className="p-6 rounded-3xl bg-[#0e0a1e] border border-purple-500/20 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex text-amber-400">
                    {[...Array(rev.rating)].map((_, s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-purple-500/15 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-white block">{rev.authorName}</span>
                  <span className="text-[10px] text-slate-400">
                    {flag} {rev.countryCode} • {rev.productTitle}
                  </span>
                </div>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                  ✓ Verified
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Submit Review Form */}
      <div className="max-w-3xl mx-auto mb-16 p-6 rounded-3xl bg-[#0e0a1e] border border-purple-500/25 space-y-4">
        <h3 className="text-lg font-black text-white font-heading">Leave a Review</h3>
        {submittedNotice ? (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Thank you! Your review has been submitted and is pending moderation by our team.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmitReview} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your Gamer Tag"
                className="bg-[#15102b] border border-purple-500/25 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-purple-400"
              />
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value as RegionCode)}
                className="bg-[#15102b] border border-purple-500/25 rounded-xl px-3.5 py-2 text-xs text-white outline-none"
              >
                {Object.values(SUPPORTED_REGIONS).map((r) => (
                  <option key={r.code} value={r.code}>{r.flag} {r.name}</option>
                ))}
              </select>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="bg-[#15102b] border border-purple-500/25 rounded-xl px-3.5 py-2 text-xs text-white outline-none"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with V-Buy..."
              className="w-full bg-[#15102b] border border-purple-500/25 rounded-xl p-3 text-xs text-white outline-none focus:border-purple-400"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Review</span>
            </button>
          </form>
        )}
      </div>

      {/* FAQ Accordion */}
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-black text-white font-heading">
            Frequently Asked Questions
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Everything you need to know about codes, region locks, and email delivery.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-[#0e0a1e] border border-purple-500/20 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-white hover:text-purple-300 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180 text-purple-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-purple-500/15 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </section>
  );
};
