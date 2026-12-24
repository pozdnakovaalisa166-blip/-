// Имитация БД в localStorage. Таблицы: users, products, requests
const KEY = 'armocom-db-v2';
const seed = () => ({
  users: [
    { id: 1, name: 'Иван (клиент)', login: 'ivan', role: 'client' },
    { id: 2, name: 'Анна (клиент)', login: 'anna', role: 'client' },
    { id: 3, name: 'Пётр (менеджер)', login: 'manager', role: 'manager' },
    { id: 4, name: 'Ольга (админ)', login: 'admin', role: 'admin' }
  ],
  products: ['Бронежилет', 'Защитный шлем', 'Защитный комплект', 'Бронещит'].map((name, i) => ({ id: i + 1, name })),
  requests: [
    { id: 1, userId: 1, productId: 1, qty: 10, comment: 'Тестовая заявка', status: 'new', date: '2026-12-01' },
    { id: 2, userId: 2, productId: 4, qty: 3, comment: '', status: 'work', date: '2026-12-10' }
  ]
});
const DB = {
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(KEY)); } catch { this.data = null; }
    if (!this.data) { this.data = seed(); this.save(); }
  },
  save() { localStorage.setItem(KEY, JSON.stringify(this.data)); },
  reset() { this.data = seed(); this.save(); },
  get(table, id) { return this.data[table].find(r => r.id === id); },
  add(table, row) {
    row.id = Math.max(0, ...this.data[table].map(r => r.id)) + 1;
    this.data[table].push(row);
    this.save();
    return row;
  },
  update(table, id, changes) { Object.assign(this.get(table, id), changes); this.save(); },
  remove(table, id) {
    if (table === 'products' && this.data.requests.some(r => r.productId === id))
      throw new Error('Нельзя удалить товар: он есть в заявках');
    this.data[table] = this.data[table].filter(r => r.id !== id);
    this.save();
  }
};
