DL.lesson({
  id: '04-1', part: 'Training a model', title: 'Linear and logistic regression', what: 'Loss functions, gradient descent, sigmoid, yes/no decisions', mins: 60,
  slides: 'DEL-04-1-Train-Parametric-ML-Models, pages 3–26',
  body: String.raw`
<h2>The recipe for every model</h2>
<p>Linear regression and a huge language model are trained with the same four ingredients:</p>
<ol>
<li><b>Training data:</b> $m$ pairs $(x^{(i)}, y^{(i)})$. The small $(i)$ is the number of the sample, not a power.</li>
<li><b>Weights</b> $\theta$: the numbers we want to find.</li>
<li><b>Model function</b> $\hat y = f_\theta(x)$: makes a prediction.</li>
<li><b>Loss function</b> $L(\theta)$: one number that says how wrong the model is.</li>
</ol>
<div class="box easy"><b>In plain words</b><p>Training means: turn the knobs $\theta$ until the loss is as small as possible.</p></div>

<h2>Linear regression: predict a number</h2>
$$\hat y = \theta_0 + \theta_1x_1 + \dots + \theta_px_p = \theta^Tx \quad (\text{with } x_0 = 1)$$
<p>Example: rent = 150 + 10 · size. Here $\theta_0 = 150$ € is the start value and $\theta_1 = 10$ € is the price per m². We add $x_0 = 1$ so that $\theta_0$ fits into the same formula.</p>
<p>The loss is the average squared error (with an extra ½, which makes the derivative nicer). The slides call it the <b>least squares error functional</b>. "Functional" is only another word for the loss function here:</p>
$$L(\theta) = \frac{1}{2m}\sum_{i=1}^m\left(\hat y^{(i)} - y^{(i)}\right)^2 = \frac{1}{2m}(X\theta-y)^T(X\theta-y)$$
<p>The right side is <b>vectorised</b>: $X$ holds one sample in each row, so $X\theta$ calculates all predictions at once. This is much faster on a computer than a loop.</p>
<figure class="widget" data-widget="linreg"></figure>
<div class="table"><table>
<tr><th></th><th>One sample</th><th>A whole batch of $m$ samples</th></tr>
<tr><td>Input</td><td>$x$: $(p+1)\times1$</td><td>$X$: $m\times(p+1)$, one sample in each <b>row</b></td></tr>
<tr><td>Prediction</td><td>$\hat y = \theta^Tx$: one number</td><td>$\hat y = X\theta$: $m$ numbers</td></tr>
</table></div>
<p>The "+1" is the column of ones for the bias. A larger batch is faster per sample but needs more memory, so in practice you choose a batch size in the middle.</p>
<p>And this is the gradient, the direction in which the loss grows:</p>
$$\nabla L(\theta) = \frac1m X^T(X\theta - y)$$
<details><summary>Why is the sum of squares the same as $(X\theta-y)^T(X\theta-y)$?</summary>
<p><b>1.</b> Write all errors in one column: $e = X\theta-y$, with $e^{(i)} = \theta^Tx^{(i)}-y^{(i)}$.</p>
<p><b>2.</b> A row times a column multiplies number by number and adds up. So $e^Te = \sum_i\big(e^{(i)}\big)^2$. Example: $e = (2,-1,3)^T$ gives $e^Te = 4+1+9 = 14$.</p>
<p><b>3.</b> Put $e$ back in: $L = \frac1{2m}e^Te = \frac1{2m}(X\theta-y)^T(X\theta-y)$. The shapes are $(1\times m)(m\times1) = 1\times1$: one number ✓</p></details>
<details><summary>From the sum to the matrix, step by step</summary>
<p><b>1.</b> Derive the loss for one weight $\theta_j$ with the chain rule. The 2 from the square cancels the ½:</p>
$$\frac{\partial L}{\partial\theta_j} = \frac1m\sum_{i=1}^m\underbrace{(\hat y^{(i)}-y^{(i)})}_{e^{(i)}}\,x_j^{(i)}$$
<p><b>2.</b> Collect all predictions. With $n = p+1$ weights, $\hat y = X\theta$ has the shape $(m\times n)(n\times1) = m\times1$. All errors together are $e = X\theta-y$.</p>
<p><b>3.</b> The sum over $i$ is column $j$ of $X$ times the vector $e$. Column $j$ of $X$ is row $j$ of $X^T$. So all weights together are $\frac1mX^Te$, with the shape $(n\times m)(m\times1) = n\times1$: one number for each weight ✓</p></details>
<h3>Why is there only one valley?</h3>
<p>Derive once more: the Hessian is $H = \frac1mX^TX$. For every vector $v$: $v^THv = \frac1m\|Xv\|_2^2 \ge 0$. So $H$ is positive semidefinite, and the loss is <b>convex</b>.</p>
<h3>Direct solution: the normal equations</h3>
<p>Set the gradient to 0 and solve: $X^TX\,\hat\theta = X^Ty$, so $\hat\theta = (X^TX)^{-1}X^Ty$. This works if the columns of $X$ are linearly independent. Then the loss is strictly convex and this is the only global minimum.</p>
<div class="box"><b>Worked example</b><p>Three points: $(1,2), (2,3), (3,5)$.</p>
$$X = \begin{pmatrix}1&1\\1&2\\1&3\end{pmatrix},\quad X^TX = \begin{pmatrix}3&6\\6&14\end{pmatrix},\quad X^Ty = \begin{pmatrix}10\\23\end{pmatrix}$$
<p>We solve $3\theta_0 + 6\theta_1 = 10$ and $6\theta_0 + 14\theta_1 = 23$. Two times the first equation subtracted from the second: $2\theta_1 = 3$. So $\theta_1 = 1.5$ and $\theta_0 = \frac13$. The line is $\hat y = 0.33 + 1.5x$.</p></div>

<h2>Gradient descent: walk downhill</h2>
<p>For most models there is no direct solution. Then we walk downhill in small steps. This is called <b>gradient descent</b> or the <b>gradient method</b>:</p>
$$\theta^{(k)} = \theta^{(k-1)} - \alpha\,\nabla L\big(\theta^{(k-1)}\big)$$
<p>$\alpha$ is the <b>learning rate</b>, the size of the step. (The slides sometimes call it $\eta$. It is the same thing.) For linear regression the full rule is $\theta^{(k)} = \theta^{(k-1)} - \frac{\alpha}{m}\left(X^TX\,\theta^{(k-1)} - X^Ty\right)$.</p>
<p>The small $(k)$ on top counts the <b>steps</b>. The small number below, as in $\theta_0$ and $\theta_1$, says <b>which weight</b> it is.</p>
<p>Three things happen again and again:</p>
<ol><li>Calculate the gradient. It points uphill.</li><li>Turn around: take the <b>negative</b> gradient.</li><li>Take a step of size $\alpha$ in this direction.</li></ol>
<div class="box easy"><b>In plain words</b><p>You stand on a mountain in thick fog. You feel with your feet where it goes down, take a step, and repeat. When the ground is flat, you stop.</p></div>
<figure class="widget" data-widget="descent"></figure>
<p>Try these three learning rates with the convex bowl: <b>0.02</b> (very slow), <b>0.5</b> (good), <b>2.1</b> (explodes). Then set the learning rate back to <b>0.1</b>, choose the shape with two valleys, and start at 3 and at −3. You end in two different valleys: the start point decides.</p>
<div class="box"><b>Worked example: two steps by hand</b><p>Data $(1,2),(2,4),(3,6)$, start $\theta = (0,0)$, $\alpha = 0.1$.</p>
<p><b>Step 1.</b> All predictions are 0, so the errors $\hat y - y$ are $-2,-4,-6$. Loss $= \frac{4+16+36}{6} = 9.33$.<br>
Gradient for $\theta_0$: average error $= -4$. Gradient for $\theta_1$: average of error · x $= \frac{-2-8-18}{3} = -9.33$.<br>
New weights: $\theta_0 = 0 + 0.4 = 0.4$ and $\theta_1 = 0 + 0.933 = 0.933$.</p>
<p><b>Step 2.</b> The loss is now only 1.88, and the weights become $(0.573,\ 1.351)$. It moves towards the perfect line $\hat y = 2x$.</p></div>
<p><b>When do we stop?</b> After a fixed number of steps, or when the updates become very small, for example $\|\theta^{(k)}-\theta^{(k-1)}\| < 10^{-6}$.</p>
<p><b>How do I find a good learning rate?</b> Often you can only try. Too small: many steps, slow. Too large: you jump over the minimum from side to side, or even away from it. Remember also that a loss that is <b>not convex</b> can have many local minima, so the start point matters.</p>
<details><summary>Good to know: Newton's method</summary><p>Gradient descent uses only the slope. <b>Newton's method</b> also uses the bend: $\theta^{(k)} = \theta^{(k-1)} - H^{-1}\nabla L\big(\theta^{(k-1)}\big)$. Example: $f(x) = (x-3)^2$, start at 5. Slope 4, bend 2, so the new point is $5 - \frac42 = 3$: the minimum in one step.</p><p>It needs few steps, but each step is expensive. With $n$ weights the Hessian has $n^2$ numbers. For one million weights that is $10^{12}$. So it is not used for deep networks.</p></details>

<h2>Logistic regression: yes or no</h2>
<p>Now $y$ is 0 or 1. We want a <b>probability</b>. So we put the weighted sum into the sigmoid function, which presses every number between 0 and 1:</p>
$$\hat y = \sigma(z) = \frac{1}{1+e^{-z}}, \qquad z = \theta^Tx$$
<div class="table"><table><tr><th>$z$</th><td>−2</td><td>−1</td><td>0</td><td>1</td><td>2</td></tr><tr><th>$\sigma(z)$</th><td>0.12</td><td>0.27</td><td>0.50</td><td>0.73</td><td>0.88</td></tr></table></div>
<p>Useful fact: $1-\sigma(z) = \sigma(-z)$. You can see it in the table: 0.88 + 0.12 = 1.</p>
<p><b>Decision:</b> say class 1 if $\hat y \ge 0.5$. That is the same as $z \ge 0$. And $z = 0$ is a straight line, so logistic regression has a <b>linear decision boundary</b>. It is a neural network with one single neuron.</p>
<figure class="widget" data-widget="logreg"></figure>
<p>The limit does not have to be 0.5. For a dangerous illness you could say "positive" already at $\hat y \ge 0.2$, because a missed case is worse than a false alarm. The model stays the same, only the decision changes.</p>
<ul><li><b>Lower limit:</b> more samples become class 1. Fewer real cases are missed (higher recall), but there are more false alarms (usually lower precision).</li><li><b>Higher limit:</b> the other way round.</li></ul>
<p>The border stays a straight line, it only moves. $\hat y \ge t$ is the same as $z \ge \ln\frac{t}{1-t}$. For $t = 0.2$ this is $z \ge -1.39$, and for $t = 0.9$ it is $z \ge 2.20$.</p>
<h3>The loss: binary cross-entropy (log loss)</h3>
$$L(\theta) = -\frac1m\sum_{i=1}^m\Big[y^{(i)}\log\hat y^{(i)} + (1-y^{(i)})\log(1-\hat y^{(i)})\Big]$$
<p>This loss is also called <b>log loss</b>. Sometimes it is written without $\frac1m$, as a sum instead of an average. The best $\theta$ is the same.</p>
<p>In this course $\log$ always means the <b>natural logarithm</b> $\ln$ (the button "ln" on the calculator, not "log").</p>
<p>It looks difficult, but only one part is active for each sample. If $y=1$, the loss is $-\log\hat y$. If $y=0$, it is $-\log(1-\hat y)$.</p>
<div class="box"><b>Worked example: being wrong is expensive</b><p>The truth is $y = 1$.</p><ul><li>The model says 0.9: loss $= -\ln 0.9 = 0.11$. Good.</li><li>The model says 0.5: loss $= 0.69$.</li><li>The model says 0.01: loss $= 4.61$. Very sure and very wrong, so a big penalty.</li></ul></div>
<div class="box trap"><b>Typical exam question: why not the squared error?</b><p>Together with the sigmoid, the squared error is <b>not convex</b>: it can have flat areas and local minima. Cross-entropy with the sigmoid is convex, so there are no wrong valleys.</p></div>
<p><b>Vectorised</b>, with $\hat y = \sigma(X\theta)$ for all $m$ samples at once:</p>
$$L(\theta) = -\frac1m\Big[y^T\log\hat y + (1-y)^T\log(1-\hat y)\Big]$$
<p>The sigmoid and the logarithm work on every number of the vector separately (<b>elementwise</b>). The row $y^T$ times the column $\log\hat y$ replaces the sum.</p>
<h3>Why not simply use the accuracy as loss?</h3>
<p>Because the accuracy sees only right or wrong. It does not see <b>how sure</b> the model is. And it moves in jumps, so its slope is 0 almost everywhere and gradient descent has nothing to follow.</p>
<div class="box"><b>Worked example: two models, same accuracy</b>
<div class="table"><table><tr><th>Truth</th><th>Model A says</th><th></th><th>Model B says</th><th></th></tr>
<tr><td>1</td><td>0.90</td><td>✓</td><td>0.60</td><td>✓</td></tr>
<tr><td>1</td><td>0.40</td><td>✗ almost</td><td>0.05</td><td>✗ very sure, very wrong</td></tr>
<tr><td>0</td><td>0.20</td><td>✓</td><td>0.45</td><td>✓ just</td></tr></table></div>
<p>Both have 2 of 3 correct, so an accuracy of 67%. But A is clearly the better model.</p>
<p>Cross-entropy A: $\frac{-\ln0.9-\ln0.4-\ln0.8}{3} = \mathbf{0.41}$. &nbsp; B: $\frac{-\ln0.6-\ln0.05-\ln0.55}{3} = \mathbf{1.37}$.<br>
Mean squared error A: $\frac{0.01+0.36+0.04}{3} = 0.14$. &nbsp; B: $\frac{0.16+0.90+0.20}{3} = 0.42$.</p>
<p>Both losses see the difference. But cross-entropy punishes the "very sure and very wrong" answer much harder.</p></div>
<h3>Where does the log loss come from?</h3>
<p>From <b>maximum likelihood</b>. The question is: how probable are the true labels, if our model is right? For one sample this is $\hat y$ if $y = 1$, and $1-\hat y$ if $y = 0$. In one formula: $\hat y^{\,y}(1-\hat y)^{1-y}$. Multiply this for all samples and you get the <b>likelihood</b>. We want the $\theta$ that makes it as large as possible.</p>
<p>A long product is difficult to work with. The logarithm turns it into a sum. A minus sign turns "as large as possible" into "as small as possible". The result is the log loss. So the smallest log loss gives the largest likelihood.</p>
<p>Check it with model A: $0.9\cdot0.4\cdot0.8 = 0.288$ and $\frac{-\ln 0.288}{3} = 0.41$. This is the same number as above.</p>
<h3>Cross-entropy also learns faster</h3>
<p>Look at the slope for the score $z$, with $y = 1$ and a very wrong $\hat y = 0.01$:</p>
<ul><li>Cross-entropy: $\hat y - y = -0.99$. A strong push.</li><li>Squared error $\frac12(\hat y-y)^2$: $(\hat y-y)\cdot\hat y(1-\hat y) = -0.99\cdot0.0099 = -0.0098$. About 100 times weaker, because the sigmoid is flat there.</li></ul>
<p>You can also <b>draw</b> both losses for $y = 1$, with $\hat y$ from 0 to 1 on the horizontal axis:</p>
<div class="table"><table><tr><th>$\hat y$</th><th>$(\hat y-1)^2$</th><th>slope</th><th>$-\ln\hat y$</th><th>slope</th></tr>
<tr><td>near 0</td><td>near 1</td><td>−2</td><td>goes to $\infty$</td><td>goes to $-\infty$</td></tr>
<tr><td>0.1</td><td>0.81</td><td>−1.8</td><td>2.30</td><td>−10</td></tr>
<tr><td>0.5</td><td>0.25</td><td>−1</td><td>0.69</td><td>−2</td></tr>
<tr><td>1</td><td>0</td><td>0</td><td>0</td><td>−1</td></tr></table></div>
<p>The cross-entropy curve is higher and steeper everywhere. So even a small difference in probability costs more, and the gradient is larger.</p>
<figure class="widget" data-widget="losses"></figure>
<div class="box trap"><b>Sum or average? Read the formula in the task</b><p>Some tasks have $\frac1m$ or $\frac1{2m}$ in front of the loss. Others only have the sum $\sum_i$. The best weights are the same, but the numbers are not. If the loss has no $\frac1m$, the gradient has no $\frac1m$ either: $\nabla L = X^T(\sigma(X\theta)-y)$.</p><p>Example: the losses 0.2, 0.3 and 0.7 have the sum 1.2 and the average 0.4. Write down which one you use.</p></div>
<h3>The gradient has the same shape</h3>
$$\nabla L(\theta) = \frac1m X^T(\sigma(X\theta)-y)$$
<p>Prediction minus truth, times input: the same as in linear regression. But $\theta$ is now inside $\sigma$, so $\nabla L = 0$ is a non-linear system. There is <b>no direct solution</b>, and we need gradient descent.</p>
<details><summary>Show me the gradient step by step (good exam practice)</summary>
<p>Take one sample. The loss is a chain: $\theta \to z = \theta^Tx \to \hat y = \sigma(z) \to L = -\big[y\ln\hat y + (1-y)\ln(1-\hat y)\big]$. So we need three slopes:</p>
$$\frac{\partial L}{\partial\hat y} = -\frac{y}{\hat y}+\frac{1-y}{1-\hat y} = \frac{\hat y-y}{\hat y(1-\hat y)}, \qquad \frac{\partial\hat y}{\partial z} = \hat y(1-\hat y), \qquad \frac{\partial z}{\partial\theta} = x$$
<p>Multiply them. The ugly part $\hat y(1-\hat y)$ cancels:</p>
$$\frac{\partial L}{\partial\theta} = \frac{\hat y-y}{\hat y(1-\hat y)}\cdot\hat y(1-\hat y)\cdot x = (\hat y-y)\,x$$
<p>For $m$ samples, take the average: $\nabla L = \frac1m\sum_i(\hat y^{(i)}-y^{(i)})\,x^{(i)}$. In matrix form this is the formula above.</p></details>
<details><summary>Show me why this loss is convex</summary>
<p><b>1.</b> $f_1(z) = -\ln\sigma(z)$ has the second derivative $f_1''(z) = \sigma(z)(1-\sigma(z)) > 0$. So it is strictly convex. (You can calculate it in the practice of <a href="#/l/03">lecture 03</a>.)</p>
<p><b>2.</b> $f_2(z) = -\ln(1-\sigma(z)) = -\ln\sigma(-z)$ is the same curve in a mirror, so it has the same second derivative and is convex, too.</p>
<p><b>3.</b> $z = \theta^Tx$ is linear in $\theta$. A convex function with a linear function inside stays convex.</p>
<p><b>4.</b> $L$ is a sum of these terms, multiplied by numbers that are not negative ($y$ and $1-y$). A sum of convex functions is convex. ✓</p></details>
<div class="box"><b>Worked example: one sample</b><p>$x = (2,1)$, $w = (0.5, -0.25)$, $b = 0.25$, truth $y = 1$.</p><p>$z = 1 - 0.25 + 0.25 = 1$, so $\hat y = \sigma(1) = 0.731$. Loss $= -\ln 0.731 = 0.313$.</p><p>Error $\hat y - y = -0.269$. Gradient for $w$: $-0.269\cdot(2,1) = (-0.538, -0.269)$, for $b$: $-0.269$.</p></div>
<h2>In code</h2>
<pre><code>import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def train(X, y, lr=0.1, steps=1000):
    X = np.c_[np.ones(len(X)), X]          # add the column x0 = 1
    theta = np.zeros(X.shape[1])
    for _ in range(steps):
        y_hat = sigmoid(X @ theta)         # forward
        grad = X.T @ (y_hat - y) / len(y)  # gradient
        theta = theta - lr * grad          # update
    return theta

def loss(X, y, theta):
    X = np.c_[np.ones(len(X)), X]          # every function adds the ones itself
    y_hat = sigmoid(X @ theta)
    return -np.mean(y * np.log(y_hat) + (1 - y) * np.log(1 - y_hat))

def predict(X, theta, threshold=0.5):
    X = np.c_[np.ones(len(X)), X]          # the same column as in training
    return (sigmoid(X @ theta) >= threshold).astype(int)</code></pre>
<p>Read it like this: <code>@</code> is the matrix product, <code>*</code> multiplies number by number, <code>X.T</code> is $X^T$, and <code>np.exp</code> works on every number of an array at once. Scale the features first with the z-score $\frac{x-\mu}{s}$ (<code>StandardScaler</code> in scikit-learn). Here $\mu$ is the mean and $s$ is the standard deviation of the feature. Then one learning rate fits all weights.</p>
<div class="table"><table>
<tr><th></th><th>Linear regression</th><th>Logistic regression</th></tr>
<tr><td>Output</td><td>any number</td><td>probability from 0 to 1</td></tr>
<tr><td>Loss</td><td>squared error</td><td>binary cross-entropy</td></tr>
<tr><td>Convex?</td><td>yes</td><td>yes</td></tr>
<tr><td>Direct solution?</td><td>yes, normal equations</td><td>no, use gradient descent</td></tr>
</table></div>`,
  practice: [
    { q: String.raw`<p>$X$ has 200 samples and 5 features plus the column of ones. Give the shapes of $X$, $\theta$, $X\theta$, $y$ and $\nabla L$.</p>`, hints: ['One row for each sample.', 'The gradient always has the same shape as the weights.'], a: String.raw`<p>$X$: $200\times6$, $\theta$: $6\times1$, $X\theta$: $200\times1$, $y$: $200\times1$, $\nabla L = \frac1m X^T(\dots)$: $(6\times200)(200\times1) = 6\times1$.</p>` },
    { q: String.raw`<p>Logistic regression with $w = (1,-2)$ and $b = 0.5$. The sample is $x = (1.5, 0)$ with truth $y = 0$. Calculate $z$, $\hat y$, the predicted class and the loss. ($\sigma(2) = 0.881$)</p>`, hints: ['Only the second part of the cross-entropy is active, because y = 0.'], a: String.raw`<p>$z = 1.5 + 0 + 0.5 = 2$, $\hat y = 0.881$, predicted class 1 (wrong). Loss $= -\ln(1-0.881) = 2.13$.</p>` },
    { q: String.raw`<p>Your loss goes 5.0, 8.1, 14.7, 31.2 … during training. What is wrong and what do you change?</p>`, hints: ['Look at the "explodes" case in the animation above.'], a: '<p>The learning rate is too large. Every step jumps over the minimum and lands higher. Make the learning rate smaller, for example 10 times.</p>' },
    { q: String.raw`<p>Truth: 1, 0. Model A says 0.8 and 0.3. Model B says 0.55 and 0.45. Calculate accuracy and cross-entropy of both models (natural log). Which one is better?</p>`, hints: [String.raw`For $y=0$ the loss is $-\ln(1-\hat y)$.`], a: String.raw`<p>Both have accuracy 100%. A: $\frac{-\ln0.8-\ln0.7}{2} = \frac{0.223+0.357}{2} = 0.29$. B: $\frac{-\ln0.55-\ln0.55}{2} = 0.60$. A is better, because it is more sure about the correct answers.</p>` },
  ],
  quiz: [
    { q: 'What does the learning rate control?', o: ['The size of each update step', 'The number of samples', 'The number of weights', 'The shape of the loss function'], why: 'Too small is slow. Too large jumps over the minimum.' },
    { q: 'Why does logistic regression need an iterative method?', o: [String.raw`$\nabla L = 0$ is a non-linear system without a direct solution`, 'Its loss is not convex', 'It has no gradient', 'It has too few parameters'], why: 'The loss is convex. The problem is that θ is inside the sigmoid.' },
    { q: String.raw`Truth $y=1$, prediction $\hat y = 0.5$. What is the cross-entropy loss (natural log)?`, o: ['0.69', '0.5', '0.25', '1.0'], why: String.raw`$-\ln(0.5) = 0.693$.` },
    { q: 'What kind of decision boundary has logistic regression?', o: ['Linear', 'Circular', 'Any shape', 'It has none'], why: String.raw`The border is $\theta^Tx = 0$, a line, a plane or a hyperplane.` },
    { q: String.raw`$\sigma(-3)$ is the same as …`, o: [String.raw`$1-\sigma(3)$`, String.raw`$-\sigma(3)$`, String.raw`$\sigma(3)$`, String.raw`$1/\sigma(3)$`], why: String.raw`The rule is $1-\sigma(z) = \sigma(-z)$.` },
    { q: 'When do the normal equations have exactly one solution?', o: ['When the columns of X are linearly independent', 'Always', 'When the learning rate is small', 'When y contains only 0 and 1'], why: String.raw`Then $X^TX$ can be inverted.` },
    { q: 'What is the advantage of vectorised code?', o: ['It uses fast matrix operations of the hardware instead of loops', 'It needs no memory', 'It gives a better model', 'It avoids the learning rate'], why: 'The result is the same, only much faster. The price is more memory.' },
    { q: 'Two models have the same accuracy but a different cross-entropy. What does the lower loss mean?', o: ['Its probabilities are closer to the truth', 'It has fewer weights', 'It was trained with a larger learning rate', 'It has more correct answers'], why: 'The accuracy sees only right or wrong. The loss also sees how sure the model is.' },
    { q: 'Why does the squared error learn slowly together with a sigmoid when the model is very wrong?', o: ['The slope of the sigmoid is almost 0 there', 'The error is 0 there', 'The learning rate becomes negative', 'The squared error has no derivative'], why: String.raw`The gradient contains the factor $\hat y(1-\hat y)$. With cross-entropy this factor cancels.` },
    { q: String.raw`Which line of code calculates the gradient of logistic regression correctly?`, o: ['X.T @ (sigmoid(X @ theta) - y) / m', 'X @ (sigmoid(X @ theta) - y) / m', 'X.T * (y - sigmoid(X @ theta)) / m', 'sigmoid(X.T @ theta) - y'], why: String.raw`It is $\frac1mX^T(\sigma(X\theta)-y)$. Check the shapes: $(n\times m)(m\times1) = n\times1$.` },
  ],
  ask: [
    ['Which four things do you need to train a parametric model?', String.raw`Training data $(x^{(i)},y^{(i)})$, weights $\theta$, a model function $f_\theta(x)$, and a loss function $L(\theta)$. Training means: solve $\min_\theta L(\theta)$.`],
    ['Write the squared error of linear regression and its gradient in vectorised form.', String.raw`$L(\theta) = \frac{1}{2m}(X\theta-y)^T(X\theta-y)$ and $\nabla L(\theta) = \frac1m(X^TX\theta-X^Ty)$.`],
    ['What are the normal equations? When is their solution unique?', String.raw`$\nabla L=0$ gives $X^TX\theta = X^Ty$. If the columns of $X$ are linearly independent, $X^TX$ can be inverted and $\hat\theta = (X^TX)^{-1}X^Ty$ is the only solution. The Hessian $\frac1mX^TX$ is then positive definite, so it is the global minimum.`],
    ['Explain gradient descent. What happens if the learning rate is too small or too large?', String.raw`Start with some values $\theta^{(0)}$, often random, and repeat $\theta^{(k)} = \theta^{(k-1)}-\alpha\nabla L(\theta^{(k-1)})$ until the updates are tiny or a maximum number of steps is reached. Too small: very slow. Too large: it jumps over the minimum or diverges.`],
    ['Why does logistic regression use cross-entropy and not the squared error?', 'With the sigmoid, the squared error is not convex and its gradient is almost 0 when the model is very wrong. Cross-entropy is convex, punishes confident wrong answers strongly and gives a large gradient there.'],
    ['Why can logistic regression not be solved directly like linear regression?', String.raw`$\nabla L(\theta) = \frac1mX^T(\sigma(X\theta)-y) = 0$ is non-linear in $\theta$. So the minimum must be found step by step, for example with gradient descent.`],
    ['What is vectorisation, and what is its advantage?', String.raw`Calculate many samples at once with matrix operations ($\hat y = X\theta$) instead of a loop. It is much faster, because the hardware works in parallel. The price is more memory for large batches.`],
    ['In which sense is logistic regression a neural network?', String.raw`It is one single neuron: weighted sum $z=\theta^Tx$ plus the sigmoid as activation function. Therefore it can only draw a straight decision border.`],
  ],
});

DL.lesson({
  id: '04-2', part: 'Training a model', title: 'Softmax regression', what: 'More than two classes, one-hot labels, cross-entropy', mins: 45,
  slides: 'DEL-04-2-Train-Parametric-ML-Models, pages 3–22; exercise DEL-05 Part 4',
  body: String.raw`
<h2>Multi-class or multi-label?</h2>
<ul>
<li><b>Multi-class:</b> exactly one class is correct. The classes are <b>mutually exclusive</b>: one excludes the others. A photo shows a cat <b>or</b> a dog <b>or</b> a bird. The probabilities add up to 1. Use <b>softmax</b>.</li>
<li><b>Multi-label:</b> several labels can be correct. A film can be "comedy" <b>and</b> "romance". The probabilities do not have to add up to 1. Use one <b>sigmoid</b> for each label.</li>
</ul>
<h3>First idea: one versus rest</h3>
<p>Train one yes/no model for each class: "cat or not?", "dog or not?", and so on. This is called <b>one-versus-rest (OvR)</b> or one-versus-all (OvA). Then take the class with the highest probability. The word for this is <b>argmax</b>: argmax of $(0.2, 0.1, 0.7)$ is class 3.</p>
<p>It works, but 100 classes need 100 models. <b>Softmax regression</b> (also called <b>multinomial logistic regression</b>) needs only one model. It gives the probabilities of all classes at once: a vector with $P(y = j\mid x;\theta)$ for every class $j$. Read it as "the probability of class $j$ if we see the input $x$ and have the weights $\theta$".</p>

<h2>Softmax: scores become probabilities</h2>
<p>The model first calculates one score (<b>logit</b>) for each class, $z = W^Tx + b$. The scores can be any numbers. Softmax turns them into probabilities:</p>
$$\hat y_j = \text{softmax}(z)_j = \frac{e^{z_j}}{\sum_{k} e^{z_k}}$$
<ul><li>$e^{z}$ makes every score positive.</li><li>Dividing by the sum makes the total exactly 1.</li></ul>
<div class="box"><b>Worked example</b><p>Scores: cat 1, dog 2, bird 0.</p><p>$e^1 = 2.718,\; e^2 = 7.389,\; e^0 = 1$. The sum is $11.107$.</p>
<p>cat $= 2.718/11.107 = \mathbf{0.245}$, dog $= \mathbf{0.665}$, bird $= \mathbf{0.090}$. Sum = 1 ✓</p></div>
<figure class="widget" data-widget="softmax"></figure>
<h3>The whole model, with all numbers written out</h3>
<p>2 inputs and 3 classes. $W$ has one row for each input and one column for each class:</p>
$$\underbrace{\begin{pmatrix}z_1\\z_2\\z_3\end{pmatrix}}_{3\times1} = \underbrace{\begin{pmatrix}w_{11}&w_{21}\\w_{12}&w_{22}\\w_{13}&w_{23}\end{pmatrix}}_{W^T:\;3\times2}\underbrace{\begin{pmatrix}x_1\\x_2\end{pmatrix}}_{2\times1} + \underbrace{\begin{pmatrix}b_1\\b_2\\b_3\end{pmatrix}}_{3\times1}$$
<div class="box"><b>Worked example: from input to probability</b>
<p>$W = \begin{pmatrix}1&0&-1\\0.5&1&0\end{pmatrix}$, $\;b = (0,\,0.5,\,1)^T$, $\;x = (2,1)^T$.</p>
<p>$z_1 = 1\cdot2 + 0.5\cdot1 + 0 = 2.5$<br>$z_2 = 0\cdot2 + 1\cdot1 + 0.5 = 1.5$<br>$z_3 = -1\cdot2 + 0\cdot1 + 1 = -1$</p>
<p>Softmax: $(0.715,\; 0.263,\; 0.022)$. The model chooses class 1.</p></div>
<h3>Three properties</h3>
<ul>
<li>Every value is above 0 and below 1, and they add up to 1. (It would be exactly 0 only for a score of $-\infty$. The slides write $0 < \hat y_j \le 1$.)</li>
<li>The largest score gets the largest probability.</li>
<li><b>Adding the same number to all scores changes nothing:</b> softmax(1, 2, 0) = softmax(101, 102, 100). As a formula: $\text{softmax}(z) = \text{softmax}\big(z-\alpha\,(1,\dots,1)^T\big)$ for every number $\alpha$.</li>
</ul>
<div class="box trap"><b>Common mistake in code</b><p>$e^{1000}$ is too big for a computer. Because of the third property, you can subtract the largest score first. Then the largest exponent is 0 and nothing overflows.</p></div>
<pre><code>import numpy as np

def softmax(Z):                                   # Z: one sample per row
    E = np.exp(Z - Z.max(axis=1, keepdims=True))  # safe: largest exponent is 0
    return E / E.sum(axis=1, keepdims=True)</code></pre>
<p><code>axis=1</code> means: add along each row (over the classes). <code>keepdims=True</code> keeps the result as a column of shape $m\times1$. Without it you get only $m$ loose numbers, and the division would fail or divide the wrong way.</p>
<details><summary>Good to know: the log-sum-exp trick</summary><p>The loss needs $\ln\hat y_i$. If $\hat y_i$ is extremely small, the computer rounds it to 0, and $\ln 0$ is $-\infty$. So programs calculate the logarithm directly from the scores, with $m = \max_k z_k$:</p>$$\ln\hat y_i = z_i - m - \ln\sum_k e^{z_k-m}$$<p>PyTorch does this inside <code>nn.CrossEntropyLoss</code>. That is why you give it the <b>raw scores</b>. Do not put a softmax layer before it.</p></details>

<h2>One-hot labels</h2>
<p>The model gives a vector, so the label must be a vector too. It has a 1 at the correct class and 0 everywhere else:</p>
$$\text{cat} = \begin{pmatrix}1\\0\\0\end{pmatrix}\quad \text{dog} = \begin{pmatrix}0\\1\\0\end{pmatrix}\quad \text{bird} = \begin{pmatrix}0\\0\\1\end{pmatrix}$$
<p>Why not just use 1, 2, 3? Because then the model would think that "bird" is three times "cat", or that "dog" lies between them. That makes no sense.</p>

<h2>Cross-entropy loss</h2>
$$L = -\frac1m\sum_{i=1}^m\sum_{j=1}^q y_j^{(i)}\,\log\hat y_j^{(i)}$$
<p>All $y_j$ are 0 except for the true class. So for one sample it is simply <b>minus the log of the probability of the true class</b>.</p>
<div class="box"><b>Worked example, continued</b><p>The truth is "dog", so $L = -\ln 0.665 = 0.408$. If the truth was "bird": $L = -\ln 0.090 = 2.408$, much higher.</p></div>
<h3>Cross-entropy compares two distributions</h3>
<p>The label $y$ is a probability distribution (100% for one class), and the prediction $\hat y$ is one too. Cross-entropy measures how badly $\hat y$ describes $y$. It is smallest when both are equal.</p>
<p>A close relative is the <b>Kullback-Leibler divergence</b> $KL(y\|\hat y) = \sum_j y_j\log\frac{y_j}{\hat y_j}$. It is 0 if both are equal and never negative. Cross-entropy = KL + entropy of $y$. A one-hot label has the entropy 0, so here both are <b>the same number</b>.</p>
<div class="box trap"><b>KL is not a real distance</b><p>People often say that cross-entropy or KL measures the "distance" between two distributions. That is fine as a picture. In strict maths it is not a distance, because the direction matters. For $p = (0.5, 0.5)$ and $q = (0.9, 0.1)$: $KL(p\|q) = 0.51$, but $KL(q\|p) = 0.37$.</p></div>
<h2>The beautiful gradient</h2>
<p>Softmax and cross-entropy together have a very simple derivative:</p>
$$\frac{\partial L}{\partial z} = \hat y - y$$
<div class="box"><b>Worked example, continued</b><p>$\hat y - y = (0.245,\; 0.665-1,\; 0.090) = (0.245,\,-0.335,\,0.090)$</p><p>Gradient descent subtracts this. So the score of "dog" goes up, and the other two go down. The three numbers always add up to 0.</p></div>
<details><summary>Show me the proof</summary>
<p>First the softmax derivative. With $S = \sum_k e^{z_k}$ and the quotient rule there are two cases:</p>
<p>The slope of $S$ is $\frac{\partial S}{\partial z_j} = e^{z_j}$, because only one term of the sum contains $z_j$.</p>
<p><b>Same index ($i = j$):</b> the top $e^{z_i}$ also changes.</p>
$$\frac{\partial\hat y_i}{\partial z_i} = \frac{e^{z_i}S-e^{z_i}e^{z_i}}{S^2} = \frac{e^{z_i}}{S}\cdot\frac{S-e^{z_i}}{S} = \hat y_i(1-\hat y_i)$$
<p><b>Different index ($i\ne j$):</b> the top does not contain $z_j$, so its slope is 0.</p>
$$\frac{\partial\hat y_i}{\partial z_j} = \frac{0\cdot S-e^{z_i}e^{z_j}}{S^2} = -\hat y_i\hat y_j$$
<p>Both cases in one line: $\frac{\partial\hat y_i}{\partial z_j} = \hat y_i(\delta_{ij}-\hat y_j)$. The symbol $\delta_{ij}$ (Kronecker delta) is 1 if $i = j$, and 0 if not.</p>
<p>Then the chain rule. The score $z_j$ changes every $\hat y_i$, so we add over all $i$, with $\frac{\partial L}{\partial\hat y_i} = -\frac{y_i}{\hat y_i}$:</p>
$$\frac{\partial L}{\partial z_j} = -y_j(1-\hat y_j) + \sum_{i\ne j} y_i\hat y_j = -y_j + \hat y_j\sum_i y_i = \hat y_j - y_j$$
<p>The last step uses that a one-hot label adds up to 1.</p></details>
<p>For the weights we add one more link of the chain. For one sample: $\frac{\partial L}{\partial W} = x\,(\hat y - y)^T$ and $\frac{\partial L}{\partial b} = \hat y - y$.</p>
<div class="box trap"><b>Two ways to write W</b><p>In the lectures, $W$ has the shape inputs × neurons and $z = W^Tx+b$. Some exercises turn it around: $W$ is neurons × inputs and $z = Wx+b$. Then the gradient is turned around, too: $\frac{\partial L}{\partial W} = (\hat y-y)\,x^T$. Both are correct. Simple check: <b>the gradient always has the same shape as $W$</b>.</p></div>
<h3>For a whole dataset</h3>
<p>With $m$ samples, $n$ features and $q$ classes: $Z = XW + b$ with shapes $(m\times n)(n\times q) = m\times q$. Each row of $Z$ holds the scores of one sample. After softmax, each row of $\hat Y$ ($m\times q$) holds its probabilities and adds up to 1.</p>
<p><b>The letters change.</b> One task calls the shape of $W$ $i\times q$, another one $p\times n$, and there $n$ is the number of <b>classes</b>. Do not learn the letters. Learn the meaning: $W$ is always inputs × classes, and $X$ is always samples × inputs.</p>
<p>But $XW$ is $m\times q$ and $b$ has only $q$ numbers. How can we add them? The computer copies $b$ (as a row) for each of the $m$ samples. This automatic copying is called <b>broadcasting</b>:</p>
$$\begin{pmatrix}1&2\\3&4\\5&6\end{pmatrix} + \begin{pmatrix}10&20\end{pmatrix} = \begin{pmatrix}11&22\\13&24\\15&26\end{pmatrix}$$
<p>The gradients for the batch are $\frac{\partial L}{\partial W} = \frac1mX^T(\hat Y-Y)$ with shape $n\times q$, and for $b$ the average of the rows of $\hat Y-Y$.</p>
<p>For one single weight (from input $k$ to class $j$) and one single bias:</p>
$$\frac{\partial L}{\partial w_{kj}} = \frac1m\sum_{i=1}^m\big(\hat y_j^{(i)}-y_j^{(i)}\big)\,x_k^{(i)}, \qquad \frac{\partial L}{\partial b_j} = \frac1m\sum_{i=1}^m\big(\hat y_j^{(i)}-y_j^{(i)}\big)$$
<p>This is only the chain rule: $w_{kj}$ appears only in $z_j$, and there it is multiplied by $x_k$.</p>
<pre><code>def train(X, y, lr=0.05, steps=1000):     # y: class numbers 0, 1, 2, ...
    m, n = X.shape
    q = y.max() + 1                       # number of classes
    W, b = np.zeros((n, q)), np.zeros((1, q))
    Y = np.eye(q)[y]                      # one-hot labels, one row per sample
    for _ in range(steps):
        Y_hat = softmax(X @ W + b)        # forward
        W -= lr * X.T @ (Y_hat - Y) / m   # update weights
        b -= lr * (Y_hat - Y).mean(axis=0, keepdims=True)
    return W, b

def predict(X, W, b):
    return np.argmax(X @ W + b, axis=1)   # class with the largest score</code></pre>
<p><b>A threshold for softmax?</b> <code>argmax</code> always chooses a class, even if the best probability is only 0.35. You can add a rule: accept the answer only if the largest probability is at least, for example, 0.7. If not, say "not sure" and let a person decide.</p>
<p>Here all weights may start at 0. Every class then gets the same probability $\frac1q$ in the first step, and the labels pull the classes apart. (With hidden layers this does <b>not</b> work, see <a href="#/l/07-1">lecture 07-1</a>.)</p>
<h2>Good to know</h2>
<ul>
<li>The loss is convex, but the best weights are <b>not unique</b>. You can add the same vector to the weights of every class, and all probabilities stay the same. Picture a long valley with a flat bottom, like a half pipe: every point on the bottom line is equally good.</li>
<li>For two classes, softmax regression is the same as logistic regression with $z = z_1 - z_2$. The loss is the same, too: with $y_2 = 1-y_1$ and $\hat y_2 = 1-\hat y_1$, the sum $-y_1\ln\hat y_1-y_2\ln\hat y_2$ becomes the binary cross-entropy.</li>
<li>Softmax regression is a neural network <b>without a hidden layer</b>. It can only draw straight borders. That is why we need the next lecture.</li>
</ul>`,
  practice: [
    { q: String.raw`<p>Scores $z = (1.5,\, 0.5,\, -1)$, the first class is correct. Calculate the probabilities, the loss and the gradient $\frac{\partial L}{\partial z}$. ($e^{1.5} = 4.482$, $e^{0.5} = 1.649$, $e^{-1} = 0.368$)</p>`, hints: ['Add the three exponentials first: 6.499.', 'Gradient = prediction minus one-hot label.'], a: String.raw`<p>$\hat y = (0.690, 0.254, 0.057)$. $L = -\ln 0.690 = 0.372$. Gradient $= (-0.310, 0.254, 0.057)$. Apart from rounding, it adds up to 0. ✓</p>` },
    { q: String.raw`<p>Images have $28\times28$ pixels and there are 10 classes. How many parameters does softmax regression have?</p>`, hints: ['One weight for each pair (pixel, class), and one bias for each class.'], a: String.raw`<p>$784\cdot10 + 10 = 7850$ parameters.</p>` },
    { q: String.raw`<p>Show that softmax with two classes is a sigmoid: $\hat y_1 = \sigma(z_1-z_2)$.</p>`, hints: [String.raw`Divide the numerator and the denominator by $e^{z_1}$.`], a: String.raw`$$\hat y_1 = \frac{e^{z_1}}{e^{z_1}+e^{z_2}} = \frac{1}{1+e^{z_2-z_1}} = \frac{1}{1+e^{-(z_1-z_2)}} = \sigma(z_1-z_2)$$` },
    { q: String.raw`<p>Continue the example with $W$, $b$ and $x = (2,1)^T$ from above: $\hat y = (0.715, 0.263, 0.022)$. The true class is class 2. Calculate the loss, $\frac{\partial L}{\partial b}$ and $\frac{\partial L}{\partial W}$.</p>`, hints: ['The one-hot label is (0, 1, 0).', String.raw`$\frac{\partial L}{\partial W} = x(\hat y-y)^T$ has the shape $2\times3$.`], a: String.raw`<p>$L = -\ln0.263 = 1.34$. $\frac{\partial L}{\partial b} = \hat y-y = (0.715, -0.737, 0.022)^T$.</p>$$\frac{\partial L}{\partial W} = \begin{pmatrix}2\\1\end{pmatrix}\begin{pmatrix}0.715&-0.737&0.022\end{pmatrix} = \begin{pmatrix}1.430&-1.474&0.044\\0.715&-0.737&0.022\end{pmatrix}$$` },
    { q: String.raw`<p>Three samples, three classes. The correct classes are 3, 1 and 2.</p><div class="table"><table><tr><th>Sample</th><th>Model A</th><th>Model B</th><th>One-hot label</th></tr><tr><td>1</td><td>(0.2, 0.3, 0.5)</td><td>(0.1, 0.1, 0.8)</td><td>(0, 0, 1)</td></tr><tr><td>2</td><td>(0.5, 0.3, 0.2)</td><td>(0.8, 0.1, 0.1)</td><td>(1, 0, 0)</td></tr><tr><td>3</td><td>(0.6, 0.3, 0.1)</td><td>(0.5, 0.4, 0.1)</td><td>(0, 1, 0)</td></tr></table></div><p>For both models, calculate (a) the accuracy, (b) the sum of the cross-entropy losses, (c) the sum of the squared errors. (d) Which model is better, and why does the accuracy not show it? ($\ln0.8 = -0.223$, $\ln0.5 = -0.693$, $\ln0.4 = -0.916$, $\ln0.3 = -1.204$)</p>`, hints: ['Accuracy: take the largest number of each row and compare it with the label.', 'Cross-entropy: only the probability of the correct class counts.', 'Squared error: all three numbers of a row count, also the wrong classes.'], a: String.raw`<p>(a) Both models are right for samples 1 and 2 and wrong for sample 3: $\frac23 = 67\%$.</p><p>(b) A: $0.693+0.693+1.204 = 2.59$. B: $0.223+0.223+0.916 = 1.36$. (As an average: 0.86 and 0.45.)</p><p>(c) A: $(0.04+0.09+0.25)+(0.25+0.09+0.04)+(0.36+0.49+0.01) = 1.62$. B: $0.06+0.06+0.62 = 0.74$.</p><p>(d) B is better. It is much more sure when it is right, and its mistake is only just wrong (0.4 against 0.5). The accuracy counts only right or wrong. It does not see how sure a model is.</p>` },
  ],
  quiz: [
    { q: 'A news article can have several topics at once. What do you put at the output?', o: ['One sigmoid for each topic', 'One softmax over all topics', 'No activation', 'A ReLU'], why: 'Several labels can be true, so it is multi-label. Softmax forces the sum to be 1.' },
    { q: 'All scores grow by 5. What happens to the softmax output?', o: ['Nothing', 'All probabilities grow', 'All probabilities shrink', 'The sum becomes larger than 1'], why: String.raw`The factor $e^5$ appears in the numerator and in the denominator and cancels.` },
    { q: 'What is the gradient of softmax + cross-entropy with respect to the scores z?', o: [String.raw`$\hat y - y$`, String.raw`$y - \hat y$`, String.raw`$\hat y(1-\hat y)$`, String.raw`$-\log\hat y$`], why: 'Prediction minus truth. This simple form is one reason why the two are always used together.' },
    { q: 'Why do we use one-hot labels instead of 1, 2, 3?', o: ['Numbers would suggest an order and distances between classes', 'They use less memory', 'They make the loss negative', 'Softmax needs whole numbers'], why: 'Classes like cat, dog, bird have no natural order.' },
    { q: String.raw`The true class has probability 0.25. What is the loss (natural log)?`, o: ['1.39', '0.25', '0.75', '4.00'], why: String.raw`$-\ln 0.25 = 1.386$.` },
    { q: 'Is the solution of softmax regression unique?', o: ['No, different weights can give the same probabilities', 'Yes, because the loss is convex', 'Yes, because of one-hot labels', 'No, because it has many wrong local minima'], why: 'The loss is convex, so there are no wrong valleys. But the bottom of the valley is flat in some directions.' },
    { q: 'Why subtract the maximum score before the exponential?', o: ['To avoid numbers that are too large for the computer', 'To make the model more accurate', 'To make the sum equal to 1', 'To remove negative probabilities'], why: 'The result is mathematically the same, but numerically safe.' },
    { q: 'XW has the shape 64 × 10 and b has 10 numbers. How are they added?', o: ['b is added to each of the 64 rows (broadcasting)', 'It is impossible', 'b is added only to the first row', 'All numbers of b are added up first'], why: 'The same 10 biases belong to every sample.' },
    { q: 'All weights and biases of a softmax regression with 4 classes are 0. What does it predict?', o: ['0.25 for every class, for every input', '0 for every class', '1 for the first class', 'Random probabilities'], why: String.raw`All scores are 0, so every $e^{z_j} = 1$ and every probability is $\frac14$.` },
    { q: 'What do you give to nn.CrossEntropyLoss in PyTorch?', o: ['The raw scores (logits)', 'The softmax probabilities', 'The logarithm of the labels', 'The argmax of the scores'], why: 'It calculates softmax and logarithm itself, in a numerically safe way.' },
  ],
  ask: [
    ['What is the difference between multi-class and multi-label classification? Which output activation do you use?', String.raw`Multi-class: exactly one class is correct, the probabilities add up to 1, softmax. Multi-label: several labels can be correct, the sum does not have to be 1, one sigmoid for each label.`],
    ['Describe the one-versus-rest approach. What is its disadvantage?', 'Train one binary classifier for each class (this class against all others) and choose the class with the highest probability. Disadvantage: as many models as classes.'],
    ['Write down the softmax function and name three properties.', String.raw`$\hat y_j = \frac{e^{z_j}}{\sum_k e^{z_k}}$. All values are between 0 and 1. They add up to 1. Adding the same number to all scores changes nothing.`],
    ['What numerical problem does softmax have, and how do you solve it?', String.raw`$e^{z}$ overflows for large scores. Subtract the largest score from all scores first. The result stays the same, because softmax(z) = softmax(z − α).`],
    [String.raw`Prove that softmax$(z)$ = softmax$(z-\alpha)$.`, String.raw`$\frac{e^{z_j-\alpha}}{\sum_k e^{z_k-\alpha}} = \frac{e^{-\alpha}e^{z_j}}{e^{-\alpha}\sum_k e^{z_k}} = \frac{e^{z_j}}{\sum_k e^{z_k}}$.`],
    ['What is one-hot encoding, and why do we need it?', 'A label becomes a vector with a 1 at the correct class and 0 everywhere else. The model gives a vector of probabilities, so the label must be a vector, too. And class numbers 1, 2, 3 would suggest a wrong order.'],
    ['When is the cross-entropy loss exactly 0?', String.raw`Only if the model gives the true class the probability 1 for every sample: $-\ln 1 = 0$. With softmax this is only possible in the limit, because no probability becomes exactly 1.`],
    ['The softmax loss is convex. Why are the best weights still not unique?', String.raw`You can add the same vector to the weights of every class without changing any probability. So many different weights have the same loss: the function is convex but not <b>strictly</b> convex.`],
    [String.raw`Show that $\frac{\partial L}{\partial z} = \hat y-y$ has a useful meaning for training.`, 'The gradient is the prediction minus the truth. The score of the true class gets a negative gradient, so gradient descent increases it. All other scores go down, in proportion to their probability. If the prediction is perfect, the gradient is 0.'],
    ['Derive the derivatives of the softmax output. Why are there two cases?', String.raw`$\hat y_i = \frac{e^{z_i}}{S}$ with $S = \sum_k e^{z_k}$. Every score is in $S$, but only $z_i$ is also in the numerator. Quotient rule, $i=j$: $\frac{e^{z_i}S-e^{2z_i}}{S^2} = \hat y_i(1-\hat y_i)$. For $i\ne j$: $\frac{0-e^{z_i}e^{z_j}}{S^2} = -\hat y_i\hat y_j$. In words: if one score grows, its own probability grows and all others shrink.`],
  ],
});
