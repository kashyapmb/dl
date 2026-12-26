/* Trainer: small programming tasks. The exam also has short questions about code. */
(function (DL) {
  const { choice, whole } = DL.train, code = (t) => `<pre>${t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`;
  /* One question with several wrong answers. The order changes every time. */
  const quizSkill = (id, lesson, name, tip, items) => DL.skill({ id, lesson, name, minutes: 2, tip, make(r) {
    const { q, right, wrong, why } = r.pick(items), options = r.shuffle([right, ...wrong]);
    return { d: { right }, q, ask: [choice('Your answer', options, options.indexOf(right))], steps: [why] };
  } });

  const LOOP = ['pred = model(x)', 'loss = loss_fn(pred, y)', 'optimizer.zero_grad()', 'loss.backward()', 'optimizer.step()'];
  quizSkill('code-loop', '06', 'Code: the training loop', 'Forward, loss, delete old gradients, backward, update.', [2, 3, 4].map((i) => ({
    q: `<p>One line of this PyTorch training loop is missing. Which one?</p>${code(['for x, y in loader:', ...LOOP.map((l, k) => '    ' + (k === i ? '_______________' : l))].join('\n'))}`,
    right: LOOP[i], wrong: [2, 3, 4].filter((k) => k !== i).map((k) => LOOP[k]).concat('model.eval()'),
    why: ['', '', 'PyTorch adds new gradients to the old ones. <code>optimizer.zero_grad()</code> deletes the old ones first.', '<code>loss.backward()</code> does the backpropagation and fills the gradient of every parameter.', '<code>optimizer.step()</code> changes the weights with the gradients. Without this line the network never learns.'][i] })));

  quizSkill('code-numpy', '04-2', 'Code: softmax and loss in NumPy', 'One sample per row: the sum for softmax goes over axis 1.', [
    { q: `<p><code>Z</code> has the shape (samples, classes). Which line calculates softmax correctly?</p>`, right: 'E / E.sum(axis=1, keepdims=True)', wrong: ['E / E.sum(axis=0, keepdims=True)', 'E / E.sum()', 'E / E.max(axis=1, keepdims=True)'], why: 'With <code>E = np.exp(Z)</code>, every row is one sample. Its probabilities must add up to 1, so the sum goes over the classes: axis 1. <code>keepdims=True</code> keeps the shape (samples, 1), so the division works.' },
    { q: `<p>Why do many programs write this line before softmax?</p>${code('Z = Z - Z.max(axis=1, keepdims=True)')}`, right: 'To avoid numbers that are too large for np.exp', wrong: ['To make the probabilities more equal', 'To delete negative scores', 'Because softmax only works with scores above 0'], why: 'Softmax does not change if you subtract the same number from all scores of a row. The largest score becomes 0, so <code>np.exp</code> cannot overflow.' },
    { q: `<p><code>P</code> has the shape (m, classes) and <code>y</code> holds the class numbers. Which line gives the mean cross-entropy?</p>`, right: '-np.log(P[np.arange(m), y]).mean()', wrong: ['-np.log(P).mean()', 'np.log(P[np.arange(m), y]).sum()', '-(P[np.arange(m), y]).mean()'], why: 'Take only the probability of the true class in each row, then the negative log, then the average.' },
    { q: `<p>Which line gives the gradient for <code>W</code> in softmax regression? <code>W</code> is (features, classes), <code>X</code> is (m, features), <code>P</code> and the one-hot matrix <code>Y</code> are (m, classes).</p>`, right: 'X.T @ (P - Y) / m', wrong: ['(P - Y).T @ X / m', 'X @ (P - Y).T / m', 'X.T @ (Y - P) / m'], why: 'The result must have the shape of W: (features, m)(m, classes) = (features, classes). The error is prediction minus truth.' },
  ]);

  quizSkill('code-mlp', '05', 'Code: forward and backward in NumPy', 'Compare the shapes. The gradient has the shape of its weight matrix.', [
    { q: `<p>A backward pass with ReLU, softmax and cross-entropy. One sample per row. Which line is missing?</p>${code('D2 = (P - Y) / m\ndW2 = H1.T @ D2\nD1 = _______________\ndW1 = X.T @ D1')}`, right: '(D2 @ W2.T) * (Z1 > 0)', wrong: ['(D2 @ W2) * (Z1 > 0)', '(D2 @ W2.T) * (Z2 > 0)', 'D2 @ W2.T'], why: 'Send the error back through W2, then multiply by the slope of ReLU at Z1. Shapes: (m, out)(out, hidden) = (m, hidden).' },
    { q: `<p>What is wrong with this forward pass for a deep network?</p>${code('H1 = X @ W1 + b1\nH2 = H1 @ W2 + b2\nP  = softmax(H2 @ W3 + b3)')}`, right: 'There is no activation function in the hidden layers', wrong: ['The bias must be subtracted', 'softmax must also be used for H1', 'X must be on the right side of W1'], why: 'Without a non-linear activation, the three layers together are only one linear layer.' },
    { q: `<p>Every hidden weight starts with the same value. What happens in training?</p>${code('W1 = np.full((n_in, 64), 0.5)\nW2 = np.full((64, 1), 0.5)')}`, right: 'All 64 neurons stay equal, like one single neuron', wrong: ['Nothing, this is a normal start', 'The loss becomes negative', 'Only the bias can explode'], why: 'Equal neurons get equal gradients, so they stay equal. Random start values break this symmetry.' },
  ]);

  quizSkill('code-modes', '07-2', 'Code: training mode and test mode', 'Dropout and batch norm behave differently in training and at test time.', [
    { q: '<p>Your PyTorch model has dropout. The predictions for the same image change with every call. Which line did you forget?</p>', right: 'model.eval()', wrong: ['model.train()', 'loss.backward()', 'optimizer.step()'], why: '<code>model.eval()</code> switches dropout off and lets batch norm use its saved mean and variance.' },
    { q: `<p>Which line is correct inverted dropout for training? <code>p</code> is the share of neurons that are switched off.</p>`, right: 'H * (np.random.rand(*H.shape) >= p) / (1 - p)', wrong: ['H * (np.random.rand(*H.shape) >= p) / p', 'H * (np.random.rand(*H.shape) < p) / (1 - p)', 'H * (np.random.rand(*H.shape) >= p) * (1 - p)'], why: 'Random numbers from 0 to 1 are at least p in a share of 1 − p of all cases: these neurons stay. Dividing by 1 − p keeps the average value the same.' },
    { q: `<p>Why do we need this block for the validation loss?</p>${code('model.eval()\nwith torch.no_grad():\n    loss = loss_fn(model(x_val), y_val)')}`, right: 'No gradients are needed, and dropout must be off', wrong: ['It updates the weights with the validation data', 'It makes the validation set larger', 'It deletes the gradients of the training step'], why: 'We only measure. <code>no_grad()</code> saves memory and time, <code>eval()</code> switches dropout off.' },
  ]);

  DL.skill({ id: 'code-cnn', lesson: '08-1', name: 'Code: which size does the linear layer need?', minutes: 3, tip: 'Follow the shape line by line. Conv2d changes the channels, MaxPool2d halves height and width.', make(r) {
    const M = DL.math, s = r.pick([28, 32, 64]), c = r.pick([1, 3]), a = r.pick([8, 16]), b = r.pick([16, 32]), pad = r.int(0, 1), k = r.pick([10, 5]), h1 = Math.floor(M.outSize(s, 3, 1, pad) / 2), h2 = Math.floor(M.outSize(h1, 3, 1, pad) / 2);
    return { d: { s, c, a, b, pad, k }, q: `<p>The input is a batch of images with ${c} channel${c > 1 ? 's' : ''} and ${s} × ${s} pixels. Which number must stand in the place of <b>?</b></p>${code(`nn.Sequential(\n    nn.Conv2d(${c}, ${a}, kernel_size=3, padding=${pad}),\n    nn.ReLU(),\n    nn.MaxPool2d(2),\n    nn.Conv2d(${a}, ${b}, kernel_size=3, padding=${pad}),\n    nn.ReLU(),\n    nn.MaxPool2d(2),\n    nn.Flatten(),\n    nn.Linear(?, ${k}),\n)`)}`,
      ask: [whole('Height after the first pooling', h1), whole('Height after the second pooling', h2), whole('The missing number', h2 * h2 * b)], steps: [`First block: ${s} → ${M.outSize(s, 3, 1, pad)} → ${h1}, with ${a} channels.`, `Second block: ${h1} → ${M.outSize(h1, 3, 1, pad)} → ${h2}, with ${b} channels.`, `Flatten: ${h2} · ${h2} · ${b} = <b>${h2 * h2 * b}</b>.`] };
  } });
})(globalThis.DL);
