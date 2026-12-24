/* Animations for the chain rule, critical points, the shapes of a network, and batch normalisation */
(function (DL) {
  const { h, s, svg, fmt, slider, select, frame, stats, say, stepper, tween } = DL.ui, M = DL.math;
  const times = (v) => '× ' + fmt(v, Number.isInteger(+v.toFixed(6)) ? 0 : 1);

  DL.widget('chain', (root) => {
    const NUDGE = 0.1, ZERO = 285, UNIT = 72;
    let x = 0.5;
    const pic = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const u = 3 * x + 1, y = u * u, outer = 2 * u, moves = [NUDGE, 3 * NUDGE, outer * 3 * NUDGE];
      const node = (cx, name, v) => [s('circle', { cx, cy: 52, r: 32, class: 'node fwd' }), s('text', { x: cx, y: 57, class: 'txt mid' }, fmt(v)), s('text', { x: cx, y: 13, class: 'txt soft mid' }, name)];
      const link = (x1, x2, name, v) => [s('line', { x1, x2, y1: 52, y2: 52, class: 'edge fwd flow' }), s('text', { x: (x1 + x2) / 2, y: 38, class: 'txt soft mid' }, name), s('text', { x: (x1 + x2) / 2, y: 77, class: 'txt back mid' }, times(v))];
      const bar = (i, name) => { const v = moves[i], w = Math.abs(v) * UNIT, cy = 128 + i * 34; return [s('text', { x: 8, y: cy + 5, class: 'txt' }, name), s('rect', { x: v < 0 ? ZERO - w : ZERO, y: cy - 10, width: Math.max(1, w), height: 20, rx: 3, class: 'bar ' + (i ? 'back' : '') }), s('text', { x: v < 0 ? ZERO - w - 6 : ZERO + w + 6, y: cy + 5, class: 'txt', 'text-anchor': v < 0 ? 'end' : 'start' }, fmt(v))]; };
      pic.replaceChildren(svg(480, 215, 'A small move goes from x through u to y', node(40, 'x', x), link(74, 206, 'u = 3x + 1', 3), node(240, 'u', u), link(274, 406, 'y = u²', outer), node(440, 'y', y),
        s('line', { x1: ZERO, x2: ZERO, y1: 110, y2: 210, class: 'edge', style: 'stroke-width:1' }), bar(0, 'x moves'), bar(1, 'u moves'), bar(2, 'y moves')));
      nums.replaceChildren(stats([['inner slope', '3', 'back'], ['outer slope 2u', fmt(outer), 'back'], ['together', `${fmt(outer)} × 3 = ${fmt(outer * 3)}`, 'back']]));
      text.textContent = Math.abs(outer) < 0.05 ? 'The outer slope is 0 here. Whatever comes from the inside is multiplied by 0, so nothing reaches y. In a network this is a neuron through which no gradient flows.'
        : `x moves by 0.1. The first function makes this 3 times as large. The second one multiplies it by ${fmt(outer)}. So you multiply the slopes: that is the chain rule.`;
    };
    frame(root, 'Try it: how a small change travels', pic, slider('Position x', { min: -1.3, max: 0.6, step: 0.05, value: x }, (n) => { x = n; draw(); }), nums, text, h('p', { class: 'meta' }, 'The bars show the movement for very small steps, scaled up. For larger steps, y also bends.'));
    draw();
  });

  const SHAPES = {
    min: { name: 'x₁² + x₂²', a: 1, b: 1, type: 'Minimum', why: 'Up in every direction. Both eigenvalues are positive.' },
    max: { name: '−x₁² − x₂²', a: -1, b: -1, type: 'Maximum', why: 'Down in every direction. Both eigenvalues are negative.' },
    saddle: { name: 'x₁² − x₂²', a: 1, b: -1, type: 'Saddle point', why: 'Up along x₁, down along x₂. One eigenvalue is positive, one is negative. The slope is 0 here, but it is not a minimum.' },
    valley: { name: 'x₁² (flat along x₂)', a: 1, b: 0, type: 'Flat valley', why: 'Up along x₁, but completely flat along x₂. One eigenvalue is 0, so the Hessian alone gives no clear answer.' },
  };
  DL.widget('surface', (root) => {
    const N = 14, cells = Array.from({ length: N * N }, (_, i) => [i % N, Math.floor(i / N)]), at = (i) => -1 + (2 * i) / N;
    let key = 'saddle', deg = 35;
    const pic = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const { a, b, type, why } = SHAPES[key], t = (deg * Math.PI) / 180, lift = a + b < 0 ? 55 : a + b === 0 ? 135 : 190;
      const f = (x, y) => a * x * x + b * y * y, see = (x, y) => [240 + 145 * (x * Math.cos(t) - y * Math.sin(t)), lift + 60 * (x * Math.sin(t) + y * Math.cos(t)) - 62 * f(x, y)], depth = (x, y) => x * Math.sin(t) + y * Math.cos(t);
      const [low, high] = [Math.min(0, a) + Math.min(0, b), Math.max(0, a) + Math.max(0, b)], cut = (g) => Array.from({ length: 41 }, (_, i) => see(...g(-1 + i / 20)).map((v) => v.toFixed(1)).join(' ')).join(' L ');
      const faces = cells.map(([i, j]) => [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([p, q]) => [at(p), at(q)])).sort((p, q) => depth(...p[0]) + depth(...p[2]) - depth(...q[0]) - depth(...q[2]));
      const end = (g, name, cls) => { const [px, py] = see(...g(1.14)); return s('text', { x: px, y: py + 5, class: `txt mid halo ${cls}` }, name); };
      pic.replaceChildren(svg(480, 285, `Surface with a ${type.toLowerCase()}`, faces.map((c) => { const v = (f(...c[0]) + f(...c[2])) / 2; return s('polygon', { points: c.map((q) => see(...q).map((n) => n.toFixed(1)).join(',')).join(' '), style: `fill:color-mix(in srgb, var(--fwd) ${Math.round(12 + (55 * (v - low)) / (high - low))}%, var(--card));stroke:var(--card);stroke-width:1` }); }),
        s('path', { d: 'M' + cut((v) => [v, 0]), class: 'ln back' }), s('path', { d: 'M' + cut((v) => [0, v]), class: 'ln ok' }), s('circle', { cx: 240, cy: lift, r: 7, class: 'pt back' }), end((v) => [v, 0], 'x₁', 'back'), end((v) => [0, v], 'x₂', 'ok')));
      nums.replaceChildren(stats([['along x₁ (eigenvalue 1)', `${fmt(2 * a, 0)}: ${a > 0 ? 'up' : a < 0 ? 'down' : 'flat'}`, 'back'], ['along x₂ (eigenvalue 2)', `${fmt(2 * b, 0)}: ${b > 0 ? 'up' : b < 0 ? 'down' : 'flat'}`, 'ok'], ['type', type]]));
      text.textContent = why;
    };
    frame(root, 'Try it: the point in the middle has slope 0. What is it?', select('Function', Object.entries(SHAPES).map(([k, o]) => [k, o.name]), key, (k) => { key = k; draw(); }), pic, slider('Turn the picture', { min: 0, max: 180, step: 1, value: deg, fmt: (v) => fmt(v, 0) + '°' }, (n) => { deg = n; draw(); }), nums, text);
    draw();
  });

  DL.widget('shapes', (root) => {
    const v = { x: 4, h1: 5, h2: 3, y: 2, m: 32 }, pic = h('div'), table = h('div', { class: 'table' }), text = say();
    const draw = () => {
      const sizes = [v.x, v.h1, v.h2, v.y].filter((n) => n > 0), last = sizes.length - 1, X = (l) => 50 + (l * 380) / last, Y = (l, i) => 112 + (i - (sizes[l] - 1) / 2) * 25, names = sizes.map((_, l) => (l === 0 ? 'input' : l === last ? 'output' : 'hidden ' + l));
      const each = (n, f) => Array.from({ length: n }, (_, i) => f(i));
      pic.replaceChildren(svg(480, 235, `Network with the layers ${sizes.join(', ')}`, sizes.slice(1).flatMap((n, l) => each(sizes[l], (i) => each(n, (j) => s('line', { x1: X(l), y1: Y(l, i), x2: X(l + 1), y2: Y(l + 1, j), class: 'edge', style: 'stroke-width:1.2' })))).flat(), sizes.flatMap((n, l) => each(n, (i) => s('circle', { cx: X(l), cy: Y(l, i), r: 9, class: 'node ' + (l ? 'fwd' : '') }))),
        names.map((t, l) => s('text', { x: X(l), y: 230, class: 'txt soft mid' }, t))));
      const rows = sizes.slice(1).map((n, l) => ({ name: names[l + 1], from: sizes[l], n, count: sizes[l] * n + n })), total = M.sum(rows.map((r) => r.count));
      table.replaceChildren(h('table', {}, h('tr', {}, ['Layer', 'W (in × out)', 'b', 'Parameters', `Output of the batch`].map((t) => h('th', {}, t))), rows.map((r) => h('tr', {}, h('td', {}, r.name), h('td', {}, `${r.from} × ${r.n}`), h('td', {}, String(r.n)), h('td', {}, `${r.from}·${r.n} + ${r.n} = ${r.count}`), h('td', {}, `${v.m} × ${r.n}`)))));
      text.textContent = `Together ${rows.map((r) => r.count).join(' + ')}${rows.length > 1 ? ' = ' + total : ''} parameters. The batch size changes only the last column: it never changes the number of parameters.`;
    };
    const sl = (k, label, min, max) => slider(label, { min, max, step: 1, value: v[k] }, (n) => { v[k] = n; draw(); });
    frame(root, 'Try it: build a network and count', pic, sl('x', 'Inputs', 1, 8), sl('h1', 'Neurons in hidden 1', 1, 8), sl('h2', 'Neurons in hidden 2 (0 = none)', 0, 8), sl('y', 'Outputs', 1, 8), sl('m', 'Batch size', 1, 128), table, text);
    draw();
  });

  DL.widget('batchnorm', (root) => {
    /* The same numbers as the worked example in lecture 07-1 */
    const Z = [2, 4, 6, 8], mu = M.mean(Z), sd = M.std(Z), v = { g: 2, b: 1 };
    const STAGES = [
      { f: (z) => z, t: () => `Four samples give the values 2, 4, 6 and 8. Their mean is ${fmt(mu, 0)}, and their standard deviation is ${fmt(sd)}.` },
      { f: (z) => z - mu, t: () => `Subtract the mean ${fmt(mu, 0)} from every value. The whole group moves, and its middle is now 0.` },
      { f: (z) => (z - mu) / sd, t: () => `Divide by the standard deviation ${fmt(sd)}. The group is squeezed, and its spread is now exactly 1.` },
      { f: (z) => (v.g * (z - mu)) / sd + v.b, t: () => `Multiply by γ and add β. The network learns both, so it can choose the best spread and the best middle. Try γ = ${fmt(sd, 1)} and β = ${fmt(mu, 0)}: you get the original values back.` },
    ];
    let now = Z, stage = 0;
    const pic = h('div'), text = say(), controls = h('div'), X = (z) => 142 + z * 32;
    const draw = (vals) => {
      const m = M.mean(vals), d = M.std(vals);
      pic.replaceChildren(svg(480, 150, `Values ${vals.map((q) => fmt(q)).join(', ')}`, s('rect', { x: X(m - d), y: 48, width: 64 * d, height: 44, rx: 6, fill: 'var(--fwd)', opacity: 0.13 }), s('line', { x1: 8, x2: 472, y1: 70, y2: 70, class: 'edge' }), Array.from({ length: 15 }, (_, i) => i - 4).map((t) => [s('line', { x1: X(t), x2: X(t), y1: 66, y2: 74, class: 'edge', style: 'stroke-width:1' }), t % 2 ? null : s('text', { x: X(t), y: 118, class: 'txt sm soft mid' }, String(t).replace('-', '−'))]).flat().filter(Boolean),
        s('line', { x1: X(m), x2: X(m), y1: 42, y2: 98, stroke: 'var(--back)', 'stroke-width': 3 }), s('text', { x: X(m), y: 142, class: 'txt back mid' }, `mean ${fmt(m)}, spread ${fmt(d)}`), vals.map((q, i) => [s('circle', { cx: X(q), cy: 70, r: 8, class: 'pt' }), s('text', { x: X(q), y: i % 2 ? 20 : 38, class: 'txt fwd mid halo' }, fmt(q, Number.isInteger(+q.toFixed(4)) ? 0 : 2))]).flat()));
    };
    const show = (n) => { const from = now, to = Z.map(STAGES[n].f); stage = n; controls.style.display = n === 3 ? '' : 'none'; text.textContent = STAGES[n].t(); tween(pic, (k) => { now = from.map((q, i) => q + (to[i] - q) * k); draw(now); }, 900); };
    const learned = (k, label, min, max) => slider(label, { min, max, step: 0.1, value: v[k] }, (n) => { v[k] = n; pic.tweenId = (pic.tweenId || 0) + 1; now = Z.map(STAGES[3].f); draw(now); });
    controls.append(learned('g', 'Learned spread γ', 0.1, 2.5), learned('b', 'Learned middle β', -2, 5));
    const bar = stepper(4, show, { delay: 2600 });
    frame(root, 'Watch it: batch normalisation of one neuron', pic, text, bar, controls); draw(now); bar.go(0);
  });
})(globalThis.DL);
