DL.lesson({
  id: '08-3', part: 'Network architectures', title: 'LSTM, attention and transformers', what: 'Gates, query-key-value, multi-head attention, GPT', mins: 90,
  slides: 'DEL-08-3-Attention-Transformer, pages 3–102',
  body: String.raw`
<h2>LSTM: a memory with gates</h2>
<p>A simple RNN forgets quickly. An <b>LSTM</b> (long short-term memory) has a second line for its memory, the <b>cell state</b> $C_t$. Three gates control it. A gate is a sigmoid, so its value is between 0 (closed) and 1 (open).</p>
<div class="table"><table>
<tr><th>Gate</th><th>Question it answers</th></tr>
<tr><td><b>Forget gate</b> $F_t$</td><td>How much of the old memory do I keep?</td></tr>
<tr><td><b>Input gate</b> $I_t$</td><td>How much of the new information do I write down?</td></tr>
<tr><td><b>Output gate</b> $O_t$</td><td>How much of the memory do I show now?</td></tr>
</table></div>
<p>All gates look at the same two things: the new input $x_t$ and the last hidden state $h_{t-1}$. They have the same formula, but each one has its own weights:</p>
$$\begin{aligned}F_t &= \sigma(W_{xf}x_t + W_{hf}h_{t-1} + b_f)\\ I_t &= \sigma(W_{xi}x_t + W_{hi}h_{t-1} + b_i)\\ O_t &= \sigma(W_{xo}x_t + W_{ho}h_{t-1} + b_o)\\ \tilde C_t &= \tanh(W_{xc}x_t + W_{hc}h_{t-1} + b_c)\end{aligned}$$
<p>$\tilde C_t$ is the new information, the <b>candidate</b>. The lecture calls it <b>internal state</b> or <b>input node</b>, and it calls $C_t$ the <b>memory cell state</b>. Then the memory is updated:</p>
$$C_t = F_t\odot C_{t-1} + I_t\odot\tilde C_t \qquad\qquad h_t = O_t\odot\tanh(C_t)$$
<p>In words: <b>new memory = kept part of the old memory + chosen part of the new information</b>.</p>
<div class="box"><b>Worked example</b><p>The weighted sums inside the gates are: forget 1, input 0, output 2, candidate 0.5. The old memory is $C_{t-1} = 1$.</p>
<p>$F_t = \sigma(1) = 0.731$, $\;I_t = \sigma(0) = 0.5$, $\;O_t = \sigma(2) = 0.881$, $\;\tilde C_t = \tanh(0.5) = 0.462$<br>$C_t = 0.731\cdot1 + 0.5\cdot0.462 = 0.962$<br>$h_t = 0.881\cdot\tanh(0.962) = 0.881\cdot0.745 = 0.656$</p></div>
<figure class="widget" data-widget="lstm"></figure>
<div class="box easy"><b>In plain words</b><p>The cell state is a notebook. The forget gate is an eraser, the input gate is a pen, and the output gate decides which page you read aloud.</p></div>
<p><b>Why does it help?</b> The memory is changed only by a multiplication with $F_t$ and an addition. If $F_t\approx1$, the gradient flows back almost unchanged.</p>
<h3>GRU: the smaller sister</h3>
<p>A <b>GRU</b> has only two gates and no separate cell state. The <b>reset gate</b> $R_t$ decides how much of the past is used for the new candidate. The <b>update gate</b> $Z_t$ mixes old and new:</p>
$$\begin{aligned}R_t &= \sigma(W_{xr}x_t + W_{hr}h_{t-1} + b_r)\\ Z_t &= \sigma(W_{xz}x_t + W_{hz}h_{t-1} + b_z)\\ \tilde h_t &= \tanh(W_{xh}x_t + W_{hh}(R_t\odot h_{t-1}) + b_h)\\ h_t &= Z_t\odot h_{t-1} + (1-Z_t)\odot\tilde h_t\end{aligned}$$
<ul><li>$Z_t = 1$: keep the old state, ignore the new word. $Z_t = 0$: take only the candidate.</li><li>$R_t = 0$: the candidate forgets the past and looks only at $x_t$.</li><li>The lecture writes $(R_t\odot h_{t-1})W_{hh}$, with the matrix on the right. This is only another way to write it. Important: first multiply with $R_t$, then with $W_{hh}$.</li></ul>
<div class="box"><b>Worked example</b><p>$h_{t-1} = 0.5$, $x_t = 1$, $R_t = 0.5$, $Z_t = 0.25$, $W_{xh} = W_{hh} = 1$, no bias.</p><p>$\tilde h_t = \tanh(1 + 0.5\cdot0.5) = \tanh(1.25) = 0.848$<br>$h_t = 0.25\cdot0.5 + 0.75\cdot0.848 = 0.761$</p></div>
<div class="box trap"><b>Careful with other books</b><p>Some books and programs swap $Z_t$ and $1-Z_t$. The idea is the same. In the exam, use the version from the lecture.</p></div>
<h3>How many parameters?</h3>
<p>An Elman cell has one set of weights ($W_{xh}$, $W_{hh}$, $b_h$). An LSTM has <b>four</b> such sets (three gates and the candidate), a GRU has <b>three</b> (two gates and the candidate). With $n$ inputs and $h$ hidden neurons:</p>
$$\text{LSTM: } 4\,(n\cdot h + h\cdot h + h), \qquad \text{GRU: } 3\,(n\cdot h + h\cdot h + h)$$
<p>Example with $n = 10$, $h = 20$: one set is $200+400+20 = 620$. LSTM: 2480, GRU: 1860.</p>
<h3>Limits of LSTM and GRU</h3>
<ul>
<li><b>Many parameters:</b> longer training, more memory, and a higher risk of <b>overfitting</b>.</li>
<li><b>Hard to interpret:</b> it is difficult to understand what the gates do.</li>
<li><b>Not parallel:</b> they read one word after another. $h_t$ can only be calculated after $h_{t-1}$.</li>
<li><b>Vanishing or exploding gradients</b> are still possible with very long sequences or very deep networks.</li>
</ul>

<h2>Sequence to sequence, and its problem</h2>
<p><b>Sequence-to-sequence</b> (seq2seq) means: a sequence goes in, another sequence comes out. Examples: translation, summary of a text, chatbots, a sentence that describes an image.</p>
<p>For translation, an <b>encoder</b> RNN reads the English sentence. Its last hidden state is the <b>context vector</b> $c$. A <b>decoder</b> RNN writes the French sentence from it. It begins with a special word [START], uses every word it wrote as the next input, and ends when it writes [STOP].</p>
<div class="table"><table>
<tr><th>Part</th><th>Without attention</th><th>With attention</th></tr>
<tr><td>Encoder</td><td>$h_i = e(x_i, h_{i-1})$</td><td>the same, but keep <b>all</b> $h_i$</td></tr>
<tr><td>Context</td><td>$c = h_m$, one for everything</td><td>$c_j = \sum_i\alpha_{i,j}h_i$, a new one for each output word $j$ ($i$ counts the inputs)</td></tr>
<tr><td>Decoder</td><td>$s_j = d(y_{j-1}, s_{j-1}, c)$</td><td>$s_j = d(y_{j-1}, s_{j-1}, c_j)$</td></tr>
</table></div>
<p>Here $y_{j-1}$ is the word that was written last, and $s_j$ is the state of the decoder.</p>
<details><summary>The three versions of the decoder in formulas</summary>
<p>1. No extra context. The decoder only starts with $s_0 = h_m$:</p>$$s_j = \tanh\left(W\begin{bmatrix}y_{j-1}\\s_{j-1}\end{bmatrix}+b\right)$$
<p>2. The same context $c = h_m$ in every step:</p>$$s_j = \tanh\left(W\begin{bmatrix}y_{j-1}\\s_{j-1}\\c\end{bmatrix}+b\right)$$
<p>3. With attention: the same formula, but with a new $c_j$ in every step.</p>
<p>The big brackets mean: write the vectors below each other to get one long vector.</p></details>
<div class="box trap"><b>The bottleneck</b><p>The whole sentence, short or 50 words long, must fit into one vector $c$. The beginning of long sentences is lost.</p></div>

<h2>Attention: look at the important parts</h2>
<p>The idea of Bahdanau: do not use one context for everything. For <b>each output word</b>, look back at <b>all</b> encoder states $h_1,\dots,h_m$ and decide which ones are important now.</p>
<ol>
<li><b>Score:</b> how well does encoder state $h_i$ fit the last decoder state? For output word $j$: $\;e_i = \text{align}(h_i, s_{j-1})$. The first word uses $s_0 = h_m$. ($s_j$ does not exist yet, because it needs $c_j$.)</li>
<li><b>Softmax:</b> turn scores into weights $\alpha_i$ that add up to 1.</li>
<li><b>Weighted sum:</b> $c = \alpha_1h_1 + \dots + \alpha_mh_m$</li>
</ol>
<div class="box easy"><b>In plain words</b><p>When you translate a long sentence, you do not learn it by heart. For each word you look back at the part of the original that you need now.</p></div>
<h3>How is the score calculated?</h3>
<ul>
<li><b>Additive</b> (Bahdanau; in the lecture: the <b>align function</b> with a fully connected layer): a tiny network with trainable $v$ and $W$. The same $v$ and $W$ are used for all $h_i$ and all decoder states: $\;e_i = v^T\tanh(W[h_i; s])$. The sign $[h_i;s]$ means: write both vectors below each other.</li>
<li><b>Scaled dot product</b> (modern): $\;e_i = \dfrac{h_i\cdot s}{\sqrt D}$. Nothing to learn in this step, and very fast as a matrix product.</li>
</ul>
<div class="box"><b>Worked example</b><p>Three encoder states with one number each, $h = (4, 2, -1)$. The scores are $e = (2, 1, 0)$.</p><p>Softmax: $\alpha = (0.665, 0.245, 0.090)$. Context: $c = 0.665\cdot4 + 0.245\cdot2 - 0.090\cdot1 = 3.06$.</p><p>Mostly the first word, a little of the second one.</p></div>
<h3>What do the attention weights show?</h3>
<p>Write the weights of a translation as a table: one row for each output word, one column for each input word. Example: "the red car" → "la voiture rouge".</p>
<div class="table"><table>
<tr><th></th><th>the</th><th>red</th><th>car</th></tr>
<tr><td>la</td><td><b>0.9</b></td><td>0.0</td><td>0.1</td></tr>
<tr><td>voiture</td><td>0.0</td><td>0.1</td><td><b>0.9</b></td></tr>
<tr><td>rouge</td><td>0.0</td><td><b>0.9</b></td><td>0.1</td></tr>
</table></div>
<p>If the word order is the same in both languages, the large weights are on the <b>diagonal</b>. In French the adjective comes after the noun, so here two weights are <b>not</b> on the diagonal. Nobody tells the network this: it learns it from examples.</p>
<figure class="widget" data-widget="align"></figure>
<p>Attention does not use the positions of the $h_i$. It treats them as a set without order. So the input does not have to be a sentence: any set of vectors is possible, for example parts of an image.</p>
<h3>Two extreme cases</h3>
<ul>
<li>One weight is 1 and all others are 0: attention takes exactly one value. That is like looking up <b>one entry in a database</b>.</li>
<li>All weights are equal, $\alpha_i = \frac1m$: attention takes the simple average. That is <b>average pooling</b>.</li>
</ul>
<p>Real attention is somewhere in between, and the network learns where.</p>
<h3>Attention for images: write a sentence about a photo</h3>
<p><b>First without attention:</b> a CNN turns the photo into feature maps $z$. A small MLP turns $z$ into one vector $h_0 = f_W(z)$. This vector is the start state of the decoder RNN and also the context, $c = h_0$. The problem is the same as in translation: for a long description, everything must fit into one vector.</p>
<p>For <b>image captioning</b>, a CNN is the encoder. Its feature map has the shape $H\times W\times D$: for each of the $H\cdot W$ places in the image there is one vector with $D$ numbers. These places play the role of the words.</p>
<ol><li>Score each place against the last decoder state: $e_{x,y} = \text{align}(h_{j-1}, z_{x,y})$, shape $H\times W$. (For images the lecture calls the decoder states $h$, not $s$.)</li><li>Softmax over <b>all</b> places. The weights are a "heat map" that shows where the network looks.</li><li>Weighted sum of the vectors: one context vector with $D$ numbers.</li><li>The decoder writes one word. Then repeat with the new state.</li></ol>
<p>When it writes "dog", the weights are large around the dog. For calculation, the map is stretched into a table with $N = H\cdot W$ rows and $D$ columns, the same form as a sentence with $N$ words.</p>

<h2>First: words become vectors</h2>
<p>A computer cannot calculate with words. So a text is cut into <b>tokens</b> (words or pieces of words), and every token gets a list of $D$ numbers, its <b>embedding</b>. The numbers are learned. Words with a similar meaning get similar vectors, for example "cat" and "dog". <b>Directions</b> have a meaning too: the step from "king" to "queen" is almost the same as the step from "uncle" to "aunt", so $E(\text{queen})-E(\text{king})\approx E(\text{aunt})-E(\text{uncle})$.</p>
<p><b>The problem:</b> this first embedding is always the same, but the meaning depends on the neighbours. A "bank" can be a place for money or the side of a river. <b>The idea of attention:</b> look at the other words and calculate what must be <b>added</b> to the vector, so that it points to the correct meaning:</p>
$$E' = E + \Delta E$$
<p>In "the bank of the river", the word "river" gives information to "bank". Attention calculates this $\Delta E$.</p>

<h2>Query, key and value</h2>
<p>Modern attention uses three roles. Think of a library:</p>
<ul>
<li><b>Query $Q$:</b> what I am looking for ("a book about cats").</li>
<li><b>Key $K$:</b> the label on each book, which I compare with my query.</li>
<li><b>Value $V$:</b> the content of the book, which I take home.</li>
</ul>
<p>A normal library gives you one book. Attention gives you a <b>mix</b> of all books: much from the ones that fit well, little from the others. In the lecture this is called a <b>dictionary look-up</b> with pairs $(k_1,v_1),\dots,(k_m,v_m)$.</p>
<p>Short version for the exam: the <b>query matches</b> others, the <b>key is matched</b>, the <b>value is averaged</b> with the weights.</p>
$$\text{Attention}(Q,K,V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$$
<ul>
<li>$QK^T$: compare each query with each key (dot product). A large number means that they fit.</li>
<li>$\sqrt{d_k}$: with long vectors the dot products get very large. Then softmax gives almost only 0 and 1, and its gradient is nearly 0. Dividing keeps the numbers moderate. Example: softmax of $(10,20,30)$ is $(0.00, 0.00, 1.00)$, but softmax of $(1,2,3)$ is $(0.09, 0.24, 0.67)$. The lecture says: large scores give a <b>low entropy</b>, the network is very confident.</li>
<li>What is $d_k$? With one head it is the full size $D$. With several heads it is the size of <b>one head</b>: $d_k = D_h = D/H$. So GPT-3 divides by $\sqrt{128}\approx11.3$, not by $\sqrt{12288}$.</li>
<li>softmax: weights that add up to 1, for each query (row by row).</li>
<li>times $V$: the weighted mix.</li>
</ul>
<p>With $M$ queries, $N$ keys and $N$ values, the shapes are:</p>
<div class="table"><table>
<tr><th>Step</th><th>Calculation</th><th>Shape</th></tr>
<tr><td>1. Scores</td><td>$QK^T$</td><td>$(M\times d_k)(d_k\times N) = M\times N$</td></tr>
<tr><td>2. Scale</td><td>divide by $\sqrt{d_k}$</td><td>$M\times N$</td></tr>
<tr><td>3. Weights</td><td>softmax in each row</td><td>$M\times N$, each row adds up to 1</td></tr>
<tr><td>4. Output</td><td>weights times $V$</td><td>$(M\times N)(N\times d_v) = M\times d_v$: one vector for each query</td></tr>
</table></div>
<div class="box trap"><b>Careful: rows or columns?</b><p>Here every word is a <b>row</b>. Then the scores are $QK^T$ and softmax goes over each <b>row</b>. <div class="box trap"><b>Careful: rows or columns?</b><p>On this page the <b>queries are the rows</b> of the table: $QK^T$, size $M\times N$, softmax over each <b>row</b>. The pictures in the lecture turn the table: the <b>keys are the rows and the queries are the columns</b>, $KQ^T$, size $N\times M$, softmax over each <b>column</b>. The numbers are the same, but the table is transposed.</p><p>So the mask moves too. With $QK^T$ the $-\infty$ are in the <b>upper right</b> part. With $KQ^T$ they are in the <b>lower left</b> part. First check where the queries are. The rule is always: <b>the weights of one query add up to 1.</b></p></div> The rule is always: <b>the weights of one query add up to 1.</b></p></div>
<h3>Self-attention</h3>
<p>In <b>self-attention</b>, $Q$, $K$ and $V$ all come from the same input: $Q = XW_Q$, $K = XW_K$, $V = XW_V$. The three weight matrices are learned. (The lecture also writes $q_i = W_Q\,x_i$. There one word is a <b>column</b>, so the matrix stands on the left.) So each word asks all words of its own sentence: "Who is important for me?"</p>
<p>How did we get here? Step by step, attention became more flexible:</p>
<div class="table"><table>
<tr><th>Version</th><th>Query</th><th>Key</th><th>Value</th></tr>
<tr><td>Attention in an RNN</td><td>decoder state $s$</td><td>the inputs $x$ (or $h$)</td><td>the same inputs</td></tr>
<tr><td>General attention layer</td><td>comes from outside</td><td>$K = XW_K$</td><td>$V = XW_V$</td></tr>
<tr><td>Self-attention</td><td>$Q = XW_Q$</td><td>$K = XW_K$</td><td>$V = XW_V$</td></tr>
</table></div>
<p>With separate matrices, a word can ask for something different from what it offers. An example: a noun asks "is there an adjective before me?" (query), and an adjective says "I am an adjective" (key). That is why the largest score is often <b>not</b> between a word and itself.</p>
<figure class="widget" data-widget="attention"></figure>
<div class="box"><b>Worked example</b><p>Three words with 2 numbers each. To keep it simple, $Q=K=V=X$, so $d_k = 2$.</p>
$$X = \begin{pmatrix}1&0\\0&1\\1&1\end{pmatrix}\qquad QK^T = \begin{pmatrix}1&0&1\\0&1&1\\1&1&2\end{pmatrix}$$
<p>First row divided by $\sqrt2$: $(0.71, 0, 0.71)$. Softmax: $(0.40, 0.20, 0.40)$.</p>
<p>New vector of word 1: $0.40\cdot(1,0) + 0.20\cdot(0,1) + 0.40\cdot(1,1) = (0.80, 0.60)$.</p>
<p>Before, word 1 was $(1,0)$. Now it also contains something from its neighbours.</p></div>
<div class="box"><b>Worked example with weight matrices</b><p>Two words, and now the three matrices are different:</p>
$$X = \begin{pmatrix}1&2\\0&1\end{pmatrix},\quad W_Q = \begin{pmatrix}1&0\\0&1\end{pmatrix},\quad W_K = \begin{pmatrix}0&1\\1&0\end{pmatrix},\quad W_V = \begin{pmatrix}1&1\\0&2\end{pmatrix}$$
<p><b>1. Q, K, V:</b></p>
$$Q = \begin{pmatrix}1&2\\0&1\end{pmatrix},\quad K = \begin{pmatrix}2&1\\1&0\end{pmatrix},\quad V = \begin{pmatrix}1&5\\0&2\end{pmatrix}$$
<p><b>2. Scores, 3. scale, 4. softmax in each row:</b></p>
$$QK^T = \begin{pmatrix}4&1\\1&0\end{pmatrix}\;\xrightarrow{:\sqrt2}\;\begin{pmatrix}2.83&0.71\\0.71&0\end{pmatrix}\;\xrightarrow{\text{softmax}}\;\begin{pmatrix}0.893&0.107\\0.670&0.330\end{pmatrix}$$
<p><b>5. Times V:</b></p>
$$\begin{pmatrix}0.893&0.107\\0.670&0.330\end{pmatrix}\begin{pmatrix}1&5\\0&2\end{pmatrix} = \begin{pmatrix}0.893&4.68\\0.670&4.01\end{pmatrix}$$</div>
<figure class="widget" data-widget="qkv"></figure>
<pre><code>import torch

def attention(Q, K, V, mask=None):
    scores = Q @ K.transpose(-2, -1) / K.shape[-1] ** 0.5
    if mask is not None:                       # mask is True where looking is forbidden
        scores = scores.masked_fill(mask, float('-inf'))
    return torch.softmax(scores, dim=-1) @ V</code></pre>

<h2>Masked attention: no cheating</h2>
<p>GPT learns to predict the next word. Such a model is called <b>autoregressive</b>: it writes one word after another, and each new word depends on the words before. If it could see the next word during training, it would simply copy it. So we set the scores of all future words to $-\infty$. Softmax makes them exactly 0. Switch on the mask in the animation above and look at the table: the upper right part becomes 0. (In the lecture pictures the queries are the columns, so there the <b>lower left</b> part becomes 0.)</p>
<div class="box"><b>Worked example, now with the mask</b><p>The same three words as above. Scaled scores with mask, then softmax:</p>
$$\begin{pmatrix}0.71&-\infty&-\infty\\0&0.71&-\infty\\0.71&0.71&1.41\end{pmatrix}\;\longrightarrow\;\begin{pmatrix}1&0&0\\0.33&0.67&0\\0.25&0.25&0.50\end{pmatrix}$$
<p>Word 1 can only look at itself, so it stays $(1,0)$. Word 2 mixes words 1 and 2: $0.33\cdot(1,0)+0.67\cdot(0,1) = (0.33, 0.67)$. Word 3 is the last one and may look at everything.</p></div>

<h2>Multi-head attention</h2>
<p>One attention can look for one kind of relation. With $H$ <b>heads</b> we do it several times in parallel: one head can look at grammar, another at meaning. Each head works with smaller vectors of size $D_h = D/H$. At the end, the results are joined (<b>concatenated</b>) and multiplied by one more matrix $W_O$.</p>
<p>In programs this is done in a clever way: calculate one large $Q$, $K$ and $V$ with matrices of size $D\times D$, and then cut each of them into $H$ slices of width $D_h$. So more heads do <b>not</b> need more parameters.</p>
<div class="box"><b>Worked example: GPT-3</b><p>$D = 12{,}288$, $H = 96$ heads, so $D_h = 12288/96 = 128$. There are $L = 96$ layers.</p><p>Each layer has four matrices ($W_Q, W_K, W_V, W_O$) of size $D\times D$:</p>$$12288^2\cdot4\cdot96 \approx 58 \text{ billion weights}$$<p>That is about one third of all 175 billion weights in GPT-3.</p></div>
<h3>One sentence on its way through GPT-3</h3>
<p>$B$ = sentences in the batch, $T$ = tokens (word pieces) per sentence (GPT-3: up to 2,048), $D$ = 12,288. The lecture writes the split as $(B, T, 96, 128)$. The order of the axes is different, but the numbers are the same:</p>
<div class="table"><table>
<tr><th>Step</th><th>Shape</th></tr>
<tr><td>Token numbers</td><td>$(B, T)$</td></tr>
<tr><td>Embedding + position</td><td>$(B, T, D)$</td></tr>
<tr><td>$Q$, $K$, $V$, divided into 96 heads</td><td>$(B, 96, T, 128)$ each</td></tr>
<tr><td>Masked attention weights</td><td>$(B, 96, T, T)$</td></tr>
<tr><td>Output of each head</td><td>$(B, 96, T, 128)$</td></tr>
<tr><td>Join the heads, times $W_O$</td><td>$(B, T, D)$</td></tr>
<tr><td>MLP (wider in the middle: $4D$)</td><td>$(B, T, D)$</td></tr>
<tr><td>After 96 such layers: scores for all 50,257 tokens</td><td>$(B, T, 50257)$</td></tr>
</table></div>
<p>Input and output of a layer have the same shape $(B,T,D)$. That is why you can stack as many layers as you want.</p>

<h2>Positional encoding: where is the word?</h2>
<p>Self-attention does not see the order. If you shuffle the words, you get the same vectors, only shuffled (it is <b>permutation equivariant</b>). But order matters in language. So we <b>add</b> a pattern to every word vector that depends on its position $k$:</p>
$$P(k,2i) = \sin\left(\frac{k}{n^{2i/d}}\right) \qquad P(k,2i+1) = \cos\left(\frac{k}{n^{2i/d}}\right)$$
<p>$k$ is the position of the word (0, 1, 2, …), $d$ is the length of the word vector, $i = 0, 1, \dots, \frac d2-1$ counts the pairs of sine and cosine, and $n$ is a fixed number. In the original paper $n = 10000$.</p>
<div class="box"><b>Worked example</b><p>$d = 4$, $n = 10000$. For $i=0$ we divide by $10000^0 = 1$, for $i=1$ by $10000^{2/4} = 100$.</p>
<p>Position $k=0$: $(\sin0,\cos0,\sin0,\cos0) = (0, 1, 0, 1)$<br>Position $k=3$: $(\sin3,\cos3,\sin0.03,\cos0.03) = (0.141, -0.990, 0.030, 1.000)$</p>
<p>Use <b>radians</b> on your calculator. Then add this vector to the word vector.</p></div>
<figure class="widget" data-widget="posenc"></figure>
<div class="box easy"><b>In plain words</b><p>It is like a clock. The second hand moves quickly, the minute hand slowly, the hour hand very slowly. Together they show one exact time. Fast and slow waves together show one exact position.</p></div>
<p>Positions can also be learned instead of calculated. With the positions, the model is no longer permutation equivariant: the same word at another place gives other queries and keys.</p>

<h2>The transformer</h2>
<p>From the paper "Attention Is All You Need" (Vaswani and others, 2017). It has an encoder and a decoder, but no RNN inside. Two helpers make deep stacks possible:</p>
<ul><li><b>Residual connection:</b> add the input of a step to its output, $y = x + f(x)$. The gradient has a direct way back (the slope of $x$ is 1), so very deep networks can learn.</li><li><b>Layer normalisation:</b> bring the numbers of each word vector to mean 0 and variance 1 (<a href="#/l/07-1">lecture 07-1</a>).</li></ul>
<figure class="widget" data-widget="transformer"></figure>
<h3>Encoder block</h3>
<ol><li>Word embedding + positional encoding (only once, at the start)</li><li>Multi-head self-attention</li><li>Residual connection (add the input again) and layer normalisation</li><li>MLP, for each word separately</li><li>Residual connection and layer normalisation</li></ol>
<p>This block is repeated $N$ times. Only the attention step mixes information between words. All other steps treat each word alone.</p>
<pre><code>class EncoderBlock(nn.Module):
    def __init__(self, D, H):
        super().__init__()
        self.att = nn.MultiheadAttention(D, H, batch_first=True)
        self.mlp = nn.Sequential(nn.Linear(D, 4 * D), nn.ReLU(), nn.Linear(4 * D, D))
        self.n1, self.n2 = nn.LayerNorm(D), nn.LayerNorm(D)

    def forward(self, x):                      # x: (batch, words, D)
        a, _ = self.att(x, x, x)               # self-attention: Q = K = V = x
        x = self.n1(x + a)                     # residual connection + layer norm
        return self.n2(x + self.mlp(x))</code></pre>
<h3>Decoder block</h3>
<ol><li>Word embedding + positional encoding of the words written so far (only once, at the start)</li><li><b>Masked</b> multi-head self-attention over these words</li><li><b>Multi-head cross-attention:</b> the query comes from the decoder, key and value come from the encoder</li><li>MLP. After the last block: a linear (fully connected) layer and softmax to choose the next word</li></ol>
<p>Around each step there are again residual connections and layer normalisation. Cross-attention is the only place where the information of the encoder comes into the decoder.</p>
<div class="table"><table>
<tr><th></th><th>RNN / LSTM</th><th>Transformer</th></tr>
<tr><td>Reads</td><td>one word after another</td><td>all words at once</td></tr>
<tr><td>Parallel?</td><td>no</td><td>yes</td></tr>
<tr><td>Long sentences</td><td>simple RNN: bad, LSTM: quite good</td><td>very good, every word sees every other word directly</td></tr>
<tr><td>Input</td><td>must be an ordered sequence</td><td>any set, or a sequence with positional encoding</td></tr>
<tr><td>Memory</td><td>small</td><td>large: $N\times N$ attention table for each head</td></tr>
</table></div>
<h3>Self-attention inside a CNN</h3>
<p>A convolution sees only a small neighbourhood. Self-attention can connect two places that are far apart, for example the left and the right eye of a face. So you can put a self-attention layer between convolution layers:</p>
<ol><li>The feature map $H\times W\times C$ gives $Q$, $K$ and $V$ through three $1\times1$ convolutions. Each one has $C'$ channels.</li><li>Every place is compared with every place: a table of $(H\cdot W)\times(H\cdot W)$. Softmax turns the scores into weights.</li><li>The weights are multiplied with $V$. The result is $H\times W\times C'$.</li><li>A fourth $1\times1$ convolution brings it back to $C$ channels. Then the input is added (residual connection).</li></ol>
<p>Example with $C = 64$ and $C' = 8$, without biases: three convolutions with $64\cdot8 = 512$ weights and one with $8\cdot64 = 512$ weights. Together: 2048 weights.</p>
<p>The table gets very large. A $64\times64$ map has 4096 places, so the table has $4096^2 \approx 16.8$ million numbers. That is why it is used on small feature maps.</p>
<h3>Vision transformer</h3>
<p>For describing an image there are three generations: (1) CNN + RNN, (2) CNN + transformer encoder and decoder, (3) <b>vision transformer</b> + transformer decoder, without a CNN.</p>
<p>The vision transformer uses the same encoder for images. Cut the image into small squares (patches) and treat each patch like a word. The smallest possible patch is one pixel. An image of $224\times224$ with patches of $16\times16$ gives $14\cdot14 = 196$ "words". No convolution backbone is needed.</p>
<p><b>Outlook:</b> transformers train in a stable way, run in parallel and improved the results for both text and images. They replace RNNs in many tasks, and perhaps they will also replace some convolutions.</p>
<div class="box keep"><b>Four types of attention</b><p><b>General (cross):</b> the query comes from another sequence. <b>Self:</b> query, key and value come from the same sequence. <b>Masked:</b> the future is hidden. <b>Multi-head:</b> several attentions in parallel.</p></div>`,
  practice: [
    { q: String.raw`<p>LSTM with numbers: $F = 0.9$, $I = 0.5$, $O = 1$, $C_{t-1} = 2$, $\tilde C_t = -0.6$. Calculate $C_t$ and $h_t$. ($\tanh(1.5) = 0.905$)</p>`, hints: ['Keep a part of the old memory, then add a part of the candidate.'], a: String.raw`<p>$C_t = 0.9\cdot2 + 0.5\cdot(-0.6) = 1.8 - 0.3 = 1.5$. $h_t = 1\cdot\tanh(1.5) = 0.905$.</p>` },
    { q: String.raw`<p>A sentence has 10 words, $D = 512$ and $H = 8$. Give $D_h$, the shape of $Q$ for one head, the shape of the attention table of one head, and the shape after joining all heads. By which number are the scores divided?</p>`, hints: [String.raw`$D_h = D/H$.`, 'The table compares every word with every word.'], a: String.raw`<p>$D_h = 64$, $Q$: $10\times64$, attention table: $10\times10$, after joining: $10\times512$. The scores are divided by $\sqrt{D_h} = \sqrt{64} = 8$.</p>` },
    { q: String.raw`<p>Calculate the second row of the worked example ($X$ with three words): the scaled scores, the weights and the new vector of word 2.</p>`, hints: [String.raw`The row of $QK^T$ is $(0,1,1)$.`, 'Compare with row 1. What is symmetric?'], a: String.raw`<p>Scaled: $(0, 0.71, 0.71)$. Weights: $(0.20, 0.40, 0.40)$. New vector: $0.20(1,0)+0.40(0,1)+0.40(1,1) = (0.60, 0.80)$.</p>` },
    { q: '<p>Why does a transformer need positional encoding, but an RNN does not?</p>', hints: ['How does each of them read a sentence?'], a: '<p>An RNN reads word by word, so the order is part of the calculation. Self-attention sees all words at once as a set. If you shuffle the input, the output is only shuffled in the same way. The positional encoding adds the missing information about the order.</p>' },
    { q: String.raw`<p>GRU with numbers: $h_{t-1} = 0.8$, $\tilde h_t = -0.4$. Calculate $h_t$ for $Z_t = 1$, $Z_t = 0$ and $Z_t = 0.75$. What does each case mean?</p>`, hints: [String.raw`$h_t = Z_t h_{t-1} + (1-Z_t)\tilde h_t$`], a: String.raw`<p>$Z_t=1$: 0.8, everything old is kept. $Z_t=0$: −0.4, only the new candidate. $Z_t=0.75$: $0.6 - 0.1 = 0.5$, mostly the old state.</p>` },
    { q: String.raw`<p>A CNN gives a feature map of $7\times7\times512$ for an image. The decoder state is one query of size 512. Give the shape of the scores, of the attention weights and of the context vector. What do the weights add up to?</p>`, hints: ['Every place in the 7 × 7 map is like one word.'], a: String.raw`<p>Stretch the map: $49\times512$. Scores: 49 numbers (or $7\times7$). Weights: the same shape, and all 49 add up to 1. Context vector: 512 numbers.</p>` },
    { q: '<p>A model has an input of size 50 and a hidden state of size 100. How many parameters does the recurrent cell have as an Elman cell, as a GRU and as an LSTM (without the output layer)?</p>', hints: ['One set of weights: n·h + h·h + h.'], a: '<p>One set: 5000 + 10,000 + 100 = 15,100. Elman: 15,100. GRU: 3 sets = 45,300. LSTM: 4 sets = 60,400.</p>' },
    { q: String.raw`<p>One query $q = (2, 0)$, two keys $k_1 = (1, 1)$ and $k_2 = (0, 3)$, two values $v_1 = 10$ and $v_2 = 20$. Calculate the scaled scores ($d_k = 2$), the weights and the output.</p>`, hints: [String.raw`$q\cdot k_1 = 2$, $q\cdot k_2 = 0$. Divide by $\sqrt2$.`, String.raw`$e^{1.414} = 4.11$`], a: String.raw`<p>Scores $(2, 0)$, scaled $(1.414, 0)$. Weights: $\frac{4.11}{4.11+1} = 0.804$ and $0.196$. Output: $0.804\cdot10+0.196\cdot20 = 11.96$.</p>` },
    { q: String.raw`<p>Positional encoding with $d = 4$ and $n = 100$. Calculate the vector for the position $k = 5$ (radians).</p>`, hints: [String.raw`$i=0$: divide by 1. $i=1$: divide by $100^{2/4} = 10$.`], a: String.raw`<p>$(\sin5, \cos5, \sin0.5, \cos0.5) = (-0.959, 0.284, 0.479, 0.878)$.</p>` },
    { q: String.raw`<p>Three words go through masked self-attention. The table is written <b>as in the lecture pictures</b>: one row for each <b>key</b>, one column for each <b>query</b>. The key size is $d_k = 4$. The values are single numbers: $v = (2, -1, 4)$.</p>$$KQ^T = \begin{pmatrix}2&0&4\\6&2&0\\4&4&2\end{pmatrix}$$<p>a) Scale the scores. b) Which places become $-\infty$? c) Calculate the attention weights. d) Calculate the three outputs. e) What changes if we write $QK^T$? ($e = 2.718$, $e^2 = 7.389$)</p>`, hints: ['Column 1 belongs to the query of word 1. Which keys may word 1 see?', 'Softmax goes over each column, because one column is one query.'], a: String.raw`<p><b>a)</b> Divide by $\sqrt4 = 2$. <b>b)</b> Word 1 must not see words 2 and 3. Word 2 must not see word 3. So the <b>lower left</b> part becomes $-\infty$:</p>$$\begin{pmatrix}1&0&2\\-\infty&1&0\\-\infty&-\infty&1\end{pmatrix}\;\xrightarrow{\text{softmax in each column}}\;\begin{pmatrix}1&0.269&0.665\\0&0.731&0.090\\0&0&0.245\end{pmatrix}$$<p><b>c)</b> Column 2: $e^0+e^1 = 3.718$, so $\frac{1}{3.718} = 0.269$ and $\frac{2.718}{3.718} = 0.731$. Column 3: $e^2+e^0+e^1 = 11.107$, so $0.665$, $0.090$ and $0.245$. Each column adds up to 1.</p><p><b>d)</b> $y_1 = 1\cdot2 = 2$. $\;y_2 = 0.269\cdot2-0.731\cdot1 = -0.19$. $\;y_3 = 0.665\cdot2-0.090\cdot1+0.245\cdot4 = 2.22$.</p><p><b>e)</b> The table is transposed: the $-\infty$ are in the upper right part, and softmax goes over each row. The weights and the outputs stay the same.</p>` },
    { q: String.raw`<p>An encoder gives three states. The first decoder state is $s_0$.</p>$$h_1 = \begin{pmatrix}2\\1\\1\\0\end{pmatrix},\quad h_2 = \begin{pmatrix}0\\1\\1\\2\end{pmatrix},\quad h_3 = \begin{pmatrix}1\\-1\\-1\\3\end{pmatrix},\quad s_0 = \begin{pmatrix}2\\1\\1\\0\end{pmatrix}$$<p>a) Calculate the scaled dot-product scores, the attention weights and the context vector $c_1$. ($e^3 = 20.09$, $e^1 = 2.718$)</p><p>b) Which decoder state do we need for $c_2$?</p><p>c) Another model uses the score $e_i = v^T\tanh(W[h_i; s])$ with $h_1 = (1,0)^T$, $h_2 = (0,1)^T$, $s = (1,1)^T$, $v = (1,1)^T$ and $W = \begin{pmatrix}1&-1&0&0\\0&0&0.5&0.5\end{pmatrix}$. Calculate $e_1$, $e_2$ and the weights. ($\tanh1 = 0.762$, $e^{1.524} = 4.59$)</p><p>d) Name one difference between the two scores.</p>`, hints: [String.raw`$D = 4$, so divide by $\sqrt4 = 2$.`, String.raw`$[h_1; s] = (1, 0, 1, 1)^T$: write both vectors below each other.`], a: String.raw`<p><b>a)</b> Dot products with $s_0$: $h_1$: $4+1+1+0 = 6$, $\;h_2$: $0+1+1+0 = 2$, $\;h_3$: $2-1-1+0 = 0$. Divided by 2: $e = (3, 1, 0)$.</p><p>Softmax: the sum is $20.09+2.718+1 = 23.81$, so $\alpha = (0.844,\; 0.114,\; 0.042)$.</p><p>$c_1 = 0.844\,h_1+0.114\,h_2+0.042\,h_3 = (1.73,\; 0.92,\; 0.92,\; 0.35)^T$. It is close to $h_1$, because $h_1$ fits best.</p><p><b>b)</b> $s_1$. The scores are calculated again for every output word, always with the last decoder state.</p><p><b>c)</b> $W[h_1;s] = (1,\;1)^T$, so $e_1 = 0.762+0.762 = 1.524$. $\;W[h_2;s] = (-1,\;1)^T$, so $e_2 = -0.762+0.762 = 0$. Weights: $\frac{4.59}{4.59+1} = 0.821$ and $0.179$.</p><p><b>d)</b> The dot product has no weights of its own, and both vectors need the same size. The second score has trainable weights $W$ and $v$, and the two vectors may have different sizes.</p>` },
  ],
  ask: [
    ['Name the three gates of an LSTM and explain what they do. Write down the update of the cell state.', String.raw`Forget gate: how much of the old cell state is kept. Input gate: how much of the candidate is written. Output gate: how much of the cell state is shown as hidden state. $C_t = F_t\odot C_{t-1}+I_t\odot\tilde C_t$ and $h_t = O_t\odot\tanh(C_t)$.`],
    ['Why does an LSTM reduce the vanishing gradient problem?', String.raw`The cell state is changed only by a multiplication with the forget gate and an addition. If $F_t\approx1$, the gradient goes back through many time steps almost unchanged. In a simple RNN it is multiplied by $W_{hh}$ and a tanh slope in every step.`],
    ['Compare LSTM and GRU.', 'LSTM: three gates (forget, input, output), a separate cell state, four sets of weights. GRU: two gates (reset, update), no separate cell state, three sets of weights, so it is smaller and faster. Both remember longer than a simple RNN, but both work sequentially.'],
    ['Name disadvantages of LSTMs and GRUs.', 'More parameters than a simple RNN: more memory, longer training, risk of overfitting. Hard to interpret. No parallel calculation, because each step needs the last hidden state. Vanishing or exploding gradients are still possible for very long sequences.'],
    ['What is the problem of the classic encoder-decoder model, and how does attention solve it?', 'The whole input must fit into one context vector of fixed size, so information of long sequences is lost. Attention keeps all encoder states and calculates a new context vector for each output step: a weighted sum of all encoder states. The weights show which inputs are important now.'],
    ['Explain the formula of scaled dot-product attention.', String.raw`$\text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$. $QK^T$ compares every query with every key. The division by $\sqrt{d_k}$ keeps the scores moderate, otherwise softmax is almost one-hot and its gradient is nearly 0. Softmax gives weights that add up to 1 for each query. Then the values are added with these weights.`],
    ['What is the difference between general (cross) attention and self-attention?', 'In self-attention, query, key and value are calculated from the same input sequence. In general or cross-attention the query comes from another source, for example from the decoder, while keys and values come from the encoder.'],
    ['Why do we need masked self-attention? How is it done?', String.raw`In autoregressive models such as GPT, the model must not see future words during training, otherwise it would simply copy them. The scores of all future positions are set to $-\infty$ before softmax, so their weights become 0.`],
    ['What is multi-head attention, and what is the advantage?', String.raw`Several attention calculations in parallel, each with its own query, key and value projections of size $D_h = D/H$. The outputs are joined and multiplied by $W_O$. Every head can learn another kind of relation between words.`],
    ['What does "self-attention is permutation equivariant" mean, and why is positional encoding necessary?', 'If you change the order of the input vectors, the outputs change their order in the same way, but their values stay the same. So the model does not know the word order. Positional encoding adds a vector to each word that depends on its position, for example sine and cosine waves with different frequencies.'],
    ['Describe the encoder block and the decoder block of the Transformer.', 'Before the first block of both parts, the positional encoding is added to the word vectors. Encoder block: multi-head self-attention, residual connection, layer norm, MLP, residual connection, layer norm. Decoder block: masked multi-head self-attention, then multi-head cross-attention over the encoder output (query from the decoder, key and value from the encoder), then an MLP, each with residual connection and layer norm. After the last decoder block: fully connected layer and softmax. Both blocks are repeated N times. Only attention mixes information between words. All other steps work on each word alone.'],
    ['Compare RNNs and Transformers.', 'RNN: works step by step, needs an ordered sequence, no parallel calculation, long dependencies are difficult. Transformer: sees all positions at once, works in parallel, good with long sequences, but needs positional encoding and much memory for the N × N attention tables.'],
    ['How does a vision transformer work?', 'The image is cut into patches. Each patch is turned into a vector, a positional encoding is added, and the patches go like words through a Transformer encoder. No convolutional backbone is needed.'],
  ],
  quiz: [
    { q: 'What does the forget gate of an LSTM decide?', o: ['How much of the old cell state is kept', 'How much new information is written', 'How much of the memory is shown', 'How many layers are used'], why: 'F = 1 keeps everything, F = 0 erases the memory.' },
    { q: String.raw`Why do we divide by $\sqrt{d_k}$?`, o: ['Large dot products would make softmax too extreme and its gradient tiny', 'To make the weights add up to 1', 'To save memory', 'To hide future words'], why: 'The sum of 1 comes from softmax itself.' },
    { q: 'Where do Q, K and V come from in self-attention?', o: ['All from the same input sequence', 'Q from the encoder, K and V from the decoder', 'Three different sentences', 'They are fixed and not learned'], why: 'The same X is multiplied by three learned matrices.' },
    { q: 'In cross-attention of the decoder, where do key and value come from?', o: ['From the encoder', 'From the decoder', 'From the positional encoding', 'From the softmax output'], why: 'The decoder asks (query), and the encoder output gives keys and values.' },
    { q: 'What does the mask in GPT do?', o: ['It sets the attention to future words to 0', 'It removes short words', 'It hides the beginning of the sentence', 'It switches off random neurons'], why: String.raw`The scores become $-\infty$ before the softmax. Switching off random neurons is dropout.` },
    { q: 'What is the main speed advantage of transformers over RNNs?', o: ['All words can be processed in parallel', 'They have fewer parameters', 'They need no training', 'They need less memory'], why: 'RNNs must wait for the previous hidden state. Transformers usually need more memory.' },
    { q: 'D = 768 and 12 heads. How large is each head?', o: ['64', '768', '12', '9216'], why: '768 / 12 = 64.' },
    { q: 'How many gates has a GRU?', o: ['2: reset and update', '3: forget, input, output', '1', '4'], why: 'Three gates belong to the LSTM.' },
    { q: 'What does a vision transformer use as "words"?', o: ['Small patches of the image', 'The file name', 'Feature maps from a CNN, always', 'Bounding boxes'], why: 'The image is cut into patches, and each patch becomes one token.' },
    { q: 'All attention weights are equal. What does attention calculate?', o: ['The average of all values', 'The largest value', 'Exactly one value', 'Zero'], why: 'Equal weights 1/m give the simple mean, like average pooling. A single weight of 1 picks exactly one value.' },
    { q: 'What is trained in additive (Bahdanau) attention to calculate the scores?', o: ['A small network with a matrix W and a vector v', 'Only the softmax', 'The square root of D', 'The positions of the words'], why: 'The scaled dot product has no weights in the score itself. There, the matrices for Q, K and V are learned.' },
    { q: 'You double the number of heads, but D stays the same. What happens to the number of weights in the attention layer?', o: ['It stays the same', 'It doubles', 'It becomes four times larger', 'It becomes half'], why: 'The matrices for Q, K, V and O are D × D. They are only cut into more, thinner slices.' },
    { q: 'What does a residual connection do?', o: ['It adds the input of a step to its output', 'It removes the smallest weights', 'It connects the encoder with the loss', 'It hides future words'], why: 'y = x + f(x). The gradient has a direct way back, which helps very deep networks.' },
  ],
});
