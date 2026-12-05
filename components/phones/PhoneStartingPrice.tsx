'use client';

import { useCurrency } from '@/components/currency/CurrencyContext';
import { formatStartingPriceInCurrency } from '@/lib/currency';
import type { SmartphoneDTO } from '@/lib/types';

export function PhoneStartingPrice({
  phone,
  unannouncedLabel = 'Price unannounced',
}: {
  phone: SmartphoneDTO;
  unannouncedLabel?: string;
}) {
  const { currency } = useCurrency();
  const formatted = formatStartingPriceInCurrency(phone, currency);
  return <>{formatted === 'Price unannounced' ? unannouncedLabel : formatted}</>;
}
