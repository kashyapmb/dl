/* Trainer: regression, softmax, backpropagation and optimisation (lectures 04-1 to 06) */
(function (DL) {
  const R = String.raw, M = DL.math, { n, p, f, fp, pm, big, mat, col, vec, num, whole, choice } = DL.train;
  const relu = (z) => Math.max(0, z);

  DL.skill({ id: 'linreg-step', lesson: '04-1', name: 'One step of linear regression', minutes: 4, tip: 'Average the gradient over all samples. The slope of θ₁ has the extra factor x.', make(r) {
    const x = r.shuffle([1, 2, 3, 4]).slice(0, 2), y = [r.int(1, 8), r.int(1, 8)], a = r.step(0, 2, 0.5), b = r.step(0, 2, 0.5), al = r.pick([0.1, 0.05, 0.2]), e = x.map((v, i) => a + b * v - y[i]), g0 = M.mean(e), g1 = M.mean(e.map((v, i) => v * x[i]));
    return { d: { x, y, a, b, al }, q: R`<p>Model $\hat y = \theta_0+\theta_1x$, loss $L = \frac{1}{2m}\sum(\hat y-y)^2$, $\theta_0 = ${n(a)}$, $\theta_1 = ${n(b)}$, $\alpha = ${al}$. The samples $(x,y)$ are $(${x[0]},${y[0]})$ and $(${x[1]},${y[1]})$.</p>`,
      ask: [num(R`$\frac{\partial L}{\partial\theta_0}$`, g0), num(R`$\frac{\partial L}{\partial\theta_1}$`, g1), num(R`New $\theta_0$`, a - al * g0, 3), num(R`New $\theta_1$`, b - al * g1, 3)],
      steps: [R`Predictions: $${n(a + b * x[0])}$ and $${n(a + b * x[1])}$. Errors $\hat y-y$: $${n(e[0])}$ and $${n(e[1])}$.`, R`$\frac{\partial L}{\partial\theta_0} = \frac{${p(e[0])}+${p(e[1])}}{2} = ${n(g0)}$`, R`$\frac{\partial L}{\partial\theta_1} = \frac{${p(e[0])}\cdot${x[0]}+${p(e[1])}\cdot${x[1]}}{2} = ${n(g1)}$`, R`$\theta_0 = ${n(a)}-${al}\cdot${p(g0)} = ${n(a - al * g0)}$, $\theta_1 = ${n(b)}-${al}\cdot${p(g1)} = ${n(b - al * g1)}$`] };
  } });

  DL.skill({ id: 'normal-eq', lesson: '04-1', name: 'Normal equations', minutes: 6, tip: 'Do not forget the column of ones in X. It belongs to θ₀.', make(r) {
    const x = r.pick([[0, 1, 2], [1, 2, 3], [-1, 0, 1], [0, 1, 3], [0, 2, 4]]), y = x.map(() => r.int(-1, 7)), X = x.map((v) => [1, v]), A = M.matmul(M.transpose(X), X), b = M.transpose(X).map((row) => M.dot(row, y)), t = M.solve(A, b), det = A[0][0] * A[1][1] - A[0][1] ** 2;
    return { d: { x, y }, q: R`<p>Fit $\hat y = \theta_0+\theta_1x$ to the points ${x.map((v, i) => `$(${v}, ${y[i]})$`).join(', ')} with the normal equations.</p>`,
      ask: [whole(R`$\det(X^TX)$`, det), num(R`$\theta_0$`, t[0]), num(R`$\theta_1$`, t[1])],
      steps: [R`$X = ${mat(X)}$, $X^TX = ${mat(A)}$, $X^Ty = ${col(b)}$`, R`$\det(X^TX) = ${A[0][0]}\cdot${A[1][1]}-${p(A[0][1])}^2 = ${det}$`, R`$(X^TX)^{-1} = \frac{1}{${det}}${mat([[A[1][1], -A[0][1]], [-A[0][1], A[0][0]]])}$`, R`$\theta = \frac{1}{${det}}${col([A[1][1] * b[0] - A[0][1] * b[1], -A[0][1] * b[0] + A[0][0] * b[1]])}$, so $\theta_0 = ${f(t[0], 2)}$ and $\theta_1 = ${f(t[1], 2)}$`] };
  } });

  DL.skill({ id: 'logistic', lesson: '04-1', name: 'Logistic regression: prediction and loss', minutes: 3, tip: 'For y = 1 only −ln(ŷ) is left, for y = 0 only −ln(1 − ŷ).', make(r) {
    const { w, x, b, z } = r.until(() => { const w = [r.not0(-2, 2, 0.5), r.not0(-2, 2, 0.5)], x = [r.int(-2, 3), r.int(-2, 3)], b = r.step(-1, 1, 0.5); return { w, x, b, z: M.dot(w, x) + b }; }, (v) => Math.abs(v.z) <= 3 && v.z !== 0), y = r.int(0, 1), s = M.sigmoid(z), L = y ? -Math.log(s) : -Math.log(1 - s);
    return { d: { w, x, b, y }, q: R`<p>Logistic regression with $w = ${vec(w)}^T$ and $b = ${n(b)}$. The sample is $x = ${vec(x)}^T$ with the truth $y = ${y}$.</p>`,
      ask: [num('$z$', z), num(R`$\hat y$`, s, 3), whole('Predicted class (limit 0.5)', s >= 0.5 ? 1 : 0), num('Loss (natural log)', L, 3)],
      steps: [R`$z = ${p(w[0])}\cdot${p(x[0])}+${p(w[1])}\cdot${p(x[1])} ${pm(b)} = ${n(z)}$`, R`$\hat y = \frac{1}{1+e^{${n(-z)}}} = ${f(s)}$, so the model says class ${s >= 0.5 ? 1 : 0}.`, y ? R`$L = -\ln\hat y = -\ln ${f(s)} = ${f(L)}$` : R`$L = -\ln(1-\hat y) = -\ln ${f(1 - s)} = ${f(L)}$`] };
  } });

  DL.skill({ id: 'logistic-step', lesson: '04-1', name: 'Logistic regression: one update', minutes: 4, tip: 'The gradient is simply (ŷ − y) · x. The slope of the sigmoid cancels out.', make(r) {
    const { w, x, b } = r.until(() => ({ w: [r.step(-1, 1, 0.5), r.step(-1, 1, 0.5)], x: [r.not0(-2, 3), r.not0(-2, 3)], b: r.step(-0.5, 0.5, 0.5) }), (v) => Math.abs(M.dot(v.w, v.x) + v.b) <= 3), y = r.int(0, 1), al = r.pick([0.1, 0.5, 1]), z = M.dot(w, x) + b, e = M.sigmoid(z) - y;
    return { d: { w, x, b, y, al }, q: R`<p>One sample $x = ${vec(x)}^T$ with $y = ${y}$. The parameters are $w = ${vec(w)}^T$, $b = ${n(b)}$ and $\alpha = ${al}$. The loss is binary cross-entropy.</p>`,
      ask: [num(R`$\hat y-y$`, e, 3), num(R`$\frac{\partial L}{\partial w_1}$`, e * x[0], 3), num('New $w_1$', w[0] - al * e * x[0], 3), num('New $w_2$', w[1] - al * e * x[1], 3), num('New $b$', b - al * e, 3)],
      steps: [R`$z = ${n(z)}$, $\hat y = \sigma(${n(z)}) = ${f(e + y)}$, $\hat y-y = ${f(e)}$`, R`$\frac{\partial L}{\partial w} = (\hat y-y)\,x = ${vec([f(e * x[0]), f(e * x[1])])}^T$, $\frac{\partial L}{\partial b} = ${f(e)}$`, R`$w = ${vec(w)}^T-${al}\cdot${vec([f(e * x[0]), f(e * x[1])])}^T = ${vec([f(w[0] - al * e * x[0]), f(w[1] - al * e * x[1])])}^T$`, R`$b = ${n(b)}-${al}\cdot${fp(e)} = ${f(b - al * e)}$`] };
  } });

  DL.skill({ id: 'softmax', lesson: '04-2', name: 'Softmax and cross-entropy', minutes: 4, tip: 'Check that your probabilities add up to 1. Then take −ln of the one for the true class.', make(r) {
    const z = r.until(() => [r.step(-2, 3, 0.5), r.step(-2, 3, 0.5), r.step(-2, 3, 0.5)], (v) => new Set(v).size === 3), t = r.int(0, 2), y = M.softmax(z), e = z.map(Math.exp);
    return { d: { z, t }, q: R`<p>The scores are $z = ${vec(z)}^T$. Class ${t + 1} is correct.</p>`, ask: [...y.map((v, i) => num(R`$\hat y_${i + 1}$`, v, 3)), num('Loss', -Math.log(y[t]), 3), num(R`$\frac{\partial L}{\partial z_${t + 1}}$`, y[t] - 1, 3)],
      steps: [R`$e^z = ${vec(e.map((v) => f(v)))}^T$, the sum is $${f(M.sum(e))}$`, R`$\hat y = ${vec(y.map((v) => f(v)))}^T$`, R`$L = -\ln\hat y_${t + 1} = -\ln ${f(y[t])} = ${f(-Math.log(y[t]))}$`, R`$\frac{\partial L}{\partial z} = \hat y-y = ${vec(y.map((v, i) => f(v - (i === t ? 1 : 0))))}^T$`] };
  } });

  DL.skill({ id: 'batch-loss', lesson: '04-2', name: 'Cross-entropy of a batch', minutes: 2, tip: 'Only the probability of the true class counts. Average at the end.', make(r) {
    const P = Array.from({ length: 3 }, () => { const a = r.step(0.1, 0.8, 0.05), b = r.step(0.05, 0.9 - a, 0.05); return [a, b, +(1 - a - b).toFixed(2)]; }), t = P.map(() => r.int(0, 2)), q = P.map((row, i) => row[t[i]]), L = M.mean(q.map((v) => -Math.log(v))), ok = P.filter((row, i) => row.every((v, j) => j === t[i] || v < row[t[i]])).length;
    return { d: { P, t }, q: R`<p>Three samples (rows) and their predicted probabilities $\hat Y = ${mat(P)}$. The true classes are ${t.map((v) => v + 1).join(', ')}.</p>`, ask: [num('Cross-entropy loss', L, 3), num('Accuracy', ok / 3)],
      steps: [`Probabilities of the true classes: ${q.join(', ')}.`, R`$L = -\frac13(${q.map((v) => R`\ln ${v}`).join(' + ')}) = ${f(L)}$`, `The largest value is at the true class in ${ok} of 3 rows: accuracy ${f(ok / 3, 2)}.`] };
  } });

  DL.skill({ id: 'softmax-step', lesson: '04-2', name: 'Softmax regression: gradient of W', minutes: 6, tip: 'The gradient has the shape of W: features in the rows, classes in the columns.', make(r) {
    const x = [r.not0(-2, 3), r.int(1, 3)], y = r.pick([[0.7, 0.2, 0.1], [0.5, 0.3, 0.2], [0.6, 0.3, 0.1], [0.1, 0.8, 0.1], [0.2, 0.3, 0.5], [0.25, 0.25, 0.5]]), t = r.int(0, 2), d = y.map((v, i) => +(v - (i === t ? 1 : 0)).toFixed(4)), G = x.map((v) => d.map((e) => v * e)), w = r.step(-1, 1, 0.1), al = r.pick([0.1, 0.5]);
    return { d: { x, y, t, w, al }, q: R`<p>Softmax regression with $x = ${vec(x)}^T$ gives $\hat y = ${vec(y)}^T$. Class ${t + 1} is correct. The weight $w_{1${t + 1}}$ is $${n(w)}$ and $\alpha = ${al}$. ($w_{ij}$ goes from feature $i$ to class $j$.)</p>`,
      ask: [num(R`$\frac{\partial L}{\partial b_1}$`, d[0]), num(R`$\frac{\partial L}{\partial w_{1${t + 1}}}$`, G[0][t]), num(R`$\frac{\partial L}{\partial w_{2${t === 2 ? 1 : 3}}}$`, G[1][t === 2 ? 0 : 2]), num(`New $w_{1${t + 1}}$`, w - al * G[0][t], 3)],
      steps: [R`$\frac{\partial L}{\partial b} = \hat y-y = ${vec(d)}^T$`, R`$\frac{\partial L}{\partial W} = x\,(\hat y-y)^T = ${mat(G)}$`, R`$w_{1${t + 1}} = ${n(w)}-${al}\cdot${p(G[0][t])} = ${n(w - al * G[0][t])}$`] };
  } });

  DL.skill({ id: 'entropy', lesson: '04-2', name: 'Entropy, cross-entropy and KL', minutes: 4, tip: 'Cross-entropy = entropy + KL. With two of the three you can check the third.', make(r) {
    const list = [[0.5, 0.5], [0.75, 0.25], [0.9, 0.1], [0.6, 0.4], [0.2, 0.8], [0.3, 0.7]], [P, Q] = r.shuffle(list), H = -M.sum(P.map((v) => v * Math.log(v))), C = -M.sum(P.map((v, i) => v * Math.log(Q[i])));
    return { d: { P, Q }, q: R`<p>True distribution $p = ${vec(P)}$, model $q = ${vec(Q)}$. Use the natural log.</p>`, ask: [num('Entropy $H(p)$', H, 3), num('Cross-entropy $H(p,q)$', C, 3), num(R`$KL(p\|q)$`, C - H, 3)],
      steps: [R`$H(p) = -(${P.map((v) => R`${v}\ln ${v}`).join('+')}) = ${f(H)}$`, R`$H(p,q) = -(${P.map((v, i) => R`${v}\ln ${Q[i]}`).join('+')}) = ${f(C)}$`, R`$KL = H(p,q)-H(p) = ${f(C - H)}$`] };
  } });

  DL.skill({ id: 'params', lesson: '05', name: 'Count the parameters of a network', minutes: 2, tip: 'Every neuron after the input has one bias.', make(r) {
    const s = r.pick([() => [r.pick([784, 100, 64, 3072]), r.pick([32, 64, 128, 50]), 10], () => [r.int(3, 12), r.int(4, 16), r.int(3, 10), r.int(1, 5)], () => [r.int(5, 20), r.pick([10, 20, 30]), r.pick([5, 10]), r.int(2, 4)]])(), parts = s.slice(1).map((v, i) => s[i] * v + v);
    return { d: { s }, q: `<p>A fully connected network has the layer sizes ${s.map(big).join(' → ').replace(/\{,\}/g, ',')}, with biases.</p>`, ask: [whole('Parameters between input and first hidden layer', parts[0]), whole('Biases in the whole network', M.sum(s.slice(1))), whole('All parameters', M.sum(parts))],
      steps: [...parts.map((v, i) => R`Layer ${i + 1}: $${big(s[i])}\cdot${s[i + 1]}+${s[i + 1]} = ${big(v)}$`), R`Together: $${big(M.sum(parts))}$`] };
  } });

  DL.skill({ id: 'activation', lesson: '05', name: 'Activation functions and slopes', minutes: 2, tip: 'You can write the slopes of sigmoid and tanh with their own output: σ(1 − σ) and 1 − tanh².', make(r) {
    const z = r.not0(-3, 3, 0.5), s = M.sigmoid(z), t = Math.tanh(z);
    return { d: { z }, q: R`<p>A neuron has $z = ${n(z)}$. Leaky ReLU uses the slope 0.01 for negative $z$.</p>`, ask: [num('Sigmoid', s, 3), num('Slope of the sigmoid', s * (1 - s), 3), num('tanh', t, 3), num('Slope of tanh', 1 - t * t, 3), num('Leaky ReLU', z > 0 ? z : 0.01 * z, 3), whole('Slope of ReLU', z > 0 ? 1 : 0)],
      steps: [R`$\sigma(${n(z)}) = \frac{1}{1+e^{${n(-z)}}} = ${f(s)}$, slope $${f(s)}\cdot${f(1 - s)} = ${f(s * (1 - s))}$`, R`$\tanh(${n(z)}) = ${f(t)}$, slope $1-${fp(t)}^2 = ${f(1 - t * t)}$`, R`Leaky ReLU: $\max(0.01z, z) = ${n(z > 0 ? z : 0.01 * z)}$. The slope of ReLU is ${z > 0 ? '1, because $z > 0$' : '0, because $z < 0$'}.`] };
  } });

  const small = (r) => r.until(() => ({ x: [r.not0(-2, 3), r.not0(-2, 3)], W: [[r.not0(-0.8, 0.8, 0.1), r.not0(-0.8, 0.8, 0.1)], [r.not0(-0.8, 0.8, 0.1), r.not0(-0.8, 0.8, 0.1)]], b: [r.step(-0.2, 0.4, 0.1), r.step(-0.2, 0.4, 0.1)], v: [r.not0(-1, 1, 0.1), r.not0(-1, 1, 0.1)], c: r.step(-0.2, 0.3, 0.1), y: r.int(0, 3) }), ({ x, W, b }) => { const z = [0, 1].map((j) => x[0] * W[0][j] + x[1] * W[1][j] + b[j]); return Math.max(...z) > 0.15 && z.every((v) => Math.abs(v) > 0.05); });
  const run = ({ x, W, b, v, c, y }) => { const z = [0, 1].map((j) => x[0] * W[0][j] + x[1] * W[1][j] + b[j]), h = z.map(relu), out = M.dot(v, h) + c, d2 = out - y, d1 = v.map((w, j) => (z[j] > 0 ? w * d2 : 0)); return { z, h, out, L: 0.5 * d2 * d2, d2, d1 }; };
  const netText = ({ x, W, b, v, c, y }) => R`<p>$x = ${vec(x)}^T$, $W^{(1)} = ${mat(W)}$, $b^{(1)} = ${vec(b)}^T$, $W^{(2)} = ${vec(v)}^T$, $b^{(2)} = ${n(c)}$, $y = ${y}$. ReLU in the hidden layer, identity at the output, $L = \frac12(\hat y-y)^2$ and $z^{(1)} = W^{(1)T}x+b^{(1)}$.</p>`;
  const zLine = ({ x, W, b }, z) => [0, 1].map((j) => R`$z^{(1)}_${j + 1} = ${p(x[0])}\cdot${p(W[0][j])}+${p(x[1])}\cdot${p(W[1][j])} ${pm(b[j])} = ${n(z[j])}$`).join(', ');

  DL.skill({ id: 'forward', lesson: '05', name: 'Forward pass by hand', minutes: 4, tip: 'The weights of hidden neuron 1 are in column 1 of W⁽¹⁾.', make(r) {
    const k = small(r), o = run(k);
    return { d: k, q: netText(k), ask: [num('$h^{(1)}_1$', o.h[0], 3), num('$h^{(1)}_2$', o.h[1], 3), num(R`$\hat y$`, o.out, 3), num('$L$', o.L, 3)],
      steps: [zLine(k, o.z), R`ReLU: $h^{(1)} = ${vec(o.h)}^T$`, R`$\hat y = ${p(k.v[0])}\cdot${p(o.h[0])}+${p(k.v[1])}\cdot${p(o.h[1])} ${pm(k.c)} = ${n(o.out)}$`, R`$L = \frac12(${n(o.out)}-${k.y})^2 = ${f(o.L)}$`] };
  } });

  DL.skill({ id: 'backward', lesson: '05', name: 'Backward pass by hand (ReLU)', minutes: 8, tip: 'If z ≤ 0, ReLU has the slope 0. No error goes back through this neuron.', make(r) {
    const k = small(r), o = run(k), al = r.pick([0.1, 0.2]), i = r.int(0, 1), j = o.z[0] > 0 && o.z[1] > 0 ? r.int(0, 1) : o.z[0] > 0 ? 0 : 1, g = k.x[i] * o.d1[j];
    return { d: { ...k, al, i, j }, q: netText(k) + R`<p>Do the forward pass, then the backward pass and one update of $w^{(1)}_{${i + 1}${j + 1}}$ with $\alpha = ${al}$.</p>`,
      ask: [num(R`$\delta^{(2)}$`, o.d2, 3), num(R`$\frac{\partial L}{\partial w^{(2)}_{${j + 1}}}$`, o.h[j] * o.d2, 3), num(R`$\delta^{(1)}_1$`, o.d1[0], 3), num(R`$\delta^{(1)}_2$`, o.d1[1], 3), num(R`$\frac{\partial L}{\partial w^{(1)}_{${i + 1}${j + 1}}}$`, g, 3), num(`New $w^{(1)}_{${i + 1}${j + 1}}$`, k.W[i][j] - al * g, 3)],
      steps: [`${zLine(k, o.z)}, so $h^{(1)} = ${vec(o.h)}^T$`, R`$\hat y = ${n(o.out)}$, $\delta^{(2)} = \hat y-y = ${n(o.d2)}$`, R`$\frac{\partial L}{\partial W^{(2)}} = h^{(1)}\delta^{(2)} = ${vec(o.h.map((v) => v * o.d2))}^T$, $\frac{\partial L}{\partial b^{(2)}} = ${n(o.d2)}$`, R`$\delta^{(1)} = W^{(2)}\delta^{(2)}\odot f'(z^{(1)}) = ${vec(k.v.map((w) => w * o.d2))}^T\odot${vec(o.z.map((v) => (v > 0 ? 1 : 0)))}^T = ${vec(o.d1)}^T$`, R`$\frac{\partial L}{\partial W^{(1)}} = x\,\delta^{(1)T} = ${mat(k.x.map((a) => o.d1.map((e) => a * e)))}$`, R`New $w^{(1)}_{${i + 1}${j + 1}} = ${n(k.W[i][j])}-${al}\cdot${p(g)} = ${f(k.W[i][j] - al * g)}$`] };
  } });

  DL.skill({ id: 'backward-sigmoid', lesson: '05', name: 'Backward pass through sigmoids', minutes: 6, tip: 'Every sigmoid on the way back brings the factor h(1 − h).', make(r) {
    const x = r.not0(-2, 2), w1 = r.not0(-1, 1, 0.5), w2 = r.not0(-2, 2, 0.5), b1 = r.step(-0.5, 0.5, 0.5), y = r.int(0, 1), s = M.sigmoid, h = s(w1 * x + b1), o = s(w2 * h), d2 = (o - y) * o * (1 - o), d1 = w2 * d2 * h * (1 - h);
    return { d: { x, w1, w2, b1, y }, q: R`<p>One hidden neuron and one output neuron, both with a sigmoid: $h = \sigma(w_1x+b_1)$, $\hat y = \sigma(w_2h)$, $L = \frac12(\hat y-y)^2$. The numbers are $x = ${x}$, $w_1 = ${n(w1)}$, $b_1 = ${n(b1)}$, $w_2 = ${n(w2)}$, $y = ${y}$.</p>`,
      ask: [num('$h$', h, 3), num(R`$\hat y$`, o, 3), num(R`$\delta^{(2)}$`, d2, 3), num(R`$\frac{\partial L}{\partial w_2}$`, d2 * h, 3), num(R`$\delta^{(1)}$`, d1, 4), num(R`$\frac{\partial L}{\partial w_1}$`, d1 * x, 4)],
      steps: [R`$h = \sigma(${n(w1 * x + b1)}) = ${f(h)}$, $\hat y = \sigma(${f(w2 * h)}) = ${f(o)}$`, R`$\delta^{(2)} = (\hat y-y)\,\hat y(1-\hat y) = ${fp(o - y)}\cdot${f(o)}\cdot${f(1 - o)} = ${f(d2, 4)}$`, R`$\frac{\partial L}{\partial w_2} = h\,\delta^{(2)} = ${f(d2 * h, 4)}$`, R`$\delta^{(1)} = w_2\,\delta^{(2)}\,h(1-h) = ${p(w2)}\cdot${fp(d2, 4)}\cdot${f(h * (1 - h))} = ${f(d1, 4)}$`, R`$\frac{\partial L}{\partial w_1} = x\,\delta^{(1)} = ${f(d1 * x, 4)}$`] };
  } });

  DL.skill({ id: 'backward-softmax', lesson: '05', name: 'Backward pass with softmax', minutes: 6, tip: 'With softmax and cross-entropy the output error is ŷ − y. Do not multiply by another slope.', make(r) {
    const h = [r.step(0.5, 2, 0.5), r.step(0.5, 2, 0.5)], W = [[r.not0(-1, 1, 0.5), r.not0(-1, 1, 0.5)], [r.not0(-1, 1, 0.5), r.not0(-1, 1, 0.5)]], t = r.int(0, 1), z = [0, 1].map((j) => h[0] * W[0][j] + h[1] * W[1][j]), y = M.softmax(z), d = y.map((v, i) => v - (i === t ? 1 : 0)), d1 = W.map((row) => M.dot(row, d));
    return { d: { h, W, t }, q: R`<p>A hidden ReLU layer gives $h = ${vec(h)}^T$ (both $z > 0$). The output layer has $W^{(2)} = ${mat(W)}$ and no bias, then softmax and cross-entropy. Class ${t + 1} is correct.</p>`,
      ask: [num(R`$\hat y_1$`, y[0], 3), num('$L$', -Math.log(y[t]), 3), num(R`$\delta^{(2)}_1$`, d[0], 3), num(R`$\frac{\partial L}{\partial w^{(2)}_{11}}$`, h[0] * d[0], 3), num(R`$\delta^{(1)}_1$`, d1[0], 3), num(R`$\delta^{(1)}_2$`, d1[1], 3)],
      steps: [R`$z^{(2)} = W^{(2)T}h = ${vec(z)}^T$, $\hat y = ${vec(y.map((v) => f(v)))}^T$`, R`$L = -\ln ${f(y[t])} = ${f(-Math.log(y[t]))}$`, R`$\delta^{(2)} = \hat y-y = ${vec(d.map((v) => f(v)))}^T$`, R`$\frac{\partial L}{\partial W^{(2)}} = h\,\delta^{(2)T} = ${mat(h.map((a) => d.map((e) => f(a * e))))}$`, R`$\delta^{(1)} = W^{(2)}\delta^{(2)} = ${vec(d1.map((v) => f(v)))}^T$ (the slope of ReLU is 1 here)`] };
  } });

  DL.skill({ id: 'batch-shapes', lesson: '05', name: 'Shapes in a batch', minutes: 3, tip: 'A gradient always has the shape of the parameter that it changes.', make(r) {
    const [i, a, o] = r.until(() => [r.int(3, 20), r.int(4, 30), r.int(2, 10)], (v) => new Set(v).size === 3), m = r.pick([16, 32, 64, 128]);
    return { d: { i, a, o, m }, q: R`<p>A batch $X$ has ${m} samples (rows) with ${i} features. The network has ${a} hidden neurons and ${o} outputs: $Z^{(1)} = XW^{(1)}+b^{(1)}$, $H = f(Z^{(1)})$, $Z^{(2)} = HW^{(2)}+b^{(2)}$.</p>`,
      ask: [whole('Rows of $W^{(1)}$', i), whole('Columns of $W^{(1)}$', a), whole('Rows of $Z^{(2)}$', m), whole('Columns of $Z^{(2)}$', o), whole(R`Rows of $\frac{\partial L}{\partial W^{(2)}}$`, a)],
      steps: [R`$W^{(1)}$ is $${i}\times${a}$ and $H$ is $(${m}\times${i})(${i}\times${a}) = ${m}\times${a}$.`, R`$W^{(2)}$ is $${a}\times${o}$ and $Z^{(2)}$ is $(${m}\times${a})(${a}\times${o}) = ${m}\times${o}$.`, R`$\frac{\partial L}{\partial W^{(2)}} = \frac1mH^T\Delta$ is $(${a}\times${m})(${m}\times${o}) = ${a}\times${o}$, the same shape as $W^{(2)}$.`] };
  } });

  DL.skill({ id: 'output-layer', lesson: '05', name: 'Which output and which loss?', minutes: 2, tip: 'Exactly one class: softmax. Several classes at once: one sigmoid for each class. A number: no activation.', make(r) {
    const act = ['Identity', 'Sigmoid', 'Softmax'], loss = ['Squared error', 'Binary cross-entropy', 'Cross-entropy (categorical)'];
    const [text, k, why] = r.pick([['Predict the price of a flat in euros.', 0, 'The answer is any number.'], ['Decide if an email is spam or not.', 1, 'There are two classes, so one probability is enough.'], ['Find all topics of a news article. An article can have several topics at the same time.', 1, 'Multi-label: every topic is its own yes/no question.'], ['Read a handwritten digit from 0 to 9.', 2, 'Exactly one of ten classes is correct.'], ['Predict the temperature of tomorrow.', 0, 'The answer is any number.'], ['Decide which one of 5 bird species is in the photo.', 2, 'Exactly one of five classes is correct.'], ['Decide if a scan shows a tumour.', 1, 'Yes or no: one probability.'], ['A photo can show a dog, a cat and a car together. Say for each of them if it is there.', 1, 'Multi-label: every object is its own yes/no question.']]);
    return { d: { k }, q: `<p>${text}</p>`, ask: [choice('Activation at the output', act, k), choice('Loss function', loss, k)], steps: [why, `So use <b>${act[k].toLowerCase()}</b> with <b>${loss[k].toLowerCase()}</b>.`] };
  } });

  DL.skill({ id: 'updates', lesson: '06', name: 'Count updates and batches', minutes: 2, tip: 'Round up. The last, smaller batch also gives one update.', make(r) {
    const m = r.pick([1000, 5000, 12000, 50000, 60000, 1500, 8000]), b = r.pick([32, 64, 128, 256, 100]), e = r.pick([5, 10, 20, 30]), u = Math.ceil(m / b), last = m - (u - 1) * b;
    return { d: { m, b, e }, q: `<p>${String(m).replace(/\B(?=(\d{3})+$)/g, ',')} training samples, batch size ${b}, ${e} epochs.</p>`, ask: [whole('Updates in one epoch', u), whole('Samples in the last batch', last), whole('Updates in total', u * e)],
      steps: [R`$\lceil\frac{${m}}{${b}}\rceil = \lceil${n(m / b)}\rceil = ${u}$ updates in each epoch`, R`Last batch: $${m}-${u - 1}\cdot${b} = ${last}$ samples`, R`Total: $${u}\cdot${e} = ${big(u * e)}$ updates`] };
  } });

  DL.skill({ id: 'momentum', lesson: '06', name: 'Gradient descent with momentum', minutes: 4, tip: 'In the second step, β multiplies the last update z₁, not the last gradient.', make(r) {
    const a = r.pick([1, 2, 4]), x0 = r.not0(-4, 4), al = r.pick([0.1, 0.2, 0.25]), be = r.pick([0.5, 0.9, 0.8]), g = (x) => a * x, z1 = -al * g(x0), x1 = x0 + z1, z2 = be * z1 - al * g(x1), x2 = x1 + z2;
    return { d: { a, x0, al, be }, q: R`<p>$f(x) = ${a === 2 ? '' : a === 4 ? '2' : R`\frac12`}x^2$, $x_0 = ${x0}$, $\alpha = ${al}$, $\beta = ${be}$, $z_0 = 0$. Use $z_k = \beta z_{k-1}-\alpha f'(x_{k-1})$ and $x_k = x_{k-1}+z_k$.</p>`,
      ask: [num('$x_1$', x1, 3), num('$z_2$', z2, 3), num('$x_2$', x2, 3)],
      steps: [R`$f'(x) = ${a === 1 ? '' : a}x$`, R`$z_1 = 0-${al}\cdot${p(g(x0))} = ${n(z1)}$, $x_1 = ${n(x1)}$`, R`$z_2 = ${be}\cdot${p(z1)}-${al}\cdot${p(g(x1))} = ${n(z2)}$`, R`$x_2 = ${n(x1)}+${p(z2)} = ${n(x2)}$`] };
  } });

  DL.skill({ id: 'sgd', lesson: '06', name: 'Batch, SGD and mini-batch', minutes: 5, tip: 'Divide by the number of samples in this batch, not by the size of the whole data set.', make(r) {
    const X = r.shuffle([1, 2, 3, 4]).slice(0, 3), Y = X.map(() => r.int(0, 8)), th = r.step(0, 2, 0.5), al = r.pick([0.1, 0.05]), g = X.map((x, i) => (th * x - Y[i]) * x), k = r.int(0, 2), B = [0, 1, 2].filter((i) => i !== k), up = (v) => th - al * v;
    return { d: { X, Y, th, al, k }, q: R`<p>Model $\hat y = \theta x$, loss of one sample $\frac12(\theta x-y)^2$, $\theta = ${n(th)}$, $\alpha = ${al}$. The samples $(x,y)$ are ${X.map((x, i) => `$(${x},${Y[i]})$`).join(', ')}. Calculate the new $\theta$ after one update.</p>`,
      ask: [num('Batch gradient descent', up(M.mean(g)), 3), num(`SGD with sample ${k + 1}`, up(g[k]), 3), num(`Mini-batch with samples ${B.map((i) => i + 1).join(' and ')}`, up((g[B[0]] + g[B[1]]) / 2), 3)],
      steps: [R`Gradient of each sample $(\theta x-y)x$: $${vec(g)}$`, R`Batch: average $${f(M.mean(g))}$, $\theta = ${n(th)}-${al}\cdot${fp(M.mean(g))} = ${f(up(M.mean(g)))}$`, R`SGD: $\theta = ${n(th)}-${al}\cdot${p(g[k])} = ${f(up(g[k]))}$`, R`Mini-batch: average $${n((g[B[0]] + g[B[1]]) / 2)}$, $\theta = ${f(up((g[B[0]] + g[B[1]]) / 2))}$`] };
  } });
})(globalThis.DL);
