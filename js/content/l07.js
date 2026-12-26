DL.lesson({
  id: '07-1', part: 'Better training', title: 'Initialisation and batch normalisation', what: 'Vanishing gradients, Xavier, He, batch norm', mins: 55,
  slides: 'DEL-07-1-Initialize-Normalize-Regularize, pages 3–24',
  body: String.raw`
<h2>Where should the weights start?</h2>
<p>Gradient descent needs a starting point. In deep networks a bad start can make training impossible. A good start should do three things:</p>
<ol><li>avoid <b>symmetry</b>: neurons of one layer must not be copies of each other,</li><li>avoid values that <b>vanish or explode</b> on the way forward,</li><li>avoid gradients that <b>vanish or explode</b> on the way back.</li></ol>
<h3>Bad idea: all weights equal</h3>
<p>If all weights are the same number (for example 0), all neurons in a layer calculate the same thing. They also get the same gradient, so after every update they are still equal. 100 neurons work like one.</p>
<div class="box easy"><b>In plain words</b><p>Ten people look for a lost key, but all walk exactly the same way. Ten people do not help more than one. Random starting points send them in different directions. This is called <b>breaking the symmetry</b>.</p></div>
<details><summary>Show me the proof with two hidden neurons</summary>
<p>Both neurons start with the same input weights $w$ and the same output weight $v$.</p>
<ol><li>Forward: both calculate $z = w^Tx$, so both have the same output $h$.</li>
<li>Backward: both get the same error $\delta = v\,\delta_{out}\,f'(z)$.</li>
<li>The gradients are $x\,\delta$ for the input weights and $h\,\delta_{out}$ for the output weight. They are the same for both neurons.</li>
<li>Same start, same gradient: after the update the weights are equal again. And so on, after every step.</li></ol>
<p>Written with the chain rule, for input $x_j$ and the two hidden neurons 1 and 2 (sigmoid):</p>
$$\frac{\partial L}{\partial w_{j1}^{(1)}} = \frac{\partial L}{\partial\hat y}\,\sigma'(z^{(2)})\,w_{11}^{(2)}\,\sigma'(z_1^{(1)})\,x_j, \qquad \frac{\partial L}{\partial w_{j2}^{(1)}} = \frac{\partial L}{\partial\hat y}\,\sigma'(z^{(2)})\,w_{21}^{(2)}\,\sigma'(z_2^{(1)})\,x_j$$
<p>With $w_{11}^{(2)} = w_{21}^{(2)}$ and $z_1^{(1)} = z_2^{(1)}$ both lines are equal.</p>
<p>If all weights are exactly 0, it is even worse: $v = 0$ gives $\delta = 0$, so in the first step the first layer gets no gradient at all.</p></details>
<h3>Better: random values. But how large?</h3>
<p>We draw every weight at random with mean 0. There are two usual ways:</p>
<ul><li><b>Uniform distribution</b> $U(-r,r)$: every number between $-r$ and $r$ is equally likely.</li><li><b>Normal distribution</b> $N(0,\sigma^2)$: the bell curve. Numbers near 0 are most likely.</li></ul>
<p>So the question is: how large should $r$ or $\sigma$ be? Too small and the signal dies on its way through the layers. Too large and it explodes, or tanh and sigmoid become stuck in their flat parts.</p>
<figure class="widget" data-widget="init"></figure>
<p>Compare "too small", "too large" and "Xavier" with tanh. Then change to ReLU and compare "Xavier" with "He".</p>

<h2>Vanishing and exploding gradients</h2>
<p>In backpropagation, each layer multiplies the error by its weights and by the slope $f'(z)$. Many factors below 1 give almost 0. Many factors above 1 give a huge number.</p>
<div class="box"><b>Worked example</b><p>The slope of the sigmoid is at most 0.25. If we look only at the slopes:</p><ul><li>5 layers: at most $0.25^5 \approx 0.001$</li><li>10 layers: at most $0.25^{10} \approx 0.000001$</li></ul><p>The first layers get almost no gradient, so they stop learning.</p></div>
<p>tanh has the same problem, but later. Its slope is 1 only at $z = 0$. At $z = 1$ it is 0.42, and at $z = 2$ only 0.07. Ten layers with $z = 1$ give $0.42^{10} \approx 0.0002$. ReLU has the slope 1 for every positive $z$, so this factor does not make the gradient smaller.</p>
<div class="table"><table>
<tr><th></th><th>Vanishing gradient</th><th>Exploding gradient</th></tr>
<tr><td>What you see</td><td>First layers do not learn, loss stands still</td><td>Loss jumps or becomes NaN</td></tr>
<tr><td>Typical reason</td><td>sigmoid or tanh in many layers, small weights</td><td>large weights, large activations</td></tr>
<tr><td>What helps</td><td>ReLU, good initialisation, batch norm</td><td>good initialisation, batch norm, gradient clipping</td></tr>
</table></div>

<h2>Xavier and He initialisation</h2>
<p>The goal: the signal should have <b>the same variance in every layer</b>, in the forward and in the backward direction. $n_{l-1}$ is the number of inputs of the layer and $n_l$ is the number of its neurons.</p>
<p>Xavier makes these assumptions: the inputs are independent and standardised (mean 0, variance 1), the weights are independent with mean 0, the biases are 0, and the activation is tanh.</p>
<ul><li>Forward needs $n_{l-1}\cdot\text{Var}(W) = 1$.</li><li>Backward needs $n_l\cdot\text{Var}(W) = 1$.</li></ul>
<p>Both are only possible if the layers have equal size. <b>Xavier</b> takes the compromise in the middle, the average of the two sizes:</p>
$$\text{Var}(W^{(l)}) = \frac{1}{\frac12(n_{l-1}+n_l)} = \frac{2}{n_{l-1}+n_l}$$
<p>Xavier only fits activations that are almost a straight line through 0 near $z=0$, such as tanh. ReLU is not like this: it has a corner at 0. ReLU sets half of the signal to 0. <b>He</b> initialisation corrects this with a larger variance: $\text{Var}(W^{(l)}) = \frac{2}{n_{l-1}}$.</p>
<div class="table"><table>
<tr><th>Activation</th><th>Uniform $U(-r,r)$</th><th>Normal $N(0,\sigma^2)$</th></tr>
<tr><td>tanh (Xavier)</td><td>$r = \sqrt{\frac{6}{n_{l-1}+n_l}}$</td><td>$\sigma = \sqrt{\frac{2}{n_{l-1}+n_l}}$</td></tr>
<tr><td>Sigmoid</td><td>$r = 4\sqrt{\frac{6}{n_{l-1}+n_l}}$</td><td>$\sigma = 4\sqrt{\frac{2}{n_{l-1}+n_l}}$</td></tr>
<tr><td>ReLU (He)</td><td>$r = \sqrt{\frac{6}{n_{l-1}}}$</td><td>$\sigma = \sqrt{\frac{2}{n_{l-1}}}$</td></tr>
</table></div>
<p>The biases can simply start at 0.</p>
<h3>Where do these formulas come from?</h3>
<p>You can understand them in four small steps.</p>
<ol>
<li><b>The variance of a sum.</b> $z = w_1x_1 + \dots + w_nx_n$ with $n$ inputs. If all weights and inputs are independent with mean 0, the variances multiply and add up:
$$\text{Var}(z) = n\cdot\text{Var}(w)\cdot\text{Var}(x)$$
So the signal keeps its size only if $n\cdot\text{Var}(w) = 1$. With 100 inputs and $\text{Var}(w) = 1$ it would become 100 times larger in every layer!</li>
<li><b>Xavier.</b> tanh is almost the line $f(z) = z$ near 0, so it does not change the variance. Forward we need $\text{Var}(w) = \frac{1}{n_{l-1}}$, backward $\frac{1}{n_l}$. The compromise is $\frac{2}{n_{l-1}+n_l}$.</li>
<li><b>He.</b> ReLU deletes the negative half. Only half of the signal power is left: $E[h^2] = \frac12\text{Var}(z)$. The lecture says it shorter: the variance is halved, so $\text{Var}(z) = \frac12\,n_{l-1}\text{Var}(w)\text{Var}(x)$. To repair this, the variance of the weights must be twice as large: $\frac{2}{n_{l-1}}$.</li>
<li><b>Sigmoid.</b> Near 0 the sigmoid is $\frac12 + \frac14z$. Its slope is only $\frac14$, while tanh has slope 1. So the weights must be <b>4 times</b> larger. (The lecture says it in another way: the sigmoid has a smaller output range, 0 to 1 instead of −1 to 1, so its variance is smaller. The factor 4 compensates this.)</li>
</ol>
<p><b>Why the 6 in the uniform version?</b> A uniform distribution $U(-r,r)$ has the density $\frac{1}{2r}$ between $-r$ and $r$, and 0 outside. Its variance is</p>
$$\int_{-r}^{r}x^2\cdot\frac{1}{2r}\,dx = \frac{1}{2r}\cdot\frac{2r^3}{3} = \frac{r^2}{3}$$
<p>Set $\frac{r^2}{3} = \frac{2}{n_{l-1}+n_l}$ and solve: $r = \sqrt{\frac{6}{n_{l-1}+n_l}}$. The normal distribution needs no conversion, because $\sigma^2$ is already the variance.</p>
<div class="box"><b>Worked example</b><p>A layer with 300 inputs and 100 neurons.</p><p>tanh, normal: $\sigma = \sqrt{2/400} = 0.071$. tanh, uniform: $r = \sqrt{6/400} = 0.122$.</p><p>Sigmoid: 4 times these values, $\sigma = 0.283$ and $r = 0.490$. ReLU: $\sigma = \sqrt{2/300} = 0.082$ and $r = \sqrt{6/300} = 0.141$.</p></div>
<p>In NumPy, for a weight matrix with <code>n_in</code> inputs and <code>n_out</code> neurons:</p>
<pre><code>import numpy as np

def xavier_uniform(n_in, n_out):
    r = np.sqrt(6 / (n_in + n_out))
    return np.random.uniform(-r, r, size=(n_in, n_out))

def he_normal(n_in, n_out):
    sigma = np.sqrt(2 / n_in)                  # only the inputs count
    return np.random.normal(0, sigma, size=(n_in, n_out))</code></pre>
<h3>What do you see when you try it?</h3>
<p>A network with 10 hidden layers and tanh:</p>
<div class="table"><table>
<tr><th>Start weights</th><th>What happens</th></tr>
<tr><td>all 0</td><td>All hidden outputs are 0 and all weight gradients are 0. Only the output bias could still learn. If every class has the same number of samples (as in the Iris exercise), its gradient is 0 too. Then nothing changes: the loss stays exactly at $\ln 3 = 1.099$, which is pure guessing between 3 classes</td></tr>
<tr><td>uniform in (−0.01, 0.01)</td><td>The signal gets smaller in every layer and is almost 0 at the end. The gradients vanish. The loss hardly moves</td></tr>
<tr><td>Xavier</td><td>Signal and gradients become smaller, but not extremely small, so every layer can learn. The loss falls</td></tr>
</table></div>

<h2>Batch normalisation</h2>
<p>You already know from <a href="#/l/02">lecture 02</a> that scaled inputs are good. There is also a reason in the training: if one input goes from 0 to 1 and another from 0 to 10,000, the loss is a long, narrow valley. Gradient descent jumps from side to side and moves forward slowly. With standardised inputs the valley is round, and the steps go straight to the middle.</p>
<p>The output of one layer is the input of the next one. So why not standardise it too?</p>
<p>A good start is not enough. During training all layers change at the same time, so the inputs of later layers move all the time. This is called <b>covariate shift</b>. A small change in an early layer can have a strong effect on all layers after it. The result: you need small learning rates, and training is slow. Batch normalisation (Ioffe and Szegedy, 2015) brings the values back to a standard size in every step.</p>
<p>Where is it placed? <b>Between the weighted sum and the activation</b>: the activation function gets $\tilde z$ instead of $z$.</p>
$$h^{(l-1)}\;\to\; z = W^Th^{(l-1)}\;\to\;\tilde z = \text{BN}(z)\;\to\; h^{(l)} = f(\tilde z)$$
<p>For each neuron $k$, over all $m$ samples of the mini-batch:</p>
<ol>
<li>Mean and variance: $\mu_k = \frac1m\sum_i z_k^{(i)}$, $\;\sigma_k^2 = \frac1m\sum_i(z_k^{(i)}-\mu_k)^2$</li>
<li>Normalise: $z_{norm,k}^{(i)} = \dfrac{z_k^{(i)}-\mu_k}{\sigma_k+\varepsilon}$. The tiny $\varepsilon$ prevents division by 0.</li>
<li>Scale and shift: $\tilde z_k^{(i)} = \gamma_k z_{norm,k}^{(i)} + \beta_k$. $\gamma_k$ and $\beta_k$ are <b>learned</b>.</li>
</ol>
<div class="box"><b>Worked example</b><p>One neuron, batch of 4, values $z = 2, 4, 6, 8$.</p><p>$\mu = 5$, $\sigma^2 = \frac{9+1+1+9}{4} = 5$, $\sigma = 2.236$.</p><p>Normalised: $-1.34,\; -0.45,\; 0.45,\; 1.34$. The mean is 0 and the standard deviation is 1.</p><p>With $\gamma = 2$ and $\beta = 1$ the activation function gets $\tilde z = 2z_{norm}+1$: $-1.68,\; 0.11,\; 1.89,\; 3.68$.</p></div>
<figure class="widget" data-widget="batchnorm"></figure>
<h3>Why scale and shift again?</h3>
<p>Maybe mean 0 is not the best for the next layer. With $\gamma$ and $\beta$ the network can choose. If $\gamma_k = \sigma_k + \varepsilon$ and $\beta_k = \mu_k$, it gets the original values back: $\tilde z = z$. Do not mix this up with $\gamma_k = 1$ and $\beta_k = 0$. That only gives $\tilde z = z_{norm}$. It is equal to $z$ only if the batch already has mean 0 and standard deviation 1.</p>
<h3>Questions that professors like</h3>
<ul>
<li><b>How many extra parameters?</b> For a layer with $n$ neurons: $2n$ <b>trainable</b> ones (one $\gamma$ and one $\beta$ for each neuron). The layer also stores $2n$ numbers that are <b>not trained</b>: the running mean and the running variance. Some programs, such as Keras, therefore show $4n$. For 64 neurons: 128 trainable + 128 not trainable = 256.</li>
<li><b>Do we still need the bias $b$?</b> No. Subtracting the mean removes every constant, and $\beta_k$ does its job.</li>
<li><b>What happens at test time?</b> There may be only one sample, so no batch statistics. We use averages of $\mu$ and $\sigma^2$ that were collected during training. This is an <b>exponential moving average</b>: after every batch $\mu_{run} \leftarrow a\,\mu_{run} + (1-a)\,\mu_{batch}$, for example with $a = 0.9$, and the same for $\sigma^2$. Example: $\mu_{run} = 2$ and the new batch has $\mu = 3$, so $\mu_{run} = 1.8 + 0.3 = 2.1$.</li>
</ul>
<div class="box keep"><b>Effects of batch normalisation</b><p>Training is faster and more stable, larger learning rates are possible, vanishing and exploding gradients are reduced, a layer depends less on the weights of the layers before it, and there is a small regularising effect.</p></div>
<p>Why a regularising effect? The mean and the variance come from a random mini-batch, so they are a little different in every step. This small noise makes it harder to learn single samples by heart.</p>
<pre><code>def batch_norm_train(Z, gamma, beta, eps=1e-5):
    mu = Z.mean(axis=0)                  # one mean for each neuron (column)
    sigma = Z.std(axis=0)
    Z_norm = (Z - mu) / (sigma + eps)
    return gamma * Z_norm + beta         # goes into the activation function</code></pre>
<h3>Relatives of batch normalisation</h3>
<p>All of them do "minus mean, divided by standard deviation". They only average over different numbers:</p>
<div class="table"><table>
<tr><th>Name</th><th>Mean and variance over …</th><th>Typical use</th></tr>
<tr><td>Batch norm</td><td>all samples of the batch, for each neuron (or each channel)</td><td>MLPs and CNNs with large batches</td></tr>
<tr><td>Layer norm</td><td>all neurons of a layer, for each sample</td><td><a href="#/l/08-3">Transformers</a>, RNNs. Does not depend on the batch size</td></tr>
<tr><td>Instance norm</td><td>one channel of one image</td><td>image style transfer</td></tr>
<tr><td>Group norm</td><td>a group of channels of one image</td><td>CNNs with very small batches</td></tr>
</table></div>`,
  practice: [
    { q: '<p>A layer has 200 inputs and 50 neurons and uses ReLU. Which initialisation do you choose, and what is σ for a normal distribution?</p>', hints: ['He initialisation only uses the number of inputs.'], a: String.raw`<p>He initialisation: $\sigma = \sqrt{2/200} = 0.1$.</p>` },
    { q: '<p>A batch norm layer follows a layer with 256 neurons. How many learnable parameters does batch norm add? How many can you remove from the layer before?</p>', hints: ['Each neuron has a γ and a β.'], a: '<p>It adds 2·256 = 512 parameters. The 256 biases of the layer before can be removed.</p>' },
    { q: String.raw`<p>Normalise the batch $z = (1, 3)$. Then use $\gamma = 2$ and $\beta = 5$.</p>`, hints: ['The mean is 2. What is the standard deviation?'], a: String.raw`<p>$\mu = 2$, $\sigma = 1$, normalised: $(-1, 1)$. After scale and shift: $(3, 7)$.</p>` },
    { q: String.raw`<p>A layer has 400 inputs. The inputs have variance 1 and all weights are drawn with variance 1. What is the variance and the standard deviation of $z$? What happens after a tanh? Which weight variance keeps the signal the same size?</p>`, hints: [String.raw`$\text{Var}(z) = n\cdot\text{Var}(w)\cdot\text{Var}(x)$`], a: String.raw`<p>$\text{Var}(z) = 400$, so the standard deviation is 20. Values around ±20 are in the flat part of tanh, the outputs are almost all −1 or 1 and the slope is almost 0: the gradient vanishes. Correct would be $\text{Var}(w) = \frac{1}{400}$, a standard deviation of 0.05.</p>` },
    { q: String.raw`<p><b>Derive it.</b> A layer has $n_{l-1}$ inputs and $n_l$ neurons with ReLU. You want to draw the weights from $U(-r,r)$. Start with $\text{Var}(W) = \frac{2}{n_{l-1}}$ and find $r$. What is $r$ for 96 inputs?</p>`, hints: [String.raw`The variance of $U(-r,r)$ is $\frac{r^2}{3}$.`], a: String.raw`<p>$\frac{r^2}{3} = \frac{2}{n_{l-1}}$, so $r = \sqrt{\frac{6}{n_{l-1}}}$. For 96 inputs: $r = \sqrt{6/96} = \sqrt{0.0625} = 0.25$.</p>` },
    { q: String.raw`<p><b>Show the symmetry with numbers.</b> A network has 2 inputs, 2 hidden neurons (sigmoid) and 1 output (identity, no bias). All weights start with 0.5, and both hidden biases start with −0.5:</p>$$W^{(1)} = \begin{pmatrix}0.5&0.5\\0.5&0.5\end{pmatrix},\quad b^{(1)} = \begin{pmatrix}-0.5\\-0.5\end{pmatrix},\quad W^{(2)} = \begin{pmatrix}0.5\\0.5\end{pmatrix}$$<p>One sample: $x = (2,-1)^T$, $y = 1.5$. Loss $L = \frac12(\hat y-y)^2$, learning rate $\alpha = 1$.</p><p>a) Calculate the forward pass and the loss.<br>b) Calculate all gradients.<br>c) Do one update. Are the two hidden neurons still equal?<br>d) Explain why this happens with every constant start value.<br>e) What is the smallest change that breaks the symmetry?</p>`, hints: [String.raw`Both neurons: $z = 0.5\cdot2 + 0.5\cdot(-1) - 0.5$. And $\sigma(0) = 0.5$.`, String.raw`$\delta^{(1)} = W^{(2)}\delta^{(2)}\odot\sigma'(z^{(1)})$ with $\sigma'(0) = 0.25$, and $\frac{\partial L}{\partial W^{(1)}} = x\,\delta^{(1)T}$.`], a: String.raw`<p>a) $z^{(1)} = (0,0)^T$, $h^{(1)} = (0.5, 0.5)^T$, $\hat y = 0.25+0.25 = 0.5$, $L = \frac12(0.5-1.5)^2 = 0.5$.</p><p>b) $\delta^{(2)} = 0.5-1.5 = -1$ and $\frac{\partial L}{\partial W^{(2)}} = h^{(1)}\delta^{(2)} = (-0.5,-0.5)^T$.</p><p>$\delta^{(1)} = \begin{pmatrix}0.5\\0.5\end{pmatrix}\cdot(-1)\cdot0.25 = \begin{pmatrix}-0.125\\-0.125\end{pmatrix}$, so $\frac{\partial L}{\partial b^{(1)}} = \begin{pmatrix}-0.125\\-0.125\end{pmatrix}$ and $\frac{\partial L}{\partial W^{(1)}} = \begin{pmatrix}2\\-1\end{pmatrix}\begin{pmatrix}-0.125&-0.125\end{pmatrix} = \begin{pmatrix}-0.25&-0.25\\0.125&0.125\end{pmatrix}$.</p><p>c) $W^{(1)} = \begin{pmatrix}0.75&0.75\\0.375&0.375\end{pmatrix}$, $b^{(1)} = \begin{pmatrix}-0.375\\-0.375\end{pmatrix}$, $W^{(2)} = \begin{pmatrix}1\\1\end{pmatrix}$. The numbers have changed, but the two columns of $W^{(1)}$ are still equal. In the next forward pass both neurons get $z = 1.5-0.375-0.375 = 0.75$. So yes, they are still copies.</p><p>d) Equal weights give equal $z$ and equal $h$. The error comes back through equal output weights, so both neurons get the same $\delta$ and the same gradients. Equal start and equal gradient give equal weights after the update, again and again. The layer works like one single neuron.</p><p>e) One different start weight is enough. With $w_{22}^{(1)} = -0.5$ we get $z^{(1)} = (0,1)^T$ and $h^{(1)} = (0.5, 0.731)^T$, and now the gradients are different, too. In practice we draw all weights at random (Xavier or He). The biases may all start at 0.</p>` },
    { q: String.raw`<p><b>Batch normalisation from training to test.</b> A layer has 5 inputs and 2 ReLU neurons. Batch norm sits between $z$ and ReLU. For a mini-batch of 4 samples the weighted sums are (one row for each sample, one column for each neuron):</p>$$Z = \begin{pmatrix}2&2\\6&2\\2&8\\6&8\end{pmatrix}, \qquad \gamma = (3,\;0.5), \qquad \beta = (1,\;1), \qquad \varepsilon = 0$$<p>a) Calculate mean, variance and standard deviation of each neuron.<br>b) Normalise $Z$.<br>c) Scale and shift, then use ReLU.<br>d) The running values are $\mu_{run} = (5, 3)$ and $\sigma^2_{run} = (9, 4)$. Update them with $a = 0.9$.<br>e) At the end of the training, $\mu_{run} = (4, 6)$ and $\sigma^2_{run} = (4, 16)$. One test sample has $z = (8, 2)$. What is the output of the layer?<br>f) Why can you not use the mean and the variance of this one test sample?<br>g) How many trainable parameters do the layer and batch norm have together?<br>h) For which $\gamma$ and $\beta$ would batch norm change nothing for the batch $Z$?</p>`, hints: [String.raw`Work column by column. Each neuron has its own mean, variance, γ and β.`, String.raw`d) new running value $= 0.9\,\cdot$ old running value $+\ 0.1\,\cdot$ value of this batch.`, String.raw`e) The same formula as in training, but with the running values. γ and β do not change.`], a: String.raw`<p>a) $\mu = (4, 5)$, $\sigma^2 = (4, 9)$, $\sigma = (2, 3)$.</p><p>b) and c)</p>$$Z_{norm} = \begin{pmatrix}-1&-1\\1&-1\\-1&1\\1&1\end{pmatrix}, \quad \tilde Z = \begin{pmatrix}-2&0.5\\4&0.5\\-2&1.5\\4&1.5\end{pmatrix}, \quad H = \begin{pmatrix}0&0.5\\4&0.5\\0&1.5\\4&1.5\end{pmatrix}$$<p>d) $\mu_{run} = (0.9\cdot5+0.1\cdot4,\; 0.9\cdot3+0.1\cdot5) = (4.9,\; 3.2)$ and $\sigma^2_{run} = (8.1+0.4,\; 3.6+0.9) = (8.5,\; 4.5)$.</p><p>e) $z_{norm} = \left(\frac{8-4}{2},\; \frac{2-6}{4}\right) = (2, -1)$, $\tilde z = (3\cdot2+1,\; 0.5\cdot(-1)+1) = (7,\; 0.5)$. After ReLU: $(7,\; 0.5)$.</p><p>f) The mean of one number is the number itself, so $z-\mu = 0$. With a small $\varepsilon$ in the denominator, every test sample would give $z_{norm} = 0$ and $\tilde z = \beta = (1, 1)$, no matter what the input is.</p><p>g) $5\cdot2 = 10$ weights, no biases ($\beta$ does their job), and $2\cdot2 = 4$ numbers in $\gamma$ and $\beta$: 14 trainable parameters. Batch norm stores 4 more numbers (running mean and variance), but they are not trained.</p><p>h) $\gamma = \sigma = (2, 3)$ and $\beta = \mu = (4, 5)$.</p>` },
  ],
  ask: [
    ['Why should you not initialise all weights with the same value? Give the reason with forward and backward propagation.', 'Forward: all neurons of a layer calculate the same z and the same h. Backward: they get the same error and the same gradients. So after the update their weights are equal again. The symmetry stays forever, and the whole layer works like one single neuron.'],
    ['Explain the vanishing gradient problem and name three remedies.', 'In backpropagation the error is multiplied by the slope of the activation function (and by the weights) in every layer. The slope of the sigmoid is at most 0.25, so the product over many layers becomes almost 0. The first layers get no useful gradient and stop learning. Remedies: ReLU, a good initialisation (Xavier, He), batch normalisation.'],
    ['What is the idea of Xavier initialisation? Which conditions does it use?', String.raw`The variance of the outputs $h^{(l)}$ and of the errors $\delta^{(l)}$ should be the same in all layers. Forward this needs $n_{l-1}\text{Var}(W)=1$, backward $n_l\text{Var}(W)=1$. The compromise is $\text{Var}(W) = \frac{2}{n_{l-1}+n_l}$. It was derived for tanh with standardised inputs and biases 0.`],
    ['Why does ReLU need He initialisation instead of Xavier?', String.raw`Xavier assumes an activation that is almost linear near 0. ReLU sets the negative half to 0, so half of the signal power is lost in every layer. He uses twice the forward variance, $\text{Var}(W)=\frac{2}{n_{l-1}}$, to repair this.`],
    ['Describe batch normalisation step by step.', String.raw`For each neuron $k$ over the mini-batch: calculate mean $\mu_k$ and variance $\sigma_k^2$. Normalise: $z_{norm} = \frac{z-\mu_k}{\sigma_k+\varepsilon}$. Scale and shift with the learned parameters: $\tilde z = \gamma_kz_{norm}+\beta_k$. Then use $\tilde z$ as input of the activation function.`],
    ['What is different in batch normalisation between training and inference?', 'In training, mean and variance come from the current mini-batch. In inference there may be only one sample, so we use the moving averages of mean and variance that were collected during training.'],
    ['How many parameters does batch normalisation add for a layer with n neurons? What about the bias?', '2n trainable parameters (γ and β for each neuron). In addition 2n values that are stored but not trained (moving mean and moving variance). The bias of the layer is no longer needed: subtracting the mean removes it, and β does its job.'],
    ['Name the effects of batch normalisation.', 'Less covariate shift: a layer is less sensitive to weight changes in earlier layers. Vanishing and exploding gradients are reduced. Training is faster and more stable, and larger learning rates are possible. With mini-batches there is also a small regularising effect.'],
  ],
  quiz: [
    { q: 'What happens if all weights start with the same value?', o: ['All neurons of a layer stay identical', 'Training becomes faster', 'The loss becomes convex', 'Only the bias is learned correctly'], why: 'Same values, same gradients, same updates. The symmetry is never broken.' },
    { q: 'Which initialisation fits ReLU?', o: ['He', 'Xavier', 'All zeros', 'All ones'], why: 'Xavier was derived for tanh. He uses 2/n(in), because ReLU removes about half of the signal.' },
    { q: 'Why do gradients vanish with sigmoid in deep networks?', o: ['Many slopes of at most 0.25 are multiplied', 'Sigmoid outputs are negative', 'Sigmoid has no derivative', 'The learning rate becomes 0'], why: 'The chain rule multiplies one slope for each layer.' },
    { q: 'What does batch norm use when you test a single image?', o: ['Averages of mean and variance collected during training', 'Mean and variance of this one image', 'Always mean 0 and variance 1, without data', 'It uses the training labels'], why: 'One sample has no useful batch statistics.' },
    { q: String.raw`Which values make batch norm give back the original $z$?`, o: [String.raw`$\gamma=\sigma,\ \beta=\mu$`, String.raw`$\gamma=1,\ \beta=0$`, String.raw`$\gamma=\mu,\ \beta=\sigma$`, String.raw`$\gamma=0,\ \beta=1$`], why: String.raw`$\sigma\cdot\frac{z-\mu}{\sigma}+\mu = z$ (ignoring the tiny ε).` },
    { q: 'What is the goal of Xavier initialisation?', o: ['Equal variance of signals and errors in all layers', 'The smallest possible weights', 'A positive output of all neurons', 'Fewer parameters'], why: 'Then the signal neither dies nor explodes.' },
    { q: 'The loss suddenly becomes NaN. What is a likely reason?', o: ['Exploding gradients', 'Vanishing gradients', 'Too much dropout', 'Too many training samples'], why: 'Values became too large for the computer. Use a smaller learning rate, a better start, or gradient clipping.' },
    { q: 'Why is the He variance twice as large as 1/n(in)?', o: ['ReLU removes half of the signal power', 'ReLU has two parameters', 'The backward pass runs twice', 'The bias also needs variance'], why: 'The negative half becomes 0. The factor 2 repairs the loss.' },
    { q: 'A batch norm layer follows 32 neurons. How many numbers does it store, and how many are trained?', o: ['128 stored, 64 trained', '64 stored, 64 trained', '32 stored, 32 trained', '128 stored, 128 trained'], why: 'γ and β are trained (2·32). The running mean and variance (2·32) are only collected.' },
    { q: 'Where is batch normalisation placed in the lecture?', o: ['Between the weighted sum z and the activation function', 'Before the input layer only', 'After the loss function', 'After the softmax'], why: 'The activation function gets the normalised, scaled and shifted value instead of z.' },
    { q: 'Which normalisation does not depend on the other samples in the batch?', o: ['Layer normalisation', 'Batch normalisation', 'Both depend on the batch', 'No normalisation has this property'], why: 'Layer norm takes the mean over the neurons of one sample. That is why Transformers use it.' },
  ],
});

DL.lesson({
  id: '07-2', part: 'Better training', title: 'Regularisation', what: 'L1, L2, dropout, early stopping, data augmentation', mins: 55,
  slides: 'DEL-07-2-Initialize-Normalize-Regularize, pages 3–24',
  body: String.raw`
<h2>The problem: overfitting</h2>
<p>A big network can learn the training data by heart. Then it is excellent in training and bad on new data. <b>Regularisation</b> means everything that helps the model to work better on new data, even if the training result gets a little worse.</p>
<h3>Bias and variance</h3>
<div class="table"><table>
<tr><th></th><th>High bias</th><th>High variance</th></tr>
<tr><td>Reason</td><td>wrong or too simple assumptions, model too weak</td><td>model too complex, reacts to random noise in the training data</td></tr>
<tr><td>Name</td><td><b>underfitting</b></td><td><b>overfitting</b></td></tr>
<tr><td>What you see</td><td>training error high, validation error high</td><td>training error low, validation error much higher</td></tr>
<tr><td>What helps</td><td>bigger model, train longer, better features, less regularisation</td><td>fewer parameters, more data, regularisation</td></tr>
</table></div>
<p>You cannot make both small independently: a more complex model has less bias but more variance. We look for the best point in the middle. Play with it in <a href="#/l/02">lecture 02</a>.</p>
<h3>What makes overfitting stronger?</h3>
<ul><li>many parameters</li><li>large weight values</li><li>few training samples</li></ul>
<h3>How do you notice it?</h3>
<p>Compare the loss on training data and on validation data after each epoch. A growing gap is a warning sign. It is <b>overfitting</b> when the validation loss stops falling or rises. If the validation loss is still falling, continue the training, even if there is a gap (see <a href="#/l/06">lecture 06</a>). The difference between the training result and the result on new data is called the <b>generalisation gap</b>. Example: 95% accuracy in training and 82% in validation is a gap of 13 percentage points.</p>
<p>The loss itself is hard to interpret: is 0.37 good or bad? So also look at a number that people understand, such as accuracy or F1. The goal has two parts: the training result is <b>good</b>, and the gap to the validation result is <b>small</b>.</p>

<h2>L2 regularisation (weight decay)</h2>
<p>We add a penalty for large weights to the loss:</p>
$$L_{new} = L + \frac{\lambda}{2m}\|w\|_2^2 \qquad\text{with}\qquad \|w\|_2^2 = \sum_i w_i^2 = w^Tw$$
<p>Now the model must balance two wishes: fit the data <b>and</b> keep the weights small. $\lambda \ge 0$ is a hyperparameter. It decides how strong the penalty is. The bias is usually not included.</p>
<div class="box trap"><b>A small mistake on one slide</b><p>In the recap on page 11 of the PDF (printed slide number 9), the loss of logistic regression has no minus sign. The correct loss is $L = -\frac1m\sum_i\big[y^{(i)}\log\hat y^{(i)} + (1-y^{(i)})\log(1-\hat y^{(i)})\big]$, as in <a href="#/l/04-1">lecture 04-1</a>. Without the minus, the loss would be negative.</p></div>
<h3>Why is it called "weight decay"?</h3>
<p>The derivative of the penalty is $\frac{\lambda}{m}w$. Put it into the update:</p>
$$w_{new} = w - \frac{\alpha}{m}\Big(\sum_i\nabla L^{(i)} + \lambda w\Big) = \Big(1-\frac{\alpha\lambda}{m}\Big)w - \frac{\alpha}{m}\sum_i\nabla L^{(i)}$$
<p>In every step the weight is first multiplied by a number slightly below 1. It "decays" a little.</p>
<div class="box"><b>Worked example</b><p>$w = 2$, $\alpha = 0.1$, $\lambda = 5$, $m = 100$, average data gradient $= 0.3$.</p><p>Without L2: $2 - 0.1\cdot0.3 = 1.97$.</p><p>With L2: factor $1 - \frac{0.1\cdot5}{100} = 0.995$, so $0.995\cdot2 - 0.03 = 1.96$.</p></div>
<figure class="widget" data-widget="fit" data-lambda="1"></figure>
<h3>Three benefits of L2</h3>
<ol>
<li><b>Less overfitting:</b> the weights must stay small, so the model learns the general pattern and not the noise.</li>
<li><b>Smoother, and all features stay:</b> all weights shrink towards 0, but they do not become exactly 0. A small change of the input changes the output only a little. The work is shared between many inputs. Example: two equal inputs, total weight 2. The penalty for $(2, 0)$ is 4, but for $(1, 1)$ it is only 2.</li>
<li><b>Numerically more stable:</b> small weights avoid very large steps in gradient descent. And for linear regression, the matrix $X^TX + \lambda I$ can always be inverted (if $\lambda > 0$), even if features are dependent.</li>
</ol>
<h3>Why do small weights help?</h3>
<p>Small weights give small $z$. Near 0, tanh and sigmoid are almost straight lines. So the whole network becomes closer to a linear model, which means less complex and smoother.</p>
<div class="box trap"><b>Common mistake</b><p>"More λ is always better." If λ is too large, all weights go to almost 0 and the model <b>underfits</b>. Choose λ with the validation set.</p></div>
<p>For a network with several layers, we add the squared weights of all weight matrices:</p>
$$L_{new} = L + \frac{\lambda}{2m}\sum_{l=1}^L\|W^{(l)}\|_F^2 \qquad\text{with}\qquad \|W\|_F = \sqrt{\sum_{i,j}w_{ij}^2}$$
<p>$\|W\|_F$ is the <b>Frobenius norm</b>. It is the normal length of a vector, but for all numbers of a matrix. Example: $W = \begin{pmatrix}1&2\\-2&0\end{pmatrix}$ gives $\|W\|_F = \sqrt{1+4+4+0} = 3$.</p>

<h2>L1 or L2?</h2>
<p><b>L1 regularisation</b> uses the absolute values instead of the squares:</p>
$$L_{new} = L + \frac{\lambda}{m}\|w\|_1 = L + \frac{\lambda}{m}\sum_i|w_i|$$
<p>Watch the factor in front. The lecture notes also write the penalties in a short form: $\lambda\sum_i|w_i|$ for L1 and $\lambda\sum_iw_i^2$ for L2. Then the gradients are $\lambda\cdot\text{sign}(w)$ and $2\lambda w$. Always take the derivative of the loss that stands in <b>your</b> task.</p>
<p>The big difference is the <b>push</b> on each weight:</p>
<ul><li><b>L2</b> pushes with $\frac{\lambda}{m}w$. A small weight gets only a small push, so it comes close to 0 but does not reach it.</li><li><b>L1</b> pushes with $\frac{\lambda}{m}\cdot\text{sign}(w)$. The push is always equally strong, so small weights really arrive at <b>exactly 0</b>.</li></ul>
<div class="box"><b>Worked example: one step, only the penalty</b><p>$\frac{\alpha\lambda}{m} = 0.05$ for both.</p>
<div class="table"><table><tr><th>Old weight</th><th>L2: $w\cdot0.95$</th><th>L1: $w$ minus 0.05 (stop at 0)</th></tr><tr><td>2</td><td>1.90</td><td>1.95</td></tr><tr><td>0.02</td><td>0.019</td><td><b>0</b></td></tr></table></div></div>
<div class="table"><table>
<tr><th></th><th>L1 (Lasso)</th><th>L2 (Ridge, weight decay)</th></tr>
<tr><td>Penalty</td><td>sum of $|w_i|$</td><td>sum of $w_i^2$</td></tr>
<tr><td>Many weights are …</td><td>exactly 0 (<b>sparse</b>)</td><td>small, but not 0</td></tr>
<tr><td>Good for</td><td>feature selection: weight 0 means "I do not need this feature"</td><td>the normal choice in deep learning. All features stay, with a more equal share</td></tr>
<tr><td>Outliers</td><td>more robust: large values count only linearly</td><td>more sensitive: large values are squared</td></tr>
<tr><td>Slope at 0</td><td>not defined (corner)</td><td>smooth everywhere</td></tr>
</table></div>
<h3>The picture behind it: a budget for the weights</h3>
<p>There is a second way to say the same thing. Instead of a penalty, give the weights a <b>budget</b> $t$:</p>
$$\min_w L(w) \quad\text{with the condition}\quad \|w\|_2^2 \le t$$
<p>This is <b>constrained optimisation</b>. The <b>Lagrange function</b> puts the condition into the formula, with a multiplier $\lambda \ge 0$:</p>
$$\mathcal L(w,\lambda) = L(w) + \lambda\left(\|w\|_2^2 - t\right)$$
<p>At the solution, both derivatives must be zero: $\nabla_w\mathcal L = 0$ and $\nabla_\lambda\mathcal L = 0$. (The slides write the condition as $\|\theta\|_2 \le c$. This is the same with $t = c^2$.) The second one, $\|w\|_2^2 = t$, means that the budget is completely used. There is one exception: if the best point of $L$ is already inside the budget, the condition changes nothing, and $\lambda = 0$.</p>
<p>For a fixed $\lambda$, the term $-\lambda t$ is only a constant. So we minimise $L(w) + \lambda\|w\|_2^2$, and that is our penalty (up to the factor in front). A <b>small budget</b> $t$ belongs to a <b>large</b> $\lambda$.</p>
<figure class="widget" data-widget="l1l2"></figure>

<h2>Dropout</h2>
<p>In every training step, each neuron of a layer is switched off with probability $p$. The remaining values are multiplied by $\frac{1}{1-p}$, so that the total signal stays the same on average.</p>
<div class="box easy"><b>In plain words</b><p>In a group project, a random person is ill every day. So nobody can depend on one expert, and everyone must learn something useful. The team becomes stronger.</p></div>
<figure class="widget" data-widget="dropout"></figure>
<div class="box"><b>Worked example</b><p>Layer output $h = (2, 4, 1, 3)$, $p = 0.5$, random mask $(1, 0, 0, 1)$.</p><p>After dropout: $(2,0,0,3)\cdot\frac{1}{0.5} = (4, 0, 0, 6)$.</p></div>
<div class="box trap"><b>Read the task: with or without the factor?</b><p>This lecture multiplies the values that are left by $\frac{1}{1-p}$. A long calculation task can also say "dropout <b>without rescaling</b>". Then use only the mask of 0 and 1, on the way forward and on the way back, and no factor. Example: $h = (2,4,1,3)$ with the mask $(1,0,0,1)$ gives $(2,0,0,3)$ without rescaling, and $(4,0,0,6)$ with inverted dropout. If the task does not say it, write down which version you use. A full example without the factor is in <a href="#/l/05">lecture 05</a>.</p></div>
<h3>Why does it work?</h3>
<ul><li>Neurons cannot depend too much on each other (no <b>co-adaptation</b>).</li><li>It is like training many smaller networks that share weights, an <b>ensemble</b>. With $n$ neurons there are $2^n$ different networks (each neuron on or off). 10 neurons already give 1024. At test time, the full network works like the average of all of them.</li><li>The weights are spread more evenly and stay smaller.</li></ul>
<p>Two sentences from the lecture in simple words. "Dropout is multiplicative <b>Bernoulli noise</b>": every output is multiplied by a random 0 or 1. "The updates are calculated for the <b>thinned network</b>": in each step you train only the small network that is left, not the full one.</p>
<h3>Two ways to correct the size</h3>
<p>In training, only the share $1-p$ of the neurons is on. In the test, all of them are on. Without a correction the signal would suddenly be larger. There are two solutions:</p>
<div class="table"><table>
<tr><th></th><th>In training</th><th>In the test</th></tr>
<tr><td>Classic dropout</td><td>only switch off</td><td>multiply the outputs (or the weights) by $1-p$</td></tr>
<tr><td><b>Inverted dropout</b> (used today)</td><td>switch off and multiply by $\frac{1}{1-p}$</td><td>do nothing</td></tr>
</table></div>
<p>Why is it correct? The average of a neuron with output $h$ is $(1-p)\cdot\frac{h}{1-p} + p\cdot0 = h$ ✓</p>
<h3>Practical rules</h3>
<ul>
<li>Use dropout <b>only in training</b>, never when you evaluate or use the model.</li>
<li>Never at the output layer, and only a little or none at the input.</li>
<li>Use more dropout in large layers, where overfitting is likely.</li>
<li>Dropout makes the network weaker for one step, so you may need more neurons, for example $\frac{n}{1-p}$ instead of $n$.</li>
<li>The lecture also recommends a larger learning rate (10 to 100 times), because the gradients are noisy and partly cancel each other. Try it carefully and watch the loss.</li>
<li>Not too much: with a very large $p$ (for example 0.8) the small network that is left is too weak, and the model <b>underfits</b>.</li>
<li>You can combine dropout and L2. But two strong methods together can be too much. Compare on the validation set.</li>
</ul>
<p>By hand in NumPy:</p>
<pre><code>def dropout(H, p, training):
    if not training:
        return H                                  # test time: do nothing
    mask = np.random.rand(*H.shape) >= p          # True = the neuron stays on
    return H * mask / (1 - p)                     # inverted dropout</code></pre>
<p>And in PyTorch:</p>
<pre><code>import torch
from torch import nn

model = nn.Sequential(nn.Linear(100, 256), nn.ReLU(), nn.Dropout(p=0.5), nn.Linear(256, 10))
opt = torch.optim.SGD(model.parameters(), lr=0.1, weight_decay=1e-4)  # L2

model.train()   # dropout is on
model.eval()    # dropout is off: do not forget this before testing!</code></pre>
<p><code>weight_decay</code> is the strength of L2 in PyTorch. It adds $\text{weight\_decay}\cdot w$ to the gradient, without a division by $m$. So it is the same as $\frac{\lambda}{m}$ in our formula: $\lambda = 5$ and $m = 100$ give <code>weight_decay=0.05</code>.</p>
<p>Be careful: <code>model.parameters()</code> also contains the biases, so this short version shrinks them too. To leave them out, make two groups:</p>
<pre><code>weights = [p for p in model.parameters() if p.ndim > 1]    # matrices
biases = [p for p in model.parameters() if p.ndim == 1]    # vectors
opt = torch.optim.SGD([{"params": weights, "weight_decay": 1e-4},
                       {"params": biases, "weight_decay": 0.0}], lr=0.1)</code></pre>
<h3>Dropout and gradients</h3>
<p>A neuron that is switched off has the output 0 and receives the error 0. So its incoming and outgoing weights have gradient 0. With plain gradient descent they do not change in this step. (With L2 they still shrink a little, and with momentum they still move by $\beta z_{k-1}$.) This is a typical calculation in the exercises.</p>
<div class="box"><b>Worked example: backpropagation with dropout</b>
<p>$x = \begin{pmatrix}1\\1\end{pmatrix}$. The hidden layer (ReLU) gives $h = \begin{pmatrix}2\\3\end{pmatrix}$. Dropout $p = 0.5$ with the mask $(1,0)$. $W^{(2)} = \begin{pmatrix}0.5\\0.4\end{pmatrix}$, no bias, identity output, $y = 1$, $L = \frac12(\hat y-y)^2$.</p>
<p><b>Forward:</b> $\tilde h = \begin{pmatrix}2\cdot1\cdot2\\3\cdot0\cdot2\end{pmatrix} = \begin{pmatrix}4\\0\end{pmatrix}$, $\;\hat y = 0.5\cdot4 = 2$, $\;L = 0.5$</p>
<p><b>Backward:</b> $\delta^{(2)} = 2-1 = 1$ and $\frac{\partial L}{\partial W^{(2)}} = \tilde h\,\delta^{(2)} = \begin{pmatrix}4\\0\end{pmatrix}$</p>
<p>On the way back, the error goes through the <b>same mask and the same factor 2</b>:</p>
$$\delta^{(1)} = \begin{pmatrix}0.5\\0.4\end{pmatrix}\cdot1\odot\underbrace{\begin{pmatrix}1\\0\end{pmatrix}\cdot2}_{\text{dropout}}\odot\underbrace{\begin{pmatrix}1\\1\end{pmatrix}}_{\text{ReLU}} = \begin{pmatrix}1\\0\end{pmatrix}, \qquad \frac{\partial L}{\partial W^{(1)}} = x\,\delta^{(1)T} = \begin{pmatrix}1&0\\1&0\end{pmatrix}$$
<p>The second neuron was off: all its gradients are 0.</p></div>

<h3>What do you see in an experiment?</h3>
<p>We trained a network with two hidden layers (128 neurons each) on 250 small images of digits. We replaced about 15% of the training labels with random ones, so there is noise to learn by heart. Average of 3 runs:</p>
<div class="table"><table>
<tr><th>Method</th><th>Training accuracy</th><th>Test accuracy</th><th>Gap</th><th>$\|W^{(1)}\|_F$</th></tr>
<tr><td>nothing</td><td>100%</td><td>80%</td><td>20 points</td><td>18.0</td></tr>
<tr><td>L2, weight decay 0.01</td><td>94%</td><td>82%</td><td>12</td><td>6.5</td></tr>
<tr><td>L2, weight decay 0.1</td><td>44%</td><td>46%</td><td>−2</td><td>1.7</td></tr>
<tr><td>Dropout $p = 0.5$</td><td>97%</td><td>87%</td><td>11</td><td>18.4</td></tr>
<tr><td>Dropout $p = 0.95$</td><td>13%</td><td>10%</td><td>3</td><td>16.6</td></tr>
<tr><td>L2 0.01 and dropout 0.5</td><td>88%</td><td>89%</td><td>−1</td><td>6.2</td></tr>
<tr><td>L2 0.03 and dropout 0.8</td><td>75%</td><td>84%</td><td>−9</td><td>3.3</td></tr>
</table></div>
<ul>
<li><b>No regularisation:</b> the network learns even the wrong labels by heart. The gap is large.</li>
<li><b>More L2:</b> the Frobenius norm gets smaller and the gap closes. Too much L2 is underfitting: both results are bad.</li>
<li><b>More dropout:</b> the gap closes, too. With $p = 0.95$ the network only guesses (10 classes, 10%).</li>
<li><b>Both together:</b> good if both are moderate. With two strong methods the test result falls again. You cannot simply add the effects, so compare on validation data.</li>
</ul>
<p>The gap can be negative here, because only the training data has wrong labels. A good model does not learn them.</p>
<p>Important: measure the training accuracy with dropout switched <b>off</b> (<code>model.eval()</code>). With dropout on, the training result looks worse than it really is, and it can even be lower than the validation result.</p>

<h2>Early stopping</h2>
<p>Watch the validation loss and stop when it starts to rise. Then use the saved weights from the best epoch.</p>
<figure class="widget" data-widget="earlystop"></figure>
<p><b>Advantage:</b> no extra λ to choose, and it saves time. <b>Disadvantage:</b> it mixes two jobs that you normally want to control separately: making the training loss small, and preventing overfitting. The lecture calls this a violation of the principle of <b>orthogonalisation</b>.</p>

<h2>Data augmentation</h2>
<p>More data is the best medicine against overfitting. If you cannot collect more, create changed copies (<b>synthetic training data</b>). The label must stay correct!</p>
<div class="table"><table>
<tr><th>Data</th><th>Useful changes</th></tr>
<tr><td>Images</td><td>shift, rotate, mirror, shear (make it slanted), change brightness, contrast or colour, blur, add noise</td></tr>
<tr><td>Sound</td><td>change pitch or speed, add noise, change loudness, filter</td></tr>
<tr><td>Text</td><td>use synonyms, insert, delete or swap words, translate and translate back</td></tr>
</table></div>
<div class="box trap"><b>Be careful</b><p>A "6" turned upside down is a "9". A mirrored "b" is a "d". Not every change is allowed for every task. And change only the <b>training</b> data, never the validation or test data.</p></div>
<h2>Which method when?</h2>
<div class="table"><table>
<tr><th>Method</th><th>Idea in one line</th><th>Control</th></tr>
<tr><td>Smaller network</td><td>fewer layers or neurons, so fewer parameters</td><td>topology</td></tr>
<tr><td>L2 (weight decay)</td><td>punish large weights</td><td>$\lambda$</td></tr>
<tr><td>L1</td><td>push useless weights to exactly 0</td><td>$\lambda$</td></tr>
<tr><td>Dropout</td><td>switch off random neurons in training</td><td>$p$</td></tr>
<tr><td>Early stopping</td><td>stop when the validation loss rises</td><td>number of epochs to wait</td></tr>
<tr><td>Data augmentation</td><td>more training data through changed copies</td><td>which changes, how strong</td></tr>
<tr><td>Batch norm</td><td>made for faster training, regularises a little</td><td>batch size</td></tr>
</table></div>`,
  practice: [
    { q: String.raw`<p>$w = 1.5$, $\alpha = 0.2$, $\lambda = 10$, $m = 50$, average data gradient $-0.5$. Calculate the new weight with L2 regularisation.</p>`, hints: [String.raw`First the decay factor $1-\frac{\alpha\lambda}{m}$.`], a: String.raw`<p>Factor $= 1 - \frac{2}{50} = 0.96$. New weight $= 0.96\cdot1.5 + 0.2\cdot0.5 = 1.44 + 0.1 = 1.54$.</p>` },
    { q: String.raw`<p>$h = (1.2, 0.5, 2.0)$, dropout with $p = 0.2$ and the mask $(1,1,0)$. Give the output in training and at test time.</p>`, hints: [String.raw`Scale with $\frac{1}{1-p} = 1.25$.`], a: '<p>Training: (1.5, 0.625, 0). Test time: (1.2, 0.5, 2.0), because dropout is off.</p>' },
    { q: '<p>You train a model for handwritten digits. Which of these changes are allowed: small rotation (10°), rotation by 180°, horizontal mirror, a little noise?</p>', hints: ['Is the label still correct after the change?'], a: '<p>Allowed: small rotation and a little noise. Not allowed: 180° (a 6 becomes a 9) and mirroring (a mirrored 2 or 3 is not a valid digit any more).</p>' },
    { q: String.raw`<p>You have 500 features and think that only about 20 are useful. Would you try L1 or L2? Do one step with only the penalty for $w = (0.8, -0.03)$ and $\frac{\alpha\lambda}{m} = 0.1$, once with L1 and once with L2.</p>`, hints: ['L1 subtracts a fixed amount in the direction of 0. It does not jump over 0.', 'L2 multiplies by 1 − 0.1.'], a: '<p>L1, because it sets the weights of useless features to exactly 0. L1: (0.7, 0). L2: (0.72, −0.027).</p>' },
    { q: String.raw`<p>Hidden layer $h = (1, 2)^T$ (ReLU, both $z>0$), dropout $p = 0.2$, mask $(1,1)$. $W^{(2)} = (2, 1)^T$, no bias, identity output, $y = 4$, $L = \frac12(\hat y-y)^2$. Calculate $\hat y$, $\delta^{(2)}$, $\frac{\partial L}{\partial W^{(2)}}$ and $\delta^{(1)}$.</p>`, hints: [String.raw`The factor is $\frac{1}{0.8} = 1.25$, also when no neuron is off.`], a: String.raw`<p>$\tilde h = (1.25, 2.5)^T$, $\hat y = 2.5+2.5 = 5$, $\delta^{(2)} = 1$, $\frac{\partial L}{\partial W^{(2)}} = (1.25, 2.5)^T$, $\delta^{(1)} = (2,1)^T\cdot1\cdot1.25 = (2.5, 1.25)^T$.</p>` },
    { q: String.raw`<p>A network has $W^{(1)} = \begin{pmatrix}1&-1\\2&0\end{pmatrix}$ and $W^{(2)} = \begin{pmatrix}3\\1\end{pmatrix}$. The loss on the data is 0.50, $m = 80$ and $\lambda = 4$. Calculate the loss with L2 regularisation. Is the bias included?</p>`, hints: [String.raw`$\|W^{(1)}\|_F^2 = 1+1+4+0$.`], a: String.raw`<p>$\|W^{(1)}\|_F^2 = 6$, $\|W^{(2)}\|_F^2 = 10$. Penalty: $\frac{4}{2\cdot80}\cdot16 = 0.40$. New loss: $0.50+0.40 = 0.90$. The bias is normally not included.</p>` },
    { q: '<p>Four models: A) training accuracy 99%, validation 78%. B) 61% and 60%. C) 93% and 91%. D) 97% and 90%, and the validation loss has been rising for 10 epochs. Give a diagnosis and one recommendation for each.</p>', hints: ['Look first at the training result, then at the gap.'], a: '<p>A) Overfitting (large gap): dropout, L2, more data or augmentation. B) Underfitting (both bad): bigger model, train longer, less regularisation. C) Good. D) It starts to overfit: use the weights from the best epoch (early stopping), or add regularisation.</p>' },
    { q: String.raw`<p><b>Weights with a budget.</b> The data loss is $L(w) = (w_1-6)^2 + (w_2-8)^2$. The weights must fulfil $\|w\|_2 \le c$.</p><p>a) Where is the minimum without the condition? How long is this vector?<br>b) Take $c = 5$. Write down the Lagrange function and the conditions for the solution. Calculate $w$, $\lambda$ and $L$.<br>c) Do the same for $c = 2$. What happens to $\lambda$ and to the weights?<br>d) What happens for $c = 12$?<br>e) Now use an L1 budget: $|w_1|+|w_2| \le 1$. Compare the loss at $(1,0)$, $(0.5,0.5)$ and $(0,1)$. What is special about the best point?</p>`, hints: [String.raw`$\mathcal L(w,\lambda) = L(w) + \lambda(w_1^2+w_2^2-c^2)$. Set the derivatives for $w_1$, $w_2$ and $\lambda$ to 0.`, String.raw`From the first two you get $w_1 = \frac{6}{1+\lambda}$ and $w_2 = \frac{8}{1+\lambda}$. Put them into $w_1^2+w_2^2 = c^2$.`], a: String.raw`<p>a) $w = (6, 8)$ with $L = 0$. Its length is $\sqrt{36+64} = 10$.</p><p>b) $\mathcal L(w,\lambda) = (w_1-6)^2+(w_2-8)^2+\lambda(w_1^2+w_2^2-25)$. The conditions:</p>$$2(w_1-6)+2\lambda w_1 = 0, \qquad 2(w_2-8)+2\lambda w_2 = 0, \qquad w_1^2+w_2^2 = 25$$<p>So $w = \frac{1}{1+\lambda}(6, 8)$. Its length must be 5: $\frac{10}{1+\lambda} = 5$, so $\lambda = 1$ and $w = (3, 4)$. The loss is $9+16 = 25$.</p><p>c) $\frac{10}{1+\lambda} = 2$, so $\lambda = 4$, $w = (1.2, 1.6)$ and $L = 23.04+40.96 = 64$. A smaller budget belongs to a larger $\lambda$ and to smaller weights. Both weights shrink by the same factor, and none of them becomes 0.</p><p>d) The point $(6, 8)$ has length 10 and is already allowed. The condition changes nothing: $w = (6,8)$ and $\lambda = 0$. There is no regularisation.</p><p>e) $L(1,0) = 25+64 = 89$, $L(0.5,0.5) = 30.25+56.25 = 86.5$, $L(0,1) = 36+49 = 85$. The best point is $(0, 1)$, a corner of the L1 diamond. One weight is exactly 0: this is why L1 selects features.</p>` },
  ],
  ask: [
    ['Explain bias and variance and how they belong to underfitting and overfitting.', 'Bias is the error from wrong or too simple assumptions: the model misses important relations and underfits. Variance is the error from too high complexity: the model reacts to random noise in the training data and overfits. A more complex model has less bias but more variance, so we need a compromise.'],
    ['What influences the variance of a model, and what can you do against high variance?', 'It gets higher with many parameters, large weight values and few training samples. Remedies: a smaller model, more training data (also by augmentation), and regularisation such as L2, L1, dropout and early stopping.'],
    ['Write down the update rule with L2 regularisation and explain the name weight decay.', String.raw`$w \leftarrow \left(1-\frac{\alpha\lambda}{m}\right)w - \frac{\alpha}{m}\sum_i\nabla L^{(i)}$. In every step the weight is first multiplied by a factor a little smaller than 1, so it "decays". Then comes the normal gradient step.`],
    ['Compare L1 and L2 regularisation.', 'L1 (Lasso) adds the sum of the absolute values. It pushes with constant strength, so many weights become exactly 0: sparse model, feature selection, more robust against outliers. L2 (Ridge) adds the sum of the squares. The push gets weaker near 0, so weights become small but not 0, and all features contribute in a balanced way.'],
    ['Why does L2 regularisation make a network with tanh simpler?', 'Large λ gives small weights, so z is small. Near 0, tanh is almost a straight line. The layers then behave almost linearly, so the whole network becomes less complex and overfits less.'],
    ['How does dropout work in training and in testing? What is inverted dropout?', String.raw`Training: every neuron of the layer is set to 0 with probability $p$, new in every step. Testing: no dropout, the full network is used. Because more neurons are active in the test, the size must be corrected. Inverted dropout does this already in training: the remaining outputs are multiplied by $\frac{1}{1-p}$. Then nothing must be changed in the test.`],
    ['Why does dropout reduce overfitting?', String.raw`Neurons cannot rely on single other neurons (no co-adaptation), so each one must learn useful features. It works like an ensemble of up to $2^n$ smaller networks with shared weights. The weights are distributed more evenly and stay smaller.`],
    ['Give practical rules for dropout.', 'No dropout at the output layer, none or only a little at the input. More dropout in large layers. Never in evaluation. You may need more neurons (factor 1/(1−p)) and a larger learning rate. Too much dropout leads to underfitting.'],
    ['What is early stopping? Name one advantage and one disadvantage.', 'Training stops when the error on the validation data starts to rise, and the best weights are used. Advantage: no extra regularisation parameter. Disadvantage: it breaks the principle of orthogonalisation, because one control changes two things: how well we minimise the training loss and how much we overfit.'],
    ['What is data augmentation? Give examples for images, sound and text.', 'New training samples are created automatically by changing existing ones, while the label stays correct. Images: shift, rotate, mirror, brightness, noise. Sound: pitch, speed, noise. Text: synonyms, deleting or swapping words, translating back and forth.'],
    [String.raw`What does regularisation have to do with constrained optimisation? Write down the Lagrange function.`, String.raw`We look for the smallest loss, but only with weights inside a budget: $\min_\theta L(\theta)$ with the condition $\|\theta\|_2 \le c$. The Lagrange function puts both into one formula: $\mathcal L(\theta,\lambda) = L(\theta)+\lambda(\|\theta\|_2^2-c^2)$. At the solution, the derivatives for $\theta$ and for $\lambda$ are 0. For a fixed $\lambda$, the part $-\lambda c^2$ is a constant, so we minimise the loss plus an L2 penalty. A smaller budget $c$ belongs to a larger $\lambda$.`],
    [String.raw`Write down the loss of a network with L2 regularisation. What does the extra term do when we minimise the loss?`, String.raw`$L_{new} = \frac1m\sum_iL(\hat y^{(i)},y^{(i)})+\frac{\lambda}{2m}\sum_l\|W^{(l)}\|_F^2$. Large weights now cost something. The training must find a balance: fit the data, but keep the weights small. The hyperparameter $\lambda\ge0$ sets the balance. $\lambda = 0$ means no regularisation, and a very large $\lambda$ leads to underfitting. The biases are normally not in the penalty.`],
    [String.raw`How can you reduce the complexity of an MLP?`, String.raw`Make the network smaller: fewer hidden layers or fewer neurons in each layer, so there are fewer parameters. Or keep its size and limit it: L2 keeps the weights small, L1 sets some of them to 0, dropout trains only a part of the neurons in each step, and early stopping ends the training before the weights fit the noise.`],
  ],
  quiz: [
    { q: 'What does L2 regularisation add to the loss?', o: ['The sum of the squared weights, times a factor', 'The number of neurons', 'The sum of the absolute activations', 'Random noise'], why: 'It punishes large weights.' },
    { q: 'When is dropout active?', o: ['Only during training', 'Only during testing', 'Always', 'Only in the first epoch'], why: 'At test time we want the full network and a stable answer.' },
    { q: 'λ is extremely large. What happens?', o: ['The model underfits, because the weights go to almost 0', 'The model overfits', 'Nothing', 'The training data grows'], why: 'The penalty becomes more important than the data.' },
    { q: 'Dropout with p = 0.75. By which factor are the remaining values scaled?', o: ['4', '0.75', '1.33', '0.25'], why: '1/(1 − 0.75) = 4.' },
    { q: 'What is a disadvantage of early stopping?', o: ['It mixes fitting the data and preventing overfitting in one control', 'It needs a parameter λ', 'It makes training longer', 'It works only for images'], why: 'This is the orthogonalisation argument from the lecture.' },
    { q: 'Why is L2 also called weight decay?', o: ['Each update first multiplies the weight by a factor slightly below 1', 'Weights are deleted at random', 'The learning rate gets smaller', 'The number of weights is reduced'], why: String.raw`The factor is $1-\frac{\alpha\lambda}{m}$.` },
    { q: 'Which method is NOT a remedy for overfitting?', o: ['Adding more hidden layers', 'More training data', 'Dropout', 'Data augmentation'], why: 'More layers mean more parameters, which usually makes overfitting stronger.' },
    { q: 'Which regularisation makes many weights exactly 0?', o: ['L1', 'L2', 'Early stopping', 'Batch normalisation'], why: 'The push of L1 is equally strong for small weights, so they reach 0. L2 only makes them small.' },
    { q: 'What do you have to do at test time if you trained with inverted dropout?', o: ['Nothing, use the full network', String.raw`Multiply all outputs by $\frac{1}{1-p}$`, 'Switch off the same neurons', 'Train one more epoch'], why: 'The size was already corrected in training. This is why it is called "inverted".' },
    { q: 'A weight budget t gets smaller. Which λ does this correspond to?', o: ['A larger λ', 'A smaller λ', 'λ = 0', 'λ does not matter'], why: 'A small budget and a large penalty both mean strong regularisation.' },
    { q: 'Training accuracy 62%, validation accuracy 61%. The task is easy for humans. What do you try first?', o: ['A bigger model or longer training', 'More dropout', 'A larger λ', 'Early stopping'], why: 'Both results are bad and the gap is small: high bias, underfitting. More regularisation would make it worse.' },
    { q: String.raw`What is the Frobenius norm of $\begin{pmatrix}2&0\\1&-2\end{pmatrix}$?`, o: ['3', '9', '1', '5'], why: 'Square all entries, add them (4 + 0 + 1 + 4 = 9) and take the root.' },
  ],
});
