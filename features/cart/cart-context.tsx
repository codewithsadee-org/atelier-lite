'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';

import {
  addCartLineWithResult,
  getCartItemCount,
  getCartSubtotalMinor,
  removeCartLine,
  removePurchasedLines,
  resolveCartLines,
  updateCartLineQuantity,
} from './helpers';
import {
  readCartFromStorage,
  tryReadCartFromStorage,
  writeCartToStorage,
} from './storage';
import {
  CART_STORAGE_KEY,
  type AddCartLineResult,
  type CartLine,
  type ResolvedCartLine,
} from './types';

const EMPTY_CART: readonly CartLine[] = [];

type Listener = () => void;

const listeners = new Set<Listener>();
let initialized = false;
let storageInSync = true;
let cachedLines: readonly CartLine[] = EMPTY_CART;

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function ensureInitialized() {
  if (!initialized && typeof window !== 'undefined') {
    cachedLines = readCartFromStorage();
    initialized = true;
  }
}

function getCartSnapshot(): readonly CartLine[] {
  ensureInitialized();
  return cachedLines;
}

function getLatestCartForMutation(): readonly CartLine[] {
  if (!storageInSync) {
    return getCartSnapshot();
  }
  return tryReadCartFromStorage() ?? getCartSnapshot();
}

function getServerCartSnapshot(): readonly CartLine[] {
  return EMPTY_CART;
}

function setCartSnapshot(nextLines: readonly CartLine[]) {
  cachedLines = nextLines;
  initialized = true;
  storageInSync = writeCartToStorage(nextLines);
  notifyListeners();
}

function subscribeCart(listener: Listener): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === CART_STORAGE_KEY) {
      cachedLines = readCartFromStorage();
      initialized = true;
      storageInSync = true;
      notifyListeners();
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

const subscribeHydration = () => () => {};

type CartContextValue = {
  lines: readonly CartLine[];
  items: readonly ResolvedCartLine[];
  itemCount: number;
  subtotalMinor: number;
  isHydrated: boolean;
  addItem: (line: CartLine) => AddCartLineResult;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  consumePurchasedLines: (purchasedLines: readonly CartLine[]) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );

  const addItem = useCallback((line: CartLine): AddCartLineResult => {
    const current = getLatestCartForMutation();
    const { lines: nextLines, result } = addCartLineWithResult(current, line);
    if (result.addedQuantity > 0) {
      setCartSnapshot(nextLines);
    }
    return result;
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    const current = getLatestCartForMutation();
    setCartSnapshot(updateCartLineQuantity(current, key, quantity));
  }, []);

  const removeItem = useCallback((key: string) => {
    const current = getLatestCartForMutation();
    setCartSnapshot(removeCartLine(current, key));
  }, []);

  const consumePurchasedLines = useCallback(
    (purchasedLines: readonly CartLine[]) => {
      const current = getLatestCartForMutation();
      setCartSnapshot(removePurchasedLines(current, purchasedLines));
    },
    [],
  );

  const clearCart = useCallback(() => {
    setCartSnapshot([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const items = resolveCartLines(lines);
    return {
      lines,
      items,
      itemCount: getCartItemCount(lines),
      subtotalMinor: getCartSubtotalMinor(items),
      isHydrated,
      addItem,
      updateQuantity,
      removeItem,
      consumePurchasedLines,
      clearCart,
    };
  }, [
    lines,
    isHydrated,
    addItem,
    updateQuantity,
    removeItem,
    consumePurchasedLines,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
