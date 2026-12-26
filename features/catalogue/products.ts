import type { Product } from './types';

export const COLOR_SWATCHES: Readonly<Record<string, string>> = {
  Oat: '#DDD3C4',
  Charcoal: '#2E2B28',
  Sand: '#C9B9A3',
  Olive: '#6A6957',
  Ivory: '#F3EDE3',
  Espresso: '#46372F',
  Stone: '#B8B0A4',
  Chalk: '#F6F3EE',
  'Warm Sand': '#D4C3AE',
  Slate: '#5D6368',
};

export const PRODUCTS: readonly Product[] = [
  {
    id: 'prod-double-faced-coat',
    slug: 'double-faced-coat',
    name: 'Double-Faced Coat',
    description:
      'A straight-cut, unlined coat with dropped shoulders, notch lapels, and deep welt pockets. Designed to layer cleanly over knitwear without bulk.',
    category: 'Outerwear',
    priceMinor: 48000,
    images: [
      {
        src: '/images/products/double-faced-coat-front.svg',
        alt: 'Double-Faced Coat in Oat, front silhouette',
      },
      {
        src: '/images/products/double-faced-coat-detail.svg',
        alt: 'Double-Faced Coat lapel and pocket study',
      },
    ],
    availableSizes: ['XS', 'S', 'M', 'L'],
    availableColors: ['Oat', 'Charcoal'],
    featured: true,
  },
  {
    id: 'prod-relaxed-trench',
    slug: 'relaxed-trench',
    name: 'Relaxed Trench',
    description:
      'A full-length storm-flap trench with raglan sleeves, a self-tie waist belt, and concealed horn-tone buttons for a quiet, fluid line.',
    category: 'Outerwear',
    priceMinor: 42000,
    images: [
      {
        src: '/images/products/relaxed-trench-front.svg',
        alt: 'Relaxed Trench in Sand, front silhouette',
      },
      {
        src: '/images/products/relaxed-trench-detail.svg',
        alt: 'Relaxed Trench storm flap and belt detail',
      },
    ],
    availableSizes: ['XS', 'S', 'M', 'L'],
    availableColors: ['Sand', 'Olive'],
  },
  {
    id: 'prod-fine-rib-sweater',
    slug: 'fine-rib-sweater',
    name: 'Fine Rib Sweater',
    description:
      'A medium-weight crewneck knit with a neat vertical rib, saddle shoulders, and slightly elongated cuffs that hold their shape through daily wear.',
    category: 'Knitwear',
    priceMinor: 24000,
    images: [
      {
        src: '/images/products/fine-rib-sweater-front.svg',
        alt: 'Fine Rib Sweater in Ivory, front silhouette',
      },
      {
        src: '/images/products/fine-rib-sweater-detail.svg',
        alt: 'Fine Rib Sweater vertical rib texture study',
      },
    ],
    availableSizes: ['XS', 'S', 'M', 'L', 'XL'],
    availableColors: ['Ivory', 'Espresso', 'Charcoal'],
    featured: true,
  },
  {
    id: 'prod-relaxed-cardigan',
    slug: 'relaxed-cardigan',
    name: 'Relaxed Cardigan',
    description:
      'An open-front V-neck cardigan with five tonal buttons, patch pockets, and a soft drape suited to transitional dressing.',
    category: 'Knitwear',
    priceMinor: 26500,
    images: [
      {
        src: '/images/products/relaxed-cardigan-front.svg',
        alt: 'Relaxed Cardigan in Stone, front silhouette',
      },
      {
        src: '/images/products/relaxed-cardigan-detail.svg',
        alt: 'Relaxed Cardigan placket and pocket detail',
      },
    ],
    availableSizes: ['XS', 'S', 'M', 'L'],
    availableColors: ['Stone', 'Charcoal'],
  },
  {
    id: 'prod-poplin-overshirt',
    slug: 'poplin-overshirt',
    name: 'Poplin Overshirt',
    description:
      'A crisp, generously proportioned button-down with a clean chest pocket, curved hem, and single-pleat cuffs.',
    category: 'Shirting',
    priceMinor: 18500,
    images: [
      {
        src: '/images/products/poplin-overshirt-front.svg',
        alt: 'Poplin Overshirt in Chalk, front silhouette',
      },
      {
        src: '/images/products/poplin-overshirt-detail.svg',
        alt: 'Poplin Overshirt collar and cuff detail',
      },
    ],
    availableSizes: ['XS', 'S', 'M', 'L', 'XL'],
    availableColors: ['Chalk', 'Warm Sand'],
    featured: true,
  },
  {
    id: 'prod-band-collar-shirt',
    slug: 'band-collar-shirt',
    name: 'Band Collar Shirt',
    description:
      'A minimal collarless shirt with a concealed front placket and relaxed fit, cut to sit cleanly untucked or layered under tailoring.',
    category: 'Shirting',
    priceMinor: 16500,
    images: [
      {
        src: '/images/products/band-collar-shirt-front.svg',
        alt: 'Band Collar Shirt in Ivory, front silhouette',
      },
      {
        src: '/images/products/band-collar-shirt-detail.svg',
        alt: 'Band Collar Shirt neckline and placket study',
      },
    ],
    availableSizes: ['XS', 'S', 'M', 'L'],
    availableColors: ['Ivory', 'Slate'],
  },
  {
    id: 'prod-pleated-wide-trouser',
    slug: 'pleated-wide-trouser',
    name: 'Pleated Wide Trouser',
    description:
      'High-waisted tailored trousers with double front pleats, a full straight leg, and discreet side-seam pockets.',
    category: 'Trousers',
    priceMinor: 22000,
    images: [
      {
        src: '/images/products/pleated-wide-trouser-front.svg',
        alt: 'Pleated Wide Trouser in Charcoal, front silhouette',
      },
      {
        src: '/images/products/pleated-wide-trouser-detail.svg',
        alt: 'Pleated Wide Trouser waistband and pleat study',
      },
    ],
    availableSizes: ['XS', 'S', 'M', 'L'],
    availableColors: ['Charcoal', 'Sand'],
    featured: true,
  },
  {
    id: 'prod-structured-tote',
    slug: 'structured-tote',
    name: 'Structured Tote',
    description:
      'An architectural everyday carryall with reinforced flat handles, an unlined interior slip pocket, and clean vertical proportions.',
    category: 'Accessories',
    priceMinor: 19500,
    images: [
      {
        src: '/images/products/structured-tote-front.svg',
        alt: 'Structured Tote in Espresso, front silhouette',
      },
      {
        src: '/images/products/structured-tote-detail.svg',
        alt: 'Structured Tote handle and seam detail',
      },
    ],
    availableSizes: ['One Size'],
    availableColors: ['Espresso', 'Oat'],
  },
];
