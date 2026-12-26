/* Mock exams 3 and 4. For the format see exams-1.js. */
(function (DL) {
  const R = String.raw;
  DL.mock([
    { title: 'Classic machine learning', lesson: '02', parts: [
      ['Name the four types of learning and give one example for each.', 4,
        '<ul><li>Supervised: samples with labels, for example photos labelled "cat" or "dog".</li><li>Unsupervised: no labels, for example clustering customers into groups.</li><li>Semi-supervised: a few labels and very many samples without labels, for example medical images where only some are labelled.</li><li>Reinforcement learning: an agent acts and gets rewards, for example learning to play Go.</li></ul>'],
      [R`Class A has the points $(1,1), (1,3), (0,0)$. Class B has the points $(3,2), (4,4), (5,2)$. Classify the point $(2,2)$ with k-NN for $k = 1$ and for $k = 3$.`, 4,
        R`<p>Squared distances: A: $2, 2, 8$. B: $1, 8, 9$.</p><p>$k=1$: the closest point is $(3,2)$, so <b>B</b>. $k=3$: the closest points are $(3,2)$ (B), $(1,1)$ (A) and $(1,3)$ (A), so <b>A</b>.</p>`],
      ['A tree node has 8 "yes" and 4 "no" samples. A question splits it into a left group with 6 "yes" and a right group with 2 "yes" and 4 "no". Calculate the Gini value before the split, the weighted value after it, and the gain.', 4,
        R`<p>Before: $1-(\frac{8}{12})^2-(\frac{4}{12})^2 = 0.444$.</p><p>Left: 0 (only one class). Right: $1-(\frac26)^2-(\frac46)^2 = 0.444$. Weighted: $\frac{6}{12}\cdot0+\frac{6}{12}\cdot0.444 = 0.222$.</p><p>Gain: $0.444-0.222 = 0.222$.</p>`],
      [R`Standardise the values $2, 4, 6$ with the z-score. Why is scaling important for k-NN? ($\sqrt{8/3} = 1.633$)`, 3,
        R`<p>$\mu = 4$, $\sigma = \sqrt{\frac{4+0+4}{3}} = 1.633$. Result: $-1.225,\; 0,\; 1.225$.</p><p>k-NN compares distances. Without scaling, the feature with the largest numbers decides almost alone.</p>`],
    ] },
    { title: 'Derivatives and critical points', lesson: '03', parts: [
      [R`Calculate the derivatives of $x^2e^x$, $\ln(x^2+4)$ and $(2x-1)^3$.`, 6,
        R`<p>Product rule: $2xe^x+x^2e^x = (x^2+2x)e^x$.</p><p>Chain rule: $\frac{2x}{x^2+4}$.</p><p>Chain rule: $3(2x-1)^2\cdot2 = 6(2x-1)^2$.</p>`],
      [R`$f(x_1,x_2) = x_1^2+x_1x_2+x_2^2-3x_1$. Find the critical point.`, 4,
        R`<p>$\nabla f = (2x_1+x_2-3,\; x_1+2x_2)^T = 0$. The second equation gives $x_1 = -2x_2$. In the first one: $-4x_2+x_2 = 3$, so $x_2 = -1$ and $x_1 = 2$.</p>`],
      ['Decide with the Hessian what type of point it is. Give the eigenvalues.', 3,
        R`<p>$H = [[2&1\\1&2]]$. $(2-\lambda)^2-1 = 0$ gives $\lambda = 1$ and $\lambda = 3$. Both are positive: a <b>minimum</b>. $H$ is the same everywhere, so $f$ is convex and the minimum is global.</p>`],
      [R`Calculate $\|x\|_1$ and $\|x\|_2$ for $x = (3,-4,0)^T$.`, 2, R`<p>$\|x\|_1 = 3+4+0 = 7$ and $\|x\|_2 = \sqrt{9+16} = 5$.</p>`],
    ] },
    { title: 'Logistic regression', lesson: '04-1', intro: R`<p>A model has $w = (0.5, 1)^T$ and $b = -1$. One sample is $x = (2,1)^T$ with the truth $y = 1$.</p>`, parts: [
      ['Why do we use cross-entropy and not the squared error for logistic regression? Give two reasons.', 3,
        '<p>With the sigmoid inside, the squared error is not convex: it can have flat regions and local minima. Cross-entropy is convex here. And cross-entropy gives a large gradient when the model is very wrong, while the squared error learns slowly there.</p>'],
      [R`Calculate $z$, $\hat y$ and the loss. ($\sigma(1) = 0.731$, $\ln 0.731 = -0.313$)`, 4,
        R`<p>$z = 0.5\cdot2+1\cdot1-1 = 1$, $\hat y = 0.731$, $L = -\ln 0.731 = 0.313$.</p>`],
      [R`Calculate the gradients of $w$ and $b$ and do one step with $\alpha = 0.5$.`, 5,
        R`<p>$\hat y-y = -0.269$. $\frac{\partial L}{\partial w} = -0.269\,(2,1)^T = (-0.538,\,-0.269)^T$, $\frac{\partial L}{\partial b} = -0.269$.</p><p>New: $w = (0.769,\; 1.134)^T$ and $b = -0.866$ (with rounding, $-0.865$ is also correct).</p>`],
      ['Write down the equation of the border between the classes for the old weights. What shape does it have?', 3,
        R`<p>The border is where $\hat y = 0.5$, so $z = 0$: $0.5x_1+x_2-1 = 0$, or $x_2 = 1-0.5x_1$. It is a straight line.</p>`],
    ] },
    { title: 'Backpropagation with sigmoid', lesson: '05', intro: R`<p>A network has 2 inputs, 2 hidden neurons and 1 output. All neurons use the <b>sigmoid</b> function, there are no biases, and $L = \frac12(\hat y-y)^2$.</p>$$x = [[1\\2]],\quad W^{(1)} = [[0.5&-0.5\\0.25&0.5]],\quad W^{(2)} = [[1\\-1]],\quad y = 1$$<p>($\sigma(1) = 0.731$, $\sigma(0.5) = 0.622$, $\sigma(0.109) = 0.527$)</p>`, parts: [
      ['Calculate the forward pass and the loss.', 5,
        R`<p>$z^{(1)} = [[0.5+0.5\\-0.5+1]] = [[1\\0.5]]$, $h = [[0.731\\0.622]]$, $z^{(2)} = 0.731-0.622 = 0.109$, $\hat y = 0.527$, $L = \frac12(0.527-1)^2 = 0.112$.</p>`],
      [R`Calculate $\delta^{(2)}$ and $\frac{\partial L}{\partial W^{(2)}}$.`, 4,
        R`<p>$\delta^{(2)} = (\hat y-y)\,\hat y(1-\hat y) = -0.473\cdot0.249 = -0.118$.</p><p>$\frac{\partial L}{\partial W^{(2)}} = h\,\delta^{(2)} = [[-0.086\\-0.073]]$.</p>`],
      [R`Calculate $\delta^{(1)}$ and $\frac{\partial L}{\partial W^{(1)}}$.`, 5,
        R`<p>Slopes: $0.731\cdot0.269 = 0.197$ and $0.622\cdot0.378 = 0.235$.</p><p>$\delta^{(1)} = [[1\\-1]](-0.118)\odot[[0.197\\0.235]] = [[-0.023\\0.028]]$.</p><p>$\frac{\partial L}{\partial W^{(1)}} = x\,\delta^{(1)T} = [[-0.023&0.028\\-0.046&0.055]]$ (small rounding differences are fine).</p>`],
      ['Compare the size of the gradients in both layers. What problem do you see?', 1,
        '<p>The gradients of the first layer are smaller. With many sigmoid layers they become almost 0: the vanishing gradient problem.</p>'],
    ] },
    { title: 'Regularisation', lesson: '07-2', parts: [
      ['How do you see overfitting in the training and validation curves?', 2,
        '<p>The training loss keeps falling, but the validation loss stops falling or goes up again. The gap between the curves grows.</p>'],
      [R`$w = 3$, $\alpha = 0.1$, $\lambda = 20$, $m = 200$. The average data gradient is $-0.4$. Calculate the new weight with L2 regularisation.`, 4,
        R`<p>$w \leftarrow (1-\frac{\alpha\lambda}{m})w-\alpha\nabla L = (1-0.01)\cdot3+0.1\cdot0.4 = 2.97+0.04 = 3.01$.</p>`],
      ['Compare L1 and L2: what happens to the weights, and when would you use L1?', 2,
        '<p>L2 makes all weights smaller, but normally not exactly 0. L1 makes many weights exactly 0, so it selects features. Use L1 if you think that only a few features are useful.</p>'],
      [R`A layer gives $h = (1, 4, 2, 5)$. Inverted dropout with $p = 0.25$ uses the mask $(1, 0, 1, 1)$. Give the output in training and at test time.`, 3,
        R`<p>Training: $\frac{1}{1-0.25} = 1.333$, so $(1.33,\; 0,\; 2.67,\; 6.67)$. Test time: no dropout and no scaling, so $(1, 4, 2, 5)$.</p>`],
      ['Write a NumPy function <code>dropout(H, p, training)</code> for inverted dropout. <code>p</code> is the share of neurons that are switched off.', 4,
        R`<pre><code>def dropout(H, p, training):
    if not training:
        return H
    mask = np.random.rand(*H.shape) >= p
    return H * mask / (1 - p)</code></pre><p>Points: no change at test time (1), random mask with the shape of H (1), correct side of $p$ (1), scaling with $\frac{1}{1-p}$ (1).</p>`],
    ] },
    { title: 'LSTM and GRU', lesson: '08-3', parts: [
      ['Name the three gates of an LSTM and explain what each one does.', 3,
        '<p>Forget gate: how much of the old memory is kept. Input gate: how much new information is written. Output gate: how much of the memory is shown as the hidden state.</p>'],
      [R`LSTM: $F_t = 0.5$, $I_t = 1$, $O_t = 0.5$, $C_{t-1} = 2$, $\tilde C_t = 0.5$. Calculate $C_t$ and $h_t$. ($\tanh 1.5 = 0.905$)`, 4,
        R`<p>$C_t = 0.5\cdot2+1\cdot0.5 = 1.5$. $h_t = 0.5\cdot\tanh(1.5) = 0.453$.</p>`],
      [R`GRU: $h_{t-1} = 0.6$, $\tilde h_t = -0.2$, $Z_t = 0.75$. Calculate $h_t$ with the formula from the lecture. How does a GRU differ from an LSTM?`, 4,
        R`<p>$h_t = Z_th_{t-1}+(1-Z_t)\tilde h_t = 0.45-0.05 = 0.40$.</p><p>A GRU has two gates (update and reset) instead of three and no separate memory cell. So it has fewer parameters.</p>`],
      ['Why can an LSTM learn longer dependencies than a simple RNN?', 2,
        R`<p>The memory $C_t$ is changed mainly by adding, not by repeated multiplication with a weight matrix. If the forget gate is near 1, the gradient can flow back over many steps almost unchanged.</p>`],
      ['What is the bottleneck of an encoder-decoder model without attention?', 2,
        '<p>The whole input sentence must fit into one context vector of fixed size. With long sentences, information from the beginning is lost.</p>'],
    ] },
  ]);
  DL.mock([
    { title: 'From the first neuron to deep learning', lesson: '01', parts: [
      ['Compare a biological neuron with an artificial neuron. Name three pairs of parts that match.', 3,
        '<p>For example: dendrites (receive signals) and inputs; the strength of a synapse and a weight; the cell body adds the signals and the weighted sum; the axon with its signal and the output after the activation function.</p>'],
      [R`Build a McCulloch–Pitts neuron for "$x_1$ and not $x_2$". Which input is inhibitory, and what is $\Theta$? Check all four pairs of inputs.`, 4,
        R`<p>$x_2$ is inhibitory and $\Theta = 1$.</p><p>$(0,0)$: sum $0 < 1$, output 0. $(1,0)$: sum $1 \ge 1$, output 1. $(0,1)$ and $(1,1)$: the inhibitory input is active, output 0.</p>`],
      ['How do you change a threshold into a bias?', 2,
        R`<p>$\sum_iw_ix_i \ge \Theta$ is the same as $\sum_iw_ix_i-\Theta \ge 0$. So $b = -\Theta$.</p>`],
      [R`A step neuron has $w = (1,1,1)^T$ and $b = -1.5$. For which inputs from $\{0,1\}^3$ is the output 1? Describe the function in words.`, 3,
        '<p>The output is 1 if at least two of the three inputs are 1. It is a majority vote.</p>'],
      ['Why did deep learning become so successful only after about 2009? Name three reasons.', 3,
        '<p>Much more data (for example ImageNet), fast hardware (GPUs), and better algorithms (for example ReLU, better initialisation, dropout, batch normalisation).</p>'],
    ] },
    { title: 'Matrices', lesson: '03', intro: R`<p>$A = [[1&2&0\\0&1&-1]]$, $\;B = [[2&1\\0&3\\1&-1]]$, $\;x = [[1\\2]]$.</p>`, parts: [
      [R`Which of these products are possible, and what shape do they have? $AB$, $BA$, $Ax$, $A^Tx$`, 4,
        R`<p>$AB$: $2\times2$. $BA$: $3\times3$. $Ax$: not possible ($2\times3$ and $2\times1$). $A^Tx$: $3\times1$.</p>`],
      [R`Calculate $AB$.`, 4, R`<p>$AB = [[1\cdot2+0+0&1+6+0\\0+0-1&0+3+1]] = [[2&7\\-1&4]]$.</p>`],
      [R`Give the matrix $B^TA^T$ without a new matrix multiplication. Which rule do you use?`, 3,
        R`<p>$B^TA^T = (AB)^T = [[2&-1\\7&4]]$. The transpose of a product turns the order around.</p>`],
      [R`Show that $X^TX$ is symmetric and positive semidefinite for every matrix $X$.`, 4,
        R`<p>Symmetric: $(X^TX)^T = X^T(X^T)^T = X^TX$.</p><p>Positive semidefinite: $v^TX^TXv = (Xv)^T(Xv) = \|Xv\|_2^2 \ge 0$ for every $v$.</p>`],
    ] },
    { title: 'Softmax regression: one full step', lesson: '04-2', intro: R`<p>A model has 2 inputs and 3 classes.</p>$$x = [[1\\2]],\quad W = [[1&0&-1\\0.5&1&0]],\quad b = [[0\\0\\1]]$$<p>The second class is correct. ($e^2 = 7.389$, $\ln 0.468 = -0.759$)</p>`, parts: [
      ['Why is the truth written as a one-hot vector? Write it down.', 2,
        R`<p>$y = (0,1,0)^T$. The classes have no order, so we must not use the numbers 1, 2, 3 as values. A one-hot vector is also a probability distribution that we can compare with the output.</p>`],
      ['Calculate the scores, the probabilities and the loss.', 6,
        R`<p>$z = W^Tx+b = [[1+1\\0+2\\-1+0+1]] = [[2\\2\\0]]$. Sum: $7.389+7.389+1 = 15.778$.</p><p>$\hat y = (0.468,\; 0.468,\; 0.063)^T$, $L = -\ln 0.468 = 0.759$.</p>`],
      ['Calculate the gradients of $W$ and $b$.', 5,
        R`<p>$\delta = \hat y-y = (0.468,\; -0.532,\; 0.063)^T = \frac{\partial L}{\partial b}$.</p><p>$\frac{\partial L}{\partial W} = x\,\delta^T = [[0.468&-0.532&0.063\\0.937&-1.063&0.127]]$. If you double the rounded numbers, you get 0.936, −1.064 and 0.126. That is also correct.</p>`],
      ['Check your result: what is the sum of the entries of the bias gradient, and why?', 2,
        R`<p>The sum is 0 (up to rounding). Both $\hat y$ and $y$ add up to 1, so their difference adds up to 0.</p>`],
    ] },
    { title: 'A whole batch at once', lesson: '05', parts: [
      ['Write a NumPy function <code>forward(X, W1, b1, W2, b2)</code> for a batch with one sample per row. Use ReLU in the hidden layer and softmax at the output.', 5,
        R`<pre><code>def forward(X, W1, b1, W2, b2):
    H = np.maximum(0, X @ W1 + b1)
    Z = H @ W2 + b2
    E = np.exp(Z - Z.max(axis=1, keepdims=True))
    return E / E.sum(axis=1, keepdims=True)</code></pre><p>Points: hidden layer (1), ReLU (1), output layer (1), softmax per row (1), stable version with maximum and <code>keepdims</code> (1).</p>`],
      [R`The network has 10 inputs, 20 hidden neurons and 4 outputs. The batch has 32 samples. Give the shapes of $X$, $W^{(1)}$, $H$, $W^{(2)}$ and the output.`, 4,
        R`<p>$X: 32\times10$, $W^{(1)}: 10\times20$, $H: 32\times20$, $W^{(2)}: 20\times4$, output: $32\times4$. (1 point less for each mistake)</p>`],
      [R`Two samples give $H = [[2&0\\1&3]]$ and the output errors $\Delta = [[1\\-2]]$. The loss is the average over the batch. Calculate $\frac{\partial L}{\partial W^{(2)}}$ and $\frac{\partial L}{\partial b^{(2)}}$.`, 4,
        R`<p>$\frac12H^T\Delta = \frac12[[2&1\\0&3]][[1\\-2]] = \frac12[[0\\-6]] = [[0\\-3]]$.</p><p>$\frac{\partial L}{\partial b^{(2)}} = \frac12(1-2) = -0.5$.</p>`],
      ['Why do we call <code>optimizer.zero_grad()</code> in every PyTorch training step?', 2,
        '<p>PyTorch adds new gradients to the old ones. Without deleting them, the update would use the sum of the gradients of all earlier steps.</p>'],
    ] },
    { title: 'Reading curves and counting steps', lesson: '06', parts: [
      ['Three trainings end like this. (A) Training loss high, validation loss high. (B) Training loss very low, validation loss rising. (C) Both losses low and almost equal. Name each case and one good next action.', 6,
        '<ul><li>A: underfitting. Train longer, use a larger model, or use less regularisation.</li><li>B: overfitting. More data, augmentation, dropout, L2, or early stopping.</li><li>C: good fit. Stop here and measure once on the test set.</li></ul>'],
      ['10,000 samples, batch size 128, 3 epochs. How many updates are made in total? How many samples are in the last batch of each epoch?', 4,
        R`<p>$10000/128 = 78.125$, so 79 updates per epoch and $237$ in total. Last batch: $10000-78\cdot128 = 16$ samples.</p>`],
      ['What is a saddle point, and why is it a problem for gradient descent?', 2,
        '<p>A point with gradient 0 that goes up in some directions and down in others. The gradient near it is very small, so plain gradient descent almost stops there.</p>'],
      [R`Write down the momentum update. What does $\beta = 0$ mean, and what does $\beta = 0.9$ mean?`, 3,
        R`<p>$z_k = \beta z_{k-1}-\alpha\nabla f(x_{k-1})$, $x_k = x_{k-1}+z_k$. $\beta = 0$: normal gradient descent. $\beta = 0.9$: 90% of the last update is kept, so the path is smoother and faster in a constant direction.</p>`],
    ] },
    { title: 'Convolution by hand', lesson: '08-1', intro: R`<p>$$I = [[2&0&1&3\\1&1&0&2\\0&3&1&0\\2&1&0&1]],\qquad K = [[1&0\\-1&1]]$$</p>`, parts: [
      [R`Calculate the output for stride 1 and no padding (as in a CNN, without turning the kernel).`, 6,
        R`<p>The output is $3\times3$. For example, top left: $1\cdot2+0\cdot0-1\cdot1+1\cdot1 = 2$.</p>$$[[2&-1&3\\4&-1&-1\\-1&2&2]]$$`],
      [R`Apply $2\times2$ max pooling with stride 2 to $I$.`, 3, R`<p>$[[2&3\\3&1]]$</p>`],
      [R`An image has $28\times28$ pixels. The kernel is $5\times5$, padding 2 on each side, stride 2. What is the output size?`, 3,
        R`<p>$\left\lfloor\frac{28+4-5}{2}\right\rfloor+1 = \lfloor13.5\rfloor+1 = 14$, so $14\times14$.</p>`],
      [R`A layer has 16 input channels and 32 filters of size $5\times5$. How many parameters does it have?`, 3,
        R`<p>$5\cdot5\cdot16\cdot32+32 = 12{,}800+32 = 12{,}832$.</p>`],
    ] },
  ]);
})(globalThis.DL);
