import { parseCatalogCsv } from './catalogParser';
import { loadCatalogCache, saveCatalogCache } from './storage';
let inFlight: Promise<ReturnType<typeof parseCatalogCsv> & { loadedAt: string }> | null = null;
export const getCatalogUrl = () => import.meta.env.VITE_CATALOG_CSV_URL as string | undefined;
export async function fetchCatalog(): Promise<ReturnType<typeof parseCatalogCsv> & { loadedAt: string }> { if (inFlight) return inFlight; const url = getCatalogUrl(); if (!url) throw new Error('Не задана переменная VITE_CATALOG_CSV_URL'); const u = new URL(url); u.searchParams.set('_t', String(Date.now())); inFlight = fetch(u.toString(), { cache: 'no-store' }).then(async (r) => { if (!r.ok) throw new Error(`Ошибка загрузки CSV: ${r.status}`); const text = await r.text(); const parsed = parseCatalogCsv(text); const loadedAt = new Date().toISOString(); saveCatalogCache({ products: parsed.products, loadedAt }); return { ...parsed, loadedAt }; }).finally(() => { inFlight = null; }); return inFlight; }
export const getCachedCatalog = loadCatalogCache;
