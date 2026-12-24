const STATUS = { new: 'Новая', work: 'В работе', done: 'Выполнена', rejected: 'Отклонена' };
const NEXT = { new: ['work', 'rejected'], work: ['done', 'rejected'], done: [], rejected: [] };
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let user, editId = null;

const options = (list, sel) => list.map(([v, t]) => `<option value="${v}"${v == sel ? ' selected' : ''}>${esc(t)}</option>`).join('');
const productName = id => DB.get('products', id).name;
const say = text => { $('#msg').textContent = text; };

function render() {
  $('#auth').hidden = !!user;
  $('#who').hidden = $('#content').hidden = !user;
  if (!user) return;
  $('#who span').textContent = user.name;
  const role = user.role;
  $('#form').hidden = role !== 'client';
  $('#admin').hidden = role !== 'admin';
  const q = $('#search').value.trim().toLowerCase();
  const status = $('#filter').value;
  const sort = $('#sort').value;
  const visible = DB.data.requests.filter(r => role !== 'client' || r.userId === user.id);
  const rows = visible
    .filter(r => (!status || r.status === status) &&
      `${productName(r.productId)} ${DB.get('users', r.userId).name} ${r.comment}`.toLowerCase().includes(q))
    .sort((a, b) => sort === 'qty' ? b.qty - a.qty : b.date.localeCompare(a.date) || b.id - a.id);
  $('#rows').innerHTML = rows.map(r => {
    let actions = '';
    if (role === 'client' && r.status === 'new') actions = `<button data-act="edit">Изменить</button><button data-act="del">Удалить</button>`;
    if (role === 'manager') actions = NEXT[r.status].map(s => `<button data-act="${s}">${STATUS[s]}</button>`).join('');
    if (role === 'admin') actions = `<button data-act="del">Удалить</button>`;
    return `<tr data-id="${r.id}"><td>${r.id}</td><td>${r.date}</td><td>${esc(DB.get('users', r.userId).name)}</td><td>${esc(productName(r.productId))}</td><td>${r.qty}</td><td>${esc(r.comment)}</td><td>${STATUS[r.status]}</td><td>${actions}</td></tr>`;
  }).join('') || '<tr><td colspan="8">Заявок не найдено</td></tr>';
  $('#report').innerHTML = Object.entries(STATUS).map(([k, t]) => {
    const list = visible.filter(r => r.status === k);
    return `<li>${t}: ${list.length} заявок, ${list.reduce((s, r) => s + r.qty, 0)} шт.</li>`;
  }).join('');
  $('#product').innerHTML = options(DB.data.products.map(p => [p.id, p.name]), $('#product').value);
  $('#products').innerHTML = DB.data.products.map(p => `<li data-id="${p.id}">${esc(p.name)} <button data-act="rename">Изменить</button><button data-act="remove">Удалить</button></li>`).join('');
}

function resetForm() { editId = null; $('#form').reset(); $('#submit').textContent = 'Создать заявку'; }

function run(action) {
  try { say(''); action(); } catch (e) { say(e.message); }
  render();
}

function checkName(name, id) {
  if (name.length < 3) throw new Error('Название: минимум 3 символа');
  if (DB.data.products.some(p => p.id !== id && p.name.toLowerCase() === name.toLowerCase())) throw new Error('Такой товар уже есть');
  return name;
}

DB.load();
$('#filter').innerHTML = options([['', 'Все статусы'], ...Object.entries(STATUS)]);
['search', 'filter', 'sort'].forEach(id => $('#' + id).oninput = render);

$('#form').onsubmit = e => {
  e.preventDefault();
  run(() => {
    const qty = Number($('#qty').value);
    const comment = $('#comment').value.trim();
    if (!Number.isInteger(qty) || qty < 1 || qty > 1000) throw new Error('Количество: целое число от 1 до 1000');
    if (comment.length > 300) throw new Error('Комментарий: не более 300 символов');
    const row = { productId: +$('#product').value, qty, comment };
    if (editId) DB.update('requests', editId, row);
    else DB.add('requests', { ...row, userId: user.id, status: 'new', date: new Date().toISOString().slice(0, 10) });
    resetForm();
  });
};

$('#rows').onclick = e => {
  const act = e.target.dataset.act;
  if (!act) return;
  const id = +e.target.closest('tr').dataset.id;
  if (act === 'edit') {
    const r = DB.get('requests', id);
    editId = id;
    $('#product').value = r.productId; $('#qty').value = r.qty; $('#comment').value = r.comment;
    $('#submit').textContent = 'Сохранить';
    return;
  }
  run(() => {
    if (act !== 'del') return DB.update('requests', id, { status: act });
    if (confirm('Удалить заявку?')) { DB.remove('requests', id); resetForm(); }
  });
};

$('#add').onclick = () => run(() => {
  DB.add('products', { name: checkName($('#name').value.trim()) });
  $('#name').value = '';
});
$('#products').onclick = e => {
  const act = e.target.dataset.act;
  if (!act) return;
  const id = +e.target.closest('li').dataset.id;
  run(() => {
    if (act === 'remove') return DB.remove('products', id);
    const name = prompt('Новое название', productName(id));
    if (name !== null) DB.update('products', id, { name: checkName(name.trim(), id) });
  });
};
$('#reset').onclick = () => { if (confirm('Вернуть тестовые данные?')) run(() => { DB.reset(); resetForm(); setUser(null); }); };

// Регистрация и вход
const SESSION = 'armocom-user';
let registering = false;

async function hash(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function setUser(u) {
  user = u;
  if (u) localStorage.setItem(SESSION, u.id);
  else localStorage.removeItem(SESSION);
  $('#auth').reset();
  resetForm();
  say('');
  render();
}

$('#mode').onclick = () => {
  registering = !registering;
  $('#regname').hidden = $('#pass2').hidden = !registering;
  $('#enter').textContent = registering ? 'Зарегистрироваться' : 'Войти';
  $('#mode').textContent = registering ? 'У меня есть аккаунт' : 'Регистрация';
  say('');
};

$('#auth').onsubmit = async e => {
  e.preventDefault();
  const login = $('#login').value.trim().toLowerCase();
  const pass = $('#pass').value;
  const name = $('#regname').value.trim();
  const found = () => DB.data.users.find(u => u.login === login);
  if (registering) {
    if (name.length < 2) return say('Введите имя (минимум 2 символа)');
    if (!/^[a-z0-9_]{3,20}$/.test(login)) return say('Логин: 3–20 латинских букв, цифр или _');
    if (pass.length < 6) return say('Пароль: минимум 6 символов');
    if (pass !== $('#pass2').value) return say('Пароли не совпадают');
  }
  const passHash = await hash(login + ':' + pass);
  if (registering) {
    if (found()) return say('Такой логин уже занят');
    const u = DB.add('users', { name, login, role: 'client', passHash });
    $('#mode').click();
    return setUser(u);
  }
  const u = found();
  // у тестовых пользователей пароль demo123
  const ok = u && passHash === (u.passHash || await hash(login + ':demo123'));
  if (!ok) return say('Неверный логин или пароль');
  setUser(u);
};

$('#logout').onclick = () => setUser(null);
user = DB.get('users', Number(localStorage.getItem(SESSION)));
render();
