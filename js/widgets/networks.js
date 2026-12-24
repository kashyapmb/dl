/* Live training playground and the step-by-step backpropagation animation */
(function (DL) {
  const { h, s, svg, fmt, slider, select, button, frame, stats, say, stepper, legend, loop, css } = DL.ui, M = DL.math;

  DL.widget('playground', (root, opts) => {
    const v = { data: 'ring', hidden: 6, act: 'tanh', lr: 0.5 }, SIZE = 300, CELL = 10;
    const canvas = h('canvas', { width: SIZE, height: SIZE, role: 'img', 'aria-label': 'Two groups of points and the areas the network assigns to them' }), ctx = canvas.getContext('2d'), nums = h('div'), text = say();
    let net, set, epoch, stop = null, seed = 4;
    const halt = () => { if (stop) stop(); stop = null; run.textContent = 'Train'; };
    const reset = () => { halt(); const r = M.rng(seed); set = M.dataset(v.data, 120, r); net = new M.Net([2, v.hidden, 1], v.act, r); epoch = 0; draw(); };
    const train = () => { for (let k = 0; k < 4; k++) { for (let i = 0; i < 120; i += 20) net.step(set.X.slice(i, i + 20), set.Y.slice(i, i + 20), v.lr); epoch++; } draw(); if (epoch >= 1200) { halt(); return false; } return true; };
    const run = button('Train', () => { if (stop) return halt(); if (epoch >= 1200) reset(); run.textContent = 'Pause'; stop = loop(canvas, train, 30); }, 'main');
    const draw = () => {
      const px = (q) => ((q + 1) / 2) * SIZE, A = css('--fwd'), B = css('--back');
      ctx.globalAlpha = 1; ctx.fillStyle = css('--card'); ctx.fillRect(0, 0, SIZE, SIZE);
      for (let i = 0; i < SIZE; i += CELL) for (let j = 0; j < SIZE; j += CELL) { const p = net.forward([((i + CELL / 2) / SIZE) * 2 - 1, 1 - ((j + CELL / 2) / SIZE) * 2]).y; ctx.fillStyle = p > 0.5 ? A : B; ctx.globalAlpha = 0.06 + 0.7 * Math.abs(p - 0.5); ctx.fillRect(i, j, CELL, CELL); }
      ctx.globalAlpha = 1; ctx.lineWidth = 1.5; ctx.strokeStyle = css('--card');
      set.X.forEach(([x, y], i) => { ctx.fillStyle = set.Y[i] ? A : B; ctx.beginPath(); if (set.Y[i]) ctx.arc(px(x), SIZE - px(y), 5, 0, 7); else ctx.rect(px(x) - 4, SIZE - px(y) - 4, 8, 8); ctx.fill(); ctx.stroke(); });
      const acc = M.mean(set.X.map((x, i) => ((net.forward(x).y > 0.5) === !!set.Y[i] ? 1 : 0)));
      nums.replaceChildren(stats([['epoch', epoch], ['loss', fmt(net.loss(set.X, set.Y), 3), 'back'], ['correct', fmt(100 * acc, 0) + '%', 'ok']]));
      text.textContent = epoch === 0 ? 'The network starts with random weights, so its answer is random. Press Train.' : acc > 0.97 ? 'Solved. The coloured areas now match the points.' : epoch > 300 && v.act === 'identity' && v.data !== 'blobs' ? 'Without an activation function, the network can only draw one straight line. More training will not help.' : 'Forward pass, loss, backward pass, update, again and again. Watch the border move.';
    };
    const re = (k, num) => (q) => { v[k] = num ? +q : q; reset(); };
    const extra = opts.mini ? [] : [slider('Hidden neurons', { min: 1, max: 10, step: 1, value: v.hidden }, re('hidden')), select('Activation', [['tanh', 'tanh'], ['relu', 'ReLU'], ['sigmoid', 'Sigmoid'], ['identity', 'None (linear)']], v.act, re('act')), slider('Learning rate', { min: 0.05, max: 2, step: 0.05, value: v.lr }, re('lr'))];
    canvas.addEventListener('themechange', draw);
    frame(root, opts.mini ? 'A real neural network, learning in your browser' : 'Try it: train a real network', select('Points', [['ring', 'Ring'], ['corners', 'Corners (XOR)'], ['blobs', 'Two groups']], v.data, re('data')), canvas, h('div', { class: 'steps' }, run, button('New start', () => { seed++; reset(); })), nums, text, extra);
    reset();
  });

  /* The same numbers as the worked example in lecture 05 */
  const POS = { x1: [50, 60], x2: [50, 200], h1: [215, 60], h2: [215, 200], y: [390, 130] };
  const EDGES = [['x1', 'h1', '0.5'], ['x1', 'h2', '−0.2'], ['x2', 'h1', '0.25'], ['x2', 'h2', '0.4'], ['h1', 'y', '0.6'], ['h2', 'y', '0.5']];
  const NEW = ['0.551', '−0.158', '0.352', '0.485', '0.685', '0.560'];
  const GRADS = ['−0.51', '−0.425', '−1.02', '−0.85', '−0.85', '−0.595'];
  const PHASES = [['Forward', 'fwd', 1, 3], ['Loss', 'back', 4, 4], ['Backward', 'back', 5, 8], ['Update', 'ok', 9, 9], ['Forward again', 'fwd', 10, 10]];
  const STEPS = [
    { on: ['x1', 'x2'], show: 0, t: 'Start. The inputs are x₁ = 1 and x₂ = 2, and the correct answer is y = 2. Every line has a weight. Hidden neurons use ReLU. Biases: h₁ has 0, h₂ has 0.1, the output has 0.2.' },
    { on: ['h1'], edges: [0, 2], show: 1, t: 'Forward: h₁ = ReLU(0.5·1 + 0.25·2 + 0) = ReLU(1.0) = 1.0' },
    { on: ['h2'], edges: [1, 3], show: 2, t: 'Forward: h₂ = ReLU(−0.2·1 + 0.4·2 + 0.1) = ReLU(0.7) = 0.7' },
    { on: ['y'], edges: [4, 5], show: 3, t: 'Forward: ŷ = 0.6·1.0 + 0.5·0.7 + 0.2 = 1.15' },
    { on: ['y'], show: 4, t: 'Loss: L = ½(ŷ − y)² = ½(1.15 − 2)² = 0.361. The answer is too low.' },
    { back: true, on: ['y'], show: 5, t: 'Backward: the error at the output is δ = ŷ − y = 1.15 − 2 = −0.85' },
    { back: true, on: ['h1', 'h2', 'y'], edges: [4, 5], show: 5, t: 'Gradient of an output weight = the value that came in × δ. For 0.6: 1.0 · (−0.85) = −0.85. For 0.5: 0.7 · (−0.85) = −0.595.' },
    { back: true, on: ['h1', 'h2'], edges: [4, 5], show: 6, t: 'Send the error back through the old weights: δ₁ = 0.6·(−0.85)·1 = −0.51 and δ₂ = 0.5·(−0.85)·1 = −0.425. The "·1" is the slope of ReLU.' },
    { back: true, on: ['x1', 'x2', 'h1', 'h2'], edges: [0, 1, 2, 3], show: 6, t: 'Gradient of a first-layer weight = input × δ. For x₁: −0.51 and −0.425. For x₂ (it is 2): −1.02 and −0.85.' },
    { on: [], edges: [0, 1, 2, 3, 4, 5], show: 7, t: 'Update with learning rate 0.1: new weight = old weight − 0.1 × gradient. All gradients are negative, so all weights go up. The biases are updated in the same way (their gradient is δ).' },
    { on: ['x1', 'x2', 'h1', 'h2', 'y'], edges: [0, 1, 2, 3, 4, 5], show: 8, t: 'Forward again with the new weights and biases: ŷ = 1.714. The loss fell from 0.361 to 0.041. The network learned something!' },
  ];
  DL.widget('backprop', (root) => {
    const pic = h('div'), text = say(), phases = h('ol', { class: 'phases' });
    const show = (n) => {
      phases.replaceChildren(...PHASES.map(([name, cls, a, b]) => h('li', { class: n >= a && n <= b ? cls : null, 'aria-current': n >= a && n <= b ? 'step' : null }, name)));
      const st = STEPS[n], k = st.show, dir = st.back ? 'back' : 'fwd', val = { x1: '1', x2: '2', h1: k >= 8 ? '1.306' : k >= 1 ? '1.0' : '', h2: k >= 8 ? '0.955' : k >= 2 ? '0.7' : '', y: k >= 8 ? '1.714' : k >= 3 ? '1.15' : '' };
      const err = { y: k >= 5 && k < 7 ? 'δ = −0.85' : '', h1: k === 6 ? 'δ₁ = −0.51' : '', h2: k === 6 ? 'δ₂ = −0.425' : '' };
      const names = { x1: 'x₁', x2: 'x₂', h1: 'h₁', h2: 'h₂', y: 'ŷ' };
      const line = ([a, b], i) => { const hot = (st.edges || []).includes(i), [p, q] = st.back ? [POS[b], POS[a]] : [POS[a], POS[b]]; return s('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'edge ' + (hot ? dir + ' flow' : '') }); };
      const tag = ([a, b, w], i) => { const f = i === 1 || i === 2 ? 0.27 : 0.5; return s('text', { x: POS[a][0] + f * (POS[b][0] - POS[a][0]), y: POS[a][1] + f * (POS[b][1] - POS[a][1]) - (i > 3 ? 12 : 5), class: 'txt halo mid ' + ((st.edges || []).includes(i) ? dir : 'soft') }, k >= 7 ? NEW[i] : w); };
      const slope = ([a, b], i) => { const f = i === 1 || i === 2 ? 0.27 : 0.5; return s('text', { x: POS[a][0] + f * (POS[b][0] - POS[a][0]), y: POS[a][1] + f * (POS[b][1] - POS[a][1]) + (i > 3 ? 24 : 15), class: 'txt sm back halo mid' }, k < 8 && n >= (i > 3 ? 6 : 8) ? GRADS[i] : ''); };
      pic.replaceChildren(svg(480, 262, 'Two inputs, two hidden neurons, one output', EDGES.map(line), EDGES.map(tag), EDGES.map(slope),
        Object.entries(POS).map(([id, [x, y]]) => [s('circle', { cx: x, cy: y, r: 28, class: 'node ' + (st.on.includes(id) ? dir : '') }), s('text', { x, y: y + 5, class: 'txt mid' }, val[id]), s('text', { x, y: y - 36, class: 'txt soft mid halo' }, names[id]), s('text', { x, y: y + 46, class: 'txt back mid halo' }, err[id] || '')]).flat(),
        s('text', { x: 390, y: 236, class: 'txt mid ' + (k >= 4 ? 'back' : 'soft') }, k >= 8 ? 'loss 0.041' : k >= 4 ? 'loss 0.361' : 'target y = 2')));
      text.textContent = st.t;
    };
    const bar = stepper(STEPS.length, show, { delay: 3800 });
    frame(root, 'Watch it: one full training step', phases, pic, legend(['fwd', 'values and weights'], ['back', 'errors and gradients']), text, bar); bar.go(0);
  });
})(globalThis.DL);
