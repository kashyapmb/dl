/* In every quiz question the FIRST option is the correct one. The page shuffles them. */
DL.lesson({
  id: '01', part: 'Foundations', title: 'What is deep learning?', what: 'AI, machine learning, history, the artificial neuron, logic gates and XOR', mins: 40,
  slides: 'DEL-01-Intro, pages 36–80, and the lecture notes (logic gates)',
  body: String.raw`
<h2>AI, machine learning, deep learning</h2>
<p>These three words are like boxes inside each other.</p>
<ul>
<li><b>Artificial intelligence (AI)</b> is the biggest box. It means any method that makes a machine act in a smart, human-like way.</li>
<li><b>Machine learning (ML)</b> is inside AI. The machine learns from data. Nobody writes the exact rules.</li>
<li><b>Deep learning (DL)</b> is inside ML. It uses neural networks with many layers and many parameters.</li>
</ul>
<div class="box"><b>Example: finding spam emails</b>
<p><b>AI without learning:</b> you write a rule, such as "if the email contains the word <i>lottery</i>, it is spam".</p>
<p><b>Machine learning:</b> you count useful things yourself (links, capital letters, certain words). The model learns how important each one is.</p>
<p><b>Deep learning:</b> you give the raw text to a neural network. It finds the useful things by itself.</p></div>

<h2>What can deep learning do?</h2>
<div class="table"><table>
<tr><th>Data</th><th>Example tasks</th></tr>
<tr><td>Images and video</td><td>Name the object, find where it is, mark its pixels, create new images</td></tr>
<tr><td>Image to image</td><td>Turn a day photo into a night photo, or a simple sketch into a street scene</td></tr>
<tr><td>Image to text</td><td>Write a sentence that describes a photo (image captioning)</td></tr>
<tr><td>Sound</td><td>Speech to text, recognise a speaker, remove noise, find where a sound comes from</td></tr>
<tr><td>Text</td><td>Translate, sort documents, chat</td></tr>
<tr><td>Games</td><td>Play Go or computer games (AlphaGo)</td></tr>
<tr><td>Machine sensors</td><td>Predict that a machine will break soon (predictive maintenance)</td></tr>
</table></div>
<p>Two task types come back in every lecture:</p>
<ul><li><b>Classification:</b> the answer is a category. "Is this a cat or a dog?"</li><li><b>Regression:</b> the answer is a number. "What is the rent of this flat?"</li></ul>
<p>A regression can also give <b>several numbers</b> at once. Example: a network hears a sound and answers with a vector of angles and a distance, so you know where the sound comes from. Predicting the temperature and the speed of a machine is also regression. Recognising a speaker, a writer or a type of document is classification.</p>
<div class="box trap"><b>There is also a risk</b><p>The same technology can create <b>deep fakes</b>: false images, videos or voices that look real. One defence is a hidden <b>watermark</b> inside generated content, so that it can be recognised later. Example for speech: an autoencoder rebuilds the recording, and a secret signal is added in its hidden layer. A detector can then separate recordings with and without the secret.</p></div>

<h2>Why did deep learning become so strong?</h2>
<p>Many of the ideas are old. Three things came together only after about 2009:</p>
<ol>
<li><b>Data:</b> the internet gives us millions of images and texts (big data). Big labelled collections such as ImageNet and competitions (for example on Kaggle) made it possible to compare methods.</li>
<li><b>Hardware:</b> graphics cards (GPUs) do thousands of small multiplications at the same time. That is exactly what a network needs. Today people use clusters of hundreds of GPUs, or special chips that are built only for this job (ASICs, such as Google's TPU). Memory also became much bigger.</li>
<li><b>Algorithms:</b> ReLU, better starting weights, regularisation, batch normalisation and better optimisers made deep networks trainable. Free software such as PyTorch made them easy to use for everybody.</li>
</ol>
<div class="table"><table>
<tr><th></th><th>Classic machine learning</th><th>Deep learning</th></tr>
<tr><td>Little data</td><td>often better</td><td>overfits easily</td></tr>
<tr><td>Very much data</td><td>improves slowly, then stops improving</td><td>keeps getting better</td></tr>
<tr><td>Features</td><td>made by experts</td><td>learned from the data</td></tr>
<tr><td>Hardware</td><td>a normal computer is enough</td><td>usually needs GPUs</td></tr>
<tr><td>Can you explain the answer?</td><td>often yes</td><td>difficult</td></tr>
</table></div>
<p><b>Draw it for the exam:</b> x-axis "amount of data", y-axis "performance". Both curves start low. With little data, the curve of classic machine learning is a little higher. Then the two curves cross. The classic curve becomes flat, but the deep learning curve keeps rising.</p>
<h3>Good properties of deep learning</h3>
<ul>
<li><b>Simplicity:</b> less work to prepare the data, and no hand-made features (no "feature engineering").</li>
<li><b>Scalability:</b> the calculations can run in parallel on many GPU or CPU cores, and many samples are processed together as one <b>batch</b>. So you can handle very much data.</li>
<li><b>Flexibility, diversity and reusability:</b> you can extend a network with new layers, and continue training a finished model with new data. With <b>transfer learning</b> you take a model that was trained on a big task and adapt it to your small task.</li>
</ul>
<div class="box"><b>Example: transfer learning</b><p>A network already learned edges, shapes and textures from a million photos. You have only 500 photos of leaves. You keep the early layers, replace the last layer, and train only a little. It is like learning Spanish when you already speak Italian.</p></div>

<h2>A short history</h2>
<div class="table"><table>
<tr><th>Year</th><th>What happened</th><th>Who</th></tr>
<tr><td>1943</td><td>First model of an artificial neuron</td><td>McCulloch, Pitts</td></tr>
<tr><td>1958</td><td>Perceptron: weights can be learned (some timelines say 1957)</td><td>Rosenblatt</td></tr>
<tr><td>1960</td><td>ADALINE: another early neuron with learnable weights</td><td>Widrow, Hoff</td></tr>
<tr><td>1969</td><td>The XOR problem: one perceptron cannot solve it. The AI winter begins</td><td>Minsky, Papert</td></tr>
<tr><td>1986</td><td>Backpropagation becomes famous</td><td>Rumelhart, Hinton, Williams</td></tr>
<tr><td>1989</td><td>CNN reads handwritten numbers (later called LeNet)</td><td>LeCun</td></tr>
<tr><td>1989</td><td>Universal approximation theorem</td><td>Cybenko</td></tr>
<tr><td>1991</td><td>Vanishing gradient problem described</td><td>Hochreiter</td></tr>
<tr><td>1995</td><td>Support vector machine: for some years stronger than neural networks</td><td>Vapnik, Cortes</td></tr>
<tr><td>1997</td><td>LSTM: a network with a long memory</td><td>Hochreiter, Schmidhuber</td></tr>
<tr><td>2006</td><td>Deep belief networks: deep networks can be trained</td><td>Hinton</td></tr>
<tr><td>2009</td><td>GPUs for deep learning; ImageNet dataset</td><td>Ng; Li</td></tr>
<tr><td>2011</td><td>ReLU helps to train deep networks</td><td>Bengio and others</td></tr>
<tr><td>2012</td><td>AlexNet wins the ImageNet competition clearly: the start of the boom</td><td>Krizhevsky, Sutskever, Hinton</td></tr>
<tr><td>2014</td><td>GANs create realistic images</td><td>Goodfellow</td></tr>
<tr><td>2016</td><td>AlphaGo, trained with reinforcement learning, beats the Go champion Lee Sedol</td><td>DeepMind</td></tr>
<tr><td>2017</td><td>Transformer: "Attention Is All You Need"</td><td>Vaswani and others</td></tr>
<tr><td>2020–2023</td><td>GPT-3 (2020), ChatGPT (2022), GPT-4 (2023)</td><td>OpenAI</td></tr>
</table></div>
<p>You can remember the history as <b>three waves</b>:</p>
<ol>
<li><b>1940–1970, "cybernetics":</b> single neurons. The first artificial neuron, then the perceptron. It ended when Minsky and Papert showed that one perceptron cannot solve XOR.</li>
<li><b>1980–1995, "connectionism":</b> many neurons in layers, trained with backpropagation. Such a network is called multi-layer perceptron (MLP) or deep feedforward neural network (DFNN). The first CNNs and recurrent networks.</li>
<li><b>2006–today, "deep learning":</b> many layers, much data, GPUs.</li>
</ol>
<p>The time between the first and the second wave (about 1969 to 1986) is called the <b>AI winter</b>: people had expected too much, the results were disappointing, and money for research disappeared.</p>
<p><b>Why did the second wave end?</b> Networks with hidden layers could now solve problems such as XOR. But the training needed much computing power, it could stop in a local minimum, and the networks overfitted. In deep networks the gradients also vanished. The SVM (1995) often gave better results with less work. Its weak point: a person must choose the kernel. In 2006, deep belief networks showed that <b>pretraining</b> helps deep networks. The field also got a new name: "deep learning".</p>
<h3>Who is who?</h3>
<div class="table"><table>
<tr><th>Person</th><th>Famous for</th></tr>
<tr><td>Geoffrey Hinton</td><td>Backpropagation (1986), deep belief networks (2006), AlexNet team</td></tr>
<tr><td>Yann LeCun</td><td>CNNs, LeNet for handwritten numbers</td></tr>
<tr><td>Yoshua Bengio</td><td>ReLU networks, language models, co-author of the book "Deep Learning"</td></tr>
<tr><td>Sepp Hochreiter</td><td>Vanishing gradient problem (1991), LSTM (1997, with Schmidhuber)</td></tr>
<tr><td>Ian Goodfellow</td><td>GANs (2014), first author of the book "Deep Learning"</td></tr>
<tr><td>Alex Krizhevsky</td><td>AlexNet, winner of ImageNet 2012</td></tr>
<tr><td>Fei-Fei Li</td><td>The ImageNet dataset (2009)</td></tr>
<tr><td>Andrew Ng</td><td>GPUs for deep learning (2009), popular online courses</td></tr>
</table></div>

<h2>From brain cell to artificial neuron</h2>
<p>A <b>biological neuron</b> has four parts that you should know:</p>
<ul>
<li><b>Dendrites:</b> many short branches. They <i>receive</i> electrical signals from other neurons.</li>
<li><b>Cell body</b> with the nucleus: it <i>collects</i> the signals.</li>
<li><b>Axon:</b> one long branch. If enough signals arrive in a short time, the neuron "fires" and <i>sends</i> its own signal along the axon.</li>
<li><b>Synapses</b> (synaptic terminals): the axon splits into many tiny branches (telodendria). At their ends are the synapses. A synapse is the contact point between two neurons: here the electrical signal of one neuron is <i>received</i> by the next one.</li>
</ul>
<p>One neuron can do very little. The power of the brain comes from billions of neurons that are connected.</p>
<p>The <b>artificial neuron</b> copies this idea with simple maths. Many of them connected together are called an <b>artificial neural network (ANN)</b>:</p>
<div class="table"><table>
<tr><th>Brain</th><th>Artificial neuron</th></tr>
<tr><td>Signals arriving at the dendrites</td><td>Inputs $x_1, x_2, \dots$</td></tr>
<tr><td>Strength of a connection</td><td>Weight $w$</td></tr>
<tr><td>Cell collects the signals</td><td>Weighted sum plus bias: $z = w_1x_1 + w_2x_2 + b$</td></tr>
<tr><td>Cell fires or stays quiet</td><td>Activation function $f(z)$</td></tr>
</table></div>
<div class="box easy"><b>In plain words</b><p>A neuron asks: "How much of each input do I have, and how important is each one?" It adds everything up and then decides how strongly to answer.</p></div>
<figure class="widget" data-widget="neuron"></figure>
<div class="box"><b>Worked example: should I go outside?</b>
<p>$x_1 = 1$ (the sun is shining), $x_2 = 1$ (I have homework). Weights: $w_1 = 2$ (I love sun), $w_2 = -1$ (homework holds me back). Bias $b = -0.5$ (I am a bit lazy).</p>
$$z = 2\cdot 1 + (-1)\cdot 1 - 0.5 = 0.5$$
<p>A step activation gives 1 because $z \ge 0$: go outside. If the sun is not shining ($x_1 = 0$), then $z = -1.5$ and the answer is 0: stay in.</p></div>
<div class="box keep"><b>Remember</b><p>Weights say how important an input is. The bias moves the point where the neuron starts to react. The activation function gives the final output.</p></div>

<h2>The first neuron: McCulloch and Pitts (1943)</h2>
<p>The oldest model is even simpler. All inputs and the output are only 0 or 1, and there are no weights to learn. There are two kinds of inputs:</p>
<ul>
<li><b>Excitatory</b> inputs (they push the neuron): they are added.</li>
<li><b>Inhibitory</b> inputs (they block the neuron): if at least one of them is 1, the output is 0, no matter what the others say.</li>
</ul>
<p>If nothing blocks the neuron, it compares the sum with a <b>threshold</b> $\Theta$ (the Greek letter theta):</p>
$$y = \begin{cases}1 & \text{if } x_1 + x_2 + \dots + x_n \ge \Theta \text{ and no inhibitory input is } 1\\0 & \text{otherwise}\end{cases}$$
<p>The lecture writes this in two steps: first add up, then decide.</p>
$$g(x) = \sum_{i=1}^n x_i, \qquad y = f(g(x)) = \begin{cases}1 & \text{if } g(x) \ge \Theta\\0 & \text{if } g(x) < \Theta\end{cases}$$
<p>Inhibitory inputs get a wave: $\tilde x_1, \dots, \tilde x_m$. Check them first. If at least one of them is 1, then $y = 0$. In a drawing, the neuron is a circle with a line down the middle. Write $\Theta$ into the left half.</p>
<div class="table"><table>
<tr><th>Gate</th><th>Inputs</th><th>Threshold</th><th>Why it works</th></tr>
<tr><td>AND</td><td>$x_1, x_2$ excitatory</td><td>$\Theta = 2$</td><td>only 1 + 1 reaches 2</td></tr>
<tr><td>OR</td><td>$x_1, x_2$ excitatory</td><td>$\Theta = 1$</td><td>one input is enough</td></tr>
<tr><td>NOT</td><td>$x_1$ inhibitory</td><td>$\Theta = 0$</td><td>$x_1 = 0$: the sum 0 reaches 0, output 1. $x_1 = 1$: blocked, output 0</td></tr>
</table></div>
<div class="box"><b>Worked example: an alarm</b><p>Three sensors watch a house. The alarm should ring if at least two of them react: $\Theta = 2$. The owner has a key switch. It is an inhibitory input.</p><p>Sensors $(1,1,0)$, key 0: sum $2 \ge 2$, so the alarm rings (1).<br>Sensors $(1,1,1)$, key 1: the sum is 3, but the key blocks. Output 0.</p></div>
<h3>The perceptron: from the threshold to the bias</h3>
<p>Rosenblatt's <b>perceptron</b> (1958) is the next step. It is also called <b>threshold logic unit (TLU)</b> or <b>linear threshold unit (LTU)</b>. "Sum at least $\Theta$" is the same as "sum minus $\Theta$ at least 0". So a perceptron uses the bias $b = -\Theta$. New are the <b>weights</b>, which can be learned: $y = 1$ if $w_1x_1 + w_2x_2 + b \ge 0$.</p>
<div class="table"><table>
<tr><th></th><th>McCulloch–Pitts neuron (1943)</th><th>Perceptron (1958)</th></tr>
<tr><td>Inputs</td><td>only 0 or 1</td><td>any real numbers</td></tr>
<tr><td>Weights</td><td><b>not learned</b>. Here every input counts the same. Some drawings show fixed weights such as +1 and −1, but a person chooses them</td><td>one weight for each input, <b>learned</b> from data</td></tr>
<tr><td>Decision</td><td>sum $\ge$ threshold $\Theta$</td><td>weighted sum + bias, then an activation function</td></tr>
<tr><td>Output</td><td>one number: 0 or 1</td><td>$f(z)$, a real number. With a step function it is 0 or 1</td></tr>
<tr><td>Who sets it up?</td><td>you, by hand</td><td>the training</td></tr>
<tr><td>Border between 0 and 1</td><td>a straight line</td><td>a straight line, too</td></tr>
</table></div>

<p>A perceptron can have several output neurons. Neuron number $q$ calculates $f\big(\sum_i w_{iq}x_i + b_q\big)$. The weight $w_{iq}$ belongs to the connection from input $i$ to neuron $q$. There are only two layers: the input layer and the output layer. Every input is connected to every output neuron.</p>
<h2>The XOR problem</h2>
<p>For two inputs, $w_1x_1 + w_2x_2 + b = 0$ is a <b>straight line</b>. The neuron says 1 on one side and 0 on the other side. Problems that can be solved with one straight line are called <b>linearly separable</b>.</p>
<p><b>AND</b> and <b>OR</b> are linearly separable. Draw the four points with $x_1$ to the right and $x_2$ up, then draw the border $x_1 + x_2 = \Theta$. For AND it goes through $(2,0)$ and $(0,2)$: only the point $(1,1)$ reaches it. For OR it goes through $(1,0)$ and $(0,1)$: only $(0,0)$ stays below it.</p>
<p><b>XOR</b> means "exactly one of the two": the outputs for $(0,0), (0,1), (1,0), (1,1)$ are 0, 1, 1, 0. The two 1-points lie in opposite corners. No straight line can separate them from the two 0-points.</p>
<figure class="widget" data-widget="gates"></figure>
<details><summary>Show me the proof that one neuron cannot do XOR</summary>
<p>We would need four things at once: $b < 0$ from $(0,0)$, $w_1 + b \ge 0$ from $(1,0)$, $w_2 + b \ge 0$ from $(0,1)$, and $w_1 + w_2 + b < 0$ from $(1,1)$.</p>
<p>Add the two in the middle: $w_1 + w_2 + 2b \ge 0$, so $w_1 + w_2 + b \ge -b > 0$. But the last condition says that it is below 0. That is a contradiction.</p></details>
<h3>The solution: a hidden layer</h3>
<p>Say it in words: XOR = "at least one" <b>and</b> "not both". That is OR <b>and</b> NAND. So we use two hidden neurons and one output neuron, all with a step activation:</p>
<ul><li>$h_1$ (OR): $x_1 + x_2 - 0.5 \ge 0$</li><li>$h_2$ (NAND): $-x_1 - x_2 + 1.5 \ge 0$</li><li>$y$ (AND): $h_1 + h_2 - 1.5 \ge 0$</li></ul>
<div class="table"><table>
<tr><th>$x_1$</th><th>$x_2$</th><th>$h_1$ (OR)</th><th>$h_2$ (NAND)</th><th>$y$ (AND)</th></tr>
<tr><td>0</td><td>0</td><td>0</td><td>1</td><td>0</td></tr>
<tr><td>0</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
<tr><td>1</td><td>0</td><td>1</td><td>1</td><td>1</td></tr>
<tr><td>1</td><td>1</td><td>1</td><td>0</td><td>0</td></tr>
</table></div>
<h3>XOR with McCulloch–Pitts neurons</h3>
<p>One McCulloch–Pitts neuron cannot calculate XOR either. But a <b>network</b> of these neurons can calculate every logical operation. There are no negative weights here, so we use inhibitory inputs. XOR means: "only $x_1$" <b>or</b> "only $x_2$".</p>
<ul><li>$h_1$ ($x_1$ and not $x_2$): $x_1$ excitatory, $x_2$ inhibitory, $\Theta = 1$</li><li>$h_2$ ($x_2$ and not $x_1$): $x_2$ excitatory, $x_1$ inhibitory, $\Theta = 1$</li><li>$y$ (OR): $h_1$ and $h_2$ excitatory, $\Theta = 1$</li></ul>
<div class="table"><table>
<tr><th>$x_1$</th><th>$x_2$</th><th>$h_1$</th><th>$h_2$</th><th>$y$</th></tr>
<tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>0</td><td>1</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>
<tr><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
</table></div>
<p><b>More than two inputs:</b> AND of $n$ inputs has $\Theta = n$. OR has $\Theta = 1$. "At least $k$ of them" has $\Theta = k$. NOR ("none of them") has only inhibitory inputs and $\Theta = 0$.</p>
<div class="box keep"><b>Remember</b><p>One neuron can only draw one straight border. Several layers can combine borders. This is the reason for "deep" networks, and <a href="#/l/05">lecture 05</a> shows how they learn.</p></div>

<h2>Free books</h2>
<p>All three are free to read online: <a href="https://d2l.ai" target="_blank" rel="noopener">Dive into Deep Learning</a> (with code), <a href="https://udlbook.github.io/udlbook/" target="_blank" rel="noopener">Understanding Deep Learning</a> (with many pictures) and <a href="https://www.deeplearningbook.org" target="_blank" rel="noopener">Deep Learning</a> by Goodfellow, Bengio and Courville (more theory).</p>`,
  practice: [
    { q: String.raw`<p>A neuron has $w_1 = 1$, $w_2 = 1$, $b = -1.5$ and a step activation (output 1 if $z \ge 0$, else 0). Inputs are only 0 or 1. Calculate the output for all four input pairs. Which logical operation is it?</p>`, hints: ['Make a table with (0,0), (0,1), (1,0), (1,1) and calculate z for each.'], a: String.raw`<p>$z$ is −1.5, −0.5, −0.5 and 0.5. The outputs are 0, 0, 0, 1. Only (1,1) gives 1, so this neuron calculates <b>AND</b>.</p>` },
    { q: String.raw`<p>Change only the bias of the neuron above, so that it calculates <b>OR</b>.</p>`, hints: ['OR must give 1 as soon as one input is 1. So z must be at least 0 when the sum is 1, and below 0 when the sum is 0.'], a: String.raw`<p>For example $b = -0.5$. Then $z$ is −0.5, 0.5, 0.5, 1.5 and the outputs are 0, 1, 1, 1. Every bias with $-1 \le b < 0$ works.</p>` },
    { q: String.raw`<p>Build a McCulloch–Pitts neuron for "$x_1$ <b>and not</b> $x_2$". Which input is inhibitory, and what is $\Theta$? Check all four input pairs.</p>`, hints: ['x₂ must be able to block the neuron.', 'If x₂ is 0, the neuron should simply answer x₁.'], a: String.raw`<p>$x_2$ is inhibitory, $x_1$ is excitatory, $\Theta = 1$. $(0,0)$: sum 0, output 0. $(0,1)$: blocked, 0. $(1,0)$: sum 1, output 1. $(1,1)$: blocked, 0. ✓</p>` },
    { q: String.raw`<p><b>XNOR</b> is the opposite of XOR: 1 if both inputs are equal. Is it linearly separable? Build it with two hidden step neurons and one output step neuron.</p>`, hints: ['"Both equal" means: both are 1, or both are 0.', 'AND finds "both 1". NOR (−x₁ − x₂ + 0.5 ≥ 0) finds "both 0".'], a: String.raw`<p>No, the two 1-points $(0,0)$ and $(1,1)$ lie in opposite corners again. $h_1$ (AND): $x_1+x_2-1.5\ge0$. $h_2$ (NOR): $-x_1-x_2+0.5\ge0$. Output (OR): $h_1+h_2-0.5\ge0$. Results for (0,0), (0,1), (1,0), (1,1): 1, 0, 0, 1 ✓</p>` },
    { q: String.raw`<p>Build XOR with only <b>two</b> McCulloch–Pitts neurons. Give the type of every input and both thresholds. Check all four input pairs.</p>`, hints: ['XOR is OR, but the pair (1,1) must be blocked.', 'Which gate finds exactly the pair (1,1)? Its output can be an inhibitory input.'], a: String.raw`<p>Neuron $h$ is AND: $x_1, x_2$ excitatory, $\Theta = 2$. Neuron $y$ is OR with a block: $x_1, x_2$ excitatory, $h$ inhibitory, $\Theta = 1$.</p><p>$(0,0)$: $h=0$, sum 0, output 0. $(0,1)$ and $(1,0)$: $h=0$, sum 1, output 1. $(1,1)$: $h=1$ blocks, output 0. ✓</p>` },
  ],
  quiz: [
    { q: 'How are AI, ML and DL related?', o: ['DL is a part of ML, and ML is a part of AI', 'AI is a part of ML, and ML is a part of DL', 'They are three names for the same thing', 'ML and DL are separate, and both are outside AI'], why: 'Think of boxes inside each other: AI is the biggest, then ML, then DL.' },
    { q: 'What makes deep learning different from classic machine learning?', o: ['The network learns useful features from raw data by itself', 'It never needs training data', 'It uses only hand-written rules', 'It can only work with images'], why: 'In classic ML, people often design the features. A deep network learns them.' },
    { q: 'You want to predict tomorrow’s temperature in °C. Which task is it?', o: ['Regression', 'Classification', 'Clustering', 'Segmentation'], why: 'The answer is a real number, so it is regression.' },
    { q: 'What does the bias of a neuron do?', o: ['It shifts the point at which the neuron reacts', 'It multiplies every input', 'It limits the output to 0 and 1', 'It counts the training samples'], why: 'The bias is added to the weighted sum. It moves z up or down.' },
    { q: 'What did Rosenblatt’s perceptron add to the first artificial neuron?', o: ['Weights that can be learned', 'Binary inputs', 'Many hidden layers', 'The attention mechanism'], why: 'The McCulloch–Pitts neuron worked only with 0 and 1. The perceptron brought learnable weights.' },
    { q: 'Why can one neuron not calculate XOR?', o: ['The points are not linearly separable', 'XOR has too many inputs', 'It needs a larger learning rate', 'The bias must be positive'], why: 'One neuron draws one straight line, but the 1-points of XOR lie in opposite corners.' },
    { q: 'An inhibitory input of a McCulloch–Pitts neuron is 1. What is the output?', o: ['Always 0', 'Always 1', 'It depends on the threshold', 'The sum of the other inputs'], why: 'One active inhibitory input is enough to block the neuron.' },
    { q: 'Which three things made the deep learning boom possible?', o: ['More data, faster hardware (GPUs), better algorithms', 'Smaller images, fewer layers, no labels', 'Decision trees, k-NN and SVMs', 'Cheaper books, more universities, faster internet'], why: 'The basic ideas are older than 1990, but data, GPUs and training tricks were missing.' },
    { q: 'What is transfer learning?', o: ['Using a model trained on one task as the start for another task', 'Moving the data to a faster computer', 'Copying labels from one image to another', 'Training two models at the same time'], why: 'The learned features are reused, so you need much less data.' },
    { q: 'What do the dendrites of a brain cell correspond to in an artificial neuron?', o: ['The inputs', 'The activation function', 'The bias', 'The learning rate'], why: 'Dendrites receive the signals. The synapse strength is the weight, and firing is the activation function.' },
    { q: 'What started the "AI winter" around 1969?', o: ['Minsky and Papert showed that one perceptron cannot solve XOR', 'Backpropagation was published', 'GPUs became too expensive', 'The ImageNet competition ended'], why: 'The hopes were too high. After the XOR result, money and interest disappeared until about 1986.' },
  ],
  ask: [
    ['Explain the difference between artificial intelligence, machine learning and deep learning.', 'AI is the general term for methods that let machines imitate human behaviour. Machine learning is a part of AI: the machine learns relationships from data without being explicitly programmed. Deep learning is a part of machine learning: it uses neural networks with many layers and very many parameters, and it learns the features itself.'],
    ['Name three reasons why deep learning became important, and give one example for each.', '<b>Hardware</b> (GPUs, TPUs, more memory), <b>data</b> (big data, benchmark datasets such as ImageNet) and <b>algorithms</b> (better initialisation, ReLU, batch normalisation, optimisers, and free software such as PyTorch).'],
    ['Name and explain three characteristics of deep neural networks.', '<b>Simplicity:</b> little preprocessing, no feature engineering. <b>Scalability:</b> parallel computing on GPUs, batch processing. <b>Flexibility, diversity and reusability:</b> networks can be extended and trained further with new data (transfer learning).'],
    ['Describe the parts of a biological neuron. What is the matching part in an artificial neuron?', 'Dendrites receive signals: the inputs $x_i$. The strength of a synapse: the weight $w_i$. The cell body collects the signals: the weighted sum $z = \\sum_i w_ix_i + b$. The neuron fires along the axon: the activation function $f(z)$ gives the output.'],
    ['What is the difference between a McCulloch–Pitts neuron and a perceptron?', 'The McCulloch–Pitts neuron has only binary inputs and one binary output. It has no learned weights, and a person sets the threshold. The perceptron takes real numbers, has one learnable weight for each input plus a bias, and applies an activation function. Both can only draw a straight border.'],
    ['Why can one perceptron not solve XOR? How can you solve it?', 'The two classes are not linearly separable: the points with output 1 lie in opposite corners, so no single straight line can separate them. The solution is a hidden layer: for example, XOR = (OR) AND (NAND) with two hidden neurons and one output neuron.'],
    ['When would you use classic machine learning instead of deep learning?', 'With little data, little computing power, or when people must understand the decision. Deep learning needs much data: its performance keeps growing with more data, while classic methods stop improving earlier.'],
    ['Describe the three waves of neural network research.', '<b>1940–1970, cybernetics:</b> single neurons. McCulloch and Pitts (1943), perceptron (1958). It ended with the XOR problem (1969). <b>1980–1995, connectionism:</b> multi-layer networks with backpropagation (1986), LeNet and the universal approximation theorem (1989), then the vanishing gradient problem (1991). <b>From 2006, deep learning:</b> deep belief networks (2006), GPUs and ImageNet (2009), ReLU (2011), AlexNet (2012), GANs (2014), large language models.'],
  ],
});

DL.lesson({
  id: '02', part: 'Foundations', title: 'Machine learning basics', what: 'Types of learning, classic models, metrics, overfitting', mins: 65,
  slides: 'DEL-02-Machine-Learning, pages 2–89',
  body: String.raw`
<h2>What does "learning" mean?</h2>
<p>In <b>classic programming</b> you write the function: input goes in, your rules create the output. In <b>machine learning</b> you give examples, and the computer finds the function.</p>
<p>Two famous definitions are good to know for the exam:</p>
<p><b>Arthur Samuel (1959):</b> machine learning gives computers the ability to learn <b>without being explicitly programmed</b>.</p>
<p><b>Tom Mitchell (1998)</b> is more exact and uses three letters. A program learns from <b>experience E</b>, for a <b>task T</b>, measured by <b>performance P</b>, if its performance at T gets better with E.</p>
<div class="box"><b>Example</b><p>Spam filter: T = sort emails, E = emails already marked as spam or not spam, P = percentage of correctly sorted emails.</p></div>

<h2>Four ways to learn</h2>
<div class="table"><table>
<tr><th>Type</th><th>What the data looks like</th><th>Example</th></tr>
<tr><td><b>Supervised</b></td><td>Every sample has a label (the correct answer)</td><td>Photos labelled "cat" or "dog"; flat size with rent</td></tr>
<tr><td><b>Unsupervised</b></td><td>No labels. Find groups or structure</td><td>Clustering customers into similar groups</td></tr>
<tr><td><b>Semi-supervised</b></td><td>A few labels, very many samples without labels</td><td>Pretrain on all images, then fine-tune on the labelled ones</td></tr>
<tr><td><b>Reinforcement</b></td><td>No fixed data. An agent acts and gets rewards</td><td>AlphaGo learning to play Go</td></tr>
</table></div>
<h3>Supervised: a teacher with an answer sheet</h3>
<p>Each training sample is a pair (features, label). The model answers, you compare with the label, and you know at once how wrong it was. If the label is a <b>category</b>, the task is classification. If it is a <b>number</b>, it is regression.</p>
<h3>Unsupervised: sorting without an answer sheet</h3>
<p>There are only features, no labels, so there is no direct feedback. The model looks for hidden structure: which samples belong together? In maths words: it estimates the <b>probability density</b> behind the data (where are many samples, where are few?).</p>
<p>A good <b>cluster</b> has samples that are close to each other and far from other clusters. In exam words: <b>small intra-cluster distance, large inter-cluster distance</b>.</p>
<h3>Semi-supervised: a few answers, many samples</h3>
<p>Labels are expensive because people must write them. So first you <b>pretrain</b> a network on the large unlabelled part (it learns to describe the data: representation learning). Then you use its weights as the start and train on the small labelled part (<b>fine-tuning</b>).</p>
<p>A typical network for the first step is an <b>autoencoder</b> (<a href="#/l/08-2">lecture 08-2</a>):</p>
<ol><li>The <b>encoder</b> makes the input smaller and smaller, until it fits into a very small layer: the <b>bottleneck</b>. The <b>decoder</b> builds the input again. No labels are needed, because the input is also the target.</li><li>Remove the decoder. The learned weights of the encoder are the <b>start values</b> of a new network.</li><li>Add a classifier behind the encoder and train with the few labelled samples (<b>fine-tuning</b>).</li></ol>
<p>Often there are at least ten times more samples without a label than with a label.</p>
<h3>Reinforcement: learning by trying</h3>
<p>It is a loop. Think of a computer game:</p>
<ol>
<li>The <b>agent</b> (the player) sees the <b>state</b> of the <b>environment</b> (the game).</li>
<li>It chooses an <b>action</b> (jump, run, wait).</li>
<li>The action changes the environment, and the agent gets a <b>reward</b> (a coin) or a punishment.</li>
<li>Back to step 1. The goal is to collect as much reward as possible in the long run.</li>
</ol>

<h2>The machine learning pipeline</h2>
<ol>
<li><b>Data acquisition:</b> record images, sound or sensor values and store them as numbers. One sample is a long list of $n$ numbers.</li>
<li><b>Preprocessing:</b> clean, transform, scale, and split into training, validation and test set. The list becomes shorter ($m$ numbers, $m \ll n$).</li>
<li><b>Feature extraction:</b> turn each sample into a very short list of useful numbers ($z$ numbers, $z \ll m$). The sign $\ll$ means "much smaller than".</li>
<li><b>Training phase:</b> a model (SVM, naive Bayes, logistic regression, …) learns from the features of the training and validation data.</li>
<li><b>Test phase:</b> the finished model gives each new sample a class.</li>
</ol>
<p>The symbols: the raw sample is $x \in \mathbb{R}^n$. After preprocessing it is $\hat x \in \mathbb{R}^m$. The <b>feature vector</b> is $c \in \mathbb{R}^z$. The possible classes are $\Omega = \{\omega_1, \dots, \omega_k\}$. A labelled training sample is a pair $(c_i, y_i)$: features and label. The whole chain is also called a <b>pattern recognition system</b>.</p>
<p>After step 3 there are two ways. In the <b>training phase</b>, the features of the training and validation data create the model. In the <b>test phase</b>, the features of the test data go into this finished model, and it returns one class $\omega_i$.</p>
<p>Deep learning joins feature extraction and training: the network learns the features itself.</p>
<h3>Scaling the data</h3>
<p>If one feature goes from 0 to 1 and another from 0 to 10,000, the big one wins every comparison. Scaling fixes that.</p>
$$\text{min-max: } x' = \frac{x - x_{\min}}{x_{\max} - x_{\min}} \qquad \text{z-score: } x' = \frac{x-\mu}{\sigma}$$
<div class="box"><b>Example</b><p>Ages 20, 30, 60. Min-max for 30: $\frac{30-20}{60-20} = 0.25$.</p></div>
<p><b>Images:</b> a pixel has a value from 0 to 255. With $x_{\min} = 0$ and $x_{\max} = 255$, min-max scaling is simply $x' = \frac{x}{255}$. So 54 becomes 0.21 and 253 becomes 0.99.</p>
<p><b>Log scaling</b> $x' = \log(x)$ helps when a few values are extremely large. Incomes of 1,000, 10,000 and 1,000,000 become 3, 4 and 6 (with $\log_{10}$). Now the richest person does not press all others together.</p>
<p>Calculate $\mu$, $\sigma$, $x_{\min}$ and $x_{\max}$ only from the <b>training data</b> and use the same numbers for the test data.</p>
<h3>Other preprocessing steps</h3>
<ul>
<li><b>Cleaning:</b> remove noise, wrong values and duplicates, and decide what to do with missing values.</li>
<li><b>Transformation:</b> write the data in a more useful form. A colour photo becomes three tables of numbers (red, green, blue). A sound becomes a picture of its frequencies over time (a spectrogram, made with the Fourier transform).</li>
<li><b>Feature engineering and selection:</b> build useful features by hand and drop the useless ones. Only classic machine learning needs this.</li>
<li><b>Compression:</b> make the data smaller, for example with fewer features or lower image resolution.</li>
<li><b>Augmentation:</b> create changed copies, for example rotated images (<a href="#/l/07-2">lecture 07-2</a>).</li>
</ul>

<h2>Classic models in one minute each</h2>
<h3>Linear regression</h3><p>Draws the line (or plane) with the smallest squared error through the data and predicts a number. <a href="#/l/04-1">Lecture 04-1</a> explains it.</p>
<ul><li><b>Univariate</b> (one input): $h_\theta(x) = \theta_0 + \theta_1 x$. Example: rent from the size of the flat.</li><li><b>Multivariate</b> ($n$ inputs): $h_\theta(x) = \theta_0 + \theta_1x_1 + \dots + \theta_nx_n$. Example: rent from size, age and distance to the centre.</li></ul>
<p>The Greek letter $\theta$ (theta) stands for the parameters that the model learns. $\theta_0$ is the start value (bias), the others are weights.</p>
<h3>Decision tree</h3><p>Asks yes/no questions one after another. A good tree needs as few questions as possible. It chooses the question that separates the classes best (information gain, measured with Gini or entropy). It is <b>greedy</b>: at each step it takes the best question now and never goes back, so the whole tree is perhaps not the best one.</p>
<div class="table"><table><tr><th>Good</th><th>Bad</th></tr>
<tr><td>easy to follow: you can read every decision</td><td>overfits quickly</td></tr>
<tr><td>needs little data preparation and no scaling</td><td>low stability: small data changes can create a different tree</td></tr>
<tr><td>works for classification and regression</td><td>greedy: perhaps not the best tree</td></tr></table></div>
<p>A tree that predicts numbers is a <b>regression tree</b>. Each leaf answers with the average of its training samples, and a question is good if it makes the error in the two groups small (measured with MSE or MAE instead of Gini or entropy).</p>
<div class="box"><b>Worked example: is this question good?</b><p>A node has 6 cats and 4 dogs. Gini $= 1 - 0.6^2 - 0.4^2 = 0.48$. (0 means: only one class, perfectly clean.)</p><p>The question "Is it lighter than 6 kg?" gives two groups: 5 cats + 1 dog, and 1 cat + 3 dogs.<br>Gini left: $1 - (\frac56)^2 - (\frac16)^2 = 0.278$. Gini right: $1 - (\frac14)^2 - (\frac34)^2 = 0.375$.<br>Weighted by size: $0.6\cdot0.278 + 0.4\cdot0.375 = 0.317$.</p><p>The gain is $0.48 - 0.317 = 0.163$. The tree compares all questions and takes the one with the largest gain.</p><p>With <b>entropy</b> $H = -\sum_k p_k\log_2p_k$ the way is the same: 0.971 before, 0.715 after, gain 0.256.</p></div>
<h3>k-nearest neighbours (k-NN)</h3><p>Looks at the $k$ closest training samples and takes the majority vote (for regression: the average). "Close" is usually the normal straight-line distance (Euclidean distance) $\sqrt{(a_1-b_1)^2 + (a_2-b_2)^2 + \dots}$</p>
<figure class="widget" data-widget="knn"></figure>
<div class="table"><table><tr><th>Good</th><th>Bad</th></tr>
<tr><td>very simple, no training phase</td><td>must keep all the data and is slow when used</td></tr>
<tr><td>borders of any shape</td><td>features must be scaled, bad with many features</td></tr>
<tr><td>new data can be added at any time</td><td>you must choose $k$: too small overfits (one wrong label can decide), too large underfits</td></tr></table></div>
<h3>Logistic regression</h3><p>A weighted sum followed by the sigmoid function, which gives a probability. The name says "regression", but it is used for <b>classification</b>. It is one single neuron, and its border between classes is a straight line. It is fast and its weights are easy to explain. It rarely overfits, but it often underfits, because a straight border is too simple for many problems. <a href="#/l/04-1">Lecture 04-1</a> explains it.</p>
<ul><li><b>Model:</b> $P(y=1|x) = \sigma(z) = \frac{1}{1+e^{-z}}$ with $z = \theta_0 + \theta_1x_1 + \dots + \theta_px_p$</li><li><b>Other class:</b> $P(y=0|x) = 1-\sigma(z) = \sigma(-z)$</li><li><b>Decision:</b> class 1 if $\sigma(z) \ge 0.5$, so if $z \ge 0$</li><li><b>Loss:</b> the log loss, not the squared error. With the sigmoid, the squared error is not convex</li><li><b>Training:</b> there is no direct solution, so we use gradient descent. The result is the maximum likelihood estimate of $\theta$</li></ul>
<h3>Support vector machine (SVM)</h3><p>Looks for the border with the <b>largest margin</b> (the widest empty street) between the classes. The border is called a <b>hyperplane</b>: a line in 2D, a plane in 3D. The points at the edge of the street are the <b>support vectors</b>. Only they decide where the border is. The <b>margin</b> is the distance from the border to the support vectors, so it is half of the street. Some drawings mark the whole street as margin. It makes no difference for the solution: the widest street also has the widest half. A large margin makes the classifier <b>robust</b>: a small change in a sample does not change its class.</p>
<ul><li><b>Hard margin:</b> no point may be inside the street or on the wrong side. Works only if the classes are perfectly separable, and one outlier can spoil it.</li><li><b>Soft margin:</b> some mistakes are allowed, but each one costs a penalty.</li></ul>
<p>There is always a <b>trade-off</b>: a wide street allows more mistakes on the training data, a narrow street allows fewer mistakes but reacts to every outlier. A hyperparameter controls this. It is usually called $C$: with a large $C$ mistakes are expensive and the street is narrow, with a small $C$ the street is wide.</p>
<p>The <b>kernel trick</b> works as if the data was moved to a higher dimension, where a straight border is enough. Example: red points in the middle, blue points in a ring around them. No line separates them. Now lift each point up by its distance from the middle: red stays low, blue is high, and a flat plane between them separates both. Common kernel functions: linear, polynomial, sigmoid, radial (RBF).</p>
<h3>Ensembles: "together we are stronger"</h3>
<ul>
<li><b>Bagging:</b> train many models of the <b>same kind</b> on different random parts of the data, in parallel, then vote (classification) or average (regression).</li>
<li><b>Boosting:</b> train models <b>one after another</b>. Each new model corrects the mistakes of the ones before. Examples: AdaBoost, gradient boosting.</li>
<li><b>Stacking:</b> train <b>different kinds</b> of models. One more model (the <b>meta-model</b>) learns how to combine their answers.</li>
</ul>
<h3>Parametric or non-parametric?</h3>
<p>A <b>parametric</b> model has a fixed number of parameters, no matter how much data you have: linear regression, logistic regression, discriminant analysis, neural networks. You choose the <b>form</b> of the function before the training, for example a straight line. The training only finds the numbers. A <b>non-parametric</b> model has no fixed form. It learns the form from the data and can grow with the data: k-NN, decision trees.</p>

<h2>How good is my classifier?</h2>
<p>Compare the prediction with the truth. For two classes there are four cases:</p>
<ul>
<li><b>TP</b> (true positive): the model says yes, and it is yes.</li>
<li><b>FP</b> (false positive): the model says yes, but it is no. A false alarm.</li>
<li><b>FN</b> (false negative): the model says no, but it is yes. A missed case.</li>
<li><b>TN</b> (true negative): the model says no, and it is no.</li>
</ul>
<p>Written as a table, this is the <b>confusion matrix</b>. The truth is in the rows, the prediction is in the columns, and the correct answers are on the diagonal:</p>
<div class="table"><table>
<tr><th>Truth ↓ / model says →</th><th>positive</th><th>negative</th></tr>
<tr><th>positive</th><td><b>TP</b></td><td>FN</td></tr>
<tr><th>negative</th><td>FP</td><td><b>TN</b></td></tr>
</table></div>
$$\text{Accuracy} = \frac{TP+TN}{\text{all}} \quad \text{Precision} = \frac{TP}{TP+FP} \quad \text{Recall} = \frac{TP}{TP+FN}$$
$$F_1 = 2\cdot\frac{\text{Precision}\cdot\text{Recall}}{\text{Precision}+\text{Recall}} \quad \text{FPR} = \frac{FP}{FP+TN} \quad \text{Specificity} = \frac{TN}{TN+FP}$$
<div class="box easy"><b>In plain words</b><p><b>Precision:</b> when the model says "yes", how often is it right?<br><b>Recall:</b> of all real "yes" cases, how many did it find?</p></div>
<div class="box trap"><b>Same thing, other name</b><p>The exam may use any of these names:</p>
<p><b>Recall</b> = sensitivity = true positive rate (TPR)<br><b>Precision</b> = positive predictive value (PPV)<br><b>Specificity</b> = true negative rate (TNR) = $1 - \text{FPR}$<br><b>F1</b> = the harmonic mean of precision and recall. It is only high if <i>both</i> are high.</p></div>
<div class="box"><b>Worked example: a test for an illness</b>
<p>100 people, 12 are ill. The test finds 8 of them (TP = 8, FN = 4) and wrongly alarms 2 healthy people (FP = 2, TN = 86).</p>
<p>Accuracy = 94/100 = <b>0.94</b>. Precision = 8/10 = <b>0.80</b>. Recall = 8/12 = <b>0.67</b>. F1 = <b>0.73</b>.</p>
<p>94% sounds great, but the test misses every third ill person.</p></div>
<div class="box trap"><b>Common mistake: trusting accuracy</b><p>If 99 of 100 people are healthy, a model that always says "healthy" has 99% accuracy and is useless. With unbalanced classes, look at precision, recall and F1.</p></div>
<figure class="widget" data-widget="confusion"></figure>
<h3>Two curves for all thresholds</h3>
<p>The <b>ROC curve</b> shows recall against the false positive rate for every threshold. The area under it (<b>AUC</b>) is 1 for a perfect model and 0.5 for guessing. The threshold is called $\delta$ and goes from 0 to 1. These are the two ends of the curve:</p>
<ul><li>$\delta = 1$ (highest threshold): the model says yes only if it is completely sure. There are no false alarms, so FPR = 0. The recall is 0 or a little more (TPR $\ge 0$). The curve starts at $(0,0)$ or just above it.</li><li>$\delta = 0$ (lowest threshold): the model always says yes. TPR = 1 and FPR = 1, the point $(1,1)$.</li></ul>
<p>The <b>precision-recall curve</b> shows precision against recall. The best point is the top right corner. With $\delta = 1$ the few "yes" answers are correct: precision = 1, but the recall is only 0 or a little more. With $\delta = 0$ everything is "yes": recall = 1, and the precision is low. It is then the share of positives in the data. The area under it is called <b>AU-PRC</b>. Guessing gives about the share of positives: with 5% ill people, a guessing model has an AU-PRC of only 0.05.</p>
<div class="box keep"><b>Which curve?</b><p>With very few positives (rare illness, fraud) use the precision-recall curve. The ROC curve can look too good there, because the many true negatives keep the FPR small.</p></div>
<h3>More than two classes</h3>
<p>The confusion matrix gets one row and one column for each class. The <b>diagonal</b> holds the correct answers.</p>
<div class="table"><table>
<tr><th>Truth ↓ / model says →</th><th>cat</th><th>dog</th><th>bird</th><th>Recall</th></tr>
<tr><th>cat (50)</th><td><b>40</b></td><td>8</td><td>2</td><td>40/50 = 0.80</td></tr>
<tr><th>dog (40)</th><td>6</td><td><b>30</b></td><td>4</td><td>30/40 = 0.75</td></tr>
<tr><th>bird (10)</th><td>1</td><td>1</td><td><b>8</b></td><td>8/10 = 0.80</td></tr>
<tr><th>Precision</th><td>40/47 = 0.85</td><td>30/39 = 0.77</td><td>8/14 = 0.57</td><td></td></tr>
</table></div>
<p>Accuracy = diagonal / all = 78/100 = 0.78. For one class, look at it as "this class against the rest": recall uses its <b>row</b>, precision uses its <b>column</b>. The simple average over the classes is called <b>macro</b> average: here the macro recall is $\frac{0.80+0.75+0.80}{3} = 0.78$.</p>
<div class="box"><b>Worked example: TP, FN, FP and TN for "cat"</b>
<ul><li><b>TP</b> = the diagonal cell = 40</li><li><b>FN</b> = the rest of the row = 8 + 2 = 10. Real cats that got another name.</li><li><b>FP</b> = the rest of the column = 6 + 1 = 7. Other animals that were called "cat".</li><li><b>TN</b> = everything outside this row and this column = 30 + 4 + 1 + 8 = 43.</li></ul>
<p>Now every formula works: FPR $= \frac{7}{7+43} = 0.14$ and specificity $= \frac{43}{50} = 0.86$.</p>
<p>A dog that is called "bird" is a TN for "cat". The answer is wrong, but the model was right that it is not a cat.</p></div>
<h3>And for regression?</h3>
<p>Then there is no right or wrong, only a distance to the true number:</p>
$$\text{MSE} = \frac1m\sum_i(\hat y^{(i)}-y^{(i)})^2 \qquad \text{MAE} = \frac1m\sum_i|\hat y^{(i)}-y^{(i)}|$$
<div class="box"><b>Worked example</b><p>Truth 3, 5, 8. Predictions 4, 5, 6. The errors are 1, 0, −2.</p><p>MSE $= \frac{1+0+4}{3} = 1.67$ and MAE $= \frac{1+0+2}{3} = 1$. MSE punishes the large error more. MAE has the same unit as the data, so it is easier to explain.</p></div>

<h2>Underfitting and overfitting</h2>
<ul>
<li><b>High bias = underfitting.</b> The model is too simple. It is bad on training data and on test data.</li>
<li><b>High variance = overfitting.</b> The model is too complex. It learns the noise by heart. It is great on training data and bad on new data.</li>
</ul>
<div class="box easy"><b>In plain words</b><p>Underfitting is a student who did not study. Overfitting is a student who memorised last year's answers without understanding them. Both fail the new exam.</p></div>
<figure class="widget" data-widget="fit"></figure>
<p><b>Typical exam question:</b> three models predict the rent from the size of a flat. Which one has high bias, which one has high variance?</p>
<div class="table"><table>
<tr><th>Model</th><th>Bias</th><th>Variance</th><th>Training error</th><th>Test error</th></tr>
<tr><td>a flat line: the same rent for every flat</td><td><b>high</b></td><td>low</td><td>high</td><td>high</td></tr>
<tr><td>a straight line that goes up with the size</td><td>low</td><td>low</td><td>small</td><td>small</td></tr>
<tr><td>a wild curve through every single point</td><td>low</td><td><b>high</b></td><td>almost 0</td><td>high</td></tr>
</table></div>
<h3>The bias–variance trade-off</h3>
<p>Think of throwing darts. You train the same kind of model many times, each time with other training data. Every dart is one trained model, and the middle of the target is the truth.</p>
<ul><li><b>Bias</b> = how far the <i>average</i> dart is from the middle. A wrong idea about the data.</li><li><b>Variance</b> = how far the darts are <i>spread</i>. The model reacts too much to random details of its training data.</li></ul>
<figure class="widget" data-widget="biasvar"></figure>
<p>A more complex model has less bias but more variance. You cannot make both small independently. The <b>total error</b> (bias² + variance + noise that nobody can remove) has a U-shape, and you want its lowest point. During training you see the same picture over time: the training error keeps falling, but the test error falls first and then <b>rises again</b>. From there on the model overfits.</p>

<div class="box keep"><b>Draw it for the exam</b><p><b>Picture 1:</b> x-axis "model complexity", y-axis "error". Bias² falls, variance rises, and the total error is a U. The best complexity is at the lowest point of the U.<br><b>Picture 2:</b> x-axis "epochs", y-axis "loss". The training curve keeps falling. The test curve falls, has a minimum and rises again. Stop near this minimum.</p></div>
<h2>Splitting the data</h2>
<ul>
<li><b>Training set (about 70%):</b> the model learns from it.</li>
<li><b>Validation set (about 15%):</b> you choose settings (hyperparameters) with it.</li>
<li><b>Test set (about 15%):</b> you use it once, at the very end.</li>
</ul>
<div class="box trap"><b>Common mistake: data leakage</b><p>Do not put almost identical samples in both training and test data, such as two frames of the same video. The result will look much better than it really is.</p></div>
<p>Every set should contain all classes in the same proportion as the full data. If 10% of all samples are birds, about 10% of the test set should be birds too. This is called a <b>stratified</b> split.</p>
<h3>Cross-validation</h3>
<p>With little data, one single split is a question of luck. <b>k-fold cross-validation</b> splits the data into $k$ parts. Each part is used once for checking while the others are used for training. Then you average the $k$ results.</p>
<div class="table"><table>
<tr><th>Type</th><th>Idea</th></tr>
<tr><td>Holdout</td><td>one fixed split, no repetition. Fast, but depends on luck</td></tr>
<tr><td>k-fold</td><td>$k$ parts, $k$ trainings (often 5 or 10)</td></tr>
<tr><td>Stratified k-fold</td><td>like k-fold, but every part has the same class proportions</td></tr>
<tr><td>Leave-one-out</td><td>every sample is the test set once: $m$ trainings for $m$ samples</td></tr>
<tr><td>Leave-p-out</td><td>every possible group of $p$ samples is the test set once. Very expensive: 10 samples and $p=2$ already need 45 trainings</td></tr>
</table></div>
<p>It has <b>two different purposes</b>. Do not mix them:</p>
<ol><li><b>Evaluation:</b> how good is this one model on new data?</li><li><b>Parameter estimation</b> (parameter search): which hyperparameters are best? Try each setting with cross-validation and take the winner. Then you still need a separate test set for an honest final number.</li></ol>

<div class="table"><table>
<tr><th></th><th>Evaluation</th><th>Parameter estimation</th></tr>
<tr><td>What is one fold used for?</td><td>as <b>test</b> set, once for each fold</td><td>as <b>validation</b> set, once for each fold</td></tr>
<tr><td>Separate test set?</td><td>no, every sample is in a test fold once</td><td>yes, put it away at the start</td></tr>
<tr><td>What is averaged?</td><td>the test results</td><td>the validation results of each setting</td></tr>
<tr><td>Last step</td><td>report the average</td><td>train a final model with the best setting, then test it once</td></tr>
</table></div>
<p>If you need validation data in the first case, take a small part of the training folds.</p>
<h2>The curse of dimensionality</h2>
<p>With more features, the space grows extremely fast and your data gets lost in it. Suppose you want to cover 20% of the space:</p>
<ul><li>1 feature: you need 20% of its range.</li><li>2 features: $0.2^{1/2} \approx 45\%$ of each range.</li><li>3 features: $0.2^{1/3} \approx 58\%$ of each range.</li></ul>
<p>In very high dimensions all points are almost equally far from each other, so distances (as in k-NN) lose their meaning. For random data, with $d$ features:</p>
$$\frac{\text{dist}_{\max} - \text{dist}_{\min}}{\text{dist}_{\min}} \;\longrightarrow\; 0 \quad\text{for } d\to\infty$$
<p>Also, almost all of the space is in the <b>corners</b>. A square has $2^2 = 4$ corners, a cube has $2^3 = 8$, and with 8 features there are $2^8 = 256$ corners. A ball that just fits inside fills 79% of the square, but only 1.6% of the space with 8 features. So nearly every sample sits somewhere in a corner, far from the others.</p>
<p>You need much more data, and overfitting becomes easier. With more features, the training data is <b>easier to separate</b>: cats and dogs that are mixed with one feature can perhaps be separated perfectly with three. But the new features also bring noise, and the model learns this noise.</p>
<div class="box"><b>Typical exam question: which model is better on new data?</b><p>Model A draws one simple line and makes a few mistakes on the training data. Model B draws small islands around single animals and makes no mistake. Usually <b>model A</b> is better. Model B has learned single samples by heart.</p></div>

<h2>PCA: fewer dimensions, almost the same information</h2>
<p>If two features say nearly the same thing (height in cm and height in inches), you do not need both. <b>Principal component analysis (PCA)</b> finds new directions in which the data is spread the most, and keeps only the best ones.</p>
<figure class="widget" data-widget="pca"></figure>
<ol>
<li><b>Centre</b> the data: subtract the mean of each feature.</li>
<li>Calculate the <b>covariance matrix</b>. For two centred features $h$ and $u$: $\text{cov}(h,u) = \frac1n\sum_i h_iu_i$. It says how the features change together.</li>
<li>Find its <b>eigenvectors</b> (the new directions) and <b>eigenvalues</b> (how much variance each direction holds).</li>
<li><b>Keep</b> the $m$ eigenvectors with the largest eigenvalues, $m < d$.</li>
<li><b>Project</b> every point onto them: $x' = x^Te$ (a dot product).</li>
</ol>
<div class="box"><b>Worked example</b><p>Covariance matrix $\begin{pmatrix}3&1\\1&3\end{pmatrix}$. Eigenvalues: $(3-\lambda)^2 - 1 = 0$, so $\lambda_1 = 4$ and $\lambda_2 = 2$.</p><p>For $\lambda_1 = 4$ the direction is $e = \frac{1}{\sqrt2}(1, 1)^T$. It holds $\frac{4}{4+2} = 67\%$ of the variance.</p><p>The centred point $(3, 1)$ becomes one single number: $x' = \frac{3 + 1}{\sqrt2} = 2.83$.</p></div>
<p>The new features are <b>uncorrelated</b>, and PCA needs no labels. <a href="#/l/08-2">Lecture 08-2</a> compares PCA with autoencoders.</p>`,
  practice: [
    { q: '<p>A model gives TP = 30, FP = 10, FN = 20, TN = 40. Calculate accuracy, precision, recall, F1 and the false positive rate.</p>', hints: ['All samples together: 100.', 'Precision uses the "model says yes" cases. Recall uses the "really yes" cases.'], a: '<p>Accuracy = 70/100 = 0.70. Precision = 30/40 = 0.75. Recall = 30/50 = 0.60. F1 = 2·0.75·0.60/1.35 = 0.67. FPR = 10/50 = 0.20.</p>' },
    { q: '<p>For each case, say whether precision or recall is more important: (a) a cancer screening test, (b) a spam filter that deletes emails.</p>', hints: ['Which mistake hurts more: a false alarm or a missed case?'], a: '<p>(a) <b>Recall</b>. A missed illness is dangerous, and a false alarm can be checked again. (b) <b>Precision</b>. Deleting an important email is worse than seeing one spam email.</p>' },
    { q: '<p>Training accuracy is 99%, validation accuracy is 71%. What is the problem, and what can you do? Name three things.</p>', hints: ['The gap between the two numbers is the clue.'], a: '<p>Overfitting (high variance). Possible answers: more training data, data augmentation, a smaller model, L2 regularisation, dropout, early stopping.</p>' },
    { q: '<p>Truth in rows, prediction in columns, classes A, B, C:</p><div class="table"><table><tr><th></th><th>A</th><th>B</th><th>C</th></tr><tr><th>A</th><td>18</td><td>2</td><td>0</td></tr><tr><th>B</th><td>4</td><td>24</td><td>2</td></tr><tr><th>C</th><td>3</td><td>4</td><td>43</td></tr></table></div><p>Calculate the accuracy, and precision and recall for class B.</p>', hints: ['All samples together: 100.', 'Recall uses the row of B, precision uses the column of B.'], a: '<p>Accuracy = (18 + 24 + 43)/100 = 0.85. Recall of B = 24/(4 + 24 + 2) = 0.80. Precision of B = 24/(2 + 24 + 4) = 0.80.</p><p>Extra: for class B, TP = 24, FN = 6, FP = 6, TN = 64. So FPR = 6/70 = 0.09.</p>' },
    { q: '<p>You have 500 samples and test 4 values of a hyperparameter with 5-fold cross-validation. How many trainings do you need? How many samples are used for training in each one?</p>', hints: ['Each value needs one training for each fold.'], a: '<p>4 · 5 = 20 trainings. In each one, 4 of 5 parts are for training: 400 samples, and 100 for checking. After that, one more training gives the final model with the best value.</p>' },
    { q: String.raw`<p><b>Programming.</b> Write a NumPy function <code>metrics(y, y_hat)</code>. Both arrays contain only 0 and 1. It returns accuracy, precision, recall and F1.</p>`, hints: ['Count TP, FP, FN and TN first.', String.raw`<code>(y_hat == 1) &amp; (y == 1)</code> is True for every TP.`], a: String.raw`<pre><code>def metrics(y, y_hat):
    tp = np.sum((y_hat == 1) &amp; (y == 1))
    fp = np.sum((y_hat == 1) &amp; (y == 0))
    fn = np.sum((y_hat == 0) &amp; (y == 1))
    tn = np.sum((y_hat == 0) &amp; (y == 0))
    precision = tp / (tp + fp)
    recall = tp / (tp + fn)
    f1 = 2 * precision * recall / (precision + recall)
    return (tp + tn) / len(y), precision, recall, f1</code></pre><p>With TP = 30, FP = 10, FN = 20, TN = 40 it returns 0.70, 0.75, 0.60 and 0.67.</p>` },
    { q: String.raw`<p><b>Programming.</b> Write a NumPy function <code>knn_predict(X, y, x_new, k)</code>. <code>X</code> has one sample per row. Use the Euclidean distance.</p>`, hints: ['First calculate the distance from x_new to every row.', '<code>np.argsort</code> gives the positions from the smallest to the largest value.'], a: String.raw`<pre><code>def knn_predict(X, y, x_new, k):
    dist = np.sqrt(np.sum((X - x_new) ** 2, axis=1))
    near = np.argsort(dist)[:k]
    labels, counts = np.unique(y[near], return_counts=True)
    return labels[np.argmax(counts)]</code></pre><p>There is no training step. The function only needs the stored data.</p>` },
    { q: String.raw`<p>Do PCA by hand for the points $(6,5), (2,1), (5,2), (3,4)$. (a) Centre the data. (b) Calculate the covariance matrix with $\frac1n$. (c) Find both eigenvalues and the first direction. (d) How much variance does it keep? (e) Project the point $(6,5)$.</p>`, hints: ['The mean is (4, 3).', String.raw`For a matrix $\begin{pmatrix}a&b\\b&a\end{pmatrix}$ the eigenvalues are $a+b$ and $a-b$.`], a: String.raw`<p>(a) $(2,2), (-2,-2), (1,-1), (-1,1)$.</p><p>(b) $\text{var} = \frac{4+4+1+1}{4} = 2.5$ for both features, $\text{cov} = \frac{4+4-1-1}{4} = 1.5$. So $C = \begin{pmatrix}2.5&1.5\\1.5&2.5\end{pmatrix}$.</p><p>(c) $(2.5-\lambda)^2 = 1.5^2$, so $\lambda_1 = 4$ and $\lambda_2 = 1$. For $\lambda_1$: $e = \frac{1}{\sqrt2}(1,1)^T$.</p><p>(d) $\frac{4}{4+1} = 80\%$.</p><p>(e) Use the centred point: $x' = \frac{2+2}{\sqrt2} = 2.83$.</p>` },
  ],
  quiz: [
    { q: 'You group customers by behaviour, without any labels. What is this?', o: ['Unsupervised learning', 'Supervised learning', 'Reinforcement learning', 'Regression'], why: 'No labels means unsupervised. Grouping is called clustering.' },
    { q: 'Recall answers which question?', o: ['Of all real positives, how many did the model find?', 'Of all predicted positives, how many are correct?', 'How many predictions are correct in total?', 'How many negatives were found?'], why: 'Recall = TP / (TP + FN). "Of all predicted positives, how many are correct?" is precision.' },
    { q: 'Training error is high and test error is high. What is it?', o: ['Underfitting (high bias)', 'Overfitting (high variance)', 'Data leakage', 'A perfect trade-off'], why: 'The model is too simple even for the training data.' },
    { q: 'Which model is non-parametric?', o: ['k-nearest neighbours', 'Logistic regression', 'A neural network', 'Linear regression'], why: 'k-NN keeps the training data, so its size grows with the data. The other three have a fixed number of parameters.' },
    { q: 'How does boosting work?', o: ['Models are trained one after another, and each corrects earlier mistakes', 'Models are trained in parallel on random subsets, then vote', 'One very large model is trained', 'The largest margin is maximised'], why: 'Parallel training with voting is bagging. The largest margin belongs to the SVM.' },
    { q: 'What is the validation set for?', o: ['Choosing hyperparameters during development', 'Updating the weights', 'The single final evaluation', 'Replacing missing data'], why: 'Weights learn from the training set. The final check uses the test set.' },
    { q: 'What happens to distances in very high dimensions?', o: ['Nearest and farthest points become almost equally far', 'They become more useful', 'They become exactly zero', 'Nothing changes'], why: 'This is one part of the curse of dimensionality, and it hurts methods like k-NN.' },
    { q: 'You lower the decision threshold of a classifier. What usually happens?', o: ['Recall goes up and the false positive rate goes up', 'Recall goes down and precision goes up', 'Both recall and FPR go down', 'Only the training loss changes'], why: 'The model says "positive" more often, so it finds more real positives and also makes more false alarms.' },
    { q: 'Only 1% of your samples are positive. Which curve is more honest?', o: ['The precision-recall curve', 'The ROC curve', 'The training loss curve', 'All curves say the same'], why: 'The many true negatives keep the false positive rate small, so the ROC curve looks too good.' },
    { q: 'In a multi-class confusion matrix with the truth in rows, how do you get the recall of a class?', o: ['Diagonal value divided by the sum of its row', 'Diagonal value divided by the sum of its column', 'Diagonal value divided by all samples', 'Sum of the row divided by the sum of the column'], why: 'The row contains all real samples of this class. The column gives the precision.' },
    { q: 'What does a stratified split do?', o: ['It keeps the class proportions equal in all parts', 'It sorts the data by time', 'It removes rare classes', 'It uses every sample twice'], why: 'Otherwise a rare class could be missing in the test set.' },
    { q: 'What is the difference between a hard and a soft margin in an SVM?', o: ['A soft margin allows some points on the wrong side for a penalty', 'A hard margin is always wider', 'A soft margin has no support vectors', 'A hard margin works only with kernels'], why: 'A hard margin needs perfectly separable classes and is sensitive to outliers.' },
    { q: 'Another name for recall is …', o: ['Sensitivity or true positive rate', 'Specificity or true negative rate', 'Positive predictive value', 'False positive rate'], why: 'TPR = TP / (TP + FN) = recall = sensitivity. Positive predictive value is precision.' },
    { q: 'What does PCA use to decide which directions to keep?', o: ['The largest eigenvalues of the covariance matrix', 'The smallest eigenvalues of the covariance matrix', 'The class labels', 'The gradient of the loss'], why: 'The eigenvalue tells you how much variance lies in the direction of its eigenvector.' },
    { q: 'You throw darts: all darts land close together, but far from the middle. What does it show?', o: ['High bias, low variance', 'Low bias, high variance', 'High bias, high variance', 'Low bias, low variance'], why: 'Close together means low variance. Far from the middle on average means high bias.' },
    { q: 'What are the parts of the reinforcement learning loop?', o: ['Agent, action, environment, state, reward', 'Encoder, decoder, bottleneck', 'Training, validation, test', 'Query, key, value'], why: 'The agent sees the state, acts, changes the environment and gets a reward.' },
    { q: 'A model for the rent draws a wild curve through every training point. What do you expect?', o: ['Low bias, high variance: overfitting', 'High bias, low variance: underfitting', 'Low bias, low variance: a perfect model', 'High bias, high variance: too little training time'], why: 'It follows every training point, so the training error is almost 0. With other training data the curve would look very different.' },
  ],
  ask: [
    ['Compare supervised, unsupervised, semi-supervised and reinforcement learning.', '<b>Supervised:</b> every sample has a label (classification, regression). <b>Unsupervised:</b> no labels, find structure (clustering). <b>Semi-supervised:</b> few labelled and many unlabelled samples: pretrain, then fine-tune. <b>Reinforcement:</b> an agent acts in an environment and learns from rewards.'],
    ['Describe the classic machine learning pipeline. What does deep learning change?', 'Data acquisition, preprocessing, feature extraction, training, then classification of new data. In deep learning the network learns the features itself, so hand-made feature extraction disappears.'],
    ['Accuracy is 98%, but the model is useless. How is this possible? Which metrics would you use?', 'The classes are imbalanced: if 98% of the samples are negative, a model that always says "negative" gets 98%. Use precision, recall, F1 or the precision-recall curve for the rare class.'],
    ['Explain the ROC curve and its two end points.', 'It shows TPR (y-axis) against FPR (x-axis) for all thresholds $\\delta$. With $\\delta = 1$ there are no false alarms: FPR = 0, and TPR is 0 or a little more. With $\\delta = 0$ everything is positive: FPR = 1 and TPR = 1. The quality is the area under the curve (AUC or AU-ROC): 1 for a perfect classifier and 0.5 for guessing.'],
    ['Explain the bias–variance trade-off.', 'Bias is the error from too simple assumptions (underfitting). Variance is the error from reacting too much to the training data (overfitting). With more complexity, bias falls and variance grows. The best model has the smallest total error.'],
    ['How do you recognise overfitting, and what can you do against it?', 'The training error is small, but the validation error is much larger or rises again. Remedies: more data, augmentation, a smaller model, L1/L2 regularisation, dropout, early stopping.'],
    ['What is the curse of dimensionality? Name three effects.', 'With each new feature the space grows exponentially. (1) You need exponentially more data for the same coverage. (2) Distances lose their meaning: the nearest and the farthest point are almost equally far. (3) The data is sparse and sits in the corners, so overfitting becomes easier.'],
    ['Cross-validation has two purposes. Which ones?', '<b>Evaluation:</b> average the test results of all folds for an honest estimate. <b>Parameter estimation:</b> average the validation results for each setting, take the best one, train the final model and check it on a separate test set.'],
    ['Compare bagging, boosting and stacking.', '<b>Bagging:</b> same algorithm, different random subsets, in parallel, then vote or average. <b>Boosting:</b> one after another, each corrects the errors before. <b>Stacking:</b> different algorithms, a meta-model combines them.'],
    ['Write down the steps of PCA.', 'Centre the data, compute the covariance matrix, find eigenvectors and eigenvalues, keep the eigenvectors with the largest eigenvalues, project the data onto them.'],
    ['You have 100,000 recordings, but only 2,000 have a label. How can you use all of them?', 'Semi-supervised learning. (1) Pretraining: train an autoencoder on all recordings. It needs no labels, because the input is also the target. The encoder learns a good representation. (2) Remove the decoder and use the weights of the encoder as the start values of a new network with a classifier at the end. (3) Fine-tuning: train this network with the 2,000 labelled recordings.'],
    ['Explain logistic regression: model, decision, loss and training.', String.raw`<b>Model:</b> a weighted sum $z = \theta^Tx + b$ and the sigmoid give a probability $P(y=1|x) = \sigma(z)$. <b>Decision:</b> class 1 if $\sigma(z) \ge 0.5$. The border is linear. <b>Loss:</b> log loss. The squared error is not suitable, because it is not convex here. <b>Training:</b> there is no direct solution, so gradient descent is used. A minimum of the log loss is a maximum likelihood estimate.`],
    ['Explain the terms hyperplane, margin, support vector, soft margin and kernel trick.', 'The <b>hyperplane</b> is the border between the classes. The <b>margin</b> is the distance from the hyperplane to the closest training points, and the SVM makes it as large as possible. These closest points are the <b>support vectors</b>. They decide where the border is. A <b>hard margin</b> allows no mistakes and needs linearly separable classes. A <b>soft margin</b> allows some mistakes for a penalty. The <b>kernel trick</b> works as if the data was in a higher dimension, where a linear border is enough.'],
    ['How does a decision tree choose its questions? Name two strong and two weak points.', 'In each node it takes the question with the largest information gain: the groups after the question are as pure as possible. Purity is measured with Gini or entropy (classification), or with MSE or MAE (regression). Strong: every decision is easy to follow, and little data preparation is needed. Weak: it overfits quickly, and small changes in the data can give a different tree. It is also greedy, so the whole tree is perhaps not the best one.'],
    ['Describe k-NN. Name three advantages and three disadvantages.', 'Find the $k$ training samples with the smallest distance to the new sample, for example the Euclidean distance. The majority of their labels is the answer. Advantages: easy to understand, no training phase, new data can be added at once. Disadvantages: all data must stay in memory, each prediction is slow, and it reacts to noise if $k$ is small. You must also scale the features and choose a good $k$.'],
    ['What is the difference between a parametric and a non-parametric model? Give examples.', 'Parametric: the form of the function is fixed before the training, and the number of parameters does not depend on the amount of data. Examples: linear regression, logistic regression, neural networks. Non-parametric: the form is not fixed, and the model can grow with the data. Examples: k-NN, decision trees.'],
    ['Explain the precision-recall curve and its two ends.', String.raw`It shows precision (y-axis) against recall (x-axis) for all thresholds $\delta$. With $\delta = 1$ the precision is 1 and the recall is 0 or a little more. With $\delta = 0$ the recall is 1 and the precision is low: it is the share of positives in the data. The quality is the area under the curve (AU-PRC).`],
  ],
});
