import { useEffect, useMemo, useState } from 'react';
import type { CartItem } from '../types/cart';
import type { CatalogProduct } from '../types/product';
import { addToCart, calculateTotals, deriveCartLines } from '../services/cartService';
import { loadCart, saveCart } from '../services/storage';
export function useCart(products: CatalogProduct[]) { const [items,setItems]=useState<CartItem[]>(()=>loadCart()); useEffect(()=>saveCart(items),[items]); const lines=useMemo(()=>deriveCartLines(items,products),[items,products]); const totals=useMemo(()=>calculateTotals(lines),[lines]); return { items, lines, totals, add:(p:CatalogProduct,q:number)=>setItems((x)=>addToCart(x,p,q)), setQuantity:(id:string,q:number)=>setItems((x)=>x.map((i)=>i.productId===id?{...i,quantity:Math.max(1,Math.floor(q))}:i)), remove:(id:string)=>setItems((x)=>x.filter((i)=>i.productId!==id)), clear:()=>setItems([]), replace:setItems }; }
