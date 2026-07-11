import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
const csv='product_id;active;category;form;name;package_label;package_weight_g;price_rub;stock_g;sort_order;note\ntea-002; TRUE; Шу Пуэр; Блин 357 г; Темная яшма; 25 г; 25; 220; 344; 20; note\ntea-005; TRUE; Улун; Плитка 36 г; Пробиотик; 1 шт.; 36; 400; 72; 50;\ntea-006; TRUE; Шу Пуэр; Плитка 60 г; Му Е Чунь; 15 г; 15; 250; 13; 60;\ntea-off; FALSE; Зеленый; Лист; Скрытый; 10 г; 10; 100; 100; 1;';
beforeEach(()=>{ localStorage.clear(); vi.stubGlobal('fetch', vi.fn(async()=>new Response(csv,{status:200}))); Object.assign(import.meta.env,{VITE_CATALOG_CSV_URL:'https://example.com/catalog.csv'});});
describe('App',()=>{
 it('показывает загрузку каталога',async()=>{ render(<App/>); expect(screen.getByText(/Загрузка каталога/)).toBeInTheDocument(); expect(await screen.findByText('Темная яшма')).toBeInTheDocument(); });
 it('показывает ошибку загрузки',async()=>{ vi.stubGlobal('fetch', vi.fn(async()=>new Response('',{status:500}))); render(<App/>); expect(await screen.findByText(/Каталог недоступен/)).toBeInTheDocument(); });
 it('фильтрует и ищет',async()=>{ render(<App/>); await screen.findByText('Темная яшма'); await userEvent.type(screen.getByLabelText('Поиск'),'пробиотик'); expect(screen.queryByText('Темная яшма')).not.toBeInTheDocument(); expect(screen.getByText('Пробиотик')).toBeInTheDocument(); await userEvent.clear(screen.getByLabelText('Поиск')); await userEvent.selectOptions(screen.getByLabelText('Категория'),'Улун'); expect(screen.queryByText('Темная яшма')).not.toBeInTheDocument(); });
 it('добавляет в корзину и меняет количество',async()=>{ render(<App/>); await screen.findByText('Темная яшма'); await userEvent.click(screen.getAllByText('Добавить в корзину')[0]); expect(screen.getByText(/Стоимость: 220 ₽/)).toBeInTheDocument(); await userEvent.click(screen.getByLabelText('Увеличить')); expect(screen.getByText(/Стоимость: 440 ₽/)).toBeInTheDocument(); });
 it('показывает недоступный товар',async()=>{ render(<App/>); await screen.findByText('Му Е Чунь'); expect(screen.getByText('Нет в наличии')).toBeInTheDocument(); });
 it('предупреждает об устаревших данных и показывает preview',async()=>{ render(<App/>); await screen.findByText('Темная яшма'); await userEvent.click(screen.getAllByText('Добавить в корзину')[0]); await userEvent.click(screen.getByText('Перейти к оформлению')); expect(screen.getByText('Предварительный просмотр заказа')).toBeInTheDocument(); expect(screen.getByText(/Предупреждение об устаревших данных/)).toBeInTheDocument(); });
});
