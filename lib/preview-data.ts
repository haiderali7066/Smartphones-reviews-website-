import type {
  BrandDTO,
  CategoryDTO,
  NewsArticleDTO,
  ReviewDTO,
  SiteSettingsDTO,
  SmartphoneDTO,
  TagDTO,
} from './types';

export const PREVIEW_BRANDS: BrandDTO[] = [
  {
    _id: 'preview-brand-aether',
    name: 'Aether Mobile',
    slug: 'aether-mobile',
    country: 'United States',
    description:
      'Industrial titanium flagships and computational periscope optics engineered in San Jose.',
    featured: true,
    phoneCount: 2,
  },
  {
    _id: 'preview-brand-nordic',
    name: 'Nordic Silicon',
    slug: 'nordic-silicon',
    country: 'Sweden',
    description:
      'Minimalist ceramic and anodized aluminum handsets tuned for clean software longevity.',
    featured: true,
    phoneCount: 1,
  },
  {
    _id: 'preview-brand-solaris',
    name: 'Solaris Electronics',
    slug: 'solaris-electronics',
    country: 'South Korea',
    description:
      'High-brightness LTPO OLED displays and silicon-carbon endurance smartphones.',
    featured: true,
    phoneCount: 1,
  },
];

export const PREVIEW_CATEGORIES: CategoryDTO[] = [
  {
    _id: 'preview-cat-flagships',
    name: 'Flagship Reviews',
    slug: 'flagship-reviews',
    description: 'In-depth laboratory evaluations of top-tier smartphones.',
    scope: 'review',
    reviewCount: 2,
    newsCount: 0,
  },
  {
    _id: 'preview-cat-camera-lab',
    name: 'Camera Lab',
    slug: 'camera-lab',
    description: 'Optical bench testing, periscope zoom analysis, and RAW sensor reviews.',
    scope: 'both',
    reviewCount: 1,
    newsCount: 1,
  },
  {
    _id: 'preview-cat-silicon',
    name: 'Silicon & Hardware',
    slug: 'silicon-hardware',
    description: 'Mobile SoC architecture, foundry process nodes, and thermal engineering.',
    scope: 'news',
    reviewCount: 0,
    newsCount: 2,
  },
];

export const PREVIEW_TAGS: TagDTO[] = [
  { _id: 'preview-tag-titanium', name: 'Titanium', slug: 'titanium' },
  { _id: 'preview-tag-periscope', name: 'Periscope 5x', slug: 'periscope-5x' },
  { _id: 'preview-tag-ltpo', name: 'LTPO OLED', slug: 'ltpo-oled' },
  { _id: 'preview-tag-3nm', name: '3nm Silicon', slug: '3nm-silicon' },
  { _id: 'preview-tag-silicon-carbon', name: 'Silicon-Carbon Battery', slug: 'silicon-carbon-battery' },
];

export const PREVIEW_PHONES: SmartphoneDTO[] = [
  {
    _id: 'preview-phone-aether-x1',
    name: 'Aether X1 Titanium Ultra',
    slug: 'aether-x1-titanium-ultra',
    brandId: 'preview-brand-aether',
    brandName: 'Aether Mobile',
    brandSlug: 'aether-mobile',
    releaseYear: 2026,
    releasedAt: '2026-02-18',
    announcementSummary:
      'Brushed Grade-5 titanium flagship featuring a dual-periscope 200MP sensor array and 5,800 mAh silicon-carbon cell.',
    availabilityStatus: 'available',
    thumbnailUrl: '/images/hero_flagship_phone_1796399453733.jpg',
    gallery: [
      {
        url: '/images/hero_flagship_phone_1796399453733.jpg',
        caption: 'Brushed Natural Titanium rear camera plateau',
      },
      {
        url: '/images/phone_titan_ultra_1796399452682.jpg',
        caption: 'Obsidian Titanium studio profile',
      },
    ],
    ramOptions: ['12 GB', '16 GB'],
    storageOptions: ['256 GB', '512 GB', '1 TB'],
    colorOptions: [
      { name: 'Natural Titanium', hex: '#B9B4AA' },
      { name: 'Obsidian Titanium', hex: '#27272A' },
    ],
    variants: [
      {
        _id: 'var-aether-x1-256',
        sku: 'AET-X1-12-256',
        ram: '12 GB',
        storage: '256 GB',
        color: 'Natural Titanium',
        availability: 'in_stock',
        prices: [
          { market: 'United States', currency: 'USD', amount: 1199, lastUpdated: '2026-11-28T00:00:00.000Z' },
          { market: 'European Union', currency: 'EUR', amount: 1299, lastUpdated: '2026-11-28T00:00:00.000Z' },
          { market: 'United Kingdom', currency: 'GBP', amount: 1099, lastUpdated: '2026-11-28T00:00:00.000Z' },
        ],
      },
      {
        _id: 'var-aether-x1-512',
        sku: 'AET-X1-16-512',
        ram: '16 GB',
        storage: '512 GB',
        color: 'Natural Titanium',
        availability: 'in_stock',
        prices: [
          { market: 'United States', currency: 'USD', amount: 1349, lastUpdated: '2026-11-28T00:00:00.000Z' },
          { market: 'European Union', currency: 'EUR', amount: 1449, lastUpdated: '2026-11-28T00:00:00.000Z' },
        ],
      },
      {
        _id: 'var-aether-x1-1tb',
        sku: 'AET-X1-16-1TB',
        ram: '16 GB',
        storage: '1 TB',
        color: 'Obsidian Titanium',
        availability: 'preorder',
        prices: [
          { market: 'United States', currency: 'USD', amount: 1549, lastUpdated: '2026-11-28T00:00:00.000Z' },
          { market: 'European Union', currency: 'EUR', amount: 1649, lastUpdated: '2026-11-28T00:00:00.000Z' },
        ],
      },
    ],
    specs: {
      network: {
        technology: 'GSM / CDMA / HSPA / EVDO / LTE / 5G',
        bands5g: 'SA/NSA/Sub6/mmWave (n1, n2, n3, n5, n7, n28, n41, n66, n77, n78, n258, n260)',
        speed: 'HSPA, LTE-A, 5G (up to 7.5 Gbps)',
      },
      launch: { announced: '2026-02-04', released: '2026-02-18' },
      body: {
        dimensions: '162.8 x 77.2 x 8.1 mm',
        weight: '221 g',
        build: 'Gorilla Armor 2 front/back, Grade-5 Titanium frame',
        sim: 'Dual Nano-SIM + Dual eSIM',
        protection: 'IP68 dust/water resistant (up to 2m for 30 min)',
      },
      display: {
        type: 'LTPO AMOLED 2X, 1-120Hz, HDR10+, Dolby Vision',
        size: '6.82 inches',
        resolution: '1440 x 3120 pixels (504 ppi)',
        refreshRate: '120 Hz',
        brightness: '3,200 nits peak',
        protection: 'Corning Gorilla Armor 2 (anti-reflective)',
      },
      platform: {
        os: 'Android 16, AetherOS 4 (7 years OS updates)',
        chipset: 'Snapdragon 8 Elite Gen 2 (3 nm)',
        cpu: 'Octa-core (2x4.47 GHz + 6x3.53 GHz)',
        gpu: 'Adreno 840',
      },
      memory: {
        cardSlot: 'No',
        internalSummary: '256GB 12GB RAM, 512GB 16GB RAM, 1TB 16GB RAM',
        storageType: 'UFS 4.1',
      },
      mainCamera: {
        modules:
          '50 MP, f/1.4 (1-inch, OIS) + 200 MP, f/2.5 (5x periscope telephoto, OIS) + 50 MP, f/1.9 (ultrawide)',
        features: 'Laser AF, Dual-LED flash, 14-bit DNG RAW, Leica/Zeiss-grade T* coating',
        video: '8K@30fps, 4K@30/60/120fps, 10-bit Log HDR',
      },
      selfieCamera: {
        modules: '32 MP, f/2.0, 22mm (wide), AF',
        features: 'HDR, Panorama',
        video: '4K@60fps',
      },
      sound: { loudspeaker: 'Stereo speakers (24-bit/192kHz)', jack35mm: 'No' },
      comms: {
        wlan: 'Wi-Fi 7 (802.11 a/b/g/n/ac/6e/7), tri-band',
        bluetooth: '5.4, aptX Lossless, LE Audio',
        positioning: 'Dual-band GPS, GLONASS, BDS, GALILEO',
        nfc: 'Yes',
        usb: 'USB Type-C 3.2 Gen 2, DisplayPort 1.4',
      },
      features: {
        sensors: 'Ultrasonic under-display fingerprint, accelerometer, gyro, barometer, UWB',
        extra: 'Satellite SOS & two-way messaging',
      },
      battery: {
        type: 'Si/C Li-Ion 5800 mAh',
        capacityMah: 5800,
        charging: '80W wired (100% in 31 min), 50W wireless, 10W reverse wireless',
      },
      misc: { models: 'AET-X1-US, AET-X1-EU', sar: '0.92 W/kg (head)' },
    },
    highlights: {
      display: '6.82" LTPO AMOLED · 3200 nits',
      chipset: 'Snapdragon 8 Elite Gen 2 (3nm)',
      camera: '200MP 5x Periscope + 1" Main',
      battery: '5800 mAh · 80W Wired / 50W Wireless',
    },
    featured: true,
    status: 'published',
    viewCount: 18420,
    compareCount: 4120,
    isPreviewSample: true,
  },
  {
    _id: 'preview-phone-aether-one',
    name: 'Aether One Porcelain Pro',
    slug: 'aether-one-porcelain-pro',
    brandId: 'preview-brand-aether',
    brandName: 'Aether Mobile',
    brandSlug: 'aether-mobile',
    releaseYear: 2026,
    releasedAt: '2026-04-10',
    announcementSummary:
      'Compact ceramic-backed computational photography flagship with brushed aluminum camera visor.',
    availabilityStatus: 'available',
    thumbnailUrl: '/images/phone_porcelain_pro_1796399452812.jpg',
    gallery: [
      {
        url: '/images/phone_porcelain_pro_1796399452812.jpg',
        caption: 'Porcelain White ceramic finish',
      },
    ],
    ramOptions: ['12 GB'],
    storageOptions: ['128 GB', '256 GB', '512 GB'],
    colorOptions: [
      { name: 'Porcelain White', hex: '#F4F1EA' },
      { name: 'Slate Mist', hex: '#94A3B8' },
    ],
    variants: [
      {
        _id: 'var-one-128',
        sku: 'AET-ONE-12-128',
        ram: '12 GB',
        storage: '128 GB',
        color: 'Porcelain White',
        availability: 'in_stock',
        prices: [
          { market: 'United States', currency: 'USD', amount: 899, lastUpdated: '2026-11-20T00:00:00.000Z' },
          { market: 'European Union', currency: 'EUR', amount: 949, lastUpdated: '2026-11-20T00:00:00.000Z' },
        ],
      },
      {
        _id: 'var-one-256',
        sku: 'AET-ONE-12-256',
        ram: '12 GB',
        storage: '256 GB',
        color: 'Porcelain White',
        availability: 'in_stock',
        prices: [
          { market: 'United States', currency: 'USD', amount: 999, lastUpdated: '2026-11-20T00:00:00.000Z' },
          { market: 'European Union', currency: 'EUR', amount: 1049, lastUpdated: '2026-11-20T00:00:00.000Z' },
        ],
      },
    ],
    specs: {
      network: {
        technology: 'GSM / HSPA / LTE / 5G',
        bands5g: 'SA/NSA/Sub6 (n1, n3, n7, n28, n41, n77, n78)',
        speed: 'HSPA, LTE-A, 5G',
      },
      launch: { announced: '2026-03-28', released: '2026-04-10' },
      body: {
        dimensions: '152.4 x 71.8 x 8.3 mm',
        weight: '194 g',
        build: 'Porcelain ceramic back, recycled aluminum frame',
        sim: 'Nano-SIM + eSIM',
        protection: 'IP68 water/dust resistant',
      },
      display: {
        type: 'LTPO OLED, 1-120Hz, HDR10+',
        size: '6.30 inches',
        resolution: '1280 x 2856 pixels (495 ppi)',
        refreshRate: '120 Hz',
        brightness: '2,800 nits peak',
        protection: 'Gorilla Glass Victus 2',
      },
      platform: {
        os: 'Android 16 (7 years updates)',
        chipset: 'Tensor Core T5 (3 nm)',
        cpu: 'Octa-core (1x3.8 GHz + 3x3.1 GHz + 4x2.2 GHz)',
        gpu: 'Immortalis-G925',
      },
      memory: {
        cardSlot: 'No',
        internalSummary: '128GB 12GB RAM, 256GB 12GB RAM, 512GB 12GB RAM',
        storageType: 'UFS 4.0',
      },
      mainCamera: {
        modules: '50 MP, f/1.6 (wide, OIS) + 48 MP, f/2.8 (5x telephoto, OIS) + 48 MP (ultrawide)',
        features: 'Multi-zone Laser AF, Spectral flicker sensor',
        video: '4K@60fps, 10-bit HDR',
      },
      selfieCamera: {
        modules: '42 MP, f/2.2 (ultrawide AF)',
        video: '4K@60fps',
      },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'No' },
      comms: {
        wlan: 'Wi-Fi 7, dual-band',
        bluetooth: '5.4, A2DP, LE',
        nfc: 'Yes',
        usb: 'USB Type-C 3.2',
      },
      features: {
        sensors: 'Ultrasonic fingerprint, thermometer, barometer, UWB',
      },
      battery: {
        type: 'Li-Ion 5050 mAh',
        capacityMah: 5050,
        charging: '45W wired, 23W wireless',
      },
    },
    highlights: {
      display: '6.30" Compact LTPO OLED · 2800 nits',
      chipset: 'Tensor Core T5 (3nm)',
      camera: '50MP Main + 48MP 5x Telephoto',
      battery: '5050 mAh · 45W Wired',
    },
    featured: true,
    status: 'published',
    viewCount: 12190,
    compareCount: 2890,
    isPreviewSample: true,
  },
  {
    _id: 'preview-phone-nordic-air',
    name: 'Nordic Air Emerald 14',
    slug: 'nordic-air-emerald-14',
    brandId: 'preview-brand-nordic',
    brandName: 'Nordic Silicon',
    brandSlug: 'nordic-silicon',
    releaseYear: 2026,
    releasedAt: '2026-06-02',
    announcementSummary:
      'Featherweight anodized aluminum mid-flagship prioritizing two-day endurance and repairability.',
    availabilityStatus: 'available',
    thumbnailUrl: '/images/phone_emerald_air_1796399452513.jpg',
    gallery: [
      {
        url: '/images/phone_emerald_air_1796399452513.jpg',
        caption: 'Forest Emerald glass & silver edge chassis',
      },
    ],
    ramOptions: ['8 GB', '12 GB'],
    storageOptions: ['256 GB', '512 GB'],
    colorOptions: [
      { name: 'Forest Emerald', hex: '#14532D' },
      { name: 'Brushed Silver', hex: '#D4D4D8' },
    ],
    variants: [
      {
        _id: 'var-nordic-256',
        sku: 'NRD-14-8-256',
        ram: '8 GB',
        storage: '256 GB',
        color: 'Forest Emerald',
        availability: 'in_stock',
        prices: [
          { market: 'European Union', currency: 'EUR', amount: 699, lastUpdated: '2026-11-15T00:00:00.000Z' },
          { market: 'United States', currency: 'USD', amount: 679, lastUpdated: '2026-11-15T00:00:00.000Z' },
        ],
      },
      {
        _id: 'var-nordic-512',
        sku: 'NRD-14-12-512',
        ram: '12 GB',
        storage: '512 GB',
        color: 'Forest Emerald',
        availability: 'out_of_stock',
        prices: [
          { market: 'European Union', currency: 'EUR', amount: 799, lastUpdated: '2026-11-15T00:00:00.000Z' },
          { market: 'United States', currency: 'USD', amount: 779, lastUpdated: '2026-11-15T00:00:00.000Z' },
        ],
      },
    ],
    specs: {
      network: { technology: 'GSM / HSPA / LTE / 5G' },
      launch: { announced: '2026-05-18', released: '2026-06-02' },
      body: {
        dimensions: '158.9 x 74.1 x 7.4 mm',
        weight: '176 g',
        build: 'Anodized aluminum unibody, Gorilla Glass 7i',
        sim: 'Dual Nano-SIM + eSIM',
        protection: 'IP67 dust/water resistant',
      },
      display: {
        type: 'AMOLED, 120Hz, HDR10+',
        size: '6.55 inches',
        resolution: '1220 x 2712 pixels (453 ppi)',
        refreshRate: '120 Hz',
        brightness: '2,200 nits peak',
      },
      platform: {
        os: 'Android 16 (Clean Edition)',
        chipset: 'Snapdragon 7+ Gen 4 (4 nm)',
        cpu: 'Octa-core (1x2.9 GHz + 4x2.6 GHz + 3x1.9 GHz)',
        gpu: 'Adreno 735',
      },
      memory: {
        cardSlot: 'microSDXC (shared SIM slot)',
        internalSummary: '256GB 8GB RAM, 512GB 12GB RAM',
        storageType: 'UFS 3.1',
      },
      mainCamera: {
        modules: '50 MP, f/1.8 (OIS) + 12 MP (ultrawide)',
        video: '4K@30/60fps',
      },
      selfieCamera: {
        modules: '16 MP, f/2.2',
        video: '1080p@60fps',
      },
      sound: { loudspeaker: 'Stereo speakers', jack35mm: 'Yes (24-bit DAC)' },
      comms: { wlan: 'Wi-Fi 6E', bluetooth: '5.3', nfc: 'Yes', usb: 'USB Type-C 2.0' },
      battery: {
        type: 'Si/C Li-Ion 6200 mAh',
        capacityMah: 6200,
        charging: '65W wired',
      },
    },
    highlights: {
      display: '6.55" Flat AMOLED · 120Hz',
      chipset: 'Snapdragon 7+ Gen 4 (4nm)',
      camera: '50MP OIS + 12MP Ultrawide',
      battery: '6200 mAh · 3.5mm Audio Jack',
    },
    featured: false,
    status: 'published',
    viewCount: 8450,
    compareCount: 1740,
    isPreviewSample: true,
  },
  {
    _id: 'preview-phone-solaris-v9',
    name: 'Solaris V9 Obsidian',
    slug: 'solaris-v9-obsidian',
    brandId: 'preview-brand-solaris',
    brandName: 'Solaris Electronics',
    brandSlug: 'solaris-electronics',
    releaseYear: 2026,
    releasedAt: '2026-08-12',
    announcementSummary:
      'Creator-focused OLED powerhouse featuring hardware variable aperture and sustained vapor-chamber cooling.',
    availabilityStatus: 'available',
    thumbnailUrl: '/images/phone_titan_ultra_1796399452682.jpg',
    gallery: [
      {
        url: '/images/phone_titan_ultra_1796399452682.jpg',
        caption: 'Matte Obsidian rear chassis',
      },
    ],
    ramOptions: ['16 GB', '24 GB'],
    storageOptions: ['512 GB', '1 TB'],
    colorOptions: [{ name: 'Matte Obsidian', hex: '#18181B' }],
    variants: [
      {
        _id: 'var-solaris-512',
        sku: 'SOL-V9-16-512',
        ram: '16 GB',
        storage: '512 GB',
        color: 'Matte Obsidian',
        availability: 'in_stock',
        prices: [
          { market: 'United States', currency: 'USD', amount: 1099, lastUpdated: '2026-11-25T00:00:00.000Z' },
          { market: 'South Korea', currency: 'KRW', amount: 1490000, lastUpdated: '2026-11-25T00:00:00.000Z' },
        ],
      },
    ],
    specs: {
      network: { technology: 'GSM / HSPA / LTE / 5G', bands5g: 'Global 5G SA/NSA' },
      launch: { announced: '2026-08-01', released: '2026-08-12' },
      body: {
        dimensions: '163.5 x 76.8 x 8.5 mm',
        weight: '226 g',
        build: 'Matte textured glass, titanium alloy mid-frame',
        protection: 'IP68/IP69',
      },
      display: {
        type: 'M14 LTPO OLED, 1-144Hz, 2160Hz PWM dimming',
        size: '6.85 inches',
        resolution: '1440 x 3200 pixels',
        refreshRate: '144 Hz',
        brightness: '3,500 nits peak',
      },
      platform: {
        os: 'Android 16, Solaris UI 7',
        chipset: 'Dimensity 9500 (3 nm)',
        cpu: 'Octa-core All-Big-Core',
        gpu: 'Immortalis-G950 MC12',
      },
      memory: {
        cardSlot: 'No',
        internalSummary: '512GB 16GB RAM, 1TB 24GB RAM',
        storageType: 'UFS 4.1',
      },
      mainCamera: {
        modules: '50 MP f/1.4-f/4.0 variable aperture + 50 MP 3.5x periscope + 50 MP ultrawide',
        video: '8K@30fps, 4K@120fps ProRes Log',
      },
      battery: {
        type: 'Si/C Li-Ion 6000 mAh',
        capacityMah: 6000,
        charging: '100W wired, 50W wireless',
      },
    },
    highlights: {
      display: '6.85" 144Hz LTPO OLED · 3500 nits',
      chipset: 'Dimensity 9500 (3nm)',
      camera: 'Variable Aperture 50MP Triple Array',
      battery: '6000 mAh · 100W Wired',
    },
    featured: true,
    status: 'published',
    viewCount: 10940,
    compareCount: 2310,
    isPreviewSample: true,
  },
];

export const PREVIEW_REVIEWS: ReviewDTO[] = [
  {
    _id: 'preview-rev-aether-x1',
    title: 'Aether X1 Titanium Ultra Review: Benchmarked Endurance Meets Periscope Precision',
    slug: 'aether-x1-titanium-ultra-review',
    subtitle: 'Six weeks of optical bench testing, thermal stress loops, and daily carry in natural titanium.',
    smartphoneId: 'preview-phone-aether-x1',
    smartphoneName: 'Aether X1 Titanium Ultra',
    smartphoneSlug: 'aether-x1-titanium-ultra',
    categoryId: 'preview-cat-flagships',
    categoryName: 'Flagship Reviews',
    categorySlug: 'flagship-reviews',
    tagIds: ['preview-tag-titanium', 'preview-tag-periscope', 'preview-tag-silicon-carbon'],
    tags: [
      { _id: 'preview-tag-titanium', name: 'Titanium', slug: 'titanium' },
      { _id: 'preview-tag-periscope', name: 'Periscope 5x', slug: 'periscope-5x' },
      { _id: 'preview-tag-silicon-carbon', name: 'Silicon-Carbon Battery', slug: 'silicon-carbon-battery' },
    ],
    authorName: 'Elena Vance',
    readTimeMinutes: 11,
    coverImageUrl: '/images/hero_flagship_phone_1796399453733.jpg',
    excerpt:
      'Aether Mobile pairs a 5,800 mAh silicon-carbon battery with anti-reflective Gorilla Armor glass and a genuinely useful 200MP 5x telephoto.',
    sections: [
      {
        heading: 'Industrial Design & Anti-Reflective Display',
        content:
          'Unlike glossy titanium frames that collect smudges within minutes, the brushed Grade-5 finish on the Aether X1 Titanium Ultra resists micro-abrasions and balances evenly in the palm. Out in direct midday sun, the anti-reflective coating cuts mirror glare by roughly half compared with conventional OLED flagships, keeping 120Hz scrolling crisp without cranking brightness to thermal limits.',
      },
      {
        heading: 'Camera Lab Results & 5x Periscope Optics',
        content:
          'On our laboratory resolution chart, the 200MP 5x periscope retains legible fine typography up to 10x hybrid crop thanks to aggressive optical stabilization and clean 14-bit DNG pipelines. Skin tones avoid artificial sharpening halos, though low-light ultrawide shots still trail the massive 1-inch primary sensor by nearly two stops.',
      },
      {
        heading: 'Sustained Silicon Thermals & Two-Day Battery',
        content:
          'In 20-minute sustained GPU stress runs, Snapdragon 8 Elite Gen 2 held 89% of peak frame stability while chassis skin temperature stayed below 41°C. Combined with the dense 5,800 mAh silicon-carbon cell, mixed 5G and camera use routinely stretched past 38 hours between 80W charges.',
      },
    ],
    scores: {
      display: 9.6,
      performance: 9.5,
      camera: 9.4,
      battery: 9.5,
      design: 9.3,
      software: 8.9,
    },
    overallScore: 9.4,
    pros: [
      'Class-leading anti-reflective 6.82-inch LTPO panel',
      '5,800 mAh silicon-carbon battery easily clears 1.5 to 2 days',
      'Sharp 200MP 5x periscope with natural 14-bit RAW rendering',
      'Seven years of guaranteed OS and security updates',
    ],
    cons: [
      '221g chassis remains hefty for one-handed typing',
      '1 TB Obsidian variant commands a steep $1,549 premium',
      'No microSD expansion slot',
    ],
    verdict:
      'The Aether X1 Titanium Ultra sets the 2026 benchmark for outdoor display legibility, multi-day battery density, and long-range telephoto clarity.',
    featured: true,
    status: 'published',
    publishedAt: '2026-11-18T10:00:00.000Z',
    isPreviewSample: true,
  },
  {
    _id: 'preview-rev-aether-one',
    title: 'Aether One Porcelain Pro Review: The Rare Compact Camera Flagship',
    slug: 'aether-one-porcelain-pro-review',
    subtitle: 'Proving a 6.3-inch chassis no longer requires sacrificing a true 5x optical telephoto.',
    smartphoneId: 'preview-phone-aether-one',
    smartphoneName: 'Aether One Porcelain Pro',
    smartphoneSlug: 'aether-one-porcelain-pro',
    categoryId: 'preview-cat-camera-lab',
    categoryName: 'Camera Lab',
    categorySlug: 'camera-lab',
    tagIds: ['preview-tag-periscope', 'preview-tag-ltpo'],
    tags: [
      { _id: 'preview-tag-periscope', name: 'Periscope 5x', slug: 'periscope-5x' },
      { _id: 'preview-tag-ltpo', name: 'LTPO OLED', slug: 'ltpo-oled' },
    ],
    authorName: 'Marcus Chen',
    readTimeMinutes: 9,
    coverImageUrl: '/images/phone_porcelain_pro_1796399452812.jpg',
    excerpt:
      'For buyers fatigued by 6.8-inch slabs, the Porcelain Pro delivers triple flagship cameras in a pocketable 194g ceramic frame.',
    sections: [
      {
        heading: 'Ergonomics Without Optics Compromises',
        content:
          'At 71.8 mm wide, the Porcelain Pro feels genuinely effortless in one hand, while its horizontal aluminum camera bar keeps the phone completely flat on a desk without wobble.',
      },
      {
        heading: 'Computational Color & Charging Speed',
        content:
          'Zero-shutter-lag portrait capture remains unmatched in tricky indoor lighting, though 45W wired charging lags behind silicon-carbon rivals that top up twice as fast.',
      },
    ],
    scores: {
      display: 9.1,
      performance: 8.6,
      camera: 9.5,
      battery: 8.4,
      design: 9.4,
      software: 9.3,
    },
    overallScore: 9.1,
    pros: [
      'Pocketable 6.3-inch ergonomic footprint with zero desk wobble',
      'Full 5x optical telephoto rarely seen at this size',
      'Clean software with instant feature drops',
    ],
    cons: [
      '45W charging takes over an hour to reach 100%',
      'Base 128GB storage feels tight for 4K60 video shooters',
    ],
    verdict:
      'If single-handed comfort and reliable still photography outrank raw gaming benchmarks, the Aether One Porcelain Pro is an easy recommendation.',
    featured: true,
    status: 'published',
    publishedAt: '2026-11-10T09:00:00.000Z',
    isPreviewSample: true,
  },
];

export const PREVIEW_NEWS: NewsArticleDTO[] = [
  {
    _id: 'preview-news-3nm-silicon',
    title: '3nm Mobile Silicon Enters Second Generation With Major Efficiency Gains',
    slug: '3nm-mobile-silicon-second-generation-efficiency',
    categoryId: 'preview-cat-silicon',
    categoryName: 'Silicon & Hardware',
    categorySlug: 'silicon-hardware',
    tagIds: ['preview-tag-3nm', 'preview-tag-ltpo'],
    tags: [
      { _id: 'preview-tag-3nm', name: '3nm Silicon', slug: '3nm-silicon' },
      { _id: 'preview-tag-ltpo', name: 'LTPO OLED', slug: 'ltpo-oled' },
    ],
    linkedPhoneIds: ['preview-phone-aether-x1', 'preview-phone-solaris-v9'],
    linkedPhones: [
      { _id: 'preview-phone-aether-x1', name: 'Aether X1 Titanium Ultra', slug: 'aether-x1-titanium-ultra' },
      { _id: 'preview-phone-solaris-v9', name: 'Solaris V9 Obsidian', slug: 'solaris-v9-obsidian' },
    ],
    authorName: 'NEXARENA Hardware Desk',
    readTimeMinutes: 5,
    coverImageUrl: '/images/news_silicon_chip_1796399454418.jpg',
    excerpt:
      'Updated N3P lithography and wider L2 cache pools cut sustained 4K video encoding power draw by up to 22% across 2026 flagships.',
    body:
      'Second-generation 3nm smartphone processors shipping across late-2026 flagship lineups are prioritizing sustained watt-efficiency over headline single-core clock spikes.\n\nOur thermal bench measurements comparing Snapdragon 8 Elite Gen 2 and Dimensity 9500 show 18% to 22% lower board power during prolonged 4K HDR capture and hardware ray-traced workloads. Paired with higher-density silicon-carbon anodes, manufacturers are finally reversing the multi-year plateau in active screen-on endurance without thickening handset profiles.',
    featured: true,
    status: 'published',
    publishedAt: '2026-11-29T08:30:00.000Z',
    isPreviewSample: true,
  },
  {
    _id: 'preview-news-periscope-bench',
    title: 'Inside the Optical Bench: How 200MP Periscope Modules Reshaped Zoom',
    slug: 'inside-optical-bench-200mp-periscope-modules',
    categoryId: 'preview-cat-camera-lab',
    categoryName: 'Camera Lab',
    categorySlug: 'camera-lab',
    tagIds: ['preview-tag-periscope'],
    tags: [{ _id: 'preview-tag-periscope', name: 'Periscope 5x', slug: 'periscope-5x' }],
    linkedPhoneIds: ['preview-phone-aether-x1'],
    linkedPhones: [
      { _id: 'preview-phone-aether-x1', name: 'Aether X1 Titanium Ultra', slug: 'aether-x1-titanium-ultra' },
    ],
    authorName: 'Elena Vance',
    readTimeMinutes: 6,
    coverImageUrl: '/images/review_camera_lab_1796399453089.jpg',
    excerpt:
      'Larger 1/1.4-inch telephoto sensors paired with folded prism stabilization are eliminating the harsh quality cliff past 5x zoom.',
    body:
      'For years, smartphone telephoto cameras suffered from tiny sensors starved of light past 3x magnification. By folding light paths sideways across floating prism assemblies, 2026 flagship camera modules now fit 1/1.4-inch 200MP sensors inside 8.1mm chassis.\n\nCombined with multi-frame sensor crop at 10x, optical bench test charts confirm near-lossless resolution parity with dedicated bridge optics in daylight.',
    featured: false,
    status: 'published',
    publishedAt: '2026-11-24T14:15:00.000Z',
    isPreviewSample: true,
  },
];

export const PREVIEW_SETTINGS: SiteSettingsDTO = {
  siteTitle: 'NEXARENA',
  tagline: 'Independent smartphone reviews, mobile hardware news, and precision specifications.',
  featuredPhoneSlug: 'aether-x1-titanium-ultra',
  featuredReviewSlug: 'aether-x1-titanium-ultra-review',
  publicRegistrationEnabled: false,
  commentsEnabled: false,
  requireCommentModeration: true,
};
