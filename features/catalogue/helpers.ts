import { PRODUCTS } from './products';
import {
  MAX_ITEM_QUANTITY,
  PRODUCT_CATEGORIES,
  PRODUCT_SORT_OPTIONS,
  type Product,
  type ProductCategory,
  type ProductSortOption,
} from './types';

export function getAllProducts(): readonly Product[] {
  return PRODUCTS;
}

export function getFeaturedProducts(): readonly Product[] {
  return PRODUCTS.filter((product) => product.featured);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function isValidProductCategory(
  value: string,
): value is ProductCategory {
  return (PRODUCT_CATEGORIES as readonly string[]).includes(value);
}

export function isValidSortOption(value: string): value is ProductSortOption {
  return PRODUCT_SORT_OPTIONS.some((option) => option.value === value);
}

export function isValidVariant(
  product: Product,
  size: string,
  color: string,
): boolean {
  return (
    product.availableSizes.includes(size) &&
    product.availableColors.includes(color)
  );
}

export function isValidQuantity(quantity: number): boolean {
  return (
    Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_ITEM_QUANTITY
  );
}

export type FilterAndSortOptions = {
  query?: string;
  category?: string;
  sort?: ProductSortOption;
};

export function filterAndSortProducts({
  query = '',
  category = '',
  sort = 'featured',
}: FilterAndSortOptions = {}): Product[] {
  const normalizedQuery = query.trim().toLowerCase();
  const activeCategory = isValidProductCategory(category) ? category : null;

  const filtered = PRODUCTS.filter((product) => {
    if (activeCategory && product.category !== activeCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.description.toLowerCase().includes(normalizedQuery)
    );
  });

  if (sort === 'price-asc') {
    return [...filtered].sort((a, b) => a.priceMinor - b.priceMinor);
  }

  if (sort === 'price-desc') {
    return [...filtered].sort((a, b) => b.priceMinor - a.priceMinor);
  }

  return filtered;
}
