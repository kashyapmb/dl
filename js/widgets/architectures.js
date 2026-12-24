/* Animations for lecture 08: convolution, pooling, latent space, RNN, LSTM, attention */
(function (DL) {
  const { h, s, svg, fmt, slider, select, check, button, frame, stats, say, stepper, css, plot } = DL.ui, M = DL.math;
  const box = (name, g) => h('div', {}, h('span', {}, name), g);

  const IMAGES = {
    edge: ['Dark left, bright right', Array.from({ length: 6 }, () => [0, 0, 0, 9, 9, 9])],
    square: ['Bright square', [[0, 0, 0, 0, 0, 0], [0, 9, 9, 9, 9, 0], [0, 9, 9, 9, 9, 0], [0, 9, 9, 9, 9, 0], [0, 9, 9, 9, 9, 0], [0, 0, 0, 0, 0, 0]]],
    line: ['Horizontal line', [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [9, 9, 9, 9, 9, 9], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]]],
  };
  const KERNELS = { v: ['Finds vertical edges', [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]]], h: ['Finds horizontal edges', [[-1, -1, -1], [0, 0, 0], [1, 1, 1]]], id: ['Copies the image', [[0, 0, 0], [0, 1, 0], [0, 0, 0]]] };
  DL.widget('conv', (root) => {
    const v = { img: 'edge', ker: 'v', stride: 1, pad: 0 }, pic = h('div', { class: 'small' }), text = say();
    let bar;
    const out = () => M.conv(IMAGES[v.img][1], KERNELS[v.ker][1], v.stride, v.pad);
    const show = (n) => {
      const big = M.pad(IMAGES[v.img][1], v.pad), K = KERNELS[v.ker][1], O = out(), cols = O[0].length, i = Math.floor(n / cols), j = n % cols, r0 = i * v.stride, c0 = j * v.stride, inside = (r, c) => r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + 3, edge = big.length - v.pad;
      pic.replaceChildren(h('div', { class: 'grids' }, box(`Image 6×6${v.pad ? ' + padding' : ''}`, DL.gridOf(big, (r, c, q) => (r < v.pad || c < v.pad || r >= edge || c >= edge ? 'padz ' : q > 0 ? 'dark ' : '') + (inside(r, c) ? 'hot' : ''))), h('span', { class: 'op' }, '∗'), box('Kernel 3×3', DL.gridOf(K, () => 'hot')), h('span', { class: 'op' }, '='),
        box(`Feature map ${O.length}×${cols}`, DL.gridOf(O.map((r, a) => r.map((q, b) => (a * cols + b <= n ? q : null))), (a, b, q) => (a === i && b === j ? 'now' : q ? 'dark' : '')))));
      const terms = K.flatMap((r, a) => r.map((k, b) => [k, big[r0 + a][c0 + b]])).filter(([k]) => k !== 0).map(([k, x]) => `${k < 0 ? '(−1)' : k}·${x}`);
      text.textContent = `${terms.join(' + ')} = ${fmt(O[i][j], 0)}. Output size: (6 + 2·${v.pad} − 3)/${v.stride} + 1, rounded down = ${O.length}.`;
    };
    const re = (k, num) => (q) => { v[k] = num ? +q : q; bar.go(0); };
    bar = stepper(() => { const O = out(); return O.length * O[0].length; }, show, { delay: 650 });
    frame(root, 'Watch it: a kernel slides over an image', pic, text, bar, select('Image', Object.entries(IMAGES).map(([k, i]) => [k, i[0]]), v.img, re('img')), select('Kernel', Object.entries(KERNELS).map(([k, i]) => [k, i[0]]), v.ker, re('ker')),
      select('Stride', [[1, '1'], [2, '2']], 1, re('stride', true)), select('Zero padding', [[0, '0 (none)'], [1, '1 (keeps the size at stride 1)']], 0, re('pad', true)));
    bar.go(0);
  });

  DL.widget('pool', (root) => {
    const img = [[1, 3, 2, 0], [5, 2, 1, 4], [0, 1, 6, 2], [2, 1, 3, 5]], pic = h('div'), text = say();
    let kind = 'max', at = 0;
    const show = (n) => {
      at = n;
      const O = M.pool(img, 2, 2, kind), i = Math.floor(n / 2), j = n % 2, patch = [0, 1].flatMap((a) => [0, 1].map((b) => img[2 * i + a][2 * j + b]));
      pic.replaceChildren(h('div', { class: 'grids' }, box('Input 4×4', DL.gridOf(img, (r, c) => (Math.floor(r / 2) === i && Math.floor(c / 2) === j ? 'hot' : ''))), h('span', { class: 'op' }, '→'), box('Output 2×2', DL.gridOf(O.map((r, a) => r.map((q, b) => (a * 2 + b <= n ? q : null))), (a, b) => (a === i && b === j ? 'now' : '')))));
      text.textContent = `${kind === 'max' ? 'Largest' : 'Average'} of ${patch.join(', ')} is ${String(O[i][j])}. There is nothing to learn here: pooling has no weights.`;
    };
    const bar = stepper(4, show);
    frame(root, 'Watch it: 2×2 pooling with stride 2', select('Type', [['max', 'Max pooling'], ['avg', 'Average pooling']], kind, (k) => { kind = k; show(at); }), pic, text, bar); bar.go(0);
  });

  DL.widget('latent', (root) => {
    const z = [0.8, 0], pic = h('div'), text = say();
    const face = (a, b) => { const eye = 7 + 3.2 * b, m = 16 * a; return [s('circle', { cx: 355, cy: 125, r: 82, class: 'node fwd' }), s('circle', { cx: 325, cy: 100, r: Math.max(2, eye), class: 'pt' }), s('circle', { cx: 385, cy: 100, r: Math.max(2, eye), class: 'pt' }), s('path', { d: `M315 ${155 - m / 3} Q355 ${155 + m} 395 ${155 - m / 3}`, class: 'ln' })]; };
    const draw = () => {
      const C = [115, 125], u = 34;
      const pad = svg(480, 255, 'Latent space on the left, decoded face on the right', [3, 2, 1].map((r) => s('circle', { cx: C[0], cy: C[1], r: r * u, fill: 'var(--fwd)', opacity: 0.12 })), s('line', { x1: 10, x2: 220, y1: C[1], y2: C[1], class: 'edge', style: 'stroke-width:1' }), s('line', { y1: 20, y2: 230, x1: C[0], x2: C[0], class: 'edge', style: 'stroke-width:1' }),
        s('circle', { cx: C[0] + z[0] * u, cy: C[1] - z[1] * u, r: 8, class: 'pt back' }), s('line', { x1: 228, x2: 262, y1: 125, y2: 125, class: 'edge fwd flow' }), face(...z), s('text', { x: 115, y: 250, class: 'txt soft mid' }, 'latent space z'), s('text', { x: 355, y: 250, class: 'txt soft mid' }, 'decoder output x′'));
      pic.replaceChildren(pad);
      const far = Math.hypot(...z) > 2.6;
      text.textContent = far ? 'You are far from the centre, where N(0, 1) almost never samples. A real decoder has not seen such codes, so its images get strange here.' : 'Two numbers are enough to describe this face: z₁ controls the smile, z₂ the eyes. Nearby codes give similar faces.';
    };
    const a = slider('Code z₁', { min: -3, max: 3, step: 0.1, value: z[0] }, (q) => { z[0] = q; draw(); }), b = slider('Code z₂', { min: -3, max: 3, step: 0.1, value: z[1] }, (q) => { z[1] = q; draw(); });
    frame(root, 'Try it: walk through a latent space', pic, a, b, h('div', { class: 'steps' }, button('Sample z from N(0, 1)', () => { z[0] = Math.max(-3, Math.min(3, M.normal(Math.random))); z[1] = Math.max(-3, Math.min(3, M.normal(Math.random))); a.set(z[0]); b.set(z[1]); draw(); }, 'main')), text, h('p', { class: 'meta' }, 'This decoder is a small drawing rule made for this page, not a trained network. The idea is the same.'));
    draw();
  });

  DL.widget('rnn', (root) => {
    const T = 10, v = { w: 0.8 }, pic = h('div'), nums = h('div'), text = say();
    const draw = () => {
      let prev = 0, grad = 1; const hs = [], gs = [];
      for (let t = 0; t < T; t++) { const q = Math.tanh(v.w * prev + (t === 0 ? 0.5 : 0)); if (t) grad *= v.w * (1 - q * q); hs.push(q); gs.push(grad); prev = q; }
      const X = (t) => 28 + t * 47;
      pic.replaceChildren(svg(480, 215, 'Hidden state and gradient over ten time steps', hs.map((q, t) => [s('circle', { cx: X(t), cy: 40, r: 17, class: 'node fwd', style: `fill-opacity:${0.2 + 0.8 * q}` }), s('text', { x: X(t), y: 45, class: 'txt mid', style: 'font-size:12px' }, fmt(q)), t ? s('line', { x1: X(t) - 29, x2: X(t) - 18, y1: 40, y2: 40, class: 'edge fwd' }) : null,
        s('text', { x: X(t), y: 80, class: 'txt soft mid' }, t === 0 ? 'x=0.5' : 'x=0'), s('rect', { x: X(t) - 13, y: 190 - 80 * Math.min(1, gs[t]), width: 26, height: 80 * Math.min(1, gs[t]), class: 'bar back' }), s('text', { x: X(t), y: 208, class: 'txt soft mid' }, 't=' + (t + 1))]).flat()));
      nums.replaceChildren(stats([['memory h₁₀', fmt(hs[9], 3), 'fwd'], ['∂h₁₀/∂h₁', fmt(gs[9], 4), 'back']]));
      text.textContent = gs[9] < 0.05 && hs[9] < 0.1 ? 'After 10 steps the network has nearly forgotten the first input, and almost no gradient reaches it. That is the vanishing gradient.' : v.w > 1.05 ? 'The weight is above 1: tanh squashes the state to a fixed value. The memory only says "something happened", and the gradient still shrinks because tanh is flat there.' : 'The weight is close to 1: the memory fades slowly. It is hard for training to keep it exactly here.';
    };
    frame(root, 'Try it: how long can an RNN remember?', pic, h('p', { class: 'legend' }, h('span', { class: 'key-fwd' }, 'hidden state h'), h('span', { class: 'key-back' }, 'gradient back to step 1')), slider('Recurrent weight', { min: 0, max: 2, step: 0.05, value: v.w }, (n) => { v.w = n; draw(); }), nums, text);
    draw();
  });

  DL.widget('lstm', (root) => {
    const v = { c: 2, cand: 0.5, f: 0.9, i: 0.2, o: 0.5 }, nums = h('div'), pic = h('div'), text = say();
    const draw = () => {
      const c = v.f * v.c + v.i * v.cand, hid = v.o * Math.tanh(c), gate = (x, name, val) => [s('line', { x1: x, x2: x, y1: 62, y2: 120, class: 'edge ' + (val > 0.05 ? 'fwd flow' : ''), style: `stroke-width:${1 + 7 * val}` }), s('rect', { x: x - 38, y: 120, width: 76, height: 34, rx: 5, class: 'node fwd', style: `fill-opacity:${val}` }), s('text', { x, y: 142, class: 'txt mid' }, name), s('text', { x, y: 174, class: 'txt soft mid' }, fmt(val))];
      pic.replaceChildren(svg(480, 185, 'LSTM memory line with three gates', s('line', { x1: 20, x2: 460, y1: 55, y2: 55, class: 'edge fwd flow', style: 'stroke-width:7' }), s('text', { x: 20, y: 36, class: 'txt' }, 'old memory ' + fmt(v.c)), s('text', { x: 460, y: 36, class: 'txt fwd', 'text-anchor': 'end' }, 'new memory ' + fmt(c)), gate(110, 'forget', v.f), gate(240, 'input', v.i), gate(370, 'output', v.o)));
      nums.replaceChildren(stats([['new memory C', `${fmt(v.f)}·${fmt(v.c)} + ${fmt(v.i)}·${fmt(v.cand)} = ${fmt(c)}`, 'fwd'], ['output h', `${fmt(v.o)}·tanh(${fmt(c)}) = ${fmt(hid)}`]]));
      text.textContent = v.f > 0.95 && v.i < 0.05 ? 'Forget gate open, input gate closed: the memory passes through unchanged. This is how an LSTM remembers for a long time.' : v.f < 0.05 ? 'Forget gate at 0: the old memory is erased.' : 'The memory line is changed only by a multiplication and an addition, so gradients flow back easily.';
    };
    const sl = (k, label, min, max) => slider(label, { min, max, step: 0.05, value: v[k] }, (n) => { v[k] = n; draw(); });
    frame(root, 'Try it: open and close the LSTM gates', pic, nums, text, sl('f', 'Forget gate F', 0, 1), sl('i', 'Input gate I', 0, 1), sl('o', 'Output gate O', 0, 1), sl('cand', 'New candidate C̃', -1, 1), sl('c', 'Old memory C', -3, 3));
    draw();
  });

  const WORDS = ['The', 'cat', 'slept', 'because', 'it', 'was', 'tired'];
  const VEC = [[0.3, 0, 0, 0.8], [2.2, 0.3, 0.2, 0], [0.5, 2, 0.2, 0], [0, 0.4, 0.2, 1.7], [1.9, 0.2, 0.7, 0.2], [0.2, 0.5, 0.6, 1], [0.9, 1.2, 1.7, 0]];
  DL.widget('attention', (root) => {
    let pick = 4, masked = false;
    const words = h('div', { class: 'words' }), pic = h('div'), table = h('div', { class: 'table' }), text = say();
    const draw = () => {
      const A = M.attention(VEC, masked), row = A[pick], top = row.map((q, i) => [q, i]).filter(([, i]) => i !== pick).sort((a, b) => b[0] - a[0])[0];
      words.replaceChildren(...WORDS.map((w, i) => h('button', { type: 'button', class: 'word', 'aria-pressed': String(i === pick), onclick: () => { pick = i; draw(); words.children[i].focus(); } }, w)));
      pic.replaceChildren(svg(480, 175, `Attention weights of ${WORDS[pick]}`, row.map((q, i) => [s('rect', { x: 14 + i * 66, y: 140 - 200 * q, width: 48, height: 200 * q, rx: 3, class: 'bar' }), s('text', { x: 38 + i * 66, y: 132 - 200 * q, class: 'txt mid' }, fmt(q)), s('text', { x: 38 + i * 66, y: 162, class: 'txt mid ' + (i === pick ? 'fwd' : 'soft') }, WORDS[i])]).flat()));
      table.replaceChildren(h('table', { class: 'heat' }, h('tr', {}, h('th', {}, ''), WORDS.map((w) => h('th', {}, w))), A.map((r, i) => h('tr', { class: i === pick ? 'on' : null }, h('th', {}, WORDS[i]), r.map((q) => h('td', { style: `background:color-mix(in srgb, var(--fwd) ${Math.round(100 * Math.min(0.5, q))}%, var(--card))` }, q === 0 ? '0' : fmt(q)))))));
      text.textContent = top && top[0] > 0 ? `"${WORDS[pick]}" looks most at "${WORDS[top[1]]}" (besides itself). The seven weights add up to 1.${masked ? ' With the mask, no word can see words that come later.' : ''}` : `"${WORDS[pick]}" is the first word. With the mask it can only see itself.`;
    };
    frame(root, 'Try it: click a word to see where it looks', words, pic, text, check('Causal mask (hide future words)', masked, (q) => { masked = q; draw(); }), table, h('p', { class: 'meta' }, 'Each row is one query. The word vectors were chosen by hand for this page, and here query and key are the word vector itself. A real model learns all of this.'));
    draw();
  });

  DL.widget('posenc', (root) => {
    const D = 32, N = 40, canvas = h('canvas', { width: N * 12, height: D * 7, role: 'img', 'aria-label': 'Positional encoding pattern' }), ctx = canvas.getContext('2d'), curve = h('div');
    let pos = 5;
    const draw = () => {
      const A = css('--fwd'), B = css('--back');
      ctx.globalAlpha = 1; ctx.fillStyle = css('--card'); ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let k = 0; k < N; k++) M.posEnc(k, D).forEach((q, i) => { ctx.globalAlpha = Math.abs(q); ctx.fillStyle = q > 0 ? A : B; ctx.fillRect(k * 12, i * 7, 12, 7); });
      ctx.globalAlpha = 1; ctx.strokeStyle = css('--ink'); ctx.lineWidth = 3; ctx.strokeRect(pos * 12, 1, 12, canvas.height - 2);
      const p = plot({ h: 170, x: [0, D - 1], y: [-1.1, 1.1], xl: 'dimension i', label: 'Encoding of one position' }); p.line(M.posEnc(pos, D).map((q, i) => [i, q]), 'fwd'); curve.replaceChildren(p.node);
    };
    canvas.addEventListener('themechange', draw);
    frame(root, 'Try it: every position gets its own pattern', canvas, h('p', { class: 'meta' }, 'Left to right: position in the sentence. Top to bottom: dimension. Blue is positive, orange is negative. Top rows change quickly, bottom rows slowly.'), slider('Position', { min: 0, max: N - 1, step: 1, value: pos }, (n) => { pos = n; draw(); }), curve);
    draw();
  });
})(globalThis.DL);
