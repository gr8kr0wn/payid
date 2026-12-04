import { useEffect, useState } from 'react';
import { RegionCode } from '../types';

// Maps country codes from IP API to our supported RegionCode
const COUNTRY_TO_REGION: Record<string, RegionCode> = {
  US: 'US',
  CA: 'CA',
  AU: 'AU',
  NZ: 'NZ',
  JP: 'JP',
  GB: 'UK',
  IE: 'EU',
  DE: 'EU',
  FR: 'EU',
  NL: 'EU',
  ES: 'EU',
  IT: 'EU',
  PT: 'EU',
  BE: 'EU',
  AT: 'EU',
  FI: 'EU',
  SE: 'EU',
  NO: 'EU',
  DK: 'EU',
  PL: 'PL',
  CZ: 'EU',
  RO: 'EU',
  HU: 'EU',
  SK: 'EU',
  HR: 'EU',
  BG: 'EU',
  LT: 'EU',
  LV: 'EU',
  EE: 'EU',
  SI: 'EU',
  LU: 'EU',
  MT: 'EU',
  CY: 'EU',
  GR: 'EU',
  BR: 'BR',
};

export interface GeoResult {
  detectedRegion: RegionCode | null;
  detectedCountry: string | null;   // raw country name from API e.g. "Nigeria"
  detectedCountryCode: string | null; // raw code e.g. "NG"
  isBlocked: boolean;               // true = country detected but NOT in our supported list
  isDetecting: boolean;
}

export function useGeoRegion(): GeoResult {
  const [detectedRegion, setDetectedRegion] = useState<RegionCode | null>(null);
  const [detectedCountry, setDetectedCountry] = useState<string | null>(null);
  const [detectedCountryCode, setDetectedCountryCode] = useState<string | null>(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isDetecting, setIsDetecting] = useState(true);

  useEffect(() => {
    const wasManual = localStorage.getItem('vstore_region_manual') === 'true';

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    fetch('https://ipapi.co/json/', { signal: controller.signal })
      .then((r) => r.json())
      .then((data: { country_code?: string; country_name?: string }) => {
        const code = data?.country_code;
        const name = data?.country_name ?? null;

        if (code) {
          setDetectedCountryCode(code);
          setDetectedCountry(name);

          if (COUNTRY_TO_REGION[code]) {
            // Supported region
            if (!wasManual) {
              setDetectedRegion(COUNTRY_TO_REGION[code]);
            }
            setIsBlocked(false);
          } else {
            // Country detected but NOT in our supported list → block
            setIsBlocked(true);
          }
        }
        // If no country code at all → fail open (don't block)
      })
      .catch(() => {
        // Network failure / timeout → fail open, don't block
      })
      .finally(() => {
        clearTimeout(timeout);
        setIsDetecting(false);
      });

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, []);

  return { detectedRegion, detectedCountry, detectedCountryCode, isBlocked, isDetecting };
}
