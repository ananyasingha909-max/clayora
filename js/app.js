/* =========================================================
   CLAYORA — application
   Static single-page app: hash routing, local state only.
   ========================================================= */
(() => {
  'use strict';

  /* ---------------- Utilities ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = id => PRODUCTS.find(p => p.id === id);
  const catOf = id => CATEGORIES.find(c => c.id === id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FREE_SHIP = 2500;

  const store = {
    get(k, d) { try { const v = localStorage.getItem('clayora_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('clayora_' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };

  /* ---------------- State ---------------- */
  let cart = store.get('cart', []).filter(i => byId(i.id));
  let wish = store.get('wish', ['halo-ring-vase', 'ember-pitcher']).filter(id => byId(id));
  let orders = store.get('orders', null) || JSON.parse(JSON.stringify(SEED_ORDERS));
  let coupon = store.get('coupon', null);
  let profile = store.get('profile', { first: 'Meera', last: 'Iyer', email: 'meera.iyer@example.com', phone: '98450 12345' });
  let addresses = store.get('addresses', [
    { id: 'a1', label: 'Home', name: 'Meera Iyer', line: '14, 3rd Cross, HAL 2nd Stage, Indiranagar', city: 'Bengaluru', state: 'Karnataka', pin: '560038', phone: '98450 12345', def: true },
    { id: 'a2', label: 'Studio', name: 'Meera Iyer', line: 'Unit 4, Ground Floor, 22 Lavelle Road', city: 'Bengaluru', state: 'Karnataka', pin: '560001', phone: '98450 12345', def: false },
  ]);
  let settings = store.get('settings', { news: true, sms: true, mail: false });
  const save = () => {
    store.set('cart', cart); store.set('wish', wish); store.set('orders', orders); store.set('coupon', coupon);
    store.set('profile', profile); store.set('addresses', addresses); store.set('settings', settings);
  };

  /* ---------------- Icons ---------------- */
  const P = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    arrowUR: '<path d="M7 17 17 7M8 7h9v9"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z"/>',
    bag: '<path d="M5.5 8.5h13l-1 11.5h-11z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    truck: '<path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7"/><circle cx="6.5" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/>',
    shield: '<path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    hand: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 6.5-6 6.5S5.5 18 4.5 15.5L3 12a1.5 1.5 0 0 1 2.6-1.4L8 13"/>',
    leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/>',
    flame: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.4-5.3 3.6-8.3.4 2 1.6 3.1 2.6 3.6.4-2.6 1.6-4.8 3.6-6.6-.3 3.3 3.2 5.7 3.2 10 0 4-2.6 7.5-6.5 7.5Z"/>',
    drop: '<path d="M12 3.5s6 6.4 6 10.8A6 6 0 0 1 6 14.3C6 9.9 12 3.5 12 3.5Z"/>',
    return: '<path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5 4 9l4 4"/>',
    box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',
    behance: '<path d="M3 6.5h5a2.75 2.75 0 0 1 0 5.5H3zM3 12h5.6a3 3 0 0 1 0 6H3zM14 14.5h7a3.5 3.5 0 1 0-1.1 2.6M15 7.5h5"/>',
    linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13a2.6 2.6 0 0 1 5.2 0v3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.3-3.6 4.2-5.4 7.5-5.4s6.2 1.8 7.5 5.4"/>',
    orders: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9 8.5h6M9 12h6"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4.5V9H8M12 8v4l3 2"/>',
    route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h7.5a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16"/>',
    home: '<path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    filter: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    upi: '<path d="M4 4.5h16v15H4z"/><path d="m9 8 3 4-3 4M13 8l3 4-3 4"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
    bank: '<path d="M3 9.5 12 4l9 5.5M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18"/>',
    wallet: '<path d="M4 7.5h14.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11"/><circle cx="16.5" cy="13.5" r="1.2"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2C10.5 19.5 4.5 13.5 4.5 5.5a2 2 0 0 1 2-2Z"/>',
    chat: '<path d="M4.5 5.5h15v10h-9l-4.5 3.5v-3.5h-1.5z"/>',
    spark: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  };
  const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
  const btn = (text, href, cls = '', attrs = '') =>
    `<a class="btn ${cls}" href="${href}" data-magnetic ${attrs}><span class="btn__text">${text}</span><span class="btn__arrow">${ic('arrow')}${ic('arrow')}</span></a>`;
  const bbtn = (text, cls = '', attrs = '') =>
    `<button class="btn ${cls}" data-magnetic ${attrs}><span class="btn__text">${text}</span><span class="btn__arrow">${ic('arrow')}${ic('arrow')}</span></button>`;
  const dot = c => `<span class="dot" style="background:${COLORS[c].hex}" title="${COLORS[c].name}"></span>`;
  const stars = r => `<span class="stars" aria-label="${r} out of 5">${star.repeat(5)}</span>`;
  const vaseArt = (extra = '') => `<div class="empty__art"><svg viewBox="0 0 200 200" fill="none" stroke="#49382D" stroke-width="1.2" stroke-linecap="round">
    <ellipse cx="100" cy="178" rx="60" ry="6" stroke="#B9A796"/>
    <path class="draw" d="M84 52h32M86 52c0 12 4 16 4 24 0 10-30 22-30 56 0 26 18 44 40 44s40-18 40-44c0-34-30-46-30-56 0-8 4-12 4-24"/>
    ${extra || '<path class="draw" d="M100 52c-1-16 6-28 20-34M99 52c-2-12-10-20-24-24M108 32c6-3 12-2 16 2M90 36c-5-1-9 1-12 4"/>'}
  </svg></div>`;

  const TODAY = new Date();
  const fmtDate = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(d).toLocaleDateString('en-IN', o);
  const addDays = n => { const x = new Date(); x.setDate(x.getDate() + n); return x; };
  const eta = (a, b) => `${fmtDate(addDays(a), { weekday: 'short', day: 'numeric', month: 'short' })} – ${fmtDate(addDays(b), { weekday: 'short', day: 'numeric', month: 'short' })}`;

  /* ---------------- Totals ---------------- */
  const subTotal = () => cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  const cartQty = () => cart.reduce((s, i) => s + i.qty, 0);
  const discountFor = sub => {
    if (!coupon || !COUPONS[coupon] || !sub) return 0;
    const c = COUPONS[coupon];
    return c.type === 'pct' ? Math.round(sub * c.value / 100) : Math.min(c.value, sub);
  };
  const shipFor = (sub, method = 'standard') => {
    if (!sub) return 0;
    if (method === 'express') return 350;
    if (method === 'pickup') return 0;
    return sub >= FREE_SHIP ? 0 : 150;
  };
  const totals = (method = 'standard') => {
    const sub = subTotal(), disc = discountFor(sub), ship = shipFor(sub, method);
    return { sub, disc, ship, total: Math.max(0, sub - disc + ship) };
  };
  const orderTotal = o => o.items.reduce((s, i) => s + (byId(i.id) ? byId(i.id).price * i.qty : 0), 0) + (o.shipping || 0) - (o.discount || 0);

  /* ---------------- Search ---------------- */
  function score(p, q) {
    q = q.trim().toLowerCase();
    if (!q) return 1;
    const cat = catOf(p.cat);
    const hay = [p.name, cat.name, cat.short, p.type, p.material, p.colors.map(c => COLORS[c].name).join(' '), p.desc].join(' ').toLowerCase();
    let s = 0;
    for (const t of q.split(/\s+/).filter(Boolean)) {
      const stem = t.length > 3 ? t.replace(/(es|s)$/, '') : t;
      const name = p.name.toLowerCase();
      if (name.startsWith(stem)) s += 10;
      else if (name.includes(stem)) s += 7;
      else if ((cat.name + ' ' + p.type + ' ' + p.material).toLowerCase().includes(stem)) s += 5;
      else if (hay.includes(stem)) s += 2;
      else return 0;
    }
    return s;
  }
  const search = q => PRODUCTS.map(p => [p, score(p, q)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const hl = (text, q) => {
    const t = q.trim(); if (!t) return esc(text);
    const words = t.split(/\s+/).filter(w => w.length > 1).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!words.length) return esc(text);
    return esc(text).replace(new RegExp(`(${words.join('|')})`, 'ig'), '<mark>$1</mark>');
  };

  /* ---------------- Product card ---------------- */
  function card(p, i = 0, extra = '') {
    if (typeof extra !== 'string') extra = '';
    const on = wish.includes(p.id);
    const c = catOf(p.cat);
    return `<article class="card rv" style="--d:${(i % 4) * 0.08}s" data-pid="${p.id}">
      <div class="card__media" data-cursor="view">
        <a href="#/product/${p.id}" aria-label="${esc(p.name)}">
          <img class="main" src="${IMG(p.imgs[0], 700)}" alt="${esc(p.name)} — ${c.name}" loading="lazy" decoding="async">
          <img class="alt" src="${IMG(p.imgs[1], 700)}" alt="" loading="lazy" decoding="async">
        </a>
        ${p.badge ? `<span class="card__badge">${p.badge}</span>` : ''}
        <button class="wish-btn ${on ? 'is-on' : ''}" data-wish="${p.id}" aria-label="${on ? 'Remove from' : 'Add to'} wishlist" aria-pressed="${on}">${ic('heart')}</button>
        <button class="card__quick" data-add="${p.id}" aria-label="Quick add ${esc(p.name)} to bag">${ic('bag')}<span>Quick Add</span></button>
      </div>
      <div class="card__info">
        <div class="card__body">
          <div><h3 class="card__name"><a href="#/product/${p.id}">${esc(p.name)}</a></h3><div class="card__cat">${c.short} · ${p.material}</div></div>
          <div class="card__price">${fmt(p.price)}</div>
        </div>
        <div class="card__swatches">${p.colors.map(dot).join('')}</div>
        <p class="card__desc">${p.desc}</p>
        <button class="btn btn--sm btn--plain card__cart-btn" data-add="${p.id}"><span class="btn__text">Add to Cart</span></button>
        ${extra}
      </div>
    </article>`;
  }

  /* =========================================================
     PAGES
     ========================================================= */

  /* ---------------- HOME ---------------- */
  const QUOTES = [
    ['The Dune Vessel is the first thing guests touch when they walk in. It feels <em>warm</em>, like it has a pulse.', 'Ishita R. — Mumbai'],
    ['Every mug is slightly different and that is exactly the point. My morning chai has never felt <em>this considered</em>.', 'Arjun M. — Bengaluru'],
    ['Packed like a gift, arrived like an heirloom. CLAYORA pieces make a room feel <em>quieter</em>.', 'Nandini K. — New Delhi'],
  ];

  function pageHome() {
    const newest = [...PRODUCTS].sort((a, b) => b.added - a.added).slice(0, 4);
    const best = [...PRODUCTS].sort((a, b) => b.pop - a.pop).slice(0, 5);
    const feature = byId('wabi-vase');
    const caps = ['Still', 'Halo', 'Branch', 'Shelf', 'Pair', 'Dusk', 'Bloom', 'Quiet', 'Light'];
    const marq = ['Handmade in Bangalore', '<em>Small-batch</em> stoneware', 'Fired at 1240°C', '<em>Wabi-sabi</em> by nature', 'Plastic-free packaging', '<em>One of one</em> sculptures'];
    const marqHTML = marq.map(m => `<span class="marquee__item">${m}<svg viewBox="0 0 20 20"><path d="M10 0c.8 5.6 4.4 9.2 10 10-5.6.8-9.2 4.4-10 10-.8-5.6-4.4-9.2-10-10C5.6 9.2 9.2 5.6 10 0Z"/></svg></span>`).join('');
    return `
    <section class="hero" id="hero" data-dark>
      <div class="hero__frame">
        <div class="hero__media" id="heroMedia"><img src="${IMG(HERO, 2200)}" alt="Handcrafted ceramic vessels and sculptural objects on a warm plaster wall" fetchpriority="high"></div>
        <div class="hero__shade"></div>
        <div class="hero__content" id="heroContent">
          <div class="hero__top hero__fade" style="--d:.8s">
            <span>Handmade Ceramic Studio — Bangalore</span>
            <span>Collection N°07 · Winter ’26</span>
          </div>
          <h1 class="hero__word" aria-label="CLAYORA">${'CLAYORA'.split('').map((c, i) => `<span aria-hidden="true"><i style="--i:${i}">${c}</i></span>`).join('')}</h1>
          <div class="hero__bottom">
            <p class="hero__tag hero__fade" style="--d:1.05s">Crafted by Earth.<br><em>Shaped by Hands.</em></p>
            <div class="hero__ctas hero__fade" style="--d:1.2s">
              ${btn('Explore Collection', '#/shop', 'btn--light', 'data-scroll="#collections"')}
              ${btn('Shop Now', '#/shop', 'btn--glass')}
            </div>
            <a class="hero__card hero__fade" style="--d:1.35s" href="#/product/${feature.id}">
              <img src="${IMG(feature.imgs[0], 300)}" alt="">
              <span><small>The Kiln Edit</small><b>${feature.name}</b><em>New collection now on site</em></span>
              <i>${ic('arrowUR')}</i>
            </a>
          </div>
        </div>
      </div>
      <div class="hero__scroll" aria-hidden="true"><i></i></div>
    </section>

    <div class="marquee" aria-hidden="true"><div class="marquee__track">${marqHTML}${marqHTML}</div></div>

    <section class="section">
      <div class="container">
        <div class="intro">
          <div class="intro__text">
            <span class="eyebrow rv">The CLAYORA Studio</span>
            <h2 class="spaced" data-split>Shaped slowly,<br>made to be<br>lived with.</h2>
          </div>
          <div class="intro__text">
            <p class="lead rv" style="--d:.15s">CLAYORA is a small ceramic studio where every vase, mug and bowl begins as a handful of earth. We throw, trim, glaze and fire each piece by hand — so what reaches your home carries the quiet marks of the people who made it.</p>
            <a href="#/about" class="link-line rv" style="--d:.25s">Our Story ${ic('arrow')}</a>
          </div>
        </div>
        <div class="intro__stats">
          <div class="stat rv"><b data-count="1240" data-suffix="°">0</b><span>Kiln temperature</span></div>
          <div class="stat rv" style="--d:.1s"><b data-count="48" data-suffix="h">0</b><span>To shape one piece</span></div>
          <div class="stat rv" style="--d:.2s"><b data-count="100" data-suffix="%">0</b><span>Made by hand</span></div>
        </div>
      </div>
    </section>

    <section class="section" id="collections" style="padding-top:0">
      <div class="container">
        <div class="s-head">
          <div><span class="eyebrow rv">Featured Collections</span><h2 class="h1" data-split>Six ways to bring <em>clay</em> home</h2></div>
          <a href="#/shop" class="link-line rv">View all pieces ${ic('arrow')}</a>
        </div>
        <div class="collections">
          ${CATEGORIES.map((c, i) => `
            <a class="coll rv-img" style="--d:${(i % 3) * 0.1}s" href="#/shop?cat=${c.id}" data-cursor="view">
              <img src="${IMG(c.img, i === 0 || i === 5 ? 1400 : 900)}" alt="${c.name}" loading="lazy" decoding="async">
              <span class="coll__num">0${i + 1}</span>
              <span class="coll__info"><span><b>${c.name}</b><small>${c.blurb}</small></span><span class="coll__arrow">${ic('arrow')}</span></span>
            </a>`).join('')}
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="container">
        <div class="s-head">
          <div><span class="eyebrow rv">New Arrivals</span><h2 class="h1" data-split>Fresh from <em>the kiln</em></h2></div>
          <a href="#/shop?sort=newest" class="link-line rv">Shop new ${ic('arrow')}</a>
        </div>
        <div class="grid">${newest.map(card).join('')}</div>
        <div class="features">
          ${[['hand', 'Handmade in Bangalore', 'Thrown & finished by hand'], ['truck', 'Free shipping', `On orders over ${fmt(FREE_SHIP)}`], ['leaf', 'Plastic-free packing', 'Kraft, pulp & care'], ['return', '14-day returns', 'Easy, no questions asked']]
            .map(([i, b, s], n) => `<div class="feature rv" style="--d:${n * 0.08}s">${ic(i)}<div><b>${b}</b><span>${s}</span></div></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="story" data-dark>
      <div class="story__grid">
        <div class="story__media">
          <img src="${IMG(STUDIO.wheel, 1400)}" alt="A potter's hands shaping clay on the wheel" loading="lazy" data-parallax="-0.12">
          <div class="story__badge" aria-hidden="true">
            <svg viewBox="0 0 120 120"><defs><path id="circ" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#circ">Handmade · Small batch · Since 2019 ·</textPath></text></svg>
            <b>C</b>
          </div>
        </div>
        <div class="story__content">
          <span class="eyebrow rv">Our Philosophy</span>
          <h2 class="h1" data-split>Beauty lives in the <em>imperfect</em> mark of a hand.</h2>
          <p class="rv">No two CLAYORA pieces are ever the same. A thumbprint in the foot ring, a glaze that pooled a little deeper, a rim that leans toward the light — we keep these marks, because they are proof that something was made with patience rather than produced in a hurry.</p>
          <div class="pillars">
            <div class="pillar rv">${ic('drop')}<b>Natural clays</b><p>Stoneware, terracotta and porcelain sourced from Indian earth.</p></div>
            <div class="pillar rv" style="--d:.1s">${ic('hand')}<b>Hand-thrown</b><p>Every form is centred, pulled and trimmed on the wheel.</p></div>
            <div class="pillar rv" style="--d:.2s">${ic('flame')}<b>Kiln-fired</b><p>Twice fired to 1240°C for strength that lasts for decades.</p></div>
          </div>
          <div class="rv">${btn('Read our story', '#/about', 'btn--light')}</div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="s-head">
          <div><span class="eyebrow rv">Bestsellers</span><h2 class="h1" data-split>Pieces our collectors <em>return</em> to</h2></div>
          <a href="#/shop?sort=popular" class="link-line rv">Shop bestsellers ${ic('arrow')}</a>
        </div>
        <div class="best">${best.map((p, i) => i === 0 ? card(p, i).split('w=700').join('w=1400') : card(p, i)).join('')}</div>
      </div>
    </section>

    <section class="hgal" id="hgal">
      <div class="hgal__sticky">
        <div class="hgal__head">
          <div><span class="eyebrow rv">Editorial Gallery</span><h2 class="h1" data-split style="margin-top:18px">Objects, <em>at rest</em></h2></div>
          <p class="lead rv">Scroll through quiet corners where our ceramics live — on shelves, sills and slow-morning tables.</p>
        </div>
        <div class="hgal__viewport">
          <div class="hgal__track" id="hgalTrack">
            ${GALLERY.map((g, i) => `<figure class="hgal__item" style="margin:0"><img src="${IMG(g, 900)}" alt="CLAYORA ceramics styled at home — ${caps[i]}" loading="lazy" decoding="async"><figcaption class="hgal__cap">${caps[i]} — N°${String(i + 1).padStart(2, '0')}</figcaption></figure>`).join('')}
          </div>
        </div>
        <div class="hgal__progress"><i id="hgalBar"></i></div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="quote">
          <span class="eyebrow no-line rv">Kind Words</span>
          <div class="quote__text rv" id="quoteText"><p class="quote__swap">“${QUOTES[0][0]}”</p></div>
          <div class="quote__by" id="quoteBy">${QUOTES[0][1]}</div>
          <div class="quote__nav" id="quoteNav">${QUOTES.map((_, i) => `<button class="${i === 0 ? 'is-active' : ''}" data-quote="${i}" aria-label="Show testimonial ${i + 1}"></button>`).join('')}</div>
        </div>
      </div>
    </section>

    <section class="news">
      <div class="news__bg"><img src="${IMG(5040767, 1600)}" alt="" loading="lazy"></div>
      <span class="eyebrow no-line rv">The Studio Letter</span>
      <h2 class="display" data-split>A Little More Art in Your <em>Everyday.</em></h2>
      <p class="rv">Kiln openings, first looks at new collections and quiet notes from the studio — once a month, never more.</p>
      <form class="news-form rv" data-newsletter novalidate>
        <input type="email" placeholder="Your email address" aria-label="Email address" required>
        <button class="btn" type="submit"><span class="btn__text">Subscribe</span><span class="btn__arrow">${ic('arrow')}${ic('arrow')}</span></button>
      </form>
      <div class="form-msg" aria-live="polite"></div>
    </section>`;
  }
  function initHome() {
    let qi = 0, timer;
    const show = i => {
      qi = i;
      const t = $('#quoteText'), b = $('#quoteBy');
      if (!t) return clearInterval(timer);
      t.innerHTML = `<p class="quote__swap">“${QUOTES[i][0]}”</p>`;
      b.textContent = QUOTES[i][1];
      $$('#quoteNav button').forEach((x, n) => x.classList.toggle('is-active', n === i));
    };
    const start = () => { clearInterval(timer); timer = setInterval(() => show((qi + 1) % QUOTES.length), 6500); };
    $('#quoteNav').addEventListener('click', e => { const b = e.target.closest('[data-quote]'); if (b) { show(+b.dataset.quote); start(); } });
    start();
    cleanup.push(() => clearInterval(timer));
  }

  /* ---------------- SHOP ---------------- */
  const PRICE_MIN = 500, PRICE_MAX = 6000;
  const TYPES = [...new Set(PRODUCTS.map(p => p.type))];
  const SORTS = [['featured', 'Featured'], ['newest', 'Newest'], ['popular', 'Most popular'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low']];
  let S = null;
  const freshShop = () => ({ q: '', cat: 'all', min: PRICE_MIN, max: PRICE_MAX, colors: new Set(), materials: new Set(), types: new Set(), sort: 'featured', view: store.get('view', 'grid') });

  function filtered() {
    let list = S.q ? search(S.q) : [...PRODUCTS];
    list = list.filter(p =>
      (S.cat === 'all' || p.cat === S.cat) &&
      p.price >= S.min && p.price <= S.max &&
      (!S.colors.size || p.colors.some(c => S.colors.has(c))) &&
      (!S.materials.size || S.materials.has(p.material)) &&
      (!S.types.size || S.types.has(p.type)));
    const sorters = {
      newest: (a, b) => b.added - a.added, popular: (a, b) => b.pop - a.pop,
      'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price,
    };
    if (sorters[S.sort]) list.sort(sorters[S.sort]);
    return list;
  }

  function pageShop(query) {
    S = freshShop();
    S.q = query.get('q') || '';
    if (catOf(query.get('cat'))) S.cat = query.get('cat');
    if (SORTS.some(s => s[0] === query.get('sort'))) S.sort = query.get('sort');
    const check = (name, val, label, count) => `<label class="check"><input type="checkbox" data-f="${name}" value="${val}"><i>${ic('check')}</i>${label}<em>${count}</em></label>`;
    const title = S.cat !== 'all' ? catOf(S.cat).name.split(' ') : null;
    return `
    <section class="phead">
      <div class="container">
        <div class="crumbs rv"><a href="#/">Home</a><span>/</span><span style="opacity:1">Shop</span></div>
        <div class="phead__row">
          <h1 class="display" data-split>${title ? `${title.slice(0, -1).join(' ')} <em>${title.slice(-1)}</em>` : 'The <em>Shop</em>'}</h1>
          <p class="lead rv">Every piece is made by hand in small batches. Search, filter and find the one that belongs on your shelf.</p>
        </div>
      </div>
    </section>
    <section class="container">
      <div class="shop-bar rv">
        <div class="searchbox">${ic('search')}
          <input id="shopSearch" type="search" placeholder="Search by name, category, material or colour…" value="${esc(S.q)}" autocomplete="off" aria-label="Search products" role="combobox" aria-expanded="false" aria-controls="shopSuggest">
          <button class="clear ${S.q ? 'is-on' : ''}" id="shopClear" aria-label="Clear search">${ic('close')}</button>
        </div>
        <div class="suggest" id="shopSuggest" role="listbox"></div>
      </div>
      <div class="cat-chips rv" id="catChips">
        <button class="chip" data-cat="all">All pieces <sup>${PRODUCTS.length}</sup></button>
        ${CATEGORIES.map(c => `<button class="chip" data-cat="${c.id}">${c.short} <sup>${PRODUCTS.filter(p => p.cat === c.id).length}</sup></button>`).join('')}
      </div>
      <div class="shop">
        <div class="filter-scrim" id="filterScrim"></div>
        <aside class="filters" id="filters" aria-label="Filters">
          <div class="filters__head"><h4>Filters</h4><button class="close-btn" data-close-filters aria-label="Close filters">${ic('close')}</button></div>
          <div class="fgroup">
            <h5>Price <span id="priceLabel"></span></h5>
            <div class="range">
              <div class="range__track"></div><div class="range__fill" id="rangeFill"></div>
              <input type="range" id="pMin" min="${PRICE_MIN}" max="${PRICE_MAX}" step="50" value="${PRICE_MIN}" aria-label="Minimum price">
              <input type="range" id="pMax" min="${PRICE_MIN}" max="${PRICE_MAX}" step="50" value="${PRICE_MAX}" aria-label="Maximum price">
            </div>
            <div class="range__vals"><span id="pMinV"></span><span id="pMaxV"></span></div>
          </div>
          <div class="fgroup">
            <h5>Colour <span id="colorLabel">Any</span></h5>
            <div class="swatches">${Object.entries(COLORS).map(([k, c]) => `<button class="swatch" data-color="${k}" style="background:${c.hex}" aria-label="${c.name}" title="${c.name}" aria-pressed="false"></button>`).join('')}</div>
          </div>
          <div class="fgroup"><h5>Material</h5>${MATERIALS.map(m => check('materials', m, m, PRODUCTS.filter(p => p.material === m).length)).join('')}</div>
          <div class="fgroup"><h5>Product type</h5>${TYPES.map(t => check('types', t, t, PRODUCTS.filter(p => p.type === t).length)).join('')}</div>
          <div class="fgroup"><button class="link-line" data-reset-filters>Reset all filters</button></div>
          <div class="filters__apply">${bbtn('Show results', 'btn--block', 'data-close-filters id="applyFilters"')}</div>
        </aside>
        <div>
          <div class="toolbar">
            <div class="toolbar__count" id="resultCount" aria-live="polite"></div>
            <div class="toolbar__right">
              <button class="chip filter-toggle" data-open-filters>${ic('filter')} Filters</button>
              <div class="select" id="sortSelect">
                <button class="select__btn" aria-haspopup="listbox"><span>Sort:</span> <b id="sortLabel"></b> <svg viewBox="0 0 10 10"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></button>
                <div class="select__menu" role="listbox">${SORTS.map(([k, l]) => `<button data-sort="${k}" role="option">${l}</button>`).join('')}</div>
              </div>
              <div class="view-toggle" role="group" aria-label="Layout">
                <button data-view="grid" aria-label="Grid view">${ic('grid')}</button>
                <button data-view="list" aria-label="List view">${ic('list')}</button>
              </div>
            </div>
          </div>
          <div class="active-filters" id="activeFilters"></div>
          <div class="grid grid--3" id="shopGrid"></div>
        </div>
      </div>
    </section>`;
  }

  function initShop() {
    const input = $('#shopSearch'), sug = $('#shopSuggest'), clear = $('#shopClear');
    const pMin = $('#pMin'), pMax = $('#pMax');
    let debounce, focusIdx = -1;

    const syncControls = () => {
      $$('#catChips .chip').forEach(c => c.classList.toggle('is-active', c.dataset.cat === S.cat));
      $$('.swatch').forEach(s => { const on = S.colors.has(s.dataset.color); s.classList.toggle('is-active', on); s.setAttribute('aria-pressed', on); });
      $$('[data-f]').forEach(cb => { cb.checked = S[cb.dataset.f].has(cb.value); });
      $('#colorLabel').textContent = S.colors.size ? [...S.colors].map(c => COLORS[c].name).join(', ') : 'Any';
      pMin.value = S.min; pMax.value = S.max; paintRange();
      $('#sortLabel').textContent = SORTS.find(s => s[0] === S.sort)[1];
      $$('.select__menu button').forEach(b => b.classList.toggle('is-active', b.dataset.sort === S.sort));
      $$('.view-toggle button').forEach(b => b.classList.toggle('is-active', b.dataset.view === S.view));
      clear.classList.toggle('is-on', !!S.q);
    };
    const paintRange = () => {
      const a = (S.min - PRICE_MIN) / (PRICE_MAX - PRICE_MIN) * 100, b = (S.max - PRICE_MIN) / (PRICE_MAX - PRICE_MIN) * 100;
      $('#rangeFill').style.cssText = `left:${a}%;right:${100 - b}%`;
      $('#pMinV').textContent = fmt(S.min); $('#pMaxV').textContent = fmt(S.max) + (S.max === PRICE_MAX ? '+' : '');
      $('#priceLabel').textContent = S.min === PRICE_MIN && S.max === PRICE_MAX ? 'Any' : '';
    };
    const activeChips = () => {
      const chips = [];
      if (S.q) chips.push(['q', '', `“${esc(S.q)}”`]);
      if (S.cat !== 'all') chips.push(['cat', '', catOf(S.cat).short]);
      if (S.min !== PRICE_MIN || S.max !== PRICE_MAX) chips.push(['price', '', `${fmt(S.min)} – ${fmt(S.max)}`]);
      S.colors.forEach(c => chips.push(['colors', c, COLORS[c].name]));
      S.materials.forEach(m => chips.push(['materials', m, m]));
      S.types.forEach(t => chips.push(['types', t, t]));
      $('#activeFilters').innerHTML = chips.map(([k, v, l]) => `<button class="chip is-active" data-unfilter="${k}" data-v="${esc(v)}">${l} ${ic('close')}</button>`).join('') +
        (chips.length > 1 ? `<button class="chip" data-reset-filters>Clear all</button>` : '');
    };
    const render = (loading = true) => {
      syncControls(); activeChips();
      const list = filtered(), grid = $('#shopGrid');
      grid.classList.toggle('is-list', S.view === 'list');
      $('#resultCount').innerHTML = `Showing <b>${list.length}</b> ${list.length === 1 ? 'piece' : 'pieces'}${S.q ? ` for “${esc(S.q)}”` : ''}`;
      $('#applyFilters .btn__text').textContent = `Show ${list.length} ${list.length === 1 ? 'result' : 'results'}`;
      const paint = () => {
        if (!list.length) {
          grid.innerHTML = `<div class="empty" style="grid-column:1/-1">${vaseArt()}<h3>Nothing in the kiln — yet</h3><p>No pieces match ${S.q ? `“${esc(S.q)}”` : 'these filters'}. Try a different word or loosen a filter or two.</p><button class="btn btn--ghost" data-reset-filters><span class="btn__text">Reset filters</span><span class="btn__arrow">${ic('arrow')}${ic('arrow')}</span></button></div>`;
          return;
        }
        grid.innerHTML = list.map((p, i) => card(p, i)).join('');
        observe(grid);
      };
      if (loading && !reduced) {
        grid.innerHTML = Array.from({ length: Math.min(6, Math.max(list.length, 3)) }, () => `<div><div class="skel"></div><div class="skel-line"></div><div class="skel-line short"></div></div>`).join('');
        clearTimeout(render.t); render.t = setTimeout(paint, 380);
      } else paint();
    };

    /* live suggestions */
    const renderSuggest = () => {
      const q = input.value.trim();
      if (!q) { sug.classList.remove('is-open'); input.setAttribute('aria-expanded', 'false'); return; }
      const res = search(q).slice(0, 5);
      const cats = CATEGORIES.filter(c => (c.name + ' ' + c.short).toLowerCase().includes(q.toLowerCase())).slice(0, 2);
      focusIdx = -1;
      sug.innerHTML = (cats.length ? `<div class="lbl">Categories</div>` + cats.map(c => `<button data-cat="${c.id}" data-suggest-cat><img src="${IMG(c.img, 120)}" alt=""><span><b>${hl(c.name, q)}</b><small>Browse category</small></span></button>`).join('') : '') +
        (res.length ? `<div class="lbl">Pieces</div>` + res.map(p => `<a href="#/product/${p.id}" role="option"><img src="${IMG(p.imgs[0], 120)}" alt=""><span><b>${hl(p.name, q)}</b><small>${catOf(p.cat).short} · ${p.material}</small></span><span class="price">${fmt(p.price)}</span></a>`).join('')
          : `<div class="lbl">No matches for “${esc(q)}” — try “vase”, “mug” or “terracotta”</div>`);
      sug.classList.add('is-open'); input.setAttribute('aria-expanded', 'true');
    };
    input.addEventListener('input', () => {
      renderSuggest(); clear.classList.toggle('is-on', !!input.value);
      clearTimeout(debounce);
      debounce = setTimeout(() => { S.q = input.value.trim(); render(); }, 320);
    });
    input.addEventListener('focus', renderSuggest);
    input.addEventListener('keydown', e => {
      const items = $$('a, button', sug);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!items.length) return;
        focusIdx = (focusIdx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach((x, i) => x.classList.toggle('is-focus', i === focusIdx));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (focusIdx >= 0 && items[focusIdx]) { items[focusIdx].click(); return; }
        S.q = input.value.trim(); sug.classList.remove('is-open'); render(); input.blur();
      } else if (e.key === 'Escape') { sug.classList.remove('is-open'); }
    });
    sug.addEventListener('click', e => {
      const c = e.target.closest('[data-suggest-cat]');
      if (c) { S.cat = c.dataset.cat; S.q = ''; input.value = ''; sug.classList.remove('is-open'); render(); }
    });
    const outside = e => { if (!e.target.closest('.shop-bar')) sug.classList.remove('is-open'); if (!e.target.closest('#sortSelect')) $('#sortSelect') && $('#sortSelect').classList.remove('is-open'); };
    document.addEventListener('click', outside);
    cleanup.push(() => document.removeEventListener('click', outside));
    clear.addEventListener('click', () => { input.value = ''; S.q = ''; sug.classList.remove('is-open'); render(); input.focus(); });

    /* filters */
    $('#catChips').addEventListener('click', e => { const c = e.target.closest('[data-cat]'); if (c) { S.cat = c.dataset.cat; render(); } });
    $$('.swatch').forEach(s => s.addEventListener('click', () => { const k = s.dataset.color; S.colors.has(k) ? S.colors.delete(k) : S.colors.add(k); render(); }));
    $$('[data-f]').forEach(cb => cb.addEventListener('change', () => { const set = S[cb.dataset.f]; cb.checked ? set.add(cb.value) : set.delete(cb.value); render(); }));
    const onRange = e => {
      let a = +pMin.value, b = +pMax.value;
      if (a > b - 200) { if (e.target === pMin) a = b - 200; else b = a + 200; }
      S.min = clamp(a, PRICE_MIN, PRICE_MAX); S.max = clamp(b, PRICE_MIN, PRICE_MAX);
      paintRange();
      clearTimeout(onRange.t); onRange.t = setTimeout(() => render(), 250);
    };
    pMin.addEventListener('input', onRange); pMax.addEventListener('input', onRange);
    $('#sortSelect .select__btn').addEventListener('click', () => $('#sortSelect').classList.toggle('is-open'));
    $$('[data-sort]').forEach(b => b.addEventListener('click', () => { S.sort = b.dataset.sort; $('#sortSelect').classList.remove('is-open'); render(); }));
    $$('[data-view]').forEach(b => b.addEventListener('click', () => { S.view = b.dataset.view; store.set('view', S.view); render(false); }));

    const view = $('#view');
    const onClick = e => {
      if (e.target.closest('[data-reset-filters]')) { const v = S.view; S = freshShop(); S.view = v; input.value = ''; render(); }
      const u = e.target.closest('[data-unfilter]');
      if (u) {
        const k = u.dataset.unfilter, v = u.dataset.v;
        if (k === 'q') { S.q = ''; input.value = ''; } else if (k === 'cat') S.cat = 'all';
        else if (k === 'price') { S.min = PRICE_MIN; S.max = PRICE_MAX; } else S[k].delete(v);
        render();
      }
      if (e.target.closest('[data-open-filters]')) { $('#filters').classList.add('is-open'); $('#filters').setAttribute('data-lenis-prevent', ''); $('#filterScrim').classList.add('is-open'); lock(true); }
      if (e.target.closest('[data-close-filters]') || e.target.id === 'filterScrim') { $('#filters').classList.remove('is-open'); $('#filters').removeAttribute('data-lenis-prevent'); $('#filterScrim').classList.remove('is-open'); lock(false); }
    };
    view.addEventListener('click', onClick);
    cleanup.push(() => view.removeEventListener('click', onClick));
    render(false);
  }

  /* ---------------- PRODUCT ---------------- */
  let PD = null;
  function pageProduct(id) {
    const p = byId(id);
    if (!p) return page404();
    PD = { p, img: 0, color: p.colors[0], qty: 1 };
    const c = catOf(p.cat);
    const related = [...PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id), ...PRODUCTS.filter(x => x.cat !== p.cat).sort((a, b) => b.pop - a.pop)].slice(0, 4);
    const on = wish.includes(p.id);
    return `
    <section class="container page-top">
      <div class="crumbs rv"><a href="#/">Home</a><span>/</span><a href="#/shop">Shop</a><span>/</span><a href="#/shop?cat=${c.id}">${c.short}</a><span>/</span><span style="opacity:1">${esc(p.name)}</span></div>
      <div class="pdp">
        <div class="pdp__gallery rv-fade">
          <div class="pdp__thumbs">${p.imgs.map((im, i) => `<button class="${i === 0 ? 'is-active' : ''}" data-thumb="${i}" aria-label="View image ${i + 1}"><img src="${IMG(im, 240)}" alt=""></button>`).join('')}</div>
          <div class="pdp__main" id="pdpMain" data-cursor="zoom">
            <img src="${IMG(p.imgs[0], 1400)}" alt="${esc(p.name)} — view 1">
            <span class="pdp__count" id="pdpCount">01 / ${String(p.imgs.length).padStart(2, '0')}</span>
            <div class="pdp__arrows"><button data-step="-1" aria-label="Previous image">${ic('arrowL')}</button><button data-step="1" aria-label="Next image">${ic('arrow')}</button></div>
          </div>
        </div>
        <div class="pdp__info">
          <span class="eyebrow rv">${c.name}${p.badge ? ` · ${p.badge}` : ''}</span>
          <h1 class="h1" data-split>${esc(p.name)}</h1>
          <div class="pdp__rating rv">${stars(p.rating)} <span><b style="color:var(--brown)">${p.rating}</b> · ${p.reviews} reviews</span></div>
          <div class="pdp__price rv">${fmt(p.price)}</div>
          <div class="pdp__tax rv">Inclusive of all taxes · Free shipping over ${fmt(FREE_SHIP)}</div>
          <p class="pdp__desc rv">${p.desc}</p>
          <div class="opt rv">
            <div class="opt__label">Colour <span id="colorName">${COLORS[PD.color].name}</span></div>
            <div class="swatches">${p.colors.map((k, i) => `<button class="swatch ${i === 0 ? 'is-active' : ''}" data-pcolor="${k}" style="background:${COLORS[k].hex}" aria-label="${COLORS[k].name}" aria-pressed="${i === 0}"></button>`).join('')}</div>
          </div>
          <div class="opt rv">
            <div class="opt__label">Quantity</div>
            <div class="pdp__actions">
              <div class="stepper stepper--lg"><button data-pqty="-1" aria-label="Decrease quantity">${ic('minus')}</button><span id="pQty">1</span><button data-pqty="1" aria-label="Increase quantity">${ic('plus')}</button></div>
              <button class="btn" id="pdpAdd" data-magnetic><span class="btn__text">Add to Cart — <span id="pdpTotal">${fmt(p.price)}</span></span></button>
              <button class="pdp__wish ${on ? 'is-on' : ''}" data-wish="${p.id}" aria-label="Add to wishlist" aria-pressed="${on}">${ic('heart')}</button>
            </div>
          </div>
          <div class="delivery rv">
            <div class="delivery__row">${ic('truck')}<div><b>Estimated delivery: ${eta(4, 6)}</b><span>Ships from our Bangalore studio within 2 working days.</span>
              <form class="pin" id="pinForm" novalidate><input id="pinInput" inputmode="numeric" maxlength="6" placeholder="Enter pincode for exact date" aria-label="Pincode"><button class="btn btn--sm btn--plain" type="submit"><span class="btn__text">Check</span></button></form>
              <div class="pin-msg" id="pinMsg" aria-live="polite"></div></div></div>
            <div class="delivery__row">${ic('return')}<div><b>14-day easy returns</b><span>Arrived broken? We replace it, free.</span></div></div>
            <div class="delivery__row">${ic('shield')}<div><b>Secure checkout</b><span>UPI, cards, net banking & wallets.</span></div></div>
          </div>
          <div class="acc rv">
            <div class="acc__item is-open"><button class="acc__btn" data-acc>Material & dimensions<i></i></button><div class="acc__panel"><div><dl>
              <dt>Material</dt><dd>${p.material}</dd><dt>Dimensions</dt><dd>${p.dims}</dd><dt>Weight</dt><dd>${p.weight}</dd>
              <dt>Finish</dt><dd>${p.material === 'Terracotta' ? 'Burnished, unglazed exterior' : p.material === 'Raku' ? 'Raku-fired crackle glaze' : 'Food-safe satin glaze'}</dd>
              <dt>Colours</dt><dd>${p.colors.map(k => COLORS[k].name).join(', ')}</dd></dl></div></div></div>
            <div class="acc__item"><button class="acc__btn" data-acc>Care<i></i></button><div class="acc__panel"><div><p>${p.material === 'Raku' ? 'Raku pieces are decorative — wipe gently with a dry cloth and keep away from water.' : 'Dishwasher and microwave safe. Avoid sudden temperature changes. Hand-washing will keep the glaze beautiful for longer.'} Small variations in colour and form are the signature of the hand.</p></div></div></div>
            <div class="acc__item"><button class="acc__btn" data-acc>Shipping & returns<i></i></button><div class="acc__panel"><div><p>Standard delivery in 4–6 working days (free over ${fmt(FREE_SHIP)}, otherwise ₹150). Express 2–3 days for ₹350. Every piece is wrapped in kraft and moulded pulp — never plastic. Returns accepted within 14 days.</p></div></div></div>
          </div>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="s-head"><div><span class="eyebrow rv">You may also love</span><h2 class="h1" data-split>Related <em>pieces</em></h2></div><a href="#/shop?cat=${c.id}" class="link-line rv">More ${c.short.toLowerCase()} ${ic('arrow')}</a></div>
        <div class="grid">${related.map(card).join('')}</div>
      </div>
    </section>
    <div class="pdp-bar" id="pdpBar"><b>${esc(p.name)}<small>${fmt(p.price)}</small></b><button class="btn btn--sm btn--plain" data-pdp-add><span class="btn__text">Add to Cart</span></button></div>`;
  }
  function initProduct() {
    if (!PD) return;
    const { p } = PD, main = $('#pdpMain');
    const setImg = i => {
      PD.img = (i + p.imgs.length) % p.imgs.length;
      const old = $('img', main);
      const img = new Image(); img.src = IMG(p.imgs[PD.img], 1400); img.alt = `${p.name} — view ${PD.img + 1}`;
      img.style.opacity = '0';
      main.insertBefore(img, old.nextSibling);
      requestAnimationFrame(() => requestAnimationFrame(() => { img.style.opacity = ''; old.classList.add('is-leaving'); }));
      setTimeout(() => old.remove(), 800);
      $$('[data-thumb]').forEach(b => b.classList.toggle('is-active', +b.dataset.thumb === PD.img));
      $('#pdpCount').textContent = `${String(PD.img + 1).padStart(2, '0')} / ${String(p.imgs.length).padStart(2, '0')}`;
    };
    $$('[data-thumb]').forEach(b => b.addEventListener('click', () => setImg(+b.dataset.thumb)));
    $$('[data-step]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); setImg(PD.img + +b.dataset.step); }));
    if (!isTouch) {
      main.addEventListener('mousemove', e => {
        if (e.target.closest('.pdp__arrows')) { main.classList.remove('is-zoom'); return; }
        const r = main.getBoundingClientRect();
        $$('img', main).forEach(im => im.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`);
        main.classList.add('is-zoom');
      });
      main.addEventListener('mouseleave', () => main.classList.remove('is-zoom'));
    } else {
      let sx = 0;
      main.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
      main.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) setImg(PD.img + (dx < 0 ? 1 : -1)); });
    }
    $$('[data-pcolor]').forEach(b => b.addEventListener('click', () => {
      PD.color = b.dataset.pcolor;
      $$('[data-pcolor]').forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
      $('#colorName').textContent = COLORS[PD.color].name;
    }));
    $$('[data-pqty]').forEach(b => b.addEventListener('click', () => {
      PD.qty = clamp(PD.qty + +b.dataset.pqty, 1, 10);
      $('#pQty').textContent = PD.qty; $('#pdpTotal').textContent = fmt(p.price * PD.qty);
    }));
    const add = () => {
      addToCart(p.id, PD.color, PD.qty, $('img:last-of-type', main));
      const b = $('#pdpAdd .btn__text'); const prev = b.innerHTML;
      b.innerHTML = 'Added to your bag ✓';
      setTimeout(() => { if (b.isConnected) b.innerHTML = prev; }, 1800);
    };
    $('#pdpAdd').addEventListener('click', add);
    $('[data-pdp-add]').addEventListener('click', add);
    $('#pinForm').addEventListener('submit', e => {
      e.preventDefault();
      const v = $('#pinInput').value.trim(), m = $('#pinMsg');
      if (!/^[1-9]\d{5}$/.test(v)) { m.className = 'pin-msg err'; m.textContent = 'Please enter a valid 6-digit pincode.'; return; }
      const metro = /^(56|40|11|60|70|50)/.test(v);
      m.className = 'pin-msg ok';
      m.textContent = metro ? `Delivers to ${v} by ${fmtDate(addDays(3), { weekday: 'long', day: 'numeric', month: 'short' })} · Express available` : `Delivers to ${v} by ${fmtDate(addDays(6), { weekday: 'long', day: 'numeric', month: 'short' })}`;
    });
    $('#pinInput').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); });
  }

  /* ---------------- WISHLIST ---------------- */
  function pageWishlist() {
    return `
    <section class="phead"><div class="container">
      <div class="crumbs rv"><a href="#/">Home</a><span>/</span><span style="opacity:1">Wishlist</span></div>
      <div class="phead__row"><h1 class="display" data-split>Saved <em>Pieces</em></h1><p class="lead rv" id="wlLead"></p></div>
    </div></section>
    <section class="container"><div id="wlWrap"></div></section>`;
  }
  function renderWishlist() {
    const w = $('#wlWrap'); if (!w) return;
    $('#wlLead').textContent = wish.length ? `${wish.length} ${wish.length === 1 ? 'piece' : 'pieces'} you’ve fallen for. Move them to your bag whenever you’re ready.` : 'A place for the pieces that catch your eye.';
    if (!wish.length) {
      w.innerHTML = `<div class="empty">${vaseArt()}<h3>Your wishlist is empty</h3><p>Tap the heart on any piece to keep it here. Good things are worth coming back to.</p>${btn('Discover the shop', '#/shop')}</div>`;
      return;
    }
    w.innerHTML = `<div class="grid">${wish.map(byId).map((p, i) => card(p, i, `<div class="wl-actions"><button class="btn btn--sm" data-move-cart="${p.id}"><span class="btn__text">Move to Cart</span></button><button class="wl-remove" data-wl-remove="${p.id}" aria-label="Remove ${esc(p.name)} from wishlist">${ic('close')}</button></div>`)).join('')}</div>`;
    observe(w);
  }

  /* ---------------- CART ---------------- */
  function pageCart() {
    return `
    <section class="phead"><div class="container">
      <div class="crumbs rv"><a href="#/">Home</a><span>/</span><span style="opacity:1">Shopping Bag</span></div>
      <div class="phead__row"><h1 class="display" data-split>Your <em>Bag</em></h1><p class="lead rv">Handmade pieces, wrapped in kraft and moulded pulp — never plastic.</p></div>
    </div></section>
    <section class="container"><div id="cartWrap"></div></section>`;
  }
  const lineKey = i => i.id + '|' + i.color;
  function lineHTML(i) {
    const p = byId(i.id), k = lineKey(i);
    return `<div class="line" data-line="${k}">
      <div class="line__prod">
        <a class="line__img" href="#/product/${p.id}"><img src="${IMG(p.imgs[0], 300)}" alt="${esc(p.name)}"></a>
        <div><a href="#/product/${p.id}" class="line__name">${esc(p.name)}</a>
          <div class="line__meta">${dot(i.color)} ${COLORS[i.color].name} · ${p.material}</div>
          <div class="line__actions"><button data-save-later="${k}">${ic('heart')} Save for later</button><button data-remove="${k}">${ic('trash')} Remove</button></div>
        </div>
      </div>
      <div class="stepper"><button data-qty="${k}" data-delta="-1" aria-label="Decrease quantity">${ic('minus')}</button><span data-qty-val>${i.qty}</span><button data-qty="${k}" data-delta="1" aria-label="Increase quantity">${ic('plus')}</button></div>
      <div class="line__total"><span data-line-total>${fmt(p.price * i.qty)}</span><span class="line__unit">${fmt(p.price)} each</span></div>
    </div>`;
  }
  function summaryHTML(t, { checkout = false, method = 'standard' } = {}) {
    const c = coupon && COUPONS[coupon];
    const left = FREE_SHIP - t.sub;
    return `
      <div class="summary__row"><span>Subtotal (${cartQty()} ${cartQty() === 1 ? 'item' : 'items'})</span><b data-s="sub">${fmt(t.sub)}</b></div>
      <div class="summary__row discount" ${t.disc ? '' : 'hidden'}><span>Discount ${c ? `(${coupon})` : ''}</span><b data-s="disc">− ${fmt(t.disc)}</b></div>
      <div class="summary__row"><span>Shipping${checkout ? ` · ${method === 'express' ? 'Express' : method === 'pickup' ? 'Studio pick-up' : 'Standard'}` : ''}</span><b data-s="ship">${t.ship ? fmt(t.ship) : 'Free'}</b></div>
      ${!checkout && left > 0 ? `<div class="ship-bar" style="margin:6px 0 4px">Add <b>${fmt(left)}</b> more for free shipping<div class="ship-bar__track"><i style="width:${t.sub / FREE_SHIP * 100}%"></i></div></div>` : ''}
      <div class="coupon">
        <input id="couponInput" placeholder="Coupon code" value="${coupon || ''}" aria-label="Coupon code" ${coupon ? 'disabled' : ''}>
        <button class="btn btn--sm btn--plain ${coupon ? 'btn--ghost' : ''}" id="couponBtn"><span class="btn__text">${coupon ? 'Remove' : 'Apply'}</span></button>
      </div>
      <div class="coupon-msg ${c ? 'ok' : ''}" id="couponMsg">${c ? `✓ ${c.label} applied` : ''}</div>
      ${!coupon ? `<div class="coupon-hint">Try <code data-code="CLAY10">CLAY10</code> or <code data-code="FIRSTFIRE">FIRSTFIRE</code></div>` : ''}
      <div class="summary__total"><span>Total</span><b data-s="total">${fmt(t.total)}</b></div>`;
  }
  function renderCart() {
    const w = $('#cartWrap'); if (!w) return;
    if (!cart.length) {
      w.innerHTML = `<div class="empty">${vaseArt('<path class="draw" d="M70 100c10-6 20-8 30-8s20 2 30 8"/>')}<h3>Your bag is waiting</h3><p>Nothing here yet. Wander through the studio and bring something handmade home.</p>${btn('Start shopping', '#/shop')}</div>`;
      return;
    }
    const t = totals();
    w.innerHTML = `<div class="cart">
      <div>
        <div class="cart__head"><span>Product</span><span>Quantity</span><span>Total</span></div>
        <div id="cartLines">${cart.map(lineHTML).join('')}</div>
        <div style="margin-top:28px"><a href="#/shop" class="link-line">${ic('arrowL')} Continue shopping</a></div>
      </div>
      <aside class="summary"><h3>Order summary</h3><div id="sumBody">${summaryHTML(t)}</div>
        <div style="margin-top:22px">${btn('Proceed to Checkout', '#/checkout', 'btn--block')}</div>
        <div class="trust"><div>${ic('lock')}Secure payment</div><div>${ic('truck')}Insured shipping</div><div>${ic('return')}14-day returns</div></div>
      </aside></div>`;
  }
  function refreshSummary() {
    const b = $('#sumBody'); if (!b) return;
    const method = CO ? CO.method : 'standard';
    b.innerHTML = summaryHTML(totals(method), { checkout: !!CO, method });
    const tb = $('[data-s="total"]', b); tb.classList.add('flash');
    if (CO) { const pb = $('#placeTotal'); if (pb) pb.textContent = fmt(totals(method).total); }
  }

  /* ---------------- CHECKOUT ---------------- */
  let CO = null;
  const STATES = ['Karnataka', 'Maharashtra', 'Delhi', 'Tamil Nadu', 'Kerala', 'Telangana', 'West Bengal', 'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'Punjab', 'Goa', 'Haryana', 'Andhra Pradesh', 'Madhya Pradesh', 'Odisha', 'Assam', 'Bihar'];
  const field = (id, label, { type = 'text', full = false, val = '', attrs = '' } = {}) =>
    `<div class="field ${full ? 'full' : ''}"><input id="${id}" name="${id}" type="${type}" placeholder=" " value="${esc(val)}" ${attrs}><label for="${id}">${label}</label><span class="err"></span></div>`;

  function pageCheckout() {
    if (!cart.length) {
      CO = null;
      return `<section class="phead"><div class="container"><div class="empty">${vaseArt()}<h3>Nothing to check out</h3><p>Your bag is empty — add a piece or two and come back.</p>${btn('Go to shop', '#/shop')}</div></div></section>`;
    }
    CO = { method: 'standard', pay: 'upi', upiApp: null, wallet: 'paytm' };
    const a = addresses.find(x => x.def) || addresses[0] || {};
    return `
    <section class="phead" style="padding-bottom:30px"><div class="container">
      <div class="crumbs rv"><a href="#/">Home</a><span>/</span><a href="#/cart">Bag</a><span>/</span><span style="opacity:1">Checkout</span></div>
      <h1 class="display" data-split>Check<em>out</em></h1>
    </div></section>
    <section class="container">
      <div class="steps rv" id="steps">
        <div class="steps__item is-active" data-step-i="0"><i>1</i><span>Information</span></div><div class="steps__sep"></div>
        <div class="steps__item" data-step-i="1"><i>2</i><span>Delivery</span></div><div class="steps__sep"></div>
        <div class="steps__item" data-step-i="2"><i>3</i><span>Payment</span></div>
      </div>
      <div class="co">
        <form id="coForm" novalidate>
          <div class="co-block rv" data-block="0">
            <h3>Contact <small>01</small></h3><p>We’ll send your order confirmation and tracking here.</p>
            <div class="fields">
              ${field('fFirst', 'First name', { val: profile.first, attrs: 'autocomplete="given-name"' })}
              ${field('fLast', 'Last name', { val: profile.last, attrs: 'autocomplete="family-name"' })}
              ${field('fEmail', 'Email address', { type: 'email', val: profile.email, attrs: 'autocomplete="email"' })}
              ${field('fPhone', 'Mobile number (+91)', { type: 'tel', val: profile.phone, attrs: 'autocomplete="tel" inputmode="numeric"' })}
            </div>
          </div>
          <div class="co-block rv" data-block="1">
            <h3>Delivery address <small>02</small></h3><p>Choose a saved address or enter a new one.</p>
            ${addresses.length ? `<div class="subject-chips" style="margin-bottom:18px">${addresses.map(x => `<button type="button" class="chip ${x.id === a.id ? 'is-active' : ''}" data-addr="${x.id}">${ic('pin')} ${esc(x.label)}</button>`).join('')}<button type="button" class="chip" data-addr="new">${ic('plus')} New address</button></div>` : ''}
            <div class="fields">
              ${field('fAddr', 'House no., street, area', { full: true, val: a.line || '', attrs: 'autocomplete="street-address"' })}
              ${field('fCity', 'City', { val: a.city || '', attrs: 'autocomplete="address-level2"' })}
              <div class="field has-select"><select id="fState" name="fState"><option value="">Select state</option>${STATES.map(s => `<option ${s === a.state ? 'selected' : ''}>${s}</option>`).join('')}</select><label for="fState">State</label><span class="err"></span></div>
              ${field('fPin', 'Pincode', { val: a.pin || '', attrs: 'inputmode="numeric" maxlength="6" autocomplete="postal-code"' })}
              ${field('fLand', 'Landmark (optional)', {})}
            </div>
            <div class="opt__label" style="margin:28px 0 14px">Delivery method</div>
            <div class="radio-cards" id="methods">
              ${[['standard', 'Standard delivery', `4–6 working days · ${eta(4, 6)}`], ['express', 'Express delivery', `2–3 working days · ${eta(2, 3)}`], ['pickup', 'Studio pick-up', 'Indiranagar, Bangalore · ready in 2 days']]
                .map(([k, b, s]) => `<label class="radio-card ${k === 'standard' ? 'is-checked' : ''}"><input type="radio" name="method" value="${k}" ${k === 'standard' ? 'checked' : ''}><i></i><span><b>${b}</b><small>${s}</small></span><span class="price" data-mprice="${k}"></span></label>`).join('')}
            </div>
          </div>
          <div class="co-block rv" data-block="2">
            <h3>Payment <small>03</small></h3><p>All transactions are encrypted. This is a design showcase — no payment is processed.</p>
            <div class="pay-tabs" role="tablist">
              ${[['upi', 'UPI', 'upi'], ['card', 'Credit / Debit', 'card'], ['net', 'Net Banking', 'bank'], ['wallet', 'Wallets', 'wallet']].map(([k, l, i]) => `<button type="button" class="pay-tab ${k === 'upi' ? 'is-active' : ''}" data-pay="${k}" role="tab">${ic(i)}${l}</button>`).join('')}
            </div>
            <div id="payPanel"></div>
            <div class="secure-note">${ic('lock')} 256-bit SSL encryption · PCI-DSS compliant gateway</div>
          </div>
        </form>
        <aside class="summary rv">
          <h3>Your order</h3>
          <div class="co-items" data-lenis-prevent>${cart.map(i => { const p = byId(i.id); return `<div class="co-item"><div class="co-item__img"><img src="${IMG(p.imgs[0], 200)}" alt=""><sup>${i.qty}</sup></div><div><b>${esc(p.name)}</b><small>${COLORS[i.color].name}</small></div><span class="price">${fmt(p.price * i.qty)}</span></div>`; }).join('')}</div>
          <div id="sumBody"></div>
          <div style="margin-top:22px"><button class="btn btn--block" id="placeOrder" data-magnetic><span class="btn__text">Place Order · <span id="placeTotal"></span></span></button></div>
          <div class="trust"><div>${ic('lock')}Secure</div><div>${ic('truck')}Insured</div><div>${ic('return')}Returns</div></div>
        </aside>
      </div>
    </section>`;
  }
  function payPanel(k) {
    if (k === 'upi') return `<div class="pay-panel"><div class="fields">${field('fUpi', 'UPI ID (e.g. name@okaxis)', { full: true })}</div>
      <div class="opt__label" style="margin:18px 0 0">Or pay with an app</div>
      <div class="upi-apps">${['Google Pay', 'PhonePe', 'Paytm', 'BHIM'].map(a => `<button type="button" data-upi="${a}" class="${CO.upiApp === a ? 'is-active' : ''}">${a}</button>`).join('')}</div></div>`;
    if (k === 'card') return `<div class="pay-panel">
      <div class="ccard" id="ccard"><div class="ccard__top"><span class="ccard__chip"></span><span class="ccard__brand" id="ccBrand">CLAYORA</span></div>
        <div class="ccard__num" id="ccNum">•••• •••• •••• ••••</div>
        <div class="ccard__bottom"><div><small>Card holder</small><span id="ccName">YOUR NAME</span></div><div><small>Expires</small><span id="ccExp">MM/YY</span></div></div></div>
      <div class="fields">
        ${field('fCard', 'Card number', { full: true, attrs: 'inputmode="numeric" autocomplete="cc-number" maxlength="19"' })}
        ${field('fCName', 'Name on card', { full: true, attrs: 'autocomplete="cc-name"' })}
        ${field('fExp', 'Expiry (MM/YY)', { attrs: 'inputmode="numeric" autocomplete="cc-exp" maxlength="5"' })}
        ${field('fCvv', 'CVV', { type: 'password', attrs: 'inputmode="numeric" autocomplete="cc-csc" maxlength="4"' })}
      </div></div>`;
    if (k === 'net') return `<div class="pay-panel"><div class="fields"><div class="field has-select full"><select id="fBank"><option value="">Choose your bank</option>${['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Bank of Baroda', 'Yes Bank', 'IndusInd Bank'].map(b => `<option>${b}</option>`).join('')}</select><label for="fBank">Bank</label><span class="err"></span></div></div>
      <p class="muted" style="font-size:13px;margin-top:14px">You’ll be redirected to your bank’s secure page to complete payment.</p></div>`;
    return `<div class="pay-panel"><div class="radio-cards">${[['paytm', 'Paytm Wallet', 'Link & pay instantly'], ['amazon', 'Amazon Pay', 'Pay with your balance'], ['mobikwik', 'MobiKwik', 'Get 5% SuperCash']]
      .map(([v, b, s]) => `<label class="radio-card ${CO.wallet === v ? 'is-checked' : ''}"><input type="radio" name="wallet" value="${v}" ${CO.wallet === v ? 'checked' : ''}><i></i><span><b>${b}</b><small>${s}</small></span></label>`).join('')}</div></div>`;
  }
  function initCheckout() {
    if (!CO) return;
    const form = $('#coForm');
    const setPay = k => {
      CO.pay = k;
      $$('[data-pay]').forEach(b => b.classList.toggle('is-active', b.dataset.pay === k));
      $('#payPanel').innerHTML = payPanel(k);
      if (k === 'card') bindCard();
    };
    const mprice = () => {
      const sub = subTotal();
      $$('[data-mprice]').forEach(el => { const s = shipFor(sub, el.dataset.mprice); el.textContent = s ? fmt(s) : 'Free'; });
    };
    $$('[data-pay]').forEach(b => b.addEventListener('click', () => setPay(b.dataset.pay)));
    form.addEventListener('change', e => {
      if (e.target.name === 'method') {
        CO.method = e.target.value;
        $$('#methods .radio-card').forEach(c => c.classList.toggle('is-checked', $('input', c).checked));
        refreshSummary();
      }
      if (e.target.name === 'wallet') { CO.wallet = e.target.value; $$('#payPanel .radio-card').forEach(c => c.classList.toggle('is-checked', $('input', c).checked)); }
    });
    form.addEventListener('click', e => {
      const u = e.target.closest('[data-upi]');
      if (u) { CO.upiApp = CO.upiApp === u.dataset.upi ? null : u.dataset.upi; $$('[data-upi]').forEach(x => x.classList.toggle('is-active', x.dataset.upi === CO.upiApp)); clearErr($('#fUpi')); }
      const ad = e.target.closest('[data-addr]');
      if (ad) {
        $$('[data-addr]').forEach(x => x.classList.toggle('is-active', x === ad));
        const a = addresses.find(x => x.id === ad.dataset.addr) || { line: '', city: '', state: '', pin: '' };
        $('#fAddr').value = a.line; $('#fCity').value = a.city; $('#fState').value = a.state; $('#fPin').value = a.pin;
        ['#fAddr', '#fCity', '#fState', '#fPin'].forEach(s => clearErr($(s)));
        if (ad.dataset.addr === 'new') $('#fAddr').focus();
      }
    });
    form.addEventListener('focusin', e => {
      const b = e.target.closest('[data-block]'); if (!b) return;
      const n = +b.dataset.block;
      $$('[data-step-i]').forEach(s => { const i = +s.dataset.stepI; s.classList.toggle('is-active', i === n); s.classList.toggle('is-done', i < n); });
    });
    form.addEventListener('input', e => {
      if (e.target.id === 'fPin') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
      if (e.target.id === 'fPhone') e.target.value = e.target.value.replace(/[^\d ]/g, '').slice(0, 12);
      clearErr(e.target);
    });
    $('#sumBody').addEventListener('click', couponClick);
    $('#placeOrder').addEventListener('click', placeOrder);
    mprice(); setPay('upi'); refreshSummary();
  }
  function bindCard() {
    const num = $('#fCard'), name = $('#fCName'), exp = $('#fExp'), cvv = $('#fCvv'), card = $('#ccard');
    num.addEventListener('input', () => {
      const d = num.value.replace(/\D/g, '').slice(0, 16);
      num.value = d.replace(/(.{4})/g, '$1 ').trim();
      $('#ccNum').textContent = (d + '•'.repeat(16 - d.length)).replace(/(.{4})/g, '$1 ').trim();
      $('#ccBrand').textContent = /^4/.test(d) ? 'VISA' : /^5[1-5]/.test(d) ? 'MASTERCARD' : /^(60|65|81|82)/.test(d) ? 'RUPAY' : /^3[47]/.test(d) ? 'AMEX' : 'CLAYORA';
    });
    name.addEventListener('input', () => { $('#ccName').textContent = name.value.toUpperCase() || 'YOUR NAME'; });
    exp.addEventListener('input', e => {
      let d = exp.value.replace(/\D/g, '').slice(0, 4);
      if (d.length >= 3) d = d.slice(0, 2) + '/' + d.slice(2);
      exp.value = d; $('#ccExp').textContent = d || 'MM/YY';
    });
    cvv.addEventListener('focus', () => { card.style.transform = 'rotateY(12deg) scale(.98)'; });
    cvv.addEventListener('blur', () => { card.style.transform = ''; });
    cvv.addEventListener('input', () => { cvv.value = cvv.value.replace(/\D/g, '').slice(0, 4); });
  }
  const setErr = (el, msg) => { const f = el && el.closest('.field'); if (!f) return; f.classList.remove('is-error'); void f.offsetWidth; f.classList.add('is-error'); $('.err', f).textContent = msg; };
  const clearErr = el => { const f = el && el.closest('.field'); if (f) { f.classList.remove('is-error'); $('.err', f).textContent = ''; } };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validateCheckout() {
    const errs = [];
    const need = (id, msg, test = v => v.trim().length > 1) => { const el = $('#' + id); if (!el) return; if (!test(el.value)) { setErr(el, msg); errs.push(el); } };
    need('fFirst', 'Please enter your first name');
    need('fLast', 'Please enter your last name');
    need('fEmail', 'Enter a valid email address', v => EMAIL_RE.test(v.trim()));
    need('fPhone', 'Enter a 10-digit mobile number', v => /^[6-9]\d{9}$/.test(v.replace(/\D/g, '')));
    if (CO.method !== 'pickup') {
      need('fAddr', 'Please enter your street address', v => v.trim().length > 5);
      need('fCity', 'Please enter your city');
      need('fState', 'Please select your state', v => !!v);
      need('fPin', 'Enter a valid 6-digit pincode', v => /^[1-9]\d{5}$/.test(v));
    }
    if (CO.pay === 'upi' && !CO.upiApp) need('fUpi', 'Enter a valid UPI ID or choose an app', v => /^[\w.\-]{2,}@[a-z]{2,}$/i.test(v.trim()));
    if (CO.pay === 'card') {
      need('fCard', 'Enter a valid 16-digit card number', v => /^\d{15,16}$/.test(v.replace(/\s/g, '')));
      need('fCName', 'Enter the name on your card');
      need('fExp', 'Enter a valid future expiry', v => {
        const m = v.match(/^(\d{2})\/(\d{2})$/); if (!m) return false;
        const mo = +m[1], yr = 2000 + +m[2]; if (mo < 1 || mo > 12) return false;
        return new Date(yr, mo, 0) >= new Date(TODAY.getFullYear(), TODAY.getMonth(), 1);
      });
      need('fCvv', 'Enter your CVV', v => /^\d{3,4}$/.test(v));
    }
    if (CO.pay === 'net') need('fBank', 'Please choose your bank', v => !!v);
    return errs;
  }
  async function placeOrder() {
    const b = $('#placeOrder');
    const errs = validateCheckout();
    if (errs.length) {
      toast(`${ic('close')}`, 'Please check the highlighted fields', true);
      scrollToEl(errs[0], -140);
      setTimeout(() => errs[0].focus({ preventScroll: true }), 600);
      return;
    }
    b.classList.add('is-loading');
    await wait(1800);
    const t = totals(CO.method);
    const id = 'CLY-' + Math.floor(48300 + Math.random() * 9000);
    const payLabel = { upi: 'UPI' + (CO.upiApp ? ` · ${CO.upiApp}` : ''), card: 'Card', net: 'Net Banking', wallet: 'Wallet' }[CO.pay];
    const order = {
      id, date: new Date().toISOString().slice(0, 10), items: cart.map(i => ({ ...i })), payment: payLabel, paymentStatus: 'Paid', status: 'Processing',
      method: { standard: 'Standard', express: 'Express', pickup: 'Studio pick-up' }[CO.method], shipping: t.ship, discount: t.disc,
      address: CO.method === 'pickup' ? 'CLAYORA Studio, Indiranagar, Bangalore' : `${$('#fAddr').value}, ${$('#fCity').value}, ${$('#fState').value} ${$('#fPin').value}`,
      name: `${$('#fFirst').value} ${$('#fLast').value}`,
    };
    orders.unshift(order);
    cart = []; coupon = null; save(); syncBadges(); renderDrawer();
    location.hash = '#/success/' + id;
  }

  function pageSuccess(id) {
    const o = orders.find(x => x.id === id);
    if (!o) return page404();
    const minD = o.method === 'Express' ? 2 : 4, maxD = o.method === 'Express' ? 3 : 6;
    return `<section class="success">
      <svg class="success__check" viewBox="0 0 110 110" fill="none" stroke="#49382D" stroke-width="1.6" stroke-linecap="round"><circle cx="55" cy="55" r="52"/><path d="m36 56 13 13 26-28"/></svg>
      <span class="eyebrow no-line rv">Order confirmed</span>
      <h1 class="display" data-split style="margin-top:18px">Thank you, <em>${esc(o.name ? o.name.split(' ')[0] : profile.first)}.</em></h1>
      <p class="lead rv" style="margin:22px auto 0;text-align:center">Your pieces are being wrapped by hand in our studio. We’ve sent a confirmation to <b>${esc(profile.email)}</b>.</p>
      <div class="success__card rv">
        <div><span>Order ID</span><b>${o.id}</b></div>
        <div><span>Total paid</span><b>${fmt(orderTotal(o))}</b></div>
        <div><span>${o.method === 'Studio pick-up' ? 'Ready for pick-up' : 'Arrives'}</span><b>${o.method === 'Studio pick-up' ? fmtDate(addDays(2), { day: 'numeric', month: 'short' }) : eta(minD, maxD).replace(/\w{3}, /g, '')}</b></div>
      </div>
      <div class="success__btns rv">${btn('Track your order', '#/account/tracking')}${btn('Continue shopping', '#/shop', 'btn--ghost')}</div>
    </section>`;
  }
  function burst() {
    if (reduced) return;
    const wrap = document.createElement('div'); wrap.className = 'clay-burst';
    const cols = ['#B9A796', '#D4C1AA', '#49382D', '#A9714F', '#77765D'];
    wrap.innerHTML = Array.from({ length: 34 }, () => {
      const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260;
      return `<i style="background:${cols[Math.random() * cols.length | 0]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d + 120}px;--r:${Math.random() * 540}deg;width:${6 + Math.random() * 8}px;height:${6 + Math.random() * 8}px;animation-delay:${Math.random() * .15}s"></i>`;
    }).join('');
    document.body.appendChild(wrap); setTimeout(() => wrap.remove(), 2000);
  }

  /* ---------------- ACCOUNT ---------------- */
  const TABS = [['overview', 'My Profile', 'user'], ['orders', 'My Orders', 'orders'], ['history', 'Order History', 'history'], ['tracking', 'Order Tracking', 'route'], ['wishlist', 'Wishlist', 'heart'], ['addresses', 'Saved Addresses', 'home'], ['settings', 'Account Settings', 'gear']];
  const statusPill = s => `<span class="pill ${s === 'Shipped' ? 'pill--ship' : s === 'Processing' ? 'pill--proc' : ''}">${s}</span>`;
  const STEP_OF = { Processing: 1, Packed: 2, Shipped: 3, Delivered: 4 };
  function timeline(o) {
    const n = STEP_OF[o.status] || 1, base = new Date(o.date);
    const d = k => { const x = new Date(base); x.setDate(x.getDate() + k); return fmtDate(x, { day: 'numeric', month: 'short' }); };
    const steps = [['Order placed', d(0)], ['Packed', n >= 2 ? d(1) : 'Pending'], ['Shipped', n >= 3 ? d(2) : 'Pending'], ['Delivered', n >= 4 ? d(5) : 'Expected ' + d(o.method === 'Express' ? 3 : 6)]];
    return `<div class="timeline"><span class="timeline__fill" data-tl="${(n - 1) / 3 * 75}"></span>${steps.map(([b, s], i) => `<div class="tl ${i < n ? 'is-done' : ''} ${i === n - 1 && n < 4 ? 'is-current' : ''}"><i>${i < n ? ic('check') : ''}</i><b>${b}</b><small>${s}</small></div>`).join('')}</div>`;
  }
  function orderCard(o, i = 0, withTimeline = false) {
    const items = o.items.filter(x => byId(x.id)), first = byId(items[0].id);
    return `<div class="order" style="animation-delay:${i * 0.08}s">
      <div class="order__top">
        <div class="order__meta">
          <div><span>Order ID</span><b>${o.id}</b></div><div><span>Placed on</span><b>${fmtDate(o.date)}</b></div>
          <div><span>Total</span><b>${fmt(orderTotal(o))}</b></div><div><span>Payment</span><b>${o.payment}</b></div>
        </div>
        <div class="order__status"><span class="pill">${o.paymentStatus}</span>${statusPill(o.status)}</div>
      </div>
      <div class="order__body">
        <div class="order__prods"><div class="order__thumbs">${items.slice(0, 3).map(x => `<img src="${IMG(byId(x.id).imgs[0], 160)}" alt="">`).join('')}</div>
          <div><b>${esc(first.name)}${items.length > 1 ? ` <span class="muted" style="font-size:16px">+ ${items.length - 1} more</span>` : ''}</b><small>${items.reduce((s, x) => s + x.qty, 0)} items · ${o.method} delivery</small></div></div>
        <button class="btn btn--sm btn--ghost" data-order="${o.id}"><span class="btn__text">View Order Details</span><span class="btn__arrow">${ic('arrow')}${ic('arrow')}</span></button>
      </div>
      ${withTimeline ? timeline(o) : ''}
    </div>`;
  }
  function pageAccount(tab) {
    const t = TABS.some(x => x[0] === tab) ? tab : 'overview';
    return `
    <section class="phead"><div class="container">
      <div class="crumbs rv"><a href="#/">Home</a><span>/</span><span style="opacity:1">Account</span></div>
      <div class="phead__row"><h1 class="display" data-split>Hello, <em>${esc(profile.first)}</em></h1><p class="lead rv">Your orders, saved pieces and studio preferences — all in one quiet place.</p></div>
    </div></section>
    <section class="container"><div class="acct">
      <aside class="acct__side rv">
        <div class="acct__user"><div class="avatar">${esc(profile.first[0] || 'C')}</div><div><b id="acctName">${esc(profile.first)} ${esc(profile.last)}</b><small>Collector since 2024</small></div></div>
        <nav class="acct__nav">${TABS.map(([k, l, i]) => `<button data-tab="${k}" class="${k === t ? 'is-active' : ''}">${ic(i)}${l}${k === 'wishlist' ? `<em data-wl-n>${wish.length}</em>` : k === 'orders' ? `<em>${orders.filter(o => o.status !== 'Delivered').length}</em>` : ''}</button>`).join('')}</nav>
      </aside>
      <div id="acctPanel" data-tab-current="${t}"></div>
    </div></section>`;
  }
  function renderAcct(t) {
    const el = $('#acctPanel'); if (!el) return;
    el.dataset.tabCurrent = t;
    $$('[data-tab]').forEach(b => b.classList.toggle('is-active', b.dataset.tab === t));
    const active = orders.filter(o => o.status !== 'Delivered');
    const spent = orders.reduce((s, o) => s + orderTotal(o), 0);
    let h = '';
    if (t === 'overview') h = `<h2 class="h2">My <em class="italic">Profile</em></h2><p class="muted">Manage your details and see your studio story at a glance.</p>
      <div class="dash-stats"><div class="dash-stat"><span>Orders</span><b>${orders.length}</b></div><div class="dash-stat"><span>Saved pieces</span><b>${wish.length}</b></div><div class="dash-stat"><span>Total spent</span><b>${fmt(spent)}</b></div></div>
      <div class="co-block"><h3>Personal details</h3><p>This is how we’ll address you on orders and letters.</p>
        <form id="profileForm" class="fields" novalidate>
          ${field('pFirst', 'First name', { val: profile.first })}${field('pLast', 'Last name', { val: profile.last })}
          ${field('pEmail', 'Email', { type: 'email', val: profile.email })}${field('pPhone', 'Mobile', { type: 'tel', val: profile.phone })}
          <div class="full">${bbtn('Save changes', '', 'type="submit"')}</div>
        </form></div>
      ${active.length ? `<div class="s-head" style="margin:40px 0 20px"><div><span class="eyebrow">In progress</span></div><button class="link-line" data-tab="orders">All orders ${ic('arrow')}</button></div>${orderCard(active[0], 0, true)}` : ''}`;
    else if (t === 'orders') h = `<h2 class="h2">My <em class="italic">Orders</em></h2><p class="muted">Orders that are on their way to you.</p>
      ${active.length ? active.map((o, i) => orderCard(o, i, true)).join('') : `<div class="empty">${vaseArt()}<h3>No orders in progress</h3><p>Everything you’ve ordered has arrived. Time for something new?</p>${btn('Shop new arrivals', '#/shop?sort=newest')}</div>`}`;
    else if (t === 'history') h = `<h2 class="h2">Order <em class="italic">History</em></h2><p class="muted">Every piece you’ve brought home, ${orders.length} ${orders.length === 1 ? 'order' : 'orders'} in total.</p>
      ${orders.length ? orders.map((o, i) => orderCard(o, i)).join('') : `<div class="empty">${vaseArt()}<h3>No orders yet</h3><p>Your story with CLAYORA starts with a single piece.</p>${btn('Start shopping', '#/shop')}</div>`}`;
    else if (t === 'tracking') h = `<h2 class="h2">Order <em class="italic">Tracking</em></h2><p class="muted">Follow your parcels from our kiln to your door.</p>
      <form class="news-form" id="trackForm" style="margin:0 0 30px;max-width:520px;background:var(--ivory)" novalidate><input placeholder="Enter an order ID, e.g. ${orders[0] ? orders[0].id : 'CLY-48213'}" aria-label="Order ID"><button class="btn" type="submit"><span class="btn__text">Track</span><span class="btn__arrow">${ic('arrow')}${ic('arrow')}</span></button></form>
      <div id="trackOut">${(active.length ? active : orders.slice(0, 1)).map((o, i) => orderCard(o, i, true)).join('')}</div>`;
    else if (t === 'wishlist') h = `<h2 class="h2">Your <em class="italic">Wishlist</em></h2><p class="muted">${wish.length} saved ${wish.length === 1 ? 'piece' : 'pieces'}. <a href="#/wishlist" class="link-line" style="margin-left:8px">Open full wishlist ${ic('arrow')}</a></p>
      ${wish.length ? `<div class="grid grid--3">${wish.map(byId).map(card).join('')}</div>` : `<div class="empty">${vaseArt()}<h3>Nothing saved yet</h3><p>Tap the heart on any piece to keep it here.</p>${btn('Discover the shop', '#/shop')}</div>`}`;
    else if (t === 'addresses') h = `<h2 class="h2">Saved <em class="italic">Addresses</em></h2><p class="muted">Where should we send your ceramics?</p>
      <div class="addr-grid">${addresses.map(a => `<div class="addr">${a.def ? '<span class="pill">Default</span>' : ''}<b>${esc(a.label)}</b>${esc(a.name)}<br>${esc(a.line)}<br>${esc(a.city)}, ${esc(a.state)} ${esc(a.pin)}<br>+91 ${esc(a.phone)}
        <div class="line__actions" style="margin-top:14px">${a.def ? '' : `<button data-addr-def="${a.id}">${ic('check')} Make default</button>`}<button data-addr-del="${a.id}">${ic('trash')} Delete</button></div></div>`).join('')}
        <button class="addr addr--new" data-addr-new><span>${ic('plus').replace('<svg', '<svg style="width:28px;height:28px;margin:0 auto 10px"')}Add a new address</span></button></div>`;
    else if (t === 'settings') h = `<h2 class="h2">Account <em class="italic">Settings</em></h2><p class="muted">Choose how the studio stays in touch.</p>
      <div class="co-block">
        ${[['news', 'The Studio Letter', 'Monthly kiln openings and new collections'], ['sms', 'Order updates by SMS', 'Dispatch and delivery notifications'], ['mail', 'Restock alerts', 'Hear when sold-out pieces return']]
          .map(([k, b, s]) => `<div class="toggle"><div><b>${b}</b><small>${s}</small></div><label class="switch"><input type="checkbox" data-setting="${k}" ${settings[k] ? 'checked' : ''} aria-label="${b}"><i></i></label></div>`).join('')}
      </div>
      <div class="co-block"><h3>Demo data</h3><p>This site is a design showcase. Reset the bag, wishlist, orders and profile to their original state.</p>${bbtn('Reset demo data', 'btn--ghost', 'data-reset-demo')}</div>`;
    el.innerHTML = `<div class="acct__panel">${h}</div>`;
    observe(el);
    requestAnimationFrame(() => $$('[data-tl]', el).forEach(f => { f.style.width = f.dataset.tl + '%'; }));
  }
  function initAccount(tab) {
    renderAcct($('#acctPanel').dataset.tabCurrent);
    const v = $('#view');
    const onClick = e => {
      const t = e.target.closest('[data-tab]');
      if (t) { history.replaceState(null, '', '#/account/' + t.dataset.tab); renderAcct(t.dataset.tab); if (window.innerWidth < 1024) scrollToEl($('#acctPanel'), -100); }
      const d = e.target.closest('[data-addr-def]');
      if (d) { addresses.forEach(a => a.def = a.id === d.dataset.addrDef); save(); renderAcct('addresses'); toast(ic('check'), 'Default address updated'); }
      const x = e.target.closest('[data-addr-del]');
      if (x) { addresses = addresses.filter(a => a.id !== x.dataset.addrDel); if (addresses.length && !addresses.some(a => a.def)) addresses[0].def = true; save(); renderAcct('addresses'); toast(ic('trash'), 'Address removed'); }
      if (e.target.closest('[data-addr-new]')) openAddressModal();
      if (e.target.closest('[data-reset-demo]')) openModal(`<span class="eyebrow">Reset</span><h2 class="h2" style="margin:14px 0 10px">Start the demo <em class="italic">afresh?</em></h2><p class="muted" style="margin-bottom:26px">Your bag, wishlist, orders, addresses and profile will return to the original sample data.</p><div style="display:flex;gap:10px;flex-wrap:wrap">${bbtn('Yes, reset', '', 'data-confirm-reset')}<button class="btn btn--ghost btn--plain" data-close-modal><span class="btn__text">Cancel</span></button></div>`);
    };
    const onSubmit = e => {
      if (e.target.id === 'profileForm') {
        e.preventDefault();
        const f = $('#pFirst'), l = $('#pLast'), m = $('#pEmail');
        let ok = true;
        if (f.value.trim().length < 2) { setErr(f, 'Please enter your first name'); ok = false; }
        if (!EMAIL_RE.test(m.value.trim())) { setErr(m, 'Enter a valid email'); ok = false; }
        if (!ok) return;
        profile = { first: f.value.trim(), last: l.value.trim(), email: m.value.trim(), phone: $('#pPhone').value.trim() };
        save(); $('#acctName').textContent = `${profile.first} ${profile.last}`; $('.avatar').textContent = profile.first[0];
        toast(ic('check'), 'Profile saved');
      }
      if (e.target.id === 'trackForm') {
        e.preventDefault();
        const q = $('input', e.target).value.trim().toUpperCase();
        const o = orders.find(x => x.id === q || x.id === 'CLY-' + q);
        $('#trackOut').innerHTML = o ? orderCard(o, 0, true) : `<div class="empty" style="padding:40px 0"><h3>We couldn’t find that order</h3><p>Check the ID on your confirmation email — it looks like ${orders[0] ? orders[0].id : 'CLY-48213'}.</p></div>`;
        requestAnimationFrame(() => $$('[data-tl]').forEach(f => { f.style.width = f.dataset.tl + '%'; }));
      }
    };
    const onChange = e => { const s = e.target.closest('[data-setting]'); if (s) { settings[s.dataset.setting] = s.checked; save(); toast(ic('check'), 'Preference saved'); } };
    v.addEventListener('click', onClick); v.addEventListener('submit', onSubmit); v.addEventListener('change', onChange);
    cleanup.push(() => { v.removeEventListener('click', onClick); v.removeEventListener('submit', onSubmit); v.removeEventListener('change', onChange); });
  }
  function openAddressModal() {
    openModal(`<span class="eyebrow">New address</span><h2 class="h2" style="margin:14px 0 24px">Where should we <em class="italic">deliver?</em></h2>
      <form id="addrForm" class="fields" novalidate>
        ${field('nLabel', 'Label (Home, Work…)', { val: 'Home' })}${field('nName', 'Full name', { val: `${profile.first} ${profile.last}` })}
        ${field('nLine', 'House no., street, area', { full: true })}
        ${field('nCity', 'City')}<div class="field has-select"><select id="nState"><option value="">Select state</option>${STATES.map(s => `<option>${s}</option>`).join('')}</select><label for="nState">State</label><span class="err"></span></div>
        ${field('nPin', 'Pincode', { attrs: 'inputmode="numeric" maxlength="6"' })}${field('nPhone', 'Mobile', { val: profile.phone })}
        <div class="full" style="display:flex;gap:10px;margin-top:6px">${bbtn('Save address', '', 'type="submit"')}<button type="button" class="btn btn--ghost btn--plain" data-close-modal><span class="btn__text">Cancel</span></button></div>
      </form>`);
    $('#addrForm').addEventListener('submit', e => {
      e.preventDefault();
      const g = id => $('#' + id);
      const checks = [['nLabel', v => v.trim(), 'Add a label'], ['nName', v => v.trim().length > 1, 'Enter a name'], ['nLine', v => v.trim().length > 5, 'Enter the street address'], ['nCity', v => v.trim().length > 1, 'Enter a city'], ['nState', v => !!v, 'Select a state'], ['nPin', v => /^[1-9]\d{5}$/.test(v), 'Enter a 6-digit pincode']];
      let ok = true; checks.forEach(([id, t, m]) => { if (!t(g(id).value)) { setErr(g(id), m); ok = false; } else clearErr(g(id)); });
      if (!ok) return;
      addresses.push({ id: 'a' + Date.now(), label: g('nLabel').value.trim(), name: g('nName').value.trim(), line: g('nLine').value.trim(), city: g('nCity').value.trim(), state: g('nState').value, pin: g('nPin').value, phone: g('nPhone').value.trim(), def: !addresses.length });
      save(); closeModal(); renderAcct('addresses'); toast(ic('check'), 'Address saved');
    });
  }
  function openOrderModal(id) {
    const o = orders.find(x => x.id === id); if (!o) return;
    const sub = o.items.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
    openModal(`<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:20px">
        <div><span class="eyebrow">Order details</span><h2 class="h2" style="margin-top:12px">${o.id}</h2><p class="muted" style="font-size:13px">Placed ${fmtDate(o.date, { day: 'numeric', month: 'long', year: 'numeric' })} · ${o.method} delivery</p></div>
        <button class="close-btn" data-close-modal aria-label="Close">${ic('close')}</button></div>
      ${timeline(o)}
      <div style="margin-top:24px">${o.items.map(i => { const p = byId(i.id); return `<div class="co-item" style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="co-item__img"><img src="${IMG(p.imgs[0], 200)}" alt=""><sup>${i.qty}</sup></div><div><b>${esc(p.name)}</b><small>${COLORS[i.color].name} · ${fmt(p.price)} each</small></div><span class="price">${fmt(p.price * i.qty)}</span></div>`; }).join('')}</div>
      <div style="margin-top:18px">
        <div class="summary__row"><span>Subtotal</span><b>${fmt(sub)}</b></div>
        ${o.discount ? `<div class="summary__row discount"><span>Discount</span><b>− ${fmt(o.discount)}</b></div>` : ''}
        <div class="summary__row"><span>Shipping</span><b>${o.shipping ? fmt(o.shipping) : 'Free'}</b></div>
        <div class="summary__total"><span>Total</span><b>${fmt(orderTotal(o))}</b></div>
      </div>
      <div class="success__card" style="margin-top:22px;grid-template-columns:1fr 1fr">
        <div><span>Payment</span><b style="font-size:18px">${o.payment} · ${o.paymentStatus}</b></div>
        <div><span>Deliver to</span><b style="font-size:16px;font-family:var(--sans);font-weight:500">${esc(o.address || (addresses[0] ? `${addresses[0].line}, ${addresses[0].city}` : 'Bangalore'))}</b></div>
      </div>`);
    requestAnimationFrame(() => requestAnimationFrame(() => $$('#modalPanel [data-tl]').forEach(f => { f.style.width = f.dataset.tl + '%'; })));
  }

  /* ---------------- ABOUT ---------------- */
  function pageAbout() {
    const steps = [['Wedge', 'We knead the clay by hand to push out air and align its particles.'], ['Throw', 'Centred on the wheel, each form is pulled up slowly from a single lump.'], ['Trim', 'At leather-hard, we carve feet, refine walls and add handles.'], ['Glaze', 'Glazes are mixed in-house from minerals, then dipped or poured.'], ['Fire', 'Two firings — bisque and glaze — the last at 1240°C.']];
    return `
    <section class="ab-hero" data-dark>
      <div class="ab-hero__frame">
        <img src="${IMG(STUDIO.shaping, 2000)}" alt="Potter's hands shaping a vessel in the CLAYORA studio" data-parallax="-0.1">
        <div class="ab-hero__content">
          <div><span class="eyebrow" style="color:var(--sand)">About CLAYORA</span><h1 class="display" data-split style="margin-top:20px">Made slowly,<br><em>by hand.</em></h1></div>
          <p class="rv">A small studio in Bangalore, shaping earth into objects you’ll reach for every single day.</p>
        </div>
      </div>
    </section>

    <section class="section"><div class="container split-2">
      <div class="text">
        <span class="eyebrow rv">The story behind CLAYORA</span>
        <h2 class="h1" data-split>It began with <em class="italic">one</em> lopsided bowl.</h2>
        <p class="rv">CLAYORA started at a single wheel in a borrowed corner of a design school studio. The first bowl was crooked, heavy and completely imperfect — and it was the most loved object in the house. That feeling, of something made by a person rather than a machine, became the whole idea.</p>
        <p class="rv">Today the studio is still small on purpose. A handful of makers, a gas kiln, shelves of drying forms, and the belief that ceramics should be both beautiful and genuinely used.</p>
      </div>
      <div class="img-stack">
        <div class="a rv-img"><img src="${IMG(STUDIO.hands, 1100)}" alt="Hands working wet clay" loading="lazy"></div>
        <div class="b rv-img" style="--d:.2s"><img src="${IMG(STUDIO.mug, 700)}" alt="A freshly thrown clay pot" loading="lazy"></div>
      </div>
    </div></section>

    <section class="section" style="padding-top:clamp(40px,6vw,80px)"><div class="container split-2">
      <div class="rv-img" style="border-radius:var(--r-lg);overflow:hidden;aspect-ratio:5/4"><img src="${IMG(STUDIO.wall, 1200)}" alt="Ceramics displayed on a sculpted plaster shelf" loading="lazy" style="width:100%;height:100%;object-fit:cover"></div>
      <div class="text">
        <span class="eyebrow rv">Inspiration</span>
        <h2 class="spaced" data-split>Earth, water,<br>fire & patience.</h2>
        <p class="rv">Our forms are inspired by things that are shaped slowly — river stones, sand dunes, the curve of an old temple step worn down by a million feet. We borrow their colours too: sand, terracotta, ash and the soft ivory of unglazed porcelain.</p>
        <p class="rv">We embrace <em>wabi-sabi</em> — the Japanese idea that beauty lives in what is imperfect, impermanent and incomplete.</p>
      </div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="container">
      <div class="s-head"><div><span class="eyebrow rv">Handmade craftsmanship</span><h2 class="h1" data-split>Five steps, <em>no shortcuts</em></h2></div><p class="lead rv">Each piece passes through at least eleven pairs of hands and takes up to three weeks from wedging to the final firing.</p></div>
      <div class="process">${steps.map(([b, p], i) => `<div class="proc rv" style="--d:${i * 0.08}s"><span class="proc__n">0${i + 1}</span><b>${b}</b><p>${p}</p></div>`).join('')}</div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="container">
      <div class="s-head"><div><span class="eyebrow rv">Materials & creative process</span><h2 class="h1" data-split>Four clays, <em>one studio</em></h2></div></div>
      <div class="mats">
        ${[['Stoneware', 'Dense, durable, iron-flecked — our everyday clay.', 18688172], ['Terracotta', 'Warm, porous, earthy — perfect for planters.', 10922368], ['Porcelain', 'Fine, white and almost translucent at the edge.', 6944482], ['Raku', 'Pulled glowing from the kiln, smoked in sawdust.', 6568797]]
          .map(([b, s, im], i) => `<div class="mat rv-img" style="--d:${i * 0.1}s"><img src="${IMG(im, 800)}" alt="${b} ceramics" loading="lazy"><div><b>${b}</b><small>${s}</small></div></div>`).join('')}
      </div>
    </div></section>

    <section class="philo" data-dark>
      <div class="philo__orb" id="orb"></div>
      <span class="eyebrow no-line rv">Brand philosophy</span>
      <h2 class="display" data-split>Fewer things, made <em>well,</em> kept for a <em>lifetime.</em></h2>
      <p class="rv" style="max-width:52ch;margin:30px auto 0;color:rgba(243,239,233,.7)">We make in small batches, waste almost nothing, pack without plastic and repair what we can. A CLAYORA piece is meant to outlive trends — and maybe even us.</p>
    </section>

    <section class="section"><div class="container">
      <div class="s-head"><div><span class="eyebrow rv">Inside the studio</span><h2 class="h1" data-split>Where the <em>clay</em> lives</h2></div>${btn('Visit the shop', '#/shop', 'btn--ghost')}</div>
      <div class="studio-grid">
        ${[STUDIO.trim, STUDIO.potter, STUDIO.shelf, STUDIO.shelfMugs, STUDIO.artist].map((im, i) => `<div class="rv-img" style="--d:${i * 0.08}s"><img src="${IMG(im, i === 0 ? 1200 : 800)}" alt="CLAYORA studio" loading="lazy"></div>`).join('')}
      </div>
    </div></section>`;
  }

  /* ---------------- CONTACT ---------------- */
  const SOCIAL = [
    ['mail', 'Email', 'ananyasingha909@gmail.com', 'mailto:ananyasingha909@gmail.com'],
    ['insta', 'Instagram', '@whosaananya', 'https://www.instagram.com/whosaananya/'],
    ['behance', 'Behance', 'behance.net/ananyasingha3', 'https://www.behance.net/ananyasingha3'],
    ['linkedin', 'LinkedIn', 'in/ananya-singha-b7751a3a2', 'https://www.linkedin.com/in/ananya-singha-b7751a3a2'],
  ];
  function pageContact() {
    return `
    <section class="phead"><div class="container">
      <div class="crumbs rv"><a href="#/">Home</a><span>/</span><span style="opacity:1">Contact</span></div>
      <div class="phead__row"><h1 class="display" data-split>Let’s talk <em>clay.</em></h1><p class="lead rv">Questions about an order, a custom commission or a collaboration — we read every note and reply within one working day.</p></div>
    </div></section>
    <section class="container"><div class="contact">
      <div>
        <span class="eyebrow rv">Reach us directly</span>
        <div class="c-cards">
          ${SOCIAL.map(([i, l, v, h], n) => `<a class="c-card rv" style="--d:${n * 0.06}s" href="${h}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><span class="c-card__icon">${ic(i)}</span><span><small>${l}</small><b>${v}</b></span>${ic('arrowUR', 'arr')}</a>`).join('')}
          <div class="c-card rv"><span class="c-card__icon">${ic('pin')}</span><span><small>Studio address</small><b>Acharya School of Design, Bangalore</b></span></div>
          <div class="c-card rv"><span class="c-card__icon">${ic('clock')}</span><span><small>Customer support</small><b>Mon – Sat · 10:00 am – 7:00 pm IST</b></span></div>
        </div>
      </div>
      <div class="c-form rv" id="cFormWrap">
        <h3>Send a message</h3><p>Fill in the form and we’ll be in touch soon.</p>
        <form id="cForm" class="fields" novalidate>
          ${field('cName', 'Your name', { attrs: 'autocomplete="name"' })}
          ${field('cEmail', 'Email address', { type: 'email', attrs: 'autocomplete="email"' })}
          <div class="full"><div class="opt__label" style="margin:6px 0 12px">Subject</div>
            <div class="subject-chips" id="subjects">${['General enquiry', 'Order support', 'Custom commission', 'Collaboration'].map((s, i) => `<button type="button" class="chip ${i === 0 ? 'is-active' : ''}" data-subject="${s}">${s}</button>`).join('')}</div></div>
          ${field('cSubject', 'Subject', { full: true, val: 'General enquiry' })}
          <div class="field full"><textarea id="cMsg" placeholder=" "></textarea><label for="cMsg">Your message</label><span class="err"></span></div>
          <div class="full">${bbtn('Send message', '', 'type="submit" id="cSend"')}</div>
        </form>
      </div>
    </div></section>
    <section class="section" style="padding-bottom:0"><div class="container">
      <div class="s-head"><div><span class="eyebrow rv">Before you write</span><h2 class="h1" data-split>Frequently <em>asked</em></h2></div></div>
      <div class="acc info-list">${INFO_PAGES.faq.sections.map(([q, a], i) => `<div class="acc__item rv ${i === 0 ? 'is-open' : ''}"><button class="acc__btn" data-acc>${q}<i></i></button><div class="acc__panel"><div><p>${a}</p></div></div></div>`).join('')}</div>
    </div></section>`;
  }
  function initContact() {
    const form = $('#cForm');
    $('#subjects').addEventListener('click', e => {
      const c = e.target.closest('[data-subject]'); if (!c) return;
      $$('[data-subject]').forEach(x => x.classList.toggle('is-active', x === c));
      $('#cSubject').value = c.dataset.subject; clearErr($('#cSubject'));
    });
    form.addEventListener('input', e => clearErr(e.target));
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const n = $('#cName'), m = $('#cEmail'), s = $('#cSubject'), t = $('#cMsg');
      let first = null;
      const chk = (el, ok, msg) => { if (!ok) { setErr(el, msg); first = first || el; } };
      chk(n, n.value.trim().length > 1, 'Please tell us your name');
      chk(m, EMAIL_RE.test(m.value.trim()), 'Enter a valid email address');
      chk(s, s.value.trim().length > 2, 'Add a subject');
      chk(t, t.value.trim().length > 9, 'Your message should be at least 10 characters');
      if (first) { first.focus(); return; }
      const b = $('#cSend'); b.classList.add('is-loading');
      await wait(1500);
      const name = esc(n.value.trim().split(' ')[0]);
      $('#cFormWrap').innerHTML = `<div class="c-success"><svg viewBox="0 0 110 110" fill="none" stroke="#49382D" stroke-width="1.6" stroke-linecap="round"><circle cx="55" cy="55" r="52"/><path d="m36 56 13 13 26-28"/></svg><h3>Thank you, ${name}.</h3><p>Your message is on its way to the studio. We’ll reply to <b>${esc(m.value.trim())}</b> within one working day.</p><button class="btn btn--ghost" data-reset-contact><span class="btn__text">Send another</span><span class="btn__arrow">${ic('arrow')}${ic('arrow')}</span></button></div>`;
      $('[data-reset-contact]').addEventListener('click', () => { const y = window.scrollY; render(); window.scrollTo(0, y); activate(); });
    });
  }

  /* ---------------- INFO / 404 ---------------- */
  function pageInfo(key) {
    const d = INFO_PAGES[key]; if (!d) return page404();
    return `
    <section class="phead"><div class="container">
      <div class="crumbs rv"><a href="#/">Home</a><span>/</span><span style="opacity:1">${d.title}</span></div>
      <div class="phead__row"><div><span class="eyebrow rv">${d.kicker}</span><h1 class="display" data-split style="margin-top:20px">${d.title.replace(/(\S+)$/, '<em>$1</em>')}</h1></div><p class="lead rv">Still unsure? <a href="#/contact" class="link-line" style="margin-left:6px">Write to us ${ic('arrow')}</a></p></div>
    </div></section>
    <section class="container"><div class="acc info-list">${d.sections.map(([q, a], i) => `<div class="acc__item rv ${i === 0 ? 'is-open' : ''}" style="--d:${i * 0.06}s"><button class="acc__btn" data-acc>${q}<i></i></button><div class="acc__panel"><div><p>${a}</p></div></div></div>`).join('')}</div></section>`;
  }
  function page404() {
    return `<section class="phead"><div class="container"><div class="empty">${vaseArt('<path class="draw" d="M94 96l8 10-6 12 10 14"/>')}<h3>This piece cracked in the kiln</h3><p>The page you’re looking for doesn’t exist — but plenty of beautiful things do.</p>${btn('Back to home', '#/')}</div></div></section>`;
  }

  /* ---------------- Footer & mega ---------------- */
  function renderFooter() {
    $('#footer').innerHTML = `
      <div class="footer__top">
        <div class="footer__brand">
          <div><a href="#/" class="logo"><span class="logo__word">CLAYORA</span><span class="logo__sub">Ceramic Studio</span></a>
          <p class="tag">Crafted by Earth.<br>Shaped by Hands.</p></div>
          <div><form class="news-form" data-newsletter novalidate><input type="email" placeholder="Join the studio letter" aria-label="Email address"><button class="btn btn--light btn--sm" type="submit"><span class="btn__text">Subscribe</span></button></form><div class="form-msg" aria-live="polite"></div></div>
        </div>
        <div class="footer__about">
          <h4>About Me</h4>
          <p>I’m Ananya Singha, a designer at the Acharya School of Design, Bangalore. CLAYORA grew from my love for handmade ceramic art — the weight of a hand-thrown mug, the quiet of an unglazed vase. I wanted a pottery store that feels like stepping into a studio, not scrolling a catalogue: slow, tactile and honest about the hands behind every piece.</p>
          <div class="sig"><i>A</i><div><b>Ananya Singha</b><small>Founder & Designer</small></div></div>
        </div>
        <div>
          <h4>Quick Links</h4>
          <ul><li><a href="#/">Home</a></li><li><a href="#/shop">Shop</a></li><li><a href="#/about">About Us</a></li><li><a href="#/contact">Contact</a></li><li><a href="#/info/faq">FAQ</a></li></ul>
        </div>
        <div>
          <h4>Customer Service</h4>
          <ul><li><a href="#/info/shipping">Shipping Information</a></li><li><a href="#/info/returns">Returns & Refunds</a></li><li><a href="#/account/tracking">Order Tracking</a></li><li><a href="#/info/privacy">Privacy Policy</a></li><li><a href="#/info/terms">Terms & Conditions</a></li></ul>
        </div>
        <div class="footer__connect">
          <h4>Connect With Us</h4>
          <ul class="footer__social">${SOCIAL.map(([i, l, v, h]) => `<li><a href="${h}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${ic(i)}<span>${l}<small>${v}</small></span></a></li>`).join('')}</ul>
          <div class="footer__addr">${ic('pin')}<span>Acharya School of Design,<br>Bangalore, Karnataka, India</span></div>
        </div>
      </div>
      <div class="footer__word" aria-hidden="true">${'CLAYORA'.split('').map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</div>
      <div class="footer__bottom">
        <span>© ${TODAY.getFullYear()} CLAYORA. Designed by Ananya Singha. All rights reserved.</span>
        <span>A design concept — no real orders or payments are processed.</span>
        <a href="#" class="to-top" data-top>Back to top ${ic('up')}</a>
      </div>`;
    $('#mega').innerHTML = `<div class="mega__inner">${CATEGORIES.map(c => `<a class="mega__item" href="#/shop?cat=${c.id}"><img src="${IMG(c.img, 160)}" alt=""><span><b>${c.short}</b><small>${PRODUCTS.filter(p => p.cat === c.id).length} pieces</small></span></a>`).join('')}</div>`;
  }

  /* =========================================================
     GLOBAL UI: cart, wishlist, drawer, search, toasts, modal
     ========================================================= */
  function syncBadges(bump = '') {
    const cc = $('#cartCount'), wc = $('#wishCount');
    const q = cartQty();
    cc.textContent = q; cc.classList.toggle('is-on', q > 0);
    wc.textContent = wish.length; wc.classList.toggle('is-on', wish.length > 0);
    $('#drawerCount').textContent = q;
    const el = bump === 'cart' ? cc : bump === 'wish' ? wc : null;
    if (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    $$('[data-wl-n]').forEach(x => x.textContent = wish.length);
  }
  function renderDrawer(anim = false) {
    const body = $('#drawerBody'), foot = $('#drawerFoot'), ship = $('#drawerShip');
    if (!cart.length) {
      ship.innerHTML = '';
      body.innerHTML = `<div class="empty" style="padding:50px 0">${vaseArt()}<h3 style="font-size:32px">Your bag is empty</h3><p>Let’s find something made by hand.</p>${btn('Shop the collection', '#/shop')}</div>`;
      foot.innerHTML = ''; foot.style.display = 'none'; return;
    }
    foot.style.display = '';
    const t = totals(), left = FREE_SHIP - t.sub;
    ship.innerHTML = `<div class="ship-bar">${left > 0 ? `You’re <b>${fmt(left)}</b> away from free shipping` : `<b>You’ve unlocked free shipping ✓</b>`}<div class="ship-bar__track"><i style="width:${Math.min(100, t.sub / FREE_SHIP * 100)}%"></i></div></div>`;
    body.innerHTML = cart.map((i, n) => {
      const p = byId(i.id), k = lineKey(i);
      return `<div class="mini" style="${anim ? `animation-delay:${0.25 + n * 0.06}s` : 'animation:none'}">
        <a class="mini__img" href="#/product/${p.id}"><img src="${IMG(p.imgs[0], 200)}" alt="${esc(p.name)}"></a>
        <div><a href="#/product/${p.id}" class="mini__name">${esc(p.name)}</a><div class="mini__meta">${dot(i.color)} ${COLORS[i.color].name}</div>
          <div class="stepper"><button data-qty="${k}" data-delta="-1" aria-label="Decrease">${ic('minus')}</button><span>${i.qty}</span><button data-qty="${k}" data-delta="1" aria-label="Increase">${ic('plus')}</button></div></div>
        <div><div class="mini__price">${fmt(p.price * i.qty)}</div><button class="mini__remove" data-remove="${k}">Remove</button></div>
      </div>`;
    }).join('');
    foot.innerHTML = `<div class="row"><span>Subtotal</span><b>${fmt(t.sub)}</b></div><p class="note">Shipping & discounts calculated at checkout.</p>
      <div class="btns"><a class="btn btn--ghost btn--plain" href="#/cart" style="justify-content:center"><span class="btn__text">View Bag</span></a><a class="btn btn--plain" href="#/checkout" style="justify-content:center"><span class="btn__text">Checkout</span></a></div>`;
  }

  function addToCart(id, color, qty = 1, imgEl = null) {
    const p = byId(id); if (!p) return;
    color = color || p.colors[0];
    const ex = cart.find(i => i.id === id && i.color === color);
    if (ex) ex.qty = Math.min(10, ex.qty + qty); else cart.push({ id, color, qty });
    save(); renderDrawer();
    if (imgEl && !reduced) fly(imgEl, () => syncBadges('cart')); else syncBadges('cart');
    toast(`<img src="${IMG(p.imgs[0], 120)}" alt="">`, `<span><b>${esc(p.name)}</b> added to your bag<button data-open-cart style="margin-left:8px;text-decoration:underline;text-underline-offset:3px;opacity:.85">View</button></span>`);
    afterCartChange();
  }
  function changeQty(key, delta) {
    const it = cart.find(i => lineKey(i) === key); if (!it) return;
    it.qty = clamp(it.qty + delta, 1, 10);
    save(); syncBadges(); renderDrawer();
    const line = $(`[data-line="${CSS.escape(key)}"]`);
    if (line) { $('[data-qty-val]', line).textContent = it.qty; $('[data-line-total]', line).textContent = fmt(byId(it.id).price * it.qty); }
    afterCartChange();
  }
  function removeLine(key, silent = false) {
    const it = cart.find(i => lineKey(i) === key); if (!it) return;
    const line = $(`[data-line="${CSS.escape(key)}"]`);
    const commit = () => {
      cart = cart.filter(i => lineKey(i) !== key);
      save(); syncBadges(); renderDrawer();
      if (line) { line.remove(); if (!cart.length) renderCart(); }
      afterCartChange();
    };
    if (line) { line.classList.add('is-removing'); setTimeout(commit, 450); } else commit();
    if (!silent) toast(ic('trash'), `<span>${esc(byId(it.id).name)} removed<button data-undo='${JSON.stringify(it)}' style="margin-left:8px;text-decoration:underline;text-underline-offset:3px;opacity:.85">Undo</button></span>`);
  }
  function afterCartChange() {
    if ($('#sumBody') && !CO) {
      if (cart.length) refreshSummary();
    }
    if (CO && $('#sumBody')) refreshSummary();
  }
  function toggleWish(id, btnEl) {
    const p = byId(id); if (!p) return;
    const on = !wish.includes(id);
    wish = on ? [id, ...wish] : wish.filter(x => x !== id);
    save(); syncBadges('wish');
    $$(`[data-wish="${id}"]`).forEach(b => { b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Remove from' : 'Add to') + ' wishlist'); });
    toast(on ? `<img src="${IMG(p.imgs[0], 120)}" alt="">` : ic('heart'), on ? `<span><b>${esc(p.name)}</b> saved to wishlist<a href="#/wishlist">View</a></span>` : `${esc(p.name)} removed from wishlist`);
    if (route.name === 'wishlist' && !on) {
      const c = btnEl && btnEl.closest('.card');
      if (c) { c.classList.add('is-removing'); setTimeout(renderWishlist, 550); } else renderWishlist();
    }
  }

  function fly(imgEl, done) {
    const r = imgEl.getBoundingClientRect();
    header.classList.remove('is-hidden');
    const t = $('#bagIcon').getBoundingClientRect();
    const size = Math.min(r.width, r.height, 150);
    const d = document.createElement('div'); d.className = 'fly';
    d.style.cssText = `left:${r.left + r.width / 2 - size / 2}px;top:${r.top + r.height / 2 - size / 2}px;width:${size}px;height:${size}px`;
    d.innerHTML = `<img src="${imgEl.currentSrc || imgEl.src}" alt="">`;
    document.body.appendChild(d);
    const dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
    const a = d.animate([
      { transform: 'translate(0,0) scale(1)', borderRadius: '24px', opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(.55)`, borderRadius: '50%', opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.1)`, borderRadius: '50%', opacity: 0.3 },
    ], { duration: 950, easing: 'cubic-bezier(.65,0,.35,1)' });
    a.onfinish = () => { d.remove(); done && done(); };
  }

  function toast(icon, html, err = false) {
    const t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = (icon.startsWith('<img') ? icon : `<span class="toast__icon">${icon}</span>`) + `<div>${html}</div>`;
    if (err) t.style.background = '#6b3a2a';
    const box = $('#toasts'); box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { t.classList.add('is-leaving'); setTimeout(() => t.remove(), 500); }, 3200);
  }

  /* overlays */
  const header = $('#header');
  const overlays = { drawer: $('#drawer'), search: $('#search'), menu: $('#menu'), modal: $('#modal') };
  let lenis = null;
  const anyOpen = () => Object.values(overlays).some(o => o.classList.contains('is-open'));
  function lock(on) {
    if (lenis) on ? lenis.stop() : lenis.start();
    document.documentElement.style.overflow = on ? 'hidden' : '';
  }
  function openOverlay(k) {
    Object.entries(overlays).forEach(([n, o]) => { if (n !== k && n !== 'menu') o.classList.remove('is-open'); });
    overlays[k].classList.add('is-open'); overlays[k].setAttribute('aria-hidden', 'false'); lock(true);
  }
  function closeOverlay(k) {
    overlays[k].classList.remove('is-open'); overlays[k].setAttribute('aria-hidden', 'true');
    if (k === 'menu') document.body.classList.remove('menu-open');
    if (!anyOpen()) lock(false);
  }
  const closeAll = () => { Object.keys(overlays).forEach(closeOverlay); const f = $('#filters'); if (f && f.classList.contains('is-open')) { f.classList.remove('is-open'); $('#filterScrim').classList.remove('is-open'); lock(false); } };
  function openModal(html) { $('#modalPanel').innerHTML = html; openOverlay('modal'); }
  function closeModal() { closeOverlay('modal'); }

  /* header search overlay */
  const TAGS = ['Vases', 'Mugs', 'Terracotta', 'Porcelain', 'Planters', 'Speckle', 'Sculpture'];
  function renderSearch(q) {
    const r = $('#searchResults');
    if (!q.trim()) {
      r.innerHTML = [...PRODUCTS].sort((a, b) => b.pop - a.pop).slice(0, 6).map((p, i) => sItem(p, '', i)).join('');
      return;
    }
    const res = search(q);
    r.innerHTML = res.length ? res.slice(0, 9).map((p, i) => sItem(p, q, i)).join('') : `<div class="s-empty">No pieces found for “${esc(q)}”. Try “vase”, “stoneware” or “sand”.</div>`;
  }
  const sItem = (p, q, i) => `<a class="s-item" style="animation-delay:${i * 0.04}s" href="#/product/${p.id}"><img src="${IMG(p.imgs[0], 160)}" alt=""><span><b>${hl(p.name, q)}</b><small>${catOf(p.cat).short} · ${p.material} · ${fmt(p.price)}</small></span></a>`;

  /* ---------------- Global events ---------------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const add = t.closest('[data-add]');
    if (add) {
      e.preventDefault();
      const c = add.closest('.card'); const img = c ? $('img.main', c) : null;
      addToCart(add.dataset.add, null, 1, img);
      if (add.classList.contains('card__quick')) { add.classList.add('is-added'); const s = $('span', add); if (s) { s.textContent = 'Added ✓'; setTimeout(() => { add.classList.remove('is-added'); s.textContent = 'Quick Add'; }, 1600); } }
      return;
    }
    const w = t.closest('[data-wish]'); if (w) { e.preventDefault(); toggleWish(w.dataset.wish, w); return; }
    const q = t.closest('[data-qty]'); if (q) { changeQty(q.dataset.qty, +q.dataset.delta); return; }
    const rm = t.closest('[data-remove]'); if (rm) { removeLine(rm.dataset.remove); return; }
    const sl = t.closest('[data-save-later]');
    if (sl) { const it = cart.find(i => lineKey(i) === sl.dataset.saveLater); if (it && !wish.includes(it.id)) { wish.unshift(it.id); } removeLine(sl.dataset.saveLater, true); save(); syncBadges('wish'); toast(ic('heart'), 'Saved for later in your wishlist'); return; }
    const un = t.closest('[data-undo]');
    if (un) { const it = JSON.parse(un.dataset.undo); if (!cart.some(i => lineKey(i) === lineKey(it))) cart.push(it); save(); syncBadges('cart'); renderDrawer(); if (route.name === 'cart') renderCart(); afterCartChange(); un.closest('.toast').remove(); return; }
    const mv = t.closest('[data-move-cart]');
    if (mv) { const id = mv.dataset.moveCart, c = mv.closest('.card'); addToCart(id, null, 1, c && $('img.main', c)); wish = wish.filter(x => x !== id); save(); syncBadges(); if (c) { c.classList.add('is-removing'); setTimeout(renderWishlist, 550); } return; }
    const wr = t.closest('[data-wl-remove]'); if (wr) { toggleWish(wr.dataset.wlRemove, wr); return; }
    if (t.closest('[data-open-cart]')) { renderDrawer(true); openOverlay('drawer'); return; }
    if (t.closest('[data-close-cart]')) { closeOverlay('drawer'); return; }
    if (t.closest('[data-open-search]')) { openOverlay('search'); renderSearch($('#searchInput').value); setTimeout(() => $('#searchInput').focus(), 500); return; }
    if (t.closest('[data-close-search]') || t.id === 'search') { closeOverlay('search'); return; }
    if (t.closest('[data-close-modal]')) { closeModal(); return; }
    if (t.closest('[data-confirm-reset]')) { ['cart', 'wish', 'orders', 'coupon', 'profile', 'addresses', 'settings', 'view'].forEach(k => { try { localStorage.removeItem('clayora_' + k); } catch (er) { } }); location.hash = '#/'; location.reload(); return; }
    const ord = t.closest('[data-order]'); if (ord) { openOrderModal(ord.dataset.order); return; }
    const ac = t.closest('[data-acc]'); if (ac) { ac.parentElement.classList.toggle('is-open'); return; }
    const tg = t.closest('[data-tag]'); if (tg) { $('#searchInput').value = tg.dataset.tag; renderSearch(tg.dataset.tag); return; }
    const sc = t.closest('[data-scroll]'); if (sc) { const el = $(sc.dataset.scroll); if (el) { e.preventDefault(); scrollToEl(el, -40); } return; }
    if (t.closest('[data-top]')) { e.preventDefault(); scrollToEl(0); return; }
    const code = t.closest('[data-code]'); if (code) { const i = $('#couponInput'); if (i) { i.value = code.dataset.code; $('#couponBtn').click(); } return; }
    if (t.closest('#couponBtn') && !CO) couponClick(e);
    if (t.id === 'burger' || t.closest('#burger')) {
      const open = !overlays.menu.classList.contains('is-open');
      if (open) { header.classList.remove('is-hidden'); openOverlay('menu'); document.body.classList.add('menu-open'); } else closeOverlay('menu');
      return;
    }
    if (t.closest('.drawer a, .menu a, .search a, .modal a')) closeAll();
  });
  function couponClick(e) {
    const b = e.target.closest('#couponBtn'); if (!b) return;
    e.preventDefault();
    if (coupon) { coupon = null; save(); refreshSummary(); toast(ic('close'), 'Coupon removed'); return; }
    const v = $('#couponInput').value.trim().toUpperCase(), m = $('#couponMsg');
    if (!v) { m.className = 'coupon-msg err'; m.textContent = 'Enter a coupon code first.'; return; }
    if (!COUPONS[v]) { m.className = 'coupon-msg err'; m.textContent = `“${esc(v)}” isn’t a valid code.`; $('#couponInput').parentElement.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 300 }); return; }
    coupon = v; save(); refreshSummary(); toast(ic('check'), `${COUPONS[v].label} applied`);
  }

  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-newsletter]');
    if (f) {
      e.preventDefault();
      const i = $('input', f), msg = f.nextElementSibling;
      if (!EMAIL_RE.test(i.value.trim())) { msg.textContent = 'Please enter a valid email address.'; f.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 320 }); return; }
      msg.textContent = 'Welcome to the studio — your first letter is on its way.';
      i.value = ''; f.classList.add('is-done'); toast(ic('mail'), 'Subscribed to The Studio Letter');
    }
  });
  $('#searchForm').addEventListener('submit', e => { e.preventDefault(); const q = $('#searchInput').value.trim(); closeOverlay('search'); location.hash = '#/shop' + (q ? '?q=' + encodeURIComponent(q) : ''); });
  $('#searchInput').addEventListener('input', e => renderSearch(e.target.value));
  $('#searchTags').innerHTML = `<span>Popular</span>` + TAGS.map(t => `<button class="chip" data-tag="${t}">${t}</button>`).join('');
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAll();
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('[data-open-search]').click(); }
  });

  /* =========================================================
     MOTION: reveals, split text, counters, parallax, gallery, cursor
     ========================================================= */
  function splitText(el) {
    if (el.dataset.splitDone) return; el.dataset.splitDone = '1';
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.style.setProperty('--i', i++); s.textContent = part;
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el); el.classList.add('split');
  }
  function countUp(el) {
    const to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), dur = 2000;
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(to * e).toLocaleString('en-IN') + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target; el.classList.add('in'); io.unobserve(el);
      $$('[data-count]', el).forEach(countUp);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  function observe(root = document) {
    $$('[data-split]', root).forEach(splitText);
    $$('.rv, .rv-fade, .split, .line-grow, .footer__word', root).forEach(el => { if (!el.classList.contains('in')) io.observe(el); });
    // clip-path hides the element from IntersectionObserver, so clipped reveals are checked by rect in the frame loop
    $$('.rv-img', root).forEach(el => { if (!el.classList.contains('in') && !pendingImgs.includes(el)) pendingImgs.push(el); });
  }

  let parallaxEls = [], hgal = null, pendingImgs = [];
  function setupMotion() {
    parallaxEls = $$('[data-parallax]');
    setupHgal();
  }
  function setupHgal() {
    const sec = $('#hgal');
    if (!sec) { hgal = null; return; }
    const native = window.innerWidth < 900 || isTouch;
    sec.classList.toggle('is-native', native);
    const track = $('#hgalTrack');
    if (native) { sec.style.height = ''; track.style.transform = ''; hgal = null; return; }
    const dist = Math.max(0, track.scrollWidth - window.innerWidth);
    sec.style.height = (window.innerHeight + dist) + 'px';
    hgal = { sec, track, dist, items: $$('.hgal__item', track), bar: $('#hgalBar') };
  }

  let lastY = 0;
  function frame() {
    const y = window.scrollY, vh = window.innerHeight;
    header.classList.toggle('is-solid', y > 30);
    if (!anyOpen()) {
      if (y > lastY + 6 && y > 320) header.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 320) header.classList.remove('is-hidden');
    }
    lastY = y;
    const hm = $('#heroMedia');
    if (hm && y < vh * 1.2) {
      hm.style.transform = `translate3d(0, ${y * 0.32}px, 0)`;
      const hc = $('#heroContent'); if (hc) { hc.style.opacity = Math.max(0, 1 - y / (vh * 0.75)); hc.style.transform = `translate3d(0, ${y * 0.12}px, 0)`; }
    }
    for (const el of parallaxEls) {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) continue;
      const c = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translate3d(0, ${c * +el.dataset.parallax}px, 0)`;
    }
    if (hgal && hgal.sec.isConnected) {
      const r = hgal.sec.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, hgal.sec.offsetHeight - vh), 0, 1);
      hgal.track.style.transform = `translate3d(${-p * hgal.dist}px, 0, 0)`;
      if (hgal.bar) hgal.bar.style.transform = `scaleX(${p})`;
      const cx = window.innerWidth / 2;
      hgal.items.forEach(it => {
        const b = it.getBoundingClientRect();
        const off = (b.left + b.width / 2 - cx) / window.innerWidth;
        it.style.setProperty('--ry', `${clamp(-off * 22, -18, 18)}deg`);
        const img = it.firstElementChild; img.style.transform = `scale(1.15) translateX(${off * -8}%)`;
      });
    }
    if (pendingImgs.length) {
      pendingImgs = pendingImgs.filter(el => {
        if (!el.isConnected) return false;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && r.bottom > 0) { el.classList.add('in'); return false; }
        return true;
      });
    }
    const bar = $('#pdpBar'); if (bar) bar.classList.toggle('is-on', y > 700);
    const orb = $('#orb');
    if (orb) { const r = orb.parentElement.getBoundingClientRect(); orb.style.transform = `translate(${-20 + (r.top / vh) * -10}vw, ${(r.top / vh) * -15}vh)`; }
    requestAnimationFrame(frame);
  }

  /* custom cursor */
  function setupCursor() {
    if (isTouch || reduced) return;
    const c = $('#cursor'), d = $('#cursorDot'), lbl = $('#cursorLabel');
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, mag = null;
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      d.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      const m = e.target.closest('[data-magnetic], .icon-btn, .close-btn, .coll__arrow');
      if (m !== mag) { if (mag) mag.style.transform = ''; mag = m; }
      if (mag && !mag.closest('.hgal')) {
        const r = mag.getBoundingClientRect();
        mag.style.transform = `translate(${(mx - r.left - r.width / 2) * 0.22}px, ${(my - r.top - r.height / 2) * 0.3}px)`;
      }
    });
    document.addEventListener('mouseover', e => {
      const t = e.target;
      const view = t.closest('[data-cursor="view"]') && !t.closest('button');
      const zoom = t.closest('[data-cursor="zoom"]') && !t.closest('button');
      const hov = t.closest('a, button, input, select, textarea, label, [data-acc]');
      c.classList.toggle('is-view', !!(view || zoom));
      lbl.textContent = zoom ? 'Zoom' : 'View';
      c.classList.toggle('is-hover', !!hov && !view && !zoom);
      c.classList.toggle('is-light', !!t.closest('[data-dark], .footer, .drawer__scrim'));
    });
    document.addEventListener('mouseleave', () => { c.classList.add('is-hidden'); d.classList.add('is-hidden'); });
    document.addEventListener('mouseenter', () => { c.classList.remove('is-hidden'); d.classList.remove('is-hidden'); });
    const loop = () => { cx += (mx - cx) * 0.16; cy += (my - cy) * 0.16; c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(loop); };
    loop();
  }

  function scrollToEl(target, offset = 0) {
    if (lenis) { lenis.scrollTo(target, { offset, duration: 1.4 }); return; }
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
  function scrollTopNow() {
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }

  /* =========================================================
     ROUTER
     ========================================================= */
  let route = { name: '' };
  let cleanup = [];
  const TITLES = { '': 'CLAYORA — Crafted by Earth. Shaped by Hands.', shop: 'Shop', wishlist: 'Wishlist', cart: 'Your Bag', checkout: 'Checkout', account: 'Account', about: 'About Us', contact: 'Contact', info: 'Help', success: 'Order Confirmed' };
  function parse() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean);
    return { name: parts[0] || '', param: parts[1] ? decodeURIComponent(parts[1]) : '', query: new URLSearchParams(qs || '') };
  }
  function render() {
    cleanup.forEach(f => f()); cleanup = [];
    route = parse();
    CO = route.name === 'checkout' ? CO : null;
    const v = $('#view');
    const pages = {
      '': pageHome, shop: () => pageShop(route.query), product: () => pageProduct(route.param), wishlist: pageWishlist, cart: pageCart,
      checkout: pageCheckout, account: () => pageAccount(route.param), about: pageAbout, contact: pageContact, info: () => pageInfo(route.param),
      success: () => pageSuccess(route.param),
    };
    v.innerHTML = (pages[route.name] || page404)();
    ({ '': initHome, shop: initShop, product: initProduct, wishlist: renderWishlist, cart: renderCart, checkout: initCheckout, account: initAccount, contact: initContact }[route.name] || (() => { }))();
    // header state
    const darkTop = route.name === '' || route.name === 'about';
    header.classList.toggle('is-light', darkTop);
    const navKey = route.name === '' ? 'home' : route.name === 'shop' ? (route.query.get('cat') ? 'categories' : 'shop') : route.name;
    $$('[data-nav]').forEach(a => a.classList.toggle('is-active', a.dataset.nav === navKey));
    const p = route.name === 'product' && byId(route.param);
    document.title = p ? `${p.name} — CLAYORA` : route.name === '' ? TITLES[''] : `${TITLES[route.name] || 'Not found'} — CLAYORA`;
    setupMotion();
  }
  function activate() {
    observe();
    const hero = $('#hero'); if (hero) requestAnimationFrame(() => hero.classList.add('in'));
    if (route.name === 'success') setTimeout(burst, 500);
  }

  let first = true, busy = false, queued = false;
  async function onRoute() {
    closeAll();
    if (first) return;
    if (busy) { queued = true; return; }
    busy = true;
    const curtain = $('#curtain');
    if (reduced) { render(); scrollTopNow(); activate(); busy = false; return; }
    curtain.classList.remove('is-out'); void curtain.offsetWidth; curtain.classList.add('is-in');
    await wait(620);
    render(); scrollTopNow();
    await wait(60);
    curtain.classList.remove('is-in'); curtain.classList.add('is-out');
    await wait(160);
    activate();
    await wait(650);
    curtain.classList.remove('is-out');
    busy = false;
    if (queued) { queued = false; onRoute(); }
  }
  window.addEventListener('hashchange', onRoute);
  let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(setupHgal, 150); });

  /* =========================================================
     BOOT
     ========================================================= */
  function boot() {
    if (window.Lenis && !reduced) {
      lenis = new window.Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, wheelMultiplier: 0.95 });
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    renderFooter(); syncBadges(); renderDrawer();
    render(); scrollTopNow();
    setupCursor();
    requestAnimationFrame(frame);

    // preloader
    const count = $('#loadCount'), bar = $('#loadBar');
    let shown = 0, target = 0, ready = false;
    const heroImg = $('#heroMedia img');
    const assets = [document.fonts ? document.fonts.ready : Promise.resolve()];
    if (heroImg && !heroImg.complete) assets.push(new Promise(r => { heroImg.onload = heroImg.onerror = r; }));
    Promise.race([Promise.all(assets), wait(3500)]).then(() => { ready = true; });
    const t0 = performance.now();
    const tick = now => {
      const el = now - t0;
      target = ready ? 100 : Math.min(90, el / 18);
      shown += (target - shown) * (ready ? 0.12 : 0.08);
      const v = Math.min(100, Math.round(shown + (ready && target - shown < 1 ? 1 : 0)));
      count.textContent = v; bar.style.transform = `scaleX(${v / 100})`;
      if (v >= 100 && el > 1300) return finish();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    async function finish() {
      await wait(250);
      $('#preloader').classList.add('is-done');
      document.body.classList.remove('is-loading');
      first = false;
      setTimeout(activate, 350);
      setTimeout(() => $('#preloader').remove(), 1300);
      setupHgal();
    }
  }
  boot();
})();
