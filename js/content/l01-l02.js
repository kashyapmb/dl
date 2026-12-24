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
<div class="box trap"><b>There is also a risk</b><p>The same technology can create <b>deep fakes</b>: false images, videos or voices that look real. One defence is a hidden <b>watermark</b> inside generated content, so that it can be recognised later.</p></div>

<h2>Why did deep learning become so strong?</h2>
<p>Many of the ideas are old. Three things came together only after about 2009:</p>
<ol>
<li><b>Data:</b> the internet gives us millions of images and texts. Big labelled collections such as ImageNet became free to use.</li>
<li><b>Hardware:</b> graphics cards (GPUs) do thousands of small multiplications at the same time. That is exactly what a network needs.</li>
<li><b>Algorithms:</b> ReLU, better starting weights, dropout, batch normalisation and better optimisers made deep networks trainable.</li>
</ol>
<div class="table"><table>
<tr><th></th><th>Classic machine learning</th><th>Deep learning</th></tr>
<tr><td>Little data</td><td>often better</td><td>overfits easily</td></tr>
<tr><td>Very much data</td><td>improves slowly, then stops improving</td><td>keeps getting better</td></tr>
<tr><td>Features</td><td>made by experts</td><td>learned from the data</td></tr>
<tr><td>Hardware</td><td>a normal computer is enough</td><td>usually needs GPUs</td></tr>
<tr><td>Can you explain the answer?</td><td>often yes</td><td>difficult</td></tr>
</table></div>
<h3>Good properties of deep learning</h3>
<ul>
<li><b>Simplicity:</b> no hand-made features. The same building blocks work for many problems.</li>
<li><b>Scalability:</b> more data and more computers usually give a better model.</li>
<li><b>Flexibility and reuse:</b> you can continue training a finished model with new data. With <b>transfer learning</b> you take a model that was trained on a big task and adapt it to your small task.</li>
</ul>
<div class="box"><b>Example: transfer learning</b><p>A network already learned edges, shapes and textures from a million photos. You have only 500 photos of leaves. You keep the early layers, replace the last layer, and train only a little. It is like learning Spanish when you already speak Italian.</p></div>

<h2>A short history</h2>
<div class="table"><table>
<tr><th>Year</th><th>What happened</th><th>Who</th></tr>
<tr><td>1943</td><td>First model of an artificial neuron</td><td>McCulloch, Pitts</td></tr>
<tr><td>1958</td><td>Perceptron: weights can be learned</td><td>Rosenblatt</td></tr>
<tr><td>1986</td><td>Backpropagation becomes famous</td><td>Rumelhart, Hinton, Williams</td></tr>
<tr><td>1989</td><td>CNN reads handwritten numbers (later called LeNet)</td><td>LeCun</td></tr>
<tr><td>1989</td><td>Universal approximation theorem</td><td>Cybenko</td></tr>
<tr><td>1991</td><td>Vanishing gradient problem described</td><td>Hochreiter</td></tr>
<tr><td>1997</td><td>LSTM: a network with a long memory</td><td>Hochreiter, Schmidhuber</td></tr>
<tr><td>2006</td><td>Deep belief networks: deep networks can be trained</td><td>Hinton</td></tr>
<tr><td>2009</td><td>GPUs for deep learning; ImageNet dataset</td><td>Ng; Li</td></tr>
<tr><td>2011</td><td>ReLU helps to train deep networks</td><td>Bengio and others</td></tr>
<tr><td>2012</td><td>AlexNet wins the ImageNet competition clearly: the start of the boom</td><td>Krizhevsky, Sutskever, Hinton</td></tr>
<tr><td>2014</td><td>GANs create realistic images</td><td>Goodfellow</td></tr>
<tr><td>2016</td><td>AlphaGo beats a world champion in Go</td><td>DeepMind</td></tr>
<tr><td>2017</td><td>Transformer: "Attention Is All You Need"</td><td>Vaswani and others</td></tr>
<tr><td>2020–2023</td><td>GPT-3 (2020), ChatGPT (2022), GPT-4 (2023)</td><td>OpenAI</td></tr>
</table></div>
<p>Between the good times there were two "AI winters": people expected too much, the results were disappointing, and money for research disappeared.</p>

<h2>From brain cell to artificial neuron</h2>
<p>A <b>biological neuron</b> receives electrical signals through its dendrites. If enough signals arrive in a short time, it sends its own signal along the axon. At the end of the axon, synapses pass it to other neurons.</p>
<p>The <b>artificial neuron</b> copies this idea with simple maths:</p>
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
<li><b>Inhibitory</b> inputs (they block the neuron): if only one of them is 1, the output is 0, no matter what the others say.</li>
</ul>
<p>If nothing blocks the neuron, it compares the sum with a <b>threshold</b> $\Theta$ (the Greek letter theta):</p>
$$y = \begin{cases}1 & \text{if } x_1 + x_2 + \dots + x_n \ge \Theta \text{ and no inhibitory input is } 1\\0 & \text{otherwise}\end{cases}$$
<div class="table"><table>
<tr><th>Gate</th><th>Inputs</th><th>Threshold</th><th>Why it works</th></tr>
<tr><td>AND</td><td>$x_1, x_2$ excitatory</td><td>$\Theta = 2$</td><td>only 1 + 1 reaches 2</td></tr>
<tr><td>OR</td><td>$x_1, x_2$ excitatory</td><td>$\Theta = 1$</td><td>one input is enough</td></tr>
<tr><td>NOT</td><td>$x_1$ inhibitory</td><td>$\Theta = 0$</td><td>$x_1 = 0$: the sum 0 reaches 0, output 1. $x_1 = 1$: blocked, output 0</td></tr>
</table></div>
<div class="box"><b>Worked example: an alarm</b><p>Three sensors watch a house. The alarm should ring if at least two of them react: $\Theta = 2$. The owner has a key switch. It is an inhibitory input.</p><p>Sensors $(1,1,0)$, key 0: sum $2 \ge 2$, so the alarm rings (1).<br>Sensors $(1,1,1)$, key 1: the sum is 3, but the key blocks. Output 0.</p></div>
<h3>From the threshold to the bias</h3>
<p>"Sum at least $\Theta$" is the same as "sum minus $\Theta$ at least 0". So a perceptron uses the bias $b = -\Theta$. New are the <b>weights</b>, which can be learned: $y = 1$ if $w_1x_1 + w_2x_2 + b \ge 0$.</p>

<h2>The XOR problem</h2>
<p>For two inputs, $w_1x_1 + w_2x_2 + b = 0$ is a <b>straight line</b>. The neuron says 1 on one side and 0 on the other side. Problems that can be solved with one straight line are called <b>linearly separable</b>.</p>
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
<div class="box keep"><b>Remember</b><p>One neuron can only draw one straight border. Several layers can combine borders. This is the reason for "deep" networks, and <a href="#/l/05">lecture 05</a> shows how they learn.</p></div>

<h2>Free books</h2>
<p>All three are free to read online: <a href="https://d2l.ai" target="_blank" rel="noopener">Dive into Deep Learning</a> (with code), <a href="https://udlbook.github.io/udlbook/" target="_blank" rel="noopener">Understanding Deep Learning</a> (with many pictures) and <a href="https://www.deeplearningbook.org" target="_blank" rel="noopener">Deep Learning</a> by Goodfellow, Bengio and Courville (more theory).</p>`,
  practice: [
    { q: String.raw`<p>A neuron has $w_1 = 1$, $w_2 = 1$, $b = -1.5$ and a step activation (output 1 if $z \ge 0$, else 0). Inputs are only 0 or 1. Calculate the output for all four input pairs. Which logical operation is it?</p>`, hints: ['Make a table with (0,0), (0,1), (1,0), (1,1) and calculate z for each.'], a: String.raw`<p>$z$ is −1.5, −0.5, −0.5 and 0.5. The outputs are 0, 0, 0, 1. Only (1,1) gives 1, so this neuron calculates <b>AND</b>.</p>` },
    { q: String.raw`<p>Change only the bias of the neuron above, so that it calculates <b>OR</b>.</p>`, hints: ['OR must give 1 as soon as one input is 1. So z must be at least 0 when the sum is 1, and below 0 when the sum is 0.'], a: String.raw`<p>For example $b = -0.5$. Then $z$ is −0.5, 0.5, 0.5, 1.5 and the outputs are 0, 1, 1, 1. Every bias with $-1 \le b < 0$ works.</p>` },
    { q: String.raw`<p>Build a McCulloch–Pitts neuron for "$x_1$ <b>and not</b> $x_2$". Which input is inhibitory, and what is $\Theta$? Check all four input pairs.</p>`, hints: ['x₂ must be able to block the neuron.', 'If x₂ is 0, the neuron should simply answer x₁.'], a: String.raw`<p>$x_2$ is inhibitory, $x_1$ is excitatory, $\Theta = 1$. $(0,0)$: sum 0, output 0. $(0,1)$: blocked, 0. $(1,0)$: sum 1, output 1. $(1,1)$: blocked, 0. ✓</p>` },
    { q: String.raw`<p><b>XNOR</b> is the opposite of XOR: 1 if both inputs are equal. Is it linearly separable? Build it with two hidden step neurons and one output step neuron.</p>`, hints: ['"Both equal" means: both are 1, or both are 0.', 'AND finds "both 1". NOR (−x₁ − x₂ + 0.5 ≥ 0) finds "both 0".'], a: String.raw`<p>No, the two 1-points $(0,0)$ and $(1,1)$ lie in opposite corners again. $h_1$ (AND): $x_1+x_2-1.5\ge0$. $h_2$ (NOR): $-x_1-x_2+0.5\ge0$. Output (OR): $h_1+h_2-0.5\ge0$. Results for (0,0), (0,1), (1,0), (1,1): 1, 0, 0, 1 ✓</p>` },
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
  ],
});

DL.lesson({
  id: '02', part: 'Foundations', title: 'Machine learning basics', what: 'Types of learning, classic models, metrics, overfitting', mins: 65,
  slides: 'DEL-02-Machine-Learning, pages 4–91',
  body: String.raw`
<h2>What does "learning" mean?</h2>
<p>In <b>classic programming</b> you write the function: input goes in, your rules create the output. In <b>machine learning</b> you give examples, and the computer finds the function.</p>
<p>Tom Mitchell's definition (1998) uses three letters. A program learns from <b>experience E</b>, for a <b>task T</b>, measured by <b>performance P</b>, if its performance at T gets better with E.</p>
<div class="box"><b>Example</b><p>Spam filter: T = sort emails, E = emails already marked as spam or not spam, P = percentage of correctly sorted emails.</p></div>

<h2>Four ways to learn</h2>
<div class="table"><table>
<tr><th>Type</th><th>What the data looks like</th><th>Example</th></tr>
<tr><td><b>Supervised</b></td><td>Every sample has a label (the correct answer)</td><td>Photos labelled "cat" or "dog"; flat size with rent</td></tr>
<tr><td><b>Unsupervised</b></td><td>No labels. Find groups or structure</td><td>Clustering customers into similar groups</td></tr>
<tr><td><b>Semi-supervised</b></td><td>A few labels, very many samples without labels</td><td>Pretrain on all images, then fine-tune on the labelled ones</td></tr>
<tr><td><b>Reinforcement</b></td><td>No fixed data. An agent acts and gets rewards</td><td>AlphaGo learning to play Go</td></tr>
</table></div>
<p>A good <b>cluster</b> has samples that are close to each other and far from other clusters. In exam words: small intra-cluster distance, large inter-cluster distance.</p>

<h2>The machine learning pipeline</h2>
<ol>
<li><b>Data acquisition:</b> record images, sound or sensor values.</li>
<li><b>Preprocessing:</b> clean, split, scale.</li>
<li><b>Feature extraction:</b> turn each sample into a short list of useful numbers.</li>
<li><b>Training or classification:</b> learn the model, then use it on new data.</li>
</ol>
<p>Deep learning joins steps 3 and 4: the network learns the features itself.</p>
<h3>Scaling the data</h3>
<p>If one feature goes from 0 to 1 and another from 0 to 10,000, the big one wins every comparison. Scaling fixes that.</p>
$$\text{min-max: } x' = \frac{x - x_{\min}}{x_{\max} - x_{\min}} \qquad \text{z-score: } x' = \frac{x-\mu}{\sigma}$$
<div class="box"><b>Example</b><p>Ages 20, 30, 60. Min-max for 30: $\frac{30-20}{60-20} = 0.25$.</p></div>
<p><b>Log scaling</b> $x' = \log(x)$ helps when a few values are extremely large. Incomes of 1,000, 10,000 and 1,000,000 become 3, 4 and 6 (with $\log_{10}$). Now the richest person does not press all others together.</p>
<p>Calculate $\mu$, $\sigma$, $x_{\min}$ and $x_{\max}$ only from the <b>training data</b> and use the same numbers for the test data.</p>
<h3>Other preprocessing steps</h3>
<ul>
<li><b>Cleaning:</b> remove noise, wrong values and duplicates, and decide what to do with missing values.</li>
<li><b>Compression:</b> make the data smaller, for example with fewer features or lower image resolution.</li>
<li><b>Augmentation:</b> create changed copies, for example rotated images (<a href="#/l/07-2">lecture 07-2</a>).</li>
</ul>

<h2>Classic models in one minute each</h2>
<h3>Linear regression</h3><p>Draws the line (or plane) with the smallest squared error through the data and predicts a number. <a href="#/l/04-1">Lecture 04-1</a> explains it.</p>
<h3>Decision tree</h3><p>Asks yes/no questions one after another. It chooses the question that separates the classes best (information gain, measured with Gini or entropy). It is <b>greedy</b>: at each step it takes the best question now and never goes back, so the whole tree is perhaps not the best one. Easy to understand, but it overfits quickly and small data changes can create a different tree.</p>
<p>A tree can also predict numbers (<b>regression tree</b>). Then each leaf answers with the average of its training samples, and a question is good if it makes the squared error in the two groups small.</p>
<div class="box"><b>Worked example: is this question good?</b><p>A node has 6 cats and 4 dogs. Gini $= 1 - 0.6^2 - 0.4^2 = 0.48$. (0 means: only one class, perfectly clean.)</p><p>The question "Does it bark?" gives two groups: 5 cats + 1 dog, and 1 cat + 3 dogs.<br>Gini left: $1 - (\frac56)^2 - (\frac16)^2 = 0.278$. Gini right: $1 - (\frac14)^2 - (\frac34)^2 = 0.375$.<br>Weighted by size: $0.6\cdot0.278 + 0.4\cdot0.375 = 0.317$.</p><p>The gain is $0.48 - 0.317 = 0.163$. The tree compares all questions and takes the one with the largest gain.</p></div>
<h3>k-nearest neighbours (k-NN)</h3><p>Looks at the $k$ closest training samples and takes the majority vote (for regression: the average).</p>
<div class="table"><table><tr><th>Good</th><th>Bad</th></tr>
<tr><td>very simple, no training phase</td><td>must keep all the data and is slow when used</td></tr>
<tr><td>borders of any shape</td><td>features must be scaled, bad with many features</td></tr>
<tr><td>new data can be added at any time</td><td>you must choose $k$: too small overfits, too large underfits</td></tr></table></div>
<h3>Logistic regression</h3><p>A weighted sum followed by the sigmoid function, which gives a probability. The name says "regression", but it is used for <b>classification</b>. It is one single neuron, and its border between classes is a straight line. It is fast and its weights are easy to explain. <a href="#/l/04-1">Lecture 04-1</a> explains it.</p>
<h3>Support vector machine (SVM)</h3><p>Looks for the border with the <b>largest margin</b> (the widest empty street) between the classes. The points at the edge of the street are the <b>support vectors</b>. Only they decide where the border is.</p>
<ul><li><b>Hard margin:</b> no point may be inside the street or on the wrong side. Works only if the classes are perfectly separable, and one outlier can spoil it.</li><li><b>Soft margin:</b> some mistakes are allowed, but each one costs a penalty.</li></ul>
<p>The <b>kernel trick</b> works as if the data was moved to a higher dimension, where a straight border is enough.</p>
<h3>Ensembles: "together we are stronger"</h3>
<ul>
<li><b>Bagging:</b> train many models on different random parts of the data, in parallel, then vote or average.</li>
<li><b>Boosting:</b> train models one after another. Each new model corrects the mistakes of the ones before.</li>
<li><b>Stacking:</b> train different kinds of models. Another model learns how to combine their answers.</li>
</ul>
<h3>Parametric or non-parametric?</h3>
<p>A <b>parametric</b> model has a fixed number of parameters, no matter how much data you have: linear regression, logistic regression, neural networks. A <b>non-parametric</b> model grows with the data: k-NN, decision trees.</p>

<h2>How good is my classifier?</h2>
<p>Compare the prediction with the truth. For two classes there are four cases:</p>
<ul>
<li><b>TP</b> (true positive): the model says yes, and it is yes.</li>
<li><b>FP</b> (false positive): the model says yes, but it is no. A false alarm.</li>
<li><b>FN</b> (false negative): the model says no, but it is yes. A missed case.</li>
<li><b>TN</b> (true negative): the model says no, and it is no.</li>
</ul>
$$\text{Accuracy} = \frac{TP+TN}{\text{all}} \quad \text{Precision} = \frac{TP}{TP+FP} \quad \text{Recall} = \frac{TP}{TP+FN}$$
$$F_1 = 2\cdot\frac{\text{Precision}\cdot\text{Recall}}{\text{Precision}+\text{Recall}} \quad \text{FPR} = \frac{FP}{FP+TN} \quad \text{Specificity} = \frac{TN}{TN+FP}$$
<div class="box easy"><b>In plain words</b><p><b>Precision:</b> when the model says "yes", how often is it right?<br><b>Recall:</b> of all real "yes" cases, how many did it find?</p></div>
<div class="box"><b>Worked example: a test for an illness</b>
<p>100 people, 12 are ill. The test finds 8 of them (TP = 8, FN = 4) and wrongly alarms 2 healthy people (FP = 2, TN = 86).</p>
<p>Accuracy = 94/100 = <b>0.94</b>. Precision = 8/10 = <b>0.80</b>. Recall = 8/12 = <b>0.67</b>. F1 = <b>0.73</b>.</p>
<p>94% sounds great, but the test misses every third ill person.</p></div>
<div class="box trap"><b>Common mistake: trusting accuracy</b><p>If 99 of 100 people are healthy, a model that always says "healthy" has 99% accuracy and is useless. With unbalanced classes, look at precision, recall and F1.</p></div>
<figure class="widget" data-widget="confusion"></figure>
<h3>Two curves for all thresholds</h3>
<p>The <b>ROC curve</b> shows recall against the false positive rate for every threshold. The area under it (<b>AUC</b>) is 1 for a perfect model and 0.5 for guessing. Its two ends are always the same:</p>
<ul><li>Highest threshold: the model never says yes. Recall = 0 and FPR = 0, the point $(0,0)$.</li><li>Lowest threshold: the model always says yes. Recall = 1 and FPR = 1, the point $(1,1)$.</li></ul>
<p>The <b>precision-recall curve</b> shows precision against recall. The best point is the top right corner. The area under it is called <b>AU-PRC</b>. Guessing gives about the share of positives: with 5% ill people, a guessing model has an AU-PRC of only 0.05.</p>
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
<ol><li><b>Evaluation:</b> how good is this one model on new data?</li><li><b>Parameter search:</b> which hyperparameters are best? Try each setting with cross-validation and take the winner. Then you still need a separate test set for an honest final number.</li></ol>

<h2>The curse of dimensionality</h2>
<p>With more features, the space grows extremely fast and your data gets lost in it. Suppose you want to cover 20% of the space:</p>
<ul><li>1 feature: you need 20% of its range.</li><li>2 features: $0.2^{1/2} \approx 45\%$ of each range.</li><li>3 features: $0.2^{1/3} \approx 58\%$ of each range.</li></ul>
<p>In very high dimensions all points are almost equally far from each other, so distances (as in k-NN) lose their meaning. For random data, with $d$ features:</p>
$$\frac{\text{dist}_{\max} - \text{dist}_{\min}}{\text{dist}_{\min}} \;\longrightarrow\; 0 \quad\text{for } d\to\infty$$
<p>Also, almost all of the space is in the <b>corners</b>. A square has $2^2 = 4$ corners, a cube has $2^3 = 8$, and with 8 features there are $2^8 = 256$ corners. A ball that just fits inside fills 79% of the square, but only 1.6% of the space with 8 features. So nearly every sample sits somewhere in a corner, far from the others.</p>
<p>You need much more data, and overfitting becomes easier.</p>
<p><b>PCA</b> (principal component analysis) reduces dimensions: centre the data, calculate the covariance matrix, find its eigenvectors, keep the ones with the largest eigenvalues, and project the data onto them.</p>`,
  practice: [
    { q: '<p>A model gives TP = 30, FP = 10, FN = 20, TN = 40. Calculate accuracy, precision, recall, F1 and the false positive rate.</p>', hints: ['All samples together: 100.', 'Precision uses the "model says yes" cases. Recall uses the "really yes" cases.'], a: '<p>Accuracy = 70/100 = 0.70. Precision = 30/40 = 0.75. Recall = 30/50 = 0.60. F1 = 2·0.75·0.60/1.35 = 0.67. FPR = 10/50 = 0.20.</p>' },
    { q: '<p>For each case, say whether precision or recall is more important: (a) a cancer screening test, (b) a spam filter that deletes emails.</p>', hints: ['Which mistake hurts more: a false alarm or a missed case?'], a: '<p>(a) <b>Recall</b>. A missed illness is dangerous, and a false alarm can be checked again. (b) <b>Precision</b>. Deleting an important email is worse than seeing one spam email.</p>' },
    { q: '<p>Training accuracy is 99%, validation accuracy is 71%. What is the problem, and what can you do? Name three things.</p>', hints: ['The gap between the two numbers is the clue.'], a: '<p>Overfitting (high variance). Possible answers: more training data, data augmentation, a smaller model, L2 regularisation, dropout, early stopping.</p>' },
    { q: '<p>Truth in rows, prediction in columns, classes A, B, C:</p><div class="table"><table><tr><th></th><th>A</th><th>B</th><th>C</th></tr><tr><th>A</th><td>18</td><td>2</td><td>0</td></tr><tr><th>B</th><td>4</td><td>24</td><td>2</td></tr><tr><th>C</th><td>3</td><td>4</td><td>43</td></tr></table></div><p>Calculate the accuracy, and precision and recall for class B.</p>', hints: ['All samples together: 100.', 'Recall uses the row of B, precision uses the column of B.'], a: '<p>Accuracy = (18 + 24 + 43)/100 = 0.85. Recall of B = 24/(4 + 24 + 2) = 0.80. Precision of B = 24/(2 + 24 + 4) = 0.80.</p>' },
    { q: '<p>You have 500 samples and test 4 values of a hyperparameter with 5-fold cross-validation. How many trainings do you need? How many samples are used for training in each one?</p>', hints: ['Each value needs one training for each fold.'], a: '<p>4 · 5 = 20 trainings. In each one, 4 of 5 parts are for training: 400 samples, and 100 for checking.</p>' },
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
  ],
});
