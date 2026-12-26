/* Mock exams 7 and 8. For the format see exams-1.js. */
(function (DL) {
  const R = String.raw;
  DL.mock([
    { title: 'XNOR and the power of hidden layers', lesson: '01', parts: [
      ['XNOR gives 1 if both inputs are equal. Build it with two hidden step neurons and one output step neuron. Give all weights and biases and check all four pairs of inputs.', 6,
        R`<p>One possible solution: XNOR = AND or NOR.</p><p>AND: $w = (1,1)$, $b = -1.5$. NOR: $w = (-1,-1)$, $b = 0.5$. Output (OR): $w = (1,1)$, $b = -0.5$.</p><p>$(0,0)$: AND 0, NOR 1, output 1. $(0,1)$ and $(1,0)$: 0, 0, output 0. $(1,1)$: 1, 0, output 1.</p>`],
      ['Draw the four points for AND and for XNOR. Which one is linearly separable?', 3,
        '<p>AND is linearly separable: one line can separate (1,1) from the other three points. XNOR is not: the two points with output 1 are on opposite corners.</p>'],
      ['What does the universal approximation theorem say? Name one thing that it does not say.', 3,
        '<p>One hidden layer with enough neurons and a non-linear activation function (for example sigmoid) can approximate every continuous function on a closed, bounded region as closely as we want. It does not say how many neurons are needed, or that training will find the right weights.</p>'],
      ['What is the difference between features in classic machine learning and in deep learning?', 3,
        '<p>Classic: an expert designs the features by hand, for example edges, and then a simple model is trained on them. Deep learning: the network learns the features itself, from simple ones in the first layers to complex ones in the later layers.</p>'],
    ] },
    { title: 'Bayes and generative models', lesson: '08-2', intro: '<p>2% of all people have an illness. A test finds 90% of the ill people. It also says "ill" for 8% of the healthy people.</p>', parts: [
      ['The test says "ill". How likely is it that the person is really ill?', 5,
        R`<p>Ill and positive: $0.02\cdot0.90 = 0.018$. Healthy and positive: $0.98\cdot0.08 = 0.0784$.</p><p>$p = \frac{0.018}{0.018+0.0784} = \frac{0.018}{0.0964} = 0.187$.</p>`],
      ['Write down the formula of Bayes. Name prior, likelihood, evidence and posterior, and give their values in this example.', 4,
        R`<p>$p(z|x) = \frac{p(x|z)\,p(z)}{p(x)}$. Prior $p(z) = 0.02$. Likelihood $p(x|z) = 0.90$. Evidence $p(x) = 0.0964$. Posterior $p(z|x) = 0.187$.</p>`],
      ['Which metric of a classifier is the result of the first part? What do you learn about rare classes?', 3,
        '<p>It is the precision: how often is a positive answer correct? If a class is rare, even a small false positive rate gives more false alarms than real cases.</p>'],
      ['Explain the difference between a generative and a discriminative model. Give one example for each.', 3,
        '<p>A discriminative model learns the border between the classes: $p(z|x)$, the probability of class $z$ for a given input $x$. It can only classify. Example: logistic regression.</p><p>A generative model learns the distribution of the data itself: $p(x,z) = p(x|z) p(z)$. It can classify and also create new samples. Example: a VAE.</p>'],
    ] },
    { title: 'Linear regression as a program', lesson: '04-1', parts: [
      [R`Write a NumPy function that trains linear regression with gradient descent. Inputs: <code>X</code> (with a column of ones), <code>y</code> (a vector with one number per sample), the learning rate and the number of steps. The loss is $\frac{1}{2m}\|X\theta-y\|^2$.`, 8,
        R`<pre><code>def train(X, y, alpha, steps):
    m, n = X.shape
    theta = np.zeros(n)
    for _ in range(steps):
        error = X @ theta - y
        grad = X.T @ error / m
        theta = theta - alpha * grad
    return theta</code></pre><p>Points: start values with the right shape (1), loop (1), prediction (1), error (1), gradient with $X^T$ (2), division by $m$ (1), update with the minus sign (1).</p>`],
      [R`There are 100 samples with 3 features. Give the shapes of $X$ (with ones), $\theta$, $X\theta$ and $X^T(X\theta-y)$.`, 4,
        R`<p>$X: 100\times4$, $\theta: 4\times1$, $X\theta: 100\times1$, $X^T(X\theta-y): 4\times1$.</p>`],
      ['The loss is 5.0, 8.1, 14.7, 31.2 in the first four steps. What is wrong, and what do you change?', 3,
        '<p>The loss grows, so the learning rate is too large: every step jumps over the valley and lands higher. Use a smaller learning rate, for example 10 times smaller. Also check that the features are scaled and that the update has a minus sign.</p>'],
    ] },
    { title: 'Backpropagation with two outputs', lesson: '05', intro: R`<p>A regression network has 2 inputs, 2 hidden neurons (ReLU) and 2 outputs (identity). There are no biases, and $L = \frac12\sum_j(\hat y_j-y_j)^2$.</p>$$x = [[2\\1]],\quad W^{(1)} = [[0.5&1\\1&-1]],\quad W^{(2)} = [[1&0.5\\-1&1]],\quad y = [[0\\3]]$$`, parts: [
      ['Calculate the forward pass and the loss.', 5,
        R`<p>$z^{(1)} = [[1+1\\2-1]] = [[2\\1]] = h$, $\hat y = [[2-1\\1+1]] = [[1\\2]]$, $L = \frac12(1^2+(-1)^2) = 1$.</p>`],
      [R`Calculate $\delta^{(2)}$ and $\frac{\partial L}{\partial W^{(2)}}$.`, 4,
        R`<p>$\delta^{(2)} = \hat y-y = [[1\\-1]]$, $\frac{\partial L}{\partial W^{(2)}} = h\,\delta^{(2)T} = [[2&-2\\1&-1]]$.</p>`],
      [R`Calculate $\delta^{(1)}$ and $\frac{\partial L}{\partial W^{(1)}}$.`, 4,
        R`<p>$\delta^{(1)} = W^{(2)}\delta^{(2)}\odot[[1\\1]] = [[1-0.5\\-1-1]] = [[0.5\\-2]]$, $\frac{\partial L}{\partial W^{(1)}} = x\,\delta^{(1)T} = [[1&-4\\0.5&-2]]$.</p>`],
      [R`Update $W^{(1)}$ with $\alpha = 0.1$.`, 2, R`<p>$W^{(1)} = [[0.5-0.1&1+0.4\\1-0.05&-1+0.2]] = [[0.4&1.4\\0.95&-0.8]]$.</p>`],
    ] },
    { title: 'Mini-batches and momentum', lesson: '06', parts: [
      ['Write the mini-batch training algorithm as pseudo-code.', 6,
        '<pre><code>choose start weights W, learning rate a, batch size b\nfor epoch = 1, 2, ..., E:\n    shuffle the training data\n    for each batch of b samples:\n        forward pass and loss\n        backward pass: average gradient g of the batch\n        W = W - a * g\n    calculate the validation loss</code></pre><p>Points: start values (1), loop over epochs (1), shuffle (1), loop over batches (1), gradient (1), update (1).</p>'],
      ['Why do we shuffle the data in every epoch?', 2,
        '<p>If the data is sorted, for example by class, the gradient of a batch points in a one-sided direction. With new random batches, each one is a better picture of the whole dataset.</p>'],
      ['What is the disadvantage of a very large batch, and what is the disadvantage of a very small one?', 2,
        '<p>Very large: much memory and few updates per epoch. Very small: noisy gradients, and the GPU is not used well.</p>'],
      [R`$f(x) = \frac12x^2$, $x_0 = 4$, $\alpha = 0.5$, $\beta = 0.5$, $z_0 = 0$. Calculate three momentum steps. What do you see in the last one?`, 5,
        R`<p>$\nabla f = x$. Step 1: $z = -2$, $x = 2$. Step 2: $z = 0.5\cdot(-2)-0.5\cdot2 = -2$, $x = 0$. Step 3: $z = 0.5\cdot(-2)-0 = -1$, $x = -1$.</p><p>The gradient at the minimum is 0, but the momentum carries the point past it (overshooting).</p>`],
    ] },
    { title: 'A CNN from input to output', lesson: '08-1', intro: R`<p>The input is a grey image with $28\times28$ pixels. The layers are: convolution $3\times3$ (padding 1 on each side, stride 1, 8 filters), max pooling $2\times2$ (stride 2), convolution $5\times5$ (no padding, stride 1, 16 filters), max pooling $2\times2$ (stride 2), fully connected layer with 10 outputs.</p>`, parts: [
      ['Give the output shape after every layer.', 5,
        R`<p>$28\times28\times8$, then $14\times14\times8$, then $10\times10\times16$, then $5\times5\times16$ (400 values), then 10.</p>`],
      ['How many parameters does the network have?', 4,
        R`<p>Convolution 1: $3\cdot3\cdot1\cdot8+8 = 80$. Convolution 2: $5\cdot5\cdot8\cdot16+16 = 3216$. Fully connected: $400\cdot10+10 = 4010$. Pooling: 0. Total: 7306.</p>`],
      ['What is the job of a pooling layer? What is the difference between max and average pooling?', 3,
        '<p>It makes the feature maps smaller, so later layers need less work and see a larger part of the image. Small movements change the result less. Max pooling keeps the strongest answer, average pooling keeps the mean.</p>'],
      ['What is the classic order of the layers in one CNN block? Why do we use several blocks?', 3,
        '<p>Convolution, normalisation, activation, pooling. The first blocks find simple things such as edges. Later blocks combine them to shapes and objects.</p>'],
    ] },
  ]);
  DL.mock([
    { title: 'From raw data to a model', lesson: '02', parts: [
      ['Name the four steps of the machine learning pipeline. What changes with deep learning?', 5,
        '<p>Data acquisition, preprocessing, feature extraction, training or classification. In deep learning the network learns the features itself, so the last two steps become one.</p>'],
      [R`Scale the values $10, 20, 40$ with min-max scaling. A new test value is $50$. What is its scaled value?`, 3,
        R`<p>$0,\; \frac{10}{30} = 0.333,\; 1$. Test value: $\frac{50-10}{30} = 1.333$. Values above 1 are possible, because the minimum and maximum come from the training data.</p>`],
      ['Classification, regression or clustering? (1) Predict the price of a flat. (2) Find groups of similar customers without labels. (3) Decide if an email is spam. (4) Recognise a handwritten digit.', 4,
        '<p>(1) Regression. (2) Clustering. (3) Classification with two classes. (4) Classification with ten classes.</p>'],
      ['What makes a good cluster?', 1, '<p>Samples in the same cluster are close to each other, and far from samples of other clusters.</p>'],
      ['What is the idea of a support vector machine? What are support vectors?', 2,
        '<p>It looks for the border with the largest margin between the classes. The support vectors are the points at the edge of this margin. Only they decide where the border is.</p>'],
    ] },
    { title: 'Derivatives that every network needs', lesson: '03', parts: [
      [R`Show that $\sigma'(z) = \sigma(z)(1-\sigma(z))$ for $\sigma(z) = \frac{1}{1+e^{-z}}$.`, 4,
        R`<p>$\sigma'(z) = \frac{e^{-z}}{(1+e^{-z})^2} = \frac{1}{1+e^{-z}}\cdot\frac{e^{-z}}{1+e^{-z}}$. The second factor is $\frac{(1+e^{-z})-1}{1+e^{-z}} = 1-\sigma(z)$.</p>`],
      ['Where is this slope the largest, and how large is it?', 2, R`<p>At $z = 0$: $\sigma(0) = 0.5$, so the slope is $0.5\cdot0.5 = 0.25$.</p>`],
      [R`$f(w) = \frac12(w^Tx-y)^2$. Write down the gradient and calculate it for $w = (1,2)^T$, $x = (3,-1)^T$, $y = 2$.`, 4,
        R`<p>$\nabla f = (w^Tx-y)\,x$. $w^Tx = 3-2 = 1$, so $\nabla f = -1\cdot(3,-1)^T = (-3,\; 1)^T$.</p>`],
      [R`Calculate the Hessian of $f$ for this $x$. Is $f$ convex?`, 5,
        R`<p>$H = xx^T = [[9&-3\\-3&1]]$. $\det H = 9-9 = 0$ and the trace is 10, so the eigenvalues are 10 and 0. No eigenvalue is negative: $H$ is positive semidefinite and $f$ is convex.</p>`],
    ] },
    { title: 'Many classes', lesson: '04-2', parts: [
      ['Explain "one versus rest" for 3 classes. What is the advantage of softmax regression?', 3,
        '<p>Train three yes/no models, one for each class against all others, and take the class with the highest probability. Softmax regression needs only one model, and its probabilities add up to 1.</p>'],
      [R`How do the softmax probabilities change (1) if you add 5 to all scores, (2) if you multiply all scores by 10? Use $z = (1, 0)$ as an example. ($\sigma(1) = 0.731$, $\sigma(10) \approx 1.000$)`, 4,
        R`<p>(1) Nothing changes: the factor $e^5$ cancels, $(0.731, 0.269)$. (2) The differences become larger, so the result becomes almost one-hot: about $(1.000, 0.000)$.</p>`],
      [R`Images have $28\times28$ pixels and there are 10 classes. How many parameters does softmax regression have?`, 2,
        R`<p>$784\cdot10+10 = 7850$.</p>`],
      ['Write a NumPy function <code>cross_entropy(P, y)</code>. <code>P</code> has one row of probabilities per sample, <code>y</code> has the number of the correct class. It gives the average loss.', 6,
        R`<pre><code>def cross_entropy(P, y):
    m = P.shape[0]
    p_true = P[np.arange(m), y]
    return -np.mean(np.log(p_true + 1e-12))</code></pre><p>Points: number of samples (1), choose the probability of the correct class (2), logarithm (1), minus sign (1), average (1). The small number only prevents $\log 0$.</p>`],
    ] },
    { title: 'Vanishing and exploding gradients', lesson: '07-1', parts: [
      ['Explain with the chain rule why gradients can vanish in a deep network.', 4,
        R`<p>The error goes back with $\delta^{(l)} = W^{(l+1)}\delta^{(l+1)}\odot f'(z^{(l)})$. So the gradient of the first layer is a product with one factor of weights and one slope for each layer. If these factors are mostly smaller than 1, the product becomes almost 0.</p>`],
      ['A network has 10 layers. Look only at the slopes: what is the largest possible product for sigmoid, tanh and ReLU?', 3,
        R`<p>Sigmoid: $0.25^{10} \approx 0.00000095$. Tanh: $1^{10} = 1$, but only if all $z$ are 0; normally it is much smaller. ReLU: 1, for every active neuron.</p>`],
      ['In another network each layer multiplies the gradient by 1.5. How large is the factor after 20 layers? What do you see in the training?', 2,
        R`<p>$1.5^{20} \approx 3325$. The gradient explodes: the loss jumps or becomes NaN.</p>`],
      ['Name four methods against vanishing or exploding gradients.', 4,
        '<p>For example: ReLU, Xavier or He initialisation, batch normalisation, gradient clipping (against exploding), residual connections, LSTM or GRU for sequences.</p>'],
      ['What is a "dead" ReLU neuron, and how does Leaky ReLU help?', 2,
        R`<p>Its $z$ is negative for all samples. Then the output and the slope are 0, so it never learns again. Leaky ReLU has a small slope for $z<0$, for example 0.01, so some gradient always comes through.</p>`],
    ] },
    { title: 'Backpropagation with dropout and L2', lesson: '07-2', intro: R`<p>A hidden layer with ReLU gives $h = (2, 1)^T$ (both $z > 0$). Then comes inverted dropout with $p = 0.5$ and the mask $(1, 0)^T$. The output has $W^{(2)} = (0.5, 1)^T$, no bias and identity. $y = 1$, $L = \frac12(\hat y-y)^2$.</p>`, parts: [
      ['Calculate the forward pass and the loss.', 4,
        R`<p>After dropout: $\tilde h = (2,0)^T\cdot\frac{1}{0.5} = (4, 0)^T$. $\hat y = 0.5\cdot4+0 = 2$, $L = \frac12(2-1)^2 = 0.5$.</p>`],
      [R`Calculate $\delta^{(2)}$, $\frac{\partial L}{\partial W^{(2)}}$ and $\delta^{(1)}$.`, 6,
        R`<p>$\delta^{(2)} = 1$. $\frac{\partial L}{\partial W^{(2)}} = \tilde h\,\delta^{(2)} = (4, 0)^T$.</p><p>The mask and the factor $\frac{1}{1-p} = 2$ also belong to the way back: $\delta^{(1)} = (0.5, 1)^T\cdot1\odot(1,1)^T\odot(2, 0)^T = (1, 0)^T$.</p>`],
      [R`Now add the L2 penalty $\frac{\lambda}{2m}\|w\|^2$ with $\lambda = 1$ and $m = 10$. What is the gradient of $W^{(2)}$?`, 3,
        R`<p>The penalty adds $\frac{\lambda}{m}W^{(2)} = 0.1\cdot(0.5, 1)^T = (0.05, 0.1)^T$. Together: $(4.05,\; 0.1)^T$.</p>`],
      ['What is the output of this network at test time?', 2, R`<p>No dropout and no scaling: $\hat y = 0.5\cdot2+1\cdot1 = 2$.</p>`],
    ] },
    { title: 'Encoder, decoder and attention', lesson: '08-3', parts: [
      ['Describe a sequence-to-sequence model for translation without attention. What is its weak point?', 3,
        '<p>The encoder RNN reads the sentence and puts it into one context vector. The decoder RNN writes the translation word by word from it. Weak point: one vector of fixed size must hold everything, so long sentences lose information.</p>'],
      [R`The encoder states are $h = (2, -1, 3)$ and the scores are $e = (1, 2, 0)$. Calculate the attention weights and the context. ($e^1 = 2.718$, $e^2 = 7.389$)`, 5,
        R`<p>Sum: $2.718+7.389+1 = 11.107$. $\alpha = (0.245,\; 0.665,\; 0.090)$.</p><p>$c = 0.245\cdot2-0.665\cdot1+0.090\cdot3 = 0.095$ (0.094 without rounding).</p>`],
      ['Compare the additive score (Bahdanau) with the scaled dot product.', 2,
        '<p>Additive: a small network with trainable weights calculates the score. Scaled dot product: no trainable weights in this step, very fast as a matrix product, but both vectors need the same size.</p>'],
      ['Explain the difference between self-attention, cross-attention and masked attention.', 3,
        '<p>Self: query, key and value come from the same sequence. Cross: the query comes from another sequence than key and value. Masked: a word can only look at itself and earlier words.</p>'],
      ['Name one advantage and one disadvantage of a transformer compared with an RNN.', 2,
        R`<p>Advantage: all words are calculated in parallel, and distant words are connected directly. Disadvantage: the attention table has $N\times N$ entries, so long texts need much memory.</p>`],
    ] },
  ]);
})(globalThis.DL);
