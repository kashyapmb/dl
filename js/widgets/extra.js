/* Animations for logic gates and XOR, convex functions, loss functions, and L1 against L2 */
(function (DL) {
  const { h, s, fmt, plus, slider, select, check, button, plot, frame, stats, say, legend } = DL.ui, M = DL.math;
  const POINTS = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const GATES = {
    and: { name: 'AND', out: [0, 0, 0, 1], best: [1, 1, -1.5] },
    or: { name: 'OR', out: [0, 1, 1, 1], best: [1, 1, -0.5] },
    nand: { name: 'NAND (not AND)', out: [1, 1, 1, 0], best: [-1, -1, 1.5] },
    xor: { name: 'XOR (exactly one)', out: [0, 1, 1, 0], best: null },
  };
  const fires = ([w1, w2, b], [x1, x2]) => (w1 * x1 + w2 * x2 + b >= -1e-9 ? 1 : 0);
  const HIDDEN = [GATES.or.best, GATES.nand.best];
  const xorNet = (x) => fires(GATES.and.best, HIDDEN.map((w) => fires(w, x)));

  /* The two ends of the line w1·x1 + w2·x2 + b = 0, far outside the picture */
  const border = ([w1, w2, b]) => {
    const n = w1 * w1 + w2 * w2;
    if (n < 1e-9) return null;
    const px = (-b * w1) / n, py = (-b * w2) / n, k = 9 / Math.sqrt(n);
    return [[px - k * w2, py + k * w1], [px + k * w2, py - k * w1]];
  };

  DL.widget('gates', (root) => {
    let gate = 'and', w = [0.4, 1, -0.7], hidden = false;
    const pic = h('div'), nums = h('div'), text = say(), helpBox = h('div', { class: 'steps' });
    const sl = [['Weight w₁', 0], ['Weight w₂', 1], ['Bias b', 2]].map(([label, i]) => slider(label, { min: -2, max: 2, step: 0.1, value: w[i] }, (v) => { w = w.map((old, k) => (k === i ? v : old)); draw(); }));
    const setAll = (next) => { w = [...next]; sl.forEach((row, i) => row.set(w[i])); draw(); };
    const setHelp = () => helpBox.replaceChildren(gate === 'xor' ? check('Use a hidden layer with two neurons', hidden, (v) => { hidden = v; draw(); }) : button('Show one solution', () => setAll(GATES[gate].best)));
    const draw = () => {
      const { out } = GATES[gate], two = gate === 'xor' && hidden, answer = two ? xorNet : (x) => fires(w, x);
      const p = plot({ w: 340, h: 290, x: [-0.5, 1.5], y: [-0.5, 1.5], xl: 'x₁', yl: 'x₂', label: 'Four input pairs and the border of the neuron' });
      (two ? HIDDEN : [w]).map(border).filter(Boolean).forEach((line) => p.line(line, 'back'));
      POINTS.forEach((x, i) => {
        p.dot(x[0], x[1], out[i] ? 'fwd' : 'soft', 11);
        p.layer.append(s('text', { x: p.X(x[0]) + 16, y: p.Y(x[1]) - 9, class: 'txt halo' }, `${answer(x)} ${answer(x) === out[i] ? '✓' : '✗'}`));
      });
      const right = POINTS.filter((x, i) => answer(x) === out[i]).length;
      pic.replaceChildren(p.node);
      nums.replaceChildren(stats([['Correct', `${right} of 4`], ['Output is 1 if', two ? 'OR and NAND are both 1' : `${fmt(w[0], 1)}·x₁ ${plus(w[1], 1)}·x₂ ${plus(w[2], 1)} ≥ 0`]]));
      sl.forEach((row) => { row.style.display = two ? 'none' : ''; });
      text.textContent = two ? 'Solved. The hidden neuron OR draws the lower line, the hidden neuron NAND draws the upper one. The output neuron says 1 only between the two lines.'
        : right === 4 ? 'All four points are correct. One straight line is enough for this gate.'
          : gate === 'xor' ? 'Try as long as you want: one straight line can never get more than 3 of the 4 points right. Then switch on the hidden layer.'
            : 'Move the weights and the bias until all four points have a ✓.';
    };
    frame(root, 'Try it: one neuron draws one line', select('Gate', Object.entries(GATES).map(([k, g]) => [k, g.name]), gate, (k) => { gate = k; setHelp(); draw(); }), pic,
      legend(['fwd', 'the answer should be 1'], ['soft', 'the answer should be 0'], ['back', 'border of a neuron']), sl, helpBox, nums, text);
    setHelp(); draw();
  });

  const SHAPES = {
    square: ['x² (strictly convex)', (x) => x * x, [-1, 9]],
    abs: ['|x| (convex)', Math.abs, [-1, 5]],
    flat: ['max(0, |x| − 1) (convex, flat bottom)', (x) => Math.max(0, Math.abs(x) - 1), [-1, 4]],
    exp: ['eˣ (strictly convex, no minimum)', Math.exp, [-1, 12]],
    wave: ['x³ − 3x (not convex)', (x) => x ** 3 - 3 * x, [-7, 7]],
  };
  DL.widget('convex', (root) => {
    let key = 'square', a = -2, b = 1.5;
    const pic = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const [, f, range] = SHAPES[key], [l, r] = [Math.min(a, b), Math.max(a, b)];
      const p = plot({ x: [-3, 3], y: range, xl: 'x', yl: 'f(x)', label: 'Graph with a connecting line between two points' });
      const chord = (x) => (r - l < 1e-9 ? f(l) : f(l) + ((f(r) - f(l)) * (x - l)) / (r - l));
      const gaps = Array.from({ length: 101 }, (_, i) => { const x = l + ((r - l) * i) / 100; return chord(x) - f(x); });
      p.line(p.sample(f, 300), 'fwd'); p.line([[l, f(l)], [r, f(r)]], 'back'); p.dot(l, f(l), 'back', 6); p.dot(r, f(r), 'back', 6);
      pic.replaceChildren(p.node);
      nums.replaceChildren(stats([['graph in the middle', fmt(f((l + r) / 2)), 'fwd'], ['line in the middle', fmt(chord((l + r) / 2)), 'back']]));
      const low = Math.min(...gaps), high = Math.max(...gaps);
      text.textContent = r - l < 0.05 ? 'Move the two points apart.'
        : low < -1e-6 ? 'Here the line is below the graph for some x. One such pair is enough: this function is not convex.'
          : high < 1e-6 ? 'The line lies exactly on the graph. This is allowed for convex functions, but not for strictly convex ones.'
            : key === 'wave' ? 'For these two points the line is above the graph. But convex means: for every pair. Try −2 and 0.'
              : 'The line is above the graph or touches it. For a convex function this is true for every pair of points.';
    };
    const point = (label, value, set) => slider(label, { min: -2.4, max: 2.4, step: 0.1, value }, (v) => { set(v); draw(); });
    frame(root, 'Try it: is the line ever below the graph?', select('Function', Object.entries(SHAPES).map(([k, c]) => [k, c[0]]), key, (k) => { key = k; draw(); }), pic, legend(['fwd', 'function'], ['back', 'connecting line']),
      point('First point', a, (v) => { a = v; }), point('Second point', b, (v) => { b = v; }), nums, text);
    draw();
  });

  DL.widget('losses', (root) => {
    const L = M.loss, pic = h('div'), key = h('div'), nums = h('div'), text = say(), control = h('div');
    let kind = root.dataset.start === 'reg' ? 'reg' : 'class', x = 0;
    const drawClass = () => {
      const p = plot({ x: [0, 1], y: [0, 5], xl: 'predicted probability of the true class', label: 'Cross-entropy and squared error' });
      const pts = (f) => Array.from({ length: 300 }, (_, i) => { const v = 0.003 + (0.997 * i) / 299; return [v, f(v)]; });
      p.line(pts(L.crossEntropy), 'back'); p.line(pts((v) => 0.5 * L.squared(1 - v)), 'fwd'); p.dot(x, L.crossEntropy(x), 'back'); p.dot(x, 0.5 * L.squared(1 - x), 'fwd');
      pic.replaceChildren(p.node); key.replaceChildren(legend(['back', 'cross-entropy −ln(p)'], ['fwd', 'squared error ½(1 − p)²']));
      nums.replaceChildren(stats([['cross-entropy', fmt(L.crossEntropy(x), 3), 'back'], ['its push on z', fmt(1 - x, 3), 'back'], ['squared error', fmt(0.5 * L.squared(1 - x), 3), 'fwd'], ['its push on z', fmt((1 - x) ** 2 * x, 3), 'fwd']]));
      text.textContent = x < 0.15 ? 'Very wrong. Cross-entropy is high and pushes the score z strongly. With the squared error, the push through the sigmoid is much weaker, so learning is slow just when it should be fast.'
        : x > 0.85 ? 'Almost perfect. Both losses are small and both pushes are small.' : 'Move the slider to the left: cross-entropy grows without limit, the squared error never gets above 0.5.';
    };
    const drawReg = () => {
      const p = plot({ x: [-4, 4], y: [0, 8], xl: 'error ŷ − y', label: 'Squared, absolute and Huber loss' });
      p.line(p.sample(L.squared), 'fwd'); p.line(p.sample(L.absolute), 'soft'); p.line(p.sample(L.huber), 'back');
      p.dot(x, L.squared(x), 'fwd'); p.dot(x, L.absolute(x), 'soft'); p.dot(x, L.huber(x), 'back');
      pic.replaceChildren(p.node); key.replaceChildren(legend(['fwd', 'squared e²'], ['soft', 'absolute |e|'], ['back', 'Huber (δ = 1)']));
      nums.replaceChildren(stats([['squared', fmt(L.squared(x)), 'fwd'], ['absolute', fmt(L.absolute(x))], ['Huber', fmt(L.huber(x)), 'back']]));
      text.textContent = Math.abs(x) > 1 ? 'A large error. The squared loss grows very fast, so one outlier can dominate the training. Absolute and Huber loss grow only in a straight line.'
        : 'A small error. Huber is a smooth curve here, like the squared loss. The absolute loss has a sharp corner at 0.';
    };
    const draw = () => (kind === 'class' ? drawClass() : drawReg());
    const setup = () => {
      const isClass = kind === 'class', range = isClass ? { min: 0.01, max: 0.99, step: 0.01 } : { min: -2.8, max: 2.8, step: 0.1 };
      x = isClass ? 0.1 : 2;
      control.replaceChildren(slider(isClass ? 'Probability of the true class' : 'Error', { ...range, value: x }, (v) => { x = v; draw(); }));
      draw();
    };
    frame(root, 'Try it: how much does an error cost?', select('Task', [['class', 'Classification'], ['reg', 'Regression']], kind, (k) => { kind = k; setup(); }), pic, key, control, nums, text);
    setup();
  });

  /* Data loss of the picture: smallest at BEST, steeper in the direction of w2 */
  const BEST = [1.2, 2.2], STRETCH = [1, 2.2];
  const dataLoss = (w) => STRETCH[0] * (w[0] - BEST[0]) ** 2 + STRETCH[1] * (w[1] - BEST[1]) ** 2;
  const edgePoint = (norm, t, angle) => {
    const c = Math.cos(angle), d = Math.sin(angle), r = norm === 'l1' ? t / (Math.abs(c) + Math.abs(d)) : Math.sqrt(t);
    return [r * c, r * d];
  };
  const ANGLES = Array.from({ length: 1441 }, (_, i) => (i * Math.PI) / 720);
  const bestInside = (norm, t) => {
    const size = norm === 'l1' ? Math.abs(BEST[0]) + Math.abs(BEST[1]) : BEST[0] ** 2 + BEST[1] ** 2;
    return size <= t ? BEST : ANGLES.map((a) => edgePoint(norm, t, a)).reduce((x, y) => (dataLoss(y) < dataLoss(x) ? y : x));
  };
  DL.widget('l1l2', (root) => {
    let norm = 'l1', t = 1;
    const pic = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const p = plot({ w: 360, h: 360, x: [-3, 3.6], y: [-3, 3.6], xl: 'w₁', yl: 'w₂', label: 'Loss rings and the allowed region for the weights' });
      const best = bestInside(norm, t), ring = (c) => ANGLES.map((a) => [BEST[0] + Math.sqrt(c / STRETCH[0]) * Math.cos(a), BEST[1] + Math.sqrt(c / STRETCH[1]) * Math.sin(a)]);
      [0.15, 0.6, 1.6].forEach((c) => p.line(ring(c), 'soft thin'));
      p.line(ring(dataLoss(best)), 'back'); p.line(ANGLES.map((a) => edgePoint(norm, t, a)), 'fwd'); p.dot(...BEST, 'soft', 5); p.dot(...best, 'back', 7);
      pic.replaceChildren(p.node);
      nums.replaceChildren(stats([['w₁', fmt(best[0])], ['w₂', fmt(best[1])], ['data loss', fmt(dataLoss(best)), 'back']]));
      text.textContent = best === BEST ? 'The budget is so large that the best point of the data loss is inside. Regularisation has no effect.'
        : norm === 'l2' ? 'L2: the allowed region is a circle. It has no corners, so the weights get smaller, but normally none of them becomes exactly 0.'
          : best.some((v) => Math.abs(v) < 5e-3) ? 'L1: the allowed region is a diamond. The loss ring touches it at a corner, and at a corner one weight is exactly 0. This feature is switched off.'
            : 'L1 with a larger budget: now the ring touches a side of the diamond, so both weights are used.';
    };
    frame(root, 'Try it: corners create zeros', select('Penalty', [['l1', 'L1 (Lasso): |w₁| + |w₂| ≤ t'], ['l2', 'L2 (Ridge): w₁² + w₂² ≤ t']], norm, (n) => { norm = n; draw(); }), pic,
      legend(['fwd', 'border of the allowed weights'], ['back', 'best allowed point and its loss ring'], ['soft', 'best point without a budget']), slider('Budget t (small = strong)', { min: 0.2, max: 7, step: 0.1, value: t }, (v) => { t = v; draw(); }), nums, text);
    draw();
  });
})(globalThis.DL);
