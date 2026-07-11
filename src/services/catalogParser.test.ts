import { describe, expect, it } from 'vitest';
import { parseCatalogCsv, REQUIRED_HEADERS } from './catalogParser';
const header = REQUIRED_HEADERS.join(';');
const row = 'tea-002; TRUE; Шу Пуэр; Блин 357 г; Темная яшма; 25 г; 25; 220; 344; 20; note';
describe('catalog parser', () => {
 it('читает все точные заголовки',()=>expect(parseCatalogCsv(`${header}\n${row}`).products).toHaveLength(1));
 it('удаляет BOM',()=>expect(parseCatalogCsv(`\uFEFF${header}\n${row}`).products[0].id).toBe('tea-002'));
 it('разбирает TRUE и FALSE',()=>{ expect(parseCatalogCsv(`${header}\n${row}`).products[0].active).toBe(true); expect(parseCatalogCsv(`${header}\ntea-x;false;Кат;Ф;Имя;10 г;10;1;10;1;`).products[0].active).toBe(false); });
 it('разбирает числа с точкой и запятой',()=>{ expect(parseCatalogCsv(`${header}\ntea-x;true;Кат;Ф;Имя;5.5 г;5.5;10,5;13;1;`).products[0].packageWeightGrams).toBe(5.5); });
 it('проверяет уникальность product_id',()=>expect(parseCatalogCsv(`${header}\n${row}\n${row}`).products).toHaveLength(0));
 it('отклоняет package_weight_g <= 0',()=>expect(parseCatalogCsv(`${header}\ntea-x;true;Кат;Ф;Имя;0 г;0;1;1;1;`).products).toHaveLength(0));
 it('отклоняет отрицательную цену и остаток',()=>{ expect(parseCatalogCsv(`${header}\ntea-x;true;Кат;Ф;Имя;1 г;1;-1;1;1;`).products).toHaveLength(0); expect(parseCatalogCsv(`${header}\ntea-x;true;Кат;Ф;Имя;1 г;1;1;-1;1;`).products).toHaveLength(0); });
 it('считает maxPackages',()=>{ expect(parseCatalogCsv(`${header}\n${row}`).products[0].maxPackages).toBe(13); expect(parseCatalogCsv(`${header}\ntea-006; TRUE; Шу Пуэр; Плитка 60 г; Му Е Чунь; 15 г; 15; 250; 13; 60;`).products[0].maxPackages).toBe(0); });
});
