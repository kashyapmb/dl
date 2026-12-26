/* Mock exams 5 and 6. For the format see exams-1.js. */
(function (DL) {
  const R = String.raw;
  DL.mock([
    { title: 'Metrics for three classes and data splits', lesson: '02', intro: '<p>Rows are the truth, columns are the prediction.</p><div class="table"><table><tr><th></th><th>A</th><th>B</th><th>C</th></tr><tr><th scope="row">A</th><td>20</td><td>5</td><td>0</td></tr><tr><th scope="row">B</th><td>4</td><td>25</td><td>1</td></tr><tr><th scope="row">C</th><td>1</td><td>5</td><td>39</td></tr></table></div>', parts: [
      ['Calculate the accuracy.', 2, R`<p>$\frac{20+25+39}{100} = 0.84$.</p>`],
      ['Calculate precision, recall and F1 for class B.', 5,
        R`<p>Precision: column B, $\frac{25}{5+25+5} = 0.714$. Recall: row B, $\frac{25}{4+25+1} = 0.833$. $F_1 = \frac{2\cdot0.714\cdot0.833}{0.714+0.833} = 0.769$.</p>`],
      ['You have 800 samples and want to compare 5 values of a hyperparameter with 10-fold cross-validation. How many trainings do you need? How many samples are used for training and for validation in each one?', 4,
        R`<p>$5\cdot10 = 50$ trainings (and one more at the end, if you train the best model on all data). Each fold has 80 samples: 720 for training, 80 for validation.</p>`],
      ['You scale the features with mean and standard deviation. Which data do you use to calculate them, and why?', 2,
        '<p>Only the training data. Otherwise information from the test data gets into the training, and the test result is too good. The same two numbers are then used for the validation and test data.</p>'],
      ['Is precision or recall more important for (1) a cancer screening test and (2) a spam filter that deletes emails? Explain.', 2,
        '<p>(1) Recall: a missed illness is dangerous. (2) Precision: a normal email that is deleted is a serious mistake.</p>'],
    ] },
    { title: 'Convexity and critical points', lesson: '03', parts: [
      ['How can you use the second derivative to check if a function is convex? What is the rule for functions with many variables?', 2,
        R`<p>One variable: $f''(x) \ge 0$ for all $x$. Many variables: the Hessian is positive semidefinite everywhere (no negative eigenvalue).</p>`],
      [R`Are these functions convex on $\mathbb{R}$? Give a reason. (1) $x^4$, (2) $e^{-x}$, (3) $x^3$`, 6,
        R`<p>(1) $f'' = 12x^2 \ge 0$: convex. (2) $f'' = e^{-x} > 0$: convex. (3) $f'' = 6x$ is negative for $x<0$: not convex.</p>`],
      [R`Find the critical points of $f(x) = x^3-3x$ and decide what type they are.`, 4,
        R`<p>$f' = 3x^2-3 = 0$ gives $x = 1$ and $x = -1$. $f'' = 6x$: at $x=1$ it is $6>0$, a local minimum. At $x=-1$ it is $-6<0$, a local maximum.</p>`],
      [R`$g(x) = x_1^2+3x_2^2-x_3^2$. Write down the Hessian and decide what type of point $(0,0,0)$ is.`, 3,
        R`<p>$H = [[2&0&0\\0&6&0\\0&0&-2]]$. The eigenvalues are 2, 6 and $-2$: positive and negative, so it is a saddle point.</p>`],
    ] },
    { title: 'Backpropagation with ReLU and softmax', lesson: '05', intro: R`<p>A network has 2 inputs, 2 hidden neurons (ReLU) and 2 outputs with softmax and cross-entropy. There are no biases. The second class is correct.</p>$$x = [[1\\-1]],\quad W^{(1)} = [[1&0.5\\0&-0.5]],\quad W^{(2)} = [[1&0\\0.5&0.5]]$$<p>(For two scores with difference 1, softmax gives 0.731 and 0.269. $\ln 0.269 = -1.313$)</p>`, parts: [
      ['Calculate the forward pass.', 4,
        R`<p>$z^{(1)} = [[1\\0.5+0.5]] = [[1\\1]]$, $h = [[1\\1]]$, $z^{(2)} = [[1+0.5\\0+0.5]] = [[1.5\\0.5]]$, $\hat y = [[0.731\\0.269]]$.</p>`],
      ['Calculate the loss.', 1, R`<p>$L = -\ln 0.269 = 1.313$.</p>`],
      [R`Calculate $\delta^{(2)}$ and $\frac{\partial L}{\partial W^{(2)}}$.`, 3,
        R`<p>$\delta^{(2)} = \hat y-y = [[0.731\\-0.731]]$. $\frac{\partial L}{\partial W^{(2)}} = h\,\delta^{(2)T} = [[0.731&-0.731\\0.731&-0.731]]$.</p>`],
      [R`Calculate $\delta^{(1)}$ and $\frac{\partial L}{\partial W^{(1)}}$.`, 3,
        R`<p>$\delta^{(1)} = W^{(2)}\delta^{(2)}\odot[[1\\1]] = [[0.731\\0.3655-0.3655]] = [[0.731\\0]]$.</p><p>$\frac{\partial L}{\partial W^{(1)}} = x\,\delta^{(1)T} = [[0.731&0\\-0.731&0]]$.</p>`],
      ['Write the backward pass of this network in NumPy for a batch. Given are <code>X</code>, <code>H</code> (after ReLU), the probabilities <code>P</code>, the one-hot labels <code>Y</code> and <code>W2</code>. One row is one sample, and the loss is the average.', 4,
        R`<pre><code>m = X.shape[0]
D2 = P - Y                       # error at the output
dW2 = H.T @ D2 / m
D1 = (D2 @ W2.T) * (H > 0)       # back through W2 and ReLU
dW1 = X.T @ D1 / m</code></pre><p>Points: error at the output (1), both gradients as "input transposed times error" (1), error of the hidden layer with the slope of ReLU (1), average over the batch (1).</p>`],
    ] },
    { title: 'A good start for the weights', lesson: '07-1', parts: [
      ['A neuron has 100 independent inputs with mean 0 and variance 1. The weights are also drawn independently, with mean 0 and variance 1, and the bias is 0. What are the variance and the standard deviation of $z$? What happens after a tanh function?', 5,
        R`<p>$\text{Var}(z) = n\,\text{Var}(w)\,\text{Var}(x) = 100$, so $\sigma = 10$. Most values of $z$ are far from 0, so tanh gives almost $-1$ or $+1$. There its slope is almost 0: the neuron is saturated and learns very slowly.</p>`],
      [R`Which variance of the weights keeps the variance of $z$ at 1?`, 2, R`<p>$100\cdot\text{Var}(w) = 1$, so $\text{Var}(w) = \frac{1}{100} = 0.01$.</p>`],
      ['A tanh layer has 128 inputs and 64 neurons. Calculate the variance for Xavier initialisation, and the limit $r$ for the uniform version.', 4,
        R`<p>$\text{Var}(W) = \frac{2}{128+64} = 0.0104$. $r = \sqrt{\frac{6}{192}} = 0.177$, so the weights are drawn from $[-0.177,\; 0.177]$.</p>`],
      ['Why does He initialisation use a larger variance for ReLU?', 2,
        '<p>ReLU sets about half of the values to 0, so about half of the signal is lost in every layer. The factor 2 corrects this.</p>'],
      ['A batch normalisation layer follows a layer with 256 neurons. How many trainable parameters does it add, and which parameters of the layer before are no longer needed?', 2,
        R`<p>$2\cdot256 = 512$ ($\gamma$ and $\beta$ for each neuron). The 256 biases are no longer needed, because $\beta$ does their job.</p>`],
    ] },
    { title: 'Autoencoders', lesson: '08-2', parts: [
      ['Draw or describe an autoencoder. Name two uses.', 3,
        '<p>The encoder makes the input small (the code, or latent vector). The decoder builds the input again from the code. The loss compares output and input. Uses: compression, removing noise, finding unusual samples, learning features without labels.</p>'],
      ['Why is a normal autoencoder bad at creating new data?', 2,
        '<p>Its latent space has gaps. The decoder has only learned the points that belong to training samples. A random point between them can give a useless output.</p>'],
      ['What are the two parts of the VAE loss, and what does each one do?', 3,
        R`<p>The reconstruction loss makes the output similar to the input. The KL term keeps the latent distribution close to $N(0,1)$, so the space has no large gaps and we can sample from it.</p>`],
      [R`The encoder gives $\mu = (1, -0.5)$ and $\sigma = (0.5, 0.2)$. The random numbers are $\varepsilon = (-1, 2)$. Calculate $z$.`, 3,
        R`<p>$z = \mu+\sigma\odot\varepsilon = (1-0.5,\; -0.5+0.4) = (0.5,\; -0.1)$.</p>`],
      [R`Calculate $KL = -\frac12(1+\ln\sigma^2-\mu^2-\sigma^2)$ for $\mu = 2$, $\sigma = 1$.`, 2, R`<p>$-\frac12(1+0-4-1) = 2$.</p>`],
      ['Why do we need the reparametrisation trick?', 2,
        R`<p>We cannot send a gradient through a random draw. With $z = \mu+\sigma\odot\varepsilon$ the randomness is in $\varepsilon$, outside the path. So $\mu$ and $\sigma$ get gradients.</p>`],
    ] },
    { title: 'Transformer', lesson: '08-3', parts: [
      [R`A sentence has 20 words, the embedding size is $D = 768$ and there are $H = 12$ heads. Give $D_h$, the shape of $Q$ for one head, the shape of the attention table for one head, and the shape after joining all heads.`, 5,
        R`<p>$D_h = 768/12 = 64$. $Q: 20\times64$. Attention table: $20\times20$. After joining: $20\times768$.</p>`],
      ['List the steps of one encoder block in the correct order.', 4,
        '<ol><li>Multi-head self-attention</li><li>Residual connection and layer normalisation</li><li>MLP for each word separately</li><li>Residual connection and layer normalisation</li></ol><p>Word embedding and positional encoding come only once, before the first block.</p>'],
      ['Name the two attention steps of a decoder block. Where do query, key and value come from in the second one?', 3,
        '<p>First: masked self-attention over the words written so far. Second: cross-attention, where the query comes from the decoder, and key and value come from the encoder.</p>'],
      [R`A vision transformer cuts an RGB image of $224\times224$ pixels into patches of $16\times16$. How many patches are there, and how many numbers does each one contain?`, 3,
        R`<p>$224/16 = 14$, so $14\cdot14 = 196$ patches. Each one has $16\cdot16\cdot3 = 768$ numbers.</p>`],
    ] },
  ]);
  DL.mock([
    { title: 'Errors, outliers and overfitting', lesson: '02', parts: [
      ['A model has 99% accuracy on the training data and 71% on the validation data. What is the problem? Name three things you can do.', 4,
        '<p>Overfitting: the model has learned the training samples by heart. For example: more data, data augmentation, a smaller model, L2 or L1 regularisation, dropout, early stopping.</p>'],
      [R`The truth is $(2, 4, 6, 8)$ and the predictions are $(3, 4, 5, 12)$. Calculate MSE and MAE. Which one is influenced more by the last sample, and why?`, 5,
        R`<p>Errors: $1, 0, -1, 4$. MSE $= \frac{1+0+1+16}{4} = 4.5$. MAE $= \frac{1+0+1+4}{4} = 1.5$.</p><p>MSE, because it squares the errors: the last sample gives 16 of 18.</p>`],
      ['Explain the difference between parametric and non-parametric models. Give one example for each.', 2,
        '<p>Parametric: a fixed number of parameters, no matter how much data there is, for example logistic regression. Non-parametric: the model grows with the data, for example k-NN.</p>'],
      ['Explain bagging and boosting.', 2,
        '<p>Bagging: many models are trained independently on different random samples of the data, then they vote. Boosting: models are trained one after another, and each new one corrects the mistakes of the ones before.</p>'],
      ['What is the "curse of dimensionality"?', 2,
        '<p>With many features, the space becomes so large that the samples are far away from each other. Then much more data is needed, and distances say less.</p>'],
    ] },
    { title: 'Gradient descent in two dimensions', lesson: '06', intro: R`<p>$f(x_1,x_2) = x_1^2+4x_2^2$, start $(2,1)$.</p>`, parts: [
      ['Calculate the gradient.', 2, R`<p>$\nabla f = (2x_1,\; 8x_2)^T$.</p>`],
      [R`Do two steps of gradient descent with $\alpha = 0.1$.`, 5,
        R`<p>Step 1: $\nabla f = (4, 8)$, so $(2-0.4,\; 1-0.8) = (1.6,\; 0.2)$.</p><p>Step 2: $\nabla f = (3.2, 1.6)$, so $(1.28,\; 0.04)$.</p>`],
      [R`What happens with $\alpha = 0.3$? Look at both coordinates.`, 4,
        R`<p>$x_1$ is multiplied by $1-0.6 = 0.4$ in every step: it goes to 0. $x_2$ is multiplied by $1-2.4 = -1.4$: it changes its sign and gets larger every time. The method diverges.</p>`],
      [R`Write a Python function <code>momentum(grad, x, alpha, beta, steps)</code>. <code>grad</code> is a function that gives the gradient at a point. The function returns the last point.`, 4,
        R`<pre><code>def momentum(grad, x, alpha, beta, steps):
    z = np.zeros_like(x, dtype=float)
    for _ in range(steps):
        z = beta * z - alpha * grad(x)
        x = x + z
    return x</code></pre><p>Points: start with $z = 0$ (1), loop (1), update of $z$ with both parts and the minus sign (1), new point (1).</p>`],
    ] },
    { title: 'Cross-entropy and probabilities', lesson: '04-2', parts: [
      ['What is the difference between a multi-class and a multi-label problem? Which output activation do you use for each?', 3,
        '<p>Multi-class: exactly one class is correct, use softmax. Multi-label: several labels can be correct at the same time, use one sigmoid for each label.</p>'],
      [R`Two models classify three samples (two classes). The probabilities for the correct class are: model A: $0.7, 0.6, 0.6$; model B: $0.9, 0.8, 0.3$. Calculate accuracy and average cross-entropy of both. Which one is better? ($\ln 0.9 = -0.105$, $\ln 0.8 = -0.223$, $\ln 0.7 = -0.357$, $\ln 0.6 = -0.511$, $\ln 0.3 = -1.204$)`, 5,
        R`<p>A: accuracy $3/3$, loss $\frac{0.357+0.511+0.511}{3} = 0.460$ (0.459 without rounding). B: accuracy $2/3$, loss $\frac{0.105+0.223+1.204}{3} = 0.511$.</p><p>A is better in both. One clearly wrong answer costs B very much.</p>`],
      [R`Show that softmax with two classes is a sigmoid function: $\hat y_1 = \sigma(z_1-z_2)$.`, 3,
        R`<p>$\hat y_1 = \frac{e^{z_1}}{e^{z_1}+e^{z_2}}$. Divide the numerator and the denominator by $e^{z_1}$: $\frac{1}{1+e^{z_2-z_1}} = \sigma(z_1-z_2)$.</p>`],
      [R`Calculate the KL divergence $\sum_jp_j\ln\frac{p_j}{q_j}$ for $p = (0.5, 0.5)$ and $q = (0.25, 0.75)$. When is it 0? ($\ln 2 = 0.693$, $\ln\frac23 = -0.405$)`, 4,
        R`<p>$0.5\cdot\ln2+0.5\cdot\ln\frac23 = 0.347-0.203 = 0.144$. It is 0 only if both distributions are equal.</p>`],
    ] },
    { title: 'Backpropagation with tanh', lesson: '05', intro: R`<p>A very small network has one hidden neuron with tanh, one output with identity, and no biases: $\hat y = w_2\tanh(w_1x)$. $L = \frac12(\hat y-y)^2$. The values are $x = 2$, $w_1 = 0.5$, $w_2 = 1.5$, $y = 1$. ($\tanh 1 = 0.762$)</p>`, parts: [
      ['Name the four steps of one training iteration in the correct order.', 3,
        '<p>Forward pass, calculate the loss, backward pass (all gradients), update the weights.</p>'],
      ['Calculate the forward pass and the loss.', 3,
        R`<p>$z = 0.5\cdot2 = 1$, $h = 0.762$, $\hat y = 1.5\cdot0.762 = 1.142$ (or 1.143), $L = \frac12\cdot0.142^2 = 0.010$.</p>`],
      [R`Calculate $\frac{\partial L}{\partial w_2}$ and $\frac{\partial L}{\partial w_1}$.`, 6,
        R`<p>$\delta_2 = \hat y-y = 0.142$, $\frac{\partial L}{\partial w_2} = \delta_2h = 0.108$.</p><p>$\tanh'(1) = 1-0.762^2 = 0.420$, $\delta_1 = w_2\delta_2\cdot0.420 = 0.090$, $\frac{\partial L}{\partial w_1} = \delta_1x = 0.179$.</p><p>(Rounding differences in the last digit are fine.)</p>`],
      [R`Now $w_1 = 5$. What happens to the gradient of $w_1$? Explain.`, 3,
        R`<p>$z = 10$, so $\tanh(z) \approx 1$ and its slope $1-\tanh^2(z)$ is almost 0. The neuron is saturated, the gradient of $w_1$ is almost 0, and $w_1$ does not learn.</p>`],
    ] },
    { title: 'L1, L2, dropout and augmentation', lesson: '07-2', parts: [
      [R`Do one step with only the penalty for $w = (0.5, -0.04)$ and $\frac{\alpha\lambda}{m} = 0.05$, once with L1 (penalty $\frac{\lambda}{m}\|w\|_1$) and once with L2 (penalty $\frac{\lambda}{2m}\|w\|_2^2$). With L1, a weight that would cross 0 is set to 0.`, 5,
        R`<p>L1 subtracts 0.05 in the direction of 0: $(0.45,\; 0)$. The second weight would cross 0, so it is set to 0.</p><p>L2 multiplies by $0.95$: $(0.475,\; -0.038)$.</p>`],
      ['Explain with a picture why L1 often gives weights that are exactly 0.', 3,
        '<p>The allowed region of L1 is a diamond with corners on the axes. The best point is often a corner, and there one weight is 0. The region of L2 is a circle without corners.</p>'],
      ['You train a model for handwritten digits. Which changes of the images are allowed: small rotation, rotation by 180°, mirror, a little noise? Give reasons.', 3,
        '<p>Allowed: small rotation and a little noise, because the digit stays the same. Not allowed: rotation by 180° (a 6 becomes a 9) and mirror (most digits are then no real digits).</p>'],
      ['Why must dropout correct the size of the signal? Describe the two ways to do it.', 4,
        R`<p>In training only the share $1-p$ of the neurons is on, at test time all are on. Without a correction the signal would be larger at test time.</p><p>Classic dropout: multiply by $1-p$ at test time. Inverted dropout: multiply by $\frac{1}{1-p}$ in training and do nothing at test time.</p>`],
    ] },
    { title: 'Object detection and segmentation', lesson: '08-1', parts: [
      [R`Box A goes from $(0,0)$ to $(4,4)$. Box B goes from $(2,1)$ to $(6,5)$. Calculate the IoU.`, 4,
        R`<p>Shared area: width $4-2 = 2$, height $4-1 = 3$, so 6. Total area: $16+16-6 = 26$. IoU $= 6/26 = 0.23$.</p>`],
      ['Four boxes were found for "car": A (0.90), B (0.85), C (0.70), D (0.60). IoU: AB = 0.6, AC = 0.1, AD = 0.05, BC = 0.2, BD = 0.1, CD = 0.7. The IoU limit is 0.5. Which boxes stay after non-maximum suppression? Show the steps.', 4,
        '<p>Take A (highest confidence). Delete B, because 0.6 > 0.5. Take C. Delete D, because 0.7 > 0.5. A and C stay.</p>'],
      ['What does YOLO predict for each box? Why is it fast?', 3,
        '<p>The centre, the width and the height, an objectness score and the class probabilities. It finds all objects in one single pass through the network.</p>'],
      ['Describe the structure of U-Net. Why does it need skip connections?', 4,
        '<p>The encoder makes the image smaller and finds what is in it. The decoder makes it large again and gives a class for every pixel. Skip connections copy the feature maps of the encoder to the decoder, because the exact positions (sharp borders) were lost when the image became small.</p>'],
    ] },
  ]);
})(globalThis.DL);
