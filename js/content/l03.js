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
<h3>Continuous: no jumps</h3>
<p>A function is <b>continuous</b> if you can draw it without lifting the pen. In maths words: when $x$ comes closer to a point $\bar x$, then $f(x)$ comes closer to $f(\bar x)$.</p>
$$\lim_{x\to\bar x} f(x) = f(\bar x)$$
<div class="box"><b>Example: the step function</b><p>$f(x) = 0$ for negative $x$, and $f(x) = 1$ for $x \ge 0$. Come to 0 from the left: the values are $0, 0, 0, \dots$, so the limit is 0. But $f(0) = 1$. The two do not agree: there is a <b>jump</b>, and $f$ is not continuous at 0.</p></div>
<p>Every differentiable function is continuous. The opposite is not true: $|x|$ is continuous, but it has a corner at 0, so there is no single slope there.</p>

<h2>Rules for derivatives</h2>
<div class="table"><table>
<tr><th>Rule</th><th>Formula</th><th>Example</th></tr>
<tr><td>Power</td><td>$(x^n)' = n\,x^{n-1}$</td><td>$(2x^5)' = 10x^4$</td></tr>
<tr><td>Sum</td><td>$(f+g)' = f' + g'$</td><td>$(x^2+x)' = 2x+1$</td></tr>
<tr><td>Product</td><td>$(fg)' = f'g + fg'$</td><td>$(x\,e^x)' = e^x + x\,e^x$</td></tr>
<tr><td>Quotient</td><td>$\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^2}$</td><td>$\left(\frac{1}{x}\right)' = -\frac{1}{x^2}$</td></tr>
<tr><td><b>Chain</b></td><td>$f(g(x))' = f'(g(x))\cdot g'(x)$</td><td>$(\cos(x)^3)' = -3\cos(x)^2\sin(x)$</td></tr>
</table></div>
<p>Also useful: $(e^x)' = e^x$, $(\ln x)' = \frac1x$, $(\sin x)' = \cos x$, $(\cos x)' = -\sin x$.</p>
<h3>The chain rule is the most important one</h3>
<p>A neural network is a function inside a function inside a function. The chain rule tells you how to go through them: <b>outer slope times inner slope</b>. Backpropagation is only the chain rule, used many times.</p>
<div class="box easy"><b>In plain words</b><p>You turn gear A. It moves gear B 3 times as fast. B moves gear C 2 times as fast. So C moves $3 \cdot 2 = 6$ times as fast as A. You multiply the effects.</p></div>
<figure class="widget" data-widget="chain"></figure>
<div class="box"><b>Worked example</b><p>$f(x) = (3x+1)^2$. The outer function is $u^2$ with slope $2u$. The inner function is $3x+1$ with slope 3.</p>$$f'(x) = 2(3x+1)\cdot 3 = 18x + 6$$</div>
<div class="box"><b>Three more, from easy to hard</b>
<p><b>1.</b> $f(x) = e^{1-3x^2}$. Outer $e^u$, inner $1-3x^2$ with slope $-6x$: $\;f'(x) = -6x\,e^{1-3x^2}$.</p>
<p><b>2.</b> $f(x) = \ln\sqrt{x^2+1}$. First make it simpler: $\sqrt{u} = u^{1/2}$, so $f(x) = \frac12\ln(x^2+1)$. Then $f'(x) = \frac12\cdot\frac{1}{x^2+1}\cdot2x = \frac{x}{x^2+1}$.</p>
<p><b>3.</b> $f(x) = e^{\sin(2x)}$. Three functions, so three slopes: $e^{\sin(2x)}\cdot\cos(2x)\cdot2$.</p></div>
<h3>Two derivatives you should know by heart</h3>
$$\sigma(x) = \frac{1}{1+e^{-x}} \;\Rightarrow\; \sigma'(x) = \sigma(x)\,(1-\sigma(x)) \qquad\qquad \tanh'(x) = 1 - \tanh(x)^2$$
<details><summary>Show me why the sigmoid derivative is true</summary>
<p>Write $\sigma(x) = (1+e^{-x})^{-1}$ and use the chain rule:</p>
$$\sigma'(x) = -(1+e^{-x})^{-2}\cdot(-e^{-x}) = \frac{e^{-x}}{(1+e^{-x})^2} = \frac{1}{1+e^{-x}}\cdot\frac{e^{-x}}{1+e^{-x}}$$
<p>The second fraction is $1-\sigma(x)$, because $1 - \frac{1}{1+e^{-x}} = \frac{e^{-x}}{1+e^{-x}}$.</p></details>
<details><summary>Show me why the tanh derivative is true</summary>
<p>$\tanh(x) = \frac{e^x-e^{-x}}{e^x+e^{-x}}$. Call the top $u$ and the bottom $v$. Their derivatives are swapped: $u' = e^x+e^{-x} = v$ and $v' = e^x-e^{-x} = u$. Now use the quotient rule:</p>
$$\tanh'(x) = \frac{u'v-uv'}{v^2} = \frac{v^2-u^2}{v^2} = 1-\left(\frac uv\right)^2 = 1-\tanh(x)^2$$</details>
<p>Both curves look like a lying S. $\sigma$ goes from 0 to 1 with $\sigma(0) = 0.5$ and its steepest slope is 0.25. $\tanh$ goes from −1 to 1 with $\tanh(0) = 0$ and its steepest slope is 1. You may have to <b>draw</b> them in the exam.</p>
<div class="box"><b>How to draw them in one minute</b>
<div class="table"><table><tr><th>$x$</th><td>−2</td><td>−1</td><td>0</td><td>1</td><td>2</td></tr>
<tr><th>$\sigma(x)$</th><td>0.12</td><td>0.27</td><td>0.5</td><td>0.73</td><td>0.88</td></tr>
<tr><th>$\tanh(x)$</th><td>−0.96</td><td>−0.76</td><td>0</td><td>0.76</td><td>0.96</td></tr></table></div>
<ol><li>Label both axes.</li><li>Draw dashed lines at the two limits: 0 and 1 for $\sigma$, −1 and 1 for $\tanh$. The curve comes close to them but never touches them.</li><li>Mark the point at $x = 0$ and two or three points from the table.</li><li>Draw a smooth S. $\tanh$ is steeper: it is almost flat at $x = \pm3$, $\sigma$ only at about $x = \pm6$.</li></ol></div>

<h2>Many inputs: partial derivatives and the gradient</h2>
<p>A loss depends on many weights. A <b>partial derivative</b> $\frac{\partial f}{\partial x_1}$ asks: what happens if I change only $x_1$ and keep all the others fixed? Treat the other variables like normal numbers. As a limit, only one input gets the small step $h$:</p>
$$\frac{\partial f}{\partial x_1}(x) = \lim_{h\to0}\frac{f(x_1+h,\,x_2,\dots,x_n)-f(x_1,\,x_2,\dots,x_n)}{h}$$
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

<h3>Three graphs that belong together</h3>
<p>Take $f(x) = x^3-6x^2$ with $f'(x) = 3x(x-4)$ and $f''(x) = 6x-12$.</p>
<div class="table"><table>
<tr><th>Graph of $f$</th><th>Graph of $f'$</th><th>Here</th></tr>
<tr><td>goes up</td><td>above 0</td><td>$x < 0$ and $x > 4$</td></tr>
<tr><td>goes down</td><td>below 0</td><td>$0 < x < 4$</td></tr>
<tr><td>maximum</td><td>crosses 0 from plus to minus</td><td>$x = 0$, $f'' = -12$</td></tr>
<tr><td>minimum</td><td>crosses 0 from minus to plus</td><td>$x = 4$, $f'' = 12$</td></tr>
<tr><td>the bend changes: <b>inflection point</b></td><td>has its own minimum or maximum</td><td>$x = 2$, $f'' = 0$ and changes its sign</td></tr>
</table></div>
<h2>Finding minima</h2>
<p>A point $a$ is a <b>local minimum</b> if $f(a) \le f(x)$ for all $x$ in a small area around $a$. It is a <b>global minimum</b> if $f(a) \le f(x)$ for <b>all</b> $x$. Picture two valleys: both have a lowest point, but only the deeper one is the global minimum.</p>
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
<tr><td>only semidefinite</td><td>no mixed signs, but at least one is 0</td><td>no answer yet, look closer</td></tr>
</table></div>
<div class="box"><b>Worked example: a saddle point</b><p>$f(x_1,x_2) = x_1^2 - x_2^2$. The gradient $(2x_1, -2x_2)^T$ is 0 at $(0,0)$. The Hessian has the eigenvalues 2 and −2: one positive, one negative. So it is a saddle point: up in one direction, down in the other, like a horse saddle.</p></div>
<figure class="widget" data-widget="surface"></figure>
<h3>How to find the eigenvalues by hand</h3>
<p>Subtract $\lambda$ from every number on the diagonal and set the determinant to 0: $\det(H-\lambda I) = 0$. For a $2\times2$ matrix the determinant is $\det\begin{pmatrix}a&b\\c&d\end{pmatrix} = ad-bc$.</p>
<div class="box"><b>Worked example</b><p>$H = \begin{pmatrix}5&2\\2&2\end{pmatrix}$: $\;(5-\lambda)(2-\lambda)-2\cdot2 = \lambda^2-7\lambda+6 = 0$. The solutions are $\lambda = 1$ and $\lambda = 6$. Both are positive, so $H$ is positive definite.</p>
<p><b>Check:</b> the eigenvalues add up to the sum of the diagonal ($1+6 = 5+2$), and their product is the determinant ($1\cdot6 = 5\cdot2-2\cdot2$).</p>
<p><b>The same without eigenvalues:</b> calculate $x^THx$ and write it as a sum of squares. $5x_1^2+4x_1x_2+2x_2^2 = (2x_1+x_2)^2+x_1^2+x_2^2$. This is above 0 for every $x\ne0$ ✓</p></div>
<ul>
<li>Diagonal matrix: the eigenvalues are the numbers on the diagonal.</li>
<li>$2\times2$ matrix with a negative determinant: one eigenvalue is positive and one is negative. At a critical point this is always a saddle point.</li>
<li>One variable stands alone (only zeros in the rest of its row and column): its diagonal number is one eigenvalue. Use the $2\times2$ rule for the rest.</li>
</ul>
<div class="box"><b>Worked example with three variables</b>
<p>$f(x) = x_1^2 + x_1x_2 + x_2^2 + x_3^2 - 3x_1 - 2x_3$</p>
<p><b>1. Gradient:</b> $\nabla f = (2x_1+x_2-3,\;\; x_1+2x_2,\;\; 2x_3-2)^T$</p>
<p><b>2. Set it to 0:</b> the second equation gives $x_1 = -2x_2$. Put this into the first: $-4x_2 + x_2 = 3$, so $x_2 = -1$ and $x_1 = 2$. The third gives $x_3 = 1$. The critical point is $(2,-1,1)$.</p>
<p><b>3. Hessian:</b></p>
$$H = \begin{pmatrix}2&1&0\\1&2&0\\0&0&2\end{pmatrix} \quad\text{with eigenvalues } 3,\;2,\;1$$
<p>How to get them: $x_3$ stands alone, so one eigenvalue is 2. The other two come from $(2-\lambda)^2-1 = 0$, so $\lambda = 1$ and $\lambda = 3$.</p>
<p>All are positive, so it is a <b>local minimum</b> with $f(2,-1,1) = -4$. Here $H$ is the same everywhere, so $f$ is strictly convex, and this is also the only global minimum.</p>
<p><b>The same check with $x^THx$:</b> $2x_1^2 + 2x_1x_2 + 2x_2^2 + 2x_3^2 = x_1^2 + x_2^2 + (x_1+x_2)^2 + 2x_3^2$. A sum of squares is above 0 for every $x\ne0$. ✓</p></div>

<div class="box"><b>Worked example: more than one critical point</b>
<p>$f(x_1,x_2) = x_1^2+x_2^2+x_1x_2^2$</p>
<p><b>1. Gradient:</b> $\nabla f = (2x_1+x_2^2,\;\; 2x_2+2x_1x_2)^T$</p>
<p><b>2. Set it to 0.</b> The second equation is a product: $2x_2(1+x_1) = 0$. A product is 0 if one of its factors is 0. So there are <b>two cases</b>:</p>
<ul><li>$x_2 = 0$: the first equation gives $x_1 = 0$. The point is $(0,0)$.</li>
<li>$x_1 = -1$: the first equation gives $x_2^2 = 2$. The points are $(-1,\sqrt2)$ and $(-1,-\sqrt2)$.</li></ul>
<p><b>3. Hessian:</b> this time it depends on the point. So put in every point:</p>
$$H = \begin{pmatrix}2&2x_2\\2x_2&2+2x_1\end{pmatrix},\quad H(0,0) = \begin{pmatrix}2&0\\0&2\end{pmatrix},\quad H(-1,\pm\sqrt2) = \begin{pmatrix}2&\pm2\sqrt2\\\pm2\sqrt2&0\end{pmatrix}$$
<p>At $(0,0)$ both eigenvalues are 2: a <b>local minimum</b>. At the other two points the eigenvalues are 4 and −2: two <b>saddle points</b>.</p>
<p>The minimum is only local. $f(0,0) = 0$, but $f(-2,3) = 4+9-18 = -5$ is lower.</p></div>
<div class="box trap"><b>Common mistake</b><p>Do not divide the equation $2x_2(1+x_1) = 0$ by $x_2$. You would lose the case $x_2 = 0$, and with it the minimum.</p></div>
<h3>What if an eigenvalue is 0?</h3>
<ul>
<li><b>Positive, negative and 0</b>, for example 3, −5, 0: the matrix is still indefinite. The point is no minimum and no maximum.</li>
<li><b>Only positive and 0</b> (positive semidefinite): the Hessian gives no answer. Look at the function itself. At $(0,0)$ both $x_1^2+x_2^4$ and $x_1^2+x_2^3$ have the eigenvalues 2 and 0. The first one is never below 0, so it is a minimum. The second one is negative for $x_1 = 0$, $x_2 < 0$, so it is not.</li>
</ul>
<h3>The way without a Hessian</h3>
<p>Walk away from the critical point along one axis at a time. If $f$ gets larger in one direction and smaller in another, the point is no minimum and no maximum.</p>
<p>Example: $f(x_1,x_2) = 3x_1^2-5x_2^4$ at $(0,0)$, where $f = 0$. Along $x_1$: $f(t,0) = 3t^2 > 0$. Along $x_2$: $f(0,t) = -5t^4 < 0$. So it is a saddle point ✓</p>
<h2>Convex functions: only one valley</h2>
<p>A function is <b>convex</b> if the straight line between any two points of its graph never lies below the graph:</p>
$$f(\lambda x_1 + (1-\lambda)x_2) \le \lambda f(x_1) + (1-\lambda) f(x_2), \quad \lambda\in[0,1]$$
<p><b>Strictly convex</b> means: for $x_1 \ne x_2$ and $\lambda\in(0,1)$ there is a real "$<$" and never "$=$". $f$ is (strictly) <b>concave</b> if $-f$ is (strictly) convex.</p>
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
<li>With many variables: if the Hessian is positive semidefinite everywhere, $f$ is convex. If it is positive definite everywhere, $f$ is <b>strictly</b> convex. With one variable the Hessian has only one number, $f''(x)$, so this is the same test.</li>
</ul>
<h3>How to prove that a function is convex (or not)</h3>
<p><b>To show "not convex", one example is enough.</b> Take $\sin(x)$ with $x_1 = 0$, $x_2 = \pi$, $\lambda = 0.5$. The graph in the middle is $\sin(\frac\pi2) = 1$. The connecting line is at $0.5\cdot0 + 0.5\cdot0 = 0$. The line is <i>below</i> the graph, so $\sin$ is not convex.</p>
<p><b>To show "convex", use a rule.</b> If $f$ and $g$ are convex, these are convex, too:</p>
<div class="table"><table>
<tr><th>Rule</th><th>Example</th></tr>
<tr><td>the maximum $\max(f,g)$</td><td>$|x| = \max(x,-x)$ and $\text{ReLU}(x) = \max(0,x)$</td></tr>
<tr><td>the sum $f+g$</td><td>$x^2 + e^x$; a loss that adds up over all samples</td></tr>
<tr><td>$f(h(x))$, if the inner $h$ is linear or affine-linear</td><td>$e^{2x+1}$; the loss of logistic regression with $z=\theta^Tx$ inside</td></tr>
</table></div>
<details><summary>Show me the three proofs</summary>
<p>Write $m = \lambda x_1+(1-\lambda)x_2$ for the point in between.</p>
<p><b>Maximum.</b> Let $h = \max(f,g)$. At $m$, $h$ is equal to $f$ or to $g$. If it is $f$: $h(m) = f(m) \le \lambda f(x_1)+(1-\lambda)f(x_2) \le \lambda h(x_1)+(1-\lambda)h(x_2)$. The first step uses that $f$ is convex, the second that $f \le h$ everywhere. For $g$ it is the same.</p>
<p><b>Sum.</b> $(f+g)(m) = f(m)+g(m)$. Use the convexity of both and sort the terms: $\le \lambda (f+g)(x_1) + (1-\lambda)(f+g)(x_2)$.</p>
<p><b>Linear inside.</b> Because $h$ is linear, $h(m) = \lambda h(x_1)+(1-\lambda)h(x_2)$. Then $f(h(m)) \le \lambda f(h(x_1)) + (1-\lambda)f(h(x_2))$, because $f$ is convex.</p></details>
<details><summary>Proof: a strictly convex function has at most one minimum</summary>
<p>Suppose there are two different minima $a \ne b$. For a convex function, both are global, so $f(a) = f(b)$. Go to a point between them. Strict convexity says</p>
$$f(\lambda a+(1-\lambda)b) < \lambda f(a)+(1-\lambda)f(b) = f(a)$$
<p>So there is a point that is lower than the global minimum. That is impossible, so there cannot be two minima.</p></details>
<div class="box trap"><b>Common mistake</b><p>"Strictly convex means there is a minimum." No! It means there is <b>at most one</b>. $e^x$ is strictly convex but has no minimum: it only gets closer and closer to 0.</p></div>
<p>The loss of linear, logistic and softmax regression is convex. The loss of a deep network is <b>not</b> convex. That is why training is harder there.</p>

<h2>Matrices: many calculations at once</h2>
<p>An $m\times n$ matrix has $m$ rows and $n$ columns. The <b>transpose</b> $A^T$ swaps rows and columns. A matrix is <b>symmetric</b> if $A = A^T$. For example, $X^TX$ is always symmetric.</p>
<div class="box"><b>The easy operations</b>
<p>$A = \begin{pmatrix}1&2\\3&4\end{pmatrix}$ and $B = \begin{pmatrix}0&-1\\2&1\end{pmatrix}$:</p>
$$A+B = \begin{pmatrix}1&1\\5&5\end{pmatrix},\;\; 2A = \begin{pmatrix}2&4\\6&8\end{pmatrix},\;\; A^T = \begin{pmatrix}1&3\\2&4\end{pmatrix}$$
<p>You can only add matrices of the same shape. Rules: $A+B = B+A$, $\;c(A+B) = cA + cB$, $\;(A+B)^T = A^T + B^T$, $\;(A^T)^T = A$.</p></div>
<details><summary>Good to know: the adjoint matrix (complex numbers)</summary><p>If a matrix contains complex numbers ($j$ is the imaginary unit), you often need the <b>conjugate transpose</b> $A^* = \overline{A}^T$: change the sign of every imaginary part, then swap rows and columns.</p>
$$A = \begin{pmatrix}1+2j&3\\4j&5\end{pmatrix} \;\Rightarrow\; A^* = \begin{pmatrix}1-2j&-4j\\3&5\end{pmatrix}$$
<p>If $A^* = A$, the matrix is called <b>(self-)adjoint</b>. For real matrices this is the same as symmetric.</p></details>
<p><b>Multiplication:</b> each number of the result is one row of the left matrix times one column of the right matrix. As a formula: $c_{ij} = \sum_k a_{ik}\,b_{kj}$.</p>
<figure class="widget" data-widget="matmul"></figure>
<div class="box keep"><b>Remember the shape rule</b><p>$(m\times \mathbf{n})\cdot(\mathbf{n}\times k) = (m\times k)$. The two inner numbers must be equal, and they disappear.</p></div>
<ul>
<li>The order matters: in general $AB \ne BA$.</li>
<li>$(AB)^T = B^TA^T$. The order turns around.</li>
<li>$A(BC) = (AB)C$, $\;A(B+C) = AB + AC$, $\;(A+B)C = AC + BC$, and a number $\lambda$ can stand anywhere: $(\lambda A)B = \lambda(AB) = A(\lambda B)$.</li>
</ul>
<h3>Matrix times vector: mix the columns</h3>
<p>There is a second way to see $Ax$. The numbers in $x$ say how much of each <b>column</b> of $A$ you take:</p>
$$\begin{pmatrix}1&2\\3&4\end{pmatrix}\begin{pmatrix}5\\-1\end{pmatrix} = 5\begin{pmatrix}1\\3\end{pmatrix} - 1\begin{pmatrix}2\\4\end{pmatrix} = \begin{pmatrix}3\\11\end{pmatrix}$$
<h3>A whole layer in one line</h3>
<p>In this course, $w_{iq}$ is the weight from input $i$ to neuron $q$. So $W$ has one row per input and one column per neuron, and a layer is</p>
$$h = f(W^Tx + b)$$
<div class="box"><b>Worked example: 3 inputs, 2 neurons</b><p>$W$ has the shape $3\times 2$, so $W^T$ is $2\times 3$. With $x$ of shape $3\times1$: $(2\times3)(3\times1) = 2\times 1$. That is one number for each neuron. ✓</p></div>
<p><b>The bias trick.</b> The slides often put the bias into the matrix. Add one more row with the biases to $W$, and add a 1 at the end of $x$. Then no extra "$+\,b$" is needed:</p>
$$\begin{pmatrix}w_{11}&w_{21}&b_1\\w_{12}&w_{22}&b_2\end{pmatrix}\begin{pmatrix}x_1\\x_2\\1\end{pmatrix} = \begin{pmatrix}w_{11}x_1+w_{21}x_2+b_1\\w_{12}x_1+w_{22}x_2+b_2\end{pmatrix}$$
<p>With $N$ inputs and $M$ neurons, this bigger $W$ has the shape $(N+1)\times M$. (Above you see its transpose.)</p>
<p>A map $f$ is <b>linear</b> if two things are always true: $f(x+y) = f(x)+f(y)$ and $f(c\,x) = c\,f(x)$. $f(x) = Ax$ is linear. $g(x) = Ax + b$ is called <b>affine-linear</b>, because of the extra shift $b$. (Check: a linear map always sends 0 to 0, but $g(0) = b$.)</p>

<h2>Norms: how long is a vector?</h2>
$$\|x\|_1 = \sum_i |x_i| \qquad \|x\|_2 = \sqrt{\sum_i x_i^2}$$
<div class="box"><b>Example</b><p>$x = (3,-4)^T$: $\|x\|_1 = 7$ (walk along the streets) and $\|x\|_2 = \sqrt{9+16} = 5$ (fly in a straight line).</p></div>
<p>Both belong to one family, the <b>$L_p$ norm</b>: $\|x\|_p = \left(\sum_i|x_i|^p\right)^{1/p}$. (The slides write it for $p > 0$. All three rules below are true only for $p \ge 1$.) For very large $p$ only the largest value counts: $\|x\|_\infty = \max_i|x_i|$, here 4.</p>
<p>Every norm must follow three rules:</p>
<ol><li>$\|x\| \ge 0$, and it is 0 only for the zero vector (<b>positive definiteness</b>).</li><li>$\|c\,x\| = |c|\cdot\|x\|$ (<b>positive homogeneity</b>). Twice as long a vector has twice the norm.</li><li>$\|x+y\| \le \|x\| + \|y\|$ (<b>triangle inequality</b>). A detour is never shorter than the direct way.</li></ol>
<p><b>Unit vector:</b> divide a vector by its length, and it has length 1 but the same direction. For $x = (3,-4)^T$: $\frac{x}{\|x\|_2} = (0.6, -0.8)^T$, and $\sqrt{0.36+0.64} = 1$ ✓</p>
<p>$\|x-y\|_2$ is the distance between two points. The loss functions of the next lecture use exactly this.</p>
<p>We need the L2 norm again in <a href="#/l/07-2">lecture 07-2</a>, to keep weights small.</p>`,
  practice: [
    { q: String.raw`<p>Calculate the derivatives: (a) $4x^3 - 2x$, (b) $e^{3x}$, (c) $\ln(x^2+1)$.</p>`, hints: ['(b) and (c) need the chain rule: outer slope times inner slope.'], a: String.raw`<p>(a) $12x^2 - 2$ &nbsp; (b) $3e^{3x}$ &nbsp; (c) $\frac{1}{x^2+1}\cdot 2x = \frac{2x}{x^2+1}$</p>` },
    { q: String.raw`<p>Let $f(x_1,x_2) = x_1^2 + x_2^2 - 4x_1 + 2x_2$. Find the critical point and decide what type it is.</p>`, hints: ['Set both partial derivatives to 0.', 'The Hessian contains the second derivatives. Here it is the same at every point.'], a: String.raw`<p>$\nabla f = (2x_1 - 4,\; 2x_2 + 2)^T = 0$ gives $x_1 = 2$, $x_2 = -1$. The Hessian is $\begin{pmatrix}2&0\\0&2\end{pmatrix}$ with eigenvalues 2 and 2, both positive. So it is a local minimum. The function is convex, so it is also the global minimum.</p>` },
    { q: String.raw`<p>$A$ is $4\times3$, $B$ is $3\times2$, $x$ is $4\times1$. Which products are possible, and what shape do they have? $AB$, $BA$, $A^Tx$, $Ax$</p>`, hints: ['Write the shapes next to each other and compare the inner numbers.'], a: String.raw`<p>$AB$: $(4\times3)(3\times2) = 4\times2$ ✓. $BA$: $(3\times2)(4\times3)$, 2 ≠ 4, not possible. $A^Tx$: $(3\times4)(4\times1) = 3\times1$ ✓. $Ax$: $(4\times3)(4\times1)$, not possible.</p>` },
    { q: String.raw`<p>Show that $\text{ReLU}(x) = \max(0,x)$ is convex. Use this fact: the maximum of two convex functions is convex.</p>`, hints: ['Which two functions are inside the maximum? Are they convex?'], a: String.raw`<p>$f(x) = 0$ and $g(x) = x$ are both linear. For linear functions, the convexity condition holds with "=", so both are convex. ReLU is their maximum, so it is convex too.</p>` },
    { q: String.raw`<p>Let $f(x_1,x_2,x_3) = x_1^2 + 2x_2^2 - x_3^2 - 4x_2 + 2x_3$. Find the critical point, write down the Hessian and decide.</p>`, hints: ['Set the three partial derivatives to 0.', 'For a diagonal matrix, the eigenvalues are the numbers on the diagonal.'], a: String.raw`<p>$\nabla f = (2x_1,\; 4x_2-4,\; -2x_3+2)^T = 0$ gives $(0,1,1)$. The Hessian is $\begin{pmatrix}2&0&0\\0&4&0\\0&0&-2\end{pmatrix}$. The eigenvalues 2, 4 and −2 have different signs, so it is a <b>saddle point</b>.</p>` },
    { q: String.raw`<p>Show that $H = X^TX$ is positive semidefinite for every matrix $X$.</p>`, hints: [String.raw`Look at $v^TX^TXv$ and use $(Xv)^T = v^TX^T$.`], a: String.raw`<p>$v^TX^TXv = (Xv)^T(Xv) = \|Xv\|_2^2 \ge 0$ for every $v$. This is why the loss of linear regression is convex.</p>` },
    { q: String.raw`<p>Let $f(x) = -\ln\sigma(x)$ (the cross-entropy for a sample with $y=1$). (a) Show that $f'(x) = \sigma(x)-1$. (b) Show that $f$ is strictly convex.</p>`, hints: [String.raw`Chain rule: outer function $-\ln u$ with slope $-\frac1u$, inner function $\sigma(x)$.`, String.raw`For (b), derive once more. The derivative of $\sigma$ is $\sigma(1-\sigma)$. Is it always positive?`], a: String.raw`<p>(a) $f'(x) = -\frac{1}{\sigma(x)}\cdot\sigma(x)(1-\sigma(x)) = -(1-\sigma(x)) = \sigma(x)-1$.</p><p>(b) $f''(x) = \sigma(x)(1-\sigma(x)) = \frac{e^{-x}}{(1+e^{-x})^2}$. Both factors lie between 0 and 1, so $f''(x) > 0$ for every $x$. So $f$ is strictly convex. ✓</p>` },
    { q: String.raw`<p>$A = \begin{pmatrix}2&1\\0&3\end{pmatrix}$, $B = \begin{pmatrix}1&-1\\4&2\end{pmatrix}$. Calculate $AB$, $BA$ and check $(AB)^T = B^TA^T$.</p>`, hints: ['Row of the left matrix times column of the right matrix.'], a: String.raw`<p>$AB = \begin{pmatrix}6&0\\12&6\end{pmatrix}$, $BA = \begin{pmatrix}2&-2\\8&10\end{pmatrix}$. They are different: the order matters.</p><p>$(AB)^T = \begin{pmatrix}6&12\\0&6\end{pmatrix}$ and $B^TA^T = \begin{pmatrix}1&4\\-1&2\end{pmatrix}\begin{pmatrix}2&0\\1&3\end{pmatrix} = \begin{pmatrix}6&12\\0&6\end{pmatrix}$ ✓</p>` },
    { q: String.raw`<p>Let $f(x_1,x_2) = x_1^2x_2 - 2x_1^2 - x_2^2$. Find <b>all</b> critical points and decide what type they are.</p>`, hints: ['The first equation is a product. Which two cases are there?', 'The Hessian contains x. Put in every point separately.', 'For a 2 × 2 matrix: if the determinant is negative, the eigenvalues have different signs.'], a: String.raw`<p>$\nabla f = (2x_1x_2-4x_1,\; x_1^2-2x_2)^T$. The first equation is $2x_1(x_2-2) = 0$.</p><p>Case $x_1 = 0$: then $x_2 = 0$. Case $x_2 = 2$: then $x_1^2 = 4$, so $x_1 = \pm2$. Critical points: $(0,0)$, $(2,2)$, $(-2,2)$.</p>$$H = \begin{pmatrix}2x_2-4&2x_1\\2x_1&-2\end{pmatrix}$$<p>$(0,0)$: eigenvalues −4 and −2, a <b>local maximum</b>. $(\pm2,2)$: the determinant is $0\cdot(-2)-(\pm4)^2 = -16 < 0$, so two <b>saddle points</b>.</p>` },
    { q: String.raw`<p>$A = \begin{pmatrix}4&-2\\-2&1\end{pmatrix}$. Calculate the eigenvalues. Is $A$ positive definite, positive semidefinite or indefinite? Check your answer with $x^TAx$.</p>`, hints: [String.raw`Solve $(4-\lambda)(1-\lambda)-(-2)(-2) = 0$.`, String.raw`$x^TAx = 4x_1^2-4x_1x_2+x_2^2$ is a complete square.`], a: String.raw`<p>$\lambda^2-5\lambda = 0$ gives $\lambda = 0$ and $\lambda = 5$. No eigenvalue is negative, but one is 0: $A$ is positive <b>semi</b>definite, not positive definite.</p><p>Check: $x^TAx = (2x_1-x_2)^2 \ge 0$. It is 0 for $x = (1,2)^T$, although this is not the zero vector. ✓</p>` },
    { q: String.raw`<p>Let $g(x) = -\ln(1-\sigma(x))$ (the cross-entropy for a sample with $y=0$). Calculate $g'(x)$ and $g''(x)$. Is $g$ convex?</p>`, hints: [String.raw`Chain rule: the outer slope is $-\frac{1}{1-\sigma(x)}$, the inner slope is $-\sigma'(x)$.`, String.raw`Use $\sigma' = \sigma(1-\sigma)$. A lot cancels.`], a: String.raw`<p>$g'(x) = -\frac{1}{1-\sigma(x)}\cdot\big(-\sigma(x)(1-\sigma(x))\big) = \sigma(x)$.</p><p>$g''(x) = \sigma(x)(1-\sigma(x)) = \frac{e^{-x}}{(1+e^{-x})^2} > 0$ for every $x$. So $g$ is strictly convex.</p><p>It is the same second derivative as for $-\ln\sigma(x)$. Your result may look different, for example $\frac{e^{-3x}}{(e^{-x}+e^{-2x})^2}$. Divide the top and the bottom by $e^{-2x}$ and you get the same.</p>` },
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
    { q: String.raw`Derivative of $e^{-2x^2}$?`, o: [String.raw`$-4x\,e^{-2x^2}$`, String.raw`$e^{-2x^2}$`, String.raw`$-2x^2e^{-2x^2-1}$`, String.raw`$e^{-4x}$`], why: 'The outer function e stays, times the inner slope −4x.' },
    { q: 'Which function is convex but not strictly convex?', o: [String.raw`$|x|$`, String.raw`$x^2$`, String.raw`$e^x$`, String.raw`$\sin x$`], why: 'The absolute value has straight parts, so the connecting line can lie on the graph. The sine is not convex at all.' },
    { q: String.raw`What is $\|(1,-2,2)\|_2$?`, o: ['3', '5', '1', '9'], why: String.raw`$\sqrt{1+4+4} = 3$. The L1 norm is 5.` },
    { q: String.raw`$f$ and $g$ are convex. Which function is NOT always convex?`, o: [String.raw`$f - g$`, String.raw`$f + g$`, String.raw`$\max(f, g)$`, String.raw`$f(2x+1)$`], why: String.raw`Example: $f(x) = 0$ and $g(x) = x^2$ give $-x^2$, which bends downwards.` },
  ],
  ask: [
    ['When is a function continuous at a point? Give an example of a function that is not.', String.raw`If $\lim_{x\to\bar x}f(x) = f(\bar x)$. The step function (0 for $x<0$, 1 for $x\ge0$) is not continuous at 0: from the left the limit is 0, but $f(0)=1$.`],
    ['What does the derivative mean geometrically?', String.raw`$\frac{f(x+h)-f(x)}{h}$ is the slope of the line through two points of the graph. For $h\to0$ it becomes the slope of the <b>tangent</b> at $x$.`],
    ['What is the gradient, and in which direction does it point?', String.raw`The vector of all partial derivatives. It points in the direction of the steepest increase. Gradient descent goes in the opposite direction.`],
    [String.raw`$\nabla f(a) = 0$. How do you find out whether $a$ is a minimum?`, String.raw`Calculate the Hessian at $a$. All eigenvalues positive (positive definite): local minimum. All negative: local maximum. Mixed signs (indefinite): saddle point.`],
    ['Define a convex function. Why is convexity useful for training?', String.raw`$f(\lambda x_1+(1-\lambda)x_2) \le \lambda f(x_1)+(1-\lambda)f(x_2)$ for all $\lambda\in[0,1]$. Every local minimum is also a global minimum, so training cannot get stuck in a wrong valley.`],
    ['Does every strictly convex function have a minimum?', String.raw`No. It has <b>at most one</b>. $e^x$ is strictly convex but has no minimum.`],
    ['What is the difference between a linear and an affine-linear map?', String.raw`$f(x) = Ax$ is linear: $f(x+y)=f(x)+f(y)$ and $f(\lambda x)=\lambda f(x)$. $g(x) = Ax+b$ has an additional shift and is affine-linear. One layer without activation is affine-linear.`],
    ['Which three properties does every norm have?', String.raw`(1) $\|x\|\ge0$, and 0 only for $x=0$. (2) $\|\lambda x\| = |\lambda|\,\|x\|$. (3) $\|x+y\|\le\|x\|+\|y\|$ (triangle inequality).`],
  ],
});
