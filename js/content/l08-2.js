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
<div class="table"><table>
<tr><th></th><th>Feature selection</th><th>Feature extraction (engineering)</th></tr>
<tr><td>Result</td><td>$n$ of the $m$ original features ($n \lt m$)</td><td>$n$ new features, calculated from the $m$ old ones (usually $n\ll m$)</td></tr>
<tr><td>Original features</td><td>stay as they are, easy to interpret</td><td>are transformed, often harder to interpret</td></tr>
</table></div>
<p>Why fewer features? Less calculation, less overfitting, better training, and no curse of dimensionality. And remember <b>"garbage in, garbage out"</b>: with bad features even a good model gives bad results.</p>

<h2>Autoencoder: copy through a small door</h2>
<p>An autoencoder tries to output its own input. That sounds useless, but there is a trick: in the middle is a very small layer, the <b>bottleneck</b>.</p>
<ol>
<li>The <b>encoder</b> presses the input $x$ into a short code: $z = e_\phi(x)$.</li>
<li>The <b>decoder</b> rebuilds the input from the code: $x' = d_\theta(z)$.</li>
<li>The loss is the difference: $L(x,x') = \|x - x'\|^2 = \|x - d_\theta(e_\phi(x))\|^2$ (<b>reconstruction loss</b>).</li>
</ol>
<p>$\phi$ and $\theta$ are the weights of the encoder and of the decoder. The code $z$ has many names: <b>latent code</b>, hidden representation, embedding. An autoencoder is <b>deterministic</b>: the same $x$ always gives the same $z$.</p>
<p>For images, encoder and decoder are usually CNNs. In the lecture you see labels such as <code>64@128x64</code>. They mean: 64 feature maps, each $128\times64$. In the encoder the maps get smaller and their number grows. In the decoder it is the other way round.</p>
<div class="box"><b>Worked example</b><p>$x = (1, 0, 2)$, output $x' = (0.8, 0.1, 1.5)$. Loss: $0.2^2 + (-0.1)^2 + 0.5^2 = 0.04+0.01+0.25 = 0.30$.</p><p>A $64\times64$ grey image has 4096 numbers. With a code of 32 numbers it is compressed by the factor $4096/32 = 128$.</p></div>
<pre><code>from torch import nn

encoder = nn.Sequential(nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 16))    # z has 16 numbers
decoder = nn.Sequential(nn.Linear(16, 128), nn.ReLU(), nn.Linear(128, 784))
x_new = decoder(encoder(x))
loss = nn.functional.mse_loss(x_new, x)      # the target is the input itself</code></pre>
<div class="box easy"><b>In plain words</b><p>You must describe a photo to a friend in only 10 words, and your friend draws it. To succeed, you must choose the 10 most important facts. The code $z$ is those 10 words.</p></div>
<p>No labels are needed: the input is its own target. So this is <b>unsupervised</b> learning. Uses: compression, removing noise, finding unusual data, and pretraining an encoder for a later classifier.</p>
<div class="box trap"><b>Why a normal autoencoder is bad at creating new data</b><p>It gives each image one fixed point $z$. Between those points there are gaps that the decoder never learned. A random $z$ often gives nonsense.</p></div>

<h2>Variational autoencoder (VAE)</h2>
<p>A VAE does not give a point. The encoder gives a <b>small cloud</b> for each input: a mean $\mu$ and a standard deviation $\sigma$. (The lecture calls the $\sigma$ vector "variance". In $z = \mu+\sigma\odot\varepsilon$ it is used as the standard deviation.) Then we take a random $z$ from this cloud. Clouds overlap, so the space has no gaps.</p>
<figure class="widget" data-widget="latent"></figure>
<h3>The loss has two parts</h3>
$$L = \underbrace{\|x-x'\|^2}_{\text{reconstruction}} + \underbrace{KL\big(N(\mu,\sigma^2)\,\|\,N(0,1)\big)}_{\text{regularisation}}$$
<ul>
<li><b>Reconstruction:</b> the output should look like the input. (The lecture writes $\|x-x'\|_2$ in the VAE loss and the squared norm for the autoencoder. The idea is the same. If a task gives a formula, use that one.)</li>
<li><b>KL divergence:</b> all clouds should stay close to the standard normal distribution $N(0,1)$. KL measures how different two distributions are. It is 0 if they are equal.</li>
</ul>
<div class="table"><table>
<tr><th>Only reconstruction loss</th><th>Only KL term</th><th>Both together</th></tr>
<tr><td>The clouds move far apart and gaps appear. Classes are separated, but you cannot create new data</td><td>All clouds are equal. $z$ says nothing about the image</td><td>Similar images are close together, and there are no gaps</td></tr>
</table></div>
<p>Often the KL term gets a weight, to choose how important it is.</p>
<div class="box"><b>Worked example</b><p>For one dimension: $KL = -\frac12(1 + \ln\sigma^2 - \mu^2 - \sigma^2)$. If $z$ has several numbers, add the KL of all of them.</p><p>$\mu = 0, \sigma = 1$: $-\frac12(1+0-0-1) = 0$. Perfect.</p><p>$\mu = 1, \sigma = 0.5$: $-\frac12(1 - 1.386 - 1 - 0.25) = 0.82$. A penalty.</p><p>Both together, $\mu = (0,1)$ and $\sigma = (1, 0.5)$: $0 + 0.82 = 0.82$.</p></div>
<h3>The reparametrisation trick</h3>
<p><b>Problem:</b> "take a random number" has no derivative, so backpropagation stops at $z$.</p>
<p><b>Solution:</b> move the randomness outside:</p>
$$z = \mu + \sigma\odot\varepsilon, \qquad \varepsilon\sim N(0,1)$$
<p>Now $z$ is a normal calculation with $\mu$ and $\sigma$: $\frac{\partial z}{\partial\mu} = 1$ and $\frac{\partial z}{\partial\sigma} = \varepsilon$. The random $\varepsilon$ is just an extra input. In the words of the lecture: the <b>random node</b> $z$ becomes a <b>deterministic node</b>, and the random part is moved outside.</p>
<figure class="widget" data-widget="reparam"></figure>
<pre><code>mu, log_var = encoder(x)                      # the network gives ln(sigma^2)
sigma = torch.exp(0.5 * log_var)              # always positive
z = mu + sigma * torch.randn_like(sigma)      # reparametrisation trick
kl = -0.5 * (1 + log_var - mu**2 - log_var.exp()).sum()</code></pre>
<h3>After training</h3>
<ul><li><b>Create new data:</b> take $z$ from $N(0,1)$ and use only the <b>decoder</b>. No encoder is needed.</li><li><b>Get features:</b> use only the <b>encoder</b>, for example for clustering or classification. No decoder is needed.</li></ul>
<div class="table"><table>
<tr><th></th><th>Autoencoder</th><th>VAE</th></tr>
<tr><td>Code</td><td>a fixed point</td><td>a distribution ($\mu,\sigma$)</td></tr>
<tr><td>Same input twice</td><td>same code</td><td>slightly different code</td></tr>
<tr><td>Loss</td><td>reconstruction</td><td>reconstruction + KL</td></tr>
<tr><td>Create new data?</td><td>badly</td><td>yes</td></tr>
</table></div>
<details><summary>The theory behind it: ELBO, step by step</summary>
<p>We want the encoder $e_\phi(z|x)$ to be close to the true posterior $p(z|x)$. So we want a small KL divergence between them:</p>
$$KL\big(e_\phi(z|x)\,\|\,p(z|x)\big) = \mathbb E_z\big[\log e_\phi(z|x)\big] - \mathbb E_z\big[\log p(x,z)\big] + \log p(x)$$
<p>Here $\mathbb E_z$ is the average over codes $z$ that come from the encoder $e_\phi(z|x)$. <b>Where does the formula come from?</b> The definition is $KL = \mathbb E_z\big[\log e_\phi(z|x)-\log p(z|x)\big]$. Bayes gives $p(z|x) = \frac{p(x,z)}{p(x)}$, so $\log p(z|x) = \log p(x,z)-\log p(x)$. Put this in. $\log p(x)$ does not depend on $z$, so the average does not change it.</p>
<p><b>Problem:</b> the left side and $\log p(x)$ are <b>intractable</b> (they cannot be calculated, because $p(x) = \int p(x|z)p(z)\,dz$ is an integral over all possible $z$). The two terms in the middle are <b>tractable</b>.</p>
<p><b>Idea:</b> bring the tractable terms to one side:</p>
$$\log p(x) - \underbrace{KL\big(e_\phi(z|x)\,\|\,p(z|x)\big)}_{\ge0} = \underbrace{\mathbb E_z\big[\log p(x,z)\big]-\mathbb E_z\big[\log e_\phi(z|x)\big]}_{\text{ELBO}}$$
<p>A KL divergence is never negative. So the right side is never larger than $\log p(x)$: it is a lower limit, the <b>evidence lower bound (ELBO)</b>. With $p(x,z) = p(x|z)p(z)$ and the decoder $d_\theta(x|z)$ for $p(x|z)$:</p>
$$\text{ELBO} = \mathbb E_{z}\big[\log d_\theta(x|z)\big] - KL\big(e_\phi(z|x)\,\|\,p(z)\big)$$
<p>For this last step, use $\log p(x,z) = \log p(x|z)+\log p(z)$. The first part gives $\mathbb E_z[\log d_\theta(x|z)]$. The rest is $\mathbb E_z[\log p(z)-\log e_\phi(z|x)]$, and this is exactly $-KL\big(e_\phi(z|x)\,\|\,p(z)\big)$.</p>
<p>We make the ELBO as <b>large</b> as possible. This is the same as making the VAE loss as <b>small</b> as possible: the first part becomes the reconstruction loss, the second part is the KL term.</p></details>

<h2>Generative or discriminative?</h2>
<ul>
<li>A <b>discriminative</b> model learns the border between classes: $p(\text{class}\,|\,x)$. It can say "this is a cat".</li>
<li>A <b>generative</b> model learns how the data itself looks: $p(x, z) = p(x|z)\,p(z)$. It can classify <b>and</b> create a new cat.</li>
</ul>
<div class="table"><table>
<tr><th></th><th>Discriminative</th><th>Generative</th></tr>
<tr><td>Learns</td><td>the decision border</td><td>how the data is distributed</td></tr>
<tr><td>Maximises</td><td>conditional probability $p(z|x)$</td><td>joint probability $p(x,z) = p(x|z)\,p(z)$</td></tr>
<tr><td>Behaviour</td><td>deterministic</td><td>probabilistic</td></tr>
<tr><td>Can do</td><td>only classify</td><td>classify and create new data</td></tr>
<tr><td>Examples</td><td>logistic regression, SVM, CNN classifier</td><td>VAE, GAN, diffusion models</td></tr>
</table></div>
<p>(Here $z$ stands for the class or the hidden code that belongs to $x$.)</p>
<p>With one feature, the picture is simple. The discriminative model looks for the border with the <b>fewest wrong answers</b>. The generative model draws one bell curve for each class, and the best border is where the two curves <b>cross</b> (if both classes are equally common).</p>
<h3>What does a generative model learn?</h3>
<p>Imagine that all real cat photos come from an unknown distribution $p_d$ ($d$ for data). We only see examples from it. The model has its own distribution $p_\theta$, and training changes the weights $\theta$ until $p_\theta \approx p_d$. Then a random sample from $p_\theta$ looks like a real cat photo.</p>
<p><b>How does it create a sample?</b> It starts with something simple: a random vector $z$ from a known distribution $p(z)$, for example $N(0,1)$, with only $m$ numbers. The generator network $g_\theta$ turns it into a full image with $n$ numbers, where $n$ is much larger than $m$.</p>
<p><b>How is it trained?</b> We want a small distance between the two distributions, measured with the KL divergence. That is the same as <b>maximum likelihood</b>: make the real examples as likely as possible.</p>
$$\min_\theta KL(p_d\,\|\,p_\theta)\quad\Longleftrightarrow\quad\max_\theta\sum_{x}\log p_\theta(x)$$
<div class="table"><table>
<tr><th>Use</th><th>Example</th></tr>
<tr><td>Density estimation, outliers</td><td>A machine sound with a very low $p_\theta(x)$ is unusual: perhaps the machine is broken</td></tr>
<tr><td>Create data</td><td>new images, voices, music</td></tr>
<tr><td>Balance the data</td><td>create more examples of a rare class</td></tr>
<tr><td>Learn representations</td><td>use the code $z$ as features for another task, for example to group similar animal sounds (clustering)</td></tr>
</table></div>
<p><b>Why are generative models so powerful?</b> They need no labels (unsupervised). They find the important hidden features by themselves. They can repair unbalanced datasets. By creating examples they show us what a network has really learned. And they reduce the size of the data.</p>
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
<p>A normal <b>feedforward</b> network has no memory: each input is new. But in language, weather or stock prices the <b>order</b> matters. "Dog bites man" is not "man bites dog".</p>
<p>An RNN reads one element after another and keeps a <b>hidden state</b> $h_t$, its memory. The simple version from the lecture is called the <b>Elman cell</b> (1990). It has three lines:</p>
$$h_t = \tanh(W_{hh}h_{t-1} + W_{xh}x_t + b_h)$$
$$o_t = W_{hy}h_t + b_y, \qquad y_t = \sigma(o_t)$$
<div class="table"><table>
<tr><th>Symbol</th><th>Meaning</th></tr>
<tr><td>$x_t$</td><td>input at time $t$, for example one letter or one word</td></tr>
<tr><td>$h_{t-1},\ h_t$</td><td>old memory, new memory. At the start usually $h_0 = 0$</td></tr>
<tr><td>$W_{xh}$</td><td>weights from the input to the memory</td></tr>
<tr><td>$W_{hh}$</td><td>weights from the old memory to the new memory</td></tr>
<tr><td>$W_{hy}$</td><td>weights from the memory to the output</td></tr>
<tr><td>$o_t,\ y_t$</td><td>score and output. For several classes use softmax instead of $\sigma$</td></tr>
</table></div>
<p>The index of a weight says "from → to". Careful: here the matrices are written <b>without</b> transpose, so $W_{xh}$ has one row for each hidden neuron and one column for each input.</p>
<div class="box keep"><b>Remember</b><p>The <b>same weights</b> are used at every time step. So the RNN can read sequences of any length.</p></div>
<div class="box"><b>Worked example</b><p>$W_{hh} = 0.8$, $W_{xh} = 0.5$, no bias, $h_0 = 0$, inputs $1, 0, 0$.</p><p>$h_1 = \tanh(0.5\cdot1) = 0.462$<br>$h_2 = \tanh(0.8\cdot0.462) = 0.354$<br>$h_3 = \tanh(0.8\cdot0.354) = 0.276$</p><p>The memory of the first input is still there, but it gets weaker.</p></div>
<div class="table"><table>
<tr><th>Type</th><th>Input → output</th><th>Example</th></tr>
<tr><td>One-to-many</td><td>one → sequence</td><td>image → sentence that describes it</td></tr>
<tr><td>Many-to-one</td><td>sequence → one</td><td>review → good or bad</td></tr>
<tr><td>Many-to-many</td><td>sequence → sequence</td><td>translation, speech recognition</td></tr>
<tr><td>Stacked</td><td>several RNN layers on top of each other</td><td>the $h_t$ of one layer are the inputs of the next</td></tr>
<tr><td>Bidirectional</td><td>one RNN reads forward, one backward</td><td>fill a gap in a sentence: the words after the gap help too</td></tr>
</table></div>
<pre><code>def rnn(xs, Wxh, Whh, Why, bh, by):
    h = np.zeros(len(bh))
    ys = []
    for x in xs:                                  # one step for each element
        h = np.tanh(Whh @ h + Wxh @ x + bh)       # the same weights every time
        ys.append(sigmoid(Why @ h + by))
    return ys, h</code></pre>
<h3>An RNN that writes letters</h3>
<p>Task: read one letter and predict the next one. We want the network to learn "banana". The <b>vocabulary</b> has only three letters: b, a, n. The network needs numbers, so every letter becomes a <b>one-hot</b> vector:</p>
$$\text{b} = \begin{pmatrix}1\\0\\0\end{pmatrix}\quad\text{a} = \begin{pmatrix}0\\1\\0\end{pmatrix}\quad\text{n} = \begin{pmatrix}0\\0\\1\end{pmatrix}$$
<div class="table"><table><tr><th>Time $t$</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr><tr><th>Input</th><td>b</td><td>a</td><td>n</td><td>a</td><td>n</td></tr><tr><th>Correct next letter</th><td>a</td><td>n</td><td>a</td><td>n</td><td>a</td></tr></table></div>
<div class="box"><b>Worked example: the first step</b>
<p>Two hidden neurons, $h_0 = 0$, no biases, softmax at the output (there are several classes). The lecture writes $y_t = \sigma(o_t)$ here too. If a task gives $\sigma$, use $\sigma$.</p>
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
<li>Update the shared weights once: $\theta \leftarrow \theta - \eta\nabla\theta$ with $\nabla\theta = [\nabla W_{xh}, \nabla W_{hh}, \nabla W_{hy}, \nabla b_h, \nabla b_y]$. ($\eta$ is the learning rate.)</li>
</ol>
<h3>The easy weight: $W_{hy}$</h3>
<p>The output weights touch only the output of their own time step. There is no way through time, so the gradient is a simple sum:</p>
$$\frac{\partial L}{\partial W_{hy}} = \sum_{t=1}^T\frac{\partial L_t}{\partial y_t}\frac{\partial y_t}{\partial o_t}\frac{\partial o_t}{\partial W_{hy}} = \sum_t\delta_t\,h_t^T, \qquad \delta_t = \frac{\partial L_t}{\partial o_t}$$
<p>The bias $b_y$ works in the same way: $\frac{\partial L}{\partial b_y} = \sum_t\delta_t$.</p>
<h3>The difficult weight: $W_{hh}$</h3>
<p>$h_t$ depends on $W_{hh}$ directly, but also through $h_{t-1}$, $h_{t-2}$ and so on. We must follow <b>all</b> of these ways back. For the loss at time 3 there are three ways:</p>
$$\frac{\partial L_3}{\partial W_{hh}} = \frac{\partial L_3}{\partial h_3}\Big(\underbrace{\frac{\partial h_3}{\partial W_{hh}}}_{\text{direct}} + \underbrace{\frac{\partial h_3}{\partial h_2}\frac{\partial h_2}{\partial W_{hh}}}_{\text{one step back}} + \underbrace{\frac{\partial h_3}{\partial h_2}\frac{\partial h_2}{\partial h_1}\frac{\partial h_1}{\partial W_{hh}}}_{\text{two steps back}}\Big)$$
<p>Here $\frac{\partial h_k}{\partial W_{hh}}$ means only the <b>direct</b> effect at step $k$. Written for all time steps:</p>
$$\frac{\partial L}{\partial W_{hh}} = \sum_{t=1}^T\sum_{k=1}^{t}\frac{\partial L_t}{\partial y_t}\frac{\partial y_t}{\partial o_t}\frac{\partial o_t}{\partial h_t}\Big(\prod_{j=k}^{t-1}\frac{\partial h_{j+1}}{\partial h_j}\Big)\frac{\partial h_k}{\partial W_{hh}}$$
<p>For $W_{xh}$ and $b_h$ it is the same formula. Only the last factor changes.</p>
<div class="box"><b>Worked example with single numbers</b>
<p>$w_{hh} = 0.5$, $w_{xh} = 1$, no biases, $h_0 = 0$, $x = (1, 1)$. The loss is only at the end: $L = \frac12(h_2-0.5)^2$.</p>
<p><b>Forward:</b> $h_1 = \tanh(1) = 0.762$, $\;h_2 = \tanh(0.5\cdot0.762+1) = 0.881$.</p>
<p><b>Slopes of tanh:</b> $1-h_1^2 = 0.420$, $\;1-h_2^2 = 0.224$. Error at the end: $h_2-0.5 = 0.381$.</p>
<p><b>Gradient of $w_{xh}$</b>, two ways:</p>
<ul><li>direct, through $x_2$: $0.381\cdot0.224\cdot1 = 0.085$</li><li>one step back, through $h_1$: $0.381\cdot0.224\cdot0.5\cdot0.420\cdot1 = 0.018$</li></ul>
<p>Sum: $\frac{\partial L}{\partial w_{xh}} = 0.103$. The earlier way counts less: that is where the vanishing gradient begins.</p>
<p><b>Gradient of $w_{hh}$:</b> $0.381\cdot0.224\cdot0.762 = 0.065$. The second way is 0, because $h_0 = 0$.</p></div>
<figure class="widget" data-widget="bptt"></figure>
<h3>Why the memory fades</h3>
<p>The important part is the product $\prod$. Each factor $\frac{\partial h_{j+1}}{\partial h_j}$ contains the slope of tanh times $W_{hh}$. It is a long chain of multiplications, and it causes the same problem as in lecture 07-1:</p>
<ul><li>factors below 1: $0.9^{50} = 0.005$, the gradient <b>vanishes</b></li><li>factors above 1: $1.1^{50} = 117$, the gradient <b>explodes</b></li></ul>
<figure class="widget" data-widget="rnn"></figure>
<p>So a simple RNN has only a short memory. This is the <b>long-term dependency problem</b>.</p>
<div class="table"><table>
<tr><th>Problem</th><th>Solution</th></tr>
<tr><td>Exploding gradient</td><td>Gradient clipping: if the gradient is longer than a limit, make it shorter. The direction stays the same. Example: gradient $(6,8)$ has length 10. With the limit 5 it becomes $(3,4)$</td></tr>
<tr><td>Vanishing gradient</td><td>LSTM, GRU, ReLU, or transformers (<a href="#/l/08-3">next lecture</a>)</td></tr>
<tr><td>Very long sequences are slow</td><td>Truncated BPTT: go back only a fixed number of steps</td></tr>
</table></div>`,
  practice: [
    { q: String.raw`<p>A VAE gives $\mu = (0.5, -1)$ and $\sigma = (0.2, 1)$. The random numbers are $\varepsilon = (1, 0.5)$. Calculate $z$. Why do we not sample $z$ directly?</p>`, hints: ['Multiply σ and ε number by number.'], a: String.raw`<p>$z = (0.5+0.2,\; -1+0.5) = (0.7, -0.5)$. Direct sampling has no derivative, so no gradient could reach $\mu$ and $\sigma$. With the trick, the randomness is only in ε.</p>` },
    { q: String.raw`<p>RNN with $W_{hh} = 0.5$, $W_{xh} = 1$, no bias, $h_0 = 0$, inputs $x = (1, 1)$. Calculate $h_1$ and $h_2$. ($\tanh(1) = 0.762$, $\tanh(1.381) = 0.881$)</p>`, hints: ['The second step uses the result of the first step.'], a: String.raw`<p>$h_1 = \tanh(1) = 0.762$. $h_2 = \tanh(0.5\cdot0.762 + 1) = \tanh(1.381) = 0.881$.</p>` },
    { q: '<p>An RNN has inputs of size 10, a hidden state of size 20 and 5 outputs. How many parameters does it have? What changes if the sequence is twice as long?</p>', hints: [String.raw`Count $W_{xh}$, $W_{hh}$, $b_h$, $W_{hy}$, $b_y$.`], a: String.raw`<p>$10\cdot20 + 20\cdot20 + 20 + 20\cdot5 + 5 = 200+400+20+100+5 = 725$. For a longer sequence nothing changes, because the weights are shared over time.</p>` },
    { q: String.raw`<p>1% of all parts from a machine are broken. A camera reports 95% of the broken parts, but also 5% of the good ones. It reports a part. How likely is it that the part is really broken?</p>`, hints: ['Prior: 0.01 broken, 0.99 good.', 'Evidence = reported and broken + reported and good.'], a: String.raw`<p>$\frac{0.95\cdot0.01}{0.95\cdot0.01+0.05\cdot0.99} = \frac{0.0095}{0.059} = 0.16$. Only 16%, because broken parts are so rare.</p>` },
    { q: String.raw`<p>Use the letter RNN from above with $h_0 = 0$ and the input "n". Calculate $h_1$ and the scores. Which letter does the network predict? ($\tanh(1) = 0.762$)</p>`, hints: [String.raw`"n" picks the third column of $W_{xh}$.`], a: String.raw`<p>$h_1 = \tanh(-1, 1)^T = (-0.762, 0.762)^T$. Scores: $(0.762,\; -1.523,\; 0.762)^T$. "b" and "n" are equally likely, and "a" is the least likely. In "banana", "a" follows "n", so this is wrong: the network still needs training.</p>` },
    { q: String.raw`<p>Gradient clipping with the limit 2. The gradient is $g = (3, -4)$. What is the clipped gradient? What happens with $g = (1, 1)$?</p>`, hints: [String.raw`$\|g\| = \sqrt{9+16} = 5$. Multiply by limit / length.`], a: String.raw`<p>$g\cdot\frac25 = (1.2, -1.6)$. The length is now 2, the direction is the same. $(1,1)$ has the length 1.41, which is below 2, so it does not change.</p>` },
    { q: String.raw`<p>An RNN (single numbers, tanh) reads three inputs. There is a loss at <b>every</b> time step: $L = L_1+L_2+L_3$.</p><p>a) Write $\frac{\partial L}{\partial w_{hh}}$ as a sum of all ways back. How many terms are there for $T = 3$, and how many for $T = 5$?</p><p>b) Calculate it for $w_{hh} = 0.5$, $h_0 = 0$, $h_1 = 0.4$, $h_2 = 0.5$, $h_3 = 0.6$. The errors at the three outputs are already known: $\frac{\partial L_1}{\partial h_1} = 0.1$, $\frac{\partial L_2}{\partial h_2} = -0.2$, $\frac{\partial L_3}{\partial h_3} = 0.5$.</p><p>c) Which part of the calculation shows the vanishing gradient?</p>`, hints: [String.raw`The error $\frac{\partial L_t}{\partial h_t}$ is short for $\frac{\partial L_t}{\partial y_t}\frac{\partial y_t}{\partial o_t}\frac{\partial o_t}{\partial h_t}$.`, String.raw`Slope of tanh at step $t$: $1-h_t^2$. Direct effect: $\frac{\partial h_t}{\partial w_{hh}} = (1-h_t^2)\,h_{t-1}$. One step back: $\frac{\partial h_t}{\partial h_{t-1}} = (1-h_t^2)\,w_{hh}$.`], a: String.raw`<p><b>a)</b> $L_1$ has one way, $L_2$ has two, $L_3$ has three:</p>$$\begin{aligned}\frac{\partial L}{\partial w_{hh}} &= \frac{\partial L_1}{\partial h_1}\frac{\partial h_1}{\partial w_{hh}}\\ &+ \frac{\partial L_2}{\partial h_2}\Big(\frac{\partial h_2}{\partial w_{hh}}+\frac{\partial h_2}{\partial h_1}\frac{\partial h_1}{\partial w_{hh}}\Big)\\ &+ \frac{\partial L_3}{\partial h_3}\Big(\frac{\partial h_3}{\partial w_{hh}}+\frac{\partial h_3}{\partial h_2}\frac{\partial h_2}{\partial w_{hh}}+\frac{\partial h_3}{\partial h_2}\frac{\partial h_2}{\partial h_1}\frac{\partial h_1}{\partial w_{hh}}\Big)\end{aligned}$$<p>$T = 3$: $1+2+3 = 6$ terms. $T = 5$: $1+2+3+4+5 = 15$ terms.</p><p><b>b)</b> Slopes: $1-0.4^2 = 0.84$, $\;1-0.5^2 = 0.75$, $\;1-0.6^2 = 0.64$.</p><p>Direct effects: $0.84\cdot0 = 0$, $\;0.75\cdot0.4 = 0.30$, $\;0.64\cdot0.5 = 0.32$. One step back: $\frac{\partial h_3}{\partial h_2} = 0.64\cdot0.5 = 0.32$.</p><ul><li>$L_1$: $0.1\cdot0 = 0$</li><li>$L_2$: $-0.2\cdot0.30 = -0.06$ (the way to step 1 is 0, because $h_0 = 0$)</li><li>$L_3$: $0.5\cdot0.32+0.5\cdot0.32\cdot0.30 = 0.160+0.048 = 0.208$ (the way to step 1 is 0 again)</li></ul><p>Sum: $\frac{\partial L}{\partial w_{hh}} = 0-0.06+0.208 = 0.148$.</p><p><b>c)</b> Every step back multiplies by $\frac{\partial h_t}{\partial h_{t-1}}$, here $0.32$. After many steps almost nothing is left.</p>` },
  ],
  ask: [
    ['What is the difference between feature selection, feature extraction and feature learning?', 'Selection: choose a part of the original features, they stay unchanged. Extraction (engineering): calculate new features from the old ones, usually fewer. Feature learning: a network finds good features automatically from the data.'],
    ['Explain the structure and the training of an autoencoder.', String.raw`An encoder maps the input to a small latent code, $z = e_\phi(x)$. A decoder rebuilds the input, $x' = d_\theta(z)$. Training minimises the reconstruction loss, for example $\|x-x'\|^2$. No labels are needed because the input is the target. The bottleneck forces the network to keep only the most important features.`],
    ['Why is a normal autoencoder not good for creating new data?', 'It maps every input to one fixed point. We do not know the distribution of the codes, and there are gaps between them. For a random code from a gap the decoder was never trained, so the output has no meaning.'],
    ['What is different in a VAE compared with an autoencoder?', 'The encoder gives a distribution (mean μ and σ) instead of a point, and z is sampled from it. The loss has an additional KL term that keeps the distributions close to N(0, 1). So the latent space has no gaps, and we can create new data by decoding a random z.'],
    ['Explain the two parts of the VAE loss. What happens if one is missing?', 'Reconstruction loss: output and input should be similar. KL term (regularisation): the distribution of the codes should be close to N(0, 1). Only reconstruction: the codes spread with gaps, as in a normal autoencoder. Only KL: all inputs get the same distribution, so z has no information.'],
    ['What is the reparametrisation trick and why do we need it?', String.raw`Sampling $z$ from $N(\mu,\sigma^2)$ is a random operation without a derivative, so no gradient reaches the encoder. We write $z = \mu+\sigma\odot\varepsilon$ with $\varepsilon\sim N(0,1)$. The randomness is now in an extra input, and $z$ can be differentiated with respect to $\mu$ and $\sigma$.`],
    ['Compare generative and discriminative models.', 'Discriminative models learn the border between classes, p(z|x), and can only classify. Generative models learn the distribution of the data, p(x, z) = p(x|z) p(z). They can classify and also create new data.'],
    ['Name the terms prior, likelihood, posterior and evidence, and connect them with the VAE.', 'Prior p(z): distribution of the codes before we see data, N(0, 1). Likelihood p(x|z): the decoder (generative network). Posterior p(z|x): approximated by the encoder (inference network). Evidence p(x): total probability of the data, it cannot be calculated directly. So we maximise a lower bound, the ELBO.'],
    ['Why do we need RNNs? Write down the equations of the Elman cell.', String.raw`Feedforward networks have no memory, but in sequences the order matters. The Elman cell passes on a hidden state: $h_t = \tanh(W_{hh}h_{t-1}+W_{xh}x_t+b_h)$, $\;o_t = W_{hy}h_t+b_y$, $\;y_t = \sigma(o_t)$. The weights are shared over all time steps.`],
    ['Explain backpropagation through time.', 'The RNN is unrolled over the time steps, like a deep network with shared weights. Forward pass over the whole sequence, sum of the losses, then backward from the last to the first step. The gradients of all time steps are added, and the shared weights are updated.'],
    ['What is the long-term dependency problem, and what helps?', 'The gradient contains a product of many derivatives of hidden states. For long sequences it goes to 0 or explodes, so early inputs have no influence and the RNN has only a short memory. Helps: gradient clipping (exploding), LSTM, GRU, ReLU or Transformers (vanishing), truncated BPTT (long calculation time).'],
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
    { q: 'What does ELBO mean?', o: ['A lower limit of log p(x) that we can calculate and make large', 'The largest eigenvalue of a matrix', 'The error of the encoder only', 'A kind of recurrent cell'], why: 'Evidence lower bound. Maximising it is the same as minimising the VAE loss.' },
    { q: 'A sentence goes into an RNN, and at the end it answers "positive" or "negative". Which type is it?', o: ['Many-to-one', 'One-to-many', 'Many-to-many', 'One-to-one'], why: 'Many inputs (words), one output at the end.' },
  ],
});
