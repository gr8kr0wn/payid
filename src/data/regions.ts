import { RegionCode, RegionInfo } from '../types';

export const SUPPORTED_REGIONS: Record<RegionCode, RegionInfo> = {
  US: {
    code: 'US',
    name: 'United States',
    country: 'United States',
    flag: '🇺🇸',
    currency: 'USD',
    symbol: '$',
    accountWarning: 'Requires an Epic Games account registered in the United States.'
  },
  EU: {
    code: 'EU',
    name: 'European Union',
    country: 'Europe (Eurozone)',
    flag: '🇪🇺',
    currency: 'EUR',
    symbol: '€',
    accountWarning: 'Requires an Epic Games account registered in a Eurozone country.'
  },
  UK: {
    code: 'UK',
    name: 'United Kingdom',
    country: 'United Kingdom',
    flag: '🇬🇧',
    currency: 'GBP',
    symbol: '£',
    accountWarning: 'Requires an Epic Games account registered in the United Kingdom.'
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    country: 'Canada',
    flag: '🇨🇦',
    currency: 'CAD',
    symbol: 'CA$',
    accountWarning: 'Requires an Epic Games account registered in Canada.'
  },
  AU: {
    code: 'AU',
    name: 'Australia',
    country: 'Australia',
    flag: '🇦🇺',
    currency: 'AUD',
    symbol: 'AU$',
    accountWarning: 'Requires an Epic Games account registered in Australia.'
  },
  BR: {
    code: 'BR',
    name: 'Brazil',
    country: 'Brazil',
    flag: '🇧🇷',
    currency: 'BRL',
    symbol: 'R$',
    accountWarning: 'Requires an Epic Games account registered in Brazil.'
  },
  JP: {
    code: 'JP',
    name: 'Japan',
    country: 'Japan',
    flag: '🇯🇵',
    currency: 'JPY',
    symbol: '¥',
    accountWarning: 'Requires an Epic Games account registered in Japan.'
  },
  NZ: {
    code: 'NZ',
    name: 'New Zealand',
    country: 'New Zealand',
    flag: '🇳🇿',
    currency: 'NZD',
    symbol: 'NZ$',
    accountWarning: 'Requires an Epic Games account registered in New Zealand.'
  },
  PL: {
    code: 'PL',
    name: 'Poland',
    country: 'Poland',
    flag: '🇵🇱',
    currency: 'PLN',
    symbol: 'zł',
    accountWarning: 'Requires an Epic Games account registered in Poland.'
  }
};

export const DEFAULT_REGION: RegionCode = 'US';

export function formatPrice(amount: number, regionCode: RegionCode): string {
  const region = SUPPORTED_REGIONS[regionCode] || SUPPORTED_REGIONS[DEFAULT_REGION];
  const decimals = region.currency === 'JPY' ? 0 : 2;
  return `${region.symbol}${amount.toFixed(decimals)}`;
}
