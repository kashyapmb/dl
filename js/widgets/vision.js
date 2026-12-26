/* Animations for lecture 08-1: filters on a real picture, output size, IoU, non-maximum suppression, U-Net */
(function (DL) {
  const { h, s, svg, fmt, slider, select, button, plot, frame, stats, say, stepper, drag, css } = DL.ui, M = DL.math;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* Pictures are drawn from line pieces, so no image file is needed */
  const SIZE = 28;
  const ring = (cx, cy, r) => Array.from({ length: 24 }, (_, i) => { const p = (k) => [cx + r * Math.cos((k * Math.PI) / 12), cy + r * Math.sin((k * Math.PI) / 12)]; return [...p(i), ...p(i + 1)]; });
  const PICTURES = {
    seven: ['Digit 7', [[7, 6, 20, 6], [20, 6, 12, 22]]],
    house: ['House', [[6, 13, 14, 5], [14, 5, 22, 13], [7, 13, 7, 23], [21, 13, 21, 23], [7, 23, 21, 23], [12, 23, 12, 17], [16, 23, 16, 17], [12, 17, 16, 17]]],
    face: ['Smile', [...ring(14, 14, 10), [10, 11, 10, 12], [18, 11, 18, 12], [9, 17, 12, 19], [12, 19, 16, 19], [16, 19, 19, 17]]],
    empty: ['Empty (draw your own)', []],
  };
  const distance = (px, py, [x1, y1, x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - x1 - t * dx, py - y1 - t * dy); };
  const paint = (lines) => Array.from({ length: SIZE }, (_, r) => Array.from({ length: SIZE }, (_, c) => (lines.length ? clamp(1.7 - Math.min(...lines.map((l) => distance(c, r, l))), 0, 1) : 0)));
  const KERNELS = {
    v: ['Vertical edges', [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], 3, 'This filter compares left and right. Blue: more ink on the right side. Orange: more ink on the left side. Vertical lines light up, and horizontal lines disappear, because there left and right are equal.'],
    h: ['Horizontal edges', [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], 3, 'The same filter, turned: it compares top and bottom. Now horizontal lines light up, and vertical lines disappear.'],
    o: ['Outline', [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]], 6, 'The centre counts 8, and all neighbours are subtracted. In areas with one colour the sum is 0. Only borders in any direction stay.'],
    b: ['Blur', [[1, 1, 1], [1, 1, 1], [1, 1, 1]], 9, 'The filter adds nine neighbours. Here the picture shows the sum divided by 9, so every pixel becomes the average of its neighbourhood.'],
    c: ['Copy', [[0, 0, 0], [0, 1, 0], [0, 0, 0]], 1, 'Only the centre counts, so the picture stays the same. It only loses one pixel at each border.'],
  };
  DL.widget('filters', (root) => {
    let img = paint(PICTURES.house[1]), key = 'v';
    const CELL = 8, STAGES = ['Input', 'After the filter', 'After ReLU', 'After max pooling'], text = say(), kernel = h('div');
    const boards = STAGES.map((name) => ({ name, canvas: h('canvas', { width: SIZE * CELL, height: SIZE * CELL, role: 'img', 'aria-label': name }), note: h('small') }));
    const put = ({ canvas, note }, A, plain) => {
      const ctx = canvas.getContext('2d'), n = A.length, q = canvas.width / n;
      ctx.globalAlpha = 1; ctx.fillStyle = css('--panel'); ctx.fillRect(0, 0, canvas.width, canvas.height);
      A.forEach((row, r) => row.forEach((v, c) => { if (!v) return; ctx.globalAlpha = Math.min(1, Math.abs(v)); ctx.fillStyle = css(plain ? '--ink' : v > 0 ? '--fwd' : '--back'); ctx.fillRect(c * q, r * q, q + 0.5, q + 0.5); }));
      note.textContent = `${n} × ${n}`;
    };
    const draw = () => {
      const [, K, scale, why] = KERNELS[key], out = M.conv(img, K).map((r) => r.map((v) => v / scale)), relu = out.map((r) => r.map((v) => Math.max(0, v)));
      put(boards[0], img, true); put(boards[1], out); put(boards[2], relu); put(boards[3], M.pool(relu, 2, 2, 'max'));
      kernel.replaceChildren(h('div', { class: 'grids' }, h('div', {}, h('span', {}, 'The nine weights of this filter'), DL.gridOf(K, () => 'hot')))); text.textContent = why;
    };
    const pen = boards[0].canvas, stroke = (e) => {
      const b = pen.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * SIZE - 0.5, y = ((e.clientY - b.top) / b.height) * SIZE - 0.5;
      img = img.map((row, r) => (Math.abs(r - y) > 2 ? row : row.map((v, c) => Math.max(v, clamp(1.7 - Math.hypot(c - x, r - y), 0, 1))))); draw();
    };
    pen.classList.add('pen');
    pen.addEventListener('pointerdown', (e) => { pen.setPointerCapture(e.pointerId); stroke(e); });
    pen.addEventListener('pointermove', (e) => { if (pen.hasPointerCapture(e.pointerId)) stroke(e); });
    pen.addEventListener('themechange', draw);
    const choose = select('Picture', Object.entries(PICTURES).map(([k, p]) => [k, p[0]]), 'house', (k) => { img = paint(PICTURES[k][1]); draw(); });
    frame(root, 'Try it: draw something and look through a filter', h('p', { class: 'meta' }, 'Draw with the mouse or a finger on the first picture. The other three change at once.'), h('div', { class: 'four' }, boards.map((b) => h('div', {}, h('span', {}, b.name), b.canvas, b.note))), choose,
      select('Filter', Object.entries(KERNELS).map(([k, f]) => [k, f[0]]), key, (k) => { key = k; draw(); }), h('div', { class: 'steps' }, button('Clear the picture', () => { img = paint([]); draw(); })), kernel, text);
    draw();
  });

  DL.widget('outsize', (root) => {
    const v = { n: 9, k: 3, p: 1, s: 2 }, pic = h('div'), nums = h('div'), text = say();
    const draw = () => {
      const all = v.n + 2 * v.p, q = Math.min(30, 460 / all), x0 = (480 - all * q) / 2, fits = v.k <= all, count = fits ? M.outSize(v.n, v.k, v.s, v.p) : 0, rest = fits ? (all - v.k) % v.s : 0;
      const cell = (i) => { const pad = i < v.p || i >= v.p + v.n, unused = i >= all - rest; return [s('rect', { x: x0 + i * q + 1, y: 6, width: q - 2, height: 28, rx: 4, class: 'node ' + (unused ? 'back' : pad ? '' : 'fwd'), style: `stroke-width:1.5;${pad ? 'stroke-dasharray:3 3' : ''}` }), pad ? s('text', { x: x0 + (i + 0.5) * q, y: 25, class: 'txt sm soft mid' }, '0') : null]; };
      const row = (i) => { const x = x0 + i * v.s * q + 1, w = v.k * q - 2, y = 44 + i * 19; return [s('rect', { x, y, width: w, height: 15, rx: 4, class: 'bar', opacity: 0.85 }), s('text', { x: x + w / 2, y: y + 12, class: 'txt sm mid', style: 'fill:var(--on);font-weight:700' }, String(i + 1))]; };
      pic.replaceChildren(svg(480, 52 + Math.max(1, count) * 19, `${count} positions of the kernel`, Array.from({ length: all }, (_, i) => cell(i)).flat().filter(Boolean), Array.from({ length: count }, (_, i) => row(i)).flat()));
      nums.replaceChildren(stats([['formula', `(${v.n} + 2·${v.p} − ${v.k}) / ${v.s} + 1 = ${fmt((all - v.k) / v.s, rest ? 1 : 0)} + 1`], ['output size', count, 'fwd']]));
      text.textContent = !fits ? 'The kernel is larger than the image with its padding. It does not fit even once.'
        : rest ? `Every blue bar is one position of the kernel, so one output number. After position ${count} there ${rest === 1 ? 'is 1 cell' : `are ${rest} cells`} left (orange), too few for another step. That is why we round down.`
          : count === v.n ? 'The output is exactly as large as the input. That is what padding is for.' : 'Every blue bar is one position of the kernel, and each position gives one output number. Count the bars: this is the output size.';
    };
    const sl = (k, label, min, max) => slider(label, { min, max, step: 1, value: v[k] }, (n) => { v[k] = n; draw(); });
    frame(root, 'Try it: count the positions of the kernel', pic, sl('n', 'Image size n', 4, 14), sl('k', 'Kernel size k', 1, 7), sl('p', 'Padding p on each side', 0, 3), sl('s', 'Stride s', 1, 3), nums, text, h('p', { class: 'meta' }, 'One row of the image is enough: the height works in the same way.'));
    draw();
  });

  DL.widget('iou', (root) => {
    const A = [2, 2, 7, 6], size = { w: 480, h: 344, x: [0, 12], y: [0, 8] }, v = { w: 5, h: 4 };
    let at = [6, 5.5];
    const pic = h('div'), nums = h('div'), text = say(), box = () => [at[0] - v.w / 2, at[1] - v.h / 2, at[0] + v.w / 2, at[1] + v.h / 2], half = (q) => Math.round(2 * q) / 2;
    const draw = () => {
      const B = box(), [w, hgt] = M.overlap(A, B), both = w * hgt, areaB = v.w * v.h, iou = M.iou(A, B), p = plot({ ...size, label: 'Two boxes and their shared area' }), d = (q) => fmt(q, Number.isInteger(q) ? 0 : 2);
      const rect = (q, color, name) => p.layer.append(s('rect', { x: p.X(q[0]), y: p.Y(q[3]), width: p.X(q[2]) - p.X(q[0]), height: p.Y(q[1]) - p.Y(q[3]), fill: `var(--${color})`, 'fill-opacity': 0.14, stroke: `var(--${color})`, 'stroke-width': 3 }), s('text', { x: p.X(name === 'A' ? q[0] : q[2]) + (name === 'A' ? 10 : -10), y: p.Y(name === 'A' ? q[1] : q[3]) + (name === 'A' ? -10 : 20), class: 'txt ' + color, 'text-anchor': name === 'A' ? 'start' : 'end' }, name));
      rect(A, 'fwd', 'A'); rect(B, 'back', 'B');
      if (both > 0) p.layer.append(s('rect', { x: p.X(Math.max(A[0], B[0])), y: p.Y(Math.min(A[3], B[3])), width: p.X(w) - p.X(0), height: p.Y(0) - p.Y(hgt), fill: 'var(--ok)', 'fill-opacity': 0.55 }));
      pic.replaceChildren(p.node);
      nums.replaceChildren(stats([['shared area', `${d(w)} × ${d(hgt)} = ${d(both)}`, 'ok'], ['total area', `20 + ${d(areaB)} − ${d(both)} = ${d(20 + areaB - both)}`], ['IoU', `${d(both)} / ${d(20 + areaB - both)} = ${fmt(iou)}`]]));
      text.textContent = both === 0 ? 'No overlap: the IoU is 0.' : iou > 0.999 ? 'Both boxes are the same: the IoU is 1.' : iou > 0.5 ? 'More than 0.5: the two boxes probably show the same object.' : 'The boxes overlap only a little. In the total area we subtract the shared part once, because otherwise it would be counted twice.';
    };
    drag(pic, { label: 'Box B. Drag it or use the arrow keys.', step: 0.5, get: () => at, inv: (a, b) => plot(size).inv(a, b), set: ([x, y]) => { at = [half(clamp(x, 0, 12) - v.w / 2) + v.w / 2, half(clamp(y, 0, 8) - v.h / 2) + v.h / 2]; draw(); } });
    const sl = (k, label, max) => slider(label, { min: 1, max, step: 1, value: v[k] }, (n) => { v[k] = n; draw(); });
    frame(root, 'Try it: drag box B', pic, sl('w', 'Width of B', 8), sl('h', 'Height of B', 6), nums, text);
    draw();
  });

  DL.widget('nms', (root) => {
    const BOXES = [[48, 60, 218, 170], [62, 46, 232, 164], [30, 78, 186, 178], [272, 66, 432, 168], [292, 56, 452, 172]], NAMES = ['A', 'B', 'C', 'D', 'E'], SCORES = [0.92, 0.81, 0.63, 0.87, 0.58];
    let limit = 0.5;
    const pic = h('div'), text = say(), rounds = () => M.nms(BOXES, SCORES, limit);
    const car = (x, y) => [s('path', { d: `M${x} ${y} h150 v-26 q-4 -10 -22 -12 l-22 -26 q-4 -6 -12 -6 h-46 q-8 0 -14 7 l-20 26 q-14 3 -14 14 z`, fill: 'var(--line)' }), s('circle', { cx: x + 34, cy: y, r: 15, fill: 'var(--soft)' }), s('circle', { cx: x + 116, cy: y, r: 15, fill: 'var(--soft)' })];
    const show = (n) => {
      const all = rounds(), done = all.slice(0, n), state = BOXES.map((_, i) => (done.some((r) => r.drop.includes(i)) ? 'gone' : done.some((r) => r.keep === i) ? 'keep' : 'open')), now = all[n - 1], last = n === all.length + 1, COLOR = { gone: 'soft', keep: 'ok', open: 'fwd' };
      const tags = BOXES.map((b, i) => (last && state[i] === 'gone' ? [] : [s('rect', { x: b[0], y: b[1], width: b[2] - b[0], height: b[3] - b[1], fill: 'none', stroke: `var(--${COLOR[state[i]]})`, 'stroke-width': state[i] === 'keep' ? 5 : 2.5, 'stroke-dasharray': state[i] === 'gone' ? '5 5' : null, opacity: state[i] === 'gone' ? 0.6 : 1 }), s('text', { x: i % 3 === 1 ? b[2] : b[0] + (i === 2 ? 0 : 26), y: i === 2 ? b[3] + 18 : i % 3 === 1 ? b[1] - 7 : b[1] + 15, class: 'txt halo', 'text-anchor': i % 3 === 1 ? 'end' : 'start', style: `fill:var(--${COLOR[state[i]]});font-weight:700` }, `${NAMES[i]} ${fmt(SCORES[i])}${state[i] === 'gone' ? ' ✗' : state[i] === 'keep' ? ' ✓' : ''}`)]));
      pic.replaceChildren(svg(480, 205, 'Two cars with five boxes', car(60, 158), car(284, 156), tags.flat()));
      const over = (i) => `${NAMES[i]} (IoU ${fmt(M.iou(BOXES[now.keep], BOXES[i]))})`;
      text.textContent = n === 0 ? 'The detector found five boxes for two cars. The number is the confidence. We want exactly one box for each car.'
        : last ? `Done: ${all.map((r) => NAMES[r.keep]).join(' and ')} stay. ${all.length === 2 ? 'One box for each car.' : all.length > 2 ? 'The limit is too high here, so one car still has more than one box.' : 'The limit is too low.'}`
          : `Take the box with the highest confidence that is left: ${NAMES[now.keep]}. ${now.drop.length ? `Delete ${now.drop.map(over).join(' and ')}, because the IoU is above ${fmt(limit)}.` : 'No other box overlaps it too much, so nothing is deleted.'}`;
    };
    const bar = stepper(() => rounds().length + 2, show, { delay: 3200 });
    frame(root, 'Watch it: keep the best box, delete its copies', pic, text, bar, slider('IoU limit', { min: 0.1, max: 0.9, step: 0.05, value: limit, fmt: (q) => fmt(q) }, (q) => { limit = q; bar.go(0); })); bar.go(0);
  });

  const UNET = [
    { x: 14, y: 14, w: 12, h: 128, t: '128² × 64', say: 'Input: a medical image with 128 × 128 pixels. Two convolutions find 64 simple features, such as edges.' },
    { x: 74, y: 62, w: 18, h: 92, t: '64² × 128', say: 'Max pooling halves the size, and the number of channels doubles. The network sees larger parts of the image.' },
    { x: 138, y: 118, w: 26, h: 62, t: '32² × 256', say: 'Smaller again. The network now knows better what is there, but less exactly where it is.' },
    { x: 216, y: 176, w: 44, h: 36, t: '16² × 512', say: 'The bottleneck: only 16 × 16 places, but 512 channels. It knows what is in the image. The exact borders are lost.' },
    { x: 312, y: 118, w: 26, h: 62, t: '32² × 256', from: 2, say: 'The decoder makes the map larger again (up-convolution). The skip connection puts the encoder map of the same size next to it as extra channels, so details come back.' },
    { x: 384, y: 62, w: 18, h: 92, t: '64² × 128', from: 1, say: 'Again twice as large, and again a skip connection from the same height of the "U".' },
    { x: 450, y: 14, w: 12, h: 128, t: '128² × 64', from: 0, say: 'Back to the full size. The last skip connection brings the finest details. A 1 × 1 convolution then gives one score for each class and each pixel: the mask.' },
  ];
  DL.widget('unet', (root) => {
    const pic = h('div'), text = say();
    const show = (n) => {
      const mid = (b) => b.y + b.h / 2;
      const skips = UNET.map((b, i) => (b.from === undefined ? null : s('line', { x1: UNET[b.from].x + UNET[b.from].w + 4, x2: b.x - 6, y1: UNET[b.from].y + 14, y2: b.y + 14, class: 'edge ' + (i === n ? 'fwd flow' : ''), 'stroke-dasharray': '8 7' }))).filter(Boolean);
      const steps = UNET.slice(1).map((b, i) => { const a = UNET[i]; return s('line', { x1: a.x + a.w + 3, y1: mid(a) + (i < 3 ? 24 : 0), x2: b.x - 5, y2: mid(b) + (i < 3 ? 0 : 24), class: 'edge ' + (i + 1 === n ? 'fwd' : '') }); });
      pic.replaceChildren(svg(480, 272, 'U-Net with encoder, bottleneck and decoder', s('g', { transform: 'translate(0 10)' }, skips, steps, UNET.map((b, i) => [s('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 3, class: 'node ' + (i === n ? 'back' : i < n ? 'fwd' : '') }), s('text', { x: clamp(b.x + b.w / 2, 42, 438), y: i % 6 ? b.y + b.h + 18 : 9, class: 'txt sm mid halo ' + (i === n ? 'back' : 'soft') }, b.t)]).flat(),
        s('text', { x: 70, y: 254, class: 'txt soft mid' }, 'encoder: what?'), s('text', { x: 408, y: 254, class: 'txt soft mid' }, 'decoder: where?'))));
      text.textContent = UNET[n].say;
    };
    const bar = stepper(UNET.length, show, { delay: 3600 });
    frame(root, 'Watch it: an image goes through U-Net', pic, text, bar, h('p', { class: 'meta' }, 'Height of a block = size of the image. Width of a block = number of channels. Dashed lines = skip connections. The sizes are an example.')); bar.go(0);
  });
})(globalThis.DL);
