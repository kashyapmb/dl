DL.lesson({
  id: '08-2', part: 'Network architectures', title: 'Autoencoders, VAEs and RNNs', what: 'Learning features, creating data, working with sequences', mins: 75,
  slides: 'DEL-08-2-Architectures-Learning-Concepts-Autoencoder-RNN, pages 2–41',
  body: String.raw`
<h2>Features: select or create?</h2>
<ul>
<li><b>Feature selection:</b> keep some of the original features and delete the others. From (height, weight, eye colour) keep (height, weight).</li>
<li><b>Feature extraction:</b> build new features from the old ones. From height and weight calculate the BMI.</li>
<li><b>Feature learning:</b> the network finds good features by itself, from data.</li>
</ul>
<p>Why fewer features? Less calculation, less overfitting, and no curse of dimensionality.</p>

<h2>Autoencoder: copy through a small door</h2>
<p>An autoencoder tries to output its own input. That sounds useless, but there is a trick: in the middle is a very small layer, the <b>bottleneck</b>.</p>
<ol>
<li>The <b>encoder</b> presses the input $x$ into a short code: $z = e_\phi(x)$.</li>
<li>The <b>decoder</b> rebuilds the input from the code: $x' = d_\theta(z)$.</li>
<li>The loss is the difference: $L = \|x - x'\|^2$ (<b>reconstruction loss</b>).</li>
</ol>
<div class="box easy"><b>In plain words</b><p>You must describe a photo to a friend in only 10 words, and your friend draws it. To succeed, you must choose the 10 most important facts. The code $z$ is those 10 words.</p></div>
<p>No labels are needed: the input is its own target. So this is <b>unsupervised</b> learning. Uses: compression, removing noise, finding unusual data, and pretraining an encoder for a later classifier.</p>
<div class="box trap"><b>Why a normal autoencoder is bad at creating new data</b><p>It gives each image one fixed point $z$. Between those points there are gaps that the decoder never learned. A random $z$ often gives nonsense.</p></div>

<h2>Variational autoencoder (VAE)</h2>
<p>A VAE does not give a point. The encoder gives a <b>small cloud</b> for each input: a mean $\mu$ and a standard deviation $\sigma$. Then we take a random $z$ from this cloud. Clouds overlap, so the space has no gaps.</p>
<figure class="widget" data-widget="latent"></figure>
<h3>The loss has two parts</h3>
$$L = \underbrace{\|x-x'\|^2}_{\text{reconstruction}} + \underbrace{KL\big(N(\mu,\sigma^2)\,\|\,N(0,1)\big)}_{\text{regularisation}}$$
<ul>
<li><b>Reconstruction:</b> the output should look like the input.</li>
<li><b>KL divergence:</b> all clouds should stay close to the standard normal distribution $N(0,1)$. KL measures how different two distributions are. It is 0 if they are equal.</li>
</ul>
<p>With only the first part, the clouds move far apart and gaps appear. With only the second part, all clouds are equal and $z$ says nothing about the image. We need both.</p>
<div class="box"><b>Worked example</b><p>For one dimension: $KL = -\frac12(1 + \ln\sigma^2 - \mu^2 - \sigma^2)$.</p><p>$\mu = 0, \sigma = 1$: $-\frac12(1+0-0-1) = 0$. Perfect.</p><p>$\mu = 1, \sigma = 0.5$: $-\frac12(1 - 1.386 - 1 - 0.25) = 0.82$. A penalty.</p></div>
<h3>The reparametrisation trick</h3>
<p><b>Problem:</b> "take a random number" has no derivative, so backpropagation stops at $z$.</p>
<p><b>Solution:</b> move the randomness outside:</p>
$$z = \mu + \sigma\odot\varepsilon, \qquad \varepsilon\sim N(0,1)$$
<p>Now $z$ is a normal calculation with $\mu$ and $\sigma$: $\frac{\partial z}{\partial\mu} = 1$ and $\frac{\partial z}{\partial\sigma} = \varepsilon$. The random $\varepsilon$ is just an extra input.</p>
<h3>After training</h3>
<ul><li><b>Create new data:</b> take $z$ from $N(0,1)$ and use only the <b>decoder</b>.</li><li><b>Get features:</b> use only the <b>encoder</b>.</li></ul>
<div class="table"><table>
<tr><th></th><th>Autoencoder</th><th>VAE</th></tr>
<tr><td>Code</td><td>a fixed point</td><td>a distribution ($\mu,\sigma$)</td></tr>
<tr><td>Same input twice</td><td>same code</td><td>slightly different code</td></tr>
<tr><td>Loss</td><td>reconstruction</td><td>reconstruction + KL</td></tr>
<tr><td>Create new data?</td><td>badly</td><td>yes</td></tr>
</table></div>
<details><summary>The theory behind it: ELBO</summary><p>We want to make $\log p(x)$ large, but it cannot be calculated directly (it is <b>intractable</b>: an integral over all $z$). So we make a lower limit of it large, the <b>evidence lower bound (ELBO)</b>:</p>$$\log p(x) \ge \mathbb E_{z}\big[\log p_\theta(x|z)\big] - KL\big(e_\phi(z|x)\,\|\,p(z)\big)$$<p>Maximising the ELBO is the same as minimising the VAE loss: the first part becomes the reconstruction, the second part is the KL term.</p></details>

<h2>Generative or discriminative?</h2>
<ul>
<li>A <b>discriminative</b> model learns the border between classes: $p(\text{class}\,|\,x)$. It can say "this is a cat".</li>
<li>A <b>generative</b> model learns how the data itself looks: $p(x, z) = p(x|z)\,p(z)$. It can classify <b>and</b> create a new cat.</li>
</ul>
<h3>What does a generative model learn?</h3>
<p>Imagine that all real cat photos come from an unknown distribution $p_d$ ($d$ for data). We only see examples from it. The model has its own distribution $p_\theta$, and training changes the weights $\theta$ until $p_\theta \approx p_d$. Then a random sample from $p_\theta$ looks like a real cat photo.</p>
<div class="table"><table>
<tr><th>Use</th><th>Example</th></tr>
<tr><td>Density estimation, outliers</td><td>A machine sound with a very low $p_\theta(x)$ is unusual: perhaps the machine is broken</td></tr>
<tr><td>Create data</td><td>new images, voices, music</td></tr>
<tr><td>Balance the data</td><td>create more examples of a rare class</td></tr>
<tr><td>Learn representations</td><td>use the code $z$ as features for another task</td></tr>
</table></div>
<h3>The four words of Bayes</h3>
$$\underbrace{p(z|x)}_{\text{posterior}} = \frac{\overbrace{p(x|z)}^{\text{likelihood}}\;\cdot\;\overbrace{p(z)}^{\text{prior}}}{\underbrace{p(x)}_{\text{evidence}}}$$
<ul>
<li><b>Prior</b> $p(z)$: what I believe before I see anything. In a VAE: $N(0,1)$.</li>
<li><b>Likelihood</b> $p(x|z)$: how likely is this image if the code is $z$? This is the <b>decoder</b>, also called the <b>generative network</b>.</li>
<li><b>Posterior</b> $p(z|x)$: which codes fit this image? We cannot calculate it exactly, so the <b>encoder</b> estimates it. It is also called the <b>inference network</b>.</li>
<li><b>Evidence</b> $p(x)$: how likely is this image in total, over all codes?</li>
</ul>
<div class="box"><b>Worked example with small numbers</b><p>20% of all emails are spam (prior 0.2). The word "winner" is in 90% of spam emails and in 10% of normal emails. An email contains "winner". Is it spam?</p>$$p(\text{spam}|\text{winner}) = \frac{0.9\cdot0.2}{0.9\cdot0.2 + 0.1\cdot0.8} = \frac{0.18}{0.26} = 0.69$$<p>The prior 20% became the posterior 69%.</p></div>

<h2>Recurrent neural networks (RNN)</h2>
<p>A normal network has no memory: each input is new. But in language, weather or stock prices the <b>order</b> matters. "Dog bites man" is not "man bites dog".</p>
<p>An RNN reads one element after another and keeps a <b>hidden state</b> $h_t$, its memory:</p>
$$h_t = \tanh(W_{hh}h_{t-1} + W_{xh}x_t + b_h) \qquad y_t = \sigma(W_{hy}h_t + b_y)$$
<div class="box keep"><b>Remember</b><p>The <b>same weights</b> are used at every time step. So the RNN can read sequences of any length.</p></div>
<div class="box"><b>Worked example</b><p>$W_{hh} = 0.8$, $W_{xh} = 0.5$, no bias, $h_0 = 0$, inputs $1, 0, 0$.</p><p>$h_1 = \tanh(0.5\cdot1) = 0.462$<br>$h_2 = \tanh(0.8\cdot0.462) = 0.354$<br>$h_3 = \tanh(0.8\cdot0.354) = 0.276$</p><p>The memory of the first input is still there, but it gets weaker.</p></div>
<p><b>Types:</b> one-to-many (image → sentence), many-to-one (review → good or bad), many-to-many (translation). RNNs can also be stacked in several layers or read in both directions (bidirectional).</p>
<h3>An RNN that writes letters</h3>
<p>Task: read one letter and predict the next one. We want the network to learn "banana". The <b>vocabulary</b> has only three letters: b, a, n. The network needs numbers, so every letter becomes a <b>one-hot</b> vector:</p>
$$\text{b} = \begin{pmatrix}1\\0\\0\end{pmatrix}\quad\text{a} = \begin{pmatrix}0\\1\\0\end{pmatrix}\quad\text{n} = \begin{pmatrix}0\\0\\1\end{pmatrix}$$
<div class="table"><table><tr><th>Time $t$</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr><tr><th>Input</th><td>b</td><td>a</td><td>n</td><td>a</td><td>n</td></tr><tr><th>Correct next letter</th><td>a</td><td>n</td><td>a</td><td>n</td><td>a</td></tr></table></div>
<div class="box"><b>Worked example: the first step</b>
<p>Two hidden neurons, $h_0 = 0$, no biases, softmax at the output (there are several classes).</p>
$$W_{xh} = \begin{pmatrix}0.5&1&-1\\-0.5&0.5&1\end{pmatrix},\qquad W_{hy} = \begin{pmatrix}-1&0\\1&-1\\0&1\end{pmatrix}$$
<p><b>1.</b> $W_{xh}$ times the one-hot vector of "b" simply picks the first column: $(0.5, -0.5)^T$.</p>
<p><b>2.</b> $h_1 = \tanh(0.5, -0.5)^T = (0.462, -0.462)^T$.</p>
<p><b>3.</b> Scores: $W_{hy}h_1 = (-0.462,\; 0.924,\; -0.462)^T$.</p>
<p><b>4.</b> Softmax: b $= 0.17$, a $= \mathbf{0.67}$, n $= 0.17$. The network says "a", which is correct. Loss $= -\ln0.667 = 0.41$.</p>
<p>In step 2 the input is "a", and $h_1$ is used as memory.</p></div>
<p>To <b>write</b> new text after training, give it a first letter, choose the next letter from the probabilities, and use this letter as the next input.</p>

<h2>Backpropagation through time (BPTT)</h2>
<p>To train an RNN, we "unroll" it: one copy for each time step. Then it looks like a very deep network, and normal backpropagation works. Because all copies share their weights, we <b>add the gradients of all time steps</b>.</p>
<ol>
<li>Forward through the whole sequence: calculate all $h_t$, all outputs $y_t$ and the losses $L_t$.</li>
<li>The total loss is the sum: $L = \sum_tL_t$.</li>
<li>Backward from the last time step to the first one, and add the gradients.</li>
<li>Update the shared weights once.</li>
</ol>
<h3>The easy weight: $W_{hy}$</h3>
<p>The output weights touch only the output of their own time step. There is no way through time, so the gradient is a simple sum:</p>
$$\frac{\partial L}{\partial W_{hy}} = \sum_t\frac{\partial L_t}{\partial W_{hy}} = \sum_t\delta_t\,h_t^T, \qquad \delta_t = \frac{\partial L_t}{\partial(W_{hy}h_t)}$$
<h3>The difficult weight: $W_{hh}$</h3>
<p>$h_t$ depends on $W_{hh}$ directly, but also through $h_{t-1}$, $h_{t-2}$ and so on. We must follow <b>all</b> of these ways back:</p>
$$\frac{\partial L}{\partial W_{hh}} = \sum_{t}\frac{\partial L_t}{\partial h_t}\sum_{k=1}^{t}\Big(\prod_{j=k}^{t-1}\frac{\partial h_{j+1}}{\partial h_j}\Big)\frac{\partial h_k}{\partial W_{hh}}$$
<p>The important part is the product $\prod$. It is a long chain of multiplications, and it causes the same problem as in lecture 07-1:</p>
<ul><li>factors below 1: $0.9^{50} = 0.005$, the gradient <b>vanishes</b></li><li>factors above 1: $1.1^{50} = 117$, the gradient <b>explodes</b></li></ul>
<figure class="widget" data-widget="rnn"></figure>
<p>So a simple RNN has only a short memory. This is the <b>long-term dependency problem</b>.</p>
<div class="table"><table>
<tr><th>Problem</th><th>Solution</th></tr>
<tr><td>Exploding gradient</td><td>Gradient clipping: if the gradient is longer than a limit, make it shorter</td></tr>
<tr><td>Vanishing gradient</td><td>LSTM, GRU, ReLU, or transformers (<a href="#/l/08-3">next lecture</a>)</td></tr>
<tr><td>Very long sequences are slow</td><td>Truncated BPTT: go back only a fixed number of steps</td></tr>
</table></div>`,
  practice: [
    { q: String.raw`<p>A VAE gives $\mu = (0.5, -1)$ and $\sigma = (0.2, 1)$. The random numbers are $\varepsilon = (1, 0.5)$. Calculate $z$. Why do we not sample $z$ directly?</p>`, hints: ['Multiply σ and ε number by number.'], a: String.raw`<p>$z = (0.5+0.2,\; -1+0.5) = (0.7, -0.5)$. Direct sampling has no derivative, so no gradient could reach $\mu$ and $\sigma$. With the trick, the randomness is only in ε.</p>` },
    { q: String.raw`<p>RNN with $W_{hh} = 0.5$, $W_{xh} = 1$, no bias, $h_0 = 0$, inputs $x = (1, 1)$. Calculate $h_1$ and $h_2$. ($\tanh(1) = 0.762$, $\tanh(1.381) = 0.881$)</p>`, hints: ['The second step uses the result of the first step.'], a: String.raw`<p>$h_1 = \tanh(1) = 0.762$. $h_2 = \tanh(0.5\cdot0.762 + 1) = \tanh(1.381) = 0.881$.</p>` },
    { q: '<p>An RNN has inputs of size 10, a hidden state of size 20 and 5 outputs. How many parameters does it have? What changes if the sequence is twice as long?</p>', hints: [String.raw`Count $W_{xh}$, $W_{hh}$, $b_h$, $W_{hy}$, $b_y$.`], a: String.raw`<p>$10\cdot20 + 20\cdot20 + 20 + 20\cdot5 + 5 = 200+400+20+100+5 = 725$. For a longer sequence nothing changes, because the weights are shared over time.</p>` },
    { q: String.raw`<p>1% of all parts from a machine are broken. A camera reports 95% of the broken parts, but also 5% of the good ones. It reports a part. How likely is it that the part is really broken?</p>`, hints: ['Prior: 0.01 broken, 0.99 good.', 'Evidence = reported and broken + reported and good.'], a: String.raw`<p>$\frac{0.95\cdot0.01}{0.95\cdot0.01+0.05\cdot0.99} = \frac{0.0095}{0.059} = 0.16$. Only 16%, because broken parts are so rare.</p>` },
    { q: String.raw`<p>Use the letter RNN from above with $h_0 = 0$ and the input "n". Calculate $h_1$ and the scores. Which letter does the network predict? ($\tanh(1) = 0.762$)</p>`, hints: [String.raw`"n" picks the third column of $W_{xh}$.`], a: String.raw`<p>$h_1 = \tanh(-1, 1)^T = (-0.762, 0.762)^T$. Scores: $(0.762,\; -1.523,\; 0.762)^T$. "b" and "n" are equally likely, and "a" is the least likely. In "banana", "a" follows "n", so this is wrong: the network still needs training.</p>` },
  ],
  quiz: [
    { q: 'Why does an autoencoder need a bottleneck?', o: ['It forces the network to keep only the most important information', 'It makes the output larger', 'It creates labels', 'It removes the decoder'], why: 'Without it, the network could simply copy the input and learn nothing.' },
    { q: 'What does the encoder of a VAE output?', o: ['A mean and a (standard deviation or) variance', 'One fixed code', 'A class label', 'The reconstructed image'], why: 'It describes a distribution, and z is sampled from it.' },
    { q: 'What is the job of the KL term in the VAE loss?', o: ['Keep the codes close to N(0, 1), without gaps', 'Make images sharper', 'Increase the learning rate', 'Compare input and output'], why: 'Comparing input and output is the reconstruction loss.' },
    { q: 'You want to create new images with a trained VAE. What do you need?', o: ['Only the decoder and a random z', 'Only the encoder', 'Encoder, decoder and labels', 'The training data'], why: 'Sample z from N(0,1) and decode it.' },
    { q: 'What is special about the weights of an RNN?', o: ['They are the same at every time step', 'Each time step has its own weights', 'They are never updated', 'They are always positive'], why: 'Weight sharing over time. So the number of parameters does not depend on the length.' },
    { q: 'What helps against exploding gradients in RNNs?', o: ['Gradient clipping', 'A longer sequence', 'More time steps', 'Sigmoid functions'], why: 'The gradient is made shorter if it is above a limit.' },
    { q: 'Which model learns p(x, z) and can create new data?', o: ['A generative model', 'A discriminative model', 'Logistic regression', 'A support vector machine'], why: 'Discriminative models learn only the border between classes.' },
    { q: 'What does "through time" mean in BPTT?', o: ['The gradient goes back through all time steps of the sequence', 'Training takes a long time', 'The learning rate changes over time', 'Only the last time step is used'], why: 'The RNN is unrolled over time, and the gradients of all steps are added.' },
    { q: 'In a VAE, which part is the "inference network"?', o: ['The encoder: it estimates the codes z for an input x', 'The decoder: it creates x from z', 'The KL term', 'The random number ε'], why: 'The decoder is the generative network. The encoder estimates the posterior p(z|x).' },
    { q: String.raw`Why is the gradient of $W_{hy}$ easier than that of $W_{hh}$?`, o: ['It does not go back through earlier time steps', 'It has no loss', 'It is always 1', 'It uses a different learning rate'], why: String.raw`$W_{hh}$ also changes all earlier hidden states, so there is a long product of derivatives.` },
  ],
});
