import React from 'react';
import { Zap, ShieldCheck, Headphones, Tag } from 'lucide-react';

export const TrustBar: React.FC = () => {
  const features = [
    {
      icon: Zap,
      title: 'Instant Delivery',
      subtitle: 'Get your codes instantly',
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/20'
    },
    {
      icon: ShieldCheck,
      title: 'Secure & Reliable',
      subtitle: 'Your safety is our priority',
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20'
    },
    {
      icon: Headphones,
      title: '24/7 Support',
      subtitle: "We're always here to help",
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10 border-cyan-500/20'
    },
    {
      icon: Tag,
      title: 'Best Prices',
      subtitle: 'More value for your money',
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10 border-indigo-500/20'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {features.map((feat, i) => {
        const Icon = feat.icon;
        return (
          <div
            key={i}
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#0e1326] border border-[#1a223f] hover:border-[#2a3663] transition-colors"
          >
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${feat.bg} ${feat.color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-white">{feat.title}</h2>
              <p className="text-[11px] text-slate-400">{feat.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
