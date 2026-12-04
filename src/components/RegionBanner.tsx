import React from 'react';
import { RegionCode } from '../types';
import { SUPPORTED_REGIONS } from '../data/regions';
import { MapPin } from 'lucide-react';

interface RegionBannerProps {
  currentRegion: RegionCode;
}

export const RegionBanner: React.FC<RegionBannerProps> = ({ currentRegion }) => {
  const region = SUPPORTED_REGIONS[currentRegion];

  return (
    <div className="vbuy-region-banner bg-cyan-500/[0.06] border-b border-cyan-500/15 text-xs py-2 px-4">
      <div className="max-w-7xl mx-auto flex items-center gap-2 text-cyan-200/80">
        <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span>
          Your store is set to{' '}
          <strong className="vbuy-region-strong text-cyan-300 font-bold">{region.flag} {region.name} ({region.currency})</strong>
          {' '}— prices and codes are region-locked to {region.country}.
        </span>
      </div>
    </div>
  );
};
