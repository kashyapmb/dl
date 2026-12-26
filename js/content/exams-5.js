/* Mock exams 9 and 10. For the format see exams-1.js. */
(function (DL) {
  const R = String.raw;
  DL.mock([
    { title: 'Thresholds and the ROC curve', lesson: '02', intro: '<p>A classifier gives a score for 10 people. The four ill people have the scores 0.9, 0.8, 0.6, 0.4. The six healthy people have the scores 0.7, 0.5, 0.3, 0.2, 0.2, 0.1. A person is reported as ill if the score is at least as large as the threshold.</p>', parts: [
      ['Calculate TP, FP, FN, TN, recall and false positive rate for the thresholds 0.55 and 0.35.', 8,
        R`<p>Threshold 0.55: TP = 3, FP = 1, FN = 1, TN = 5. Recall $= 3/4 = 0.75$, FPR $= 1/6 = 0.167$.</p><p>Threshold 0.35: TP = 4, FP = 2, FN = 0, TN = 4. Recall $= 1$, FPR $= 2/6 = 0.333$.</p>`],
      ['Calculate the precision for both thresholds.', 2, R`<p>$3/4 = 0.75$ and $4/6 = 0.667$.</p>`],
      ['What is on the two axes of a ROC curve? What does an area (AUC) of 1 mean, and what does 0.5 mean?', 3,
        '<p>False positive rate on the horizontal axis, recall (true positive rate) on the vertical axis. AUC 1: the classes are separated perfectly. AUC 0.5: not better than guessing.</p>'],
      ['When is the precision-recall curve the better choice?', 2,
        '<p>If there are very few positives, for example a rare illness or fraud. The many true negatives keep the FPR small, so the ROC curve looks too good.</p>'],
    ] },
    { title: 'One layer as a matrix', lesson: '05', intro: R`<p>A layer with 3 inputs and 2 neurons has</p>$$W = [[1&0\\-1&2\\0.5&1]],\quad b = [[1\\-2]],\quad x = [[2\\1\\2]]$$`, parts: [
      [R`Calculate $z = W^Tx+b$ and the output after ReLU.`, 5,
        R`<p>$z = [[2-1+1+1\\0+2+2-2]] = [[3\\2]]$. ReLU changes nothing: $h = [[3\\2]]$.</p>`],
      [R`Which shapes do $\frac{\partial L}{\partial W}$ and $\frac{\partial L}{\partial b}$ have? What is the general rule?`, 2,
        R`<p>$3\times2$ and $2\times1$. A gradient always has the same shape as its parameter.</p>`],
      [R`$f(x_1,x_2) = x_1^2x_2+e^{x_2}$. Calculate the gradient at the point $(1,0)$.`, 4,
        R`<p>$\nabla f = (2x_1x_2,\; x_1^2+e^{x_2})^T$. At $(1,0)$: $(0,\; 2)^T$.</p>`],
      [R`Calculate the derivative of $\ln(1+x^2)$ with the chain rule and its value at $x = 1$.`, 4,
        R`<p>Outer function $\ln u$ with slope $\frac1u$, inner function $1+x^2$ with slope $2x$: $\frac{2x}{1+x^2}$. At $x=1$: $\frac22 = 1$.</p>`],
    ] },
    { title: 'Logistic regression with a batch', lesson: '04-1', intro: R`<p>Two samples are given: $x^{(1)} = (1,0)$ with $y = 1$, and $x^{(2)} = (0,2)$ with $y = 0$. The start values are $w = (0,0)^T$ and $b = 0$. The loss is the average binary cross-entropy.</p>`, parts: [
      [R`Calculate the predictions and the loss. ($\ln 0.5 = -0.693$)`, 3,
        R`<p>$z = 0$ for both, so $\hat y = 0.5$ for both. $L = 0.693$.</p>`],
      [R`Calculate the gradients of $w$ and $b$ and do one step with $\alpha = 1$.`, 5,
        R`<p>Errors $\hat y-y$: $-0.5$ and $0.5$. $\frac{\partial L}{\partial w} = \frac12\big[-0.5\,(1,0)+0.5\,(0,2)\big] = (-0.25,\; 0.5)$, $\frac{\partial L}{\partial b} = \frac12(-0.5+0.5) = 0$.</p><p>New: $w = (0.25,\; -0.5)^T$, $b = 0$.</p>`],
      [R`Calculate the new predictions and the new loss. ($\sigma(0.25) = 0.562$, $\sigma(-1) = 0.269$, $\ln 0.562 = -0.576$, $\ln 0.731 = -0.313$)`, 4,
        R`<p>$z^{(1)} = 0.25$, $\hat y = 0.562$. $z^{(2)} = -1$, $\hat y = 0.269$.</p><p>$L = \frac12(0.576+0.313) = 0.445$. The loss is smaller than before.</p>`],
      ['Starting with zeros is fine here. Why is it a problem in a network with a hidden layer?', 3,
        '<p>In logistic regression there is only one neuron, and the loss is convex. In a hidden layer all neurons would calculate the same thing and get the same gradient, so they would never become different.</p>'],
    ] },
    { title: 'Planning and programming a network', lesson: '05', intro: '<p>You have 5,000 samples with 20 features. Each sample belongs to exactly one of 4 classes.</p>', parts: [
      ['Suggest a network with one hidden layer of 32 neurons: activation functions, number of outputs, output activation and loss.', 4,
        '<p>20 inputs, 32 hidden neurons with ReLU, 4 outputs with softmax, cross-entropy loss. (1 point each: hidden activation, number of outputs, softmax, loss)</p>'],
      ['How many parameters does it have?', 3, R`<p>$(20\cdot32+32)+(32\cdot4+4) = 672+132 = 804$.</p>`],
      ['Write the model and one training step in PyTorch.', 6,
        R`<pre><code>model = nn.Sequential(nn.Linear(20, 32), nn.ReLU(), nn.Linear(32, 4))
loss_fn = nn.CrossEntropyLoss()
opt = torch.optim.SGD(model.parameters(), lr=0.1)

loss = loss_fn(model(X), y)
opt.zero_grad()
loss.backward()
opt.step()</code></pre><p>Points: model (2), loss (1), optimiser (1), zero_grad and backward (1), step (1).</p>`],
      ['Why is there no softmax in the PyTorch model?', 2,
        '<p><code>nn.CrossEntropyLoss</code> already contains softmax (in a numerically stable form). A second softmax would make training worse.</p>'],
    ] },
    { title: 'Batch normalisation and weight decay', lesson: '07-1', parts: [
      [R`One neuron has the values $z = (2, 4, 4, 6)$ in a batch. Apply batch normalisation with $\gamma = 3$ and $\beta = -1$. ($\varepsilon = 0$, $\sqrt2 = 1.414$)`, 5,
        R`<p>$\mu = 4$, $\sigma^2 = \frac{4+0+0+4}{4} = 2$, $\sigma = 1.414$. Normalised: $(-1.414,\; 0,\; 0,\; 1.414)$.</p><p>With $\gamma$ and $\beta$: $(-5.243,\; -1,\; -1,\; 3.243)$.</p>`],
      [R`Which values of $\gamma$ and $\beta$ give back the original numbers?`, 2, R`<p>$\gamma = \sigma = 1.414$ and $\beta = \mu = 4$.</p>`],
      ['Why does batch normalisation not work well with a batch of size 1 in training?', 2,
        '<p>In a fully connected layer the mean is then the value itself, so every normalised value is 0, and the variance is 0. The statistics say nothing.</p>'],
      ['Name two advantages of batch normalisation. Over which values does layer normalisation average instead?', 3,
        '<p>Faster and more stable training, larger learning rates, less vanishing or exploding gradients, a small regularising effect. Layer normalisation averages over all features (or channels) of one single sample.</p>'],
      [R`$w = 1$, $\frac{\alpha\lambda}{m} = 0.02$, and the data gradient is 0. What is $w$ after one step and after two steps with L2? Why is it called "weight decay"?`, 3,
        R`<p>$0.98$ and $0.98^2 = 0.9604$. Every step multiplies the weight by a number a little below 1, so it shrinks (decays) towards 0.</p>`],
    ] },
    { title: 'Backpropagation through time', lesson: '08-2', parts: [
      ['Draw or describe an unrolled RNN for three time steps. What is special about the weights?', 3,
        R`<p>Three copies in a row: $h_0 \to h_1 \to h_2 \to h_3$. Each copy gets its own input $x_t$ and gives its own output. All copies use the same $W_{xh}$, $W_{hh}$ and $W_{hy}$.</p>`],
      [R`$W_{hh} = 1$, $W_{xh} = 0.5$, no bias, $h_0 = 0$, inputs $2, 0$. Calculate $h_1$ and $h_2$. ($\tanh 1 = 0.762$, $\tanh 0.762 = 0.642$)`, 4,
        R`<p>$h_1 = \tanh(0.5\cdot2) = 0.762$. $h_2 = \tanh(1\cdot0.762+0) = 0.642$.</p>`],
      [R`Why is the gradient of $W_{hy}$ easier than the gradient of $W_{hh}$?`, 3,
        R`<p>$W_{hy}$ touches only the output of its own time step, so its gradient is a simple sum over the steps. $W_{hh}$ also acts through all earlier hidden states, so we must follow all ways back through time.</p>`],
      [R`In the way back, each step multiplies the gradient by 0.9. What is left after 50 steps? What happens with 1.1? ($0.9^{50} = 0.005$, $1.1^{50} = 117$)`, 3,
        '<p>Only 0.5% is left: the gradient vanishes, and early inputs are not learned. With 1.1 it becomes 117 times larger: it explodes.</p>'],
      ['Name one solution against exploding and one solution against vanishing gradients in RNNs.', 2,
        '<p>Exploding: gradient clipping. Vanishing: LSTM or GRU (or a transformer).</p>'],
    ] },
  ]);
  DL.mock([
    { title: 'True or false? Give a reason', lesson: '02', intro: '<p>One point for the correct answer, two points for the reason.</p>', parts: [
      ['A network with five layers and no activation functions can calculate XOR.', 3,
        '<p>False. Without activation functions, all layers together are only one affine-linear map. Its border is a straight line, and XOR is not linearly separable.</p>'],
      ['A model with 98% accuracy is always a good model.', 3,
        '<p>False. If 98% of the samples belong to one class, a model that always predicts this class reaches 98% and has learned nothing. Look at precision and recall too.</p>'],
      ['Dropout is switched on when the finished model is used.', 3,
        '<p>False. Dropout is only used in training. When the model is used, all neurons are active, so the answer is stable and uses the whole network.</p>'],
      ['The loss of softmax regression with cross-entropy has no local minima that are worse than the global minimum.', 3,
        '<p>True. The loss is convex in the weights, and every local minimum of a convex function is a global minimum.</p>'],
      ['A max pooling layer has as many weights as its window has pixels.', 3,
        '<p>False. It has no weights at all. It only takes the largest value in each window, so there is nothing to learn.</p>'],
    ] },
    { title: 'Functions with several variables', lesson: '03', parts: [
      [R`$f(x_1,x_2,x_3) = x_1^2+x_2^2+x_3^2-2x_1+4x_3$. Find the critical point, decide its type and calculate the value of $f$ there.`, 6,
        R`<p>$\nabla f = (2x_1-2,\; 2x_2,\; 2x_3+4)^T = 0$ gives $(1, 0, -2)$.</p><p>The Hessian is $2I$ with the eigenvalues 2, 2, 2: a minimum (global, because $f$ is convex). $f(1,0,-2) = 1+0+4-2-8 = -5$.</p>`],
      [R`Calculate both partial derivatives of $e^{x_1x_2}$.`, 3,
        R`<p>$\frac{\partial f}{\partial x_1} = x_2e^{x_1x_2}$ and $\frac{\partial f}{\partial x_2} = x_1e^{x_1x_2}$.</p>`],
      [R`Is the matrix $[[2&3\\3&2]]$ positive definite? Calculate the eigenvalues.`, 3,
        R`<p>$(2-\lambda)^2-9 = 0$ gives $\lambda = 5$ and $\lambda = -1$. One is negative, so the matrix is indefinite, not positive definite.</p>`],
      [R`Show that $\text{ReLU}(x) = \max(0,x)$ is convex. Use a rule for convex functions.`, 3,
        R`<p>$0$ and $x$ are both linear, so they are convex. The maximum of two convex functions is convex.</p>`],
    ] },
    { title: 'Softmax with two samples', lesson: '04-2', intro: R`<p>Two samples have the scores $z^{(1)} = (1,0,0)$ and $z^{(2)} = (0,2,0)$. The correct classes are 1 and 3. ($e^1 = 2.718$, $e^2 = 7.389$, $\ln 0.5761 = -0.551$, $\ln 0.1065 = -2.240$)</p>`, parts: [
      ['Calculate the probabilities of both samples.', 5,
        R`<p>Sample 1: sum $4.718$, $(0.576,\; 0.212,\; 0.212)$. Sample 2: sum $9.389$, $(0.107,\; 0.787,\; 0.107)$.</p>`],
      ['Calculate the average loss. Which sample contributes more, and why?', 3,
        R`<p>$L = \frac{0.551+2.240}{2} = 1.396$ (1.395 without rounding). The second sample: the model is quite sure of class 2, but class 3 is correct.</p>`],
      ['Calculate the gradient of the bias vector for this batch.', 4,
        R`<p>$\hat y-y$: $(-0.424,\; 0.212,\; 0.212)$ and $(0.107,\; 0.787,\; -0.893)$. The average is $(-0.159,\; 0.499,\; -0.341)$ (rounding differences in the last digit are fine).</p>`],
      [R`A new model with 10 classes only guesses. What loss do you expect? ($\ln 10 = 2.303$) How does this help you in practice?`, 2,
        R`<p>All probabilities are 0.1, so $L = -\ln 0.1 = 2.303$. If the first loss of a training is very different, something is probably wrong with the code or the start weights.</p>`],
      ['Why do we not use the accuracy itself as the loss?', 1,
        '<p>It changes only in jumps, so its gradient is 0 almost everywhere and gives no direction.</p>'],
    ] },
    { title: 'Backpropagation through three layers', lesson: '05', intro: R`<p>A chain of three neurons: $h_1 = \text{ReLU}(w_1x+b_1)$, $h_2 = \text{ReLU}(w_2h_1+b_2)$, $\hat y = w_3h_2+b_3$, $L = \frac12(\hat y-y)^2$.</p><p>$x = 2$, $w_1 = 0.5$, $b_1 = 0$, $w_2 = -1$, $b_2 = 2$, $w_3 = 3$, $b_3 = -1$, $y = 3$.</p>`, parts: [
      ['Calculate the forward pass and the loss.', 4,
        R`<p>$h_1 = \text{ReLU}(1) = 1$, $h_2 = \text{ReLU}(-1+2) = 1$, $\hat y = 3-1 = 2$, $L = \frac12(2-3)^2 = 0.5$.</p>`],
      ['Calculate the gradients of all six parameters.', 7,
        R`<p>$\delta_3 = -1$: $\frac{\partial L}{\partial w_3} = \delta_3h_2 = -1$, $\frac{\partial L}{\partial b_3} = -1$.<br>$\delta_2 = w_3\delta_3\cdot1 = -3$: $\frac{\partial L}{\partial w_2} = \delta_2h_1 = -3$, $\frac{\partial L}{\partial b_2} = -3$.<br>$\delta_1 = w_2\delta_2\cdot1 = 3$: $\frac{\partial L}{\partial w_1} = \delta_1x = 6$, $\frac{\partial L}{\partial b_1} = 3$.</p>`],
      [R`Update $w_1$ and $b_1$ with $\alpha = 0.1$. What does the first neuron give for the same $x$ now, and what does this mean for its next gradient?`, 4,
        R`<p>$w_1 = 0.5-0.6 = -0.1$, $b_1 = 0-0.3 = -0.3$. Then $z_1 = -0.2-0.3 = -0.5$, so $h_1 = 0$.</p><p>The slope of ReLU is 0 there. For this sample the first neuron gets no gradient any more. A smaller learning rate would avoid this large jump.</p>`],
    ] },
    { title: 'A training diary', lesson: '07-2', intro: '<div class="table"><table><tr><th>Epoch</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr><tr><th scope="row">Training loss</th><td>0.90</td><td>0.50</td><td>0.30</td><td>0.15</td><td>0.05</td></tr><tr><th scope="row">Validation loss</th><td>0.95</td><td>0.60</td><td>0.45</td><td>0.50</td><td>0.65</td></tr></table></div>', parts: [
      ['Which epoch gives the best model? What happens after it?', 3,
        '<p>Epoch 3: the validation loss is the smallest (0.45). After it, the training loss still falls but the validation loss rises. The model overfits.</p>'],
      ['Early stopping uses "patience 2": stop after 2 epochs without an improvement. When does the training stop, and which weights do you use?', 3,
        '<p>Epochs 4 and 5 are not better than epoch 3, so the training stops after epoch 5. Use the saved weights from epoch 3.</p>'],
      ['Write early stopping as pseudo-code.', 5,
        '<pre><code>best = infinity, waiting = 0\nfor each epoch:\n    train one epoch\n    v = validation loss\n    if v &lt; best:\n        best = v, save the weights, waiting = 0\n    else:\n        waiting = waiting + 1\n        if waiting == patience: stop\nload the saved weights</code></pre><p>Points: start values (1), validation loss (1), save the best weights (1), counter (1), stop and load (1).</p>'],
      ['Your team wants to improve the result. Would you add neurons or add dropout? Explain.', 2,
        '<p>Dropout. The training loss is already very low, so the model is strong enough. More neurons would make the overfitting stronger.</p>'],
      ['Why must you not use the test data to choose the best epoch?', 2,
        '<p>Then the test data influences the model, and the final result is too optimistic. It no longer shows how the model works on new data.</p>'],
    ] },
    { title: 'Choose the right architecture', lesson: '08-3', parts: [
      ['Choose a suitable model for each task and give a reason: (1) recognise the animal in a photo, (2) mark every pixel of a tumour in a medical image, (3) translate a text, (4) create new faces, (5) find unusual sensor data without labels.', 10,
        '<ul><li>(1) CNN: shared filters find patterns anywhere in the image.</li><li>(2) U-Net: a class for every pixel, with sharp borders because of the skip connections.</li><li>(3) Transformer: attention connects distant words, and all words are calculated in parallel.</li><li>(4) VAE: we can sample from its latent space. (A GAN is also correct.)</li><li>(5) Autoencoder: trained on normal data, it rebuilds unusual data badly, so the error is large.</li></ul><p>1 point for each model, 1 point for each reason. Other models with a good reason are also correct.</p>'],
      ['How does a language model such as GPT write a text? Which type of attention does it need?', 3,
        '<p>It predicts probabilities for the next word, chooses one, adds it to the text and starts again. It uses masked self-attention: every word sees only itself and earlier words.</p>'],
      [R`A model knows 10,000 words and uses vectors of size 256. How many parameters does the table of word vectors have?`, 2,
        R`<p>$10{,}000\cdot256 = 2{,}560{,}000$.</p>`],
    ] },
  ]);
})(globalThis.DL);
