DL.lesson({
  id: '03', part: 'Foundations', title: 'The maths you need', what: 'Derivatives, chain rule, gradient, convexity, matrices', mins: 70,
  slides: 'DEL-03-Math-Foundation-DL, pages 2–44',
  body: String.raw`
<p>You do not need all of mathematics for deep learning. You need two ideas: <b>slopes</b> (to know in which direction to change a weight) and <b>matrices</b> (to calculate many neurons at once).</p>
<h2>The derivative is a slope</h2>
<p>The derivative $f'(x)$ tells you how fast $f$ changes at the point $x$. If you move a tiny step $h$ to the right, how much does $f$ go up or down?</p>
$$f'(x) = \lim_{h\to 0}\frac{f(x+h)-f(x)}{h}$$
<div class="box"><b>Worked example: the derivative of x²</b>
$$\frac{(x+h)^2 - x^2}{h} = \frac{2xh + h^2}{h} = 2x + h \;\longrightarrow\; 2x$$
<p>At $x = 3$ the slope is 6. If you go 0.01 to the right, $f$ grows by about 0.06.</p></div>
<figure class="widget" data-widget="tangent"></figure>
<p>A function is <b>continuous</b> if its graph has no jumps. The step function (0 for negative $x$, 1 otherwise) jumps at 0, so it is not continuous there. Every differentiable function is continuous.</p>

<h2>Rules for derivatives</h2>
<div class="table"><table>
<tr><th>Rule</th><th>Formula</th><th>Example</th></tr>
<tr><td>Power</td><td>$(x^n)' = n\,x^{n-1}$</td><td>$(5x^4)' = 20x^3$</td></tr>
<tr><td>Sum</td><td>$(f+g)' = f' + g'$</td><td>$(x^2+x)' = 2x+1$</td></tr>
<tr><td>Product</td><td>$(fg)' = f'g + fg'$</td><td>$(x\,e^x)' = e^x + x\,e^x$</td></tr>
<tr><td>Quotient</td><td>$\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^2}$</td><td>$\left(\frac{1}{x}\right)' = -\frac{1}{x^2}$</td></tr>
<tr><td><b>Chain</b></td><td>$f(g(x))' = f'(g(x))\cdot g'(x)$</td><td>$(\sin(x)^2)' = 2\sin(x)\cos(x)$</td></tr>
</table></div>
<p>Also useful: $(e^x)' = e^x$, $(\ln x)' = \frac1x$, $(\sin x)' = \cos x$, $(\cos x)' = -\sin x$.</p>
<h3>The chain rule is the most important one</h3>
<p>A neural network is a function inside a function inside a function. The chain rule tells you how to go through them: <b>outer slope times inner slope</b>. Backpropagation is only the chain rule, used many times.</p>
<div class="box easy"><b>In plain words</b><p>You turn gear A. It moves gear B 3 times as fast. B moves gear C 2 times as fast. So C moves $3 \cdot 2 = 6$ times as fast as A. You multiply the effects.</p></div>
<div class="box"><b>Worked example</b><p>$f(x) = (3x+1)^2$. The outer function is $u^2$ with slope $2u$. The inner function is $3x+1$ with slope 3.</p>$$f'(x) = 2(3x+1)\cdot 3 = 18x + 6$$</div>
<div class="box"><b>Three more, from easy to hard</b>
<p><b>1.</b> $f(x) = e^{-x^2}$. Outer $e^u$, inner $-x^2$ with slope $-2x$: $\;f'(x) = -2x\,e^{-x^2}$.</p>
<p><b>2.</b> $f(x) = \ln\sqrt{x^2+1}$. First make it simpler: $\sqrt{u} = u^{1/2}$, so $f(x) = \frac12\ln(x^2+1)$. Then $f'(x) = \frac12\cdot\frac{1}{x^2+1}\cdot2x = \frac{x}{x^2+1}$.</p>
<p><b>3.</b> $f(x) = e^{\sin(2x)}$. Three functions, so three slopes: $e^{\sin(2x)}\cdot\cos(2x)\cdot2$.</p></div>
<h3>Two derivatives you should know by heart</h3>
$$\sigma(x) = \frac{1}{1+e^{-x}} \;\Rightarrow\; \sigma'(x) = \sigma(x)\,(1-\sigma(x)) \qquad\qquad \tanh'(x) = 1 - \tanh(x)^2$$
<details><summary>Show me why the sigmoid derivative is true</summary>
<p>Write $\sigma(x) = (1+e^{-x})^{-1}$ and use the chain rule:</p>
$$\sigma'(x) = -(1+e^{-x})^{-2}\cdot(-e^{-x}) = \frac{e^{-x}}{(1+e^{-x})^2} = \frac{1}{1+e^{-x}}\cdot\frac{e^{-x}}{1+e^{-x}}$$
<p>The second fraction is $1-\sigma(x)$, because $1 - \frac{1}{1+e^{-x}} = \frac{e^{-x}}{1+e^{-x}}$.</p></details>

<h2>Many inputs: partial derivatives and the gradient</h2>
<p>A loss depends on many weights. A <b>partial derivative</b> $\frac{\partial f}{\partial x_1}$ asks: what happens if I change only $x_1$ and keep all the others fixed? Treat the other variables like normal numbers.</p>
<p>The <b>gradient</b> $\nabla f$ is the list of all partial derivatives. It points in the direction where $f$ goes <b>up</b> most steeply. So to make a loss smaller, we walk in the direction of $-\nabla f$.</p>
<div class="box"><b>Worked example</b><p>$f(x_1,x_2) = x_1^2 + 3x_1x_2$</p>
<p>$\frac{\partial f}{\partial x_1} = 2x_1 + 3x_2$ (here $x_2$ is just a number) and $\frac{\partial f}{\partial x_2} = 3x_1$.</p>
<p>At the point $(1,2)$: $\nabla f = (2+6,\; 3)^T = (8, 3)^T$.</p></div>

<h2>The second derivative is the bend</h2>
<p>$f'$ tells you if the graph goes up or down. $f''$, the derivative of the derivative, tells you how it <b>bends</b>:</p>
<ul>
<li>$f'(x) > 0$: going up. $f'(x) < 0$: going down.</li>
<li>$f''(x) > 0$: bends upwards, like a cup ∪. $f''(x) < 0$: bends downwards, like a cap ∩.</li>
</ul>
<div class="table"><table>
<tr><th>First</th><th>Second</th><th>Result</th></tr>
<tr><td>$f'(a) = 0$</td><td>$f''(a) > 0$</td><td>local minimum</td></tr>
<tr><td>$f'(a) = 0$</td><td>$f''(a) < 0$</td><td>local maximum</td></tr>
<tr><td>$f'(a) = 0$</td><td>$f''(a) = 0$</td><td>no answer yet, look closer</td></tr>
</table></div>
<div class="box"><b>Example for "no answer yet"</b><p>At $x = 0$, both $x^3$ and $x^4$ have $f' = 0$ and $f'' = 0$. But $x^4$ has a minimum there, and $x^3$ has a saddle point: it is flat for a moment and then goes up again.</p></div>

<h2>Finding minima</h2>
<p>At a smooth minimum the slope is 0. So $\nabla f(a) = 0$ is <b>necessary</b>. Such a point is called a <b>critical point</b>. But it is not enough: it can also be a maximum or a <b>saddle point</b>.</p>
<p>To decide, look at the second derivatives. For several variables they form the <b>Hessian matrix</b> $H$. In row $i$ and column $j$ you first derive by $x_i$ and then by $x_j$:</p>
$$H = \begin{pmatrix}\frac{\partial^2f}{\partial x_1^2} & \frac{\partial^2f}{\partial x_1\partial x_2}\\[4pt] \frac{\partial^2f}{\partial x_2\partial x_1} & \frac{\partial^2f}{\partial x_2^2}\end{pmatrix}$$
<p>For smooth functions the order does not matter, so $H$ is <b>symmetric</b> ($H = H^T$).</p>
<p><b>Definiteness</b> is the same idea as "$f'' > 0$", but for a matrix. $H$ is <b>positive definite</b> if $x^THx > 0$ for every vector $x \ne 0$. If you only know $x^THx \ge 0$, it is positive <b>semi</b>definite. The eigenvalues show the same:</p>
<div class="table"><table>
<tr><th>Hessian at the critical point</th><th>Eigenvalues</th><th>Result</th></tr>
<tr><td>positive definite</td><td>all positive</td><td>local minimum</td></tr>
<tr><td>negative definite</td><td>all negative</td><td>local maximum</td></tr>
<tr><td>indefinite</td><td>positive and negative</td><td>saddle point</td></tr>
</table></div>
<div class="box"><b>Worked example: a saddle point</b><p>$f(x_1,x_2) = x_1^2 - x_2^2$. The gradient $(2x_1, -2x_2)^T$ is 0 at $(0,0)$. The Hessian has the eigenvalues 2 and −2: one positive, one negative. So it is a saddle point: up in one direction, down in the other, like a horse saddle.</p></div>
<div class="box"><b>Worked example with three variables</b>
<p>$f(x) = x_1^2 + x_1x_2 + x_2^2 + x_3^2 - 3x_1 - 2x_3$</p>
<p><b>1. Gradient:</b> $\nabla f = (2x_1+x_2-3,\;\; x_1+2x_2,\;\; 2x_3-2)^T$</p>
<p><b>2. Set it to 0:</b> the second equation gives $x_1 = -2x_2$. Put this into the first: $-4x_2 + x_2 = 3$, so $x_2 = -1$ and $x_1 = 2$. The third gives $x_3 = 1$. The critical point is $(2,-1,1)$.</p>
<p><b>3. Hessian:</b></p>
$$H = \begin{pmatrix}2&1&0\\1&2&0\\0&0&2\end{pmatrix} \quad\text{with eigenvalues } 3,\;2,\;1$$
<p>All are positive, so it is a <b>local minimum</b> with $f(2,-1,1) = -4$.</p>
<p><b>The same check with $x^THx$:</b> $2x_1^2 + 2x_1x_2 + 2x_2^2 + 2x_3^2 = x_1^2 + x_2^2 + (x_1+x_2)^2 + 2x_3^2$. A sum of squares is above 0 for every $x\ne0$. ✓</p></div>

<h2>Convex functions: only one valley</h2>
<p>A function is <b>convex</b> if the straight line between any two points of its graph never lies below the graph:</p>
$$f(\lambda x_1 + (1-\lambda)x_2) \le \lambda f(x_1) + (1-\lambda) f(x_2), \quad \lambda\in[0,1]$$
<p>Why do we care? For a convex function, <b>every local minimum is a global minimum</b>. You cannot get stuck in a wrong valley.</p>
<figure class="widget" data-widget="convex"></figure>
<div class="table"><table>
<tr><th>Word</th><th>The connecting line is …</th><th>Example</th></tr>
<tr><td>strictly convex</td><td>always above the graph (except at its two ends)</td><td>$x^2$: one single lowest point</td></tr>
<tr><td>convex</td><td>above the graph or on it</td><td>$|x|$ has straight parts; $\max(0,|x|-1)$ has a flat bottom, so <b>many</b> lowest points</td></tr>
<tr><td>concave</td><td>below the graph or on it</td><td>$\ln x$, $-x^2$. $f$ is concave if $-f$ is convex</td></tr>
</table></div>
<ul>
<li>Convex: $x^2$, $|x|$, $e^x$, ReLU. Not convex: $\sin(x)$.</li>
<li>Test with one variable: if $f''(x) \ge 0$ everywhere, $f$ is convex. If $f''(x) > 0$ everywhere, it is strictly convex.</li>
<li>With many variables: if the Hessian is positive semidefinite everywhere, $f$ is convex.</li>
</ul>
<div class="box trap"><b>Common mistake</b><p>"Strictly convex means there is a minimum." No! It means there is <b>at most one</b>. $e^x$ is strictly convex but has no minimum: it only gets closer and closer to 0.</p></div>
<p>The loss of linear, logistic and softmax regression is convex. The loss of a deep network is <b>not</b> convex. That is why training is harder there.</p>

<h2>Matrices: many calculations at once</h2>
<p>An $m\times n$ matrix has $m$ rows and $n$ columns. The <b>transpose</b> $A^T$ swaps rows and columns. A matrix is <b>symmetric</b> if $A = A^T$. For example, $X^TX$ is always symmetric.</p>
<div class="box"><b>The easy operations</b>
<p>$A = \begin{pmatrix}1&2\\3&4\end{pmatrix}$ and $B = \begin{pmatrix}0&-1\\2&1\end{pmatrix}$:</p>
$$A+B = \begin{pmatrix}1&1\\5&5\end{pmatrix},\;\; 2A = \begin{pmatrix}2&4\\6&8\end{pmatrix},\;\; A^T = \begin{pmatrix}1&3\\2&4\end{pmatrix}$$
<p>You can only add matrices of the same shape. Rules: $A+B = B+A$, $\;c(A+B) = cA + cB$, $\;(A+B)^T = A^T + B^T$, $\;(A^T)^T = A$.</p></div>
<p><b>Multiplication:</b> each number of the result is one row of the left matrix times one column of the right matrix.</p>
<figure class="widget" data-widget="matmul"></figure>
<div class="box keep"><b>Remember the shape rule</b><p>$(m\times \mathbf{n})\cdot(\mathbf{n}\times k) = (m\times k)$. The two inner numbers must be equal, and they disappear.</p></div>
<ul>
<li>The order matters: in general $AB \ne BA$.</li>
<li>$(AB)^T = B^TA^T$. The order turns around.</li>
<li>$A(BC) = (AB)C$ and $A(B+C) = AB + AC$.</li>
</ul>
<h3>Matrix times vector: mix the columns</h3>
<p>There is a second way to see $Ax$. The numbers in $x$ say how much of each <b>column</b> of $A$ you take:</p>
$$\begin{pmatrix}1&2\\3&4\end{pmatrix}\begin{pmatrix}5\\-1\end{pmatrix} = 5\begin{pmatrix}1\\3\end{pmatrix} - 1\begin{pmatrix}2\\4\end{pmatrix} = \begin{pmatrix}3\\11\end{pmatrix}$$
<h3>A whole layer in one line</h3>
<p>In this course, $w_{iq}$ is the weight from input $i$ to neuron $q$. So $W$ has one row per input and one column per neuron, and a layer is</p>
$$h = f(W^Tx + b)$$
<div class="box"><b>Worked example: 3 inputs, 2 neurons</b><p>$W$ has the shape $3\times 2$, so $W^T$ is $2\times 3$. With $x$ of shape $3\times1$: $(2\times3)(3\times1) = 2\times 1$. That is one number for each neuron. ✓</p></div>
<p>A map $f$ is <b>linear</b> if two things are always true: $f(x+y) = f(x)+f(y)$ and $f(c\,x) = c\,f(x)$. $f(x) = Ax$ is linear. $g(x) = Ax + b$ is called <b>affine-linear</b>, because of the extra shift $b$. (Check: a linear map always sends 0 to 0, but $g(0) = b$.)</p>

<h2>Norms: how long is a vector?</h2>
$$\|x\|_1 = \sum_i |x_i| \qquad \|x\|_2 = \sqrt{\sum_i x_i^2}$$
<div class="box"><b>Example</b><p>$x = (3,-4)^T$: $\|x\|_1 = 7$ (walk along the streets) and $\|x\|_2 = \sqrt{9+16} = 5$ (fly in a straight line).</p></div>
<p>Both belong to one family, the <b>$L_p$ norm</b>: $\|x\|_p = \left(\sum_i|x_i|^p\right)^{1/p}$. For very large $p$ only the largest value counts: $\|x\|_\infty = \max_i|x_i|$, here 4.</p>
<p>Every norm must follow three rules:</p>
<ol><li>$\|x\| \ge 0$, and it is 0 only for the zero vector.</li><li>$\|c\,x\| = |c|\cdot\|x\|$. Twice as long a vector has twice the norm.</li><li>$\|x+y\| \le \|x\| + \|y\|$ (<b>triangle inequality</b>). A detour is never shorter than the direct way.</li></ol>
<p>$\|x-y\|_2$ is the distance between two points. The loss functions of the next lecture use exactly this.</p>
<p>We need the L2 norm again in <a href="#/l/07-2">lecture 07-2</a>, to keep weights small.</p>`,
  practice: [
    { q: String.raw`<p>Calculate the derivatives: (a) $4x^3 - 2x$, (b) $e^{3x}$, (c) $\ln(x^2+1)$.</p>`, hints: ['(b) and (c) need the chain rule: outer slope times inner slope.'], a: String.raw`<p>(a) $12x^2 - 2$ &nbsp; (b) $3e^{3x}$ &nbsp; (c) $\frac{1}{x^2+1}\cdot 2x = \frac{2x}{x^2+1}$</p>` },
    { q: String.raw`<p>Let $f(x_1,x_2) = x_1^2 + x_2^2 - 4x_1 + 2x_2$. Find the critical point and decide what type it is.</p>`, hints: ['Set both partial derivatives to 0.', 'The Hessian contains the second derivatives. Here it is the same at every point.'], a: String.raw`<p>$\nabla f = (2x_1 - 4,\; 2x_2 + 2)^T = 0$ gives $x_1 = 2$, $x_2 = -1$. The Hessian is $\begin{pmatrix}2&0\\0&2\end{pmatrix}$ with eigenvalues 2 and 2, both positive. So it is a local minimum. The function is convex, so it is also the global minimum.</p>` },
    { q: String.raw`<p>$A$ is $4\times3$, $B$ is $3\times2$, $x$ is $4\times1$. Which products are possible, and what shape do they have? $AB$, $BA$, $A^Tx$, $Ax$</p>`, hints: ['Write the shapes next to each other and compare the inner numbers.'], a: String.raw`<p>$AB$: $(4\times3)(3\times2) = 4\times2$ ✓. $BA$: $(3\times2)(4\times3)$, 2 ≠ 4, not possible. $A^Tx$: $(3\times4)(4\times1) = 3\times1$ ✓. $Ax$: $(4\times3)(4\times1)$, not possible.</p>` },
    { q: String.raw`<p>Show that $\text{ReLU}(x) = \max(0,x)$ is convex. Use this fact: the maximum of two convex functions is convex.</p>`, hints: ['Which two functions are inside the maximum? Are they convex?'], a: String.raw`<p>$f(x) = 0$ and $g(x) = x$ are both linear. For linear functions, the convexity condition holds with "=", so both are convex. ReLU is their maximum, so it is convex too.</p>` },
    { q: String.raw`<p>Let $f(x_1,x_2,x_3) = x_1^2 + 2x_2^2 - x_3^2 - 4x_2 + 2x_3$. Find the critical point, write down the Hessian and decide.</p>`, hints: ['Set the three partial derivatives to 0.', 'For a diagonal matrix, the eigenvalues are the numbers on the diagonal.'], a: String.raw`<p>$\nabla f = (2x_1,\; 4x_2-4,\; -2x_3+2)^T = 0$ gives $(0,1,1)$. The Hessian is $\begin{pmatrix}2&0&0\\0&4&0\\0&0&-2\end{pmatrix}$. The eigenvalues 2, 4 and −2 have different signs, so it is a <b>saddle point</b>.</p>` },
    { q: String.raw`<p>Show that $H = X^TX$ is positive semidefinite for every matrix $X$.</p>`, hints: [String.raw`Look at $v^TX^TXv$ and use $(Xv)^T = v^TX^T$.`], a: String.raw`<p>$v^TX^TXv = (Xv)^T(Xv) = \|Xv\|_2^2 \ge 0$ for every $v$. This is why the loss of linear regression is convex.</p>` },
  ],
  quiz: [
    { q: String.raw`What is the derivative of $\sigma(x)$?`, o: [String.raw`$\sigma(x)(1-\sigma(x))$`, String.raw`$1-\sigma(x)^2$`, String.raw`$\sigma(x)$`, String.raw`$e^{-x}$`], why: String.raw`$1-\tanh(x)^2$ belongs to tanh. Do not mix them up.` },
    { q: 'Where does the gradient point?', o: ['In the direction of steepest increase', 'In the direction of steepest decrease', 'Always to the global minimum', 'To the nearest saddle point'], why: 'That is why gradient descent uses the minus sign: we want to go down.' },
    { q: String.raw`$\nabla f(a) = 0$. What can you say about $a$?`, o: ['It is a critical point: a minimum, a maximum or a saddle point', 'It is always a minimum', 'It is always the global minimum', 'f is convex'], why: 'The condition is necessary but not sufficient. You need the Hessian to decide.' },
    { q: 'What is special about convex functions?', o: ['Every local minimum is a global minimum', 'They always have a minimum', 'They are always linear', 'Their derivative is always positive'], why: String.raw`$e^x$ is convex and has no minimum at all, so "They always have a minimum" is wrong.` },
    { q: String.raw`What is $(AB)^T$?`, o: [String.raw`$B^TA^T$`, String.raw`$A^TB^T$`, String.raw`$AB$`, String.raw`$BA$`], why: 'The order turns around when you transpose a product.' },
    { q: String.raw`Derivative of $(2x+1)^3$?`, o: [String.raw`$6(2x+1)^2$`, String.raw`$3(2x+1)^2$`, String.raw`$2(2x+1)^3$`, String.raw`$6x^2$`], why: 'Outer slope 3u², inner slope 2. If you forget the inner slope, you get only 3(2x+1)².' },
    { q: 'The Hessian at a critical point has eigenvalues 3 and −1. What is the point?', o: ['A saddle point', 'A local minimum', 'A local maximum', 'Not enough information'], why: 'Mixed signs mean indefinite: up in one direction, down in another.' },
    { q: String.raw`$f'(a) = 0$ and $f''(a) < 0$. What is at $a$?`, o: ['A local maximum', 'A local minimum', 'A saddle point', 'Nothing special'], why: 'The graph is flat and bends downwards, like the top of a hill.' },
    { q: String.raw`Derivative of $e^{-x^2}$?`, o: [String.raw`$-2x\,e^{-x^2}$`, String.raw`$e^{-x^2}$`, String.raw`$-x^2e^{-x^2-1}$`, String.raw`$e^{-2x}$`], why: 'The outer function e stays, times the inner slope −2x.' },
    { q: 'Which function is convex but not strictly convex?', o: [String.raw`$|x|$`, String.raw`$x^2$`, String.raw`$e^x$`, String.raw`$\sin x$`], why: 'The absolute value has straight parts, so the connecting line can lie on the graph. The sine is not convex at all.' },
    { q: String.raw`What is $\|(1,-2,2)\|_2$?`, o: ['3', '5', '1', '9'], why: String.raw`$\sqrt{1+4+4} = 3$. The L1 norm is 5.` },
  ],
});
