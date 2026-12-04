import React from 'react';
import { X, Play, ShieldCheck, Zap, Key, CheckCircle2 } from 'lucide-react';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartShopping: () => void;
}

export const DemoModal: React.FC<DemoModalProps> = ({ isOpen, onClose, onStartShopping }) => {
  if (!isOpen) return null;

  const steps = [
    {
      icon: <ShieldCheck className="w-5 h-5 text-purple-400" />,
      title: '1. Select Your Country & Package',
      desc: 'Pick your Epic Games account country (US, EU, UK, CA, AU, BR) and choose any V-Bucks or Crew card.'
    },
    {
      icon: <Zap className="w-5 h-5 text-cyan-400" />,
      title: '2. Instant Checkout & Promo Code',
      desc: 'Apply promo codes like FORTNITE10, confirm your account region, and complete payment in seconds.'
    },
    {
      icon: <Key className="w-5 h-5 text-amber-400" />,
      title: '3. Immediate 16-Digit Code Reveal',
      desc: 'Your official XXXX-XXXX-XXXX-XXXX code appears right on-screen and in your email with 1-click copy.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className="bg-[#0e0a1e] border border-purple-500/40 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl shadow-purple-950/60"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-purple-500/20 flex items-center justify-between bg-[#130e29]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <Play className="w-4 h-4 fill-purple-400" />
            </div>
            <div>
              <h2 className="text-base font-black text-white font-heading">How V-Buy Instant Delivery Works</h2>
              <p className="text-[11px] text-slate-400">From checkout to Fortnite locker in under 60 seconds</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Demo Modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {steps.map((s, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-[#15102b] border border-purple-500/20 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-black/40 border border-purple-500/20 flex items-center justify-center shrink-0">
                {s.icon}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{s.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onStartShopping();
              }}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-violet-600 text-white text-xs font-black flex items-center gap-2 shadow-lg shadow-purple-600/30"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Try It Now in Shop</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
