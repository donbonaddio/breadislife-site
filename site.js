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

  // Photos by menu id, in the order shown: top, side, crumb, food. Each file has a -sm.jpg (700 wide) and
  // a -th.jpg (240 wide) version. To add a food photo, add one more line: ['Food', 'file-name', 'description'].
  const PHOTOS = {
    country: [
      ['Top', 'daily-bread-top', 'A Country Sourdough loaf from above, showing its long scored ear'],
      ['Side', 'daily-bread-side', 'A Country Sourdough loaf, long and floured, with a deep golden crust'],
      ['Crumb', 'daily-bread-crumb', 'A Country Sourdough loaf cut open, showing its open crumb'],
    ],
    'harvest-wheat': [
      ['Top', 'harvest-wheat-2-top', 'A Harvest Wheat loaf from above, deep brown with a long scored ear'],
      ['Side', 'harvest-wheat-2-side', 'A Harvest Wheat loaf, long and deep brown, with a dark scored ear'],
      ['Crumb', 'harvest-wheat-2-crumb', 'A Harvest Wheat loaf cut open, showing its open, airy whole wheat crumb'],
    ],
    ciabatta: [
      ['Top', 'ciabatta-top', 'Two floury ciabatta loaves, one resting across the other'],
      ['Side', 'ciabatta-side', 'A long, floury ciabatta loaf from the side'],
      ['Crumb', 'ciabatta', 'Sliced ciabatta showing its open, airy crumb beside a floury whole loaf'],
    ],
    'demi-baguettes': [
      ['Top', 'demi-baguettes', 'A sesame demi-baguette with open, golden scores'],
      ['Side', 'demi-baguettes-side', 'A golden sesame demi-baguette from the side'],
      ['Crumb', 'demi-baguettes-crumb', 'A split demi-baguette showing its open, airy crumb'],
    ],
    'cranberry-pecan': [
      ['Top', 'cranberry-pecan-top', 'A Cranberry Pecan loaf from above, with a dark, open score'],
      ['Side', 'cranberry-pecan-side', 'A floured Cranberry Pecan loaf from the side'],
      ['Crumb', 'cranberry-pecan', 'A sliced Cranberry Pecan loaf, full of cranberries and pecans'],
    ],
    rye: [
      ['Top', 'rye-top', 'A Rye with Caraway loaf from above, split open along the top'],
      ['Side', 'rye-side', 'A Rye with Caraway loaf from the side'],
      ['Crumb', 'rye', 'A Rye with Caraway loaf cut open, showing its caraway-flecked crumb'],
    ],
  };

  // Swipeable photo with a row of labeled thumbnails below it.
  function carousel(item, shots) {
    const box = el('div', { class: 'shots', role: 'group', 'aria-label': `Photos of ${item.name}` });
    const strip = el('div', { class: 'strip' });
    const views = el('div', { class: 'views' });
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const mark = n => [...views.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    shots.forEach(([label, file, alt], i) => {
      strip.append(el('img', { src: `${root}photos/${file}-sm.jpg`, alt, width: 700, height: 525, loading: 'lazy' }));
      const b = el('button', { type: 'button', 'aria-pressed': String(i === 0) });
      b.append(el('img', { src: `${root}photos/${file}-th.jpg`, alt: '', width: 240, height: 180, loading: 'lazy' }), el('span', {}, label));
      b.addEventListener('click', () => strip.scrollTo({ left: i * strip.clientWidth, behavior: still.matches ? 'auto' : 'smooth' }));
      views.append(b);
    });
    strip.addEventListener('scroll', () => mark(Math.round(strip.scrollLeft / strip.clientWidth)), { passive: true });
    box.append(strip, views);
    return box;
  }

  function card(item, menu, { photo = true } = {}) {
    const art = el('article', { class: 'item', id: item.id });
    if (photo && PHOTOS[item.id]) art.append(carousel(item, PHOTOS[item.id]));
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
