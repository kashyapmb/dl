/* Mock exams 11 and 12: derivations, three weight matrices, small programs. For the format see exams-1.js. */
(function (DL) {
  const R = String.raw;
  DL.mock([
    { title: 'Bias, variance and the next step', lesson: '02', parts: [
      ['People make 2% errors on a task. Three models are tested: A has 14% training error and 15% validation error. B has 2.5% and 13%. C has 13% and 24%. Give the problem of each model and one good next step.', 6,
        '<p>Bias = training error compared with people. Variance = validation error compared with training error.</p><ul><li><b>A:</b> gaps of 12% and 1%: high bias (underfitting). Next step: a larger model or longer training.</li><li><b>B:</b> gaps of 0.5% and 10.5%: high variance (overfitting). Next step: more data, dropout or L2.</li><li><b>C:</b> gaps of 11% and 11%: both. First a better model, until the training error is small. Then regularisation or more data.</li></ul><p>(2 points for each model: problem 1, step 1)</p>'],
      ['Draw the training loss and the validation loss over the epochs for a model that overfits. Label the axes and mark the best moment to stop.', 3,
        '<p>Horizontal axis: epochs. Vertical axis: loss. The training loss keeps falling. The validation loss first falls and later rises. The best moment is the lowest point of the <b>validation</b> curve (early stopping). Save the weights of this moment.</p>'],
      ['You have 600 samples for a cross-validation with 5 folds, and you compare 4 values for a hyperparameter. How many trainings are there, and how many samples are in each training? What do you do at the end?', 3,
        R`<p>$4\cdot5 = 20$ trainings. Each one uses 4 folds: 480 samples for training and 120 for validation. At the end, take the value with the best average, train one final model with all 600 samples, and test it once on separate test data.</p>`],
      ['Why may you use the test data only once, at the very end?', 3,
        '<p>If you look at the test result and then change the model, you choose a model that fits these test samples. The test result is then too good, and it no longer tells you how the model works on new data. Use validation data for all decisions.</p>'],
    ] },
    { title: 'Derive it yourself', lesson: '03', parts: [
      [R`$\tanh(x) = \frac{e^x-e^{-x}}{e^x+e^{-x}}$. Show with the quotient rule that $\tanh'(x) = 1-\tanh^2(x)$.`, 5,
        R`<p>$u = e^x-e^{-x}$ with $u' = e^x+e^{-x}$, and $v = e^x+e^{-x}$ with $v' = e^x-e^{-x}$. So $u' = v$ and $v' = u$.</p>$$\tanh'(x) = \frac{u'v-uv'}{v^2} = \frac{v^2-u^2}{v^2} = 1-\left(\frac uv\right)^2 = 1-\tanh^2(x)$$<p>Points: both derivatives (2), quotient rule (2), last step (1).</p>`],
      [R`$f(x_1,x_2) = x_1^2+x_2^3-3x_2$. Find all critical points and decide what type they are.`, 6,
        R`<p>$\nabla f = (2x_1,\; 3x_2^2-3)^T = 0$ gives $x_1 = 0$ and $x_2^2 = 1$. The points are $(0,1)$ and $(0,-1)$.</p>$$H = [[2&0\\0&6x_2]]$$<p>At $(0,1)$ the eigenvalues are 2 and 6: a <b>local minimum</b> with $f = -2$. At $(0,-1)$ they are 2 and −6: a <b>saddle point</b>.</p>`],
      ['Is this function convex? Give a reason.', 2,
        R`<p>No. The Hessian has a negative eigenvalue wherever $x_2 < 0$, for example $-6$ at $(0,-1)$. For a convex function, no eigenvalue may be negative at any point.</p>`],
      [R`Write down the gradients of $a^Tx$ and of $\|x\|_2^2$ with respect to $x$.`, 2,
        R`<p>$\nabla(a^Tx) = a$ and $\nabla\|x\|_2^2 = 2x$, because $\|x\|_2^2 = x_1^2+\dots+x_n^2$.</p>`],
    ] },
    { title: 'Softmax: from the derivation to the program', lesson: '04-2', intro: R`<p>$\hat y_i = \frac{e^{z_i}}{S}$ with $S = \sum_ke^{z_k}$, and $L = -\sum_iy_i\ln\hat y_i$ with a one-hot label $y$.</p>`, parts: [
      [R`Show that $\frac{\partial L}{\partial z_j} = \hat y_j-y_j$.`, 6,
        R`<p>Quotient rule with $\frac{\partial S}{\partial z_j} = e^{z_j}$. For $i = j$: $\frac{\partial\hat y_i}{\partial z_i} = \frac{e^{z_i}S-e^{z_i}e^{z_i}}{S^2} = \hat y_i(1-\hat y_i)$. For $i\ne j$: $\frac{\partial\hat y_i}{\partial z_j} = \frac{0-e^{z_i}e^{z_j}}{S^2} = -\hat y_i\hat y_j$.</p><p>$z_j$ changes every $\hat y_i$, so we add over all $i$:</p>$$\frac{\partial L}{\partial z_j} = -\sum_i\frac{y_i}{\hat y_i}\frac{\partial\hat y_i}{\partial z_j} = -y_j(1-\hat y_j)+\sum_{i\ne j}y_i\hat y_j = -y_j+\hat y_j\sum_iy_i = \hat y_j-y_j$$<p>The last step uses $\sum_iy_i = 1$. Points: case $i=j$ (2), case $i\ne j$ (2), sum (2).</p>`],
      [R`Calculate $\hat y$, the loss and the gradient for $z = (2, 0, 1)^T$. Class 3 is correct. ($e^2 = 7.389$, $e = 2.718$, $\ln 0.245 = -1.41$)`, 4,
        R`<p>$S = 7.389+1+2.718 = 11.107$, $\hat y = (0.665,\; 0.090,\; 0.245)^T$, $L = -\ln 0.245 = 1.41$, $\frac{\partial L}{\partial z} = (0.665,\; 0.090,\; -0.755)^T$. The three numbers add up to 0.</p>`],
      ['Write a NumPy function that gets the scores <code>Z</code> (one row for each sample) and the one-hot labels <code>Y</code>. It returns the average loss and the gradient for <code>Z</code>.', 5,
        R`<pre><code>def softmax_loss(Z, Y):
    Z = Z - Z.max(axis=1, keepdims=True)      # no overflow
    E = np.exp(Z)
    Y_hat = E / E.sum(axis=1, keepdims=True)
    m = len(Z)
    loss = -np.sum(Y * np.log(Y_hat)) / m
    return loss, (Y_hat - Y) / m</code></pre><p>Points: softmax over each row (2), <code>keepdims</code> (1), loss (1), gradient (1).</p>`],
    ] },
    { title: 'Backpropagation with three weight matrices', lesson: '05', intro: R`<p>A regression network has 2 inputs, two hidden layers with 2 neurons each (ReLU) and 1 output (identity). $L = \frac12(\hat y-y)^2$, $x = (2,1)^T$, $y = 1$.</p>$$W^{(1)} = [[0.3&-0.4\\0.5&0.2]],\quad b^{(1)} = [[0.1\\0.9]],\quad W^{(2)} = [[0.6&0.2\\-0.5&0.4]],\quad b^{(2)} = [[0.2\\0]],\quad W^{(3)} = [[0.5\\-1]],\quad b^{(3)} = 0.1$$`, parts: [
      ['How many parameters does the network have? Write the formula of the forward pass for one layer, with the shapes for layer 1.', 3,
        R`<p>$(4+2)+(4+2)+(2+1) = 15$. $h^{(l)} = f(W^{(l)T}h^{(l-1)}+b^{(l)})$. For layer 1: $(2{\times}2)(2{\times}1)+(2{\times}1) = 2{\times}1$.</p>`],
      ['Calculate the forward pass and the loss.', 4,
        R`<p>$z^{(1)} = [[0.6+0.5+0.1\\-0.8+0.2+0.9]] = [[1.2\\0.3]] = h^{(1)}$, $z^{(2)} = [[0.72-0.15+0.2\\0.24+0.12+0]] = [[0.77\\0.36]] = h^{(2)}$, $\hat y = 0.385-0.36+0.1 = 0.125$, $L = \frac12(-0.875)^2 = 0.383$.</p>`],
      ['Calculate all gradients in vector form.', 6,
        R`<p>All $z$ are positive, so all ReLU slopes are 1. $\delta^{(3)} = 0.125-1 = -0.875 = \frac{\partial L}{\partial b^{(3)}}$ and $\frac{\partial L}{\partial W^{(3)}} = h^{(2)}\delta^{(3)} = [[-0.674\\-0.315]]$.</p>$$\delta^{(2)} = W^{(3)}\delta^{(3)} = [[-0.4375\\0.875]] = \frac{\partial L}{\partial b^{(2)}},\qquad \frac{\partial L}{\partial W^{(2)}} = h^{(1)}\delta^{(2)T} = [[-0.525&1.05\\-0.131&0.2625]]$$$$\delta^{(1)} = W^{(2)}\delta^{(2)} = [[-0.0875\\0.5688]] = \frac{\partial L}{\partial b^{(1)}},\qquad \frac{\partial L}{\partial W^{(1)}} = x\,\delta^{(1)T} = [[-0.175&1.1375\\-0.0875&0.5688]]$$<p>(2 points for each layer)</p>`],
      [R`Update $w^{(3)}_{11}$ and $b^{(3)}$ with $\alpha = 0.1$.`, 2,
        R`<p>$w^{(3)}_{11} = 0.5+0.0674 = 0.567$, $b^{(3)} = 0.1+0.0875 = 0.1875$.</p>`],
    ] },
    { title: 'Weights of the right size, as a program', lesson: '07-1', parts: [
      ['Write two NumPy functions <code>xavier(n_in, n_out)</code> and <code>he(n_in, n_out)</code>. They return a random weight matrix (inputs × neurons).', 4,
        '<pre><code>def xavier(n_in, n_out):\n    return np.random.randn(n_in, n_out) * np.sqrt(2 / (n_in + n_out))\n\ndef he(n_in, n_out):\n    return np.random.randn(n_in, n_out) * np.sqrt(2 / n_in)</code></pre><p><code>randn</code> has variance 1. So multiply with the standard deviation, which is the <b>square root</b> of the variance.</p>'],
      ['A layer has 300 inputs and 100 neurons. Calculate variance and standard deviation for both methods. For which activation functions are they made?', 4,
        R`<p>Xavier: $\frac{2}{300+100} = 0.005$, standard deviation $0.071$, for tanh (and sigmoid). He: $\frac{2}{300} = 0.0067$, standard deviation $0.082$, for ReLU.</p>`],
      ['A deep tanh network starts (1) with all weights 0 and (2) with very large random weights. What happens in each case?', 4,
        '<p>(1) All neurons of a layer calculate the same thing. All hidden outputs are 0 and the gradients of the weights are 0, so the network does not learn. (2) The sums z are very large, so tanh gives almost only −1 and 1. There the curve is flat (saturated), its slope is almost 0, and the gradient vanishes.</p>'],
      ['Why may all biases start with 0?', 3,
        '<p>The random weights already make the neurons different, so the symmetry is broken. Every neuron gets another error and another gradient, also for its bias. After the first update the biases are different, too.</p>'],
    ] },
    { title: 'Positions, heads and shapes', lesson: '08-3', intro: R`<p>Positional encoding: $P(k,2i) = \sin\frac{k}{n^{2i/d}}$ and $P(k,2i+1) = \cos\frac{k}{n^{2i/d}}$. Here $d = 4$ and $n = 100$.</p>`, parts: [
      ['Why does a transformer need a positional encoding, but an RNN does not?', 2,
        '<p>Self-attention looks at all words at the same time. If the words change places, the outputs are the same, only in another order. So the order must be added to the word vectors. An RNN reads the words one after another, so it knows the order.</p>'],
      [R`Calculate the encoding vectors for $k = 0$ and $k = 1$. ($\sin1 = 0.841$, $\cos1 = 0.540$, $\sin0.1 = 0.100$, $\cos0.1 = 0.995$)`, 5,
        R`<p>$i = 0$: divide by $100^0 = 1$. $i = 1$: divide by $100^{2/4} = 10$.</p><p>$k = 0$: $(\sin0, \cos0, \sin0, \cos0) = (0, 1, 0, 1)$.<br>$k = 1$: $(\sin1, \cos1, \sin0.1, \cos0.1) = (0.841,\; 0.540,\; 0.100,\; 0.995)$.</p>`],
      [R`The word at place $k = 1$ has the vector $(0.5, -0.2, 0.1, 0.3)$. What goes into the first block?`, 2,
        R`<p>The sum: $(1.341,\; 0.340,\; 0.200,\; 1.295)$.</p>`],
      [R`A sentence has 6 words. The block has 2 heads, and the size of the vectors stays $D = 4$. Give the shapes of $Q$ and of the attention table for one head, and the shape of the output. How many weights do $W_Q$, $W_K$, $W_V$ and $W_O$ have together (without biases)?`, 4,
        R`<p>$D_h = 4/2 = 2$. $Q$: $6\times2$. Table: $6\times6$. Output after joining the heads: $6\times4$. Weights: four matrices of $4\times4$, together $4\cdot16 = 64$.</p>`],
      ['Name the other parts of an encoder block and say what they are good for.', 2,
        '<p>Residual connections: the gradient can go around the block, so deep stacks can be trained. Layer norm: keeps the values in a good range. MLP: works on every word alone and adds a non-linear step. (Two parts are enough.)</p>'],
    ] },
  ]);

  DL.mock([
    { title: 'Neurons that decide', lesson: '01', parts: [
      [R`Build "$x_1$ and not $x_2$" with one McCulloch–Pitts neuron. Give the type of each input and the threshold, and check all four input pairs.`, 4,
        R`<p>$x_1$ is excitatory, $x_2$ is inhibitory, $\Theta = 1$. $(1,0)$: sum $1\ge1$, output 1. $(0,0)$: sum 0, output 0. $(0,1)$ and $(1,1)$: the inhibitory input is active, output 0. ✓</p>`],
      ['A McCulloch–Pitts neuron must answer 1 if at least two of its three inputs are 1. Which threshold does it need? Which gates do you get with the thresholds 1 and 3?', 3,
        R`<p>$\Theta = 2$. With $\Theta = 1$ it is OR, with $\Theta = 3$ it is AND of three inputs.</p>`],
      [R`A perceptron has $w = (1,1)$, $b = -1.5$ and answers 1 if $z\ge0$. Which gate is it? Where does its border cross the two axes?`, 4,
        R`<p>$z(1,1) = 0.5\ge0$: output 1. $z(0,1) = z(1,0) = -0.5$ and $z(0,0) = -1.5$: output 0. This is <b>AND</b>. The border $x_1+x_2 = 1.5$ crosses the axes at $(1.5, 0)$ and $(0, 1.5)$.</p>`],
      ['Give one reason for the end of the first wave and one for the end of the second wave of neural networks. Give two reasons for the success since about 2006.', 4,
        '<p>First wave: one neuron cannot solve XOR (Minsky and Papert, 1969). Second wave: training needed too much computing power, deep networks had vanishing gradients, and the SVM often gave better results. Since 2006: fast hardware (GPU), much more data, better methods such as ReLU, good start weights and dropout. (1 point for each reason)</p>'],
    ] },
    { title: 'Logistic regression as a program', lesson: '04-1', parts: [
      ['Write three NumPy functions: <code>sigmoid(z)</code>, <code>train(X, y, alpha, steps)</code> and <code>predict(X, theta)</code>. <code>X</code> already has a column of ones. Use the vectorised gradient.', 7,
        R`<pre><code>def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def train(X, y, alpha, steps):
    m, n = X.shape
    theta = np.zeros(n)
    for _ in range(steps):
        y_hat = sigmoid(X @ theta)
        theta = theta - alpha / m * X.T @ (y_hat - y)
    return theta

def predict(X, theta):
    return (sigmoid(X @ theta) >= 0.5).astype(int)</code></pre><p>Points: sigmoid (1), start and loop (2), prediction and gradient (2), update (1), predict (1).</p>`],
      [R`Do the first step by hand: samples $x = 2$ with $y = 1$ and $x = -1$ with $y = 0$, start $\theta = (0,0)^T$, $\alpha = 1$, average cross-entropy. The first weight is the bias.`, 4,
        R`<p>$X = [[1&2\\1&-1]]$, $\hat y = [[0.5\\0.5]]$, $\hat y-y = [[-0.5\\0.5]]$, $\nabla L = \frac12X^T(\hat y-y) = \frac12[[0\\-1.5]] = [[0\\-0.75]]$. New: $\theta = (0,\; 0.75)^T$.</p>`],
      [R`Where does the cross-entropy loss come from? Explain it with the word "likelihood" in two or three sentences.`, 4,
        R`<p>The model gives the true label of one sample the probability $\hat y^{\,y}(1-\hat y)^{1-y}$. The likelihood is the product over all samples, and we want it as large as possible. The logarithm turns the product into a sum, and a minus sign turns "as large as possible" into "as small as possible". This is the cross-entropy.</p>`],
    ] },
    { title: 'Mini-batch training as a program', lesson: '06', parts: [
      ['Write a NumPy training loop for linear regression with mini-batches. <code>X</code> has a column of ones. Shuffle the data in every epoch.', 6,
        R`<pre><code>def train(X, y, alpha, epochs, batch):
    m, n = X.shape
    theta = np.zeros(n)
    for _ in range(epochs):
        order = np.random.permutation(m)
        for start in range(0, m, batch):
            i = order[start:start + batch]
            error = X[i] @ theta - y[i]
            theta = theta - alpha / len(i) * X[i].T @ error
    return theta</code></pre><p>Points: two loops (2), shuffle (1), choose the batch (1), gradient with the real batch size (1), update (1).</p>`],
      ['You have 1000 samples, batch size 64 and 20 epochs. How many updates are there? How large is the last batch of an epoch?', 3,
        R`<p>$1000/64 = 15.6$, so 16 batches per epoch and $20\cdot16 = 320$ updates. The last batch has $1000-15\cdot64 = 40$ samples.</p>`],
      ['Which change in the program gives you SGD, and which one gives batch gradient descent? Name one advantage of each.', 3,
        '<p><code>batch = 1</code> is stochastic gradient descent: many fast updates with little memory. <code>batch = m</code> is batch gradient descent: a smooth and exact path to the minimum.</p>'],
      ['Add momentum with the factor β. Write the two lines that change the weights, and say what momentum is good for.', 3,
        '<pre><code>z = beta * z - alpha * grad\ntheta = theta + z</code></pre><p><code>z</code> starts with zeros. Momentum keeps the direction of the last steps. So it goes faster through long flat valleys, and the zigzag becomes smaller.</p>'],
    ] },
    { title: 'Dropout in two hidden layers', lesson: '05', intro: R`<p>The network has two hidden layers with 2 ReLU neurons each and an identity output. $L = \frac12(\hat y-y)^2$, $x = (1,2)^T$, $y = 2$. Dropout uses the masks $m^{(1)} = (0,1)^T$ and $m^{(2)} = (1,1)^T$, <b>without rescaling</b>.</p>$$W^{(1)} = [[0.5&0.2\\0.1&0.4]],\quad b^{(1)} = [[0.2\\0.2]],\quad W^{(2)} = [[0.4&-0.3\\0.6&0.5]],\quad b^{(2)} = [[0.1\\0.1]],\quad W^{(3)} = [[1\\0.5]],\quad b^{(3)} = 0.3$$`, parts: [
      ['Calculate the forward pass with the masks, and the loss.', 4,
        R`<p>$z^{(1)} = [[0.5+0.2+0.2\\0.2+0.8+0.2]] = [[0.9\\1.2]]$, after the mask $h^{(1)} = [[0\\1.2]]$. $z^{(2)} = [[0.72+0.1\\0.6+0.1]] = [[0.82\\0.7]] = h^{(2)}$. $\hat y = 0.82+0.35+0.3 = 1.47$. $L = \frac12(-0.53)^2 = 0.140$.</p>`],
      [R`Calculate $\delta^{(3)}$, $\delta^{(2)}$, $\delta^{(1)}$ and the gradients of the three weight matrices.`, 6,
        R`<p>$\delta^{(3)} = -0.53$, $\frac{\partial L}{\partial W^{(3)}} = [[0.82\\0.7]](-0.53) = [[-0.435\\-0.371]]$.</p><p>$\delta^{(2)} = [[1\\0.5]](-0.53) = [[-0.53\\-0.265]]$, $\frac{\partial L}{\partial W^{(2)}} = [[0\\1.2]][[-0.53&-0.265]] = [[0&0\\-0.636&-0.318]]$.</p><p>$W^{(2)}\delta^{(2)} = [[-0.212+0.0795\\-0.318-0.1325]] = [[-0.1325\\-0.4505]]$. The mask stops the first error: $\delta^{(1)} = [[0\\-0.4505]]$ and $\frac{\partial L}{\partial W^{(1)}} = [[1\\2]][[0&-0.4505]] = [[0&-0.4505\\0&-0.901]]$.</p>`],
      ['Which parameters do not change in this step, and why? How many are they?', 3,
        R`<p>5 of 15. $w^{(1)}_{11}$, $w^{(1)}_{21}$ and $b^{(1)}_1$ go into the neuron that is off: its error is 0. $w^{(2)}_{11}$ and $w^{(2)}_{12}$ go out of this neuron: its value is 0.</p>`],
      [R`The network was trained with dropout probability $p$ and without rescaling. What do you do at test time, and why? What is different with inverted dropout?`, 2,
        R`<p>All neurons are on, so the next layer would get larger sums than in training. Multiply the outputs with $1-p$. Inverted dropout already divides by $1-p$ in training, so nothing changes at test time.</p>`],
    ] },
    { title: 'Regularisation in formulas', lesson: '07-2', parts: [
      [R`L2 regularisation means: minimise $L(w)$, but only with $\|w\|_2^2\le t$. Write down the Lagrange function. What happens to $\lambda$ if $t$ becomes smaller?`, 4,
        R`<p>$\mathcal L(w,\lambda) = L(w)+\lambda\big(\|w\|_2^2-t\big)$ with $\lambda\ge0$. A smaller $t$ is a stricter rule, so $\lambda$ becomes larger and the weights become smaller. The part $-\lambda t$ does not depend on $w$. That is why we minimise $L(w)+\lambda\|w\|_2^2$.</p>`],
      [R`The loss is $L_{new} = L+\frac{\lambda}{2m}\|w\|_2^2$. Derive the update rule and show why the method is also called "weight decay".`, 4,
        R`<p>$\frac{\partial L_{new}}{\partial w} = \frac{\partial L}{\partial w}+\frac{\lambda}{m}w$. So</p>$$w\leftarrow w-\alpha\Big(\frac{\partial L}{\partial w}+\frac\lambda mw\Big) = \Big(1-\frac{\alpha\lambda}{m}\Big)w-\alpha\frac{\partial L}{\partial w}$$<p>Before every normal step, $w$ is multiplied by a number a little below 1: it decays.</p>`],
      [R`Calculate one update for $w = (2,\; -0.5)$, $\frac{\partial L}{\partial w} = (0.4,\; 0.1)$, $\alpha = 0.1$, $\lambda = 2$, $m = 20$.`, 4,
        R`<p>$\frac{\alpha\lambda}{m} = 0.01$. New: $0.99\cdot(2,\; -0.5)-0.1\cdot(0.4,\; 0.1) = (1.98-0.04,\; -0.495-0.01) = (1.94,\; -0.505)$.</p>`],
      ['Early stopping uses "patience". Explain this word. Which weights do you keep?', 3,
        '<p>The validation loss jumps a little, so one bad epoch is no reason to stop. Patience is the number of epochs without a new best value that you still wait. Keep the weights of the epoch with the lowest validation loss, not the last ones.</p>'],
    ] },
    { title: 'A convolution layer in detail', lesson: '08-1', parts: [
      [R`The input has height 32, width 48 and 3 channels. A layer has 10 filters with height 3 and width 5, stride 1 (height) and 2 (width), and in total 2 rows and 4 columns of zeros around the image. Calculate the output shape and the number of parameters.`, 5,
        R`<p>Height: $\lfloor\frac{32+2-3}{1}\rfloor+1 = 32$. Width: $\lfloor\frac{48+4-5}{2}\rfloor+1 = 23+1 = 24$. Output: $32\times24\times10$. Parameters: $3\cdot5\cdot3\cdot10+10 = 460$.</p>`],
      ['What is the difference between equivariance and invariance to translation? Which part of a CNN gives you which one?', 4,
        '<p>Equivariance: if the object moves in the image, the pattern in the feature map moves in the same way. Convolution gives this, because the same kernel is used at every place. Invariance: the output stays the same, although the object moves a little. Max pooling gives this for small movements.</p>'],
      ['Read this model for an RGB image with 32 × 32 pixels. Give the shape after each layer and the value of N.<pre><code>nn.Conv2d(3, 16, 5, padding=2)\nnn.ReLU()\nnn.MaxPool2d(2)\nnn.Conv2d(16, 32, 3)\nnn.MaxPool2d(2)\nnn.Flatten()\nnn.Linear(N, 10)</code></pre>', 4,
        R`<p>$16\times32\times32$, after pooling $16\times16\times16$, second convolution $32\times14\times14$, after pooling $32\times7\times7$. So $N = 32\cdot7\cdot7 = 1568$. ReLU does not change the shape.</p>`],
      ['Why does a fully connected layer need so many more parameters than a convolution layer? Name the two reasons.', 2,
        '<p>In a convolution layer every output sees only a small window (local connections), and all places use the same kernel (shared weights). A fully connected layer has its own weight for every pair of input and output.</p>'],
    ] },
  ]);
})(globalThis.DL);
