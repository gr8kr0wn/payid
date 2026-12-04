import React from 'react';
import { RegionCode } from '../../types';
import { HowToRedeem } from '../HowToRedeem';
import { ShieldCheck, Zap, Globe, Award, FileText, ArrowRight } from 'lucide-react';

interface AboutPageProps {
  currentRegion: RegionCode;
  onOpenTerms: () => void;
  onGoToShop: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  currentRegion,
  onOpenTerms,
  onGoToShop
}) => {
  const pillars = [
    {
      icon: Zap,
      title: 'Automated 60-Second Vault',
      desc: 'Our digital vault verifies and dispenses your 16-character Epic Games code the instant your payment clears—zero manual waiting.'
    },
    {
      icon: Globe,
      title: 'Strict Regional Verification',
      desc: 'Every code is tagged and locked to its exact country (US, EU, UK, CA, AU, BR) so you always know it matches your Epic Games account.'
    },
    {
      icon: ShieldCheck,
      title: '100% Authorized Sourcing',
      desc: 'All V-Bucks cards and Crew passes are sourced strictly from authorized digital distributors with a full redemption guarantee.'
    },
    {
      icon: Award,
      title: '50,000+ Happy Players',
      desc: 'Trusted globally with a 4.9/5 customer rating across PC, PlayStation, Xbox, Nintendo Switch, and Mobile.'
    }
  ];

  return (
    <div className="bg-[#070510] min-h-[75vh] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Hero Intro */}
        <div className="rounded-3xl bg-gradient-to-br from-[#170f30] via-[#110c24] to-[#0a0814] border border-purple-500/30 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold uppercase tracking-wider">
              About V-Buy
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-white font-heading italic leading-tight">
              Built for Gamers Who Want{' '}
              <span className="text-purple-400">Speed &amp; Trust</span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
              V-Buy was created to eliminate slow gift card shipping, sketchy key resellers, and confusing regional errors. Whether you&apos;re grabbing the latest Battle Pass, gifting a friend, or stocking up for an Item Shop drop, we deliver genuine codes straight to your screen in seconds.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onGoToShop}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-violet-600 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg shadow-purple-600/30"
              >
                <span>Browse V-Bucks Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenTerms}
                className="px-5 py-3 rounded-full bg-[#141028] border border-purple-500/30 hover:border-purple-400 text-slate-200 font-bold text-xs sm:text-sm inline-flex items-center gap-2"
              >
                <FileText className="w-4 h-4 text-purple-400" />
                <span>Read Terms &amp; Region Policy</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-purple-500/30 shadow-2xl">
              <img
                src="/assets/images/raven_hero_banner.jpg"
                alt="Fortnite Raven and Llama"
                className="w-full h-64 object-cover"
              />
            </div>
          </div>
        </div>

        {/* 4 Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((p, i) => {
            const Icon = p.icon;
            return (
              <div
                key={i}
                className="p-6 rounded-3xl bg-[#0e0a1e] border border-purple-500/20 hover:border-purple-500/50 transition-all space-y-3"
              >
                <div className="w-11 h-11 rounded-2xl bg-purple-600/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-white">{p.title}</h2>
                <p className="text-xs text-slate-400 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>

      </div>

      {/* 4-Step Redemption Guide */}
      <HowToRedeem currentRegion={currentRegion} />
    </div>
  );
};
