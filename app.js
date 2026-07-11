const STORAGE_KEY = 'coffee-order-calculator-v1';

const state = loadState();

const elements = {
  coffeeForm: document.querySelector('#coffeeForm'),
  coffeeName: document.querySelector('#coffeeName'),
  coffeePrice: document.querySelector('#coffeePrice'),
  coffeePackMass: document.querySelector('#coffeePackMass'),
  coffeeList: document.querySelector('#coffeeList'),
  buyerForm: document.querySelector('#buyerForm'),
  buyerName: document.querySelector('#buyerName'),
  buyersList: document.querySelector('#buyersList'),
  totalMass: document.querySelector('#totalMass'),
  totalCost: document.querySelector('#totalCost'),
  buyersCount: document.querySelector('#buyersCount'),
  coffeesCount: document.querySelector('#coffeesCount'),
  exportCsvButton: document.querySelector('#exportCsvButton'),
  resetButton: document.querySelector('#resetButton'),
  emptyStateTemplate: document.querySelector('#emptyStateTemplate'),
};

function loadState() {
  const fallback = { coffees: [], buyers: [] };
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...fallback, ...JSON.parse(saved) } : fallback;
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function createId() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
}

function formatCurrency(value) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' }).format(value);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatMass(grams) {
  if (grams >= 1000) {
    return `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(grams / 1000)} кг`;
  }
  return `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(grams)} г`;
}

function getCoffee(coffeeId) {
  return state.coffees.find((coffee) => coffee.id === coffeeId);
}

function calculateOrderCost(order) {
  const coffee = getCoffee(order.coffeeId);
  if (!coffee || !coffee.packMass) return 0;
  return (Number(order.mass) / Number(coffee.packMass)) * Number(coffee.price);
}

function calculateBuyerTotal(buyer) {
  return buyer.orders.reduce((sum, order) => sum + calculateOrderCost(order), 0);
}

function calculateTotals() {
  return state.buyers.reduce(
    (totals, buyer) => {
      buyer.orders.forEach((order) => {
        totals.mass += Number(order.mass) || 0;
        totals.cost += calculateOrderCost(order);
      });
      return totals;
    },
    { mass: 0, cost: 0 },
  );
}

function emptyState() {
  return elements.emptyStateTemplate.content.firstElementChild.cloneNode(true);
}

function renderCoffeeList() {
  elements.coffeeList.replaceChildren();
  if (!state.coffees.length) {
    elements.coffeeList.append(emptyState());
    return;
  }

  state.coffees.forEach((coffee) => {
    const item = document.createElement('article');
    item.className = 'item';
    item.innerHTML = `
      <div>
        <strong>${escapeHtml(coffee.name)}</strong>
        <div class="item__meta">${formatCurrency(coffee.price)} за ${formatMass(coffee.packMass)} · ${formatCurrency(coffee.price / coffee.packMass)} / г</div>
      </div>
      <button class="button button--danger" type="button" data-remove-coffee="${coffee.id}">Удалить</button>
    `;
    elements.coffeeList.append(item);
  });
}

function renderBuyers() {
  elements.buyersList.replaceChildren();
  if (!state.buyers.length) {
    elements.buyersList.append(emptyState());
    return;
  }

  state.buyers.forEach((buyer) => {
    const card = document.createElement('article');
    card.className = 'buyer-card';
    const coffeeOptions = state.coffees.map((coffee) => `<option value="${coffee.id}">${escapeHtml(coffee.name)}</option>`).join('');
    const rows = buyer.orders.map((order) => {
      const coffee = getCoffee(order.coffeeId);
      return `
        <div class="order-row">
          <div>
            <strong>${coffee ? escapeHtml(coffee.name) : 'Удалённый сорт'}</strong>
            <div class="order-row__meta">${formatMass(Number(order.mass) || 0)} · ${formatCurrency(calculateOrderCost(order))}</div>
          </div>
          <button class="button button--danger" type="button" data-buyer-id="${buyer.id}" data-remove-order="${order.id}">Удалить позицию</button>
        </div>
      `;
    }).join('');

    card.innerHTML = `
      <div class="buyer-card__header">
        <div>
          <h3>${escapeHtml(buyer.name)}</h3>
          <strong class="buyer-card__total">Итого: ${formatCurrency(calculateBuyerTotal(buyer))}</strong>
        </div>
        <button class="button button--danger" type="button" data-remove-buyer="${buyer.id}">Удалить покупателя</button>
      </div>
      <form class="order-form" data-order-form="${buyer.id}">
        <label>Сорт кофе
          <select required ${state.coffees.length ? '' : 'disabled'}>
            <option value="">Выберите сорт</option>
            ${coffeeOptions}
          </select>
        </label>
        <label>Масса, г
          <input type="number" min="1" step="1" placeholder="100" required ${state.coffees.length ? '' : 'disabled'}>
        </label>
        <button class="button button--primary" type="submit" ${state.coffees.length ? '' : 'disabled'}>Добавить позицию</button>
      </form>
      ${rows || '<p class="empty-state">У покупателя пока нет позиций.</p>'}
    `;
    elements.buyersList.append(card);
  });
}

function renderSummary() {
  const totals = calculateTotals();
  elements.totalMass.textContent = formatMass(totals.mass);
  elements.totalCost.textContent = formatCurrency(totals.cost);
  elements.buyersCount.textContent = state.buyers.length;
  elements.coffeesCount.textContent = state.coffees.length;
}

function render() {
  renderCoffeeList();
  renderBuyers();
  renderSummary();
  saveState();
}

function addCoffee(event) {
  event.preventDefault();
  state.coffees.push({
    id: createId(),
    name: elements.coffeeName.value.trim(),
    price: Number(elements.coffeePrice.value),
    packMass: Number(elements.coffeePackMass.value),
  });
  elements.coffeeForm.reset();
  render();
}

function addBuyer(event) {
  event.preventDefault();
  state.buyers.push({ id: createId(), name: elements.buyerName.value.trim(), orders: [] });
  elements.buyerForm.reset();
  render();
}

function handleClick(event) {
  const coffeeId = event.target.dataset.removeCoffee;
  const buyerId = event.target.dataset.removeBuyer;
  const orderId = event.target.dataset.removeOrder;

  if (coffeeId) {
    state.coffees = state.coffees.filter((coffee) => coffee.id !== coffeeId);
    state.buyers.forEach((buyer) => {
      buyer.orders = buyer.orders.filter((order) => order.coffeeId !== coffeeId);
    });
    render();
  }

  if (buyerId) {
    state.buyers = state.buyers.filter((buyer) => buyer.id !== buyerId);
    render();
  }

  if (orderId) {
    const buyer = state.buyers.find((item) => item.id === event.target.dataset.buyerId);
    if (buyer) buyer.orders = buyer.orders.filter((order) => order.id !== orderId);
    render();
  }
}

function handleOrderSubmit(event) {
  const form = event.target.closest('[data-order-form]');
  if (!form) return;
  event.preventDefault();
  const buyer = state.buyers.find((item) => item.id === form.dataset.orderForm);
  const [select, massInput] = form.querySelectorAll('select, input');
  if (!buyer || !select.value || !massInput.value) return;
  buyer.orders.push({ id: createId(), coffeeId: select.value, mass: Number(massInput.value) });
  render();
}

function exportCsv() {
  const header = ['Покупатель', 'Сорт кофе', 'Масса, г', 'Стоимость, ₽'];
  const rows = state.buyers.flatMap((buyer) => buyer.orders.map((order) => {
    const coffee = getCoffee(order.coffeeId);
    return [buyer.name, coffee?.name || 'Удалённый сорт', order.mass, calculateOrderCost(order).toFixed(2)];
  }));
  const totals = calculateTotals();
  rows.push([]);
  rows.push(['Итого', '', totals.mass, totals.cost.toFixed(2)]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(';'))
    .join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'coffee-order.csv';
  link.click();
  URL.revokeObjectURL(url);
}

function resetAll() {
  if (!confirm('Удалить все сорта, покупателей и позиции заказа?')) return;
  state.coffees = [];
  state.buyers = [];
  render();
}

elements.coffeeForm.addEventListener('submit', addCoffee);
elements.buyerForm.addEventListener('submit', addBuyer);
document.addEventListener('click', handleClick);
document.addEventListener('submit', handleOrderSubmit);
elements.exportCsvButton.addEventListener('click', exportCsv);
elements.resetButton.addEventListener('click', resetAll);

render();
