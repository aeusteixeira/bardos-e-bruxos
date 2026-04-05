/* ============================================
   CONTOS DAS TRÊS TERRAS — main.js
   ============================================ */

// --- Stars (Hero) ---
function initStars() {
  const container = document.getElementById('heroStars');
  if (!container) return;

  for (let i = 0; i < 130; i++) {
    const star = document.createElement('div');
    star.className = 'star';

    const size   = (Math.random() * 2.2 + 0.4).toFixed(1);
    const x      = (Math.random() * 100).toFixed(1);
    const y      = (Math.random() * 100).toFixed(1);
    const dur    = (Math.random() * 3 + 2).toFixed(1);
    const del    = (Math.random() * 5).toFixed(1);
    const opMin  = (Math.random() * 0.2 + 0.05).toFixed(2);
    const opMax  = (Math.random() * 0.5 + 0.35).toFixed(2);

    star.style.cssText =
      `width:${size}px;height:${size}px;left:${x}%;top:${y}%;` +
      `--dur:${dur}s;--del:${del}s;--op-min:${opMin};--op-max:${opMax};`;

    container.appendChild(star);
  }
}

// --- Nav Scroll Effect ---
function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mark active link
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href').split('?')[0];
    link.classList.toggle('active', href === current || (current === '' && href === 'index.html'));
  });
}

// --- Nav Dropdowns ---
function initNavDropdown() {
  const nav = document.querySelector('.nav-inner');
  if (!nav) return;

  const groups = [
    {
      label:    'Grimório',
      suffixes: ['grimorio.html', 'personagens.html', 'lugares.html', 'cronologia.html', 'bestiario.html', 'magias.html', 'reliquias.html', 'faccoes.html', 'biblioteca.html'],
    },
    {
      label:    'Taverna',
      suffixes: ['taverna.html', 'oraculo.html', 'procurado.html'],
    },
    {
      label:    'Di\u00e1rio',
      suffixes: ['diario.html'],
    },
  ];

  const allDropdowns = [];

  groups.forEach(({ label, suffixes }) => {
    const links = [...nav.querySelectorAll('a.nav-link')].filter(a => {
      const href = a.getAttribute('href') || '';
      return suffixes.some(s => href.endsWith(s));
    });

    if (links.length < 2) return;

    const hasActive = links.some(l => l.classList.contains('active'));
    const anchor    = links[0];

    const dropdown = document.createElement('div');
    dropdown.className = 'nav-dropdown';

    const toggle = document.createElement('button');
    toggle.type      = 'button';
    toggle.className = 'nav-link nav-dropdown-toggle' + (hasActive ? ' active' : '');
    toggle.innerHTML = `${label} <span class="nav-dropdown-arrow" aria-hidden="true">\u25be</span>`;
    toggle.setAttribute('aria-haspopup', 'true');
    toggle.setAttribute('aria-expanded', 'false');

    const menu = document.createElement('div');
    menu.className = 'nav-dropdown-menu';

    dropdown.appendChild(toggle);
    dropdown.appendChild(menu);
    nav.insertBefore(dropdown, anchor);
    links.forEach(l => menu.appendChild(l));

    const close = () => { dropdown.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); };
    const open  = () => {
      allDropdowns.forEach(d => { if (d !== dropdown && d._close) d._close(); });
      dropdown.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
    };

    dropdown._close = close;
    allDropdowns.push(dropdown);

    toggle.addEventListener('click', () => dropdown.classList.contains('is-open') ? close() : open());
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  });

  document.addEventListener('click', e => {
    allDropdowns.forEach(d => { if (!d.contains(e.target) && d._close) d._close(); });
  });
}

// --- Mobile Nav ---
function initMobileNav() {
  const nav   = document.querySelector('.site-nav');
  const inner = document.querySelector('.nav-inner');
  if (!nav || !inner) return;

  // Injeta botão hamburger
  const btn = document.createElement('button');
  btn.type      = 'button';
  btn.className = 'nav-toggle';
  btn.setAttribute('aria-label', 'Abrir menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML =
    '<span class="nav-toggle-bar"></span>' +
    '<span class="nav-toggle-bar"></span>' +
    '<span class="nav-toggle-bar"></span>';
  nav.prepend(btn);

  const close = () => {
    inner.classList.remove('open');
    btn.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  };
  const open = () => {
    inner.classList.add('open');
    btn.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  };

  btn.addEventListener('click', e => {
    e.stopPropagation();
    inner.classList.contains('open') ? close() : open();
  });

  // Fecha ao clicar em qualquer link (exceto dropdowns)
  inner.querySelectorAll('a.nav-link').forEach(l =>
    l.addEventListener('click', close)
  );

  // Fecha ao clicar fora
  document.addEventListener('click', e => {
    if (!nav.contains(e.target)) close();
  });
}

// --- Scroll Reveal ---
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const show = el => { el.classList.add('visible'); obs.unobserve(el); };
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) show(e.target); });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => obs.observe(el));

  // Fallback: immediately reveal elements already visible in the viewport
  requestAnimationFrame(() => {
    els.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) show(el);
    });
  });
}

// --- Map Interactions ---
function initMap() {
  const territories = document.querySelectorAll('.territory');
  const tooltip     = document.getElementById('mapTooltip');
  const tooltipName = tooltip ? tooltip.querySelector('.map-tooltip-name') : null;

  if (!territories.length) return;

  territories.forEach(t => {
    const id   = t.id.replace('territory-', '');
    const name = t.dataset.name;
    const href = t.dataset.href;

    t.addEventListener('mouseenter', () => {
      if (tooltipName) tooltipName.textContent = name;
      if (tooltip)     tooltip.classList.add('visible');

      document.querySelectorAll('.map-terra').forEach(d => d.classList.remove('active'));
      const desc = document.getElementById(`desc-${id}`);
      if (desc) {
        desc.classList.add('active');
        desc.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    t.addEventListener('mouseleave', () => {
      if (tooltip) tooltip.classList.remove('visible');
    });

    t.addEventListener('click', () => {
      if (href) window.location.href = href;
    });
  });
}

// --- Reading Progress Bar ---
function initProgressBar() {
  if (!document.querySelector('.reading-content')) return;

  const bar = document.createElement('div');
  bar.className = 'progress-bar';
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    const progress = total > 0 ? (window.scrollY / total * 100).toFixed(1) : 0;
    bar.style.width = `${progress}%`;
  }, { passive: true });
}

// --- Contos Filter ---
function initFilters() {
  const btns = document.querySelectorAll('.filter-btn');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      document.querySelectorAll('.sagas-section').forEach(section => {
        if (filter === 'all' || section.dataset.saga === filter) {
          section.style.display = '';
        } else {
          section.style.display = 'none';
        }
      });
    });
  });
}

// --- Smooth anchor scroll ---
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

// --- Page Transitions ---
function initPageTransitions() {
  const overlay = document.createElement('div');
  overlay.className = 'page-overlay';
  overlay.style.opacity = '1';
  document.body.appendChild(overlay);

  // Fade in on load
  requestAnimationFrame(() => requestAnimationFrame(() => {
    overlay.style.opacity = '0';
  }));

  let transitioning = false;
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || transitioning) return;
    const href = link.getAttribute('href');
    if (!href || href === '#' || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('#')) return;

    e.preventDefault();
    transitioning = true;
    overlay.style.opacity = '1';
    overlay.style.pointerEvents = 'all';
    setTimeout(() => { window.location.href = href; }, 420);
  });
}

// --- Save / Restore Reading Progress ---
function initSaveProgress() {
  if (!document.querySelector('.reading-content')) return;
  const key = 'rp_' + (location.pathname.split('/').pop() || 'index.html');

  // Restore scroll
  const saved = JSON.parse(localStorage.getItem(key) || 'null');
  if (saved && saved.scroll > 80) {
    setTimeout(() => window.scrollTo({ top: saved.scroll, behavior: 'instant' }), 120);
  }

  // Save on scroll
  let saveTimer;
  window.addEventListener('scroll', () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct   = total > 0 ? Math.round(window.scrollY / total * 100) : 0;
      localStorage.setItem(key, JSON.stringify({ scroll: Math.round(window.scrollY), pct }));
    }, 300);
  }, { passive: true });
}

// --- Show Reading Progress on Story Cards ---
function initCardProgress() {
  document.querySelectorAll('.conto-card a.btn-primary[href]').forEach(btn => {
    const href = btn.getAttribute('href');
    if (!href || href === '#') return;
    const data = JSON.parse(localStorage.getItem('rp_' + href) || 'null');
    if (!data || data.pct < 3) return;

    const card   = btn.closest('.conto-card');
    const footer = card && card.querySelector('.conto-card-footer');
    if (!footer) return;

    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;margin-bottom:0.5rem;';

    const label = document.createElement('div');
    label.className = 'card-read-label';
    label.textContent = data.pct >= 95 ? '✓ Lido' : `Lido até ${data.pct}%`;

    const bar = document.createElement('div');
    bar.className = 'card-read-progress';
    const fill = document.createElement('div');
    fill.className = 'card-read-progress-fill';
    fill.style.width = data.pct + '%';
    bar.appendChild(fill);

    wrap.appendChild(label);
    wrap.appendChild(bar);
    footer.prepend(wrap);
  });
}

// --- Read Time on Reading Pages ---
function initReadTime() {
  const content = document.querySelector('.reading-content');
  const label   = document.querySelector('.chapter-label');
  if (!content || !label) return;
  const words   = content.innerText.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  const span    = document.createElement('span');
  span.className = 'read-time';
  span.textContent = ` · ~${minutes} min de leitura`;
  label.appendChild(span);
}

// --- Random World Quote (home page only) ---
function initRandomQuote() {
  if (!document.querySelector('.sections-grid')) return; // home page only
  const tagline = document.querySelector('.site-tagline');
  if (!tagline) return;

  const quotes = [
    'Uma terra antiga · Velhos encantamentos · Seres místicos',
    '"O mapa diz que não há nada além do horizonte. Os mapas mentem." — Capitão Anônimo',
    '"Em Elenwel, até as pedras guardam segredos. Só não sabem com quem falar." — Provérbio',
    '"Aprendi que o arcano tem prazo de validade. Aprendi da maneira mais dolorosa." — A. Kust',
    '"Sobreviventes", ele dizia. Nunca bandidos. Como se o nome mudasse a natureza da coisa.',
    '"O vento obedece antes que ele perceba a própria inquietação." — Notas de Campo, A. Kust',
    'Três terras · Infinitas histórias · Um explorador obstinado',
  ];

  const pick = quotes[Math.floor(Math.random() * quotes.length)];
  tagline.style.transition = 'opacity 0.6s ease';
  tagline.style.opacity    = '0';
  setTimeout(() => {
    tagline.textContent  = pick;
    tagline.style.opacity = '1';
  }, 600);
}

// --- Animated Ship on Map ---
function initShip() {
  const mapSvg = document.querySelector('.map-svg');
  if (!mapSvg) return;
  const ns   = 'http://www.w3.org/2000/svg';
  const xlns = 'http://www.w3.org/1999/xlink';
  const defs = mapSvg.querySelector('defs');

  // Sailing route through the open sea (avoids all land)
  const route = document.createElementNS(ns, 'path');
  route.setAttribute('id', 'shipRoute');
  // Rota traçada no mar central — bounded by:
  // Norte: y=222 (10px abaixo do fim de Solmara em y≈212)
  // Sul:   y=374 (abaixo de Sombras que termina em y=343)
  // Oeste: x=234 (22px leste da borda leste de Sombras em x≈212)
  // Leste: x=368 (20px oeste da borda oeste de Kala em x≈388)
  route.setAttribute('d', 'M 301,222 Q 355,218 368,262 Q 380,308 358,342 Q 338,376 295,374 Q 252,374 234,340 Q 218,300 234,260 Q 250,222 301,222 Z');
  route.setAttribute('fill', 'none');
  defs.appendChild(route);

  // ── Galleon (bow → +X, so rotate="auto" aligns it with travel direction) ──

  function mkEl(tag, attrs) {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  // Main hull body (keel curves down, bow tapers right, deck flat at y=-2)
  const hull = mkEl('path', {
    d: 'M 11,0 Q 12,1 10,3 Q 0,5 -11,3 L -13,1 L -13,-2 L -10,-2 L 8,-2 Z',
    fill: '#6b3a12', stroke: '#2e1406', 'stroke-width': '0.55', 'stroke-linejoin': 'round'
  });

  // Stern castle (raised aft structure)
  const sternCastle = mkEl('path', {
    d: 'M -13,-2 L -13,-7 L -10,-7 L -10,-2 Z',
    fill: '#7a4518', stroke: '#2e1406', 'stroke-width': '0.55'
  });

  // Stern castle window (tiny square detail)
  const sternWindow = mkEl('rect', {
    x: '-12', y: '-6', width: '1.4', height: '1.4',
    fill: '#c49020', opacity: '0.55'
  });

  // Gold waterline stripe
  const waterline = mkEl('path', {
    d: 'M -11,2.5 Q 0,4 9,1.5',
    fill: 'none', stroke: '#c49020', 'stroke-width': '0.65', opacity: '0.7'
  });

  // ── Main mast (x = -2) ──
  const mainMast = mkEl('line', {
    x1: '-2', y1: '-2', x2: '-2', y2: '-18',
    stroke: '#4e2c0a', 'stroke-width': '0.9'
  });
  // Main yard (horizontal crosspiece)
  const mainYard = mkEl('line', {
    x1: '-8', y1: '-13', x2: '4', y2: '-13',
    stroke: '#4e2c0a', 'stroke-width': '0.65'
  });
  // Main sail (billowing slightly forward)
  const mainSail = mkEl('path', {
    d: 'M -8,-13 Q -2,-10.5 4,-13 L 4,-5.5 Q -2,-8 -8,-5.5 Z',
    fill: '#d4a84a', opacity: '0.88'
  });
  // Main sail stitching line
  const mainSailLine = mkEl('line', {
    x1: '-2', y1: '-13', x2: '-2', y2: '-5.5',
    stroke: '#8a6020', 'stroke-width': '0.35', opacity: '0.6'
  });

  // ── Foremast (x = 5) ──
  const foreMast = mkEl('line', {
    x1: '5', y1: '-2', x2: '5', y2: '-14',
    stroke: '#4e2c0a', 'stroke-width': '0.8'
  });
  // Fore yard
  const foreYard = mkEl('line', {
    x1: '0', y1: '-10', x2: '10', y2: '-10',
    stroke: '#4e2c0a', 'stroke-width': '0.6'
  });
  // Fore sail
  const foreSail = mkEl('path', {
    d: 'M 0,-10 Q 5,-7.5 10,-10 L 10,-4 Q 5,-6.5 0,-4 Z',
    fill: '#d4a84a', opacity: '0.82'
  });
  // Fore sail stitching
  const foreSailLine = mkEl('line', {
    x1: '5', y1: '-10', x2: '5', y2: '-4',
    stroke: '#8a6020', 'stroke-width': '0.35', opacity: '0.6'
  });

  // ── Bowsprit (diagonal spar from bow) ──
  const bowsprit = mkEl('line', {
    x1: '9', y1: '-1', x2: '17', y2: '-8',
    stroke: '#4e2c0a', 'stroke-width': '0.75'
  });

  // Jib sail (triangle: bowsprit tip → foremast top)
  const jib = mkEl('path', {
    d: 'M 9,-1 L 17,-8 L 5,-14 Z',
    fill: '#c49a36', opacity: '0.72'
  });

  // Shroud lines (rigging, main mast to hull)
  const shroudL = mkEl('line', {
    x1: '-2', y1: '-18', x2: '-11', y2: '-2',
    stroke: '#4e2c0a', 'stroke-width': '0.3', opacity: '0.5'
  });
  const shroudR = mkEl('line', {
    x1: '-2', y1: '-18', x2: '4', y2: '-2',
    stroke: '#4e2c0a', 'stroke-width': '0.3', opacity: '0.5'
  });

  // Red pennant at main mast top
  const pennant = mkEl('path', {
    d: 'M -2,-18 L 3.5,-16.5 L -2,-15 Z',
    fill: '#9a2e10'
  });

  // animateMotion
  const motion = document.createElementNS(ns, 'animateMotion');
  motion.setAttribute('dur', '48s');
  motion.setAttribute('repeatCount', 'indefinite');
  motion.setAttribute('rotate', 'auto');

  const mpath = document.createElementNS(ns, 'mpath');
  mpath.setAttributeNS(xlns, 'href', '#shipRoute');
  mpath.setAttribute('href', '#shipRoute');
  motion.appendChild(mpath);

  // Assemble (draw order: sails behind masts, masts behind rigging)
  const ship = document.createElementNS(ns, 'g');
  ship.setAttribute('opacity', '0.92');
  [hull, sternCastle, sternWindow, waterline,
   mainSail, mainSailLine, foreSail, foreSailLine, jib,
   mainMast, mainYard, foreMast, foreYard, bowsprit,
   shroudL, shroudR, pennant,
   motion
  ].forEach(el => ship.appendChild(el));
  mapSvg.appendChild(ship);
}

// --- Amber Dust ---
function initDust() {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1;overflow:hidden;';
  document.body.appendChild(wrap);
  for (let i = 0; i < 24; i++) {
    const d = document.createElement('div');
    d.className = 'dust-particle';
    const size = (Math.random() * 2.8 + 0.7).toFixed(1);
    const x    = (Math.random() * 100).toFixed(1);
    const dur  = (Math.random() * 14 + 13).toFixed(1);
    const del  = (Math.random() * 14).toFixed(1);
    d.style.cssText = `width:${size}px;height:${size}px;left:${x}%;--dur:${dur}s;--del:${del}s;`;
    wrap.appendChild(d);
  }
}

// --- Lantern Mouse Effect ---
function initLantern() {
  document.addEventListener('mousemove', e => {
    document.body.style.setProperty('--mouse-x', e.clientX + 'px');
    document.body.style.setProperty('--mouse-y', e.clientY + 'px');
  }, { passive: true });
}

// --- Animated Compass ---
function initCompass() {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  const widget = document.createElement('div');
  widget.className = 'widget';
  widget.innerHTML =
    '<div class="widget-header"><span class="widget-title">Bússola</span></div>' +
    '<div class="widget-body compass-widget-body">' +
      '<svg class="compass-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<radialGradient id="cBg" cx="50%" cy="38%" r="62%">' +
            '<stop offset="0%" stop-color="#3a2010"/>' +
            '<stop offset="100%" stop-color="#1a0c04"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<circle cx="60" cy="60" r="57" fill="url(#cBg)" stroke="#2a1206" stroke-width="1.5"/>' +
        '<circle cx="60" cy="60" r="53" fill="none" stroke="#4e2610" stroke-width="0.7" opacity="0.55"/>' +
        '<line x1="60" y1="8"  x2="60"  y2="112" stroke="#3a2010" stroke-width="0.6" opacity="0.45"/>' +
        '<line x1="8"  y1="60" x2="112" y2="60"  stroke="#3a2010" stroke-width="0.6" opacity="0.45"/>' +
        '<line x1="22" y1="22" x2="98"  y2="98"  stroke="#3a2010" stroke-width="0.4" opacity="0.28"/>' +
        '<line x1="98" y1="22" x2="22"  y2="98"  stroke="#3a2010" stroke-width="0.4" opacity="0.28"/>' +
        '<text x="60"  y="18"  text-anchor="middle" fill="#c49020" font-family="Cinzel" font-size="12" font-weight="700">N</text>' +
        '<text x="60"  y="110" text-anchor="middle" fill="#6a3e18" font-family="Cinzel" font-size="9">S</text>' +
        '<text x="108" y="64"  text-anchor="middle" fill="#6a3e18" font-family="Cinzel" font-size="9">L</text>' +
        '<text x="12"  y="64"  text-anchor="middle" fill="#6a3e18" font-family="Cinzel" font-size="9">O</text>' +
        '<g class="compass-needle" style="transform-origin:60px 60px">' +
          '<polygon points="60,22 56.5,57 60,63 63.5,57" fill="#c49020" opacity="0.95"/>' +
          '<polygon points="60,98 56.5,63 60,63 63.5,63" fill="#2e1608" opacity="0.88"/>' +
          '<circle cx="60" cy="60" r="5.5" fill="#1e0e06" stroke="#c49020" stroke-width="1.8"/>' +
          '<circle cx="60" cy="60" r="2.2" fill="#c49020"/>' +
        '</g>' +
        '<circle cx="60" cy="60" r="57" fill="none" stroke="#4e2610" stroke-width="3"/>' +
      '</svg>' +
    '</div>';
  sidebar.appendChild(widget);

  // Needle reacts to scroll position
  const needle = widget.querySelector('.compass-needle');
  window.addEventListener('scroll', () => {
    const ratio = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const angle = ratio * 30 - 10;
    if (needle) needle.style.transform = `rotate(${angle}deg)`;
  }, { passive: true });
}

// --- Map Fog of War ---
function initFog() {
  const svg = document.querySelector('.map-svg');
  if (!svg) return;

  // Add blur filter def
  const defs = svg.querySelector('defs');
  if (defs) {
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', 'fog-blur');
    const blur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    blur.setAttribute('stdDeviation', '4');
    filter.appendChild(blur);
    defs.appendChild(filter);
  }

  document.querySelectorAll('.territory').forEach(territory => {
    territory.querySelectorAll('.territory-land').forEach(path => {
      const fog = path.cloneNode();
      fog.classList.remove('territory-land');
      fog.classList.add('territory-fog');
      territory.appendChild(fog);
    });
  });
}

// --- Cartas & Correspondências — Modal ---
function initLetterModal() {
  const modal    = document.getElementById('letterModal');
  const doc      = document.getElementById('letterDoc');
  const closeBtn = modal && modal.querySelector('.letter-modal-close');
  const backdrop = modal && modal.querySelector('.letter-modal-backdrop');
  if (!modal || !doc) return;

  function openLetter(id) {
    const tpl = document.getElementById(id);
    if (!tpl) return;
    doc.innerHTML = '';
    doc.appendChild(tpl.content.cloneNode(true));
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn && closeBtn.focus();
  }

  function closeLetter() {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.envelope[data-letter]').forEach(btn => {
    btn.addEventListener('click', () => openLetter(btn.dataset.letter));
  });

  closeBtn  && closeBtn.addEventListener('click', closeLetter);
  backdrop  && backdrop.addEventListener('click', closeLetter);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeLetter();
  });
}

// --- Última Entrada Widget (sidebar) ---
function initUpdateWidget() {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  // ── Atualizar aqui ao publicar algo novo ──────────────────────────────
  const UPDATE = {
    eyebrow:  'Última Entrada',
    title:    'No Olho do Furacão',
    meta:     'Cap. III · Saga de Athos',
    date:     'Abr 2026',
    href:     'contos/athos-olho-do-furacao.html',
    numeral:  'III',
  };
  // ──────────────────────────────────────────────────────────────────────

  const widget = document.createElement('div');
  widget.className = 'widget widget-update';
  widget.innerHTML = `
    <div class="widget-update-bg-numeral" aria-hidden="true">${UPDATE.numeral}</div>
    <div class="widget-update-inner">
      <div class="widget-update-eyebrow">${UPDATE.eyebrow}</div>
      <div class="widget-update-title">${UPDATE.title}</div>
      <div class="widget-update-meta">${UPDATE.meta} · ${UPDATE.date}</div>
      <a href="${UPDATE.href}" class="widget-update-cta">Ler agora →</a>
    </div>
  `;
  sidebar.insertBefore(widget, sidebar.firstChild);
}

// --- Widget Novas Correspondências (sidebar) ---
function initCorrespWidget() {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  // ── Atualizar ao adicionar novas cartas ───────────────────────────────
  const CARTAS = [
    { type: 'anonimo', sigla: '?',  nome: 'Bilhete Anônimo',  origem: 'Boodale'    },
    { type: 'cifrado', sigla: '✦', nome: 'Nota Cifrada',      origem: 'A.A. → G.' },
    { type: 'kust',    sigla: 'K',  nome: 'Carta de Kust',    origem: 'Ano 411'    },
    { type: 'oficial', sigla: 'G',  nome: 'Despacho Oficial', origem: 'Ano 412'    },
  ];
  // ──────────────────────────────────────────────────────────────────────

  const items = CARTAS.map(c => `
    <li>
      <span class="widget-corresp-type widget-corresp-type--${c.type}">${c.sigla}</span>
      <span class="widget-corresp-name">${c.nome}</span>
      <span class="widget-corresp-origin">${c.origem}</span>
    </li>`).join('');

  const widget = document.createElement('div');
  widget.className = 'widget widget-corresp';
  widget.innerHTML = `
    <div class="widget-corresp-seal" aria-hidden="true">✉</div>
    <div class="widget-corresp-inner">
      <div class="widget-corresp-eyebrow">Recebidas</div>
      <div class="widget-corresp-title">Novas Correspondências</div>
      <ul class="widget-corresp-list">${items}</ul>
    </div>
  `;

  // Insere após o widget de última entrada (se existir) ou como primeiro
  const updateWidget = sidebar.querySelector('.widget-update');
  if (updateWidget && updateWidget.nextSibling) {
    sidebar.insertBefore(widget, updateWidget.nextSibling);
  } else {
    sidebar.insertBefore(widget, sidebar.firstChild);
  }
}

// --- Calendário das Três Terras ---
function initCalendario() {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  const MESES = [
    'Lua da Noite Eterna',      // Jan
    'Mês da Chama Fria',        // Feb
    'Mês do Degelo',            // Mar
    'Lua das Pétalas de Vidro', // Apr
    'Mês da Maré Alta',         // May
    'Lua do Solstício Dourado', // Jun
    'Mês da Brasa',             // Jul
    'Lua das Constelações',     // Aug
    'Mês da Maçã Arcana',       // Sep
    'Lua da Sombra Longa',      // Oct
    'Mês do Silêncio',          // Nov
    'Lua da Neve Rara',         // Dec
  ];

  const ESTACOES = [
    { nome: 'Verão',     icone: '☀',  meses: [11, 0, 1] },
    { nome: 'Outono',    icone: '🍂', meses: [2, 3, 4]  },
    { nome: 'Inverno',   icone: '❄',  meses: [5, 6, 7]  },
    { nome: 'Primavera', icone: '🌿', meses: [8, 9, 10] },
  ];

  const FASES = [
    { nome: 'Lua Nova',          simb: '🌑' },
    { nome: 'Crescente',         simb: '🌒' },
    { nome: 'Quarto Crescente',  simb: '🌓' },
    { nome: 'Lua Cheia',         simb: '🌕' },
    { nome: 'Quarto Minguante',  simb: '🌗' },
    { nome: 'Minguante',         simb: '🌘' },
  ];

  const now      = new Date();
  const mes      = now.getMonth();
  const dia      = now.getDate();
  const anoMundo = now.getFullYear() - 1614;

  const nomeMes  = MESES[mes];
  const estacao  = ESTACOES.find(e => e.meses.includes(mes)) || ESTACOES[0];
  const fase     = FASES[Math.floor((dia - 1) / 5) % FASES.length];

  const widget = document.createElement('div');
  widget.className = 'widget widget-calendar';
  widget.innerHTML = `
    <div class="widget-header"><span class="widget-title">Calendário das Três Terras</span></div>
    <div class="widget-body widget-calendar-body">
      <div class="cal-year-line">Ano ${anoMundo} das Três Terras</div>
      <div class="cal-day-num">${dia}</div>
      <div class="cal-month">${nomeMes}</div>
      <div class="cal-badges">
        <span class="cal-badge cal-badge--lua">${fase.simb} ${fase.nome}</span>
        <span class="cal-badge cal-badge--estacao">${estacao.icone} ${estacao.nome}</span>
      </div>
    </div>
  `;
  const anchor = sidebar.querySelector('.widget-corresp');
  if (anchor && anchor.nextSibling) sidebar.insertBefore(widget, anchor.nextSibling);
  else sidebar.appendChild(widget);
}

// --- Clima de Elenwel ---
function initClimaElenwel() {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  function svgSol() {
    const rays = Array.from({ length: 8 }, (_, i) => {
      const rad = i * 45 * Math.PI / 180;
      const x1 = (32 + Math.cos(rad) * 16).toFixed(1);
      const y1 = (32 + Math.sin(rad) * 16).toFixed(1);
      const x2 = (32 + Math.cos(rad) * 25).toFixed(1);
      const y2 = (32 + Math.sin(rad) * 25).toFixed(1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c49020" stroke-width="2.5" stroke-linecap="round"/>`;
    }).join('');
    return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g class="clima-sol-rays">${rays}</g>
      <circle cx="32" cy="32" r="11" fill="#e8b830" stroke="#c49020" stroke-width="1.5"/>
    </svg>`;
  }

  function svgNevoa() {
    return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line class="clima-nevoa-linha" x1="8"  y1="22" x2="54" y2="22" stroke="#9a8060" stroke-width="3"   stroke-linecap="round" opacity="0.8"/>
      <line class="clima-nevoa-linha" x1="14" y1="32" x2="52" y2="32" stroke="#9a8060" stroke-width="3"   stroke-linecap="round" opacity="0.65"/>
      <line class="clima-nevoa-linha" x1="10" y1="42" x2="56" y2="42" stroke="#9a8060" stroke-width="3"   stroke-linecap="round" opacity="0.5"/>
    </svg>`;
  }

  function svgChuva() {
    return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16,28 Q20,14 32,14 Q44,14 46,26 Q52,24 54,32 Q56,40 48,42 L16,42 Q8,42 8,34 Q8,26 16,28Z" fill="#b0b8c0" stroke="#8090a0" stroke-width="1.5"/>
      <line class="clima-chuva-gota" x1="22" y1="47" x2="18" y2="58" stroke="#6080a0" stroke-width="2" stroke-linecap="round"/>
      <line class="clima-chuva-gota" x1="32" y1="47" x2="28" y2="58" stroke="#6080a0" stroke-width="2" stroke-linecap="round"/>
      <line class="clima-chuva-gota" x1="42" y1="47" x2="38" y2="58" stroke="#6080a0" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }

  function svgTempestade() {
    return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12,28 Q16,14 30,14 Q44,14 46,26 Q52,22 54,32 Q56,42 46,44 L14,44 Q6,44 6,36 Q6,28 12,28Z" fill="#707880" stroke="#50606e" stroke-width="1.5"/>
      <path class="clima-relamp" d="M34,44 L28,54 L33,54 L29,64 L40,50 L35,50 Z" fill="#e8c030" stroke="#c49020" stroke-width="0.5"/>
    </svg>`;
  }

  function svgVento() {
    return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6,20 Q22,12 36,20 Q46,26 58,18" stroke="#9a8060" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M6,32 Q20,24 32,32 Q44,40 58,32" stroke="#9a8060" stroke-width="2.5" stroke-linecap="round" opacity="0.72"/>
      <path d="M10,44 Q24,38 38,44 Q48,50 60,44" stroke="#9a8060" stroke-width="2.5" stroke-linecap="round" opacity="0.48"/>
      <circle cx="58" cy="18" r="5" fill="none" stroke="#9a8060" stroke-width="2"/>
    </svg>`;
  }

  function svgGeada() {
    return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g class="clima-geada">
        <line x1="32" y1="6"  x2="32" y2="58" stroke="#a0b8d0" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="6"  y1="32" x2="58" y2="32" stroke="#a0b8d0" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="13" y1="13" x2="51" y2="51" stroke="#a0b8d0" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="51" y1="13" x2="13" y2="51" stroke="#a0b8d0" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="32" cy="32" r="5" fill="#d0e4f4" stroke="#a0b8d0" stroke-width="1.5"/>
        <circle cx="32" cy="6"  r="3" fill="#a0b8d0"/>
        <circle cx="32" cy="58" r="3" fill="#a0b8d0"/>
        <circle cx="6"  cy="32" r="3" fill="#a0b8d0"/>
        <circle cx="58" cy="32" r="3" fill="#a0b8d0"/>
      </g>
    </svg>`;
  }

  function svgMagico() {
    return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g class="clima-magico">
        <path d="M32,8 L34.5,24 L48,16 L37,28 L56,32 L37,36 L48,48 L34.5,40 L32,56 L29.5,40 L16,48 L27,36 L8,32 L27,28 L16,16 L29.5,24 Z"
          fill="#c49020" stroke="#8a6010" stroke-width="1" opacity="0.85"/>
      </g>
      <circle cx="32" cy="32" r="4" fill="#e8c840" opacity="0.9"/>
    </svg>`;
  }

  const CLIMAS = [
    { svg: svgSol(),        nome: 'Sol Dourado',       desc: '"Não confie no sol de Elenwel. Ele aquece demais o que não deveria." — A.K.' },
    { svg: svgNevoa(),      nome: 'Névoa Arcana',       desc: '"A névoa chegou antes do amanhecer. Ainda não foi embora." — A.K.' },
    { svg: svgChuva(),      nome: 'Chuva Suave',        desc: '"Chuva de meio-dia. Boa para cobrir rastros." — A.K.' },
    { svg: svgTempestade(), nome: 'Tempestade',          desc: '"O tipo de dia em que ninguém sai — então todos os crimes acontecem dentro de casa." — A.K.' },
    { svg: svgVento(),      nome: 'Vento das Sombras',  desc: '"Vento do oeste. Traz cheiro de floresta e coisa pior." — A.K.' },
    { svg: svgGeada(),      nome: 'Geada Noturna',      desc: '"Acordei com o alento congelado e o moral no mesmo estado." — A.K.' },
    { svg: svgMagico(),     nome: 'Clima Encantado',    desc: '"Não existe explicação meteorológica para isso. Procurei." — A.K.' },
  ];

  const now   = new Date();
  const seed  = now.getDate() + now.getMonth() * 31;
  const clima = CLIMAS[seed % CLIMAS.length];

  const widget = document.createElement('div');
  widget.className = 'widget widget-clima';
  widget.innerHTML = `
    <div class="widget-header"><span class="widget-title">Clima de Elenwel</span></div>
    <div class="widget-body widget-clima-body">
      <div class="clima-icon">${clima.svg}</div>
      <div class="clima-nome">${clima.nome}</div>
      <div class="clima-desc">${clima.desc}</div>
    </div>
  `;
  const anchor = sidebar.querySelector('.widget-calendar') || sidebar.querySelector('.widget-corresp');
  if (anchor && anchor.nextSibling) sidebar.insertBefore(widget, anchor.nextSibling);
  else sidebar.appendChild(widget);
}

// --- Dado Arcano ---
function initDadoArcano() {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  // Posições ativas por face (grid 3×3, células 1–9 da esq. p/ dir., cima p/ baixo)
  const D6_DOTS = { 1:[5], 2:[3,7], 3:[3,5,7], 4:[1,3,7,9], 5:[1,3,5,7,9], 6:[1,3,4,6,7,9] };

  const D6_FLAVOR = [
    '', // índice 0 não usado
    'O dado rola para a desgraça. Até Albert Kust ficou em silêncio.',
    'Uma tentativa tímida. As sombras observam.',
    'Resultado mediano. Suficiente para sobreviver, não para prosperar.',
    'A sorte sorriu — de lado, com desconfiança.',
    'Bom resultado. Os Deuses de Kala aprovam.',
    'Perfeito. A Chama Anciã acendeu um pouco mais forte.',
  ];

  function d20Flavor(v) {
    if (v === 1)  return 'Catástrofe total. Nem a Chama Anciã pode te ajudar agora.';
    if (v <= 5)   return 'Fraco. Mas pelo menos você ainda está de pé.';
    if (v <= 10)  return 'Passável. Guarda isso para quando precisar.';
    if (v <= 15)  return 'Bom. Elenwel sorri para ti esta noite.';
    return 'Crítico! As Três Terras tremeram de admiração.';
  }

  function renderD6(face) {
    const dots = D6_DOTS[face] || [];
    const cells = Array.from({ length: 9 }, (_, i) =>
      `<div class="dado-cell">${dots.includes(i + 1) ? '<div class="dado-ponto"></div>' : ''}</div>`
    ).join('');
    return `<div class="dado-d6">${cells}</div>`;
  }

  function renderD20(face) {
    const fs = face > 9 ? '15' : '19';
    return `<svg class="dado-d20-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <polygon points="32,4 60,20 60,44 32,60 4,44 4,20" fill="var(--parch)" stroke="var(--ink-mid)" stroke-width="2.5"/>
      <polygon points="32,4 4,20 32,22"  fill="none" stroke="var(--ink-faint)" stroke-width="0.8" opacity="0.45"/>
      <polygon points="32,4 60,20 32,22" fill="none" stroke="var(--ink-faint)" stroke-width="0.8" opacity="0.45"/>
      <polygon points="4,20 32,22 4,44"  fill="none" stroke="var(--ink-faint)" stroke-width="0.8" opacity="0.3"/>
      <polygon points="60,20 32,22 60,44" fill="none" stroke="var(--ink-faint)" stroke-width="0.8" opacity="0.3"/>
      <text x="32" y="38" text-anchor="middle" font-family="'Cinzel Decorative',serif" font-size="${fs}" fill="var(--ink)">${face}</text>
    </svg>`;
  }

  let tipo   = 'd6';
  const widget = document.createElement('div');
  widget.className = 'widget widget-dado';
  widget.innerHTML = `
    <div class="widget-header"><span class="widget-title">Dado Arcano</span></div>
    <div class="widget-body widget-dado-body">
      <div class="dado-tipo-btns">
        <button class="dado-tipo-btn ativo" data-tipo="d6">D6</button>
        <button class="dado-tipo-btn"       data-tipo="d20">D20</button>
      </div>
      <div class="dado-area">${renderD6(6)}</div>
      <button class="dado-roll-btn">✦ Rolar</button>
      <div class="dado-resultado"></div>
    </div>
  `;
  const anchor = sidebar.querySelector('.widget-clima') || sidebar.querySelector('.widget-calendar') || sidebar.querySelector('.widget-corresp');
  if (anchor && anchor.nextSibling) sidebar.insertBefore(widget, anchor.nextSibling);
  else sidebar.appendChild(widget);

  const area      = widget.querySelector('.dado-area');
  const rollBtn   = widget.querySelector('.dado-roll-btn');
  const resultado = widget.querySelector('.dado-resultado');

  widget.querySelectorAll('.dado-tipo-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      tipo = btn.dataset.tipo;
      widget.querySelectorAll('.dado-tipo-btn').forEach(b => b.classList.toggle('ativo', b === btn));
      resultado.innerHTML = '';
      area.innerHTML = tipo === 'd6' ? renderD6(6) : renderD20(20);
    });
  });

  rollBtn.addEventListener('click', () => {
    if (area.classList.contains('rolando')) return;
    const max = tipo === 'd6' ? 6 : 20;
    const val = Math.floor(Math.random() * max) + 1;

    area.classList.add('rolando');
    resultado.style.opacity = '0';

    setTimeout(() => {
      area.innerHTML = tipo === 'd6' ? renderD6(val) : renderD20(val);
      area.classList.remove('rolando');
      const flavor = tipo === 'd6' ? D6_FLAVOR[val] : d20Flavor(val);
      resultado.innerHTML = `<span class="dado-num">${val}</span>${flavor}`;
      resultado.style.opacity = '1';
    }, 460);
  });
}

// --- Biblioteca de Elenwel Filter ---
function initBiblioteca() {
  const btns  = document.querySelectorAll('.bib-filtro-btn');
  const fichas = document.querySelectorAll('.bib-ficha');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      fichas.forEach(f => {
        f.classList.toggle('hidden', filter !== 'all' && f.dataset.cat !== filter);
      });
    });
  });
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  initPageTransitions();
  initStars();
  initNav();
  initNavDropdown();
  initUpdateWidget();
  initCorrespWidget();
  initLetterModal();
  initMobileNav();
  initReveal();
  initMap();
  initProgressBar();
  initFilters();
  initSmoothScroll();
  initDust();
  initLantern();
  initFog();
  initShip();
  initSaveProgress();
  initCardProgress();
  initReadTime();
  initRandomQuote();
  initCalendario();
  initClimaElenwel();
  initDadoArcano();
  initBiblioteca();
});
