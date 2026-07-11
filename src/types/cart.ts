import type { CatalogProduct } from './product';
export interface CartItem { productId: string; quantity: number; }
export interface CartLine { item: CartItem; product?: CatalogProduct; status: 'ok'|'inactive'|'unavailable'|'removed'; lineTotal: number; lineWeight: number; }
export interface CartTotals { distinctItems: number; totalPackages: number; totalWeight: number; totalPrice: number; }
