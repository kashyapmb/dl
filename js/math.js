/* Pure maths used by the animations. No page access here, so it can be tested in Node. */
(function (DL) {
  const M = DL.math = {};

  M.rng = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  M.normal = (rand) => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  M.sum = (v) => v.reduce((a, b) => a + b, 0);
  M.mean = (v) => M.sum(v) / v.length;
  M.std = (v) => { const m = M.mean(v); return Math.sqrt(M.mean(v.map((x) => (x - m) ** 2))); };
  M.dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  M.transpose = (A) => A[0].map((_, j) => A.map((row) => row[j]));
  M.matmul = (A, B) => { const T = M.transpose(B); return A.map((row) => T.map((col) => M.dot(row, col))); };
  M.softmax = (z) => {
    const top = Math.max(...z), e = z.map((x) => Math.exp(x - top)), s = M.sum(e);
    return e.map((x) => x / s);
  };
  M.sigmoid = (z) => 1 / (1 + Math.exp(-z));

  /* f and its derivative d, both as functions of z */
  M.act = {
    sigmoid: { f: M.sigmoid, d: (z) => M.sigmoid(z) * (1 - M.sigmoid(z)) },
    tanh: { f: Math.tanh, d: (z) => 1 - Math.tanh(z) ** 2 },
    relu: { f: (z) => Math.max(0, z), d: (z) => (z > 0 ? 1 : 0) },
    leaky: { f: (z) => (z > 0 ? z : 0.1 * z), d: (z) => (z > 0 ? 1 : 0.1) },
    step: { f: (z) => (z >= 0 ? 1 : 0), d: () => 0 },
    identity: { f: (z) => z, d: () => 1 },
    sign: { f: Math.sign, d: () => 0 },
    elu: { f: (z) => (z >= 0 ? z : Math.exp(z) - 1), d: (z) => (z >= 0 ? 1 : Math.exp(z)) },
    softplus: { f: (z) => Math.log(1 + Math.exp(z)), d: M.sigmoid },
    softsign: { f: (z) => z / (1 + Math.abs(z)), d: (z) => 1 / (1 + Math.abs(z)) ** 2 },
    swish: { f: (z) => z * M.sigmoid(z), d: (z) => M.sigmoid(z) * (1 + z * (1 - M.sigmoid(z))) },
  };
  /* Loss of one error e, or of the probability p that the model gives to the true class */
  M.loss = {
    squared: (e) => e * e,
    absolute: Math.abs,
    huber: (e, delta = 1) => (Math.abs(e) <= delta ? 0.5 * e * e : delta * (Math.abs(e) - 0.5 * delta)),
    crossEntropy: (p) => -Math.log(p),
  };

  M.outSize = (n, k, stride = 1, pad = 0) => Math.floor((n + 2 * pad - k) / stride) + 1;
  M.pad = (img, p) => {
    const width = img[0].length + 2 * p, blank = () => Array(width).fill(0);
    return [...Array.from({ length: p }, blank),
      ...img.map((r) => [...Array(p).fill(0), ...r, ...Array(p).fill(0)]),
      ...Array.from({ length: p }, blank)];
  };
  const slide = (img, k, stride, cell) => {
    const rows = M.outSize(img.length, k, stride), cols = M.outSize(img[0].length, k, stride);
    return Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) =>
      cell(img.slice(i * stride, i * stride + k).map((r) => r.slice(j * stride, j * stride + k)))));
  };
  M.conv = (img, K, stride = 1, pad = 0) =>
    slide(M.pad(img, pad), K.length, stride, (patch) => M.sum(patch.map((r, i) => M.dot(r, K[i]))));
  M.pool = (img, k, stride, kind) =>
    slide(img, k, stride, (patch) => (kind === 'max' ? Math.max(...patch.flat()) : M.mean(patch.flat())));

  M.metrics = ({ tp, fp, fn, tn }) => {
    const div = (a, b) => (b ? a / b : 0), precision = div(tp, tp + fp), recall = div(tp, tp + fn);
    return { accuracy: div(tp + tn, tp + fp + fn + tn), precision, recall, fpr: div(fp, fp + tn),
      specificity: div(tn, tn + fp), f1: div(2 * precision * recall, precision + recall) };
  };

  /* The k closest points to q, the votes for the classes 0 and 1, and the distance of the last one */
  M.knn = (points, labels, q, k) => {
    const far = points.map((p, i) => [Math.hypot(p[0] - q[0], p[1] - q[1]), i]).sort((a, b) => a[0] - b[0]).slice(0, k), ones = M.sum(far.map(([, i]) => labels[i]));
    return { near: far.map(([, i]) => i), votes: [k - ones, ones], label: ones > k / 2 ? 1 : 0, radius: far[far.length - 1][0] };
  };
  /* Angle of the direction in which centred 2D points are spread the most */
  M.principalAngle = (points) => {
    const c = (i, j) => M.mean(points.map((p) => p[i] * p[j]));
    return 0.5 * Math.atan2(2 * c(0, 1), c(0, 0) - c(1, 1));
  };
  /* Boxes are [left, bottom, right, top] */
  M.overlap = (a, b) => [Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])), Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))];
  M.iou = (a, b) => {
    const [w, h] = M.overlap(a, b), area = (q) => (q[2] - q[0]) * (q[3] - q[1]);
    return (w * h) / (area(a) + area(b) - w * h);
  };
  /* Non-maximum suppression: one entry for each box that stays, with the boxes it deletes */
  M.nms = (boxes, scores, limit) => {
    let left = boxes.map((_, i) => i).sort((a, b) => scores[b] - scores[a]);
    const rounds = [];
    while (left.length) {
      const [keep, ...rest] = left, drop = rest.filter((i) => M.iou(boxes[keep], boxes[i]) > limit);
      rounds.push({ keep, drop }); left = rest.filter((i) => !drop.includes(i));
    }
    return rounds;
  };
  M.klNormal = (mu, sigma) => -0.5 * (1 + Math.log(sigma * sigma) - mu * mu - sigma * sigma);

  /* Solve Ax = b by Gaussian elimination with pivoting */
  M.solve = (A, b) => {
    const n = b.length, m = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
      [m[c], m[p]] = [m[p], m[c]];
      for (let r = 0; r < n; r++) {
        if (r === c) continue;
        const q = m[r][c] / m[c][c];
        for (let k = c; k <= n; k++) m[r][k] -= q * m[c][k];
      }
    }
    return m.map((r, i) => r[n] / r[i]);
  };
  /* Polynomial fit with an L2 penalty on every weight except the bias. x should be in [-1, 1]. */
  M.polyfit = (xs, ys, degree, lambda = 0) => {
    const X = xs.map((x) => Array.from({ length: degree + 1 }, (_, p) => x ** p)), T = M.transpose(X);
    const A = M.matmul(T, X).map((r, i) => r.map((v, j) => v + (i === j ? (i ? lambda : 0) + 1e-10 : 0)));
    return M.solve(A, T.map((r) => M.dot(r, ys)));
  };
  M.polyval = (w, x) => w.reduce((s, c, p) => s + c * x ** p, 0);

  M.attention = (E, masked) => {
    const scale = Math.sqrt(E[0].length);
    return E.map((q, i) => M.softmax(E.map((k, j) => (masked && j > i ? -Infinity : M.dot(q, k) / scale))));
  };
  M.posEnc = (pos, dim) => Array.from({ length: dim }, (_, i) => {
    const w = 1 / 10000 ** ((2 * Math.floor(i / 2)) / dim);
    return i % 2 ? Math.cos(pos * w) : Math.sin(pos * w);
  });

  /* Small fully connected network: hidden activation of your choice, one sigmoid output, cross-entropy loss */
  M.Net = class {
    constructor(sizes, activation, rand) {
      this.act = M.act[activation];
      this.W = []; this.b = [];
      for (let l = 1; l < sizes.length; l++) {
        const sd = Math.sqrt(2 / (sizes[l - 1] + sizes[l]));
        this.W.push(Array.from({ length: sizes[l] }, () => Array.from({ length: sizes[l - 1] }, () => sd * M.normal(rand))));
        this.b.push(Array(sizes[l]).fill(0));
      }
    }
    forward(x) {
      const zs = [], hs = [x];
      this.W.forEach((W, l) => {
        const z = W.map((row, j) => M.dot(row, hs[l]) + this.b[l][j]);
        const f = l === this.W.length - 1 ? M.sigmoid : this.act.f;
        zs.push(z); hs.push(z.map(f));
      });
      return { zs, hs, y: hs[hs.length - 1][0] };
    }
    loss(X, Y) {
      return M.mean(X.map((x, i) => { const p = Math.min(1 - 1e-9, Math.max(1e-9, this.forward(x).y)); return -(Y[i] * Math.log(p) + (1 - Y[i]) * Math.log(1 - p)); }));
    }
    gradients(X, Y) {
      const gW = this.W.map((W) => W.map((r) => r.map(() => 0))), gb = this.b.map((b) => b.map(() => 0));
      X.forEach((x, n) => {
        const { zs, hs, y } = this.forward(x);
        let delta = [y - Y[n]];
        for (let l = this.W.length - 1; l >= 0; l--) {
          delta.forEach((d, j) => {
            gb[l][j] += d / X.length;
            hs[l].forEach((h, k) => { gW[l][j][k] += (d * h) / X.length; });
          });
          if (l) delta = zs[l - 1].map((z, k) => M.sum(delta.map((d, j) => d * this.W[l][j][k])) * this.act.d(z));
        }
      });
      return { gW, gb };
    }
    step(X, Y, lr) {
      const { gW, gb } = this.gradients(X, Y);
      this.W = this.W.map((W, l) => W.map((r, j) => r.map((w, k) => w - lr * gW[l][j][k])));
      this.b = this.b.map((b, l) => b.map((v, j) => v - lr * gb[l][j]));
    }
  };

  M.dataset = (kind, n, rand) => {
    const X = [], Y = [];
    for (let i = 0; i < n; i++) {
      const label = i % 2;
      if (kind === 'ring') {
        const a = 2 * Math.PI * rand(), r = label ? 0.4 * Math.sqrt(rand()) : 0.65 + 0.3 * rand();
        X.push([r * Math.cos(a), r * Math.sin(a)]);
      } else if (kind === 'corners') {
        const sx = rand() < 0.5 ? -1 : 1, sy = label ? sx : -sx;
        X.push([sx * (0.12 + 0.75 * rand()), sy * (0.12 + 0.75 * rand())]);
      } else {
        const s = label ? 1 : -1;
        X.push([0.45 * s + 0.2 * M.normal(rand), 0.35 * s + 0.2 * M.normal(rand)]);
      }
      Y.push(label);
    }
    return { X, Y };
  };
})(globalThis.DL);
