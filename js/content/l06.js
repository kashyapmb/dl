DL.lesson({
  id: '06', part: 'Better training', title: 'Optimisation', what: 'Batch, stochastic and mini-batch gradient descent, momentum', mins: 45,
  slides: 'DEL-06-Optimization, pages 3–20',
  body: String.raw`
<h2>What changes with deep learning?</h2>
<div class="table"><table>
<tr><th>Linear, logistic, softmax regression</th><th>Deep networks</th></tr>
<tr><td>Loss is convex: one valley</td><td>Loss is not convex: many valleys and saddle points</td></tr>
<tr><td>Small models</td><td>Millions of parameters</td></tr>
<tr><td>Data often fits into memory</td><td>Very large datasets</td></tr>
</table></div>
<p>The loss is an average over all samples: $L(\theta) = \frac1m\sum_i L^{(i)}(\theta)$. So the exact gradient needs <b>all</b> samples. With one million images, one single update would take very long.</p>
<div class="box easy"><b>In plain words</b><p>You want to know the average height of a million people. You do not measure everybody. You ask 64 random people and get a good estimate. Mini-batches use the same trick for the gradient.</p></div>

<h2>Three versions of gradient descent</h2>
<div class="table"><table>
<tr><th></th><th>Batch (classic)</th><th>Stochastic (SGD)</th><th>Mini-batch</th></tr>
<tr><td>Samples per update</td><td>all $m$</td><td>1</td><td>$b$, e.g. 32–256</td></tr>
<tr><td>Updates per epoch</td><td>1</td><td>$m$</td><td>$m/b$, rounded up</td></tr>
<tr><td>Path</td><td>smooth</td><td>very noisy</td><td>a little noisy</td></tr>
<tr><td>Memory</td><td>high</td><td>very low</td><td>medium</td></tr>
<tr><td>Uses the GPU well?</td><td>yes, if it fits</td><td>no</td><td>yes</td></tr>
</table></div>
<p>An <b>epoch</b> means: the model has seen every training sample once.</p>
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
<ol><li>Shuffle the data.</li><li>Cut it into batches of size $b$.</li><li>For each batch: calculate the gradient and update the weights.</li><li>That was one epoch. Shuffle again and repeat.</li></ol>
<pre><code>import numpy as np

def mini_batches(X, y, batch_size):
    order = np.random.permutation(len(X))     # shuffle X and y in the same way
    for start in range(0, len(X), batch_size):
        idx = order[start:start + batch_size]
        yield X[idx], y[idx]</code></pre>
<div class="box trap"><b>Common mistake</b><p>Shuffling $X$ and $y$ separately. Then the labels no longer belong to their samples, and the model cannot learn.</p></div>
<h3>With or without a loop?</h3>
<div class="table"><table>
<tr><th></th><th>Loop over the samples</th><th>Vectorised (matrices)</th></tr>
<tr><td>Speed</td><td>slow</td><td>fast, uses CPU and GPU in parallel</td></tr>
<tr><td>Memory</td><td>little, one sample at a time</td><td>much, all samples at once</td></tr>
<tr><td>Code</td><td>long, but easy to follow</td><td>short, but you must watch the shapes</td></tr>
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

<h2>Momentum: a ball with memory</h2>
$$z_k = \beta z_{k-1} - \alpha\nabla f(x_{k-1}), \qquad x_k = x_{k-1} + z_k$$
<p>The update $z_k$ keeps a part $\beta$ (often 0.9) of the last update. With $\beta = 0$ it is normal gradient descent.</p>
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

<h2>Reading the training curves</h2>
<p>Plot the loss for each epoch, once for the training data and once for the validation data:</p>
<ul>
<li><b>Both fall:</b> continue training.</li>
<li><b>Training falls, validation rises:</b> overfitting. Stop, or use regularisation (<a href="#/l/07-2">lecture 07-2</a>).</li>
<li><b>Both stay high:</b> underfitting. Use a bigger model or a better learning rate.</li>
<li><b>The loss jumps up or becomes NaN:</b> the learning rate is too large.</li>
</ul>`,
  practice: [
    { q: '<p>50,000 training images, batch size 128, 10 epochs. How many updates in total? How many images are in the last batch of each epoch?</p>', hints: ['50000 / 128 = 390.625. Round up.'], a: '<p>391 updates per epoch, 3910 in total. The first 390 batches use 49,920 images, so the last batch has 80.</p>' },
    { q: String.raw`<p>$f(x) = \frac12x^2$, $x_0 = 2$, $\alpha = 0.5$, $\beta = 0.5$, $z_0 = 0$. Calculate two momentum steps.</p>`, hints: [String.raw`The gradient is $x$.`], a: String.raw`<p>$z_1 = 0 - 0.5\cdot2 = -1$, $x_1 = 1$. $z_2 = 0.5\cdot(-1) - 0.5\cdot1 = -1$, $x_2 = 0$. It reached the minimum, but the speed is still −1, so the next step rolls past it.</p>` },
    { q: '<p>Name the optimisation method with batch size 1. Give two advantages and two disadvantages.</p>', hints: ['Think about memory, speed of one update, noise and the GPU.'], a: '<p>Stochastic gradient descent (SGD). Advantages: very fast single updates, very little memory, the noise can help to escape bad points. Disadvantages: noisy path that does not settle, cannot use the parallel power of a GPU, needs a careful learning rate.</p>' },
    { q: '<p>After 30 epochs the training loss is 0.42 and the validation loss is 0.45. Both were still falling in the last epochs. Your colleague wants to stop and add dropout. What do you recommend, and why?</p>', hints: ['Is there a large gap? Has the validation loss started to rise?'], a: '<p>Continue training. The validation loss is still falling, so the model still learns something useful, and the gap is small, so there is no overfitting to fight. Dropout would only make learning harder now. Stop when the validation loss no longer falls.</p>' },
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
  ],
});
