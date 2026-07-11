export interface Product { id: string; active: boolean; category: string; form: string; name: string; packageLabel: string; packageWeightGrams: number; priceRub: number; stockGrams: number; sortOrder: number; note?: string; }
export interface CatalogProduct extends Product { maxPackages: number; available: boolean; }
export interface ValidationWarning { rowNumber: number; message: string; }
export interface CatalogParseResult { products: CatalogProduct[]; warnings: ValidationWarning[]; }
export const withAvailability = (p: Product): CatalogProduct => { const maxPackages = Math.floor(p.stockGrams / p.packageWeightGrams); return { ...p, maxPackages, available: p.active && p.packageWeightGrams > 0 && p.priceRub > 0 && maxPackages >= 1 }; };
