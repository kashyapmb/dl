/* Animations for classic machine learning: k-NN, bias and variance, PCA, linear and logistic regression */
(function (DL) {
  const { h, s, svg, fmt, slider, check, button, plot, frame, stats, say, legend, tween, drag, loop } = DL.ui, M = DL.math;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const stopTween = (node) => { node.tweenId = (node.tweenId || 0) + 1; };

  /* Class 0 is a blue circle, class 1 an orange square, so colour is never the only sign */
  const mark = (p, [x, y], label, r) => p.layer.append(label
    ? s('rect', { x: p.X(x) - r, y: p.Y(y) - r, width: 2 * r, height: 2 * r, class: 'pt back' })
    : s('circle', { cx: p.X(x), cy: p.Y(y), r, class: 'pt' }));

  const BLUE = [[1.2, 1.4], [2, 2.6], [2.7, 1.3], [1.5, 4.4], [3.3, 2.9], [2.9, 4.5], [4.1, 1.8], [4.3, 3.6], [0.8, 2.5], [3.6, 5.4]];
  const ORANGE = [[5.6, 4.6], [6.4, 3.3], [6.9, 5.1], [7.8, 4.1], [8.6, 5.4], [7.3, 6.1], [5.9, 6], [8.4, 2.9], [9.1, 4], [2.2, 3.5]];
  DL.widget('knn', (root) => {
    const points = [...BLUE, ...ORANGE], labels = points.map((_, i) => (i < BLUE.length ? 0 : 1)), size = { w: 480, h: 360, x: [0, 10], y: [0, 7.2] };
    let at = [2.4, 3.8], k = 3, areas = true;
    const cache = {}, pic = h('div'), nums = h('div'), text = say();
    const background = (p) => (cache[k] = cache[k] || s('g', {}, Array.from({ length: 40 * 29 }, (_, i) => {
      const x = (i % 40) * 0.25, y = Math.floor(i / 40) * 0.25, { label } = M.knn(points, labels, [x + 0.125, y + 0.125], k);
      return s('rect', { x: p.X(x), y: p.Y(y + 0.25), width: 11.2, height: 11.2, fill: label ? 'var(--back)' : 'var(--fwd)', opacity: 0.13 });
    })));
    const draw = () => {
      const p = plot({ ...size, xl: 'feature 1', yl: 'feature 2', label: 'Two classes and one new point' }), r = M.knn(points, labels, at, k);
      if (areas) p.layer.append(background(p));
      p.line(Array.from({ length: 73 }, (_, i) => [at[0] + r.radius * Math.cos((i * Math.PI) / 36), at[1] + r.radius * Math.sin((i * Math.PI) / 36)]), 'soft thin');
      r.near.forEach((i) => p.line([at, points[i]], (labels[i] ? 'back' : 'fwd') + ' thin'));
      points.forEach((q, i) => mark(p, q, labels[i], r.near.includes(i) ? 8 : 5.5));
      p.layer.append(s('circle', { cx: p.X(at[0]), cy: p.Y(at[1]), r: 11, class: 'node ' + (r.label ? 'back' : 'fwd'), style: 'stroke-width:4' }), s('text', { x: p.X(at[0]), y: p.Y(at[1]) + 5, class: 'txt mid' }, '?'));
      pic.replaceChildren(p.node);
      nums.replaceChildren(stats([['votes for blue', r.votes[0], 'fwd'], ['votes for orange', r.votes[1], 'back'], ['answer', r.label ? 'orange' : 'blue', r.label ? 'back' : 'fwd']]));
      text.textContent = k === 1 ? 'k = 1: the single closest point decides alone. One strange orange point on the left creates its own orange island. That is overfitting.'
        : k >= 15 ? `k = ${k}: almost all points vote, also those far away. The border hardly follows the data any more. That is underfitting.`
          : `The ${k} closest points vote. An odd k is practical with two classes, because then there is never a draw.`;
    };
    drag(pic, { label: 'New point. Drag it or use the arrow keys.', step: 0.2, get: () => at, inv: plot(size).inv, set: ([x, y]) => { at = [clamp(x, 0.2, 9.8), clamp(y, 0.2, 7)]; draw(); } });
    frame(root, 'Try it: drag the new point', pic, legend(['fwd', 'class blue (circles)'], ['back', 'class orange (squares)']), slider('Neighbours k', { min: 1, max: 19, step: 2, value: k }, (n) => { k = n; draw(); }),
      check('Colour the areas', areas, (q) => { areas = q; draw(); }), nums, text);
    draw();
  });

  DL.widget('biasvar', (root) => {
    const truth = (x) => Math.sin(2.6 * x), xs = Array.from({ length: 12 }, (_, i) => -0.95 + (1.9 * i) / 11), grid = Array.from({ length: 61 }, (_, i) => -0.95 + (1.9 * i) / 60), RUNS = 10, NOISE = 0.3;
    let deg = 1, seed = 5;
    const pic = h('div'), bars = h('div'), text = say();
    const draw = () => {
      const rand = M.rng(seed), fits = Array.from({ length: RUNS }, () => M.polyfit(xs, xs.map((x) => truth(x) + NOISE * M.normal(rand)), deg));
      const values = grid.map((x) => fits.map((w) => M.polyval(w, x))), mean = values.map(M.mean);
      const bias = M.mean(mean.map((v, i) => (v - truth(grid[i])) ** 2)), variance = M.mean(values.map((v) => M.std(v) ** 2));
      const p = plot({ x: [-1, 1], y: [-1.9, 1.9], xl: 'x', yl: 'y', label: 'Ten models from ten data sets, their average and the truth' });
      fits.forEach((w) => p.line(p.sample((x) => M.polyval(w, x)), 'fwd thin')); p.line(p.sample(truth), 'soft'); p.line(grid.map((x, i) => [x, mean[i]]), 'back');
      pic.replaceChildren(p.node);
      const row = (y, name, v, cls) => [s('text', { x: 10, y: y + 17, class: 'txt' }, name), s('rect', { x: 110, y, width: 300, height: 24, rx: 4, class: 'bar soft', opacity: 0.4 }), s('rect', { x: 110, y, width: Math.min(300, 1500 * v), height: 24, rx: 4, class: 'bar ' + cls }), s('text', { x: 418, y: y + 17, class: 'txt' }, fmt(v, 3))];
      bars.replaceChildren(svg(480, 70, 'Size of bias squared and variance', row(4, 'bias²', bias, 'back'), row(38, 'variance', variance, '')));
      text.textContent = deg <= 2 ? 'High bias: the model is too simple for this pattern. Even the average of all ten models (orange) misses the truth. But the ten models look alike, so the variance is low.'
        : deg <= 5 ? 'A good balance: the average is close to the truth, and the ten models do not differ much.'
          : 'High variance: every data set gives a very different curve. The average is fine, but you only get one of the blue curves, and it is probably a bad one.';
    };
    frame(root, 'Try it: train the same model on ten different data sets', pic, legend(['fwd', 'ten trained models'], ['back', 'their average'], ['soft', 'truth']), slider('Complexity of the model', { min: 1, max: 9, step: 1, value: deg }, (n) => { deg = n; draw(); }), bars,
      h('div', { class: 'steps' }, button('Ten new data sets', () => { seed++; draw(); }, 'main')), text);
    draw();
  });

  DL.widget('pca', (root) => {
    const rand = M.rng(9), raw = Array.from({ length: 30 }, () => { const a = 1.7 * M.normal(rand), b = 0.5 * M.normal(rand), t = 0.6; return [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)]; });
    const c = [0, 1].map((i) => M.mean(raw.map((p) => p[i]))), points = raw.map((p) => [p[0] - c[0], p[1] - c[1]]), total = M.mean(points.map((p) => p[0] ** 2 + p[1] ** 2)), best = ((M.principalAngle(points) * 180) / Math.PI + 180) % 180;
    let deg = 120;
    const pic = h('div'), strip = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const d = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)], on = points.map((p) => M.dot(p, d)), kept = M.mean(on.map((v) => v * v)) / total;
      const p = plot({ w: 480, h: 344, x: [-4.5, 4.5], y: [-3, 3], xl: 'feature 1 (centred)', yl: 'feature 2', label: 'Points and one direction' });
      p.line([[-6 * d[0], -6 * d[1]], [6 * d[0], 6 * d[1]]], 'back');
      points.forEach((q, i) => p.line([q, [on[i] * d[0], on[i] * d[1]]], 'soft thin')); points.forEach((q) => p.dot(...q, 'fwd', 5)); on.forEach((v) => p.dot(v * d[0], v * d[1], 'back', 3.5));
      pic.replaceChildren(p.node);
      strip.replaceChildren(svg(480, 40, 'The points on the line', s('line', { x1: 14, x2: 466, y1: 20, y2: 20, class: 'edge' }), on.map((v) => s('circle', { cx: 240 + v * 48, cy: 20, r: 5, class: 'pt back', opacity: 0.75 }))));
      nums.replaceChildren(stats([['information kept (variance on the line)', fmt(100 * kept, 0) + '%', 'back'], ['lost', fmt(100 * (1 - kept), 0) + '%']]));
      const off = Math.min(Math.abs(deg - best), 180 - Math.abs(deg - best));
      text.textContent = off < 2 ? 'This is the first principal component: the points on the line are spread as widely as possible, and the dashed distances are as short as possible.'
        : kept < 0.3 ? 'A bad direction: on the line, the points are squeezed together, so you cannot tell them apart any more.' : 'Turn the line until the orange points below are spread as widely as possible.';
    };
    const turn = slider('Direction of the line', { min: 0, max: 179, step: 1, value: deg, fmt: (v) => fmt(v, 0) + '°' }, (n) => { stopTween(pic); deg = n; draw(); });
    const goBest = () => { const from = deg, way = ((best - from + 270) % 180) - 90; tween(pic, (k) => { deg = (from + way * k + 180) % 180; turn.set(Math.round(deg) % 180); draw(); }, 1100); };
    frame(root, 'Try it: from two numbers to one', pic, h('p', { class: 'meta' }, 'Below: only the position on the line is left, one number for each point.'), strip, turn, h('div', { class: 'steps' }, button('Turn to the best direction', goBest, 'main')), nums, text);
    draw();
  });

  DL.widget('linreg', (root) => {
    const data = [[1, 1.3], [2, 2.4], [3, 2.6], [4, 4.1], [5, 4.3]], m = data.length, best = M.polyfit(data.map((p) => p[0]), data.map((p) => p[1]), 1);
    let th = [4, -0.4];
    const pic = h('div'), nums = h('div'), text = say();
    const errors = () => data.map(([x, y]) => th[0] + th[1] * x - y), grad = () => { const e = errors(); return [M.mean(e), M.mean(e.map((v, i) => v * data[i][0]))]; };
    const draw = () => {
      const p = plot({ w: 400, h: 379, x: [0, 6], y: [0, 5.5], xl: 'x', yl: 'y', label: 'A line through five points with squared errors' }), unit = p.X(1) - p.X(0), e = errors(), g = grad();
      data.forEach(([x, y], i) => { const side = Math.abs(e[i]) * unit; p.layer.append(s('rect', { x: p.X(x) + side > p.X(6) ? p.X(x) - side : p.X(x), y: Math.min(p.Y(y), p.Y(y + e[i])), width: side, height: side, fill: 'var(--back)', 'fill-opacity': 0.16, stroke: 'var(--back)' })); });
      p.line([[0, th[0]], [6, th[0] + 6 * th[1]]], 'fwd'); data.forEach(([x, y]) => p.dot(x, y, 'fwd', 6));
      pic.replaceChildren(p.node);
      nums.replaceChildren(stats([['loss', fmt(M.sum(e.map((v) => v * v)) / (2 * m), 3), 'back'], ['gradient for θ₀', fmt(g[0])], ['gradient for θ₁', fmt(g[1])]]));
      text.textContent = Math.hypot(...g) < 0.02 ? 'The best line. Both gradients are 0: every small change would make the squares larger again.'
        : 'Each orange square is one squared error. The loss is the average area of the squares, divided by 2. Move the line and make the squares small.';
    };
    const sl = [slider('Start value θ₀', { min: -1, max: 5, step: 0.05, value: th[0] }, (v) => { stopTween(pic); th = [v, th[1]]; draw(); }), slider('Slope θ₁', { min: -1, max: 2, step: 0.01, value: th[1] }, (v) => { stopTween(pic); th = [th[0], v]; draw(); })];
    const glide = (to, ms) => { const from = th; tween(pic, (k) => { th = from.map((v, i) => v + (to[i] - v) * k); sl.forEach((row, i) => row.set(th[i])); draw(); }, ms); };
    frame(root, 'Try it: make the squares small', pic, sl, h('div', { class: 'steps' }, button('One step of gradient descent', () => { const g = grad(); glide(th.map((v, i) => v - 0.12 * g[i]), 400); }), button('Show the best line', () => glide(best, 1200), 'main')), nums, text);
    draw();
  });

  DL.widget('logreg', (root) => {
    const data = [[0.5, 0], [1.2, 0], [1.9, 0], [2.6, 0], [3.7, 0], [2.9, 1], [4, 1], [4.7, 1], [5.4, 1], [6.3, 1]];
    let w = 0.4, b = 0.2, stop = null;
    const pic = h('div'), nums = h('div'), text = say(), prob = (x) => M.sigmoid(w * x + b);
    const halt = () => { if (stop) stop(); stop = null; run.textContent = 'Train'; };
    const grad = () => { const e = data.map(([x, y]) => prob(x) - y); return [M.mean(e.map((v, i) => v * data[i][0])), M.mean(e)]; };
    const draw = () => {
      const p = plot({ x: [0, 7], y: [-0.08, 1.08], xl: 'hours of learning', yl: 'probability to pass', label: 'Sigmoid curve through yes and no answers' }), loss = M.mean(data.map(([x, y]) => -Math.log(Math.max(1e-9, y ? prob(x) : 1 - prob(x))))), cut = -b / w, wrong = data.filter(([x, y]) => (prob(x) >= 0.5) !== !!y).length;
      if (Math.abs(w) > 0.05) p.line([[cut, -1], [cut, 2]], 'soft');
      data.forEach(([x, y]) => p.line([[x, y], [x, prob(x)]], 'back thin')); p.line(p.sample(prob), 'fwd'); data.forEach(([x, y]) => mark(p, [x, y], 1 - y, 5.5));
      pic.replaceChildren(p.node);
      nums.replaceChildren(stats([['loss', fmt(loss, 3), 'back'], ['correct', `${data.length - wrong} of ${data.length}`, 'ok'], ['border (z = 0)', cut > 0 && cut < 7 ? fmt(cut, 1) + ' hours' : 'outside the picture']]));
      text.textContent = Math.hypot(...grad()) < 0.004 ? `Trained. The loss is as small as possible. ${wrong} points are on the wrong side of the border: the classes overlap, so no border can be perfect.`
        : 'The orange lines show how far the answer is from the truth. The weight makes the curve steeper, the bias moves it to the side.';
    };
    const sw = slider('Weight', { min: -1, max: 4, step: 0.05, value: w }, (v) => { halt(); w = v; draw(); }), sb = slider('Bias', { min: -10, max: 4, step: 0.05, value: b }, (v) => { halt(); b = v; draw(); });
    const train = () => { for (let i = 0; i < 12; i++) { const g = grad(); w -= 0.25 * g[0]; b -= 0.25 * g[1]; } sw.set(w); sb.set(b); draw(); if (Math.hypot(...grad()) < 0.003) { halt(); return false; } return true; };
    const run = button('Train', () => { if (stop) { halt(); return; } run.textContent = 'Pause'; stop = loop(pic, train, 40); }, 'main');
    frame(root, 'Try it: a curve between "no" and "yes"', pic, legend(['fwd', 'passed (circles) and the model'], ['back', 'failed (squares) and the errors'], ['soft', 'border at 50%']), sw, sb, h('div', { class: 'steps' }, run, button('Reset', () => { halt(); w = 0.4; b = 0.2; sw.set(w); sb.set(b); draw(); })), nums, text);
    draw();
  });
})(globalThis.DL);
