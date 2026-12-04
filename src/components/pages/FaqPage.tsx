import React from 'react';
import { TrustSection } from '../TrustSection';
import { HelpCircle, ArrowRight } from 'lucide-react';

interface FaqPageProps {
  onGoToContact: () => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({ onGoToContact }) => {
  return (
    <div className="bg-[#070510] min-h-[75vh] pt-8 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#160e2e] to-[#0d0a1a] border border-purple-500/30 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Help Center &amp; Verified Reviews</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white font-heading italic">
              Frequently Asked Questions
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Answers about instant delivery, country restrictions, Shared Wallet, and customer reviews.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToContact}
            className="px-5 py-2.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold inline-flex items-center gap-2 shrink-0"
          >
            <span>Still need help? Contact Us</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <TrustSection />
    </div>
  );
};
