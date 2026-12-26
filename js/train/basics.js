/* Trainer: neurons, data and maths (lectures 01 to 03) */
(function (DL) {
  const R = String.raw, M = DL.math, { n, p, f, fp, pm, mat, vec, num, whole, choice } = DL.train;
  const PAIRS = [[0, 0], [0, 1], [1, 0], [1, 1]];

  DL.skill({ id: 'gate', lesson: '01', name: 'A neuron as a logic gate', minutes: 3, tip: 'Exactly 0 counts as reached: the step function gives 1 for z ≥ 0.', make(r) {
    const a = r.pick([1, 2, 3]), [name, w, b] = r.pick([['AND', a, -1.5 * a], ['OR', a, -0.5 * a], ['NAND', -a, 1.5 * a], ['NOR', -a, 0.5 * a], ['AND', a, -2 * a], ['OR', a, -a]]);
    const out = PAIRS.map(([x, y]) => (w * (x + y) + b >= 0 ? 1 : 0)), names = ['AND', 'OR', 'NAND', 'NOR'];
    return { d: { w, b, out }, q: R`<p>A neuron has $w = ${vec([w, w])}^T$, $b = ${n(b)}$ and a step activation (1 if $z \ge 0$, else 0). Calculate its output for all pairs of inputs.</p>`,
      ask: [...PAIRS.map(([x, y], i) => whole(`Output for $(${x}, ${y})$`, out[i])), choice('Which gate is it?', names, names.indexOf(name))],
      steps: [R`$z = ${n(w)}\,x_1 ${pm(w)}\,x_2 ${pm(b)}$`, ...PAIRS.map(([x, y], i) => R`$(${x},${y})$: $z = ${n(w * (x + y) + b)}$, so the output is ${out[i]}.`), `The outputs ${out.join(', ')} belong to <b>${name}</b>.`] };
  } });

  DL.skill({ id: 'mcp', lesson: '01', name: 'McCulloch–Pitts neuron', minutes: 2, tip: 'Look at the inhibitory input first. If it is 1, the output is 0 and you do not need the sum.', make(r) {
    const x = Array.from({ length: r.int(3, 5) }, () => r.int(0, 1)), block = r.int(0, 3) === 0 ? 1 : 0, th = r.int(1, 3), sum = M.sum(x), y = !block && sum >= th ? 1 : 0;
    return { d: { x, block, th }, q: R`<p>A McCulloch–Pitts neuron has the excitatory inputs $${vec(x)}$, one inhibitory input with the value ${block}, and the threshold $\Theta = ${th}$.</p>`,
      ask: [whole('Sum of the excitatory inputs', sum), whole('Output of the neuron', y)],
      steps: [`The sum of the excitatory inputs is $${sum}$.`, block ? 'The inhibitory input is 1. It blocks the neuron, so the output is <b>0</b>, whatever the sum is.' : R`The inhibitory input is 0, so it does not block. $${sum} ${sum >= th ? R`\ge` : '<'} ${th}$, so the output is <b>${y}</b>.`] };
  } });

  DL.skill({ id: 'border', lesson: '01', name: 'The border line of a neuron', minutes: 3, tip: 'On the border, z is exactly 0. Set one input to 0 to find where the line crosses an axis.', make(r) {
    const w1 = r.not0(-4, 4), w2 = r.not0(-4, 4), b = r.not0(-6, 6), x = [r.int(-3, 3), r.int(-3, 3)], z = w1 * x[0] + w2 * x[1] + b;
    return { d: { w1, w2, b, x }, q: R`<p>A perceptron has $w = ${vec([w1, w2])}^T$ and $b = ${b}$. It gives 1 if $w^Tx+b \ge 0$. Where does its border cross the axes, and what does it answer for $x = ${vec(x)}^T$?</p>`,
      ask: [num('Crosses the $x_1$ axis at', -b / w1), num('Crosses the $x_2$ axis at', -b / w2), num('$z$ for the point $x$', z), whole('Output for $x$', z >= 0 ? 1 : 0)],
      steps: [R`Border: $${w1}\,x_1 ${pm(w2)}\,x_2 ${pm(b)} = 0$.`, R`$x_2 = 0$: $x_1 = -\frac{${b}}{${w1}} = ${f(-b / w1, 2)}$. $x_1 = 0$: $x_2 = -\frac{${b}}{${w2}} = ${f(-b / w2, 2)}$.`, R`$z = ${w1}\cdot${p(x[0])} ${pm(w2)}\cdot${p(x[1])} ${pm(b)} = ${n(z)}$, so the output is <b>${z >= 0 ? 1 : 0}</b>.`] };
  } });

  DL.skill({ id: 'metrics', lesson: '02', name: 'Accuracy, precision, recall, F1', minutes: 4, tip: 'Precision looks at everything the model called positive. Recall looks at everything that really is positive.', make(r) {
    const tp = r.int(4, 40), fp_ = r.int(1, 20), fn = r.int(1, 20), tn = r.int(10, 90), m = M.metrics({ tp, fp: fp_, fn, tn }), all = tp + fp_ + fn + tn;
    return { d: { tp, fp: fp_, fn, tn }, q: `<p>A classifier gives TP = ${tp}, FP = ${fp_}, FN = ${fn}, TN = ${tn}.</p>`,
      ask: [num('Accuracy', m.accuracy, 3), num('Precision', m.precision, 3), num('Recall', m.recall, 3), num('F1 score', m.f1, 3), num('False positive rate', m.fpr, 3)],
      steps: [R`Accuracy $= \frac{TP+TN}{\text{all}} = \frac{${tp + tn}}{${all}} = ${f(m.accuracy)}$`, R`Precision $= \frac{TP}{TP+FP} = \frac{${tp}}{${tp + fp_}} = ${f(m.precision)}$`, R`Recall $= \frac{TP}{TP+FN} = \frac{${tp}}{${tp + fn}} = ${f(m.recall)}$`, R`F1 $= \frac{2PR}{P+R} = \frac{2\cdot${f(m.precision)}\cdot${f(m.recall)}}{${f(m.precision)}+${f(m.recall)}} = ${f(m.f1)}$`, R`FPR $= \frac{FP}{FP+TN} = \frac{${fp_}}{${fp_ + tn}} = ${f(m.fpr)}$`] };
  } });

  DL.skill({ id: 'confusion', lesson: '02', name: 'Metrics for three classes', minutes: 4, tip: 'First check what the rows are. With the truth in the rows: recall uses the row, precision uses the column.', make(r) {
    const C = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? r.int(12, 40) : r.int(0, 8)))), k = r.int(0, 2), names = ['A', 'B', 'C'], all = M.sum(C.flat()), diag = M.sum(C.map((row, i) => row[i])), col = M.sum(C.map((row) => row[k])), row = M.sum(C[k]);
    return { d: { C, k }, q: `<p>Truth in the rows, prediction in the columns:</p><div class="table"><table><tr><th></th>${names.map((x) => `<th>${x}</th>`).join('')}</tr>${C.map((q, i) => `<tr><th scope="row">${names[i]}</th>${q.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table></div>`,
      ask: [num('Accuracy', diag / all, 3), num(`Precision of class ${names[k]}`, C[k][k] / col, 3), num(`Recall of class ${names[k]}`, C[k][k] / row, 3)],
      steps: [R`Accuracy: the diagonal divided by all: $\frac{${diag}}{${all}} = ${f(diag / all)}$`, R`Precision of ${names[k]}: column ${names[k]}, $\frac{${C[k][k]}}{${col}} = ${f(C[k][k] / col)}$`, R`Recall of ${names[k]}: row ${names[k]}, $\frac{${C[k][k]}}{${row}} = ${f(C[k][k] / row)}$`] };
  } });

  DL.skill({ id: 'roc', lesson: '02', name: 'A point of the ROC curve', minutes: 4, tip: 'TPR divides by the real positives, FPR by the real negatives. The threshold never changes these two numbers.', make(r) {
    const { s, y, t } = r.until(() => ({ s: r.shuffle([0.95, 0.9, 0.85, 0.8, 0.7, 0.65, 0.55, 0.45, 0.4, 0.3, 0.2, 0.1]).slice(0, 8).sort((a, b) => b - a), y: Array.from({ length: 8 }, () => r.int(0, 1)), t: r.pick([0.25, 0.35, 0.5, 0.6, 0.75]) }), (v) => { const k = M.sum(v.y); return k >= 3 && k <= 5 && v.s.some((x) => x >= v.t) && v.s.some((x) => x < v.t); });
    const pos = M.sum(y), neg = 8 - pos, tp = s.filter((x, i) => x >= t && y[i]).length, fp_ = s.filter((x, i) => x >= t && !y[i]).length;
    return { d: { s, y, t }, q: `<p>Eight samples with their scores and true classes. The model says "positive" if the score is at least <b>${t}</b>.</p><div class="table"><table><tr><th>Score</th>${s.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th scope="row">Truth</th>${y.map((v) => `<td>${v}</td>`).join('')}</tr></table></div>`,
      ask: [whole('TP', tp), whole('FP', fp_), num('True positive rate', tp / pos), num('False positive rate', fp_ / neg)],
      steps: [`${tp + fp_} samples reach the threshold. ${tp} of them are really positive (TP), ${fp_} are not (FP).`, R`There are ${pos} positives: $TPR = \frac{${tp}}{${pos}} = ${f(tp / pos, 2)}$`, R`There are ${neg} negatives: $FPR = \frac{${fp_}}{${neg}} = ${f(fp_ / neg, 2)}$`] };
  } });

  DL.skill({ id: 'gini', lesson: '02', name: 'Gini and the best split', minutes: 4, tip: 'Weight both sides by their number of samples. A plain average of the two values is wrong.', make(r) {
    const g = (a, b) => 1 - (a / (a + b)) ** 2 - (b / (a + b)) ** 2, L = [r.int(3, 9), r.int(0, 4)], Q = [r.int(0, 4), r.int(3, 9)], nl = M.sum(L), nr = M.sum(Q), gl = g(...L), gr = g(...Q), g0 = g(L[0] + Q[0], L[1] + Q[1]), after = (nl * gl + nr * gr) / (nl + nr);
    const line = (a, b, v) => R`1-\left(\tfrac{${a}}{${a + b}}\right)^2-\left(\tfrac{${b}}{${a + b}}\right)^2 = ${f(v)}`;
    return { d: { L, Q }, q: `<p>A question in a decision tree splits the samples. Left: ${L[0]} of class A and ${L[1]} of class B. Right: ${Q[0]} of class A and ${Q[1]} of class B.</p>`,
      ask: [num('Gini before the split', g0, 3), num('Gini on the left', gl, 3), num('Gini on the right', gr, 3), num('Weighted Gini after the split', after, 3)],
      steps: [R`Before: $${line(L[0] + Q[0], L[1] + Q[1], g0)}$`, R`Left: $${line(...L, gl)}$`, R`Right: $${line(...Q, gr)}$`, R`After: $\frac{${nl}}{${nl + nr}}\cdot${f(gl)}+\frac{${nr}}{${nl + nr}}\cdot${f(gr)} = ${f(after)}$. The split lowers the Gini value by ${f(g0 - after)}.`] };
  } });

  DL.skill({ id: 'knn', lesson: '02', name: 'k nearest neighbours', minutes: 4, tip: 'You can compare squared distances. You need the square root only when a distance is asked for.', make(r) {
    const make = () => { const pts = Array.from({ length: 6 }, () => [r.int(0, 8), r.int(0, 8)]), q = [r.int(2, 6), r.int(2, 6)], c = Array.from({ length: 6 }, () => r.int(0, 1)); return { pts, q, c, dist: pts.map((a) => (a[0] - q[0]) ** 2 + (a[1] - q[1]) ** 2) }; };
    const { pts, q, c, dist } = r.until(make, (v) => new Set(v.dist).size === 6 && !v.dist.includes(0) && M.sum(v.c) >= 2 && M.sum(v.c) <= 4);
    const order = dist.map((_, i) => i).sort((a, b) => dist[a] - dist[b]), near = order.slice(0, 3), votes = M.sum(near.map((i) => c[i])), label = votes >= 2 ? 1 : 0, names = ['A', 'B'];
    return { d: { pts, q, c }, q: R`<p>Six training points and a new point $q = ${vec(q)}$. Use the Euclidean distance.</p><div class="table"><table><tr><th>Point</th>${pts.map((a) => `<td>(${a.join(', ')})</td>`).join('')}</tr><tr><th scope="row">Class</th>${c.map((v) => `<td>${names[v]}</td>`).join('')}</tr></table></div>`,
      ask: [num('Distance to the closest point', Math.sqrt(dist[order[0]])), choice('Class with $k = 1$', names, c[order[0]]), choice('Class with $k = 3$', names, label)],
      steps: [`Squared distances in the order of the table: ${dist.join(', ')}.`, R`The closest point is $${vec(pts[order[0]])}$ with the distance $\sqrt{${dist[order[0]]}} = ${f(Math.sqrt(dist[order[0]]), 2)}$. It has class <b>${names[c[order[0]]]}</b>.`, `The three closest points have the classes ${near.map((i) => names[c[i]]).join(', ')}. The majority is <b>${names[label]}</b>.`] };
  } });

  DL.skill({ id: 'scaling', lesson: '02', name: 'Min-max scaling and z-score', minutes: 4, tip: 'Take minimum, maximum, mean and σ from the training data only, never from the test data.', make(r) {
    const x = r.until(() => Array.from({ length: 4 }, () => r.int(1, 20)), (v) => new Set(v).size === 4 && M.sum(v) % 4 === 0), i = r.int(0, 3), lo = Math.min(...x), hi = Math.max(...x), mu = M.mean(x), sd = M.std(x);
    return { d: { x, i }, q: R`<p>A feature has the training values $${x.join(',\\; ')}$. Scale the value $x = ${x[i]}$. For σ, divide by the number of values.</p>`,
      ask: [num('Min-max scaled value', (x[i] - lo) / (hi - lo)), num('Mean μ', mu), num('Standard deviation σ', sd), num('z-score', (x[i] - mu) / sd)],
      steps: [R`Min-max: $\frac{${x[i]}-${lo}}{${hi}-${lo}} = ${f((x[i] - lo) / (hi - lo), 2)}$`, R`$\mu = \frac{${M.sum(x)}}{4} = ${n(mu)}$`, R`$\sigma = \sqrt{\frac{${x.map((v) => (v - mu) ** 2).join('+')}}{4}} = ${f(sd, 2)}$`, R`z-score: $\frac{${x[i]}-${n(mu)}}{${f(sd, 2)}} = ${f((x[i] - mu) / sd, 2)}$`] };
  } });

  DL.skill({ id: 'folds', lesson: '02', name: 'Count the trainings of a cross-validation', minutes: 2, tip: 'Every setting is trained k times, once for each fold.', make(r) {
    const k = r.pick([4, 5, 10]), m = k * r.int(8, 60), a = r.int(2, 5), b = r.int(2, 4);
    return { d: { k, m, a, b }, q: `<p>You have ${m} samples. You compare ${a} learning rates and ${b} batch sizes (all pairs) with ${k}-fold cross-validation.</p>`,
      ask: [whole('Number of settings', a * b), whole('Number of trainings', a * b * k), whole('Training samples in each training', m - m / k)],
      steps: [R`Settings: $${a}\cdot${b} = ${a * b}$`, R`Trainings: $${a * b}\cdot${k} = ${a * b * k}$`, R`One fold has $${m}/${k} = ${m / k}$ samples and is used for validation. The other $${m}-${m / k} = ${m - m / k}$ are used for training.`] };
  } });

  DL.skill({ id: 'mse', lesson: '02', name: 'MSE and MAE', minutes: 2, tip: 'Square first, then add. The square of the sum is something else.', make(r) {
    const y = Array.from({ length: 4 }, () => r.int(-2, 9)), e = r.until(() => Array.from({ length: 4 }, () => r.step(-3, 3, 0.5)), (v) => v.filter((x) => x).length >= 3), yh = y.map((v, i) => v + e[i]), mse = M.mean(e.map((v) => v * v)), mae = M.mean(e.map(Math.abs));
    return { d: { y, yh }, q: R`<p>Truth $y = ${vec(y)}$, predictions $\hat y = ${vec(yh)}$.</p>`, ask: [num('MSE', mse), num('MAE', mae)],
      steps: [R`Errors $\hat y - y$: $${vec(e)}$`, R`MSE: $\frac{${e.map((v) => n(v * v)).join('+')}}{4} = ${f(mse, 3)}$`, R`MAE: $\frac{${e.map((v) => n(Math.abs(v))).join('+')}}{4} = ${f(mae, 3)}$`] };
  } });

  /* Maths */
  DL.skill({ id: 'derivative', lesson: '03', name: 'Derivative at a point', minutes: 3, tip: 'Do not forget the inner slope of the chain rule.', make(r) {
    const a = r.not0(-3, 4), b = r.int(-3, 4), c = r.int(1, 4), x = r.pick([0, 1, -1, 2]), s = M.sigmoid;
    const list = [
      { tex: R`(${a}x ${pm(b)})^3`, F: (t) => (a * t + b) ** 3, D: 3 * (a * x + b) ** 2 * a, rule: R`3(${a}x ${pm(b)})^2\cdot${p(a)}` },
      { tex: R`\ln(x^2+${c})`, F: (t) => Math.log(t * t + c), D: (2 * x) / (x * x + c), rule: R`\frac{2x}{x^2+${c}}` },
      { tex: R`\sigma(${a}x)`, F: (t) => s(a * t), D: a * s(a * x) * (1 - s(a * x)), rule: R`${a}\,\sigma(${a}x)\,(1-\sigma(${a}x))` },
      { tex: R`\frac{x}{x^2+${c}}`, F: (t) => t / (t * t + c), D: (c - x * x) / (x * x + c) ** 2, rule: R`\frac{1\cdot(x^2+${c})-x\cdot2x}{(x^2+${c})^2} = \frac{${c}-x^2}{(x^2+${c})^2}` },
      { tex: R`x^2\,e^{x}`, F: (t) => t * t * Math.exp(t), D: (2 * x + x * x) * Math.exp(x), rule: R`2x\,e^x+x^2e^x` },
      { tex: R`\tanh(${a}x)`, F: (t) => Math.tanh(a * t), D: a * (1 - Math.tanh(a * x) ** 2), rule: R`${a}\,(1-\tanh^2(${a}x))` },
    ], v = r.pick(list);
    return { d: { F: v.F, x }, q: R`<p>Calculate the derivative of $f(x) = ${v.tex}$ at the point $x = ${x}$.</p>`, ask: [num(R`$f'(${x})$`, v.D)], steps: [R`$f'(x) = ${v.rule}$`, R`$f'(${x}) = ${f(v.D, 3)}$`] };
  } });

  DL.skill({ id: 'gradient', lesson: '03', name: 'Gradient and one descent step', minutes: 3, tip: 'For the slope in x₁, treat x₂ like a fixed number.', make(r) {
    const a = r.int(1, 3), b = r.int(1, 3), c = r.not0(-3, 3), e = r.not0(-4, 4), x = [r.int(-2, 3), r.int(-2, 3)], al = r.pick([0.1, 0.2, 0.05]), g = [2 * a * x[0] + c * x[1] + e, 2 * b * x[1] + c * x[0]], k = (v) => (v === 1 ? '' : v), t = (v) => pm(v).replace(/ 1$/, ' ');
    return { d: { a, b, c, e, x, al }, q: R`<p>$f(x_1,x_2) = ${k(a)}x_1^2 + ${k(b)}x_2^2 ${t(c)}x_1x_2 ${t(e)}x_1$. Start at $x = ${vec(x)}^T$ and do one step of gradient descent with $\alpha = ${al}$.</p>`,
      ask: [num(R`$\frac{\partial f}{\partial x_1}$ at the start`, g[0]), num(R`$\frac{\partial f}{\partial x_2}$ at the start`, g[1]), num('New $x_1$', x[0] - al * g[0]), num('New $x_2$', x[1] - al * g[1])],
      steps: [R`$\nabla f = ${mat([[`${2 * a}x_1 ${t(c)}x_2 ${pm(e)}`], [`${2 * b}x_2 ${t(c)}x_1`]])}$`, R`At $${vec(x)}$: $\nabla f = ${vec(g)}^T$`, R`$x \leftarrow ${mat([[x[0]], [x[1]]])} - ${al}\cdot${mat([[g[0]], [g[1]]])} = ${mat([[x[0] - al * g[0]], [x[1] - al * g[1]]])}$`] };
  } });

  DL.skill({ id: 'critical', lesson: '03', name: 'Critical point, Hessian, eigenvalues', minutes: 6, tip: 'The slope must be 0 first. Only then do the eigenvalues of the Hessian tell you the type.', make(r) {
    const [A, B, C] = r.pick([[2, 2, 1], [4, 4, 2], [2, 4, 0], [2, -2, 0], [-2, -2, 1], [2, 2, 4], [-4, -4, 2], [2, 8, 4], [8, 2, -4], [4, -2, 4], [-2, -6, 0], [4, 4, -6], [6, 6, 2]]), pt = [r.int(-3, 3), r.int(-3, 3)], d = -(A * pt[0] + C * pt[1]), e = -(B * pt[1] + C * pt[0]);
    const root = Math.sqrt((A - B) ** 2 + 4 * C * C), hi = (A + B + root) / 2, lo = (A + B - root) / 2, types = ['Minimum', 'Maximum', 'Saddle point', 'Cannot be decided from the Hessian'], type = lo > 1e-9 ? 0 : hi < -1e-9 ? 1 : lo < -1e-9 && hi > 1e-9 ? 2 : 3;
    const term = (v, t) => (v ? `${pm(v).replace(/ 1$/, ' ')}${t}` : ''), head = `${A === 2 ? '' : A === -2 ? '-' : A / 2}x_1^2`;
    return { d: { A, B, C, pt, lin: [d, e] }, q: R`<p>$f(x_1,x_2) = ${head} ${term(B / 2, 'x_2^2')} ${term(C, 'x_1x_2')} ${term(d, 'x_1')} ${term(e, 'x_2')}$. Find the critical point and its type.</p>`,
      ask: [whole('$x_1$ of the critical point', pt[0]), whole('$x_2$ of the critical point', pt[1]), num('Larger eigenvalue of the Hessian', hi), num('Smaller eigenvalue', lo), choice('Type', types, type)],
      steps: [R`Set the gradient to 0: $${A}x_1 ${C ? `${pm(C)}x_2` : ''} ${d ? pm(d) : ''} = 0$ and $${B}x_2 ${C ? `${pm(C)}x_1` : ''} ${e ? pm(e) : ''} = 0$. The solution is $x = ${vec(pt)}^T$.`, R`Hessian: $H = ${mat([[A, C], [C, B]])}$`, R`$\det(H-\lambda I) = (${A}-\lambda)(${B}-\lambda)-${p(C)}^2 = 0$ gives $\lambda_1 = ${n(hi)}$ and $\lambda_2 = ${n(lo)}$.`, type === 0 ? 'Both are positive: a <b>minimum</b>.' : type === 1 ? 'Both are negative: a <b>maximum</b>.' : type === 2 ? 'The signs are different: a <b>saddle point</b>.' : 'One eigenvalue is 0, so the Hessian alone does not decide the type.'] };
  } });

  DL.skill({ id: 'convex', lesson: '03', name: 'Where is a function convex?', minutes: 3, tip: 'Convex means: the second derivative is never negative in this region.', make(r) {
    const a = r.pick([1, 2]), t = r.int(-3, 3), b = -3 * a * t, c = r.int(-5, 5), d = r.int(-4, 4), x = r.int(-4, 4), k = a === 1 ? '' : a, term = (v, s) => (v ? `${pm(v)}${s}` : '');
    return { d: { a, b, c, d, t, x }, q: R`<p>$f(x) = ${k}x^3 ${term(b, 'x^2')} ${term(c, 'x')} ${term(d, '')}$</p>`, ask: [num(`$f''(${x})$`, 6 * a * x + 2 * b), num('$f$ is convex for all $x$ from', t)],
      steps: [R`$f'(x) = ${3 * a}x^2 ${term(2 * b, 'x')} ${term(c, '')}$`, R`$f''(x) = ${6 * a}x ${term(2 * b, '')}$, so $f''(${x}) = ${6 * a * x + 2 * b}$`, R`$f''(x) \ge 0$ when $x \ge ${t}$. There the graph bends upwards and $f$ is convex.`] };
  } });

  DL.skill({ id: 'matmul', lesson: '03', name: 'Matrix times matrix', minutes: 3, tip: 'Row of the first matrix times column of the second. AB and BA are usually different.', make(r) {
    const rnd = (m, k) => Array.from({ length: m }, () => Array.from({ length: k }, () => r.int(-3, 4))), inner = r.pick([2, 3]), A = rnd(2, inner), B = rnd(inner, 2), P = M.matmul(A, B);
    return { d: { A, B }, q: R`<p>$A = ${mat(A)}$, $B = ${mat(B)}$. Calculate $C = AB$.</p>`, ask: [[0, 0], [0, 1], [1, 0], [1, 1]].map(([i, j]) => whole(`$c_{${i + 1}${j + 1}}$`, P[i][j])),
      steps: [...[[0, 0], [0, 1], [1, 0], [1, 1]].map(([i, j]) => R`$c_{${i + 1}${j + 1}} = ${A[i].map((v, k) => R`${p(v)}\cdot${p(B[k][j])}`).join(' + ')} = ${P[i][j]}$`), R`$AB = ${mat(P)}$`] };
  } });

  DL.skill({ id: 'shapes', lesson: '03', name: 'Shapes of matrix products', minutes: 2, tip: 'Write the shapes next to each other. The inner numbers must be equal, the outer ones stay.', make(r) {
    const [m, k, q] = r.until(() => [r.int(2, 9), r.int(2, 9), r.int(2, 9)], (v) => new Set(v).size === 3);
    const v = r.pick([{ tex: 'AB', a: [m, k], b: [k, q], s: [m, q], w: R`(${m}\times${k})(${k}\times${q})` }, { tex: 'A^TB', a: [k, m], b: [k, q], s: [m, q], w: R`(${m}\times${k})(${k}\times${q})` }, { tex: 'AB^T', a: [m, k], b: [q, k], s: [m, q], w: R`(${m}\times${k})(${k}\times${q})` }, { tex: '(AB)^T', a: [m, k], b: [k, q], s: [q, m], w: R`B^TA^T: (${q}\times${k})(${k}\times${m})` }]);
    return { d: v, q: R`<p>$A$ has the shape $${v.a.join(R`\times`)}$ and $B$ has the shape $${v.b.join(R`\times`)}$. What is the shape of $${v.tex}$?</p>`, ask: [whole('Rows', v.s[0]), whole('Columns', v.s[1])], steps: [R`$${v.w}$: the inner numbers ${k} and ${k} fit together.`, R`The outer numbers stay: $${v.s.join(R`\times`)}$.`] };
  } });

  DL.skill({ id: 'norms', lesson: '03', name: 'L1 norm and L2 norm', minutes: 1, tip: 'The L1 norm adds absolute values, so minus signs disappear.', make(r) {
    const x = r.shuffle(r.pick([[3, 4], [1, 2, 2], [2, 3, 6], [6, 8], [1, 4, 8], [2, 4, 4], [5, 12], [2, 6, 9], [1, 1, 3], [2, 1, 4]])).map((v) => v * r.pick([1, -1])), l2 = Math.sqrt(M.sum(x.map((v) => v * v)));
    return { d: { x }, q: R`<p>Calculate both norms of $x = ${vec(x)}^T$.</p>`, ask: [whole(R`$\|x\|_1$`, M.sum(x.map(Math.abs))), num(R`$\|x\|_2$`, l2)], steps: [R`$\|x\|_1 = ${x.map((v) => Math.abs(v)).join('+')} = ${M.sum(x.map(Math.abs))}$`, R`$\|x\|_2 = \sqrt{${x.map((v) => v * v).join('+')}} = \sqrt{${M.sum(x.map((v) => v * v))}} = ${f(l2, 2)}$`] };
  } });

  DL.skill({ id: 'chain', lesson: '03', name: 'Chain rule through a small network', minutes: 4, tip: 'Write one factor for each step from the loss back to w, then multiply.', make(r) {
    const w = r.not0(-2, 2, 0.5), x = r.not0(-2, 3), b = r.step(-1, 1, 0.5), t = r.int(0, 1), z = w * x + b, s = M.sigmoid(z), dz = (s - t) * s * (1 - s);
    return { d: { w, x, b, t }, q: R`<p>$z = wx+b$, $\hat y = \sigma(z)$, $L = \frac12(\hat y-y)^2$ with $w = ${n(w)}$, $x = ${x}$, $b = ${n(b)}$, $y = ${t}$.</p>`,
      ask: [num(R`$\hat y$`, s, 3), num(R`$\frac{\partial L}{\partial z}$`, dz, 3), num(R`$\frac{\partial L}{\partial w}$`, dz * x, 3)],
      steps: [R`$z = ${n(w)}\cdot${p(x)} ${pm(b)} = ${n(z)}$, $\hat y = \sigma(${n(z)}) = ${f(s)}$`, R`$\frac{\partial L}{\partial \hat y} = \hat y-y = ${f(s - t)}$ and $\frac{\partial \hat y}{\partial z} = \hat y(1-\hat y) = ${f(s * (1 - s))}$`, R`$\frac{\partial L}{\partial z} = ${fp(s - t)}\cdot${f(s * (1 - s))} = ${f(dz)}$`, R`$\frac{\partial z}{\partial w} = x$, so $\frac{\partial L}{\partial w} = ${fp(dz)}\cdot${p(x)} = ${f(dz * x)}$`] };
  } });
})(globalThis.DL);
