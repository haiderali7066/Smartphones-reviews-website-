import type { SmartphoneDTO } from './types';

export interface SpecRowDefinition {
  group: string;
  label: string;
  getValue: (phone: SmartphoneDTO) => string | null;
}

function cleanVal(val: string | number | undefined | null): string | null {
  if (val === undefined || val === null) return null;
  const s = String(val).trim();
  return s.length > 0 ? s : null;
}

export function formatStartingPrice(phone: SmartphoneDTO): string {
  const prices = phone.variants.flatMap((v) => v.prices || []);
  if (prices.length === 0) return 'Price unannounced';
  const usd = prices.find((p) => p.currency === 'USD') || prices[0];
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: usd.currency,
      maximumFractionDigits: 0,
    }).format(usd.amount);
  } catch {
    return `${usd.currency} ${usd.amount}`;
  }
}

export const SPEC_ROW_DEFINITIONS: SpecRowDefinition[] = [
  {
    group: 'Launch',
    label: 'Announced',
    getValue: (p) => cleanVal(p.specs?.launch?.announced),
  },
  {
    group: 'Launch',
    label: 'Released',
    getValue: (p) => cleanVal(p.specs?.launch?.released || p.releasedAt),
  },
  {
    group: 'Launch',
    label: 'Status',
    getValue: (p) => {
      const map: Record<string, string> = {
        available: 'Available',
        upcoming: 'Upcoming',
        rumored: 'Rumored',
        discontinued: 'Discontinued',
      };
      return map[p.availabilityStatus] || null;
    },
  },
  {
    group: 'Network',
    label: 'Technology',
    getValue: (p) => cleanVal(p.specs?.network?.technology),
  },
  {
    group: 'Network',
    label: '5G Bands',
    getValue: (p) => cleanVal(p.specs?.network?.bands5g),
  },
  {
    group: 'Network',
    label: 'Speed',
    getValue: (p) => cleanVal(p.specs?.network?.speed),
  },
  {
    group: 'Body',
    label: 'Dimensions',
    getValue: (p) => cleanVal(p.specs?.body?.dimensions),
  },
  {
    group: 'Body',
    label: 'Weight',
    getValue: (p) => cleanVal(p.specs?.body?.weight),
  },
  {
    group: 'Body',
    label: 'Build',
    getValue: (p) => cleanVal(p.specs?.body?.build),
  },
  {
    group: 'Body',
    label: 'SIM',
    getValue: (p) => cleanVal(p.specs?.body?.sim),
  },
  {
    group: 'Body',
    label: 'Ingress Protection',
    getValue: (p) => cleanVal(p.specs?.body?.protection),
  },
  {
    group: 'Display',
    label: 'Panel Type',
    getValue: (p) => cleanVal(p.specs?.display?.type),
  },
  {
    group: 'Display',
    label: 'Size',
    getValue: (p) => cleanVal(p.specs?.display?.size),
  },
  {
    group: 'Display',
    label: 'Resolution',
    getValue: (p) => cleanVal(p.specs?.display?.resolution),
  },
  {
    group: 'Display',
    label: 'Refresh Rate',
    getValue: (p) => cleanVal(p.specs?.display?.refreshRate),
  },
  {
    group: 'Display',
    label: 'Peak Brightness',
    getValue: (p) => cleanVal(p.specs?.display?.brightness),
  },
  {
    group: 'Display',
    label: 'Glass Protection',
    getValue: (p) => cleanVal(p.specs?.display?.protection),
  },
  {
    group: 'Platform',
    label: 'Operating System',
    getValue: (p) => cleanVal(p.specs?.platform?.os),
  },
  {
    group: 'Platform',
    label: 'Chipset',
    getValue: (p) => cleanVal(p.specs?.platform?.chipset),
  },
  {
    group: 'Platform',
    label: 'CPU',
    getValue: (p) => cleanVal(p.specs?.platform?.cpu),
  },
  {
    group: 'Platform',
    label: 'GPU',
    getValue: (p) => cleanVal(p.specs?.platform?.gpu),
  },
  {
    group: 'Memory & Variants',
    label: 'RAM Options',
    getValue: (p) => (p.ramOptions.length > 0 ? p.ramOptions.join(' / ') : null),
  },
  {
    group: 'Memory & Variants',
    label: 'Storage Options',
    getValue: (p) => (p.storageOptions.length > 0 ? p.storageOptions.join(' / ') : null),
  },
  {
    group: 'Memory & Variants',
    label: 'Storage Type',
    getValue: (p) => cleanVal(p.specs?.memory?.storageType),
  },
  {
    group: 'Memory & Variants',
    label: 'Card Slot',
    getValue: (p) => cleanVal(p.specs?.memory?.cardSlot),
  },
  {
    group: 'Main Camera',
    label: 'Sensors & Optics',
    getValue: (p) => cleanVal(p.specs?.mainCamera?.modules),
  },
  {
    group: 'Main Camera',
    label: 'Features',
    getValue: (p) => cleanVal(p.specs?.mainCamera?.features),
  },
  {
    group: 'Main Camera',
    label: 'Video',
    getValue: (p) => cleanVal(p.specs?.mainCamera?.video),
  },
  {
    group: 'Selfie Camera',
    label: 'Sensor',
    getValue: (p) => cleanVal(p.specs?.selfieCamera?.modules),
  },
  {
    group: 'Selfie Camera',
    label: 'Video',
    getValue: (p) => cleanVal(p.specs?.selfieCamera?.video),
  },
  {
    group: 'Audio & Comms',
    label: 'Loudspeaker',
    getValue: (p) => cleanVal(p.specs?.sound?.loudspeaker),
  },
  {
    group: 'Audio & Comms',
    label: '3.5mm Jack',
    getValue: (p) => cleanVal(p.specs?.sound?.jack35mm),
  },
  {
    group: 'Audio & Comms',
    label: 'WLAN',
    getValue: (p) => cleanVal(p.specs?.comms?.wlan),
  },
  {
    group: 'Audio & Comms',
    label: 'Bluetooth',
    getValue: (p) => cleanVal(p.specs?.comms?.bluetooth),
  },
  {
    group: 'Audio & Comms',
    label: 'NFC',
    getValue: (p) => cleanVal(p.specs?.comms?.nfc),
  },
  {
    group: 'Audio & Comms',
    label: 'USB',
    getValue: (p) => cleanVal(p.specs?.comms?.usb),
  },
  {
    group: 'Features',
    label: 'Sensors',
    getValue: (p) => cleanVal(p.specs?.features?.sensors),
  },
  {
    group: 'Features',
    label: 'Additional Features',
    getValue: (p) => cleanVal(p.specs?.features?.extra),
  },
  {
    group: 'Battery & Pricing',
    label: 'Battery Type',
    getValue: (p) => cleanVal(p.specs?.battery?.type),
  },
  {
    group: 'Battery & Pricing',
    label: 'Capacity',
    getValue: (p) =>
      p.specs?.battery?.capacityMah ? `${p.specs.battery.capacityMah} mAh` : null,
  },
  {
    group: 'Battery & Pricing',
    label: 'Charging',
    getValue: (p) => cleanVal(p.specs?.battery?.charging),
  },
  {
    group: 'Battery & Pricing',
    label: 'Starting Price',
    getValue: (p) => {
      const s = formatStartingPrice(p);
      return s === 'Price unannounced' ? null : s;
    },
  },
  {
    group: 'Misc',
    label: 'Model Numbers',
    getValue: (p) => cleanVal(p.specs?.misc?.models),
  },
  {
    group: 'Misc',
    label: 'SAR',
    getValue: (p) => cleanVal(p.specs?.misc?.sar),
  },
];
