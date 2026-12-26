DL.lesson({
  id: '06', part: 'Better training', title: 'Optimisation', what: 'Batch, stochastic and mini-batch gradient descent, momentum', mins: 45,
  slides: 'DEL-06-Optimization, pages 3–20',
  body: String.raw`
<h2>What changes with deep learning?</h2>
<div class="table"><table>
<tr><th>Linear, logistic, softmax regression</th><th>Deep networks</th></tr>
<tr><td>Loss is convex: one valley, every local minimum is the global one</td><td>Loss is not convex: local minima and saddle points. Normal gradient descent can get stuck there, because the gradient is 0</td></tr>
<tr><td>Small models</td><td>Millions of parameters</td></tr>
<tr><td>Data often fits into memory</td><td>Very large datasets</td></tr>
</table></div>
<p>Why so much data? A complex model with many input values needs many samples. With too few it overfits, and in many dimensions the data is spread very thin (the <a href="#/l/02">curse of dimensionality</a>).</p>
<p>$\theta$ is a short name for <b>all parameters</b> (weights and biases) together. The loss is an average over all samples, where $L^{(i)}$ is the loss of sample $i$:</p>
$$L(\theta) = \frac1m\sum_{i=1}^m L^{(i)}(\theta), \qquad \text{for example } L^{(i)}(\theta) = \tfrac12\big(f_\theta(x^{(i)})-y^{(i)}\big)^2$$
<p>So the exact gradient needs <b>all</b> samples. With one million images, one single update would take very long. And all images together do not fit into the memory of the GPU.</p>
<div class="box easy"><b>In plain words</b><p>You want to know the average height of a million people. You do not measure everybody. You ask 64 random people and get a good estimate. Mini-batches use the same trick for the gradient.</p></div>

<h2>Three versions of gradient descent</h2>
<div class="table"><table>
<tr><th></th><th>Batch (classic)</th><th>Stochastic (SGD)</th><th>Mini-batch</th></tr>
<tr><td>Update rule</td><td>$\theta \leftarrow \theta - \alpha\frac1m\sum_{i=1}^m\nabla L^{(i)}(\theta)$</td><td>$\theta \leftarrow \theta - \alpha\nabla L^{(i)}(\theta)$ with a random $i$</td><td>$\theta \leftarrow \theta - \frac{\alpha}{|B|}\sum_{i\in B}\nabla L^{(i)}(\theta)$</td></tr>
<tr><td>Samples per update</td><td>all $m$</td><td>1</td><td>$b = |B|$, e.g. 32–256</td></tr>
<tr><td>Updates per epoch</td><td>1</td><td>$m$</td><td>$m/b$, rounded up</td></tr>
<tr><td>Path</td><td>smooth</td><td>very noisy</td><td>a little noisy</td></tr>
<tr><td>Memory</td><td>high</td><td>very low</td><td>medium</td></tr>
<tr><td>Uses the GPU well?</td><td>yes, if it fits</td><td>no</td><td>yes</td></tr>
</table></div>
<p>$B$ is a <b>mini-batch</b>: a small random part of the training data. For $b=1$ you get SGD, for $b=m$ the classic method. The batch size $b$ is a hyperparameter. There is no rule for the best value, you have to try.</p>
<p>How does SGD choose the "random $i$"? The algorithm of the lecture <b>shuffles</b> the data once per epoch and then takes every sample exactly once. That is why one epoch has exactly $m$ updates. Without matrices it needs three loops:</p>
<pre><code>for each epoch:                      # loop 1
    shuffle the samples
    for each sample (x, y):          # loop 2: one update per sample
        e = f(x) - y                 # error with the old weights
        for j = 0, ..., p:           # loop 3: one weight after the other
            theta[j] = theta[j] - a * e * x[j]    # x[0] = 1 for the bias</code></pre>
<div class="box"><b>Worked example: one update with each method</b><p>Model $\hat y = \theta x$, start $\theta = 0$, $\alpha = 0.1$. Four samples $(x,y)$: $(1,2), (2,3), (3,7), (4,8)$.</p>
<p>Gradient of one sample: $\nabla L^{(i)} = (\theta x-y)\,x$. At $\theta = 0$ this gives $-2,\ -6,\ -21,\ -32$.</p>
<ul><li><b>Batch:</b> the average of all four is $-61/4 = -15.25$, so $\theta = 0 + 1.525 = 1.525$.</li><li><b>SGD</b> with sample 2: the gradient is $-6$, so $\theta = 0.6$.</li><li><b>Mini-batch</b> with samples 1 and 3: $(-2-21)/2 = -11.5$, so $\theta = 1.15$.</li></ul>
<p>All three go in the right direction. SGD depends most on which sample you get by chance: that is the <b>noise</b>.</p></div>
<p>An <b>epoch</b> means: the model has seen every training sample once. An <b>iteration</b> is one update.</p>
<div class="box"><b>Worked example</b><p>10,000 samples, batch size 64. Updates per epoch: $10000/64 = 156.25$, so <b>157</b>. The last batch has only 16 samples. (PyTorch can drop it with <code>drop_last=True</code>, then there are 156.) After 20 epochs: $157\cdot20 = 3140$ updates.</p></div>
<figure class="widget" data-widget="optimizers"></figure>
<h3>Why is a noisy gradient acceptable?</h3>
<ul>
<li>One update is much cheaper, so you can make many more of them in the same time.</li>
<li>On average the direction is correct.</li>
<li>The noise can help to leave a saddle point or a bad local minimum.</li>
</ul>
<p>Near the minimum the noise is a problem: SGD keeps jumping around. So the learning rate is usually <b>reduced during training</b>.</p>
<h3>The mini-batch algorithm</h3>
<ol><li>Shuffle the data.</li><li>Cut it into batches of size $b$. They are <b>disjoint</b>: every sample is in exactly one batch.</li><li>For each batch: calculate the gradient and update the weights.</li><li>That was one epoch. Shuffle again and repeat.</li></ol>
<pre><code>import numpy as np

def mini_batches(X, y, batch_size):
    order = np.random.permutation(len(X))     # shuffle X and y in the same way
    for start in range(0, len(X), batch_size):
        idx = order[start:start + batch_size]
        yield X[idx], y[idx]</code></pre>
<div class="box trap"><b>Common mistake</b><p>Shuffling $X$ and $y$ separately. Then the labels no longer belong to their samples, and the model cannot learn.</p></div>
<h3>With or without a loop?</h3>
<p>The same step for linear regression can be written in two ways. With loops, one weight after the other:</p>
$$\theta_j \leftarrow \theta_j - \frac{\alpha}{m}\sum_{i=1}^m\big(f_\theta(x^{(i)})-y^{(i)}\big)x_j^{(i)} \qquad \text{for } j = 0,\dots,p$$
<p>Or <b>vectorised</b>, all weights at once with matrices:</p>
$$\theta \leftarrow \theta - \frac{\alpha}{m}\big(X^TX\theta - X^Ty\big) = \theta - \frac{\alpha}{m}X^T(X\theta-y)$$
<div class="table"><table>
<tr><th></th><th>Loop over the samples</th><th>Vectorised (matrices)</th></tr>
<tr><td>Speed</td><td>slow</td><td>fast, uses CPU and GPU in parallel</td></tr>
<tr><td>Memory</td><td>little, one sample at a time</td><td>much, all samples at once</td></tr>
<tr><td>Code</td><td>long, but easy to follow</td><td>short, but you must first derive the matrix formula and watch the shapes</td></tr>
</table></div>
<p>Mini-batches are the compromise: vectorised inside each batch, and a loop over the batches.</p>
<h3>The complete training loop as pseudo-code</h3>
<pre><code>choose start weights W, learning rate a, batch size b
for epoch = 1, 2, ..., E:
    shuffle the training data
    for each mini-batch of size b:          # b = 1: SGD,  b = m: batch gradient descent
        G = 0
        for each sample (x, y) in the batch:  # in practice: one matrix operation
            G = G + gradient of the loss of (x, y)
        W = W - a * G / b
    calculate the validation loss           # decide: continue, stop, or make a smaller?</code></pre>
<h3>Linear regression with mini-batches in NumPy</h3>
<pre><code>def fit(X, y, lr=0.1, epochs=50, batch_size=32):
    m = len(X)
    Xb = np.hstack([np.ones((m, 1)), X])           # column of ones for the bias
    theta = np.zeros(Xb.shape[1])
    history = []
    for epoch in range(epochs):
        for A, t in mini_batches(Xb, y, batch_size):
            grad = A.T @ (A @ theta - t) / len(A)  # the last batch can be smaller
            theta = theta - lr * grad
        history.append(((Xb @ theta - y) ** 2).mean() / 2)
    return theta, history</code></pre>
<p>With <code>batch_size=1</code> this is SGD. With <code>batch_size=len(X)</code> it is batch gradient descent. Note <code>/ len(A)</code> and not <code>/ batch_size</code>: the last batch may be smaller.</p>

<h2>Momentum: a ball with memory</h2>
<p>Normal gradient descent only looks at the gradient of this moment. In a flat place the steps become tiny, and in a local minimum it stops. <b>Momentum</b> gives the method a memory: it also uses the earlier updates. It has three goals: <b>converge faster, less noise, and get out of local minima</b> more easily. You can combine it with mini-batches.</p>
$$z_k = \beta z_{k-1} - \alpha\nabla f(x_{k-1}), \qquad x_k = x_{k-1} + z_k$$
<p>Read it like this: first calculate the new speed $z_k$, then move by this speed. The update $z_k$ keeps a part $\beta$ (between 0 and 1, often 0.9) of the last update. With $\beta = 0$ it is normal gradient descent.</p>
<p>What is inside $z_k$? Write $g_k$ for the gradient of step $k$ and put the formula into itself:</p>
$$z_k = -\alpha\left(g_k + \beta g_{k-1} + \beta^2g_{k-2} + \beta^3g_{k-3} + \dots\right)$$
<p>So the update is a sum of <b>all past gradients</b>, and old ones count less and less: 1, 0.9, 0.81, 0.73 … This is called an <b>exponential moving average</b> (up to a constant factor).</p>
<ul><li>If all gradients point in the same direction, they add up. With $\beta = 0.9$ the steps get up to $\frac{1}{1-0.9} = 10$ times longer.</li><li>If the gradients jump left and right, they cancel out. The path becomes smoother.</li></ul>
<div class="box easy"><b>In plain words</b><p>Normal gradient descent is a person walking down in small steps. Momentum is a heavy ball rolling down: it gets faster on a long slope, ignores small bumps, and can roll through a small valley.</p></div>
<div class="box"><b>Worked example</b><p>$f(x) = x^2$, so $\nabla f = 2x$. Start $x_0 = 4$, $\alpha = 0.1$, $\beta = 0.9$, $z_0 = 0$.</p>
<div class="table"><table><tr><th>Step</th><th>$z_k$</th><th>$x_k$ with momentum</th><th>$x_k$ without</th></tr>
<tr><td>1</td><td>$0 - 0.1\cdot8 = -0.8$</td><td>3.2</td><td>3.2</td></tr>
<tr><td>2</td><td>$-0.72 - 0.64 = -1.36$</td><td>1.84</td><td>2.56</td></tr>
<tr><td>3</td><td>$-1.224 - 0.368 = -1.592$</td><td>0.25</td><td>2.05</td></tr></table></div>
<p>Momentum is much faster here. But it can also roll past the minimum and must come back.</p></div>
<p>Try it: choose the two valleys, start at 3.2, learning rate 0.05. First use $\beta = 0$, then $\beta = 0.9$.</p>
<figure class="widget" data-widget="descent" data-hill="hills"></figure>
<div class="box trap"><b>Watch the sign</b><p>In this course the minus sign is inside $z_k$, and then you <b>add</b> $z_k$. Other books write $v = \beta v + \nabla f$ and then $x = x - \alpha v$. Both are fine, but do not mix them. Use the version of the slides in the exam.</p></div>
<p>In PyTorch: <code>torch.optim.SGD(model.parameters(), lr=0.05, momentum=0.9)</code>.</p>
<details><summary>Not on the slides: what is Adam?</summary><p>You will see <code>torch.optim.Adam</code> in many programs. It uses momentum and also gives every weight its own step size: weights with large gradients get smaller steps. You do not need the formula for this course.</p></details>

<h2>Reading the training curves</h2>
<p>Plot the loss for each epoch, once for the training data and once for the validation data:</p>
<ul>
<li><b>Both fall:</b> continue training. This is also true if there is a gap between the two curves, as long as the validation loss is still falling.</li>
<li><b>Training falls, validation rises:</b> overfitting. Stop, or use regularisation (<a href="#/l/07-2">lecture 07-2</a>).</li>
<li><b>Both stay high:</b> underfitting. Use a bigger model or a better learning rate.</li>
<li><b>The loss jumps up or becomes NaN:</b> the learning rate is too large.</li>
</ul>`,
  practice: [
    { q: '<p>50,000 training images, batch size 128, 10 epochs. How many updates in total? How many images are in the last batch of each epoch?</p>', hints: ['50000 / 128 = 390.625. Round up.'], a: '<p>391 updates per epoch, 3910 in total. The first 390 batches use 49,920 images, so the last batch has 80.</p>' },
    { q: String.raw`<p>$f(x) = \frac12x^2$, $x_0 = 2$, $\alpha = 0.5$, $\beta = 0.5$, $z_0 = 0$. Calculate two momentum steps.</p>`, hints: [String.raw`The gradient is $x$.`], a: String.raw`<p>$z_1 = 0 - 0.5\cdot2 = -1$, $x_1 = 1$. $z_2 = 0.5\cdot(-1) - 0.5\cdot1 = -1$, $x_2 = 0$. It reached the minimum, but the speed is still −1, so the next step rolls past it.</p>` },
    { q: '<p>Name the optimisation method with batch size 1. Give two advantages and two disadvantages.</p>', hints: ['Think about memory, speed of one update, noise and the GPU.'], a: '<p>Stochastic gradient descent (SGD). Advantages: very fast single updates, very little memory, the noise can help to escape bad points. Disadvantages: noisy path that does not settle, cannot use the parallel power of a GPU, needs a careful learning rate.</p>' },
    { q: '<p>After 30 epochs the training loss is 0.42 and the validation loss is 0.45. Both were still falling in the last epochs. Your colleague wants to stop and add dropout. What do you recommend, and why?</p>', hints: ['Is there a large gap? Has the validation loss started to rise?'], a: '<p>Continue training. The validation loss is still falling, so the model still learns something useful, and the gap is small, so there is no overfitting to fight. Dropout would only make learning harder now. Stop when the validation loss no longer falls.</p>' },
    { q: String.raw`<p>Model $\hat y = \theta x$, loss $L^{(i)} = \frac12(\theta x-y)^2$, $\theta = 1$, $\alpha = 0.1$. Samples: $(1,3), (2,1), (3,6)$. Calculate one update with a) batch gradient descent, b) SGD with the second sample, c) the mini-batch $\{1,3\}$.</p>`, hints: [String.raw`The gradient of one sample is $(\theta x-y)x$.`, String.raw`At $\theta=1$ the gradients are $-2$, $2$ and $-9$.`], a: String.raw`<p>a) average $(-2+2-9)/3 = -3$, $\theta = 1.3$. b) $\theta = 1-0.1\cdot2 = 0.8$. c) $(-2-9)/2 = -5.5$, $\theta = 1.55$.</p><p>In b) the single sample moves $\theta$ in the wrong direction. This is the noise of SGD.</p>` },
    { q: String.raw`<p><b>Programming.</b> Write a function <code>momentum(grad, x0, lr, beta, steps)</code> that does gradient descent with momentum and returns all points.</p>`, hints: [String.raw`Two lines in the loop: first $z$, then $x$.`], a: String.raw`<pre><code>def momentum(grad, x0, lr, beta, steps):
    x, z = x0, 0.0
    path = [x]
    for _ in range(steps):
        z = beta * z - lr * grad(x)
        x = x + z
        path.append(x)
    return path</code></pre><p><code>momentum(lambda x: 2 * x, 4, 0.1, 0.9, 3)</code> gives 4, 3.2, 1.84, 0.248, as in the table above.</p>` },
    { q: String.raw`<p><b>One epoch with mini-batches and momentum.</b> Model $\hat y = \theta x$, $L^{(i)} = \frac12(\theta x-y)^2$, start $\theta_0 = 0$, $z_0 = 0$, $\alpha = 0.1$, $\beta = 0.5$. After shuffling, the two mini-batches are $B_1 = \{(1,2),(2,3)\}$ and $B_2 = \{(1,1),(3,4)\}$.</p><p>a) Do one epoch with momentum.<br>b) Do the same epoch without momentum and compare.<br>c) How many updates are there after 3 epochs?</p>`, hints: [String.raw`First the average gradient of the batch, then $z$, then $\theta$. The gradient of one sample is $(\theta x-y)x$.`, String.raw`For the second batch use the <b>new</b> $\theta$.`], a: String.raw`<p>a) Batch 1 at $\theta = 0$: gradients $-2$ and $-6$, average $-4$. $z_1 = 0.5\cdot0-0.1\cdot(-4) = 0.4$, $\theta_1 = 0.4$.</p><p>Batch 2 at $\theta = 0.4$: $(0.4-1)\cdot1 = -0.6$ and $(1.2-4)\cdot3 = -8.4$, average $-4.5$. $z_2 = 0.5\cdot0.4+0.45 = 0.65$, $\theta_2 = 1.05$.</p><p>b) $\theta_1 = 0.4$ and $\theta_2 = 0.4+0.45 = 0.85$. Both gradients point in the same direction, so momentum makes the second step longer.</p><p>c) 2 updates per epoch, so 6.</p>` },
  ],
  ask: [
    ['Compare batch, stochastic and mini-batch gradient descent.', 'Batch: all samples for one update. Exact gradient and smooth path, but slow and it needs much memory. SGD: one random sample. Very fast updates, almost no memory, but a very noisy path and no use of parallel hardware. Mini-batch: b samples. A compromise: less noise than SGD, can be vectorised on the GPU, and fits into memory.'],
    ['Why is it acceptable that SGD uses only an approximation of the gradient?', 'On average the direction is correct. One update is much cheaper, so many more updates are possible in the same time. The noise can even help to leave saddle points and bad local minima. And we do not need the exact minimum of the training loss, because the model must work on new data.'],
    ['Why is the learning rate usually reduced during SGD?', 'The gradient of a single sample is not 0 even at the minimum. With a constant learning rate the weights keep jumping around the minimum. Smaller steps at the end reduce this noise, so the method can settle.'],
    ['Define epoch, iteration and batch size. How many updates does one epoch have?', String.raw`Batch size $b$: number of samples for one update. Iteration: one update. Epoch: the complete training set was used once. Updates per epoch: 1 for batch gradient descent, $m$ for SGD, $\lceil m/b\rceil$ for mini-batches.`],
    ['Write down gradient descent with momentum and explain it.', String.raw`$z_k = \beta z_{k-1}-\alpha\nabla f(x_{k-1})$ and $x_k = x_{k-1}+z_k$ with $\beta\in(0,1)$. The update contains a part of the last update, so it is an exponentially weighted sum of all earlier gradients. Equal directions add up (faster), changing directions cancel out (less noise), and the speed can carry the method out of a small local minimum. $\beta = 0$ gives normal gradient descent.`],
    ['Vectorised or with loops: name advantages and disadvantages.', 'Loops: easy to follow and little memory, but nested loops are slow and the GPU is not used well. Vectorised: short and fast code with efficient libraries, but you must derive the matrix formula first and it needs much memory for large data.'],
    ['Training loss and validation loss are both still falling, but there is a gap. What do you recommend?', 'Continue training. The validation loss is still falling, so the model still gets better on new data. Stop when the validation loss stays the same or rises for some epochs.'],
    ['Why is training deep networks harder than training a linear regression?', 'The loss is not convex, so there are local minima and saddle points. The model has very many parameters, and it needs very large datasets, so using all data in every update costs too much time and memory.'],
    [String.raw`Which function do we minimise in training, and what special form does it have? Why is this form important for SGD and mini-batches?`, String.raw`We minimise the loss function. It measures the error of the model and depends on the parameters $\theta$. It is an average over the samples: $L(\theta) = \frac1m\sum_iL^{(i)}(\theta)$. So its gradient is also an average of $m$ single gradients. An average can be estimated from a small random part: one sample (SGD) or a mini-batch.`],
  ],
  quiz: [
    { q: 'What is an epoch?', o: ['One full pass through the training data', 'One weight update', 'One mini-batch', 'One layer of the network'], why: 'One epoch contains many updates if you use mini-batches.' },
    { q: '1,000 samples, batch size 100. How many updates per epoch?', o: ['10', '100', '1,000', '1'], why: '1000 / 100 = 10.' },
    { q: 'Which batch size is the classic gradient method?', o: ['All m samples', '1', '32', 'It has no batch size'], why: 'b = 1 is SGD, b = m is batch gradient descent, everything between is mini-batch.' },
    { q: 'What does momentum add?', o: ['A part of the previous update', 'A penalty for large weights', 'More training data', 'A second loss function'], why: 'It gives the method a memory. The penalty is L2 regularisation.' },
    { q: 'Why do people reduce the learning rate during SGD?', o: ['To reduce the noise near the minimum so that it can settle', 'To use less memory', 'To make the loss convex', 'To increase the batch size'], why: 'Large steps are good at the start, small steps are good at the end.' },
    { q: 'Validation loss rises while training loss falls. What is it?', o: ['Overfitting', 'Underfitting', 'A learning rate that is too small', 'A bug, this can never happen'], why: 'The model starts to learn the training data by heart.' },
    { q: 'What is a real advantage of mini-batches over SGD with one sample?', o: ['Less noise and good use of parallel hardware', 'They need no learning rate', 'They always find the global minimum', 'They need less memory'], why: 'They need more memory than one sample, but far less than the full dataset.' },
    { q: 'With β = 0.9, how strongly does the gradient from two steps ago count, compared with the newest one?', o: ['0.81 times', '0.9 times', '0.1 times', 'Not at all'], why: '0.9 · 0.9 = 0.81. Old gradients fade away step by step.' },
    { q: 'What are the goals of momentum?', o: ['Faster convergence, less noise, leaving local minima', 'Less memory and fewer weights', 'A convex loss function', 'Choosing the batch size automatically'], why: 'The memory of earlier steps gives speed in a constant direction and cancels jumping left and right.' },
    { q: 'What does "vectorised" mean?', o: ['The sum over the samples is done by matrix operations, without a loop in your code', 'The data is saved as vector graphics', 'Only one feature is used', 'The weights are normalised to length 1'], why: 'Libraries and GPUs can calculate matrix products in parallel.' },
  ],
});
