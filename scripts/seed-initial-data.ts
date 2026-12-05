import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import mongoose, { type Types } from 'mongoose';
import { requireDB } from '@/lib/mongodb';
import type { SmartphoneSpecs, SmartphoneVariant } from '@/lib/types';
import { Brand, type IBrand } from '@/models/Brand';
import { Category, type ICategory } from '@/models/Category';
import { MediaAsset, type IMediaAsset } from '@/models/MediaAsset';
import { NewsArticle, type INewsArticle } from '@/models/NewsArticle';
import { Smartphone, type ISmartphone } from '@/models/Smartphone';
import { Tag, type ITag } from '@/models/Tag';

// Load .env.local then .env without overriding already-set environment variables
for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.resolve(process.cwd(), envFile);
  if (fs.existsSync(fullPath)) {
    dotenv.config({ path: fullPath, override: false });
  }
}

interface Counter {
  created: number;
  updated: number;
  skipped: number;
}

interface SeedSummary {
  brands: Counter;
  categories: Counter;
  tags: Counter;
  smartphones: Counter;
  articles: Counter;
}

interface BrandSeed {
  name: string;
  slug: string;
  country: string;
  description: string;
  logoUrl: string;
  featured: boolean;
}

interface CategorySeed {
  name: string;
  slug: string;
  description: string;
  scope: 'review' | 'news' | 'both';
}

interface TagSeed {
  name: string;
  slug: string;
  description: string;
}

interface PhoneSeed {
  name: string;
  slug: string;
  brandSlug: string;
  releaseYear: number;
  releasedAt: string;
  announcementSummary: string;
  availabilityStatus: 'available' | 'upcoming' | 'rumored' | 'discontinued';
  thumbnailUrl: string;
  ramOptions: string[];
  storageOptions: string[];
  colorOptions: Array<{ name: string; hex?: string }>;
  variants: SmartphoneVariant[];
  specs: SmartphoneSpecs;
  highlights: {
    display: string;
    chipset: string;
    camera: string;
    battery: string;
  };
  featured: boolean;
  status: 'published' | 'draft';
}

interface ArticleSeed {
  title: string;
  slug: string;
  categorySlug: string;
  tagSlugs: string[];
  linkedPhoneSlugs: string[];
  authorName: string;
  readTimeMinutes: number;
  coverImageUrl: string;
  excerpt: string;
  body: string;
  featured: boolean;
  status: 'published' | 'draft';
  publishedAt: Date;
}

const BRAND_SEEDS: BrandSeed[] = [
  {
    name: 'Samsung',
    slug: 'samsung',
    country: 'South Korea',
    description:
      'Global smartphone and display leader engineering the Galaxy S flagship series, Dynamic LTPO AMOLED panels, and S Pen Ultra hardware.',
    logoUrl: 'https://cdn.simpleicons.org/samsung/1428A0',
    featured: true,
  },
  {
    name: 'Apple',
    slug: 'apple',
    country: 'United States',
    description:
      'Designer of the iPhone lineup, custom A-series Apple Silicon, ProMotion Super Retina XDR displays, and iOS ecosystem.',
    logoUrl: 'https://cdn.simpleicons.org/apple/111827',
    featured: true,
  },
  {
    name: 'Xiaomi',
    slug: 'xiaomi',
    country: 'China',
    description:
      'Consumer hardware manufacturer pairing Leica co-engineered camera optics, HyperOS, and high-density silicon-carbon charging.',
    logoUrl: 'https://cdn.simpleicons.org/xiaomi/FF6900',
    featured: true,
  },
  {
    name: 'Google',
    slug: 'google',
    country: 'United States',
    description:
      'Creator of the Pixel smartphone line, Tensor silicon, and Android, emphasizing computational photography and seven-year software support.',
    logoUrl: 'https://cdn.simpleicons.org/google/4285F4',
    featured: true,
  },
  {
    name: 'OPPO',
    slug: 'oppo',
    country: 'China',
    description:
      'Smartphone innovator behind the Find X flagship imaging series and ultra-thin Find N foldables with Hasselblad color tuning.',
    logoUrl: 'https://cdn.simpleicons.org/oppo/046A38',
    featured: true,
  },
];

const CATEGORY_SEEDS: CategorySeed[] = [
  {
    name: 'Launches & Flagships',
    slug: 'launches-flagships',
    description: 'Official smartphone unveilings, global availability rollouts, and flagship lineup breakdowns.',
    scope: 'news',
  },
  {
    name: 'Camera & Optics',
    slug: 'camera-optics',
    description: 'Periscope telephoto sensors, variable apertures, and computational imaging architecture.',
    scope: 'both',
  },
  {
    name: 'Silicon & Hardware',
    slug: 'silicon-hardware',
    description: '2nm and 3nm mobile processors, thermal engineering, displays, and silicon-carbon batteries.',
    scope: 'news',
  },
  {
    name: 'Buying Guides',
    slug: 'buying-guides',
    description: 'Practical comparisons and tier recommendations across flagship and upper-midrange devices.',
    scope: 'both',
  },
];

const TAG_SEEDS: TagSeed[] = [
  {
    name: 'Flagship 2026',
    slug: 'flagship-2026',
    description: '2026 flagship smartphones and major hardware releases.',
  },
  {
    name: '2nm & 3nm Silicon',
    slug: '2nm-3nm-silicon',
    description: 'Next-generation mobile SoCs including A20 Pro, Tensor G6, Snapdragon 8 Elite Gen 5, and Exynos 2600.',
  },
  {
    name: 'Camera Optics',
    slug: 'camera-optics',
    description: 'Periscope lenses, variable aperture mechanisms, and sensor architecture.',
  },
  {
    name: 'Silicon-Carbon Battery',
    slug: 'silicon-carbon-battery',
    description: 'High-density silicon-carbon smartphone batteries and fast charging.',
  },
  {
    name: 'Foldables',
    slug: 'foldables',
    description: 'Book-style and ultra-thin foldable smartphones.',
  },
  {
    name: 'Buying Guide',
    slug: 'buying-guide',
    description: 'Tier comparisons, storage advice, and regional pricing guidance.',
  },
];

const PRICE_STAMP = '2026-12-01T00:00:00.000Z';

const PHONE_SEEDS: PhoneSeed[] = [
  {
    name: 'Samsung Galaxy S26 Ultra',
    slug: 'samsung-galaxy-s26-ultra',
    brandSlug: 'samsung',
    releaseYear: 2026,
    releasedAt: '2026-03-11',
    announcementSummary:
      'Samsung’s 2026 flagship featuring a 6.9-inch Privacy Display Dynamic LTPO AMOLED 2X panel, Snapdragon 8 Elite Gen 5 for Galaxy, built-in S Pen, and a 200MP quad rear camera system. Official Pakistan PTA-approved variant pricing varies by retailer and has not been listed at a single uniform MSRP.',
    availabilityStatus: 'available',
    thumbnailUrl: 'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s26-ultra.jpg',
    ramOptions: ['12 GB', '16 GB'],
    storageOptions: ['256 GB', '512 GB', '1 TB'],
    colorOptions: [
      { name: 'Titanium Black', hex: '#1F2024' },
      { name: 'Cobalt Violet', hex: '#4B4578' },
      { name: 'Sky Blue', hex: '#A5C7E7' },
      { name: 'White', hex: '#F4F4F2' },
    ],
    variants: [
      {
        sku: 'SM-S26U-12-256',
        ram: '12 GB',
        storage: '256 GB',
        color: 'Titanium Black',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 361400, lastUpdated: PRICE_STAMP }],
      },
      {
        sku: 'SM-S26U-12-512',
        ram: '12 GB',
        storage: '512 GB',
        color: 'Cobalt Violet',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 417000, lastUpdated: PRICE_STAMP }],
      },
      {
        sku: 'SM-S26U-16-1TB',
        ram: '16 GB',
        storage: '1 TB',
        color: 'Sky Blue',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 500400, lastUpdated: PRICE_STAMP }],
      },
    ],
    specs: {
      network: {
        technology: 'GSM / CDMA / HSPA / EVDO / LTE / 5G',
        bands5g: '5G SA/NSA/Sub6/mmWave (region-dependent)',
      },
      launch: { announced: '2026-02-25', released: '2026-03-11' },
      body: {
        dimensions: '163.6 x 78.1 x 7.9 mm',
        weight: '214 g',
        build: 'Corning Gorilla Armor 2 front, textured glass back, Titanium frame, built-in S Pen',
        sim: 'Nano-SIM + eSIM (varies by market)',
        protection: 'IP68 dust/water resistant (up to 1.5m for 30 min)',
      },
      display: {
        type: 'Dynamic LTPO AMOLED 2X, 120Hz, Privacy Display mode',
        size: '6.9 inches',
        resolution: '1440 x 3120 pixels (~500 ppi)',
        refreshRate: '120 Hz',
        brightness: '2,600 nits peak',
        protection: 'Corning Gorilla Armor 2 with DX anti-reflective coating',
      },
      platform: {
        os: 'Android 16, One UI 8.5 (7 years OS upgrades)',
        chipset: 'Qualcomm Snapdragon 8 Elite Gen 5 for Galaxy (3 nm)',
        cpu: 'Octa-core',
        gpu: 'Adreno 840',
      },
      memory: {
        cardSlot: 'No',
        internalSummary: '256GB 12GB RAM, 512GB 12GB RAM, 1TB 16GB RAM',
        storageType: 'UFS 4.0',
      },
      mainCamera: {
        modules:
          '200 MP, f/1.4 (wide, OIS, multi-directional PDAF) + 50 MP (5x periscope telephoto, OIS) + 10 MP (3x telephoto, OIS) + 50 MP (120° ultrawide, Dual Pixel PDAF)',
        features: 'Galaxy AI stabilization, Log video support',
        video: '8K@30fps, 4K@120fps',
      },
      selfieCamera: {
        modules: '12 MP, f/2.2 (wide)',
        video: '4K@60fps',
      },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'No' },
      comms: {
        wlan: 'Wi-Fi 7',
        bluetooth: '6.0',
        positioning: 'GPS, GLONASS, GALILEO',
        nfc: 'Yes',
        usb: 'USB Type-C 3.2',
      },
      features: {
        sensors: 'Ultrasonic under-display fingerprint, accelerometer, gyro, proximity, compass, barometer',
        extra: 'Built-in S Pen stylus',
      },
      battery: {
        type: 'Li-Ion 5000 mAh',
        capacityMah: 5000,
        charging: '60W wired (USB-PD 3.0), 25W Qi2.2 wireless, 4.5W reverse wireless',
      },
    },
    highlights: {
      display: '6.9" QHD+ LTPO AMOLED · 120Hz',
      chipset: 'Snapdragon 8 Elite Gen 5 (3nm)',
      camera: '200MP Wide + 50MP 5x Periscope',
      battery: '5000 mAh · 60W Wired / 25W Qi2.2',
    },
    featured: true,
    status: 'published',
  },
  {
    name: 'Samsung Galaxy S26',
    slug: 'samsung-galaxy-s26',
    brandSlug: 'samsung',
    releaseYear: 2026,
    releasedAt: '2026-03-11',
    announcementSummary:
      'Compact 2026 flagship combining a 6.3-inch Dynamic LTPO AMOLED 2X screen, 12GB LPDDR5X RAM baseline, and Exynos 2600 (2nm) or Snapdragon 8 Elite Gen 5 depending on region. Official Pakistan pricing depends on local dealer and PTA tax tier.',
    availabilityStatus: 'available',
    thumbnailUrl: 'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s26.jpg',
    ramOptions: ['12 GB'],
    storageOptions: ['256 GB', '512 GB'],
    colorOptions: [
      { name: 'Titanium Black', hex: '#222428' },
      { name: 'White', hex: '#F3F4F6' },
      { name: 'Cobalt Violet', hex: '#4B4578' },
      { name: 'Sky Blue', hex: '#A5C7E7' },
    ],
    variants: [
      {
        sku: 'SM-S26-12-256',
        ram: '12 GB',
        storage: '256 GB',
        color: 'White',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 250200, lastUpdated: PRICE_STAMP }],
      },
      {
        sku: 'SM-S26-12-512',
        ram: '12 GB',
        storage: '512 GB',
        color: 'Titanium Black',
        availability: 'in_stock',
        prices: [],
      },
    ],
    specs: {
      network: { technology: 'GSM / HSPA / LTE / 5G', bands5g: '5G SA/NSA' },
      launch: { announced: '2026-02-25', released: '2026-03-11' },
      body: {
        dimensions: '149.6 x 71.7 x 7.2 mm',
        weight: '167 g',
        build: 'Gorilla Glass Victus 2 front/back, Armor Aluminum 2 frame',
        sim: 'Nano-SIM + eSIM',
        protection: 'IP68 dust/water resistant',
      },
      display: {
        type: 'Dynamic LTPO AMOLED 2X, 120Hz, HDR10+',
        size: '6.3 inches',
        resolution: 'FHD+',
        refreshRate: '120 Hz',
        brightness: '2,600 nits peak',
        protection: 'Corning Gorilla Glass Victus 2',
      },
      platform: {
        os: 'Android 16, One UI (Galaxy AI)',
        chipset: 'Exynos 2600 (2 nm, Global) / Snapdragon 8 Elite Gen 5 (3 nm, US/CN/JP)',
        cpu: '10-core (Exynos 2600) / Octa-core (Snapdragon)',
        gpu: 'Xclipse 960 / Adreno 840',
      },
      memory: {
        cardSlot: 'No',
        internalSummary: '256GB 12GB RAM, 512GB 12GB RAM',
        storageType: 'UFS 4.x (LPDDR5X RAM)',
      },
      mainCamera: {
        modules: '50 MP, f/1.8 (wide, OIS) + 10 MP (3x telephoto, OIS) + 12 MP (120° ultrawide)',
      },
      selfieCamera: { modules: '12 MP' },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'No' },
      comms: { wlan: 'Wi-Fi 7', nfc: 'Yes', usb: 'USB Type-C 3.2' },
      battery: {
        type: 'Li-Ion 4300 mAh',
        capacityMah: 4300,
        charging: 'Fast wired and wireless charging',
      },
    },
    highlights: {
      display: '6.3" FHD+ LTPO AMOLED · 120Hz',
      chipset: 'Exynos 2600 (2nm) / SD 8 Elite Gen 5',
      camera: '50MP Wide + 10MP 3x Telephoto',
      battery: '4300 mAh · 167 g Compact Body',
    },
    featured: false,
    status: 'published',
  },
  {
    name: 'Apple iPhone 18 Pro Max',
    slug: 'apple-iphone-18-pro-max',
    brandSlug: 'apple',
    releaseYear: 2026,
    releasedAt: '2026-09-18',
    announcementSummary:
      'Apple’s autumn 2026 flagship introducing the 2nm Apple A20 Pro chip, a variable-aperture 48MP Fusion main camera, and a refined Dynamic Island inside a Ceramic Shield 2 aluminum enclosure. Official Pakistan distributor pricing is not confirmed.',
    availabilityStatus: 'available',
    thumbnailUrl: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-17-pro-max.jpg',
    ramOptions: ['12 GB'],
    storageOptions: ['256 GB', '512 GB', '1 TB'],
    colorOptions: [
      { name: 'Black', hex: '#18181B' },
      { name: 'Silver', hex: '#E4E4E7' },
      { name: 'Glacier', hex: '#BFD7EA' },
      { name: 'Burgundy', hex: '#5C222D' },
    ],
    variants: [
      {
        sku: 'APL-18PM-12-256',
        ram: '12 GB',
        storage: '256 GB',
        color: 'Burgundy',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 361000, lastUpdated: PRICE_STAMP }],
      },
      {
        sku: 'APL-18PM-12-512',
        ram: '12 GB',
        storage: '512 GB',
        color: 'Silver',
        availability: 'in_stock',
        prices: [],
      },
      {
        sku: 'APL-18PM-12-1TB',
        ram: '12 GB',
        storage: '1 TB',
        color: 'Black',
        availability: 'in_stock',
        prices: [],
      },
    ],
    specs: {
      network: { technology: 'GSM / CDMA / HSPA / EVDO / LTE / 5G' },
      launch: { announced: '2026-09-09', released: '2026-09-18' },
      body: {
        build: 'Aluminum unibody enclosure with Ceramic Shield 2 front and back glass',
        sim: 'Nano-SIM + eSIM / Dual eSIM (market dependent)',
        protection: 'Water and dust resistant',
      },
      display: {
        type: 'Super Retina XDR OLED, ProMotion 120Hz, Always-On, refined Dynamic Island',
        size: '6.9 inches',
        refreshRate: '120 Hz',
        protection: 'Ceramic Shield 2',
      },
      platform: {
        os: 'iOS 27 (Apple Intelligence & Siri AI)',
        chipset: 'Apple A20 Pro (2 nm)',
      },
      memory: {
        cardSlot: 'No',
        internalSummary: '256GB 12GB LPDDR5X RAM, 512GB 12GB RAM, 1TB 12GB RAM',
      },
      mainCamera: {
        modules: '48 MP Pro Fusion Main (variable aperture) + Ultra Wide + Telephoto',
        features: 'Variable aperture depth-of-field control, Photographic Styles',
      },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'No' },
      comms: { usb: 'USB Type-C' },
      features: { sensors: 'Face ID, accelerometer, gyro, proximity, compass, barometer' },
      battery: {
        type: 'Li-Ion ~5391 mAh (SIM) / ~5567 mAh (eSIM)',
        capacityMah: 5391,
        charging: 'Fast wired and MagSafe/Qi2 wireless charging',
      },
    },
    highlights: {
      display: '6.9" Super Retina XDR · 120Hz',
      chipset: 'Apple A20 Pro (2nm)',
      camera: '48MP Fusion Variable Aperture',
      battery: '~5391–5567 mAh · Vapor Chamber',
    },
    featured: true,
    status: 'published',
  },
  {
    name: 'Apple iPhone 18 Pro',
    slug: 'apple-iphone-18-pro',
    brandSlug: 'apple',
    releaseYear: 2026,
    releasedAt: '2026-09-18',
    announcementSummary:
      '6.3-inch flagship bringing the 2nm Apple A20 Pro processor, f/1.48–f/4.0 mechanical variable-aperture 48MP main sensor, and iOS 27 to a pocketable Pro chassis. Official Pakistan pricing is not announced.',
    availabilityStatus: 'available',
    thumbnailUrl: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-17-pro.jpg',
    ramOptions: ['12 GB'],
    storageOptions: ['256 GB', '512 GB', '1 TB', '2 TB'],
    colorOptions: [
      { name: 'Burgundy', hex: '#5C222D' },
      { name: 'Glacier', hex: '#BFD7EA' },
      { name: 'Silver', hex: '#E4E4E7' },
      { name: 'Black', hex: '#18181B' },
    ],
    variants: [
      {
        sku: 'APL-18P-12-256',
        ram: '12 GB',
        storage: '256 GB',
        color: 'Glacier',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 333300, lastUpdated: PRICE_STAMP }],
      },
      {
        sku: 'APL-18P-12-512',
        ram: '12 GB',
        storage: '512 GB',
        color: 'Silver',
        availability: 'in_stock',
        prices: [],
      },
    ],
    specs: {
      network: { technology: 'GSM / CDMA / HSPA / EVDO / LTE / 5G' },
      launch: { announced: '2026-09-09', released: '2026-09-18' },
      body: {
        build: 'Aluminum frame, Ceramic Shield 2 front and back',
        sim: 'Nano-SIM + eSIM / Dual eSIM',
      },
      display: {
        type: 'LTPO Super Retina XDR OLED, 120Hz ProMotion',
        size: '6.3 inches',
        resolution: '1206 x 2622 pixels',
        refreshRate: '120 Hz',
        brightness: '3,000 nits peak',
        protection: 'Ceramic Shield 2',
      },
      platform: {
        os: 'iOS 27',
        chipset: 'Apple A20 Pro (2 nm)',
      },
      memory: {
        cardSlot: 'No',
        internalSummary: '256GB / 512GB / 1TB / 2TB with 12GB LPDDR5X RAM',
      },
      mainCamera: {
        modules: '48 MP Pro Fusion Main (f/1.48–f/4.0 variable aperture) + Ultra Wide + Telephoto',
      },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'No' },
      comms: { usb: 'USB Type-C' },
      features: { sensors: 'Face ID, accelerometer, gyro, proximity, compass, barometer' },
      battery: {
        charging: 'Fast wired (up to 50% in ~15 min with high-wattage adapter), MagSafe/Qi2',
      },
    },
    highlights: {
      display: '6.3" LTPO Super Retina XDR · 3000 nits',
      chipset: 'Apple A20 Pro (2nm)',
      camera: '48MP f/1.48–f/4.0 Variable Aperture',
      battery: 'Up to 36h Video Playback',
    },
    featured: false,
    status: 'published',
  },
  {
    name: 'Xiaomi 17 Ultra',
    slug: 'xiaomi-17-ultra',
    brandSlug: 'xiaomi',
    releaseYear: 2026,
    releasedAt: '2026-02-28',
    announcementSummary:
      'Xiaomi’s 2026 optical flagship pairing a 1-inch 50MP main sensor with a 200MP 1/1.4-inch Leica periscope telephoto lens, 6.9-inch 3,500-nit LTPO OLED display, and Snapdragon 8 Elite Gen 5.',
    availabilityStatus: 'available',
    thumbnailUrl: 'https://fdn2.gsmarena.com/vv/bigpic/xiaomi-17-ultra.jpg',
    ramOptions: ['16 GB'],
    storageOptions: ['512 GB', '1 TB'],
    colorOptions: [
      { name: 'Black', hex: '#18181B' },
      { name: 'White', hex: '#F4F4F5' },
    ],
    variants: [
      {
        sku: 'XM-17U-16-512',
        ram: '16 GB',
        storage: '512 GB',
        color: 'Black',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 449700, lastUpdated: PRICE_STAMP }],
      },
      {
        sku: 'XM-17U-16-1TB',
        ram: '16 GB',
        storage: '1 TB',
        color: 'White',
        availability: 'in_stock',
        prices: [],
      },
    ],
    specs: {
      network: { technology: 'GSM / HSPA / LTE / 5G' },
      launch: { announced: '2026-02-28', released: '2026-03-01' },
      body: { protection: 'IP68 / IP69 dust and water resistance' },
      display: {
        type: '1.5K LTPO OLED, HyperRGB subpixel layout, 120Hz',
        size: '6.9 inches',
        refreshRate: '120 Hz',
        brightness: '3,500 nits peak',
      },
      platform: {
        os: 'Android 16, Xiaomi HyperOS 3',
        chipset: 'Qualcomm Snapdragon 8 Elite Gen 5 (3 nm)',
      },
      memory: {
        cardSlot: 'No',
        internalSummary: '512GB 16GB RAM, 1TB 16GB RAM',
        storageType: 'UFS 4.1',
      },
      mainCamera: {
        modules:
          '50 MP (1-inch UltraPure primary sensor) + 200 MP (1/1.4-inch periscope telephoto, 75–100mm) + 50 MP telephoto + 50 MP ultrawide (Leica Optics)',
        video: '4K@120fps Log cinematic video',
      },
      selfieCamera: { modules: '50 MP', video: '4K@60fps' },
      comms: { wlan: 'Wi-Fi 7', bluetooth: '6.0', nfc: 'Yes', usb: 'USB Type-C' },
      features: { sensors: 'Ultrasonic in-display fingerprint, UWB' },
    },
    highlights: {
      display: '6.9" HyperRGB LTPO OLED · 3500 nits',
      chipset: 'Snapdragon 8 Elite Gen 5 (3nm)',
      camera: '200MP 1/1.4" Periscope + 1" 50MP',
      battery: 'HyperOS 3 · IP68/IP69',
    },
    featured: true,
    status: 'published',
  },
  {
    name: 'Xiaomi 17',
    slug: 'xiaomi-17',
    brandSlug: 'xiaomi',
    releaseYear: 2026,
    releasedAt: '2026-02-28',
    announcementSummary:
      'Compact 6.3-inch global flagship packing Snapdragon 8 Elite Gen 5, triple 50MP Leica cameras, and a dense 6,330 mAh battery with 100W wired and 50W wireless charging. Official Pakistan MSRP is not confirmed.',
    availabilityStatus: 'available',
    thumbnailUrl: 'https://fdn2.gsmarena.com/vv/bigpic/xiaomi-17.jpg',
    ramOptions: ['12 GB'],
    storageOptions: ['256 GB', '512 GB'],
    colorOptions: [
      { name: 'Black', hex: '#18181B' },
      { name: 'Venture Green', hex: '#2F5241' },
      { name: 'Ice Blue', hex: '#C7DFEC' },
      { name: 'Alpine Pink', hex: '#E8C5CF' },
    ],
    variants: [
      {
        sku: 'XM-17-12-256',
        ram: '12 GB',
        storage: '256 GB',
        color: 'Venture Green',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 299700, lastUpdated: PRICE_STAMP }],
      },
      {
        sku: 'XM-17-12-512',
        ram: '12 GB',
        storage: '512 GB',
        color: 'Ice Blue',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 329700, lastUpdated: PRICE_STAMP }],
      },
    ],
    specs: {
      network: { technology: 'GSM / HSPA / LTE / 5G' },
      launch: { announced: '2026-02-28', released: '2026-02-28' },
      body: {
        build: 'Aluminum frame, glass back, Xiaomi Shield Glass',
        protection: 'IP68 dust/water resistant',
      },
      display: {
        type: 'LTPO AMOLED, 120Hz, Dolby Vision, HDR10+',
        size: '6.3 inches',
        resolution: '1220 x 2656 pixels',
        refreshRate: '120 Hz',
        brightness: '3,500 nits peak',
        protection: 'Xiaomi Shield Glass',
      },
      platform: {
        os: 'Android 16, Xiaomi HyperOS 3',
        chipset: 'Qualcomm Snapdragon 8 Elite Gen 5 (3 nm)',
      },
      memory: { cardSlot: 'No', internalSummary: '256GB 12GB RAM, 512GB 12GB RAM' },
      mainCamera: {
        modules:
          '50 MP, f/1.67 (Light Fusion 950, OIS) + 50 MP (60mm floating telephoto, 2.6x optical, OIS) + 50 MP (102° ultrawide)',
        features: 'Leica optics',
      },
      selfieCamera: { modules: '50 MP' },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'No' },
      comms: { wlan: 'Wi-Fi 7', nfc: 'Yes', usb: 'USB Type-C' },
      battery: {
        type: 'Li-Ion 6330 mAh (Global model)',
        capacityMah: 6330,
        charging: '100W wired, 50W wireless',
      },
    },
    highlights: {
      display: '6.3" LTPO AMOLED · 3500 nits',
      chipset: 'Snapdragon 8 Elite Gen 5 (3nm)',
      camera: 'Triple 50MP Leica Array',
      battery: '6330 mAh · 100W Wired / 50W Wireless',
    },
    featured: false,
    status: 'published',
  },
  {
    name: 'Google Pixel 11 Pro',
    slug: 'google-pixel-11-pro',
    brandSlug: 'google',
    releaseYear: 2026,
    releasedAt: '2026-08-20',
    announcementSummary:
      'Made by Google 2026 flagship launching with Android 17, Google Tensor G6 silicon, a larger-sensor 48MP 5x telephoto camera, and 25W Qi2 wireless charging. Google does not distribute Pixel officially in Pakistan.',
    availabilityStatus: 'available',
    thumbnailUrl: 'https://fdn2.gsmarena.com/vv/bigpic/google-pixel-11-pro.jpg',
    ramOptions: ['12 GB', '16 GB'],
    storageOptions: ['256 GB', '512 GB', '1 TB'],
    colorOptions: [
      { name: 'Obsidian', hex: '#1C1C1E' },
      { name: 'Porcelain', hex: '#F3F1EC' },
    ],
    variants: [
      {
        sku: 'GGL-P11P-12-256',
        ram: '12 GB',
        storage: '256 GB',
        color: 'Obsidian',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 305500, lastUpdated: PRICE_STAMP }],
      },
      {
        sku: 'GGL-P11P-16-512',
        ram: '16 GB',
        storage: '512 GB',
        color: 'Obsidian',
        availability: 'in_stock',
        prices: [],
      },
      {
        sku: 'GGL-P11P-16-1TB',
        ram: '16 GB',
        storage: '1 TB',
        color: 'Porcelain',
        availability: 'in_stock',
        prices: [],
      },
    ],
    specs: {
      network: { technology: 'GSM / HSPA / LTE / 5G' },
      launch: { announced: '2026-08-12', released: '2026-08-20' },
      display: {
        type: 'LTPO OLED, 1–120Hz',
        size: '6.3 inches',
        resolution: '1280 x 2856 pixels',
        refreshRate: '120 Hz',
      },
      platform: {
        os: 'Android 17 (7 years OS and security upgrades)',
        chipset: 'Google Tensor G6 (2nm-class architecture) with MediaTek modem',
      },
      memory: {
        cardSlot: 'No',
        internalSummary: '256GB 12GB RAM, 512GB 16GB RAM, 1TB 16GB RAM',
        storageType: 'Zoned UFS 4.0 (512GB / 1TB tiers)',
      },
      mainCamera: {
        modules: '50 MP (wide) + 48 MP (ultrawide) + 48 MP (5x telephoto)',
        features: 'Camera Looks, computational photography',
      },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'No' },
      comms: { nfc: 'Yes', usb: 'USB Type-C' },
      battery: {
        type: 'Li-Ion 4850 mAh',
        capacityMah: 4850,
        charging: 'Fast wired, 25W Qi2 wireless',
      },
    },
    highlights: {
      display: '6.3" LTPO OLED · 1–120Hz',
      chipset: 'Google Tensor G6',
      camera: '50MP Wide + 48MP 5x Telephoto',
      battery: '4850 mAh · 25W Qi2 Wireless',
    },
    featured: true,
    status: 'published',
  },
  {
    name: 'Google Pixel 10a',
    slug: 'google-pixel-10a',
    brandSlug: 'google',
    releaseYear: 2026,
    releasedAt: '2026-03-05',
    announcementSummary:
      'Value-focused 2026 Pixel bringing a 120Hz 6.3-inch Actua OLED panel, 5,100 mAh battery with Qi2 wireless charging, IP68 protection, and seven years of Android updates for $499. Not officially distributed in Pakistan.',
    availabilityStatus: 'available',
    thumbnailUrl: 'https://fdn2.gsmarena.com/vv/bigpic/google-pixel-10a.jpg',
    ramOptions: ['8 GB'],
    storageOptions: ['128 GB', '256 GB'],
    colorOptions: [
      { name: 'Obsidian', hex: '#1F2024' },
      { name: 'Fog', hex: '#D6DDD9' },
      { name: 'Berry', hex: '#8F3957' },
      { name: 'Lavender', hex: '#C7BCE0' },
    ],
    variants: [
      {
        sku: 'GGL-P10A-8-128',
        ram: '8 GB',
        storage: '128 GB',
        color: 'Obsidian',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 138700, lastUpdated: PRICE_STAMP }],
      },
      {
        sku: 'GGL-P10A-8-256',
        ram: '8 GB',
        storage: '256 GB',
        color: 'Lavender',
        availability: 'in_stock',
        prices: [],
      },
    ],
    specs: {
      network: { technology: 'GSM / HSPA / LTE / 5G' },
      launch: { announced: '2026-02-18', released: '2026-03-05' },
      body: {
        protection: 'IP68 dust/water resistant',
      },
      display: {
        type: 'OLED Actua display, 120Hz',
        size: '6.3 inches',
        resolution: 'FHD+',
        refreshRate: '120 Hz',
        protection: 'Corning Gorilla Glass 7i',
      },
      platform: {
        os: 'Android 16 (7 years major OS and security upgrades)',
        chipset: 'Google Tensor G4 (4 nm) + Titan M2 security coprocessor',
      },
      memory: { cardSlot: 'No', internalSummary: '128GB 8GB RAM, 256GB 8GB RAM' },
      mainCamera: {
        modules: '48 MP, f/1.7 (wide) + 13 MP, f/1.2 (ultrawide)',
      },
      selfieCamera: { modules: '13 MP' },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'No' },
      comms: { nfc: 'Yes', usb: 'USB Type-C' },
      battery: {
        type: 'Li-Ion 5100 mAh',
        capacityMah: 5100,
        charging: 'Wired fast charging, Qi2 wireless charging',
      },
    },
    highlights: {
      display: '6.3" Actua OLED · 120Hz',
      chipset: 'Google Tensor G4 + Titan M2',
      camera: '48MP Wide + 13MP Ultrawide',
      battery: '5100 mAh · Qi2 Wireless · IP68',
    },
    featured: false,
    status: 'published',
  },
  {
    name: 'OPPO Find X9 Pro',
    slug: 'oppo-find-x9-pro',
    brandSlug: 'oppo',
    releaseYear: 2025,
    releasedAt: '2025-10-28',
    announcementSummary:
      'OPPO’s imaging flagship powered by MediaTek Dimensity 9500 (3nm), Hasselblad Master Camera tuning, a 3,600-nit 6.78-inch LTPO AMOLED display, and an endurance-focused 7,500 mAh battery.',
    availabilityStatus: 'available',
    thumbnailUrl: 'https://fdn2.gsmarena.com/vv/bigpic/oppo-find-x9-pro.jpg',
    ramOptions: ['12 GB', '16 GB'],
    storageOptions: ['512 GB'],
    colorOptions: [
      { name: 'Space Black', hex: '#1F2024' },
      { name: 'Titanium Silver', hex: '#D4D4D8' },
    ],
    variants: [
      {
        sku: 'OPP-FX9P-12-512',
        ram: '12 GB',
        storage: '512 GB',
        color: 'Titanium Silver',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 389700, lastUpdated: PRICE_STAMP }],
      },
    ],
    specs: {
      network: { technology: 'GSM / HSPA / LTE / 5G' },
      launch: { announced: '2025-10-16', released: '2025-10-28' },
      body: {
        build: 'Glass back, aluminum frame',
        protection: 'IP68 / IP69 dust and water resistance',
      },
      display: {
        type: 'LTPO AMOLED curved display, 120Hz, Dolby Vision',
        size: '6.78 inches',
        resolution: '1272 x 2772 pixels',
        refreshRate: '120 Hz',
        brightness: '3,600 nits peak',
      },
      platform: {
        os: 'Android 16, ColorOS 16',
        chipset: 'MediaTek Dimensity 9500 (3 nm)',
      },
      memory: { cardSlot: 'No', internalSummary: '512GB 12GB/16GB RAM' },
      mainCamera: {
        modules: '50 MP (wide) + 50 MP (ultrawide) + 200 MP (periscope telephoto, market-confirmed)',
        features: 'Hasselblad Master Camera System, LUMO Image Engine',
        video: '8K, 4K@120fps Dolby Vision',
      },
      selfieCamera: { modules: '50 MP' },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'No' },
      comms: { nfc: 'Yes', usb: 'USB Type-C' },
      battery: {
        type: 'Si/C Li-Ion ~7500 mAh',
        capacityMah: 7500,
        charging: 'SUPERVOOC fast wired and wireless charging',
      },
    },
    highlights: {
      display: '6.78" LTPO AMOLED · 3600 nits',
      chipset: 'MediaTek Dimensity 9500 (3nm)',
      camera: 'Hasselblad Triple · 200MP Periscope',
      battery: '~7500 mAh · SUPERVOOC',
    },
    featured: true,
    status: 'published',
  },
  {
    name: 'OPPO Find N5',
    slug: 'oppo-find-n5',
    brandSlug: 'oppo',
    releaseYear: 2025,
    releasedAt: '2025-02-20',
    announcementSummary:
      'Ultra-slim book-style foldable measuring 4.21mm unfolded and 8.93mm folded at 229g, combining dual 120Hz AMOLED displays, Snapdragon 8 Elite, and a 5,600 mAh silicon-carbon battery. Official Pakistan MSRP is not announced.',
    availabilityStatus: 'available',
    thumbnailUrl: 'https://fdn2.gsmarena.com/vv/bigpic/oppo-find-n5.jpg',
    ramOptions: ['16 GB'],
    storageOptions: ['512 GB', '1 TB'],
    colorOptions: [
      { name: 'Cosmic Black', hex: '#1E1F23' },
      { name: 'Misty White', hex: '#F2F2EE' },
    ],
    variants: [
      {
        sku: 'OPP-FN5-16-512',
        ram: '16 GB',
        storage: '512 GB',
        color: 'Cosmic Black',
        availability: 'in_stock',
        prices: [{ market: 'Pakistan', currency: 'PKR', amount: 517300, lastUpdated: PRICE_STAMP }],
      },
      {
        sku: 'OPP-FN5-16-1TB',
        ram: '16 GB',
        storage: '1 TB',
        color: 'Misty White',
        availability: 'in_stock',
        prices: [],
      },
    ],
    specs: {
      network: { technology: 'GSM / HSPA / LTE / 5G' },
      launch: { announced: '2025-02-20', released: '2025-02-20' },
      body: {
        dimensions: '4.21 mm unfolded / 8.93 mm folded',
        weight: '229 g',
        build: 'Titanium alloy flexion hinge',
        protection: 'IPX8 / IPX9 water resistant',
      },
      display: {
        type: '8.12" QXGA+ LTPO AMOLED inner (2480x2248, 120Hz, 2100 nits) + 6.62" FHD+ AMOLED cover (2616x1140, 120Hz)',
        size: '8.12 inches (inner) / 6.62 inches (cover)',
        resolution: '2480 x 2248 pixels (inner)',
        refreshRate: '120 Hz',
        brightness: '2,100 nits peak',
      },
      platform: {
        os: 'Android 15, ColorOS for Foldables',
        chipset: 'Qualcomm Snapdragon 8 Elite (3 nm)',
        gpu: 'Adreno 830',
      },
      memory: { cardSlot: 'No', internalSummary: '512GB 16GB RAM, 1TB 16GB RAM' },
      mainCamera: { modules: '50 MP (wide) + 50 MP (telephoto, OIS) + 8 MP (ultrawide)' },
      selfieCamera: { modules: '8 MP (cover) + 8 MP (inner)' },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'No' },
      comms: { nfc: 'Yes', usb: 'USB Type-C' },
      features: { extra: 'Stylus support on both displays' },
      battery: {
        type: 'Si/C Li-Ion 5600 mAh',
        capacityMah: 5600,
        charging: '80W SuperVOOC wired, 50W AirVOOC wireless',
      },
    },
    highlights: {
      display: '8.12" Inner + 6.62" Cover LTPO 120Hz',
      chipset: 'Snapdragon 8 Elite (3nm)',
      camera: '50MP Wide + 50MP OIS Telephoto',
      battery: '5600 mAh Si/C · 4.21mm Thin Unfolded',
    },
    featured: false,
    status: 'published',
  },
];

const ARTICLE_SEEDS: ArticleSeed[] = [
  {
    title: '2nm vs 3nm Mobile Silicon in 2026: What Efficiency Gains Actually Mean for Daily Use',
    slug: '2nm-vs-3nm-mobile-silicon-2026-efficiency-thermals',
    categorySlug: 'silicon-hardware',
    tagSlugs: ['flagship-2026', '2nm-3nm-silicon'],
    linkedPhoneSlugs: [
      'apple-iphone-18-pro-max',
      'google-pixel-11-pro',
      'samsung-galaxy-s26-ultra',
      'samsung-galaxy-s26',
    ],
    authorName: 'NEXARENA Silicon Desk',
    readTimeMinutes: 6,
    coverImageUrl: 'https://images.unsplash.com/photo-1773226370041-7d13226d4995?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'As Apple’s A20 Pro, Samsung’s Exynos 2600, and Google’s Tensor G6 transition toward 2nm-class manufacturing alongside refined 3nm rivals, thermal headroom matters more than peak synthetic scores.',
    body: `Beyond Peak Benchmark Spikes

For nearly five years, flagship smartphone processor launches focused heavily on single-core burst speed. In 2026, the architectural conversation shifted decisively toward sustained power efficiency under heavy camera, modem, and on-device AI workloads. Across this year's flagship roster, buyers now encounter both first-wave 2nm-class chips—such as Apple's A20 Pro in the iPhone 18 Pro series, Google's Tensor G6, and Samsung's regional Exynos 2600—and mature second-generation 3nm platforms like Qualcomm's Snapdragon 8 Elite Gen 5 and MediaTek's Dimensity 9500.

Why Node Shrinks Pair With Vapor Chambers

A smaller transistor node alone no longer prevents thermal throttling when recording high-bitrate 4K120 Log video or running continuous on-device language models. That is why even with the move to 2nm silicon, Apple paired the A20 Pro inside the iPhone 18 Pro and iPhone 18 Pro Max with vapor chamber cooling, mirroring the thermal architectures Android flagships have relied on for years. Lower idle leakage and tighter voltage curves primarily benefit everyday mixed usage: cellular browsing, navigation, and background camera processing draw fewer milliwatts before the chassis warms up.

Regional SoC Splits Return to Focus

With the Galaxy S26 and Galaxy S26+, Samsung once again split silicon by geography—shipping Exynos 2600 in global markets while equipping North American, Chinese, and Japanese units with Snapdragon 8 Elite Gen 5—whereas the Galaxy S26 Ultra standardizes globally on Snapdragon 8 Elite Gen 5 for Galaxy. Meanwhile, Google paired Tensor G6 on the Pixel 11 Pro with a MediaTek modem and zoned UFS 4.0 storage on 512GB and 1TB tiers, highlighting that memory bandwidth and modem efficiency remain just as decisive for real-world endurance as CPU lithography.

What Buyers Should Prioritize

When comparing 2026 flagships, node marketing should not override chassis cooling, battery capacity, and display efficiency. A 3nm device paired with an LTPO panel and a 6,000+ mAh silicon-carbon battery often outlasts a smaller-cell 2nm handset under continuous outdoor 5G use. Always evaluate the complete thermal and power envelope rather than relying on nanometer labels alone.`,
    featured: true,
    status: 'published',
    publishedAt: new Date('2026-11-28T09:00:00.000Z'),
  },
  {
    title: 'Variable Apertures and 200MP Periscopes: How 2026 Cameras Changed Flagship Optics',
    slug: 'variable-apertures-200mp-periscopes-2026-flagship-cameras',
    categorySlug: 'camera-optics',
    tagSlugs: ['flagship-2026', 'camera-optics'],
    linkedPhoneSlugs: [
      'apple-iphone-18-pro',
      'apple-iphone-18-pro-max',
      'xiaomi-17-ultra',
      'samsung-galaxy-s26-ultra',
      'oppo-find-x9-pro',
    ],
    authorName: 'Elena Vance',
    readTimeMinutes: 6,
    coverImageUrl: 'https://images.unsplash.com/photo-1771325025608-c41a1927293d?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'From mechanical f/1.48–f/4.0 irises on the iPhone 18 Pro lineup to 200MP folded periscope telephotos on Android flagships, 2026 hardware relies less on synthetic sharpening.',
    body: `The Return of Mechanical Depth Control

Computational portrait blur has always struggled around stray hair, eyeglasses, and specular highlights. In September 2026, Apple addressed the optical root of the problem by equipping the 48MP Fusion main camera on the iPhone 18 Pro and iPhone 18 Pro Max with a mechanical variable aperture ranging from f/1.48 down to f/4.0. Opening wide gathers extra photons in dim interiors, while stopping down toward f/4.0 keeps both foreground subjects and background documents naturally sharp without software masking artifacts.

200MP Sensors Move Into Folded Telephotos

While main cameras hovered around 50MP or 200MP wide sensors, the biggest optical leap on Android flagships came from telephoto modules. The Xiaomi 17 Ultra pairs a 1-inch primary sensor with a large 1/1.4-inch 200MP Leica periscope module spanning 75–100mm focal lengths, while Samsung upgraded the Galaxy S26 Ultra with an f/1.4 200MP wide sensor alongside a 50MP 5x periscope and 10MP 3x telephoto. OPPO's Find X9 Pro similarly prioritizes high-resolution periscope reach tuned by Hasselblad's LUMO Image Engine.

Natural Rendering Over Aggressive Sharpening

Higher sensor pixel counts allow clean lossless sensor-crop steps between native optical focal lengths. Rather than upscaling noisy 12MP crops at 6x or 10x zoom, modern camera pipelines bin pixels selectively in daylight while preserving native textures and 10-bit Log dynamic range for video creators.

Choosing a Camera System for Your Shooting Style

Buyers focused on close-range portraits, food, and low-light everyday photography benefit substantially from mechanical aperture control and fast main-lens optics. Travelers, concertgoers, and outdoor photographers, however, gain more practical reach from large-sensor 5x periscope modules found on the Ultra and Find X Pro flagships.`,
    featured: true,
    status: 'published',
    publishedAt: new Date('2026-11-22T11:30:00.000Z'),
  },
  {
    title: 'Silicon-Carbon Batteries Go Mainstream: How 5,500–7,500 mAh Cells Reshaped Phone Design',
    slug: 'silicon-carbon-batteries-mainstream-2026-phone-design',
    categorySlug: 'silicon-hardware',
    tagSlugs: ['flagship-2026', 'silicon-carbon-battery', 'foldables'],
    linkedPhoneSlugs: ['xiaomi-17', 'oppo-find-x9-pro', 'oppo-find-n5'],
    authorName: 'Marcus Chen',
    readTimeMinutes: 5,
    coverImageUrl: 'https://images.unsplash.com/photo-1724322664367-5cc0f47b5d9d?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'Higher energy-density silicon-carbon anodes have broken the long-standing 5,000 mAh ceiling in compact phones and ultra-thin book-style foldables.',
    body: `Breaking the 5,000 mAh Plateau

For half a decade, standard flagship smartphones clustered tightly between 4,500 mAh and 5,000 mAh because conventional graphite-anode lithium-ion cells could not pack additional capacity without making handsets bulky. Silicon-carbon composite anodes change that volumetric ratio, allowing significantly more energy storage inside the same physical footprint.

Compact Flagships and Foldables Benefit Most

The practical impact is clearest in two categories that previously compromised endurance. In the compact 6.3-inch tier, the global Xiaomi 17 houses a 6,330 mAh battery alongside 100W wired and 50W wireless charging—surpassing many larger flagships of two years ago. In foldables, OPPO's Find N5 fits a 5,600 mAh silicon-carbon cell into a chassis measuring just 4.21 mm thin when unfolded and 8.93 mm closed, while the OPPO Find X9 Pro scales up to roughly 7,500 mAh in regional configurations.

Charging Speed vs Longevity Expectations

Silicon-carbon chemistry pairs naturally with 60W to 100W fast charging protocols and Qi2 magnetic wireless standards, though multi-day endurance depends heavily on background software discipline and LTPO display scaling. Across traditional graphite-battery holdouts—such as the Galaxy S26 Ultra at 5,000 mAh or Pixel 11 Pro at 4,850 mAh—manufacturers lean on tighter display and SoC efficiency rather than raw milliamp-hour capacity.

What to Check Before Upgrading

Before assuming battery numbers translate linearly across operating systems, check three details: regional cell capacity differences between Chinese and global models, supported wired charger standards (USB-PD vs proprietary SuperVOOC/HyperCharge), and Qi2 wireless compatibility.`,
    featured: false,
    status: 'published',
    publishedAt: new Date('2026-11-16T14:00:00.000Z'),
  },
  {
    title: '2026 Flagship Buying Guide: Compact 6.3-Inch Models vs Ultra Camera Slabs',
    slug: 'flagship-buying-guide-2026-compact-vs-ultra',
    categorySlug: 'buying-guides',
    tagSlugs: ['flagship-2026', 'buying-guide'],
    linkedPhoneSlugs: [
      'samsung-galaxy-s26',
      'samsung-galaxy-s26-ultra',
      'apple-iphone-18-pro',
      'google-pixel-11-pro',
      'google-pixel-10a',
      'xiaomi-17',
    ],
    authorName: 'NEXARENA Editorial Team',
    readTimeMinutes: 7,
    coverImageUrl: 'https://images.unsplash.com/photo-1714793561075-dcf93d47a701?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'Small flagships no longer cut corners on LTPO screens or optical zoom. Here is how to decide between a 6.3-inch daily driver, an Ultra slab, or a $499 mid-ranger.',
    body: `The 6.3-Inch Sweet Spot Has Matured

In earlier smartphone generations, choosing a smaller screen meant accepting slower charging, weaker cameras, or inferior cooling. Today, four major manufacturers anchor their core Pro or standard flagships at 6.3 inches: the Samsung Galaxy S26 (167 g), Apple iPhone 18 Pro, Google Pixel 11 Pro, and Xiaomi 17. All four deliver 120Hz LTPO OLED panels and dedicated optical telephoto lenses in bodies comfortably usable with one hand.

When an Ultra or Pro Max Justifies the Weight

Stepping up to a 6.9-inch flagship such as the Samsung Galaxy S26 Ultra, Apple iPhone 18 Pro Max, or Xiaomi 17 Ultra still brings concrete hardware advantages. You get larger battery reserves, built-in S Pen productivity on Samsung's Ultra, or specialized zoom optics like the 200MP periscope cameras on the Xiaomi 17 Ultra and Galaxy S26 Ultra. If you routinely edit photos, review spreadsheets, or shoot distant subjects, the added footprint pays off daily.

Do Not Overlook Upper-Midrange Value

For buyers who want clean software longevity, reliable still photography, and Qi2 wireless charging without crossing $1,000, the $499 Google Pixel 10a illustrates how capable sub-flagship hardware has become. With a 120Hz 6.3-inch Actua OLED display, 5,100 mAh battery, IP68 sealing, and seven years of Android upgrades, it covers the essentials most everyday users actually notice.

Quick Decision Checklist

Pick the Galaxy S26 or iPhone 18 Pro if ergonomics and pocketability lead your priorities. Pick the Galaxy S26 Ultra, iPhone 18 Pro Max, Xiaomi 17 Ultra, or OPPO Find X9 Pro if maximum zoom optics or screen canvas matter most. Pick the Pixel 10a if long software support and value outweigh extreme GPU benchmarks.`,
    featured: false,
    status: 'published',
    publishedAt: new Date('2026-11-10T10:15:00.000Z'),
  },
  {
    title: 'Why 256GB Became the New Flagship Baseline and Reshaped 2026 Launch Pricing',
    slug: 'why-256gb-baseline-reshaped-2026-smartphone-pricing',
    categorySlug: 'launches-flagships',
    tagSlugs: ['flagship-2026', 'buying-guide'],
    linkedPhoneSlugs: [
      'google-pixel-11-pro',
      'apple-iphone-18-pro',
      'apple-iphone-18-pro-max',
      'samsung-galaxy-s26',
    ],
    authorName: 'NEXARENA Market Desk',
    readTimeMinutes: 5,
    coverImageUrl: 'https://images.unsplash.com/photo-1632156752206-f6dac15dd37d?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'Rising LPDDR5X and UFS flash component costs pushed Google, Apple, and Samsung toward 256GB starting tiers and staggered release calendars across 2026.',
    body: `Saying Goodbye to 128GB on Flagships

For years, $999 Pro smartphones shipped with a tight 128GB storage floor that filled quickly once users recorded 4K video or stored offline apps and AI models. Across 2026's major launches, that floor largely disappeared: the Galaxy S26 starts at 256GB with 12GB RAM, the iPhone 18 Pro and Pro Max open at 256GB, and Google eliminated the 128GB tier on the Pixel 11 series in favor of a 256GB starting capacity.

Component Economics Behind Price Tier Shifts

Dropping 128GB variants coincided with higher DRAM and NAND flash costs as handset makers standardized 12GB and 16GB LPDDR5X memory configurations to run on-device generative models smoothly. That hardware floor helps explain why base list prices nudged upward by roughly $100 in several lineups, including the $1,099 Pixel 11 Pro and $1,199 iPhone 18 Pro, even while cost-per-gigabyte improved for buyers who previously paid extra to upgrade out of 128GB.

Split Launch Calendars and Regional Availability

Pricing shifts have also been accompanied by staggered regional and seasonal rollouts. Apple separated its Pro models into the September 2026 window while holding standard models for a spring cycle, and Xiaomi prioritized global launches for the Xiaomi 17 and Xiaomi 17 Ultra while keeping the Xiaomi 17 Pro limited to specific domestic channels.

Navigating Regional & Import Markets

In import-heavy markets where local taxes, currency fluctuations, and regulatory registration fees (such as PTA duties in Pakistan) alter retail shelf prices significantly, official international MSRP serves only as a starting benchmark. Buyers should verify exact storage tier, warranty coverage, and regional variant SKU before comparing listings.`,
    featured: false,
    status: 'published',
    publishedAt: new Date('2026-11-03T08:45:00.000Z'),
  },
];

function validateSeedDataset(): void {
  const brandSlugs = new Set(BRAND_SEEDS.map((b) => b.slug));
  const categorySlugs = new Set(CATEGORY_SEEDS.map((c) => c.slug));
  const tagSlugs = new Set(TAG_SEEDS.map((t) => t.slug));
  const phoneSlugs = new Set(PHONE_SEEDS.map((p) => p.slug));

  if (BRAND_SEEDS.length !== 5) {
    throw new Error(`Expected 5 brands, found ${BRAND_SEEDS.length}`);
  }
  if (PHONE_SEEDS.length !== 10) {
    throw new Error(`Expected 10 smartphones, found ${PHONE_SEEDS.length}`);
  }
  if (ARTICLE_SEEDS.length !== 5) {
    throw new Error(`Expected 5 articles, found ${ARTICLE_SEEDS.length}`);
  }

  for (const phone of PHONE_SEEDS) {
    if (!brandSlugs.has(phone.brandSlug)) {
      throw new Error(`Phone "${phone.slug}" references unknown brand "${phone.brandSlug}"`);
    }
    if (!phone.variants || phone.variants.length === 0) {
      throw new Error(`Phone "${phone.slug}" must include at least one variant`);
    }
  }

  for (const article of ARTICLE_SEEDS) {
    if (!categorySlugs.has(article.categorySlug)) {
      throw new Error(`Article "${article.slug}" references unknown category "${article.categorySlug}"`);
    }
    for (const ts of article.tagSlugs) {
      if (!tagSlugs.has(ts)) {
        throw new Error(`Article "${article.slug}" references unknown tag "${ts}"`);
      }
    }
    for (const ps of article.linkedPhoneSlugs) {
      if (!phoneSlugs.has(ps)) {
        throw new Error(`Article "${article.slug}" references unknown phone "${ps}"`);
      }
    }
  }
}

function findMatchingMediaAsset(
  assets: IMediaAsset[],
  slug: string
): { url: string; publicId: string } | null {
  if (assets.length === 0) return null;
  const normalized = slug.toLowerCase();
  const match = assets.find((a) => {
    const fn = (a.filename || '').toLowerCase();
    const pid = (a.publicId || '').toLowerCase();
    return (
      fn.includes(normalized) ||
      pid.includes(normalized) ||
      pid.endsWith(`/${normalized}`)
    );
  });
  if (!match || !match.secureUrl) return null;
  return { url: match.secureUrl, publicId: match.publicId };
}

function bumpCounter(counter: Counter, action: 'created' | 'updated' | 'skipped') {
  counter[action] += 1;
}

async function seedBrands(
  mediaAssets: IMediaAsset[],
  counter: Counter
): Promise<Map<string, Types.ObjectId>> {
  const brandIdMap = new Map<string, Types.ObjectId>();

  for (const seed of BRAND_SEEDS) {
    const existing = await Brand.findOne({ slug: seed.slug });
    const matchedMedia = findMatchingMediaAsset(mediaAssets, seed.slug);

    if (!existing) {
      const payload: Partial<IBrand> = {
        name: seed.name,
        slug: seed.slug,
        country: seed.country,
        description: seed.description,
        logoUrl: matchedMedia?.url || seed.logoUrl,
        logoPublicId: matchedMedia?.publicId || '',
        featured: seed.featured,
      };
      await new Brand(payload).validate();
      const created = await Brand.findOneAndUpdate(
        { slug: seed.slug },
        { $setOnInsert: payload },
        { upsert: true, new: true, runValidators: true }
      );
      if (!created) throw new Error(`Failed to upsert brand ${seed.slug}`);
      brandIdMap.set(seed.slug, created._id);
      bumpCounter(counter, 'created');
      continue;
    }

    brandIdMap.set(seed.slug, existing._id);
    const updates: Partial<IBrand> = {};
    if (existing.name !== seed.name) updates.name = seed.name;
    if ((existing.country || '') !== seed.country) updates.country = seed.country;
    if ((existing.description || '') !== seed.description) updates.description = seed.description;
    if (existing.featured !== seed.featured) updates.featured = seed.featured;
    if (!existing.logoUrl) {
      updates.logoUrl = matchedMedia?.url || seed.logoUrl;
      updates.logoPublicId = matchedMedia?.publicId || '';
    }

    if (Object.keys(updates).length > 0) {
      await Brand.updateOne({ _id: existing._id }, { $set: updates }, { runValidators: true });
      bumpCounter(counter, 'updated');
    } else {
      bumpCounter(counter, 'skipped');
    }
  }

  return brandIdMap;
}

async function seedCategories(counter: Counter): Promise<Map<string, Types.ObjectId>> {
  const categoryIdMap = new Map<string, Types.ObjectId>();

  for (const seed of CATEGORY_SEEDS) {
    const existing = await Category.findOne({ slug: seed.slug });
    if (!existing) {
      const payload: Partial<ICategory> = {
        name: seed.name,
        slug: seed.slug,
        description: seed.description,
        scope: seed.scope,
      };
      await new Category(payload).validate();
      const created = await Category.findOneAndUpdate(
        { slug: seed.slug },
        { $setOnInsert: payload },
        { upsert: true, new: true, runValidators: true }
      );
      if (!created) throw new Error(`Failed to upsert category ${seed.slug}`);
      categoryIdMap.set(seed.slug, created._id);
      bumpCounter(counter, 'created');
      continue;
    }

    categoryIdMap.set(seed.slug, existing._id);
    const updates: Partial<ICategory> = {};
    if (existing.name !== seed.name) updates.name = seed.name;
    if ((existing.description || '') !== seed.description) updates.description = seed.description;
    if (existing.scope !== seed.scope) updates.scope = seed.scope;

    if (Object.keys(updates).length > 0) {
      await Category.updateOne({ _id: existing._id }, { $set: updates }, { runValidators: true });
      bumpCounter(counter, 'updated');
    } else {
      bumpCounter(counter, 'skipped');
    }
  }

  return categoryIdMap;
}

async function seedTags(counter: Counter): Promise<Map<string, Types.ObjectId>> {
  const tagIdMap = new Map<string, Types.ObjectId>();

  for (const seed of TAG_SEEDS) {
    const existing = await Tag.findOne({ slug: seed.slug });
    if (!existing) {
      const payload: Partial<ITag> = {
        name: seed.name,
        slug: seed.slug,
        description: seed.description,
      };
      await new Tag(payload).validate();
      const created = await Tag.findOneAndUpdate(
        { slug: seed.slug },
        { $setOnInsert: payload },
        { upsert: true, new: true, runValidators: true }
      );
      if (!created) throw new Error(`Failed to upsert tag ${seed.slug}`);
      tagIdMap.set(seed.slug, created._id);
      bumpCounter(counter, 'created');
      continue;
    }

    tagIdMap.set(seed.slug, existing._id);
    const updates: Partial<ITag> = {};
    if (existing.name !== seed.name) updates.name = seed.name;
    if ((existing.description || '') !== seed.description) updates.description = seed.description;

    if (Object.keys(updates).length > 0) {
      await Tag.updateOne({ _id: existing._id }, { $set: updates }, { runValidators: true });
      bumpCounter(counter, 'updated');
    } else {
      bumpCounter(counter, 'skipped');
    }
  }

  return tagIdMap;
}

function normalizeVariantsForInsert(variants: SmartphoneVariant[]) {
  return variants.map((v) => ({
    sku: v.sku || '',
    ram: v.ram,
    storage: v.storage,
    color: v.color || '',
    availability: v.availability,
    prices: (v.prices || []).map((p) => ({
      market: p.market,
      currency: p.currency,
      amount: p.amount,
      ...(p.url ? { url: p.url } : {}),
      lastUpdated: new Date(p.lastUpdated),
    })),
    updatedAt: new Date(),
  }));
}

async function seedSmartphones(
  brandIdMap: Map<string, Types.ObjectId>,
  mediaAssets: IMediaAsset[],
  counter: Counter
): Promise<Map<string, Types.ObjectId>> {
  const phoneIdMap = new Map<string, Types.ObjectId>();

  for (const seed of PHONE_SEEDS) {
    const brandId = brandIdMap.get(seed.brandSlug);
    if (!brandId) {
      throw new Error(`Missing brand ObjectId for ${seed.brandSlug}`);
    }

    const existing = await Smartphone.findOne({ slug: seed.slug });
    const matchedMedia = findMatchingMediaAsset(mediaAssets, seed.slug);

    if (!existing) {
      const resolvedThumbnailUrl = matchedMedia?.url || seed.thumbnailUrl;
      const payload: Partial<ISmartphone> = {
        name: seed.name,
        slug: seed.slug,
        brandId,
        releaseYear: seed.releaseYear,
        releasedAt: seed.releasedAt,
        announcementSummary: seed.announcementSummary,
        availabilityStatus: seed.availabilityStatus,
        thumbnailUrl: resolvedThumbnailUrl,
        thumbnailPublicId: matchedMedia?.publicId || '',
        gallery: resolvedThumbnailUrl
          ? [{ url: resolvedThumbnailUrl, caption: seed.name }]
          : [],
        ramOptions: seed.ramOptions,
        storageOptions: seed.storageOptions,
        colorOptions: seed.colorOptions,
        variants: normalizeVariantsForInsert(seed.variants),
        specs: seed.specs,
        highlights: seed.highlights,
        featured: seed.featured,
        status: seed.status,
        viewCount: 0,
        compareCount: 0,
      };
      await new Smartphone(payload).validate();
      const created = await Smartphone.findOneAndUpdate(
        { slug: seed.slug },
        { $setOnInsert: payload },
        { upsert: true, new: true, runValidators: true }
      );
      if (!created) throw new Error(`Failed to upsert smartphone ${seed.slug}`);
      phoneIdMap.set(seed.slug, created._id);
      bumpCounter(counter, 'created');
      continue;
    }

    phoneIdMap.set(seed.slug, existing._id);
    const updates: Record<string, unknown> = {};

    if (existing.name !== seed.name) updates.name = seed.name;
    if (String(existing.brandId) !== String(brandId)) updates.brandId = brandId;
    if (existing.releaseYear !== seed.releaseYear) updates.releaseYear = seed.releaseYear;
    if ((existing.releasedAt || '') !== seed.releasedAt) updates.releasedAt = seed.releasedAt;
    if ((existing.announcementSummary || '') !== seed.announcementSummary) {
      updates.announcementSummary = seed.announcementSummary;
    }
    if (existing.availabilityStatus !== seed.availabilityStatus) {
      updates.availabilityStatus = seed.availabilityStatus;
    }
    if (existing.featured !== seed.featured) updates.featured = seed.featured;
    if (existing.status !== seed.status) updates.status = seed.status;
    if (!existing.thumbnailUrl) {
      const resolvedThumbnailUrl = matchedMedia?.url || seed.thumbnailUrl;
      updates.thumbnailUrl = resolvedThumbnailUrl;
      updates.thumbnailPublicId = matchedMedia?.publicId || '';
      if (!existing.gallery || existing.gallery.length === 0) {
        updates.gallery = [{ url: resolvedThumbnailUrl, caption: seed.name }];
      }
    }
    const hasNonPkrVariantPrices = (existing.variants || []).some((v) =>
      (v.prices || []).some((p) => (p.currency || '').toUpperCase() !== 'PKR')
    );
    if (!existing.variants || existing.variants.length === 0 || hasNonPkrVariantPrices) {
      updates.variants = normalizeVariantsForInsert(seed.variants);
    }

    if (Object.keys(updates).length > 0) {
      await Smartphone.updateOne({ _id: existing._id }, { $set: updates }, { runValidators: true });
      bumpCounter(counter, 'updated');
    } else {
      bumpCounter(counter, 'skipped');
    }
  }

  return phoneIdMap;
}

async function seedArticles(
  categoryIdMap: Map<string, Types.ObjectId>,
  tagIdMap: Map<string, Types.ObjectId>,
  phoneIdMap: Map<string, Types.ObjectId>,
  mediaAssets: IMediaAsset[],
  counter: Counter
): Promise<void> {
  for (const seed of ARTICLE_SEEDS) {
    const categoryId = categoryIdMap.get(seed.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category ObjectId for ${seed.categorySlug}`);
    }
    const tagIds = seed.tagSlugs
      .map((s) => tagIdMap.get(s))
      .filter((id): id is Types.ObjectId => Boolean(id));
    const linkedPhoneIds = seed.linkedPhoneSlugs
      .map((s) => phoneIdMap.get(s))
      .filter((id): id is Types.ObjectId => Boolean(id));

    const existing = await NewsArticle.findOne({ slug: seed.slug });
    const matchedMedia = findMatchingMediaAsset(mediaAssets, seed.slug);

    if (!existing) {
      const payload: Partial<INewsArticle> = {
        title: seed.title,
        slug: seed.slug,
        categoryId,
        tagIds,
        linkedPhoneIds,
        authorName: seed.authorName,
        readTimeMinutes: seed.readTimeMinutes,
        coverImageUrl: matchedMedia?.url || seed.coverImageUrl,
        coverImagePublicId: matchedMedia?.publicId || '',
        excerpt: seed.excerpt,
        body: seed.body,
        featured: seed.featured,
        status: seed.status,
        publishedAt: seed.publishedAt,
      };
      await new NewsArticle(payload).validate();
      const created = await NewsArticle.findOneAndUpdate(
        { slug: seed.slug },
        { $setOnInsert: payload },
        { upsert: true, new: true, runValidators: true }
      );
      if (!created) throw new Error(`Failed to upsert article ${seed.slug}`);
      bumpCounter(counter, 'created');
      continue;
    }

    const updates: Record<string, unknown> = {};
    if (existing.title !== seed.title) updates.title = seed.title;
    if (String(existing.categoryId || '') !== String(categoryId)) {
      updates.categoryId = categoryId;
    }
    if (existing.excerpt !== seed.excerpt) updates.excerpt = seed.excerpt;
    if (existing.body !== seed.body) updates.body = seed.body;
    if (existing.featured !== seed.featured) updates.featured = seed.featured;
    if (existing.status !== seed.status) updates.status = seed.status;
    if (!existing.coverImageUrl) {
      updates.coverImageUrl = matchedMedia?.url || seed.coverImageUrl;
      updates.coverImagePublicId = matchedMedia?.publicId || '';
    }

    const existingTagKey = (existing.tagIds || []).map(String).sort().join(',');
    const targetTagKey = tagIds.map(String).sort().join(',');
    if (existingTagKey !== targetTagKey) updates.tagIds = tagIds;

    const existingPhoneKey = (existing.linkedPhoneIds || []).map(String).sort().join(',');
    const targetPhoneKey = linkedPhoneIds.map(String).sort().join(',');
    if (existingPhoneKey !== targetPhoneKey) updates.linkedPhoneIds = linkedPhoneIds;

    if (Object.keys(updates).length > 0) {
      await NewsArticle.updateOne(
        { _id: existing._id },
        { $set: updates },
        { runValidators: true }
      );
      bumpCounter(counter, 'updated');
    } else {
      bumpCounter(counter, 'skipped');
    }
  }
}

export async function runSeed(options: { closeConnection?: boolean } = {}): Promise<{
  summary: SeedSummary;
  missingMedia: {
    brandsMissingLogo: number;
    phonesMissingThumb: number;
    articlesMissingCover: number;
  };
}> {
  const { closeConnection = true } = options;
  validateSeedDataset();

  const summary: SeedSummary = {
    brands: { created: 0, updated: 0, skipped: 0 },
    categories: { created: 0, updated: 0, skipped: 0 },
    tags: { created: 0, updated: 0, skipped: 0 },
    smartphones: { created: 0, updated: 0, skipped: 0 },
    articles: { created: 0, updated: 0, skipped: 0 },
  };

  try {
    console.log('Connecting to MongoDB via NEXARENA connection utility...');
    await requireDB();
    console.log('MongoDB connection established.');

    const mediaAssets = await MediaAsset.find().sort({ createdAt: 1 }).lean();
    console.log(`Found ${mediaAssets.length} existing Cloudinary MediaAsset record(s).`);

    const brandIdMap = await seedBrands(mediaAssets, summary.brands);
    const categoryIdMap = await seedCategories(summary.categories);
    const tagIdMap = await seedTags(summary.tags);
    const phoneIdMap = await seedSmartphones(brandIdMap, mediaAssets, summary.smartphones);
    await seedArticles(categoryIdMap, tagIdMap, phoneIdMap, mediaAssets, summary.articles);

    console.log('\n=== NEXARENA Initial Seed Summary ===');
    console.table(summary);

    const [phonesMissingThumb, articlesMissingCover, brandsMissingLogo] = await Promise.all([
      Smartphone.countDocuments({ slug: { $in: PHONE_SEEDS.map((p) => p.slug) }, thumbnailUrl: '' }),
      NewsArticle.countDocuments({ slug: { $in: ARTICLE_SEEDS.map((a) => a.slug) }, coverImageUrl: '' }),
      Brand.countDocuments({ slug: { $in: BRAND_SEEDS.map((b) => b.slug) }, logoUrl: '' }),
    ]);

    if (phonesMissingThumb > 0 || articlesMissingCover > 0 || brandsMissingLogo > 0) {
      console.log(
        `\nMedia note: ${brandsMissingLogo} brand logo(s), ${phonesMissingThumb} smartphone thumbnail(s), and ${articlesMissingCover} article cover image(s) still have empty image URLs.`
      );
    }

    return {
      summary,
      missingMedia: {
        brandsMissingLogo,
        phonesMissingThumb,
        articlesMissingCover,
      },
    };
  } finally {
    if (closeConnection && mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log('MongoDB connection closed cleanly.');
    }
  }
}

const executedScript = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (
  executedScript.endsWith('seed-initial-data.ts') ||
  executedScript.endsWith('seed-initial-data.js')
) {
  runSeed({ closeConnection: true }).catch((err) => {
    console.error('Seed failed:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  });
}
