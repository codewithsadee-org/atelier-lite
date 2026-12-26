export const PRODUCT_CATEGORIES = [
  'Outerwear',
  'Knitwear',
  'Shirting',
  'Trousers',
  'Accessories',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
] as const;

export type ProductSortOption = (typeof PRODUCT_SORT_OPTIONS)[number]['value'];

export const MAX_ITEM_QUANTITY = 10;

export type ProductImage = {
  src: string;
  alt: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: ProductCategory;
  priceMinor: number;
  images: readonly ProductImage[];
  availableSizes: readonly string[];
  availableColors: readonly string[];
  featured?: boolean;
};
