import type { Product } from '@/features/catalogue/types';

export const CART_STORAGE_KEY = 'atelier-cart-v1';
export const MAX_CART_LINES = 50;

export type CartLine = {
  productId: string;
  size: string;
  color: string;
  quantity: number;
};

export type ResolvedCartLine = {
  key: string;
  line: CartLine;
  product: Product;
  unitPriceMinor: number;
  lineTotalMinor: number;
};

export type AddCartLineResult = {
  addedQuantity: number;
  reason: 'added' | 'capped' | 'max-quantity' | 'max-lines' | 'invalid';
};
