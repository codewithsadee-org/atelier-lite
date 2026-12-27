import { sanitizeCartLines } from './helpers';
import { CART_STORAGE_KEY, type CartLine } from './types';

export function parseStoredCart(rawJson: string | null): CartLine[] {
  if (!rawJson) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(rawJson);
    return sanitizeCartLines(parsed);
  } catch {
    return [];
  }
}

export function tryReadCartFromStorage(): CartLine[] | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function readCartFromStorage(): CartLine[] {
  return tryReadCartFromStorage() ?? [];
}

export function writeCartToStorage(lines: readonly CartLine[]): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
    return true;
  } catch {
    return false;
  }
}
