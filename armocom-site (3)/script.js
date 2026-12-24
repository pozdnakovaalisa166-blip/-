// Подсветка текущего раздела в меню
const current = location.pathname.split('/').pop() || 'index.html';
const active = [...document.querySelectorAll('nav a')].find(a => a.getAttribute('href') === current);
if (active) active.classList.add('active');

// Кнопка «Наверх»
const up = document.createElement('button');
up.className = 'up';
up.textContent = '↑';
up.setAttribute('aria-label', 'Наверх');
up.hidden = true;
document.body.append(up);
up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
window.addEventListener('scroll', () => { up.hidden = window.scrollY < 400; });

// Увеличение фото товара по клику (страница «Купить»)
const viewer = document.createElement('dialog');
const big = document.createElement('img');
viewer.append(big);
document.body.append(viewer);
viewer.addEventListener('click', () => viewer.close());

document.querySelectorAll('.grid img').forEach(img => {
  img.tabIndex = 0;
  const open = () => {
    big.src = img.src;
    big.alt = img.alt;
    viewer.showModal();
  };
  img.addEventListener('click', open);
  img.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
});
