/* Small helpers for building pages and widgets */
(function (DL) {
  const UI = DL.ui = {};
  const SVG = 'http://www.w3.org/2000/svg';

  const fill = (node, attrs, kids) => {
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else if (k === 'html') node.innerHTML = v;
      else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : v);
    });
    node.append(...kids.flat().filter((c) => c !== null && c !== undefined));
    return node;
  };
  UI.h = (tag, attrs, ...kids) => fill(document.createElement(tag), attrs, kids);
  UI.s = (tag, attrs, ...kids) => fill(document.createElementNS(SVG, tag), attrs, kids);
  UI.svg = (w, h, label, ...kids) => UI.s('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': label }, ...kids);
  /* One icon family: 24 x 24, same line width (set in CSS) */
  const ICONS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    cross: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
    next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    prev: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    slides: '<rect x="3.5" y="4.5" width="17" height="11.5" rx="1.5"/><path d="M12 16v3.5M8.5 19.5h7"/>',
    easy: '<path d="M9 17.5h6M10 20.5h4M8.6 14.5a6 6 0 1 1 6.8 0c-.6.5-.9 1-.9 1.7V17h-5v-.8c0-.7-.3-1.2-.9-1.7Z"/>',
    trap: '<path d="M12 4.5 3.5 19h17L12 4.5ZM12 10v4M12 16.6v.1"/>',
    keep: '<path d="M7 4.5h10V20l-5-3.8L7 20Z"/>',
    example: '<path d="m4.5 19.5 1-4L16 5l3 3L8.500 18.500ZM13.8 7.200l3 3"/>',
    play: '<path d="M4 7h7M15 7h5M4 17h3M11 17h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  };
  UI.icon = (name) => { const node = UI.s('svg', { viewBox: '0 0 24 24', class: 'icon', 'aria-hidden': 'true' }); node.innerHTML = ICONS[name]; return node; };
  UI.fmt = (x, d = 2) => { const t = Number(x).toFixed(d); return Number(t) === 0 ? (0).toFixed(d) : t.replace('-', '−'); };
  /* A number inside a calculation: par puts a negative number in brackets, plus writes its sign as an operator */
  UI.par = (x, d) => { const t = UI.fmt(x, d); return t[0] === '−' ? `(${t})` : t; };
  UI.plus = (x, d) => { const t = UI.fmt(x, d); return t[0] === '−' ? `− ${t.slice(1)}` : `+ ${t}`; };
  /* "w_xh" becomes w with a small, lowered xh. Use picture = true inside an SVG text. */
  UI.low = (text, picture) => text.split(/_(\w+)/).map((t, i) => (picture ? UI.s('tspan', i % 2 ? { dy: 4, 'font-size': '75%' } : i ? { dy: -4 } : {}, t) : i % 2 ? UI.h('sub', {}, t) : t));
  UI.css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  UI.store = {
    get(key, fallback) { try { const v = localStorage.getItem('dl.' + key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem('dl.' + key, JSON.stringify(value)); } catch { /* private mode: progress is simply not kept */ } },
  };

  UI.button = (text, onclick, cls = '') => UI.h('button', { type: 'button', class: 'btn ' + cls, onclick }, text);

  let uid = 0;
  UI.slider = (label, { min, max, step, value, fmt = (v) => UI.fmt(v, step < 0.1 ? 2 : step < 1 ? 1 : 0) }, onchange) => {
    const id = 'c' + (++uid), out = UI.h('output', { for: id }, fmt(value));
    const input = UI.h('input', { type: 'range', id, min, max, step, value, oninput: () => { paint(); onchange(+input.value); } });
    const paint = () => { out.textContent = fmt(+input.value); input.style.setProperty('--p', `${((input.value - min) / (max - min)) * 100}%`); };
    const row = UI.h('div', { class: 'ctl' }, UI.h('label', { for: id }, label), input, out);
    row.set = (v) => { input.value = v; paint(); };
    paint();
    return row;
  };
  UI.select = (label, options, value, onchange) => {
    const id = 'c' + (++uid);
    const input = UI.h('select', { id, onchange: () => onchange(input.value) },
      options.map(([v, text]) => UI.h('option', { value: v, selected: String(v) === String(value) }, text)));
    return UI.h('div', { class: 'ctl' }, UI.h('label', { for: id }, label), input);
  };
  UI.check = (label, value, onchange) => {
    const input = UI.h('input', { type: 'checkbox', checked: value, onchange: () => onchange(input.checked) });
    return UI.h('label', { class: 'tick' }, input, label);
  };

  /* Repeats fn until it returns false, stop() is called, or the widget leaves the page */
  UI.loop = (node, fn, delay = 0) => {
    let on = true, last = -Infinity;
    const tick = (t) => {
      if (!on || !node.isConnected) return;
      if (t - last >= delay) { last = t; if (fn() === false) return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { on = false; };
  };

  /* Calls draw(k) while k runs smoothly from 0 to 1. A new call for the same node replaces the old one. */
  UI.tween = (node, draw, ms = 800) => {
    const id = (node.tweenId || 0) + 1, start = performance.now();
    node.tweenId = id;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(1); return; }
    const tick = (now) => {
      if (node.tweenId !== id || !node.isConnected) return;
      const k = Math.max(0, Math.min(1, (now - start) / ms));
      draw(k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  /* Move something with the mouse, a finger or the arrow keys. inv: picture to data, get: position now, set: new position */
  UI.drag = (area, { label, inv, get, set, step }) => {
    const go = (e) => { const pic = area.querySelector('svg'), b = pic.getBoundingClientRect(), v = pic.viewBox.baseVal; set(inv(((e.clientX - b.left) / b.width) * v.width, ((e.clientY - b.top) / b.height) * v.height)); };
    const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    Object.entries({ class: 'grab', tabindex: 0, role: 'application', 'aria-label': label }).forEach(([k, v]) => area.setAttribute(k, v));
    area.addEventListener('pointerdown', (e) => { area.setPointerCapture(e.pointerId); go(e); });
    area.addEventListener('pointermove', (e) => { if (area.hasPointerCapture(e.pointerId)) go(e); });
    area.addEventListener('keydown', (e) => { const d = KEYS[e.key]; if (!d) return; e.preventDefault(); set(get().map((v, i) => v + d[i] * step)); });
  };

  /* Back / Next / Play controls for step-by-step animations */
  UI.stepper = (count, show, { delay = 1600 } = {}) => {
    let i = 0, stop = null;
    const label = UI.h('span', { class: 'count' });
    const back = UI.button('Back', () => { halt(); go(i - 1); }), next = UI.button('Next', () => { halt(); go(i + 1); }, 'main');
    const play = UI.button('Play', () => {
      if (stop) return halt();
      if (i === total() - 1) go(0);
      play.textContent = 'Pause';
      let first = true;
      stop = UI.loop(bar, () => { if (first) { first = false; return true; } go(i + 1); if (i === total() - 1) { halt(); return false; } return true; }, delay);
    });
    const total = () => (typeof count === 'function' ? count() : count);
    const halt = () => { if (stop) stop(); stop = null; play.textContent = 'Play'; };
    const go = (n) => {
      i = Math.max(0, Math.min(total() - 1, n));
      label.textContent = `Step ${i + 1} of ${total()}`;
      back.disabled = i === 0; next.disabled = i === total() - 1;
      show(i);
    };
    const bar = UI.h('div', { class: 'steps' }, back, next, play, label);
    bar.go = (n) => { halt(); go(n); };
    return bar;
  };

  /* Line plot with axes. Returns helpers that map data to the picture. */
  UI.plot = ({ w = 460, h = 270, x, y, xl = '', yl = '', label }) => {
    const L = 38, R = 10, T = 22, B = 34, id = 'clip' + (++uid);
    const X = (v) => L + ((v - x[0]) / (x[1] - x[0])) * (w - L - R), Y = (v) => h - B - ((v - y[0]) / (y[1] - y[0])) * (h - T - B);
    const ticks = (r) => { const raw = (r[1] - r[0]) / 5, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw); const out = []; for (let v = Math.ceil(r[0] / st) * st; v <= r[1] + 1e-9; v += st) out.push(+v.toFixed(6)); return out; };
    const axes = UI.s('g', { class: 'axes' },
      ticks(x).map((v) => [UI.s('line', { x1: X(v), x2: X(v), y1: T, y2: h - B }), UI.s('text', { x: X(v), y: h - B + 14, 'text-anchor': 'middle' }, String(v).replace('-', '−'))]).flat(),
      ticks(y).map((v) => [UI.s('line', { x1: L, x2: w - R, y1: Y(v), y2: Y(v) }), UI.s('text', { x: L - 5, y: Y(v) + 4, 'text-anchor': 'end' }, String(v).replace('-', '−'))]).flat(),
      UI.s('text', { x: (L + w - R) / 2, y: h - 4, 'text-anchor': 'middle' }, xl), UI.s('text', { x: L, y: T - 9 }, yl));
    const layer = UI.s('g', { 'clip-path': `url(#${id})` });
    const node = UI.svg(w, h, label || `${yl} against ${xl}`,
      UI.s('defs', {}, UI.s('clipPath', { id }, UI.s('rect', { x: L, y: T, width: w - L - R, height: h - T - B }))), axes, layer);
    node.style.setProperty('--u', w / 480);
    const path = (pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a).toFixed(1)} ${Math.max(-999, Math.min(1999, Y(b))).toFixed(1)}`).join('');
    const sample = (f, n = 160) => Array.from({ length: n + 1 }, (_, i) => { const v = x[0] + (i / n) * (x[1] - x[0]); return [v, f(v)]; });
    const inv = (px, py) => [x[0] + ((px - L) / (w - L - R)) * (x[1] - x[0]), y[0] + ((h - B - py) / (h - T - B)) * (y[1] - y[0])];
    return { node, X, Y, inv, layer, sample,
      clear: () => layer.replaceChildren(),
      line: (pts, cls) => layer.append(UI.s('path', { d: path(pts), class: 'ln ' + cls })),
      dot: (a, b, cls, r = 5) => layer.append(UI.s('circle', { cx: X(a), cy: Y(b), r, class: 'pt ' + cls })) };
  };

  UI.frame = (root, title, ...kids) => fill(root, {}, [UI.h('figcaption', {}, UI.icon('play'), title), ...kids]);
  UI.legend = (...items) => UI.h('p', { class: 'legend' }, items.map(([cls, text]) => UI.h('span', { class: 'key-' + cls }, text)));
  UI.stats = (pairs) => UI.h('dl', { class: 'stats' }, pairs.map(([k, v, cls]) => UI.h('div', { class: cls || null }, UI.h('dt', {}, k), UI.h('dd', {}, v))));
  UI.say = () => UI.h('p', { class: 'say', 'aria-live': 'polite' });
})(globalThis.DL);
