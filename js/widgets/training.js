/* Animations about training: gradient descent, optimisers, overfitting, initialisation, dropout */
(function (DL) {
  const { h, s, svg, fmt, par, slider, select, check, button, plot, frame, stats, say, legend, loop, css } = DL.ui, M = DL.math;

  const HILLS = {
    bowl: { name: 'Convex bowl', f: (x) => 0.5 * x * x, d: (x) => x, y: [-0.5, 10] },
    hills: { name: 'Non-convex: two valleys', f: (x) => 0.06 * x ** 4 - 0.5 * x * x + 0.3 * x + 2, d: (x) => 0.24 * x ** 3 - x + 0.3, y: [-0.5, 5.5] },
  };
  DL.widget('descent', (root, opts) => {
    const v = { hill: opts.hill || 'bowl', lr: 0.1, start: 3, beta: 0 };
    let path, speed, stop = null;
    const pic = h('div'), nums = h('div'), text = say();
    const halt = () => { if (stop) stop(); stop = null; run.textContent = 'Run'; };
    const reset = () => { halt(); path = [v.start]; speed = 0; draw(); };
    const step = () => {
      const x = path[path.length - 1];
      if (Math.abs(x) > 8 || path.length > 150) return false;
      speed = v.beta * speed - v.lr * HILLS[v.hill].d(x); path.push(x + speed); draw();
      return Math.abs(speed) > 1e-3 || Math.abs(HILLS[v.hill].d(x)) > 1e-2;
    };
    const run = button('Run', () => { if (stop) return halt(); if (path.length > 150 || Math.abs(path[path.length - 1]) > 8) reset(); run.textContent = 'Pause'; stop = loop(pic, () => { const go = step(); if (!go) halt(); return go; }, 160); }, 'main');
    const draw = () => {
      const H = HILLS[v.hill], p = plot({ x: [-4.5, 4.5], y: H.y, xl: 'weight θ', yl: 'loss', label: 'Gradient descent on a loss curve' }), x = path[path.length - 1];
      p.line(p.sample(H.f), 'fwd'); p.line(path.slice(-25).map((a) => [a, H.f(a)]), 'back thin'); path.slice(-25).forEach((a) => p.dot(a, H.f(a), 'back', 3)); if (Math.abs(x) < 5) p.line([-0.8, 0.8].map((q) => [x + q, H.f(x) + q * H.d(x)]), 'ok'); p.dot(x, H.f(x), 'back', 8);
      pic.replaceChildren(p.node);
      nums.replaceChildren(stats([['updates', path.length - 1], ['θ', Math.abs(x) > 99 ? 'very large' : fmt(x, 3)], ['gradient', Math.abs(x) > 99 ? 'very large' : fmt(H.d(x), 3), 'back'], ...(Math.abs(x) > 8 ? [] : [['next step', `${fmt(x)} − ${fmt(v.lr)} · ${par(H.d(x))}${v.beta && path.length > 1 ? ` + ${fmt(v.beta)} · ${par(speed)}` : ''} = ${fmt(x + v.beta * speed - v.lr * H.d(x))}`]])]));
      text.textContent = Math.abs(x) > 8 ? 'It exploded! Each step jumped over the valley and landed higher. The learning rate is too big.'
        : Math.abs(H.d(x)) < 0.02 && path.length > 1 ? (v.hill === 'hills' && 0.72 * x * x < 1 ? 'You are on top of the hill. The gradient is almost 0 here too, but this is a maximum, not a minimum. Move the start a little to the left or right.' : v.hill === 'hills' && x > 0 ? 'Stuck in a local minimum. The valley on the left is deeper, but the gradient here is 0. Try another start, or some momentum.' : 'Arrived: the gradient is almost 0, so the updates stop.')
          : 'Each step moves against the gradient: new θ = old θ − learning rate × gradient.';
    };
    const re = (k) => (n) => { v[k] = n; reset(); };
    frame(root, 'Try it: roll down the loss curve', select('Loss shape', Object.entries(HILLS).map(([k, o]) => [k, o.name]), v.hill, re('hill')), pic, legend(['fwd', 'loss'], ['back', 'path of the weight'], ['ok', 'slope at this point']),
      h('div', { class: 'steps' }, run, button('One step', () => { halt(); step(); }), button('Reset', reset)), nums, text,
      slider('Learning rate', { min: 0.01, max: 2.2, step: 0.01, value: v.lr }, re('lr')), slider('Start position', { min: -3.4, max: 3.4, step: 0.1, value: v.start }, re('start')), slider('Momentum β', { min: 0, max: 0.95, step: 0.05, value: 0 }, re('beta')));
    reset();
  });

  const METHODS = { batch: { name: 'Full batch', cls: '--fwd', size: 64 }, mini: { name: 'Mini-batch of 8', cls: '--ok', size: 8 }, sgd: { name: 'SGD, 1 sample', cls: '--back', size: 1 }, mom: { name: 'Mini-batch + momentum', cls: '--ink', size: 8, beta: 0.85 } };
  DL.widget('optimizers', (root) => {
    const rand = M.rng(3), xs = Array.from({ length: 64 }, () => 1.9 * M.normal(rand) + 0.6), ys = xs.map((x) => 1 + 0.8 * x + 0.9 * M.normal(rand));
    const loss = (a, b) => M.mean(xs.map((x, i) => (a + b * x - ys[i]) ** 2)) / 2, W = 460, H = 320, A = [-3.2, 3], B = [-1.6, 2.2];
    const X = (a) => ((a - A[0]) / (A[1] - A[0])) * W, Y = (b) => H - ((b - B[0]) / (B[1] - B[0])) * H;
    const canvas = h('canvas', { width: W, height: H, role: 'img', 'aria-label': 'Paths of four optimisers on a loss landscape' }), ctx = canvas.getContext('2d'), nums = h('div');
    const on = { batch: true, mini: true, sgd: true, mom: false };
    let runs, stop = null, ticks, lr = 0.08;
    const levels = Array.from({ length: Math.ceil(W / 4) }, (_, i) => Array.from({ length: Math.ceil(H / 4) }, (_, j) => Math.floor(3 * Math.log(loss(A[0] + ((i * 4) / W) * (A[1] - A[0]), B[1] - ((j * 4) / H) * (B[1] - B[0]))))));
    const reset = () => { if (stop) stop(); stop = null; run.textContent = 'Run'; ticks = 0; const r = M.rng(11); runs = Object.fromEntries(Object.keys(METHODS).map((k) => [k, { p: [[-2.8, -1.2]], v: [0, 0], r }])); draw(); };
    const step = () => {
      Object.entries(METHODS).forEach(([k, m]) => {
        const r = runs[k], [a, b] = r.p[r.p.length - 1], idx = m.size === 64 ? xs.map((_, i) => i) : Array.from({ length: m.size }, () => Math.floor(r.r() * 64));
        const e = idx.map((i) => a + b * xs[i] - ys[i]), g = [M.mean(e), M.mean(e.map((q, n) => q * xs[idx[n]]))];
        r.v = r.v.map((q, n) => (m.beta || 0) * q - lr * g[n]); r.p.push([a + r.v[0], b + r.v[1]]);
      });
      ticks++; draw(); return ticks < 120;
    };
    const draw = () => {
      const light = css('--fwd-bg'), dark = css('--card');
      levels.forEach((col, i) => col.forEach((q, j) => { ctx.fillStyle = q % 2 ? light : dark; ctx.fillRect(i * 4, j * 4, 4, 4); }));
      Object.entries(METHODS).filter(([k]) => on[k]).forEach(([k, m]) => { ctx.strokeStyle = ctx.fillStyle = css(m.cls); ctx.lineWidth = 2; ctx.beginPath(); runs[k].p.forEach(([a, b]) => ctx.lineTo(X(a), Y(b))); ctx.stroke(); const [a, b] = runs[k].p[runs[k].p.length - 1]; ctx.beginPath(); ctx.arc(X(a), Y(b), 6, 0, 7); ctx.fill(); });
      nums.replaceChildren(stats([['updates each', ticks], ...Object.entries(METHODS).filter(([k]) => on[k]).map(([k, m]) => [m.name, `${ticks * m.size} samples read`])]));
    };
    const run = button('Run', () => { if (stop) { stop(); stop = null; run.textContent = 'Run'; return; } if (ticks >= 120) reset(); run.textContent = 'Pause'; stop = loop(canvas, () => { const go = step(); if (!go) { stop = null; run.textContent = 'Run'; } return go; }, 70); }, 'main');
    canvas.addEventListener('themechange', draw);
    frame(root, 'Try it: a race down the loss landscape', h('div', {}, Object.entries(METHODS).map(([k, m]) => { const c = check(m.name, on[k], (q) => { on[k] = q; draw(); }); c.style.color = `var(${m.cls})`; return c; })), canvas,
      h('div', { class: 'steps' }, run, button('Reset', reset)), slider('Learning rate', { min: 0.01, max: 0.3, step: 0.01, value: lr }, (q) => { lr = q; reset(); }), nums,
      h('p', { class: 'say' }, 'The rings are lines of equal loss, and the smallest ring is the minimum. Full batch walks smoothly but reads all 64 samples for every update. SGD zigzags but reads only one.'));
    reset();
  });

  DL.widget('fit', (root, opts) => {
    const rand = M.rng(21), truth = (x) => Math.sin(2.6 * x), make = (n, off) => Array.from({ length: n }, (_, i) => { const x = -0.95 + (1.9 * (i + off)) / (n - 1 + 2 * off); return [x, truth(x) + 0.22 * M.normal(rand)]; });
    const train = make(12, 0), test = make(11, 0.5), v = { deg: opts.lambda ? 10 : 1, lam: -6 };
    const pic = h('div'), nums = h('div'), text = say(), err = (w, set) => M.mean(set.map(([x, y]) => (M.polyval(w, x) - y) ** 2));
    const draw = () => {
      const lam = opts.lambda && v.lam > -6 ? 10 ** v.lam : 0, w = M.polyfit(train.map((p) => p[0]), train.map((p) => p[1]), v.deg, lam), a = err(w, train), b = err(w, test);
      const p = plot({ x: [-1, 1], y: [-1.8, 1.8], xl: 'x', yl: 'y', label: 'Polynomial fitted to points' });
      p.line(p.sample(truth), 'soft'); p.line(p.sample((x) => M.polyval(w, x), 300), 'fwd'); test.forEach(([x, y]) => p.dot(x, y, 'open', 4)); train.forEach(([x, y]) => p.dot(x, y, 'fwd', 5));
      pic.replaceChildren(p.node);
      nums.replaceChildren(stats([['training error', fmt(a, 3), 'fwd'], ['test error', b > 99 ? 'over 99' : fmt(b, 3), 'back'], ['size of weights ‖w‖²', M.sum(w.slice(1).map((c) => c * c)).toExponential(1)]]));
      text.textContent = a > 0.12 ? 'Underfitting (high bias): the curve is too simple. Both errors are high.' : b > 2.5 * a && b > 0.09 ? 'Overfitting (high variance): the curve chases every training point, but the test error is much larger.' : 'A good balance: training and test error are both low.';
    };
    frame(root, opts.lambda ? 'Try it: L2 regularisation calms a wild curve' : 'Try it: too simple, too complex, just right', pic, legend(['fwd', 'model and training points'], ['back', 'test points (rings)'], ['soft', 'true pattern']),
      slider('Model complexity', { min: 1, max: 11, step: 1, value: v.deg }, (n) => { v.deg = n; draw(); }),
      opts.lambda ? slider('Strength λ', { min: -6, max: 1.5, step: 0.25, value: v.lam, fmt: (q) => (q <= -6 ? '0' : Number((10 ** q).toPrecision(1)).toString()) }, (n) => { v.lam = n; draw(); }) : null, nums, text);
    draw();
  });

  DL.widget('earlystop', (root) => {
    const tr = (e) => 0.08 + 0.95 * Math.exp(-e / 22), va = (e) => 0.2 + 0.85 * Math.exp(-e / 18) + 0.000028 * e * e, best = Array.from({ length: 121 }, (_, e) => e).reduce((a, e) => (va(e) < va(a) ? e : a));
    let e = 15;
    const pic = h('div'), text = say();
    const draw = () => {
      const p = plot({ x: [0, 120], y: [0, 1.1], xl: 'epoch', yl: 'loss', label: 'Training and validation loss' }), upto = (f) => Array.from({ length: e + 1 }, (_, i) => [i, f(i)]);
      p.line(upto(tr), 'fwd'); p.line(upto(va), 'back'); if (e >= best) p.dot(best, va(best), 'ok', 7);
      pic.replaceChildren(p.node);
      text.textContent = e < best - 8 ? 'Both losses are falling. Keep training.' : e <= best + 8 ? `Validation loss is near its lowest point (epoch ${best}). This is the best moment to stop.` : `Overfitting: training loss still falls, but validation loss rises. Go back to the saved weights from epoch ${best} (green dot).`;
    };
    frame(root, 'Try it: when would you stop?', slider('Epochs trained', { min: 1, max: 120, step: 1, value: e }, (n) => { e = n; draw(); }), pic, legend(['fwd', 'training loss'], ['back', 'validation loss']), text);
    draw();
  });

  const INITS = { zero: ['All zeros', () => 0], tiny: ['Random, too small (σ = 0.01)', () => 0.01], big: ['Random, too large (σ = 1)', () => 1], xavier: ['Xavier', (n) => Math.sqrt(2 / (n + n))], he: ['He', (n) => Math.sqrt(2 / n)] };
  DL.widget('init', (root) => {
    const v = { init: 'tiny', act: 'tanh' }, N = 64, S = 40, LAYERS = 8, pic = h('div'), text = say();
    const draw = () => {
      const rand = M.rng(5), sd = INITS[v.init][1](N), f = M.act[v.act].f;
      let H = Array.from({ length: S }, () => Array.from({ length: N }, () => M.normal(rand)));
      const sds = [], sat = [];
      for (let l = 0; l < LAYERS; l++) { const W = Array.from({ length: N }, () => Array.from({ length: N }, () => sd * M.normal(rand))); H = H.map((x) => W.map((w) => f(M.dot(w, x)))); const all = H.flat(); sds.push(Math.sqrt(M.mean(all.map((q) => q * q)))); sat.push(M.mean(all.map((q) => (Math.abs(q) > 0.98 ? 1 : 0)))); }
      const size = (q) => (q < 1e-9 ? 0 : Math.max(2, Math.min(130, 130 * Math.min(1, q))));
      pic.replaceChildren(svg(480, 205, 'Signal size in each layer', sds.map((q, i) => [s('rect', { x: 18 + i * 58, y: 160 - size(q), width: 40, height: size(q), rx: 3, class: 'bar' + (q < 0.05 || q > 1.8 ? ' back' : '') }), s('text', { x: 38 + i * 58, y: 178, class: 'txt mid' }, q === 0 ? '0' : q < 0.01 || q > 99 ? q.toExponential(0).replace('-', '−') : fmt(q)), s('text', { x: 38 + i * 58, y: 198, class: 'txt soft mid' }, 'L' + (i + 1))]).flat()));
      const last = sds[LAYERS - 1];
      text.textContent = v.init === 'zero' ? 'Every neuron gives 0, and all neurons in a layer stay identical. The network cannot learn.' : last < 0.05 ? 'The signal vanishes: deep layers receive almost nothing, so gradients vanish too.' : last > 1.8 ? 'The signal explodes from layer to layer.' : v.act === 'tanh' && sat[LAYERS - 1] > 0.3 ? `Saturated: ${fmt(100 * sat[LAYERS - 1], 0)}% of the outputs are stuck near −1 or +1, where tanh has slope 0. Gradients vanish.` : last < 0.3 * sds[0] ? 'The signal gets smaller from layer to layer. With more layers it would vanish. Compare the other starting weights.' : 'Healthy: the signal keeps a useful size through all 8 layers.';
    };
    frame(root, 'Try it: send a signal through 8 layers', select('Starting weights', Object.entries(INITS).map(([k, i]) => [k, i[0]]), v.init, (q) => { v.init = q; draw(); }), select('Activation', [['tanh', 'tanh'], ['relu', 'ReLU']], v.act, (q) => { v.act = q; draw(); }), pic, h('p', { class: 'meta' }, 'Bars show the typical output size (root mean square) of each layer.'), text);
    draw();
  });

  DL.widget('dropout', (root) => {
    const sizes = [4, 6, 6, 2], X = (l) => 50 + l * 125, Y = (l, i) => 125 + (i - (sizes[l] - 1) / 2) * 38;
    let p = 0.5, evalMode = false, off = [];
    const pic = h('div'), text = say();
    const sample = () => { off = sizes.map((n, l) => Array.from({ length: n }, () => !evalMode && (l === 1 || l === 2) && Math.random() < p)); draw(); };
    const draw = () => {
      const edges = [], nodes = [];
      sizes.forEach((n, l) => { for (let i = 0; i < n; i++) { nodes.push(s('circle', { cx: X(l), cy: Y(l, i), r: 13, class: 'node ' + (off[l][i] ? 'off' : 'fwd') })); if (off[l][i]) nodes.push(s('text', { x: X(l), y: Y(l, i) + 5, class: 'txt back mid' }, '×')); if (l < 3) for (let j = 0; j < sizes[l + 1]; j++) edges.push(s('line', { x1: X(l), y1: Y(l, i), x2: X(l + 1), y2: Y(l + 1, j), class: 'edge ' + (off[l][i] || off[l + 1][j] ? 'off' : ''), style: 'stroke-width:1.3' })); } });
      pic.replaceChildren(svg(480, 262, 'Network with dropped neurons', edges, nodes, ['input', 'hidden 1', 'hidden 2', 'output'].map((t, l) => s('text', { x: X(l), y: 256, class: 'txt soft mid' }, t))));
      const gone = M.sum(off.flat().map(Number));
      text.textContent = evalMode ? 'Evaluation: dropout is switched off. All neurons work, and nothing is random.' : `Training step: ${gone} of 12 hidden neurons are off. The others are multiplied by 1/(1 − p) = ${fmt(1 / (1 - p))} to keep the total signal the same on average.`;
    };
    frame(root, 'Try it: drop neurons at random', pic, h('div', { class: 'steps' }, button('New training step', sample, 'main'), check('Evaluation mode', false, (q) => { evalMode = q; sample(); })), slider('Dropout rate p', { min: 0, max: 0.8, step: 0.1, value: p }, (n) => { p = n; sample(); }), text);
    sample();
  });
})(globalThis.DL);
