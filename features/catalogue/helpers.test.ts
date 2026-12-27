import { describe, expect, it } from 'vitest';

import {
  filterAndSortProducts,
  getAllProducts,
  getFeaturedProducts,
  getProductById,
  getProductBySlug,
  isValidProductCategory,
  isValidQuantity,
  isValidSortOption,
  isValidVariant,
} from './helpers';
import { MAX_ITEM_QUANTITY } from './types';

describe('catalogue dataset integrity', () => {
  it('has unique IDs, unique slugs, positive integer prices, and non-empty options', () => {
    const products = getAllProducts();
    expect(products.length).toBeGreaterThanOrEqual(6);

    const ids = new Set(products.map((p) => p.id));
    const slugs = new Set(products.map((p) => p.slug));
    expect(ids.size).toBe(products.length);
    expect(slugs.size).toBe(products.length);

    for (const product of products) {
      expect(Number.isInteger(product.priceMinor)).toBe(true);
      expect(product.priceMinor).toBeGreaterThan(0);
      expect(product.images.length).toBeGreaterThan(0);
      expect(product.availableSizes.length).toBeGreaterThan(0);
      expect(product.availableColors.length).toBeGreaterThan(0);
    }
  });

  it('exposes featured products for the homepage', () => {
    const featured = getFeaturedProducts();
    expect(featured.length).toBeGreaterThan(0);
    expect(featured.every((p) => p.featured)).toBe(true);
  });
});

describe('catalogue lookups and validation', () => {
  it('finds products by ID and slug and returns undefined for unknown values', () => {
    const byId = getProductById('prod-double-faced-coat');
    expect(byId?.slug).toBe('double-faced-coat');
    expect(getProductById('prod-does-not-exist')).toBeUndefined();

    const bySlug = getProductBySlug('pleated-wide-trouser');
    expect(bySlug?.id).toBe('prod-pleated-wide-trouser');
    expect(getProductBySlug('unknown-slug')).toBeUndefined();
  });

  it('validates category and sort options', () => {
    expect(isValidProductCategory('Outerwear')).toBe(true);
    expect(isValidProductCategory('Shoes')).toBe(false);

    expect(isValidSortOption('featured')).toBe(true);
    expect(isValidSortOption('price-asc')).toBe(true);
    expect(isValidSortOption('price-desc')).toBe(true);
    expect(isValidSortOption('newest')).toBe(false);
  });

  it('validates product variants against available sizes and colors', () => {
    const coat = getProductBySlug('double-faced-coat')!;
    expect(isValidVariant(coat, 'M', 'Oat')).toBe(true);
    expect(isValidVariant(coat, 'XL', 'Oat')).toBe(false);
    expect(isValidVariant(coat, 'M', 'Red')).toBe(false);
    expect(isValidVariant(coat, '', 'Oat')).toBe(false);
  });

  it('validates quantity bounds', () => {
    expect(isValidQuantity(1)).toBe(true);
    expect(isValidQuantity(MAX_ITEM_QUANTITY)).toBe(true);
    expect(isValidQuantity(0)).toBe(false);
    expect(isValidQuantity(-1)).toBe(false);
    expect(isValidQuantity(MAX_ITEM_QUANTITY + 1)).toBe(false);
    expect(isValidQuantity(1.5)).toBe(false);
  });
});

describe('filterAndSortProducts', () => {
  it('searches across product name and description case-insensitively', () => {
    const byName = filterAndSortProducts({ query: 'trench' });
    expect(byName.map((p) => p.slug)).toEqual(['relaxed-trench']);

    const byDescription = filterAndSortProducts({
      query: '  SADDLE SHOULDERS ',
    });
    expect(byDescription.map((p) => p.slug)).toEqual(['fine-rib-sweater']);

    expect(filterAndSortProducts({ query: 'nonexistent-garment' })).toEqual([]);
  });

  it('filters by category and ignores invalid category values', () => {
    const knitwear = filterAndSortProducts({ category: 'Knitwear' });
    expect(knitwear.length).toBeGreaterThan(0);
    expect(knitwear.every((p) => p.category === 'Knitwear')).toBe(true);

    const invalid = filterAndSortProducts({ category: 'NotACategory' });
    expect(invalid.length).toBe(getAllProducts().length);
  });

  it('sorts by price ascending and descending without mutating source order', () => {
    const asc = filterAndSortProducts({ sort: 'price-asc' });
    for (let i = 1; i < asc.length; i++) {
      expect(asc[i].priceMinor).toBeGreaterThanOrEqual(asc[i - 1].priceMinor);
    }

    const desc = filterAndSortProducts({ sort: 'price-desc' });
    for (let i = 1; i < desc.length; i++) {
      expect(desc[i].priceMinor).toBeLessThanOrEqual(desc[i - 1].priceMinor);
    }

    const original = filterAndSortProducts({ sort: 'featured' });
    expect(original.map((p) => p.id)).toEqual(
      getAllProducts().map((p) => p.id),
    );
  });
});
