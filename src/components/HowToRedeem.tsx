import React from 'react';
import { RegionCode } from '../types';
import { SUPPORTED_REGIONS } from '../data/regions';
import { ExternalLink, ShieldCheck, Globe, Key, Gamepad2, CheckCircle2 } from 'lucide-react';

interface HowToRedeemProps {
  currentRegion: RegionCode;
}

export const HowToRedeem: React.FC<HowToRedeemProps> = ({ currentRegion }) => {
  const region = SUPPORTED_REGIONS[currentRegion];

  const steps = [
    {
      num: '01',
      icon: <Globe className="w-5 h-5 text-gaming-accent-soft" />,
      title: 'Verify Account Country',
      desc: `Log into epicgames.com/account and ensure your Country/Region is set to ${region.country}. V-Bucks cards are region-locked and will not redeem across different regions.`
    },
    {
      num: '02',
      icon: <Key className="w-5 h-5 text-gaming-accent-soft" />,
      title: 'Copy 16-Digit Code',
      desc: 'Retrieve your unique 16-character code (formatted as XXXX-XXXX-XXXX-XXXX) from your instant on-screen order screen or your email receipt.'
    },
    {
      num: '03',
      icon: <ExternalLink className="w-5 h-5 text-gaming-accent-soft" />,
      title: 'Visit fortnite.com/vbuckscard',
      desc: 'Navigate to the official Epic Games redemption portal at fortnite.com/vbuckscard and click "Get Started".'
    },
    {
      num: '04',
      icon: <Gamepad2 className="w-5 h-5 text-gaming-accent-soft" />,
      title: 'Select Platform & Enjoy',
      desc: 'Enter your code, choose your primary gaming console or PC, and launch Fortnite. Your V-Bucks will appear instantly in your locker!'
    }
  ];

  return (
    <section id="redeem" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-gaming-border/60 scroll-mt-24">
      <div className="max-w-2xl mb-12">
        <div className="section-eyebrow mb-3">
          <ShieldCheck className="w-3 h-3" />
          Official Redemption Guide
        </div>
        <h2 className="section-title">How to Redeem Your Code</h2>
        <p className="section-sub mt-3">
          Redemption takes less than 2 minutes. Follow these official steps to claim your V-Bucks safely.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {steps.map((st, i) => (
          <div
            key={i}
            className="card p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="font-display text-4xl font-semibold text-gaming-accent/40 leading-none">
                  {st.num}
                </span>
                <div className="w-10 h-10 rounded-lg bg-gaming-accent/10 border border-gaming-accent/25 flex items-center justify-center">
                  {st.icon}
                </div>
              </div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wide mb-2">
                {st.title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {st.desc}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-gaming-border/70 flex items-center gap-1.5 text-[11px] text-slate-500 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Step {i + 1} of 4</span>
            </div>
          </div>
        ))}
      </div>

      {/* Shared wallet banner */}
      <div className="mt-6 p-5 rounded-xl bg-gaming-card border border-gaming-border flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-gaming-accent/10 border border-gaming-accent/25 flex items-center justify-center text-gaming-accent-soft shrink-0">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div className="text-xs text-slate-400">
            <strong className="text-white block font-bold mb-0.5">Fortnite Shared Wallet supported</strong>
            V-Bucks redeemed on your Epic account work across PC, PlayStation, Xbox, and Cloud/Mobile.
          </div>
        </div>
        <a
          href="https://www.fortnite.com/vbuckscard"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary text-xs px-4 py-2.5 shrink-0"
        >
          <span>fortnite.com/vbuckscard</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
};
