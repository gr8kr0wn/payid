import React from 'react';
import { ShieldAlert, Globe, Lock } from 'lucide-react';
import { SUPPORTED_REGIONS } from '../data/regions';

interface GeoBlockedScreenProps {
  countryName: string;
  countryCode: string;
  ip?: string;
}

export const GeoBlockedScreen: React.FC<GeoBlockedScreenProps> = ({
  countryName,
  countryCode,
  ip
}) => {
  return (
    <div className="min-h-screen bg-[#070510] text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-lg w-full rounded-3xl bg-[#0e0a1e] border border-rose-500/40 p-8 text-center shadow-2xl shadow-rose-950/40 space-y-6">
        
        <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-400 mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-bold uppercase tracking-wider">
            <Lock className="w-3 h-3" />
            <span>Region Restricted</span>
          </span>

          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading italic">
            Access Not Available in Your Country
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Your connection was detected from{' '}
            <strong className="text-white">{countryName} ({countryCode})</strong>
            {ip ? <span className="text-slate-500 font-mono text-xs"> [{ip}]</span> : null}.
            Due to Epic Games regional licensing restrictions, V-Buy is not available in your location.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#15102b] border border-purple-500/20 text-left space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
            <Globe className="w-4 h-4" />
            <span>Supported Countries &amp; Regions:</span>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {Object.values(SUPPORTED_REGIONS).map((r) => (
              <span
                key={r.code}
                className="px-2.5 py-1 rounded-lg bg-[#0d0a1a] border border-purple-500/20 text-[11px] font-semibold text-slate-200"
              >
                {r.flag} {r.name}
              </span>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-slate-500">
          If you believe this is an error, please disable any VPN or proxy and refresh the page.
        </p>

      </div>
    </div>
  );
};
