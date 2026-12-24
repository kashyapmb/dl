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
  UI.fmt = (x, d = 2) => { const t = Number(x).toFixed(d); return Number(t) === 0 ? (0).toFixed(d) : t.replace('-', '−'); };
  UI.css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  UI.store = {
    get(key, fallback) { try { const v = localStorage.getItem('dl.' + key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem('dl.' + key, JSON.stringify(value)); } catch { /* private mode: progress is simply not kept */ } },
  };

  UI.button = (text, onclick, cls = '') => UI.h('button', { type: 'button', class: 'btn ' + cls, onclick }, text);

  let uid = 0;
  UI.slider = (label, { min, max, step, value, fmt = (v) => UI.fmt(v, step < 0.1 ? 2 : step < 1 ? 1 : 0) }, onchange) => {
    const id = 'c' + (++uid), out = UI.h('output', { for: id }, fmt(value));
    const input = UI.h('input', { type: 'range', id, min, max, step, value, oninput: () => { out.textContent = fmt(+input.value); onchange(+input.value); } });
    const row = UI.h('div', { class: 'ctl' }, UI.h('label', { for: id }, label), input, out);
    row.set = (v) => { input.value = v; out.textContent = fmt(+input.value); };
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
  UI.plot = ({ w = 460, h = 260, x, y, xl = '', yl = '', label }) => {
    const L = 38, R = 10, T = 12, B = 34, id = 'clip' + (++uid);
    const X = (v) => L + ((v - x[0]) / (x[1] - x[0])) * (w - L - R), Y = (v) => h - B - ((v - y[0]) / (y[1] - y[0])) * (h - T - B);
    const ticks = (r) => { const raw = (r[1] - r[0]) / 5, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw); const out = []; for (let v = Math.ceil(r[0] / st) * st; v <= r[1] + 1e-9; v += st) out.push(+v.toFixed(6)); return out; };
    const axes = UI.s('g', { class: 'axes' },
      ticks(x).map((v) => [UI.s('line', { x1: X(v), x2: X(v), y1: T, y2: h - B }), UI.s('text', { x: X(v), y: h - B + 14, 'text-anchor': 'middle' }, String(v).replace('-', '−'))]).flat(),
      ticks(y).map((v) => [UI.s('line', { x1: L, x2: w - R, y1: Y(v), y2: Y(v) }), UI.s('text', { x: L - 5, y: Y(v) + 4, 'text-anchor': 'end' }, String(v).replace('-', '−'))]).flat(),
      UI.s('text', { x: (L + w - R) / 2, y: h - 4, 'text-anchor': 'middle' }, xl), UI.s('text', { x: L + 4, y: T + 9 }, yl));
    const layer = UI.s('g', { 'clip-path': `url(#${id})` });
    const node = UI.svg(w, h, label || `${yl} against ${xl}`,
      UI.s('defs', {}, UI.s('clipPath', { id }, UI.s('rect', { x: L, y: T, width: w - L - R, height: h - T - B }))), axes, layer);
    const path = (pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a).toFixed(1)} ${Math.max(-999, Math.min(1999, Y(b))).toFixed(1)}`).join('');
    const sample = (f, n = 160) => Array.from({ length: n + 1 }, (_, i) => { const v = x[0] + (i / n) * (x[1] - x[0]); return [v, f(v)]; });
    return { node, X, Y, layer, sample,
      clear: () => layer.replaceChildren(),
      line: (pts, cls) => layer.append(UI.s('path', { d: path(pts), class: 'ln ' + cls })),
      dot: (a, b, cls, r = 5) => layer.append(UI.s('circle', { cx: X(a), cy: Y(b), r, class: 'pt ' + cls })) };
  };

  UI.frame = (root, title, ...kids) => fill(root, {}, [UI.h('figcaption', {}, title), ...kids]);
  UI.legend = (...items) => UI.h('p', { class: 'legend' }, items.map(([cls, text]) => UI.h('span', { class: 'key-' + cls }, text)));
  UI.stats = (pairs) => UI.h('dl', { class: 'stats' }, pairs.map(([k, v, cls]) => UI.h('div', { class: cls || null }, UI.h('dt', {}, k), UI.h('dd', {}, v))));
  UI.say = () => UI.h('p', { class: 'say', 'aria-live': 'polite' });
})(globalThis.DL);
