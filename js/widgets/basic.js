/* Animations for the foundations: neuron, activations, metrics, derivative, matrices, softmax */
(function (DL) {
  const { h, s, svg, fmt, slider, select, plot, frame, stats, say, stepper, legend } = DL.ui, M = DL.math;

  DL.gridOf = (rows, cls = () => '', text = (v) => String(v).replace('-', '−')) => h('div', { class: 'gridn', style: `grid-template-columns:repeat(${rows[0].length},auto)` },
    rows.flatMap((r, i) => r.map((v, j) => h('div', { class: 'cell ' + cls(i, j, v) }, v === null ? '' : text(v)))));

  DL.widget('neuron', (root) => {
    const v = { x1: 1, x2: 2, w1: 0.5, w2: -1, b: 0.5, act: 'sigmoid' };
    const pic = h('div'), text = say();
    const draw = () => {
      const z = v.w1 * v.x1 + v.w2 * v.x2 + v.b, a = M.act[v.act].f(z);
      const edge = (y1, w) => s('line', { x1: 78, y1, x2: 222, y2: 110, class: 'edge fwd flow', style: `stroke-width:${1 + 3 * Math.abs(w)}` });
      const node = (x, y, r, t, sub) => [s('circle', { cx: x, cy: y, r, class: 'node fwd' }), s('text', { x, y: y + 5, class: 'txt mid' }, t), s('text', { x, y: y + r + 17, class: 'txt soft mid' }, sub)];
      pic.replaceChildren(svg(480, 220, `Neuron with output ${fmt(a)}`, edge(50, v.w1), edge(165, v.w2), s('line', { x1: 290, y1: 110, x2: 388, y2: 110, class: 'edge fwd flow' }),
        ...node(50, 50, 28, fmt(v.x1, 1), 'x₁'), ...node(50, 165, 28, fmt(v.x2, 1), 'x₂'), ...node(255, 110, 36, 'z = ' + fmt(z, 1), 'add up, then f'), ...node(420, 110, 32, fmt(a), 'output'),
        s('text', { x: 138, y: 60, class: 'txt fwd halo' }, 'w₁ = ' + fmt(v.w1, 1)), s('text', { x: 118, y: 182, class: 'txt fwd halo' }, 'w₂ = ' + fmt(v.w2, 1))));
      text.textContent = `z = (${fmt(v.w1, 1)} × ${fmt(v.x1, 1)}) + (${fmt(v.w2, 1)} × ${fmt(v.x2, 1)}) + ${fmt(v.b, 1)} = ${fmt(z)}. After the activation function, the neuron sends out ${fmt(a)}.`;
    };
    const sl = (k, label) => slider(label, { min: -3, max: 3, step: 0.1, value: v[k] }, (n) => { v[k] = n; draw(); });
    frame(root, 'Try it: one neuron', pic, text, sl('x1', 'Input x₁'), sl('x2', 'Input x₂'), sl('w1', 'Weight w₁'), sl('w2', 'Weight w₂'), sl('b', 'Bias b'),
      select('Activation', [['sigmoid', 'Sigmoid'], ['relu', 'ReLU'], ['tanh', 'tanh'], ['step', 'Step (old perceptron)'], ['identity', 'None (identity)']], v.act, (a) => { v.act = a; draw(); }));
    draw();
  });

  const ACT_NOTES = {
    sigmoid: 'Output is always between 0 and 1. The slope is never more than 0.25, and almost 0 for large |z|. That causes vanishing gradients in deep networks.',
    tanh: 'Output is between −1 and 1 and centred on 0. The slope is 1 at z = 0, but almost 0 for large |z|.',
    relu: 'Very cheap. The slope is exactly 1 for positive z, so gradients survive. For negative z the slope is 0, so a neuron can "die".',
    leaky: 'Like ReLU, but negative z still has a small slope (here 0.1). The neuron can always recover.',
    step: 'Only 0 or 1. The slope is 0 everywhere (and undefined at 0), so gradient descent learns nothing.',
    identity: 'Nothing changes. Good for the output of a regression network, useless in hidden layers.',
    sign: 'Like the step function, but with −1, 0 and 1. The slope is 0, so gradient descent learns nothing.',
    elu: 'Like ReLU for positive z. For negative z it bends smoothly towards −1 (here α = 1), so there is still a small slope.',
    softplus: 'A smooth version of ReLU without the corner. Its slope is exactly the sigmoid function.',
    softsign: 'Looks like tanh, but reaches −1 and 1 much more slowly. It also becomes flat for large |z|.',
    swish: 'Here with β = 1: z times sigmoid(z). It is smooth and goes a little below 0 before it rises. Used in many modern networks.',
  };
  DL.widget('activations', (root) => {
    let name = 'sigmoid', z = 1;
    const RANGE = { relu: [-1, 5.2], leaky: [-1, 5.2], elu: [-1.5, 5.2], softplus: [-1, 5.2], swish: [-1, 5.2], identity: [-5.2, 5.2] };
    const pic = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const { f, d } = M.act[name], p = plot({ x: [-5, 5], y: RANGE[name] || [-1.5, 1.5], xl: 'z', label: 'Activation function and its slope' });
      pic.replaceChildren(p.node); p.line(p.sample(f, 400), 'fwd'); p.line(p.sample(d, 400), 'back'); p.dot(z, f(z), 'fwd'); p.dot(z, d(z), 'back');
      nums.replaceChildren(stats([['z', fmt(z, 1)], ['f(z)', fmt(f(z), 3), 'fwd'], ['slope f′(z)', fmt(d(z), 3), 'back']]));
      text.textContent = ACT_NOTES[name];
    };
    frame(root, 'Try it: compare activation functions', select('Function', [['sigmoid', 'Sigmoid'], ['tanh', 'tanh'], ['relu', 'ReLU'], ['leaky', 'Leaky ReLU'], ['elu', 'ELU'], ['swish', 'Swish'], ['softplus', 'Softplus'], ['softsign', 'Softsign'], ['step', 'Step'], ['sign', 'Signum'], ['identity', 'Identity']], name, (n) => { name = n; draw(); }),
      pic, legend(['fwd', 'function f(z)'], ['back', 'slope f′(z)']), slider('Input z', { min: -5, max: 5, step: 0.1, value: z }, (n) => { z = n; draw(); }), nums, text);
    draw();
  });

  DL.widget('confusion', (root) => {
    const rand = M.rng(7), sample = (mu) => Array.from({ length: 100 }, () => Math.min(0.99, Math.max(0.01, mu + 0.16 * M.normal(rand))));
    const neg = sample(0.36), pos = sample(0.64);
    let t = 0.5;
    const count = (cut) => { const tp = pos.filter((x) => x >= cut).length, fp = neg.filter((x) => x >= cut).length; return { tp, fp, fn: 100 - tp, tn: 100 - fp }; };
    const roc = Array.from({ length: 101 }, (_, i) => { const m = M.metrics(count(i / 100)); return [m.fpr, m.recall]; });
    const pic = h('div'), grid = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const c = count(t), m = M.metrics(c), X = (v) => 20 + 440 * v, dots = (arr, y, cls) => arr.map((v, i) => s('circle', { cx: X(v), cy: y + ((i * 37) % 44), r: 4, class: 'pt ' + cls }));
      pic.replaceChildren(svg(480, 165, 'Scores of 200 samples with a movable threshold', s('text', { x: 20, y: 14, class: 'txt soft' }, 'truly positive'), dots(pos, 22, 'fwd'), s('text', { x: 20, y: 90, class: 'txt soft' }, 'truly negative'), dots(neg, 98, 'soft'),
        s('line', { x1: X(t), x2: X(t), y1: 4, y2: 150, stroke: 'var(--back)', 'stroke-width': 3 }), s('text', { x: 20, y: 162, class: 'txt soft' }, 'score 0'), s('text', { x: 460, y: 162, class: 'txt soft', 'text-anchor': 'end' }, 'score 1')));
      const p = plot({ w: 260, h: 220, x: [0, 1], y: [0, 1], xl: 'false positive rate', yl: 'recall', label: 'ROC curve' });
      p.line([[0, 0], [1, 1]], 'soft thin'); p.line(roc, 'fwd'); p.dot(m.fpr, m.recall, 'back', 6);
      grid.replaceChildren(h('div', { class: 'two' }, h('table', {}, h('tr', {}, h('th', {}, ''), h('th', {}, 'Model says +'), h('th', {}, 'Model says −')),
        h('tr', {}, h('th', {}, 'Truth +'), h('td', {}, 'TP = ' + c.tp), h('td', {}, 'FN = ' + c.fn)), h('tr', {}, h('th', {}, 'Truth −'), h('td', {}, 'FP = ' + c.fp), h('td', {}, 'TN = ' + c.tn))), p.node));
      nums.replaceChildren(stats([['Accuracy', fmt(m.accuracy)], ['Precision', c.tp + c.fp ? fmt(m.precision) : 'n/a'], ['Recall', fmt(m.recall)], ['F1', fmt(m.f1)], ['FPR', fmt(m.fpr)]]));
      text.textContent = t < 0.4 ? 'Low threshold: the model says "positive" easily. It finds almost every positive (high recall) but raises many false alarms (lower precision).'
        : c.tp + c.fp === 0 ? 'The model never says "positive". Precision would be 0 divided by 0, so it has no value here.'
        : t > 0.6 ? 'High threshold: the model says "positive" only when it is very sure. Few false alarms (high precision), but it misses many positives (low recall).'
          : 'Middle threshold: a balance between missing positives and raising false alarms.';
    };
    frame(root, 'Try it: move the threshold', slider('Threshold', { min: 0, max: 1, step: 0.01, value: t }, (n) => { t = n; draw(); }), pic, grid, nums, text);
    draw();
  });

  const CURVES = { square: ['f(x) = x²', (x) => x * x, (x) => 2 * x, [-1, 9]], sine: ['f(x) = sin(x)', Math.sin, Math.cos, [-1.8, 1.8]], cube: ['f(x) = x³ − 3x', (x) => x ** 3 - 3 * x, (x) => 3 * x * x - 3, [-6, 6]] };
  DL.widget('tangent', (root) => {
    let key = 'square', x = 1, gap = 1;
    const pic = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const [, f, d, range] = CURVES[key], p = plot({ x: [-3, 3], y: range, xl: 'x', yl: 'f(x)', label: 'Curve with tangent line' });
      const secant = (f(x + gap) - f(x)) / gap, m = d(x);
      p.line(p.sample(f), 'fwd'); p.line(p.sample((v) => f(x) + secant * (v - x), 2), 'soft'); p.line(p.sample((v) => f(x) + m * (v - x), 2), 'back'); p.dot(x + gap, f(x + gap), 'soft'); p.dot(x, f(x), 'back', 6);
      const q = plot({ h: 170, x: [-3, 3], y: key === 'square' ? [-6.5, 6.5] : key === 'sine' ? [-1.6, 1.6] : [-5, 10], xl: 'x', yl: 'slope f′(x)', label: 'The slope at every point' });
      q.line([[-3, 0], [3, 0]], 'soft thin'); q.line(q.sample(d), 'back'); q.line([[x, 0], [x, m]], 'back thin'); q.dot(x, m, 'back', 6);
      pic.replaceChildren(p.node, q.node);
      nums.replaceChildren(stats([['slope using gap h', fmt(secant, 3)], ['true slope f′(x)', fmt(m, 3), 'back']]));
      text.textContent = Math.abs(m) < 0.06 ? 'The slope is about 0, so the lower curve crosses its zero line: this is a critical point. It can be a minimum, a maximum or a saddle point.' : m > 0 ? 'The slope is positive: the curve goes up to the right. To go down, move left.' : 'The slope is negative: the curve goes down to the right. To go down, move right.';
    };
    frame(root, 'Try it: the derivative is a slope', select('Function', Object.entries(CURVES).map(([k, c]) => [k, c[0]]), key, (k) => { key = k; draw(); }), pic, legend(['fwd', 'function'], ['back', 'tangent (true slope)'], ['soft', 'line using gap h']),
      slider('Position x', { min: -2.5, max: 2.5, step: 0.1, value: x }, (n) => { x = n; draw(); }), slider('Gap h', { min: 0.05, max: 1.5, step: 0.05, value: gap }, (n) => { gap = n; draw(); }), nums, text);
    draw();
  });

  DL.widget('matmul', (root) => {
    const A = [[1, 2, 0], [3, 1, 2]], B = [[2, 1], [0, 3], [1, 4]], C = M.matmul(A, B), pic = h('div'), text = say();
    const show = (n) => {
      const i = Math.floor(n / 2), j = n % 2, box = (name, g) => h('div', {}, h('span', {}, name), g);
      pic.replaceChildren(h('div', { class: 'grids' }, box('A (2×3)', DL.gridOf(A, (r) => (r === i ? 'hot' : ''))), h('span', { class: 'op' }, '·'), box('B (3×2)', DL.gridOf(B, (_, c) => (c === j ? 'hot2' : ''))), h('span', { class: 'op' }, '='),
        box('C (2×2)', DL.gridOf(C.map((r, a) => r.map((v, b) => (a * 2 + b <= n ? v : null))), (a, b) => (a === i && b === j ? 'now' : '')))));
      text.textContent = `Row ${i + 1} of A meets column ${j + 1} of B: ` + A[i].map((a, k) => `${a}×${B[k][j]}`).join(' + ') + ` = ${C[i][j]}. This goes into row ${i + 1}, column ${j + 1} of C.`;
    };
    const bar = stepper(4, show);
    frame(root, 'Watch it: row times column', pic, text, bar); bar.go(0);
  });

  DL.widget('softmax', (root) => {
    const z = [1, 2, 0], names = ['cat', 'dog', 'bird'];
    let truth = 1;
    const pic = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const p = M.softmax(z), W = 180, e = z.map(Math.exp), total = M.sum(e), heads = [[92, 'score z'], [168, ['e', s('tspan', { dy: -5, 'font-size': '75%' }, 'z')]], [226, 'divide by the sum']];
      pic.replaceChildren(svg(480, 208, 'From the scores to the probabilities', heads.map(([x, t]) => s('text', { x, y: 16, class: 'txt soft' }, t)), p.map((v, i) => { const y = 32 + i * 45; return [s('text', { x: 6, y: y + 18, class: 'txt' + (i === truth ? ' fwd' : '') }, names[i] + (i === truth ? ' ✓' : '')), s('text', { x: 92, y: y + 18, class: 'txt' }, fmt(z[i], 1)), s('text', { x: 168, y: y + 18, class: 'txt' }, fmt(e[i], e[i] > 99 ? 0 : 2)), s('rect', { x: 226, y, width: W, height: 26, class: 'bar soft', rx: 3, opacity: 0.4 }),
        s('rect', { x: 226, y, width: W * v, height: 26, class: 'bar', rx: 3 }), s('text', { x: 416, y: y + 18, class: 'txt' }, fmt(100 * v, 1) + '%')]; }).flat(), s('line', { x1: 92, x2: 214, y1: 166, y2: 166, class: 'edge', style: 'stroke-width:1' }), s('text', { x: 92, y: 188, class: 'txt soft' }, 'sum'), s('text', { x: 168, y: 188, class: 'txt' }, fmt(total, total > 99 ? 0 : 2)), s('text', { x: 226, y: 188, class: 'txt soft' }, `${names[truth]}: ${fmt(e[truth], e[truth] > 99 ? 0 : 2)} / ${fmt(total, total > 99 ? 0 : 2)} = ${fmt(p[truth])}`)));
      nums.replaceChildren(stats([['loss = −ln(p of true class)', fmt(-Math.log(p[truth]), 3), 'back'], ['gradient ŷ − y', p.map((v, i) => fmt(v - (i === truth ? 1 : 0))).join(' , '), 'back']]));
      const best = p.indexOf(Math.max(...p));
      text.textContent = (best === truth ? 'Correct. ' : `Wrong: the model picks "${names[best]}". `) + 'The three bars always add up to 100%. The gradient is negative for the true class, so training pushes that score up and the others down.';
    };
    frame(root, 'Try it: scores to probabilities', names.map((n, i) => slider(`Score z for ${n}`, { min: -4, max: 6, step: 0.1, value: z[i] }, (v) => { z[i] = v; draw(); })), select('True class', names.map((n, i) => [i, n]), truth, (v) => { truth = +v; draw(); }), pic, nums, text);
    draw();
  });
})(globalThis.DL);
