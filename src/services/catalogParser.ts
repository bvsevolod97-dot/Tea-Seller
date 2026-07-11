import Papa from 'papaparse';
import { isEmptyRow, normalizeHeader, REQUIRED_HEADERS, rowToProduct, validateHeaders, type RawRow } from './catalogValidator';
import { withAvailability, type CatalogParseResult, type Product, type ValidationWarning } from '../types/product';

export function parseCatalogCsv(csv: string): CatalogParseResult {
  const parsed = Papa.parse<RawRow>(csv, { header: true, delimiter: '', skipEmptyLines: 'greedy', transformHeader: normalizeHeader });
  const warnings: ValidationWarning[] = [];
  const missing = validateHeaders(parsed.meta.fields ?? []);
  if (missing.length) return { products: [], warnings: [{ rowNumber: 1, message: `Нет обязательных заголовков: ${missing.join(', ')}` }] };
  parsed.errors.forEach((e) => warnings.push({ rowNumber: (e.row ?? 0) + 2, message: e.message }));
  const accepted: Array<{ rowNumber: number; product: Product }> = [];
  parsed.data.forEach((row, index) => { const rowNumber = index + 2; if (isEmptyRow(row)) return; try { accepted.push({ rowNumber, product: rowToProduct(row) }); } catch (error) { warnings.push({ rowNumber, message: error instanceof Error ? error.message : 'Некорректная строка' }); } });
  const counts = new Map<string, number>(); accepted.forEach(({ product }) => counts.set(product.id, (counts.get(product.id) ?? 0) + 1));
  const products = accepted.filter(({ rowNumber, product }) => { if ((counts.get(product.id) ?? 0) > 1) { warnings.push({ rowNumber, message: `Дублирующийся product_id ${product.id}: строка исключена` }); return false; } return true; }).map(({ product }) => withAvailability(product)).sort((a,b)=> a.sortOrder-b.sortOrder || a.name.localeCompare(b.name, 'ru'));
  return { products, warnings };
}
export { REQUIRED_HEADERS };
