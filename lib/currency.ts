import type { SmartphoneDTO, SmartphoneVariantPrice } from './types';

export const SUPPORTED_CURRENCIES = ['PKR', 'USD', 'EUR', 'GBP', 'AED'] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const DEFAULT_CURRENCY: SupportedCurrency = 'PKR';

export const CURRENCY_META: Record<
  SupportedCurrency,
  { code: SupportedCurrency; label: string; shortLabel: string; symbol: string; pkrPerUnit: number }
> = {
  PKR: {
    code: 'PKR',
    label: 'PKR · Pakistani Rupee',
    shortLabel: 'PKR',
    symbol: 'PKR',
    pkrPerUnit: 1,
  },
  USD: {
    code: 'USD',
    label: 'USD · US Dollar',
    shortLabel: 'USD',
    symbol: '$',
    pkrPerUnit: 278,
  },
  EUR: {
    code: 'EUR',
    label: 'EUR · Euro',
    shortLabel: 'EUR',
    symbol: '€',
    pkrPerUnit: 300,
  },
  GBP: {
    code: 'GBP',
    label: 'GBP · British Pound',
    shortLabel: 'GBP',
    symbol: '£',
    pkrPerUnit: 352,
  },
  AED: {
    code: 'AED',
    label: 'AED · UAE Dirham',
    shortLabel: 'AED',
    symbol: 'AED',
    pkrPerUnit: 75.7,
  },
};

const PKR_PER_SOURCE_UNIT: Record<string, number> = {
  PKR: 1,
  USD: 278,
  EUR: 300,
  GBP: 352,
  AED: 75.7,
  SGD: 207,
  KRW: 0.2,
  JPY: 1.85,
  INR: 3.3,
};

export function isSupportedCurrency(val: string): val is SupportedCurrency {
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(val);
}

export function convertCurrencyAmount(
  amount: number,
  fromCurrency: string,
  toCurrency: SupportedCurrency
): number {
  const from = (fromCurrency || 'PKR').toUpperCase();
  if (from === toCurrency) return amount;
  const fromRate = PKR_PER_SOURCE_UNIT[from] ?? 278;
  const amountInPkr = amount * fromRate;
  return amountInPkr / CURRENCY_META[toCurrency].pkrPerUnit;
}

export function formatCurrencyAmount(
  amount: number,
  currency: SupportedCurrency
): string {
  const rounded = Math.round(amount).toLocaleString('en-US');
  switch (currency) {
    case 'PKR':
      return `PKR ${rounded}`;
    case 'USD':
      return `$${rounded}`;
    case 'EUR':
      return `€${rounded}`;
    case 'GBP':
      return `£${rounded}`;
    case 'AED':
      return `AED ${rounded}`;
  }
}

export function pickPreferredPriceEntry(
  prices: SmartphoneVariantPrice[],
  targetCurrency: SupportedCurrency = DEFAULT_CURRENCY
): SmartphoneVariantPrice | undefined {
  if (!prices || prices.length === 0) return undefined;
  return (
    prices.find((p) => p.currency?.toUpperCase() === targetCurrency) ||
    prices.find((p) => p.currency?.toUpperCase() === 'PKR') ||
    prices.find((p) => p.currency?.toUpperCase() === 'USD') ||
    prices[0]
  );
}

export function convertAndFormatPrice(
  price: SmartphoneVariantPrice,
  targetCurrency: SupportedCurrency = DEFAULT_CURRENCY
): string {
  const converted = convertCurrencyAmount(price.amount, price.currency, targetCurrency);
  return formatCurrencyAmount(converted, targetCurrency);
}

export function formatStartingPriceInCurrency(
  phone: SmartphoneDTO,
  targetCurrency: SupportedCurrency = DEFAULT_CURRENCY
): string {
  const prices = (phone.variants || []).flatMap((v) => v.prices || []);
  if (prices.length === 0) return 'Price unannounced';
  const entry = pickPreferredPriceEntry(prices, targetCurrency);
  if (!entry) return 'Price unannounced';
  return convertAndFormatPrice(entry, targetCurrency);
}
