// Shared behavior for every page: the mobile menu, the "Order" button once pre-orders open,
// and the bread cards drawn from menu.json. Pages set data-root on <body> ("" or "../").
(() => {
  const root = document.body.dataset.root ?? '';
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
  }

  const el = (tag, attrs = {}, text) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text != null) n.textContent = text;
    return n;
  };
  const money = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);

  // Photos we have so far, by menu id. Add more as Don photographs each bread.
  const PHOTOS = {
    country: { src: 'photos/daily-bread-side-sm.jpg', alt: 'A Country Sourdough loaf, long and floured, with a deep golden crust' },
    'harvest-wheat': { src: 'photos/harvest-wheat-2-side-sm.jpg', alt: 'A Harvest Wheat loaf, long and deep brown, with a dark scored ear' },
    'cranberry-pecan': { src: 'photos/cranberry-pecan-sm.jpg', alt: 'A Cranberry Pecan sourdough loaf' },
    ciabatta: { src: 'photos/ciabatta-sm.jpg', alt: 'Sliced ciabatta showing its open, airy crumb beside a floury whole loaf' },
    'demi-baguettes': { src: 'photos/demi-baguettes-sm.jpg', alt: 'A sesame demi-baguette with open, golden scores' },
    rye: { src: 'photos/rye-sm.jpg', alt: 'A Rye with Caraway loaf cut open, showing its caraway-flecked crumb' },
  };

  function card(item, menu, { photo = true } = {}) {
    const art = el('article', { class: 'item', id: item.id });
    const p = PHOTOS[item.id];
    if (photo && p) art.append(el('img', { src: root + p.src, alt: p.alt, loading: 'lazy' }));
    const body = el('div', { class: 'body' });
    const top = el('div', { class: 'top' });
    top.append(el('h3', {}, item.name), el('span', { class: 'price' }, money(Number(item.price))));
    const foot = el('div', { class: 'foot' });
    foot.append(el('span', { class: 'contains' }, 'Contains: ' + item.allergens.join(', ')));
    if (item.special) foot.append(el('span', { class: 'tag' }, item.specialTag || 'Special bake'));
    else if (item.pendingApproval) foot.append(el('span', { class: 'tag' }, 'Awaiting state approval'));
    else if (menu.preordersOpen) {
      const a = el('a', { class: 'buy', href: `${root}order/#${encodeURIComponent(item.id)}`, 'aria-label': `Order ${item.name}` }, 'Order');
      foot.append(a);
    } else foot.append(el('span', { class: 'tag' }, 'Ordering opens soon'));
    body.append(top, el('p', { class: 'unit' }, item.unit), el('p', { class: 'desc' }, item.description));
    if (item.specialNote) body.append(el('p', { class: 'desc muted' }, item.specialNote));
    body.append(foot);
    art.append(body);
    return art;
  }

  window.BIL = { el, money, card, root };

  fetch(root + 'menu.json', { cache: 'no-cache' }).then(r => r.json()).then(menu => {
    window.BIL.menu = menu;
    if (menu.preordersOpen) document.querySelectorAll('.order-pill').forEach(a => a.classList.add('on'));
    document.dispatchEvent(new CustomEvent('menu-ready', { detail: menu }));
  }).catch(() => document.dispatchEvent(new CustomEvent('menu-failed')));
})();
