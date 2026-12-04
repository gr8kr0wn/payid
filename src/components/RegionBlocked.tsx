import React from 'react';
import { ShieldX, MapPin, Globe } from 'lucide-react';

interface RegionBlockedProps {
  detectedCountry: string | null;
  detectedCountryCode: string | null;
}

const SUPPORTED_LIST = [
  { flag: '🇺🇸', name: 'United States' },
  { flag: '🇬🇧', name: 'United Kingdom' },
  { flag: '🇪🇺', name: 'European Union' },
  { flag: '🇨🇦', name: 'Canada' },
  { flag: '🇦🇺', name: 'Australia' },
  { flag: '🇧🇷', name: 'Brazil' },
];

export const RegionBlocked: React.FC<RegionBlockedProps> = ({
  detectedCountry,
  detectedCountryCode,
}) => {
  return (
    <div className="min-h-screen bg-[#060810] text-slate-100 flex flex-col items-center justify-center px-6 py-16 relative overflow-hidden">

      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Icon */}
      <div className="w-20 h-20 rounded-3xl bg-red-500/10 border border-red-500/25 flex items-center justify-center mb-8">
        <ShieldX className="w-10 h-10 text-red-400" />
      </div>

      {/* Headline */}
      <h1 className="text-3xl sm:text-5xl font-black text-white text-center leading-tight max-w-lg">
        Region Not
        <br />
        <span className="text-red-400">Available</span>
      </h1>

      {/* Detected location */}
      <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm">
        <MapPin className="w-4 h-4 text-red-400 shrink-0" />
        <span className="text-slate-300">
          Your location:{' '}
          <strong className="text-white">
            {detectedCountry || detectedCountryCode || 'Unknown'}
          </strong>
        </span>
      </div>

      {/* Explanation */}
      <p className="mt-6 text-sm sm:text-base text-slate-400 text-center max-w-md leading-relaxed">
        V-Store is currently only available in select regions due to Epic Games'
        regional code restrictions. We cannot sell V-Bucks codes that would work
        in your region at this time.
      </p>

      {/* Supported regions */}
      <div className="mt-10 w-full max-w-sm">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 justify-center">
          <Globe className="w-3.5 h-3.5" />
          <span>Currently Supported Regions</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {SUPPORTED_LIST.map((r) => (
            <div
              key={r.name}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-sm"
            >
              <span className="text-lg">{r.flag}</span>
              <span className="text-slate-300 font-medium text-xs">{r.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer note */}
      <p className="mt-12 text-[11px] text-slate-700 text-center max-w-xs">
        If you believe this is an error or you're using a VPN, try disabling it
        and refreshing. For support, contact us on Telegram.
      </p>
    </div>
  );
};
