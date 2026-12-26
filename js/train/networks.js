/* Trainer: initialisation, regularisation and architectures (lectures 07-1 to 08-3) */
(function (DL) {
  const R = String.raw, M = DL.math, { n, p, f, fp, pm, big, mat, col, vec, num, whole, choice } = DL.train;
  const tanh = Math.tanh;

  DL.skill({ id: 'init', lesson: '07-1', name: 'Xavier and He initialisation', minutes: 2, tip: 'He looks only at the inputs of the layer. Xavier uses inputs plus outputs.', make(r) {
    const a = r.pick([50, 100, 128, 200, 256, 300, 512]), b = r.pick([10, 50, 64, 100, 128, 200]), k = r.int(0, 1), v = k ? 2 / (a + b) : 2 / a, names = ['He', 'Xavier'];
    return { d: { a, b, k }, q: `<p>A layer has ${a} inputs and ${b} neurons with <b>${k ? 'tanh' : 'ReLU'}</b>.</p>`, ask: [choice('Which initialisation fits?', names, k), num('Variance of the weights', v, 5), num('σ for a normal distribution', Math.sqrt(v), 4), num('Limit r for a uniform distribution [−r, r]', Math.sqrt(3 * v), 4)],
      steps: [k ? 'tanh is symmetric around 0: use <b>Xavier</b>.' : 'ReLU sets about half of the values to 0: use <b>He</b>.', R`$\mathrm{Var}(W) = ${k ? R`\frac{2}{${a}+${b}}` : R`\frac{2}{${a}}`} = ${f(v, 5)}$, $\sigma = \sqrt{${f(v, 5)}} = ${f(Math.sqrt(v), 4)}$`, R`Uniform: $\frac{r^2}{3} = \mathrm{Var}(W)$, so $r = \sqrt{3\cdot${f(v, 5)}} = ${f(Math.sqrt(3 * v), 4)}$`] };
  } });

  DL.skill({ id: 'signal', lesson: '07-1', name: 'Does the signal shrink or explode?', minutes: 3, tip: 'One layer multiplies the variance by n · Var(w). Over L layers this number gets the power L.', make(r) {
    const a = r.pick([100, 200, 400, 50]), k = r.pick([0.5, 0.25, 1, 2, 1.5]), v = k / a, L = r.int(3, 6), out = k ** L, names = ['It shrinks (vanishing)', 'It keeps its size', 'It grows (exploding)'];
    return { d: { a, v, L }, q: R`<p>Every layer has ${a} inputs. The weights are independent, with mean 0 and variance ${n(v)}. There is no activation function and no bias. The input has mean 0 and variance 1.</p>`, ask: [num('Variance after one layer', k, 3), num(`Variance after ${L} layers`, out, 3), choice('What happens to the signal?', names, k < 1 ? 0 : k > 1 ? 2 : 1), num('Weight variance that keeps the size', 1 / a, 4)],
      steps: [R`$\mathrm{Var}(z) = n\cdot\mathrm{Var}(w)\cdot\mathrm{Var}(x) = ${a}\cdot${n(v)}\cdot1 = ${n(k)}$`, R`After ${L} layers: $${n(k)}^{${L}} = ${f(out)}$`, R`To keep the size we need $n\cdot\mathrm{Var}(w) = 1$, so $\mathrm{Var}(w) = \frac{1}{${a}} = ${n(1 / a)}$.`] };
  } });

  DL.skill({ id: 'batchnorm', lesson: '07-1', name: 'Batch normalisation by hand', minutes: 4, tip: 'Divide by the number of samples for σ. Then do not forget γ and β.', make(r) {
    const z = r.until(() => Array.from({ length: 4 }, () => r.int(-4, 9)), (v) => new Set(v).size >= 3 && M.sum(v) % 2 === 0), g = r.pick([2, 0.5, 3, 1.5]), b = r.not0(-2, 3), i = r.int(0, 3), mu = M.mean(z), sd = M.std(z), y = (z[i] - mu) / sd;
    return { d: { z, g, b, i }, q: R`<p>One neuron has the values $z = ${vec(z)}$ in a mini-batch of 4. Batch norm has $\gamma = ${g}$ and $\beta = ${b}$. Leave out the small $\varepsilon$.</p>`, ask: [num('Mean μ', mu), num('Standard deviation σ', sd, 3), num(`Normalised value of ${n(z[i])}`, y, 3), num('Output for this value', g * y + b, 3)],
      steps: [R`$\mu = \frac{${M.sum(z)}}{4} = ${n(mu)}$`, R`$\sigma = \sqrt{\frac{${z.map((v) => n((v - mu) ** 2)).join('+')}}{4}} = ${f(sd)}$`, R`$\frac{${n(z[i])}-${p(mu)}}{${f(sd)}} = ${f(y)}$`, R`$\tilde z = ${g}\cdot${fp(y)} ${pm(b)} = ${f(g * y + b)}$`] };
  } });

  DL.skill({ id: 'bn-params', lesson: '07-1', name: 'Parameters with batch norm', minutes: 2, tip: 'Batch norm learns γ and β. The bias of the layer before it is no longer needed.', make(r) {
    const a = r.pick([20, 64, 100, 784]), b = r.pick([10, 32, 50, 128, 256]), W = a * b;
    return { d: { a, b }, q: `<p>A fully connected layer goes from ${a} inputs to ${b} neurons. Batch norm follows, and the layer has no bias.</p>`, ask: [whole('Weights of the layer', W), whole('Learned parameters of batch norm', 2 * b), whole('All learned parameters', W + 2 * b), whole('More than the same layer with bias and without batch norm', b)],
      steps: [R`Weights: $${a}\cdot${b} = ${big(W)}$`, R`Batch norm: one $\gamma$ and one $\beta$ for each neuron, $2\cdot${b} = ${2 * b}$. The running mean and variance are saved, but not learned.`, R`Together: $${big(W + 2 * b)}$. With bias and without batch norm: $${big(W + b)}$. The difference is ${b}.`] };
  } });

  DL.skill({ id: 'l2-step', lesson: '07-2', name: 'Weight decay: one update', minutes: 2, tip: 'The penalty term is divided by m. The data gradient is already an average.', make(r) {
    const w = r.not0(-2, 2, 0.5), al = r.pick([0.1, 0.2, 0.5]), la = r.pick([1, 2, 5, 10]), m = r.pick([20, 50, 100]), g = r.step(-1, 1, 0.1), k = 1 - (al * la) / m, w2 = k * w - al * g, l1 = w - al * g - Math.sign(w) * ((al * la) / m);
    return { d: { w, al, la, m, g }, q: R`<p>$w = ${n(w)}$, $\alpha = ${al}$, $\lambda = ${la}$, $m = ${m}$. The average gradient of the data loss is $${n(g)}$. The penalties are $\frac{\lambda}{2m}\|w\|_2^2$ and $\frac{\lambda}{m}\|w\|_1$.</p>`, ask: [num('Factor in front of $w$ (weight decay)', k, 4), num('New $w$ with L2', w2, 3), num('New $w$ with L1', l1, 3)],
      steps: [R`$1-\frac{\alpha\lambda}{m} = 1-\frac{${al}\cdot${la}}{${m}} = ${n(k)}$`, R`L2: $w = ${n(k)}\cdot${p(w)}-${al}\cdot${p(g)} = ${f(w2)}$`, R`L1: always the same step towards 0, $\frac{\alpha\lambda}{m}\,\mathrm{sign}(w) = ${n(Math.sign(w) * ((al * la) / m))}$. So $w = ${n(w)}-${al}\cdot${p(g)}-${p(Math.sign(w) * ((al * la) / m))} = ${f(l1)}$`] };
  } });

  DL.skill({ id: 'penalty', lesson: '07-2', name: 'Loss with L1 and L2 penalty', minutes: 3, tip: 'The bias is not part of the penalty.', make(r) {
    const W = [[r.int(-2, 3), r.int(-2, 3)], [r.int(-2, 3), r.int(-2, 3)]], b = [r.int(1, 3), r.int(1, 3)], la = r.pick([1, 2, 4]), m = r.pick([10, 20, 40, 50]), L = r.step(0.2, 1, 0.1), s2 = M.sum(W.flat().map((v) => v * v)), s1 = M.sum(W.flat().map(Math.abs));
    return { d: { W, la, m, L }, q: R`<p>A layer has $W = ${mat(W)}$ and $b = ${vec(b)}^T$. The data loss is ${L}, $\lambda = ${la}$, $m = ${m}$.</p>`, ask: [num(R`$\|W\|_F$`, Math.sqrt(s2)), num(R`Loss with $\frac{\lambda}{2m}\|W\|_F^2$`, L + (la * s2) / (2 * m), 3), num(R`Loss with $\frac{\lambda}{m}\|W\|_1$`, L + (la * s1) / m, 3)],
      steps: [R`$\|W\|_F^2 = ${W.flat().map((v) => v * v).join('+')} = ${s2}$, so $\|W\|_F = ${f(Math.sqrt(s2), 2)}$. The bias is not included.`, R`L2: $${L}+\frac{${la}}{2\cdot${m}}\cdot${s2} = ${f(L + (la * s2) / (2 * m))}$`, R`L1: $${L}+\frac{${la}}{${m}}\cdot${s1} = ${f(L + (la * s1) / m)}$`] };
  } });

  DL.skill({ id: 'dropout', lesson: '07-2', name: 'Inverted dropout', minutes: 2, tip: 'p is the share that is switched off. The neurons that stay are divided by 1 − p, only in training.', make(r) {
    const h = [r.step(0.2, 3, 0.2), r.step(0.2, 3, 0.2), r.step(0.2, 3, 0.2)], q = r.pick([0.2, 0.5, 0.25, 0.4]), m = r.pick([[1, 0, 1], [0, 1, 1], [1, 1, 0]]), o = h.map((v, i) => (v * m[i]) / (1 - q)), i = m.indexOf(1);
    return { d: { h, q, m }, q: R`<p>Activations $h = ${vec(h)}$, dropout with $p = ${q}$, mask $m = ${vec(m)}$. Use inverted dropout.</p>`, ask: [...o.map((v, k) => num(`Training: output ${k + 1}`, v)), num(`Test: output ${i + 1}`, h[i])],
      steps: [R`Factor: $\frac{1}{1-${q}} = ${n(1 / (1 - q))}$`, R`Training: $${n(1 / (1 - q))}\cdot${vec(h.map((v, k) => v * m[k]))} = ${vec(o)}$`, R`Test: dropout is switched off and there is no factor. The output is $h = ${vec(h)}$.`] };
  } });

  DL.skill({ id: 'dropout-back', lesson: '07-2', name: 'Backpropagation with dropout', minutes: 5, tip: 'A neuron that was off in the forward pass gets no error in the backward pass. Read in the task if the values are rescaled: the factor 1/(1 − p) then counts in both directions.', make(r) {
    const h = [r.int(1, 3), r.int(1, 3)], v = [r.not0(-2, 2, 0.5), r.not0(-2, 2, 0.5)], q = r.pick([0.5, 0.2]), m = r.pick([[1, 0], [0, 1], [1, 1]]), y = r.int(0, 4), inv = r.pick([true, false]), k = inv ? 1 / (1 - q) : 1, ht = h.map((a, i) => a * m[i] * k), o = M.dot(v, ht), d = o - y, d1 = v.map((w, i) => w * d * m[i] * k);
    return { d: { h, v, q, m, y, inv }, q: R`<p>A hidden ReLU layer gives $h = ${vec(h)}^T$ (both $z > 0$). Then comes ${inv ? R`<b>inverted</b> dropout with $p = ${q}$ and the mask $${vec(m)}$` : R`dropout with the mask $${vec(m)}$, <b>without rescaling</b>`}. Then $W^{(2)} = ${vec(v)}^T$, no bias, identity output, $y = ${y}$, $L = \frac12(\hat y-y)^2$.</p>`,
      ask: [num(R`$\hat y$`, o), num(R`$\delta^{(2)}$`, d), num(R`$\frac{\partial L}{\partial w^{(2)}_1}$`, ht[0] * d), num(R`$\delta^{(1)}_1$`, d1[0]), num(R`$\delta^{(1)}_2$`, d1[1])],
      steps: [inv ? R`$\tilde h = ${n(k)}\cdot${vec(h.map((a, i) => a * m[i]))}^T = ${vec(ht)}^T$` : R`$\tilde h = m\odot h = ${vec(ht)}^T$, no factor`, R`$\hat y = ${n(o)}$, $\delta^{(2)} = ${n(o)}-${y} = ${n(d)}$`, R`$\frac{\partial L}{\partial W^{(2)}} = \tilde h\,\delta^{(2)} = ${vec(ht.map((a) => a * d))}^T$`, R`$\delta^{(1)} = W^{(2)}\delta^{(2)}\odot f'(z)\odot ${inv ? R`\frac{m}{1-p}` : 'm'} = ${vec(d1)}^T$`] };
  } });

  DL.skill({ id: 'diagnosis', lesson: '07-2', name: 'Read the training result', minutes: 2, tip: 'First compare the training result with what is possible. Then compare training with validation.', make(r) {
    const D = ['High bias (underfitting)', 'High variance (overfitting)', 'High bias and high variance', 'Good fit'], T = ['Larger model or longer training', 'More data, dropout or L2', 'Better model first, then regularisation', 'Keep it and test it once on the test set'], k = r.int(0, 3);
    const human = r.int(1, 3), [tr, va] = [[r.int(15, 25), 0], [r.int(1, 2), 0], [r.int(14, 20), 0], [human, 0]].map(([a], i) => [a, a + [r.int(0, 1), r.int(10, 18), r.int(11, 18), 1][i]])[k];
    return { d: { k, tr, va, human }, q: `<p>People make ${human}% errors on this task. Your model makes <b>${tr}%</b> errors on the training data and <b>${va}%</b> on the validation data.</p>`, ask: [choice('Diagnosis', D, k), choice('What helps?', T, k)],
      steps: [`Bias: training error compared with people, ${tr}% and ${human}%. ${k === 0 || k === 2 ? 'The gap is large.' : 'The gap is small.'}`, `Variance: validation compared with training, ${va}% and ${tr}%. ${k === 1 || k === 2 ? 'The gap is large.' : 'The gap is small.'}`, `So: <b>${D[k].toLowerCase()}</b>. ${T[k]}.`] };
  } });

  /* Architectures */
  DL.skill({ id: 'conv-size', lesson: '08-1', name: 'Convolution: size and parameters', minutes: 3, tip: 'Always round down. Every filter goes through all input channels and has one bias.', make(r) {
    const s = r.pick([28, 32, 64, 128, 227]), c = r.pick([1, 3, 8, 16]), k = r.pick([3, 5, 7]), st = r.pick([1, 2, 1, 3]), q = r.int(0, (k - 1) / 2), F = r.pick([8, 10, 16, 32, 64]), o = M.outSize(s, k, st, q), par = k * k * c * F + F;
    return { d: { s, c, k, st, q, F }, q: R`<p>Input $${s}\times${s}\times${c}$. The layer has ${F} filters of size $${k}\times${k}$, stride ${st} and padding ${q} on each side.</p>`, ask: [whole('Output height', o), whole('Output channels', F), whole('Parameters with bias', par)],
      steps: [R`$\left\lfloor\frac{${s}+2\cdot${q}-${k}}{${st}}\right\rfloor+1 = ${o}$, so the output is $${o}\times${o}\times${F}$.`, R`$${k}\cdot${k}\cdot${c}\cdot${F}+${F} = ${big(par)}$ parameters. The image size does not matter here.`] };
  } });

  DL.skill({ id: 'conv-hand', lesson: '08-1', name: 'Convolution by hand', minutes: 4, tip: 'Multiply number by number and add. In a CNN the kernel is not turned.', make(r) {
    const I = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => r.int(0, 5))), K = r.until(() => [[r.int(-1, 2), r.int(-1, 2)], [r.int(-1, 2), r.int(-1, 2)]], (v) => v.flat().filter((a) => a).length >= 2), O = M.conv(I, K), at = [[0, 0], [0, 1], [1, 0], [1, 1]];
    return { d: { I, K }, q: R`<p>Image $${mat(I)}$, kernel $${mat(K)}$, stride 1, no padding.</p>`, ask: at.map(([i, j]) => whole(`Output, row ${i + 1}, column ${j + 1}`, O[i][j])),
      steps: at.map(([i, j]) => R`Row ${i + 1}, column ${j + 1}: $${at.map(([a, b]) => R`${I[i + a][j + b]}\cdot${p(K[a][b])}`).join('+')} = ${n(O[i][j])}$`) };
  } });

  DL.skill({ id: 'pool', lesson: '08-1', name: 'Max pooling and average pooling', minutes: 2, tip: 'Pooling has no parameters and works on every channel alone.', make(r) {
    const I = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => r.int(0, 9))), a = M.pool(I, 2, 2, 'max'), b = M.pool(I, 2, 2, 'mean');
    return { d: { I }, q: R`<p>Use $2\times2$ pooling with stride 2 on $${mat(I)}$.</p>`, ask: [whole('Max pooling, top left', a[0][0]), whole('Max pooling, bottom right', a[1][1]), num('Average pooling, top right', b[0][1]), num('Average pooling, bottom left', b[1][0])], steps: [R`Max pooling: $${mat(a)}$`, R`Average pooling: $${mat(b)}$`] };
  } });

  DL.skill({ id: 'cnn-chain', lesson: '08-1', name: 'Shapes through a whole CNN', minutes: 5, tip: 'Pooling changes height and width, but not the number of channels.', make(r) {
    const s = r.pick([28, 32, 64]), c = r.pick([1, 3]), k1 = r.pick([3, 5]), p1 = r.pick([0, (k1 - 1) / 2]), f1 = r.pick([8, 16]), f2 = r.pick([16, 32]), K = r.pick([10, 5, 100]), a = M.outSize(s, k1, 1, p1), b = Math.floor(a / 2), d = M.outSize(b, 3, 1, 1), e = Math.floor(d / 2), flat = e * e * f2;
    return { d: { s, c, k1, p1, f1, f2, K }, q: R`<p>Input $${s}\times${s}\times${c}$ → convolution $${k1}\times${k1}$ (${f1} filters, padding ${p1}) → max pooling $2\times2$, stride 2 → convolution $3\times3$ (${f2} filters, padding 1) → max pooling $2\times2$, stride 2 → fully connected layer with ${K} outputs. All convolutions have stride 1.</p>`, ask: [whole('Height after the first convolution', a), whole('Height after the first pooling', b), whole('Height after the second pooling', e), whole('Inputs of the fully connected layer', flat), whole('Parameters of the fully connected layer', flat * K + K)],
      steps: [R`$${s}\times${s}\times${c} \to ${a}\times${a}\times${f1} \to ${b}\times${b}\times${f1} \to ${d}\times${d}\times${f2} \to ${e}\times${e}\times${f2}$`, R`Flatten: $${e}\cdot${e}\cdot${f2} = ${big(flat)}$`, R`Fully connected: $${big(flat)}\cdot${K}+${K} = ${big(flat * K + K)}$`] };
  } });

  DL.skill({ id: 'iou', lesson: '08-1', name: 'Intersection over union', minutes: 3, tip: 'Subtract the shared area once, because both boxes contain it.', make(r) {
    const { a, b } = r.until(() => { const a = [r.int(0, 3), r.int(0, 3)], b = [r.int(1, 6), r.int(1, 6)]; return { a: [...a, a[0] + r.int(3, 6), a[1] + r.int(3, 6)], b: [...b, b[0] + r.int(3, 6), b[1] + r.int(3, 6)] }; }, (v) => M.iou(v.a, v.b) > 0.04 && M.iou(v.a, v.b) < 0.95), [w, h] = M.overlap(a, b), A = (a[2] - a[0]) * (a[3] - a[1]), B = (b[2] - b[0]) * (b[3] - b[1]);
    return { d: { a, b }, q: R`<p>Box A goes from the corner $(${a[0]},${a[1]})$ to $(${a[2]},${a[3]})$. Box B goes from $(${b[0]},${b[1]})$ to $(${b[2]},${b[3]})$.</p>`, ask: [whole('Shared area', w * h), whole('Area of the union', A + B - w * h), num('IoU', M.iou(a, b), 3)],
      steps: [R`Width: $\min(${a[2]},${b[2]})-\max(${a[0]},${b[0]}) = ${w}$, height: $\min(${a[3]},${b[3]})-\max(${a[1]},${b[1]}) = ${h}$, shared area $${w * h}$`, R`Union: $${A}+${B}-${w * h} = ${A + B - w * h}$`, R`IoU $= \frac{${w * h}}{${A + B - w * h}} = ${f(M.iou(a, b))}$`] };
  } });

  DL.skill({ id: 'nms', lesson: '08-1', name: 'Non-maximum suppression', minutes: 4, tip: 'Sort by confidence = objectness × class probability, not by objectness alone.', make(r) {
    const make = () => ({ o: [0, 1, 2, 3].map(() => r.step(0.2, 0.95, 0.05)), c: [0, 1, 2, 3].map(() => r.step(0.5, 0.95, 0.05)), u: [0, 1, 2, 3, 4, 5].map(() => r.pick([0, 0.1, 0.2, 0.55, 0.6, 0.7, 0.8])) });
    const solve = ({ o, c, u }) => { const at = { '01': u[0], '02': u[1], '03': u[2], '12': u[3], '13': u[4], 23: u[5] }, conf = o.map((v, i) => v * c[i]); let left = [0, 1, 2, 3].filter((i) => o[i] > 0.4).sort((x, y) => conf[y] - conf[x]); const keep = []; while (left.length) { const [best, ...rest] = left; keep.push(best); left = rest.filter((i) => at[[best, i].sort().join('')] <= 0.5); } return { conf, keep, at }; };
    const k = r.until(make, (v) => { const { conf, keep } = solve(v); const s = [...conf].sort((a, b) => b - a); return s.every((x, i) => !i || s[i - 1] - x > 0.02) && keep.length >= 2 && keep.length <= 3 && v.o.some((x) => x <= 0.4) && v.o.filter((x) => x > 0.4).length >= 3 && v.o.every((x) => Math.abs(x - 0.4) > 0.01); }), { conf, keep, at } = solve(k), N = ['A', 'B', 'C', 'D'], best = keep[0];
    return { d: k, q: R`<p>Four boxes of the same class. First delete boxes with an objectness score $p_o \le 0.4$. Then use non-maximum suppression with the IoU limit 0.5.</p><div class="table"><table><tr><th>Box</th>${N.map((x) => `<th>${x}</th>`).join('')}</tr><tr><th scope="row">Objectness $p_o$</th>${k.o.map((v) => `<td>${n(v)}</td>`).join('')}</tr><tr><th scope="row">Class probability $p_c$</th>${k.c.map((v) => `<td>${n(v)}</td>`).join('')}</tr></table></div><p>IoU: ${Object.entries(at).map(([a, v]) => `${N[a[0]]}${N[a[1]]} ${v}`).join(', ')}.</p>`,
      ask: [choice('Which box is kept first?', N, best), num('Its confidence', conf[best], 3), whole('How many boxes stay?', keep.length)],
      steps: [`Deleted because of the objectness: ${N.filter((_, i) => k.o[i] <= 0.4).join(', ')}.`, `Confidence $p_o\\cdot p_c$: ${N.map((x, i) => `${x} ${f(conf[i])}`).join(', ')}.`, `Keep the best box, then delete all boxes that overlap it by more than 0.5. Repeat with the rest. These boxes stay: <b>${keep.map((i) => N[i]).join(', ')}</b>.`] };
  } });

  DL.skill({ id: 'yolo-box', lesson: '08-1', name: 'From a YOLO vector to pixels', minutes: 3, tip: 'x and y are the centre of the box. Subtract half of the width to find the left side.', make(r) {
    const W = r.pick([400, 640, 800]), H = r.pick([200, 400, 600]), w = r.pick([0.1, 0.2, 0.25, 0.3]), h = r.pick([0.2, 0.3, 0.4, 0.5]), x = r.step(0.25, 0.75, 0.05), y = r.step(0.3, 0.7, 0.05), C = r.pick([3, 10, 20, 80]);
    return { d: { W, H, w, h, x, y, C }, q: R`<p>The image is ${W} pixels wide and ${H} pixels high. The network predicts the box $[x_c, y_c, w, h] = [${n(x)},\,${n(y)},\,${w},\,${h}]$. The model knows ${C} classes.</p>`, ask: [num('Left side in pixels', (x - w / 2) * W, 1), num('Upper side in pixels', (y - h / 2) * H, 1), num('Width in pixels', w * W, 1), whole('Numbers in the vector of one box', 5 + C)],
      steps: [R`Centre: $(${n(x)}\cdot${W},\;${n(y)}\cdot${H}) = (${n(x * W)},\;${n(y * H)})$, size: $${n(w * W)}\times${n(h * H)}$`, R`Left: $${n(x * W)}-\frac{${n(w * W)}}{2} = ${n((x - w / 2) * W)}$, upper side: $${n(y * H)}-\frac{${n(h * H)}}{2} = ${n((y - h / 2) * H)}$`, R`Vector: 4 numbers for the box, 1 objectness score and ${C} class probabilities: $${5 + C}$`] };
  } });

  DL.skill({ id: 'bayes', lesson: '08-2', name: 'Bayes with numbers', minutes: 3, tip: 'The evidence p(x) has two parts: the correct alarms and the false alarms.', make(r) {
    const a = r.pick([0.01, 0.02, 0.05, 0.1, 0.2]), b = r.pick([0.8, 0.9, 0.95, 0.99]), c = r.pick([0.05, 0.1, 0.02, 0.2]), e = a * b + (1 - a) * c;
    return { d: { a, b, c }, q: `<p>${n(a * 100)}% of all emails are dangerous. A filter reports ${n(b * 100)}% of the dangerous emails, but also ${n(c * 100)}% of the harmless ones. It reports an email.</p>`, ask: [num('Evidence: probability of a report', e, 4), num('Posterior: probability that it is really dangerous', (a * b) / e, 3)],
      steps: [R`Prior $p(z) = ${n(a)}$, likelihood $p(x|z) = ${n(b)}$`, R`$p(x) = ${n(b)}\cdot${n(a)}+${n(c)}\cdot${n(1 - a)} = ${f(e, 4)}$`, R`$p(z|x) = \frac{${n(b)}\cdot${n(a)}}{${f(e, 4)}} = ${f((a * b) / e)}$`] };
  } });

  DL.skill({ id: 'vae', lesson: '08-2', name: 'VAE: sample and KL term', minutes: 4, tip: 'The formula needs σ². If the task gives σ, square it first.', make(r) {
    const mu = [r.step(-1, 1, 0.5), r.step(-1, 1, 0.5)], s = [r.pick([0.5, 1, 2, 0.2]), r.pick([0.5, 1, 2])], e = [r.not0(-1.5, 1.5, 0.5), r.not0(-1.5, 1.5, 0.5)], kl = M.sum(mu.map((v, i) => M.klNormal(v, s[i])));
    return { d: { mu, s, e }, q: R`<p>The encoder gives $\mu = ${vec(mu)}$ and the standard deviations $\sigma = ${vec(s)}$. The random numbers are $\varepsilon = ${vec(e)}$.</p>`, ask: [num('$z_1$', mu[0] + s[0] * e[0]), num('$z_2$', mu[1] + s[1] * e[1]), num('KL term (natural log)', kl, 3)],
      steps: [R`$z = \mu+\sigma\odot\varepsilon = ${vec(mu.map((v, i) => v + s[i] * e[i]))}$`, ...mu.map((v, i) => R`Part ${i + 1}: $-\frac12(1+\ln ${n(s[i] ** 2)}-${p(v)}^2-${n(s[i] ** 2)}) = ${f(M.klNormal(v, s[i]))}$`), R`KL $= ${f(kl)}$. It is 0 only for $\mu = 0$ and $\sigma = 1$.`] };
  } });

  DL.skill({ id: 'rnn', lesson: '08-2', name: 'Two steps of an RNN', minutes: 4, tip: 'Use the same weights in both steps. Only the memory h changes.', make(r) {
    const a = r.not0(-1, 1, 0.5), b = r.not0(-1, 1.5, 0.5), c = r.step(-0.5, 0.5, 0.5), v = r.not0(-2, 2), x = [r.int(-1, 2), r.int(-1, 2)], h1 = tanh(b * x[0] + c), z2 = a * h1 + b * x[1] + c, h2 = tanh(z2);
    return { d: { a, b, c, v, x }, q: R`<p>RNN with single numbers: $w_{hh} = ${n(a)}$, $w_{xh} = ${n(b)}$, $b_h = ${n(c)}$, $w_{hy} = ${v}$, no output bias, $h_0 = 0$. The inputs are $x_1 = ${x[0]}$ and $x_2 = ${x[1]}$. The hidden layer uses tanh.</p>`, ask: [num('$h_1$', h1, 3), num('$h_2$', h2, 3), num('$o_2$', v * h2, 3)],
      steps: [R`$h_1 = \tanh(${n(a)}\cdot0+${p(b)}\cdot${p(x[0])} ${pm(c)}) = \tanh(${n(b * x[0] + c)}) = ${f(h1)}$`, R`$h_2 = \tanh(${n(a)}\cdot${fp(h1)}+${p(b)}\cdot${p(x[1])} ${pm(c)}) = \tanh(${f(z2)}) = ${f(h2)}$`, R`$o_2 = ${v}\cdot${fp(h2)} = ${f(v * h2)}$`] };
  } });

  DL.skill({ id: 'bptt', lesson: '08-2', name: 'Backpropagation through time', minutes: 6, tip: 'The weight is used in every step. So add up one way for each step.', make(r) {
    const w = r.pick([0.5, 0.8, 1.5, -0.5, 2]), h = [r.step(0.1, 0.9, 0.1), r.step(0.1, 0.9, 0.1), r.step(0.1, 0.9, 0.1)], e = r.not0(-1, 1, 0.1), s = h.map((v) => 1 - v * v), back = s[2] * w, dir = s[2] * h[1], old = back * s[1] * h[0], g = e * (dir + old);
    return { d: { w, h, e }, q: R`<p>An RNN with single numbers and tanh has $w_{hh} = ${w}$, $h_0 = 0$, $h_1 = ${n(h[0])}$, $h_2 = ${n(h[1])}$, $h_3 = ${n(h[2])}$. There is a loss only at the end, and $\frac{\partial L}{\partial h_3} = ${n(e)}$.</p>`, ask: [num(R`$\frac{\partial h_3}{\partial h_2}$`, back, 3), num('Way with only step 3', e * dir, 3), num('Way back to step 2', e * old, 4), num(R`$\frac{\partial L}{\partial w_{hh}}$`, g, 3)],
      steps: [R`Slope of tanh: $1-h_t^2$. Step 3: $${f(s[2])}$, step 2: $${f(s[1])}$`, R`$\frac{\partial h_3}{\partial h_2} = (1-h_3^2)\,w_{hh} = ${f(back)}$`, R`Step 3: $${n(e)}\cdot${f(s[2])}\cdot${n(h[1])} = ${f(e * dir, 4)}$`, R`Step 2: $${n(e)}\cdot${fp(back)}\cdot${f(s[1])}\cdot${n(h[0])} = ${f(e * old, 4)}$. Step 1 gives 0, because $h_0 = 0$.`, R`Sum: $${f(g)}$`] };
  } });

  DL.skill({ id: 'clip', lesson: '08-2', name: 'Gradient clipping', minutes: 1, tip: 'Clipping changes the length, never the direction. A short gradient stays as it is.', make(r) {
    const g = r.pick([[3, 4], [6, 8], [5, 12], [1, 1], [0.6, 0.8], [8, 15]]).map((v) => v * r.pick([1, -1])), c = r.pick([1, 2, 5]), l = Math.hypot(...g), k = l > c ? c / l : 1;
    return { d: { g, c }, q: R`<p>The gradient is $g = ${vec(g)}^T$ and the limit is $c = ${c}$.</p>`, ask: [num(R`$\|g\|_2$`, l), num('Clipped $g_1$', g[0] * k), num('Clipped $g_2$', g[1] * k)], steps: [R`$\|g\| = ${f(l, 2)}$`, l > c ? R`This is more than ${c}, so multiply by $\frac{${c}}{${f(l, 2)}} = ${f(k)}$: $${vec(g.map((v) => v * k))}^T$` : `This is not more than ${c}, so the gradient stays as it is.`] };
  } });

  DL.skill({ id: 'cell-params', lesson: '08-3', name: 'Parameters of RNN, GRU and LSTM', minutes: 2, tip: 'Count one block (input weights, memory weights, bias). An RNN has 1 block, a GRU 3, an LSTM 4.', make(r) {
    const x = r.pick([10, 50, 100, 20, 128]), h = r.pick([20, 50, 100, 64]), B = x * h + h * h + h, k = r.int(0, 2), names = ['Elman RNN', 'GRU', 'LSTM'], g = [1, 3, 4][k];
    return { d: { x, h, g }, q: `<p>Input size ${x}, hidden size ${h}. The cell is a <b>${names[k]}</b>. Do not count the output layer.</p>`, ask: [whole('Parameters of one block', B), whole('Parameters of the cell', g * B)], steps: [R`One block: $${x}\cdot${h}+${h}\cdot${h}+${h} = ${big(B)}$`, R`${names[k]}: $${g}\cdot${big(B)} = ${big(g * B)}$`] };
  } });

  DL.skill({ id: 'lstm', lesson: '08-3', name: 'One step of an LSTM', minutes: 4, tip: 'Forget first, then add. The output gate works on tanh(C), not on C.', make(r) {
    const s = r.pick([0, 1, -1, 2]), F = M.sigmoid(s), I = r.step(0.1, 1, 0.1), O = r.step(0.1, 1, 0.1), C0 = r.not0(-2, 2, 0.5), Cn = r.step(-0.9, 0.9, 0.1), C = F * C0 + I * Cn, h = O * tanh(C);
    return { d: { s, I, O, C0, Cn }, q: R`<p>LSTM with single numbers. The forget gate has the sum $W_{xf}x_t+W_{hf}h_{t-1}+b_f = ${s}$. The other values are $I_t = ${n(I)}$, $O_t = ${n(O)}$, $C_{t-1} = ${n(C0)}$, $\tilde C_t = ${n(Cn)}$.</p>`, ask: [num('$F_t$', F, 3), num('$C_t$', C, 3), num('$h_t$', h, 3)],
      steps: [R`$F_t = \sigma(${s}) = ${f(F)}$`, R`$C_t = ${f(F)}\cdot${p(C0)}+${n(I)}\cdot${p(Cn)} = ${f(C)}$`, R`$h_t = ${n(O)}\cdot\tanh(${f(C)}) = ${f(h)}$`] };
  } });

  DL.skill({ id: 'gru', lesson: '08-3', name: 'One step of a GRU', minutes: 4, tip: 'In this course Z = 1 means: keep the old memory.', make(r) {
    const Z = r.step(0.1, 0.9, 0.1), Q = r.step(0, 1, 0.25), h0 = r.not0(-0.8, 0.8, 0.2), x = r.not0(-2, 2), a = r.not0(-1, 1, 0.5), b = r.not0(-1, 1, 0.5), z = a * x + b * (Q * h0), c = tanh(z), h = Z * h0 + (1 - Z) * c;
    return { d: { Z, Q, h0, x, a, b }, q: R`<p>GRU with single numbers: $h_{t-1} = ${n(h0)}$, $x_t = ${x}$, reset gate $R_t = ${n(Q)}$, update gate $Z_t = ${n(Z)}$, $w_{xh} = ${n(a)}$, $w_{hh} = ${n(b)}$, no bias.</p>`, ask: [num(R`$\tilde h_t$`, c, 3), num('$h_t$', h, 3)],
      steps: [R`$\tilde h_t = \tanh(w_{xh}x_t+w_{hh}(R_t\,h_{t-1})) = \tanh(${n(a * x)} ${pm(b * Q * h0)}) = ${f(c)}$`, R`$h_t = Z_th_{t-1}+(1-Z_t)\tilde h_t = ${n(Z)}\cdot${p(h0)}+${n(1 - Z)}\cdot${fp(c)} = ${f(h)}$`] };
  } });

  DL.skill({ id: 'attention', lesson: '08-3', name: 'Scaled dot-product attention', minutes: 5, tip: 'Divide by √d before softmax. The weights of one query must add up to 1.', make(r) {
    const k = r.pick([2, 4]), v3 = () => Array.from({ length: k }, () => r.int(-1, 3)), { q, K } = r.until(() => ({ q: v3(), K: [v3(), v3(), v3()] }), (o) => { const s = o.K.map((a) => M.dot(a, o.q)); return new Set(s).size === 3 && Math.max(...s) - Math.min(...s) <= 7; }), V = [r.int(-5, 10), r.int(-5, 10), r.int(-5, 10)], s = K.map((a) => M.dot(a, q)), e = s.map((a) => a / Math.sqrt(k)), w = M.softmax(e);
    return { d: { q, K, V, k }, q: R`<p>Query $q = ${vec(q)}$, keys $K = ${mat(K)}$ (one key in each row), values $v = ${vec(V)}$, $d_k = ${k}$.</p>`, ask: [num('Scaled score 1', e[0]), num('Weight 1', w[0], 3), num('Weight 2', w[1], 3), num('Weight 3', w[2], 3), num('Output', M.dot(w, V))],
      steps: [R`$q\cdot k_i$: $${vec(s)}$, divided by $\sqrt{${k}}$: $${vec(e.map((a) => f(a, 2)))}$`, R`Softmax: $${vec(w.map((a) => f(a)))}$`, R`Output: $${w.map((a, i) => R`${f(a)}\cdot${p(V[i])}`).join('+')} = ${f(M.dot(w, V), 2)}$`] };
  } });

  DL.skill({ id: 'mask', lesson: '08-3', name: 'Masked attention', minutes: 4, tip: 'First find the queries: they are the rows in QKᵀ and the columns in KQᵀ. The weights of one query add up to 1.', make(r) {
    const S = r.until(() => Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => 2 * r.int(0, 2))), (s) => s[1][0] !== s[1][1]), t = r.int(0, 1), E = S.map((a) => a.map((v) => v / 2)), w2 = M.softmax([E[1][0], E[1][1]]), w3 = M.softmax(E[2]), V = [r.int(-3, 5), r.int(-3, 5), r.int(-3, 5)], places = ['Upper right', 'Lower left'];
    return { d: { S, V, t }, q: R`<p>Three words, masked self-attention, $d_k = 4$, values $v = ${vec(V)}$. ${t ? R`The table has one <b>column</b> for each query: $KQ^T = ${mat(M.transpose(S))}$` : R`The table has one <b>row</b> for each query: $QK^T = ${mat(S)}$`}.</p>`, ask: [choice(R`Where are the $-\infty$?`, places, t), num('Word 2: weight of word 1', w2[0], 3), num('Word 2: weight of word 2', w2[1], 3), num('Word 3: weight of word 1', w3[0], 3), num('Output of word 2', M.dot(w2, V.slice(0, 2)))],
      steps: [`A word must not see later words. ${t ? 'Here the queries are the columns, so the <b>lower left</b> part becomes −∞ and softmax goes over each column.' : 'Here the queries are the rows, so the <b>upper right</b> part becomes −∞ and softmax goes over each row.'}`, R`Word 2, scores divided by 2: $${vec([E[1][0], E[1][1]])}$, weights $${vec(w2.map((a) => f(a)))}$`, R`Word 3: $${vec(E[2])}$, weights $${vec(w3.map((a) => f(a)))}$`, R`Output of word 2: $${f(w2[0])}\cdot${p(V[0])}+${f(w2[1])}\cdot${p(V[1])} = ${f(M.dot(w2, V.slice(0, 2)), 2)}$`] };
  } });

  DL.skill({ id: 'heads', lesson: '08-3', name: 'Multi-head attention: shapes', minutes: 3, tip: 'The heads share the embedding size. More heads do not mean more parameters.', make(r) {
    const [D, H] = r.pick([[512, 8], [768, 12], [256, 4], [1024, 16], [64, 4]]), T = r.int(5, 40), d = D / H;
    return { d: { D, H, T }, q: R`<p>Self-attention with ${T} words, embedding size $D = ${D}$ and $H = ${H}$ heads. $W_Q$, $W_K$ and $W_V$ have the shape $D\times D$ and no bias.</p>`, ask: [whole('Head size $D_h$', d), num('Scores are divided by', Math.sqrt(d)), whole('Numbers in all attention tables together', H * T * T), whole('Parameters of $W_Q$, $W_K$ and $W_V$', 3 * D * D)],
      steps: [R`$D_h = \frac{${D}}{${H}} = ${d}$, divide by $\sqrt{${d}} = ${f(Math.sqrt(d), 2)}$`, R`Each head has a table of $${T}\times${T}$. All heads: $${H}\cdot${T * T} = ${big(H * T * T)}$`, R`$3\cdot${D}^2 = ${big(3 * D * D)}$`] };
  } });

  DL.skill({ id: 'posenc', lesson: '08-3', name: 'Positional encoding', minutes: 4, tip: 'Set your calculator to radians. Two neighbouring places use the same angle, first sine, then cosine.', make(r) {
    const k = r.int(1, 9), N = r.pick([100, 10000]), a2 = k / Math.sqrt(N);
    return { d: { k, N }, q: R`<p>Positional encoding with $d = 4$ and $n = ${big(N)}$: $P(k,2i) = \sin\frac{k}{n^{2i/d}}$, $P(k,2i+1) = \cos\frac{k}{n^{2i/d}}$. Calculate the vector for position $k = ${k}$ (radians).</p>`, ask: [num('Place 0', Math.sin(k), 3), num('Place 1', Math.cos(k), 3), num('Place 2', Math.sin(a2), 3), num('Place 3', Math.cos(a2), 3)],
      steps: [R`$i = 0$: $n^0 = 1$, so $\sin(${k}) = ${f(Math.sin(k))}$ and $\cos(${k}) = ${f(Math.cos(k))}$`, R`$i = 1$: $n^{2/4} = \sqrt{${big(N)}} = ${Math.sqrt(N)}$, so $\sin(${n(a2)}) = ${f(Math.sin(a2))}$ and $\cos(${n(a2)}) = ${f(Math.cos(a2))}$`] };
  } });

  DL.skill({ id: 'patches', lesson: '08-3', name: 'Vision transformer: patches', minutes: 2, tip: 'Each patch is one "word". A colour patch has three channels.', make(r) {
    const [s, q] = r.pick([[224, 16], [224, 32], [32, 4], [96, 8], [64, 8], [384, 16]]), t = (s / q) ** 2;
    return { d: { s, q }, q: R`<p>A colour image with $${s}\times${s}$ pixels is cut into patches of $${q}\times${q}$ pixels for a vision transformer.</p>`, ask: [whole('Number of patches', t), whole('Numbers in one flat patch', q * q * 3), whole('Numbers in the attention table of one head', t * t)], steps: [R`$\left(\frac{${s}}{${q}}\right)^2 = ${s / q}^2 = ${t}$ patches`, R`$${q}\cdot${q}\cdot3 = ${q * q * 3}$ numbers`, R`Every patch looks at every patch: $${t}\cdot${t} = ${big(t * t)}$`] };
  } });
})(globalThis.DL);
