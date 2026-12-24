DL.lesson({
  id: '05', part: 'Training a model', title: 'Multi-layer perceptron and backpropagation', what: 'Hidden layers, activation functions, how networks learn', mins: 90,
  slides: 'DEL-05-Multi-Layer-Perceptron, pages 3–29; exercises DEL-05 Parts 1–4',
  body: String.raw`
<p>This is the most important lecture of the course. If you understand this page, the rest becomes much easier.</p>
<h2>Why do we need hidden layers?</h2>
<p>Softmax regression can only draw straight borders. But many problems are not straight, for example a ring of points around a group in the middle. The idea: put more layers between input and output. They are called <b>hidden layers</b>. A network with more than one hidden layer is called <b>deep</b>.</p>
<p>In a <b>multi-layer perceptron (MLP)</b>, every neuron is connected with all neurons of the layer before (<b>fully connected</b>). The input must be a flat list of numbers. An image of $28\times28$ pixels is first <b>flattened</b> into $784$ numbers, row after row.</p>
<h3>But more layers alone do not help!</h3>
<p>Two linear layers, one after the other, without anything in between:</p>
$$\hat y = W_2^T(W_1^Tx) = \underbrace{(W_2^TW_1^T)}_{\text{one new matrix}}x$$
<p>Two matrices multiplied are just one matrix. So 100 linear layers are as strong as one. With biases it is the same:</p>
$$W_2^T(W_1^Tx + b_1) + b_2 = \underbrace{(W_2^TW_1^T)}_{\text{new matrix}}x + \underbrace{(W_2^Tb_1 + b_2)}_{\text{new bias}}$$
<div class="box keep"><b>Remember</b><p>We need a <b>non-linear activation function</b> after each hidden layer. Without it, a deep network is only a complicated way to write a linear model.</p></div>
<p>Prove it yourself. Train with "tanh", then switch the activation to "None (linear)" and train again.</p>
<figure class="widget" data-widget="playground"></figure>

<h2>Activation functions</h2>
<figure class="widget" data-widget="activations"></figure>
<div class="table"><table>
<tr><th>Function</th><th>Formula</th><th>Output</th><th>Slope</th></tr>
<tr><td>Sigmoid</td><td>$\frac{1}{1+e^{-z}}$</td><td>0 to 1</td><td>$\sigma(1-\sigma)$, at most 0.25</td></tr>
<tr><td>tanh</td><td>$\frac{e^z-e^{-z}}{e^z+e^{-z}}$</td><td>−1 to 1</td><td>$1-\tanh^2$, at most 1</td></tr>
<tr><td>ReLU</td><td>$\max(0,z)$</td><td>0 to ∞</td><td>1 if $z>0$, 0 if $z<0$</td></tr>
<tr><td>Leaky ReLU, PReLU</td><td>$z$ if $z\ge0$, else $\alpha z$</td><td>−∞ to ∞</td><td>1 or $\alpha$</td></tr>
<tr><td>ELU</td><td>$z$ if $z\ge0$, else $\alpha(e^z-1)$</td><td>$-\alpha$ to ∞</td><td>1 or $f(z)+\alpha$</td></tr>
<tr><td>Swish</td><td>$\frac{z}{1+e^{-\beta z}}$</td><td>a little below 0 to ∞</td><td>$\beta f(z) + \sigma(\beta z)(1-\beta f(z))$</td></tr>
<tr><td>Softplus</td><td>$\ln(1+e^z)$</td><td>0 to ∞</td><td>$\sigma(z)$</td></tr>
<tr><td>Softsign</td><td>$\frac{z}{1+|z|}$</td><td>−1 to 1</td><td>$\frac{1}{(1+|z|)^2}$</td></tr>
<tr><td>Step</td><td>0 if $z<0$, else 1</td><td>0 or 1</td><td>0 (not defined at 0)</td></tr>
<tr><td>Signum</td><td>−1, 0 or 1: the sign of $z$</td><td>−1, 0, 1</td><td>0 (not defined at 0)</td></tr>
</table></div>
<p>Leaky ReLU uses a fixed small $\alpha$, for example 0.01. In <b>PReLU</b> (parametric ReLU) the network <b>learns</b> $\alpha$. You do not need every formula by heart, but you should know sigmoid, tanh and ReLU with their slopes.</p>
<h3>What makes a good activation function?</h3>
<ul>
<li><b>Non-linear:</b> otherwise many layers are only one layer.</li>
<li><b>Differentiable</b> (almost everywhere): backpropagation needs a slope. Step and signum have slope 0, so nothing can be learned.</li>
<li><b>Does not become flat too early:</b> sigmoid and tanh are flat for large $|z|$. We say they <b>saturate</b>, and the gradient vanishes.</li>
<li><b>Cheap to calculate:</b> ReLU is only one comparison.</li>
<li><b>Centred on 0</b> is nice: tanh gives positive and negative values, sigmoid only positive ones. So tanh usually works better than sigmoid in hidden layers.</li>
</ul>
<h3>What goes at the output?</h3>
<div class="table"><table>
<tr><th>Task</th><th>Output neurons</th><th>Activation</th><th>Loss</th></tr>
<tr><td>Regression</td><td>1</td><td>none (identity)</td><td>mean squared error</td></tr>
<tr><td>Yes/no</td><td>1</td><td>sigmoid</td><td>binary cross-entropy</td></tr>
<tr><td>One of $n$ classes</td><td>$n$</td><td>softmax</td><td>cross-entropy</td></tr>
<tr><td>Several labels at once</td><td>one for each label</td><td>sigmoid each</td><td>binary cross-entropy for each label</td></tr>
</table></div>
<h3>Which loss function?</h3>
<div class="table"><table>
<tr><th>Loss</th><th>Formula for one sample</th><th>Use</th></tr>
<tr><td>Squared error (MSE)</td><td>$(\hat y-y)^2$</td><td>Regression. Large errors cost very much</td></tr>
<tr><td>Absolute error (MAE)</td><td>$|\hat y-y|$</td><td>Regression with outliers. Has a corner at 0</td></tr>
<tr><td>Huber</td><td>$\frac12e^2$ if $|e|\le\delta$, else $\delta(|e|-\frac12\delta)$</td><td>Regression. Smooth near 0, calm for outliers</td></tr>
<tr><td>Binary cross-entropy</td><td>$-y\log\hat y-(1-y)\log(1-\hat y)$</td><td>Yes/no</td></tr>
<tr><td>Cross-entropy</td><td>$-\sum_jy_j\log\hat y_j$</td><td>One of many classes</td></tr>
<tr><td>Hinge</td><td>$\max(0,\,1-y\cdot z)$ with $y=\pm1$</td><td>Yes/no with a margin, as in the SVM</td></tr>
<tr><td>KL divergence</td><td>$\sum_jp_j\log\frac{p_j}{q_j}$</td><td>Compare two distributions (<a href="#/l/08-2">VAE</a>)</td></tr>
</table></div>
<p>In the Huber row, $e = \hat y-y$ is the error.</p>
<figure class="widget" data-widget="losses" data-start="reg"></figure>

<h2>Forward propagation: from input to answer</h2>
<p>Go through the network from left to right. In every layer $l$ do two things: a weighted sum, then the activation.</p>
$$z^{(l)} = W^{(l)T}h^{(l-1)} + b^{(l)}, \qquad h^{(l)} = f(z^{(l)}), \qquad h^{(0)} = x$$
<h3>Count the parameters</h3>
<p>A layer with $n_{in}$ inputs and $n_{out}$ neurons has $n_{in}\cdot n_{out}$ weights and $n_{out}$ biases.</p>
<div class="box"><b>Worked example</b><p>5 inputs, 6 hidden neurons, 3 outputs.</p><p>$W^{(1)}$ is $5\times6$, $b^{(1)}$ has 6 values: $30 + 6 = 36$.<br>$W^{(2)}$ is $6\times3$, $b^{(2)}$ has 3 values: $18 + 3 = 21$.<br>Total: <b>57 parameters</b>.</p></div>

<h2>Backpropagation: from error to better weights</h2>
<p>After the forward pass we know the loss. Now we ask for every weight: "If I change you a little, how does the loss change?" That is the partial derivative $\frac{\partial L}{\partial w}$.</p>
<div class="box easy"><b>In plain words</b><p>A football team loses. The coach goes backwards: the striker missed because the pass was bad, the pass was bad because the defender was slow. Everyone gets a part of the responsibility and improves a little. Backpropagation does this with the chain rule.</p></div>
<p>The key is the <b>error signal</b> $\delta^{(l)} = \frac{\partial L}{\partial z^{(l)}}$ of each layer. We calculate it from right to left:</p>
<ol>
<li><b>Output layer:</b> $\delta^{(L)} = \nabla_{\hat y}L \odot f'(z^{(L)})$. This works for identity and sigmoid. For <b>softmax with cross-entropy</b> use the short result from <a href="#/l/04-2">lecture 04-2</a>: $\delta^{(L)} = \hat y - y$.</li>
<li><b>Hidden layers:</b> $\delta^{(l)} = W^{(l+1)}\delta^{(l+1)} \odot f'(z^{(l)})$</li>
<li><b>Gradients:</b> $\frac{\partial L}{\partial W^{(l)}} = h^{(l-1)}\,\delta^{(l)T}$ and $\frac{\partial L}{\partial b^{(l)}} = \delta^{(l)}$</li>
</ol>
<p>The sign $\odot$ means: multiply number by number. In words, step 3 says: <b>gradient of a weight = value that came in × error that came back</b>.</p>
<figure class="widget" data-widget="backprop"></figure>
<div class="box"><b>The same example on paper</b>
<p>$x = \begin{pmatrix}1\\2\end{pmatrix}$, $W^{(1)} = \begin{pmatrix}0.5&-0.2\\0.25&0.4\end{pmatrix}$, $b^{(1)} = \begin{pmatrix}0\\0.1\end{pmatrix}$, $W^{(2)} = \begin{pmatrix}0.6\\0.5\end{pmatrix}$, $b^{(2)} = 0.2$, $y=2$. ReLU in the hidden layer, identity at the output, $L = \frac12(\hat y-y)^2$.</p>
<p><b>Forward:</b> $z^{(1)} = \begin{pmatrix}1.0\\0.7\end{pmatrix}$, $h = \begin{pmatrix}1.0\\0.7\end{pmatrix}$, $\hat y = 0.6 + 0.35 + 0.2 = 1.15$, $L = 0.361$</p>
<p><b>Backward:</b> $\delta^{(2)} = 1.15-2 = -0.85$</p>
$$\frac{\partial L}{\partial W^{(2)}} = h\,\delta^{(2)} = \begin{pmatrix}-0.85\\-0.595\end{pmatrix} \qquad \delta^{(1)} = \begin{pmatrix}0.6\\0.5\end{pmatrix}(-0.85)\odot\begin{pmatrix}1\\1\end{pmatrix} = \begin{pmatrix}-0.51\\-0.425\end{pmatrix}$$
$$\frac{\partial L}{\partial W^{(1)}} = x\,\delta^{(1)T} = \begin{pmatrix}1\\2\end{pmatrix}\begin{pmatrix}-0.51&-0.425\end{pmatrix} = \begin{pmatrix}-0.51&-0.425\\-1.02&-0.85\end{pmatrix}$$
<p><b>Update</b> with $\alpha = 0.1$: for example $w^{(2)}_{11} = 0.6 - 0.1\cdot(-0.85) = 0.685$. The biases change too. Their gradient is just $\delta$, so $b^{(1)} = \begin{pmatrix}0.051\\0.1425\end{pmatrix}$ and $b^{(2)} = 0.285$. With all new weights and biases, $\hat y = 1.714$ and the loss is 0.041.</p></div>
<h3>A second example: sigmoid everywhere</h3>
<p>Now the slopes $f'(z)$ are not simply 1. For the sigmoid use $f'(z) = h(1-h)$: you already have $h$ from the forward pass.</p>
<div class="box"><b>Worked example</b>
<p>$x = \begin{pmatrix}1\\0.5\end{pmatrix}$, $W^{(1)} = \begin{pmatrix}0.4&-0.6\\0.8&0.2\end{pmatrix}$, $b^{(1)} = \begin{pmatrix}0\\0.1\end{pmatrix}$, $W^{(2)} = \begin{pmatrix}1\\-1\end{pmatrix}$, $b^{(2)} = 0$, $y = 1$, $L = \frac12(\hat y-y)^2$.</p>
<p><b>Forward:</b> $z^{(1)} = \begin{pmatrix}0.4+0.4\\-0.6+0.1+0.1\end{pmatrix} = \begin{pmatrix}0.8\\-0.4\end{pmatrix}$, $\;h = \begin{pmatrix}0.690\\0.401\end{pmatrix}$</p>
<p>$z^{(2)} = 0.690-0.401 = 0.289$, $\;\hat y = \sigma(0.289) = 0.572$, $\;L = 0.092$</p>
<p><b>Backward, output:</b> $\delta^{(2)} = (\hat y-y)\cdot\hat y(1-\hat y) = -0.428\cdot0.245 = -0.105$</p>
$$\frac{\partial L}{\partial W^{(2)}} = h\,\delta^{(2)} = \begin{pmatrix}-0.072\\-0.042\end{pmatrix},\qquad \frac{\partial L}{\partial b^{(2)}} = -0.105$$
<p><b>Backward, hidden layer:</b> the slopes are $0.690\cdot0.310 = 0.214$ and $0.401\cdot0.599 = 0.240$.</p>
$$\delta^{(1)} = \begin{pmatrix}1\\-1\end{pmatrix}(-0.105)\odot\begin{pmatrix}0.214\\0.240\end{pmatrix} = \begin{pmatrix}-0.022\\0.025\end{pmatrix}$$
$$\frac{\partial L}{\partial W^{(1)}} = x\,\delta^{(1)T} = \begin{pmatrix}-0.022&0.025\\-0.011&0.013\end{pmatrix},\qquad \frac{\partial L}{\partial b^{(1)}} = \begin{pmatrix}-0.022\\0.025\end{pmatrix}$$
<p>Look at the sizes: the gradients of the first layer are much smaller than those of the second one. That is the beginning of the vanishing gradient problem (<a href="#/l/07-1">lecture 07-1</a>).</p></div>
<h3>Many samples at once</h3>
<p>With one sample in each row, everything becomes a matrix. The forward pass is $Z^{(l)} = H^{(l-1)}W^{(l)} + b^{(l)}$. Collect the errors of all $m$ samples as the rows of a matrix $\Delta^{(l)}$. Then:</p>
$$\Delta^{(l)} = \big(\Delta^{(l+1)}W^{(l+1)T}\big)\odot f'(Z^{(l)})$$
$$\frac{\partial L}{\partial W^{(l)}} = \frac1mH^{(l-1)T}\Delta^{(l)}, \qquad \frac{\partial L}{\partial b^{(l)}} = \frac1m\sum_{i=1}^m\Delta_i^{(l)}$$
<p>The matrix product adds the gradients of all samples by itself. We divide by $m$ because the loss is an average. (If the loss is a sum, leave out $\frac1m$.)</p>
<div class="box"><b>Worked example</b><p>Two samples: $H = \begin{pmatrix}1&2\\3&0\end{pmatrix}$, errors $\Delta = \begin{pmatrix}0.5\\-1\end{pmatrix}$.</p>$$\frac12H^T\Delta = \frac12\begin{pmatrix}1&3\\2&0\end{pmatrix}\begin{pmatrix}0.5\\-1\end{pmatrix} = \frac12\begin{pmatrix}-2.5\\1\end{pmatrix} = \begin{pmatrix}-1.25\\0.5\end{pmatrix}$$<p>The same result by hand: $\frac12\big[0.5\cdot(1,2) + (-1)\cdot(3,0)\big] = \frac12(-2.5,\,1)$ ✓</p></div>
<div class="box trap"><b>Common mistakes in the exam</b><ul><li>Using the <b>new</b> weights to send the error back. Always finish all gradients with the old weights, then update everything.</li><li>Forgetting $f'(z)$. If ReLU had a negative $z$, its slope is 0 and the error stops there.</li><li>Wrong shape. A gradient always has the same shape as its weight matrix. Use this as a check.</li></ul></div>
<h3>One training step has five parts</h3>
<ol><li>Forward pass: calculate $\hat y$.</li><li>Calculate the loss.</li><li>Backward pass: calculate all gradients.</li><li>Update: $W \leftarrow W - \alpha\frac{\partial L}{\partial W}$.</li><li>Repeat with the next data.</li></ol>
<p>In PyTorch this is:</p>
<pre><code>import torch
from torch import nn

model = nn.Sequential(nn.Linear(5, 6), nn.ReLU(), nn.Linear(6, 3))
loss_fn = nn.CrossEntropyLoss()        # contains softmax, so no softmax in the model
opt = torch.optim.SGD(model.parameters(), lr=0.1)

X, y = torch.randn(8, 5), torch.randint(0, 3, (8,))
for step in range(100):
    loss = loss_fn(model(X), y)        # 1 + 2: forward and loss
    opt.zero_grad()                    # delete old gradients
    loss.backward()                    # 3: backpropagation
    opt.step()                         # 4: update</code></pre>

<h2>How big should the network be?</h2>
<p><b>Universal approximation theorem:</b> one hidden layer with enough neurons can approximate every continuous function (on a bounded region) as closely as you want.</p>
<div class="box trap"><b>What the theorem does not say</b><p>It does not say <b>how many</b> neurons you need, and it does not say that training will <b>find</b> the right weights. In practice, deeper networks work better than one extremely wide layer.</p></div>
<p>The number of layers and neurons are <b>hyperparameters</b>: you choose them, the network does not learn them. Too few leads to underfitting, too many can lead to overfitting. Usually you try some values and compare them on the validation set.</p>`,
  practice: [
    { q: String.raw`<p>A network has 4 inputs, two hidden layers with 8 and 5 neurons, and 3 outputs. Give the shape of every weight matrix and the total number of parameters.</p>`, hints: [String.raw`Shape of $W^{(l)}$: inputs × neurons of that layer.`, 'Do not forget the biases.'], a: String.raw`<p>$W^{(1)}: 4\times8$, $W^{(2)}: 8\times5$, $W^{(3)}: 5\times3$. Parameters: $(32+8) + (40+5) + (15+3) = 40+45+18 = 103$.</p>` },
    { q: String.raw`<p><b>Exam style.</b> $x = (2,1)^T$, $W^{(1)} = \begin{pmatrix}0.3&-0.4\\0.2&0.5\end{pmatrix}$, $b^{(1)} = (0.1, 0.2)^T$, $W^{(2)} = (0.5,0.7)^T$, $b^{(2)} = 0.1$, $y = 1$. ReLU hidden layer, identity output, $L=\frac12(\hat y-y)^2$. Calculate the forward pass, the loss, and all gradients.</p>`, hints: [String.raw`$z^{(1)}_1 = 0.3\cdot2+0.2\cdot1+0.1$ and $z^{(1)}_2 = -0.4\cdot2+0.5\cdot1+0.2$.`, 'One hidden neuron has a negative z. What does ReLU do, and what is its slope?'], a: String.raw`<p>$z^{(1)} = (0.9, -0.1)^T$, $h = (0.9, 0)^T$, $\hat y = 0.45+0+0.1 = 0.55$, $L = 0.101$.</p><p>$\delta^{(2)} = -0.45$, $\frac{\partial L}{\partial W^{(2)}} = (-0.405, 0)^T$, $\frac{\partial L}{\partial b^{(2)}} = -0.45$.</p><p>$\delta^{(1)} = (0.5,0.7)^T\cdot(-0.45)\odot(1,0)^T = (-0.225, 0)^T$, $\frac{\partial L}{\partial W^{(1)}} = \begin{pmatrix}-0.45&0\\-0.225&0\end{pmatrix}$, $\frac{\partial L}{\partial b^{(1)}} = (-0.225, 0)^T$.</p><p>The second neuron was off, so all its weights get gradient 0 and do not change.</p>` },
    { q: '<p>Explain in two sentences why a network with 10 layers and no activation functions is not better than a network with one layer.</p>', hints: ['What is the product of matrices?'], a: '<p>Every layer is then an affine-linear map, and combining affine-linear maps gives again an affine-linear map. So the 10 layers can be replaced by one layer with the same result, and the border stays straight.</p>' },
    { q: String.raw`<p>Write a NumPy function <code>forward(X, W1, b1, W2, b2)</code> for a batch <code>X</code> (one sample per row), with ReLU and a softmax output.</p>`, hints: ['With samples in rows, a layer is X @ W + b.'], a: String.raw`<pre><code>def forward(X, W1, b1, W2, b2):
    H = np.maximum(0, X @ W1 + b1)
    Z = H @ W2 + b2
    E = np.exp(Z - Z.max(axis=1, keepdims=True))
    return E / E.sum(axis=1, keepdims=True)</code></pre>` },
    { q: String.raw`<p><b>Exam style, sigmoid and softmax.</b> The hidden layer gives $h = (0.5, 0.8)^T$ (sigmoid). The output layer has $W^{(2)} = \begin{pmatrix}1&0\\0&1\end{pmatrix}$, no bias, softmax with 2 classes and cross-entropy. The true class is class 1. Calculate $\hat y$, the loss, $\delta^{(2)}$, $\frac{\partial L}{\partial W^{(2)}}$ and $\delta^{(1)}$.</p>`, hints: [String.raw`The scores are $z^{(2)} = (0.5, 0.8)^T$. Use $\hat y_1 = \sigma(z_1-z_2)$ or softmax.`, String.raw`For softmax with cross-entropy, $\delta^{(2)} = \hat y-y$.`, String.raw`Sigmoid slope: $h(1-h)$.`], a: String.raw`<p>$\hat y = (0.426, 0.574)^T$, $L = -\ln0.426 = 0.854$, $\delta^{(2)} = (-0.574, 0.574)^T$.</p>$$\frac{\partial L}{\partial W^{(2)}} = \begin{pmatrix}0.5\\0.8\end{pmatrix}\begin{pmatrix}-0.574&0.574\end{pmatrix} = \begin{pmatrix}-0.287&0.287\\-0.460&0.460\end{pmatrix}$$<p>Slopes $(0.25, 0.16)$, so $\delta^{(1)} = (-0.574, 0.574)^T\odot(0.25, 0.16)^T = (-0.144, 0.092)^T$.</p>` },
    { q: '<p>A network for 28×28 images has one hidden layer with 128 neurons and 10 output classes. How many parameters does it have? Is it "deep"?</p>', hints: ['Flatten the image first.'], a: '<p>784·128 + 128 = 100,480 and 128·10 + 10 = 1,290. Together 101,770. It has only one hidden layer, so by our definition it is not deep.</p>' },
  ],
  quiz: [
    { q: 'Why do hidden layers need a non-linear activation?', o: ['Without it, many layers are only as strong as one linear layer', 'Because it makes training random', 'To make the outputs add up to 1', 'To reduce the number of weights'], why: 'The product of matrices is again one matrix.' },
    { q: 'In which direction does backpropagation work?', o: ['From the output layer to the input layer', 'From the input layer to the output layer', 'From the largest to the smallest layer', 'All layers at the same time'], why: 'The error is known at the output, and the chain rule carries it back.' },
    { q: String.raw`What is $\delta^{(l)}$?`, o: [String.raw`$\partial L/\partial z^{(l)}$, the error signal of layer $l$`, 'The learning rate of layer l', 'The output of layer l', 'The number of neurons in layer l'], why: 'With δ you directly get the gradients of the weights and biases of this layer.' },
    { q: 'A layer has 10 inputs and 4 neurons. How many parameters?', o: ['44', '40', '14', '50'], why: '10·4 weights + 4 biases = 44.' },
    { q: 'Which output fits a regression task?', o: ['One neuron without activation (identity)', 'Softmax', 'One neuron with ReLU, always', 'As many neurons as samples'], why: 'The answer can be any number, so the output must not be squeezed.' },
    { q: String.raw`A ReLU neuron has $z = -2$. What gradient flows back through it?`, o: ['0', '1', '−2', '0.25'], why: 'The slope of ReLU is 0 for negative z. The error stops there.' },
    { q: 'What does the universal approximation theorem NOT tell us?', o: ['How many hidden neurons are needed', 'That continuous functions can be approximated', 'That one hidden layer can be enough', 'That the activation must be non-linear (for example sigmoid)'], why: 'It says that a solution exists. It does not give the size or a way to find it.' },
    { q: 'What is the largest slope of the sigmoid function?', o: ['0.25', '1', '0.5', 'It has no limit'], why: String.raw`At $z=0$: $\sigma(1-\sigma) = 0.5\cdot0.5 = 0.25$. This becomes a problem in lecture 07-1.` },
    { q: 'What is the difference between Leaky ReLU and PReLU?', o: ['In PReLU, the slope for negative z is learned', 'PReLU has no negative side', 'Leaky ReLU is linear', 'PReLU is only for the output layer'], why: 'Leaky ReLU uses a fixed small number, such as 0.01.' },
    { q: 'Your regression data has a few extreme outliers. Which loss is calmer than MSE?', o: ['Huber or MAE', 'Cross-entropy', 'Hinge', 'Softmax'], why: 'They grow only in a straight line for large errors, so single outliers do not dominate.' },
    { q: 'With one sample per row, what is the gradient of W for a batch (average loss)?', o: [String.raw`$\frac1mH^T\Delta$`, String.raw`$\frac1m\Delta H$`, String.raw`$H\Delta^T$`, String.raw`$\Delta\odot H$`], why: String.raw`Shapes: $(n_{in}\times m)(m\times n_{out}) = n_{in}\times n_{out}$, the shape of $W$.` },
  ],
});
