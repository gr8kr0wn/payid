import React from 'react';
import { ShieldCheck, Mail, MessageSquare } from 'lucide-react';

interface FooterProps {
  onOpenTerms: () => void;
  onNavigateContact?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenTerms, onNavigateContact }) => {
  return (
    <footer className="border-t border-purple-500/15 bg-[#090714] pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-violet-700 flex items-center justify-center font-teko text-2xl font-black text-white">
                V
              </div>
              <div>
                <span className="text-xl font-black text-white font-heading block leading-none">
                  V-Buy
                </span>
                <span className="text-[10px] text-slate-400">Play More. Spend Less.</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Official digital delivery platform for Fortnite V-Bucks cards, Fortnite Crew subscriptions, and Epic Games balance codes.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>256-Bit SSL Secured &amp; Official Email Dispatch</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Store &amp; Policies
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={onOpenTerms} className="hover:text-purple-300 transition-colors">
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button onClick={onOpenTerms} className="hover:text-purple-300 transition-colors">
                  Regional Restriction Policy
                </button>
              </li>
              <li>
                <button onClick={onOpenTerms} className="hover:text-purple-300 transition-colors">
                  Refund &amp; Final Sale Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              24/7 Player Support
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-purple-400" />
                <span>delivery@v-buy.gg</span>
              </li>
              {onNavigateContact && (
                <li>
                  <button
                    onClick={onNavigateContact}
                    className="text-purple-300 hover:text-purple-200 font-bold flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Open Support Ticket</span>
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer Box */}
        <div className="p-4 rounded-2xl bg-[#0e0a1e] border border-purple-500/15 text-[11px] text-slate-500 leading-relaxed">
          <p>
            <strong>Disclaimer:</strong> V-Buy is an independent digital merchant. Fortnite, V-Bucks, Epic Games, Unreal Engine, and their respective logos are registered trademarks of Epic Games, Inc. in the United States and other countries. All gift codes sold are purchased from authorized distributors and subject to Epic Games account terms and region lockouts.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 pt-4 border-t border-purple-500/10">
          <p>© {new Date().getFullYear()} V-Buy. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Accepted Payments: Visa • Mastercard • PayPal • BTC • Apple Pay</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
