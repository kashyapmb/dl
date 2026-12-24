/* Animations for lectures 08-2 and 08-3: VAE sampling, backpropagation through time, attention in a translation, Q-K-V, transformer */
(function (DL) {
  const { h, s, svg, fmt, par, slider, check, button, plot, frame, stats, say, stepper, legend, low } = DL.ui, M = DL.math;

  DL.widget('reparam', (root) => {
    const v = { mu: 1, sd: 0.5 }, bell = (x, mu, sd) => Math.exp(-((x - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
    let eps = [];
    const pic = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const p = plot({ x: [-4, 4], y: [-0.12, 1.4], xl: 'z', label: 'Standard normal distribution and the cloud of one image' }), z = eps.map((e) => v.mu + v.sd * e), last = eps.length - 1, kl = M.klNormal(v.mu, v.sd);
      p.line(p.sample((x) => bell(x, 0, 1)), 'soft'); p.line(p.sample((x) => bell(x, v.mu, v.sd), 320), 'fwd');
      z.forEach((q, i) => p.dot(q, -0.05, i === last ? 'back' : 'fwd', i === last ? 8 : 4));
      if (last >= 0) p.line([[z[last], -0.05], [z[last], bell(z[last], v.mu, v.sd)]], 'back thin');
      pic.replaceChildren(p.node);
      nums.replaceChildren(stats([['KL to N(0, 1)', fmt(Math.abs(kl)), 'back'], ...(last >= 0 ? [['random ε', fmt(eps[last])], ['z = μ + σ · ε', `${fmt(v.mu, 1)} + ${fmt(v.sd, 1)} · ${par(eps[last])} = ${fmt(z[last])}`, 'fwd']] : [])]));
      text.textContent = Math.abs(kl) < 0.005 ? 'μ = 0 and σ = 1: the cloud is exactly the standard normal distribution, so the KL term is 0.'
        : v.sd < 0.35 ? 'A very narrow cloud is almost a point, as in a normal autoencoder. The KL term punishes this, because gaps would appear between the clouds.'
          : Math.abs(v.mu) > 1.9 ? 'The cloud is far from 0. The KL term becomes large and pulls it back to the middle.'
            : 'The encoder gives μ and σ. The random number ε comes from outside. Press the button a few times: the values z collect under the blue curve.';
    };
    const sl = (k, label, min, max) => slider(label, { min, max, step: 0.1, value: v[k] }, (n) => { v[k] = n; draw(); });
    frame(root, 'Try it: mean, spread and a random number', pic, legend(['fwd', 'cloud of this image N(μ, σ²)'], ['soft', 'target N(0, 1)'], ['back', 'newest z']), sl('mu', 'Mean μ', -3, 3), sl('sd', 'Spread σ', 0.3, 2), h('div', { class: 'steps' }, button('Draw a random ε', () => { eps = [...eps.slice(-39), Math.max(-3, Math.min(3, M.normal(Math.random)))]; draw(); }, 'main'), button('Reset', () => { eps = []; draw(); })), nums, text);
    draw();
  });

  /* The same numbers as the worked example in lecture 08-2 */
  const NODES = { h0: [44, 78, 'h₀', '0'], h1: [176, 78, 'h₁', '0.762'], h2: [318, 78, 'h₂', '0.881'], L: [440, 78, 'loss', '0.073'], x1: [176, 196, 'x₁', '1'], x2: [318, 196, 'x₂', '1'] };
  const LINKS = [['h0', 'h1', 'w_hh = 0.5'], ['h1', 'h2', 'w_hh = 0.5'], ['x1', 'h1', 'w_xh = 1'], ['x2', 'h2', 'w_xh = 1'], ['h2', 'L', '']];
  const BPTT = [
    { on: ['h0', 'x1', 'x2'], seen: 0, t: 'The unrolled RNN: one copy for each time step. Look at the weights: both copies use the same w_hh and the same w_xh. The start memory h₀ is 0.' },
    { on: ['h1'], edges: [0, 2], seen: 1, t: 'Forward, time 1: h₁ = tanh(0.5 · 0 + 1 · 1) = tanh(1) = 0.762' },
    { on: ['h2'], edges: [1, 3], seen: 2, t: 'Forward, time 2: h₂ = tanh(0.5 · 0.762 + 1 · 1) = tanh(1.381) = 0.881. The memory of x₁ is inside.' },
    { on: ['L'], edges: [4], seen: 3, t: 'Loss: L = ½ (0.881 − 0.5)² = 0.073. The target was 0.5.' },
    { back: true, on: ['h2', 'L'], edges: [4], seen: 3, t: 'Backward: the error at h₂ is 0.881 − 0.5 = 0.381. Through the slope of tanh (1 − 0.881² = 0.224) this becomes 0.381 · 0.224 = 0.085.' },
    { back: true, on: ['h2', 'x2'], edges: [3], seen: 3, t: 'First way to w_xh, direct through x₂: 0.085 · 1 = 0.085' },
    { back: true, on: ['h2', 'h1', 'x1'], edges: [1, 2], seen: 3, t: 'Second way to w_xh, one step back in time: 0.085 · 0.5 (w_hh) · 0.420 (slope of tanh at h₁) · 1 = 0.018. It is much smaller: here the gradient begins to vanish.' },
    { back: true, on: ['x1', 'x2'], edges: [2, 3], seen: 3, t: 'It is the same weight in both copies, so add both ways: 0.085 + 0.018 = 0.103. This is the gradient of w_xh.' },
    { back: true, on: ['h0', 'h1'], edges: [0, 1], seen: 3, t: 'The same for w_hh: 0.085 · 0.762 = 0.065 for the step from h₁ to h₂. The step from h₀ gives 0, because h₀ = 0.' },
  ];
  DL.widget('bptt', (root) => {
    const pic = h('div'), text = say();
    const show = (n) => {
      const st = BPTT[n], dir = st.back ? 'back' : 'fwd', visible = { h1: 1, h2: 2, L: 3 };
      const line = ([a, b, w], i) => { const hot = (st.edges || []).includes(i), [p, q] = st.back ? [NODES[b], NODES[a]] : [NODES[a], NODES[b]], up = a[0] === 'x'; return [s('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'edge ' + (hot ? dir + ' flow' : '') }), s('text', { x: (p[0] + q[0]) / 2 + (up ? 9 : 0), y: (p[1] + q[1]) / 2 + (up ? 6 : -10), class: `txt sm halo ${up ? '' : 'mid'} ${hot ? dir : 'soft'}` }, low(w, true))]; };
      pic.replaceChildren(svg(480, 240, 'RNN with two time steps', LINKS.map(line).flat(), Object.entries(NODES).map(([id, [x, y, name, val]]) => [s('circle', { cx: x, cy: y, r: 27, class: 'node ' + (st.on.includes(id) ? dir : '') }), s('text', { x, y: y + 5, class: 'txt mid' }, st.seen >= (visible[id] || 0) ? val : ''), s('text', { x: id[0] === 'x' ? x - 44 : x, y: id[0] === 'x' ? y + 5 : y - 36, class: 'txt soft mid halo' }, name)]).flat()));
      text.replaceChildren(...low(st.t));
    };
    const bar = stepper(BPTT.length, show, { delay: 4200 });
    frame(root, 'Watch it: forward and back through time', pic, text, bar); bar.go(0);
  });

  const SOURCE = ['the', 'red', 'car', 'is', 'fast'], TARGET = ['la', 'voiture', 'rouge', 'est', 'rapide'];
  const ALIGN = [[0.8, 0.05, 0.15, 0, 0], [0.05, 0.15, 0.8, 0, 0], [0, 0.85, 0.1, 0, 0.05], [0, 0, 0.1, 0.85, 0.05], [0, 0.05, 0.05, 0.1, 0.8]];
  DL.widget('align', (root) => {
    let step = 0, attention = true;
    const pic = h('div'), text = say(), X = (i) => 48 + i * 96;
    const word = (t, i, y, cls) => [s('rect', { x: X(i) - 42, y: y - 18, width: 84, height: 36, rx: 7, class: 'node ' + cls }), s('text', { x: X(i), y: y + 5, class: 'txt mid' }, t)];
    const show = (n) => {
      step = n;
      const row = ALIGN[n], best = row.indexOf(Math.max(...row));
      const direct = () => row.map((w, i) => (w ? s('line', { x1: X(i), y1: 48, x2: X(n), y2: 186, stroke: 'var(--fwd)', 'stroke-width': 1 + 13 * w, opacity: 0.25 + 0.7 * w, 'stroke-linecap': 'round' }) : null)).filter(Boolean);
      const funnel = () => [...SOURCE.map((_, i) => s('line', { x1: X(i), y1: 48, x2: 240, y2: 108, class: 'edge' })), s('line', { x1: 240, y1: 126, x2: X(n), y2: 186, class: 'edge back flow' }), s('rect', { x: 170, y: 98, width: 140, height: 34, rx: 7, class: 'node back' }), s('text', { x: 240, y: 120, class: 'txt mid' }, 'one vector c')];
      pic.replaceChildren(svg(480, 212, 'Input words at the top, output words at the bottom', attention ? direct() : funnel(), SOURCE.map((t, i) => word(t, i, 30, attention && row[i] >= 0.5 ? 'fwd' : '')).flat(), attention ? row.map((w, i) => s('text', { x: X(i), y: 68, class: 'txt mid halo ' + (i === best ? 'fwd' : 'soft') }, fmt(w))) : [], TARGET.slice(0, n + 1).map((t, i) => word(t, i, 188, i === n ? 'fwd' : '')).flat()));
      text.textContent = !attention ? 'Without attention, all input words are pressed into one vector c. The decoder gets the same c for every word it writes. With a long sentence, not everything fits.'
        : `To write "${TARGET[n]}", the decoder looks mostly at "${SOURCE[best]}" (${fmt(row[best])}).${best !== n ? ' The French word order is different here, so the thick line crosses to another place.' : ''} The five weights add up to 1.`;
    };
    const bar = stepper(TARGET.length, show, { delay: 2600 });
    frame(root, 'Watch it: a translation, word by word', pic, text, bar, h('div', {}, check('With attention', attention, (q) => { attention = q; show(step); })), h('p', { class: 'meta' }, 'The weights were chosen by hand for this page. A real network learns them.')); bar.go(0);
  });

  DL.widget('qkv', (root) => {
    const X = [[1, 2], [0, 1]], WQ = [[1, 0], [0, 1]], WK = [[0, 1], [1, 0]], WV = [[1, 1], [0, 2]], Q = M.matmul(X, WQ), K = M.matmul(X, WK), V = M.matmul(X, WV);
    const S = M.matmul(Q, M.transpose(K)), scaled = S.map((r) => r.map((v) => v / Math.SQRT2)), A = scaled.map(M.softmax), out = M.matmul(A, V), num = (v) => fmt(v, Number.isInteger(v) ? 0 : 2);
    const STEPS = [
      [[['X', X], '·', ['W_Q', WQ], '=', ['Q', Q]], 'Two words, one in each row of X. Multiply by W_Q: each word gets a query. It means "this is what I am looking for".'],
      [[['X', X], '·', ['W_K', WK], '=', ['K', K]], 'The same words, multiplied by W_K: each word gets a key. It means "this is what I offer".'],
      [[['X', X], '·', ['W_V', WV], '=', ['V', V]], 'And multiplied by W_V: each word gets a value. This is the content that will be mixed.'],
      [[['Q', Q], '·', ['Kᵀ', M.transpose(K)], '=', ['scores', S]], `Compare every query with every key. Row 1 belongs to word 1: its score with word 1 is 1·2 + 2·1 = ${S[0][0]}, and with word 2 it is 1·1 + 2·0 = ${S[0][1]}.`],
      [[['scores', S], ': √2 =', ['scaled', scaled]], 'Each key has 2 numbers, so we divide by √2 = 1.41. This keeps the scores from becoming too large.'],
      [[['scaled', scaled], 'softmax', ['weights', A]], `Softmax in every row. Word 1 takes ${fmt(100 * A[0][0], 0)}% from itself and ${fmt(100 * A[0][1], 0)}% from word 2. Every row adds up to 1.`],
      [[['weights', A], '·', ['V', V], '=', ['output', out]], `Mix the values: the new word 1 is ${fmt(A[0][0])}·(1, 5) + ${fmt(A[0][1])}·(0, 2) = (${fmt(out[0][0])}, ${fmt(out[0][1])}). Done: each word now contains information from the other one.`],
    ];
    const pic = h('div'), text = say(), OPS = ['·', '='];
    const show = (n) => {
      const [parts, t] = STEPS[n], end = parts.length - 1;
      pic.replaceChildren(h('div', { class: 'grids decimals' }, parts.map((q, i) => (typeof q === 'string' ? h('span', { class: OPS.includes(q) ? 'op' : 'op word-op' }, q === 'softmax' ? 'softmax →' : q) : h('div', {}, h('span', {}, low(q[0])), DL.gridOf(q[1], (r) => (r === 0 && i === 0 ? 'hot' : r === 0 && i === end ? 'now' : ''), num))))));
      text.replaceChildren(...low(t));
    };
    const bar = stepper(STEPS.length, show, { delay: 4000 });
    frame(root, 'Watch it: self-attention with real numbers', pic, text, bar); bar.go(0);
  });

  const E = 120, D = 356;
  const BLOCKS = {
    e1: [E, 392, 'Word vectors'], e2: [E, 354, '+ position'], e3: [E, 296, 'Self-attention'], e4: [E, 264, 'Add & norm'], e5: [E, 220, 'MLP'], e6: [E, 188, 'Add & norm'],
    d1: [D, 392, 'Word vectors'], d2: [D, 354, '+ position'], d3: [D, 306, 'Masked self-attention'], d4: [D, 278, 'Add & norm'], d5: [D, 236, 'Cross-attention'], d6: [D, 208, 'Add & norm'], d7: [D, 166, 'MLP'], d8: [D, 138, 'Add & norm'], d9: [D, 86, 'Linear + softmax'], d10: [D, 44, 'next word'],
  };
  const ROUTE = [
    [['e1'], 'The input sentence "the red car stops" has 4 words. Each word becomes a vector with 512 numbers. Shape: 4 × 512.'],
    [['e2'], 'A pattern for the position is added to each vector. Without it, the network would not know the word order. The shape stays 4 × 512.'],
    [['e3'], 'Self-attention: every word looks at all 4 words and collects what is important for it. The attention table is 4 × 4, the output is again 4 × 512.'],
    [['e4'], 'Add: the input of the step is added to its output (residual connection). Norm: layer normalisation keeps the numbers at a good size.'],
    [['e5', 'e6'], 'A small MLP works on each word alone. Then again add and norm.'],
    [['e3', 'e4', 'e5', 'e6'], 'This block is repeated N times (6 times in the original paper). The result is a 4 × 512 table that knows the whole sentence.'],
    [['d1', 'd2'], 'The decoder starts with the words that are already written: "[START] la voiture". That is 3 × 512, again with positions.'],
    [['d3', 'd4'], 'Masked self-attention: each written word looks only at itself and at earlier words. The table is 3 × 3, and its upper right part is 0.'],
    [['d5', 'd6', 'link'], 'Cross-attention: the 3 queries come from the decoder, the 4 keys and values come from the encoder. The table is 3 × 4. Here the translation looks at the original sentence.'],
    [['d7', 'd8'], 'Again an MLP for each word, then add and norm. The decoder block is also repeated N times.'],
    [['d9'], 'A linear layer gives one score for every word of the vocabulary. Softmax turns the scores into probabilities.'],
    [['d10'], 'The network chooses "rouge". This word is added to the decoder input, and the decoder runs again, until it writes [STOP].'],
  ];
  DL.widget('transformer', (root) => {
    const pic = h('div'), text = say();
    const show = (n) => {
      const [on, t] = ROUTE[n], hot = (id) => on.includes(id), chain = (ids) => ids.slice(1).map((id, i) => s('line', { x1: BLOCKS[id][0], x2: BLOCKS[id][0], y1: BLOCKS[ids[i]][1] - 12, y2: BLOCKS[id][1] + 12, class: 'edge' }));
      const group = (cx, y, hgt) => [s('rect', { x: cx - 100, y, width: 200, height: hgt, rx: 10, fill: 'none', stroke: 'var(--soft)', 'stroke-dasharray': '4 5' }), s('text', { x: cx - 92, y: y - 6, class: 'txt soft' }, '× N')];
      pic.replaceChildren(svg(480, 432, 'Encoder on the left, decoder on the right', group(E, 170, 144), group(D, 120, 204), chain(['e1', 'e2', 'e3', 'e4', 'e5', 'e6']), chain(['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10']),
        s('path', { d: `M${E} 176 V146 H238 V236 H${D - 88}`, fill: 'none', class: 'edge ' + (hot('link') ? 'fwd flow' : '') }), s('text', { x: 233, y: 138, class: 'txt mid halo ' + (hot('link') ? 'fwd' : 'soft') }, 'K, V'),
        Object.entries(BLOCKS).map(([id, [cx, cy, name]]) => [s('rect', { x: cx - 84, y: cy - 13, width: 168, height: 26, rx: 6, class: 'node ' + (hot(id) ? 'fwd' : ''), style: hot(id) ? 'stroke-width:3' : 'stroke-width:1.5' }), s('text', { x: cx, y: cy + 5, class: 'txt box mid' }, name)]).flat(),
        s('text', { x: E, y: 426, class: 'txt soft mid' }, 'encoder: reads'), s('text', { x: D, y: 426, class: 'txt soft mid' }, 'decoder: writes')));
      text.textContent = t;
    };
    const bar = stepper(ROUTE.length, show, { delay: 4600 });
    frame(root, 'Watch it: one sentence goes through the transformer', pic, text, bar); bar.go(0);
  });
})(globalThis.DL);
