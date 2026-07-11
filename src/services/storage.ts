import type { CatalogProduct } from '../types/product';
import type { CartItem } from '../types/cart';
export const CATALOG_CACHE_KEY = 'tea-seller.catalog-cache.v1';
export const CART_KEY = 'tea-seller.cart.v1';
export interface CatalogCache { products: CatalogProduct[]; loadedAt: string; }
const read = <T>(key: string): T | null => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : null; } catch { return null; } };
export const saveCatalogCache = (cache: CatalogCache) => localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(cache));
export const loadCatalogCache = () => read<CatalogCache>(CATALOG_CACHE_KEY);
export const saveCart = (items: CartItem[]) => localStorage.setItem(CART_KEY, JSON.stringify(items));
export const loadCart = () => read<CartItem[]>(CART_KEY) ?? [];
export const clearLocalData = () => { localStorage.removeItem(CATALOG_CACHE_KEY); localStorage.removeItem(CART_KEY); };
