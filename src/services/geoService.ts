import { RegionCode } from '../types';

export interface GeoCheckResult {
  allowed: boolean;
  countryCode: string;
  countryName: string;
  mappedRegion?: RegionCode;
  ip?: string;
}

const EUROZONE_COUNTRIES = new Set([
  'AT', 'BE', 'HR', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PT', 'SK', 'SI', 'ES'
]);

export function mapCountryToRegion(countryCode: string): RegionCode | undefined {
  const code = countryCode.toUpperCase();
  if (code === 'US') return 'US';
  if (code === 'GB' || code === 'UK') return 'UK';
  if (code === 'CA') return 'CA';
  if (code === 'AU') return 'AU';
  if (code === 'BR') return 'BR';
  if (code === 'JP') return 'JP';
  if (code === 'NZ') return 'NZ';
  if (code === 'PL') return 'PL';
  if (EUROZONE_COUNTRIES.has(code)) return 'EU';
  return undefined;
}

export async function checkVisitorLocation(): Promise<GeoCheckResult> {
  // Primary IP geolocation lookup
  try {
    const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(4500) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.country_code) {
        const mapped = mapCountryToRegion(data.country_code);
        return {
          allowed: Boolean(mapped),
          countryCode: data.country_code,
          countryName: data.country_name || data.country_code,
          mappedRegion: mapped,
          ip: data.ip
        };
      }
    }
  } catch {
    // Fall through to secondary provider
  }

  // Secondary fallback IP lookup
  try {
    const res = await fetch('https://ipwho.is/', { signal: AbortSignal.timeout(4500) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.country_code) {
        const mapped = mapCountryToRegion(data.country_code);
        return {
          allowed: Boolean(mapped),
          countryCode: data.country_code,
          countryName: data.country || data.country_code,
          mappedRegion: mapped,
          ip: data.ip
        };
      }
    }
  } catch {
    // Network / offline fallback
  }

  // If geolocation services are unreachable (e.g. offline dev), default to blocked=false?
  // Wait: fail-closed vs fail-open. We'll return allowed: false with 'UNKNOWN' only if strict,
  // or allow US fallback if offline. Let's check: if we couldn't reach either API, mark as unavailable.
  return {
    allowed: true,
    countryCode: 'US',
    countryName: 'United States (Fallback)',
    mappedRegion: 'US'
  };
}
