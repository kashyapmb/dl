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
<p>Every gate has the same formula with its own weights, for example $F_t = \sigma(W_{xf}x_t + W_{hf}h_{t-1} + b_f)$. The new information (candidate) is $\tilde C_t = \tanh(W_{xc}x_t + W_{hc}h_{t-1} + b_c)$. Then:</p>
$$C_t = F_t\odot C_{t-1} + I_t\odot\tilde C_t \qquad\qquad h_t = O_t\odot\tanh(C_t)$$
<figure class="widget" data-widget="lstm"></figure>
<div class="box easy"><b>In plain words</b><p>The cell state is a notebook. The forget gate is an eraser, the input gate is a pen, and the output gate decides which page you read aloud.</p></div>
<p><b>Why does it help?</b> The memory is changed only by a multiplication with $F_t$ and an addition. If $F_t\approx1$, the gradient flows back almost unchanged.</p>
<h3>GRU: the smaller sister</h3>
<p>A <b>GRU</b> has only two gates and no separate cell state. The <b>reset gate</b> $R_t$ decides how much of the past is used for the new candidate. The <b>update gate</b> $Z_t$ mixes old and new:</p>
$$\begin{aligned}R_t &= \sigma(W_{xr}x_t + W_{hr}h_{t-1} + b_r)\\ Z_t &= \sigma(W_{xz}x_t + W_{hz}h_{t-1} + b_z)\\ \tilde h_t &= \tanh(W_{xh}x_t + W_{hh}(R_t\odot h_{t-1}) + b_h)\\ h_t &= Z_t\odot h_{t-1} + (1-Z_t)\odot\tilde h_t\end{aligned}$$
<ul><li>$Z_t = 1$: keep the old state, ignore the new word. $Z_t = 0$: take only the candidate.</li><li>$R_t = 0$: the candidate forgets the past and looks only at $x_t$.</li></ul>
<div class="box"><b>Worked example</b><p>$h_{t-1} = 0.5$, $x_t = 1$, $R_t = 0.5$, $Z_t = 0.25$, $W_{xh} = W_{hh} = 1$, no bias.</p><p>$\tilde h_t = \tanh(1 + 0.5\cdot0.5) = \tanh(1.25) = 0.848$<br>$h_t = 0.25\cdot0.5 + 0.75\cdot0.848 = 0.761$</p></div>
<div class="box trap"><b>Careful with other books</b><p>Some books and programs swap $Z_t$ and $1-Z_t$. The idea is the same. In the exam, use the version from the lecture.</p></div>
<p><b>Limits of both:</b> many parameters, slow, hard to interpret. They read one word after another, so they <b>cannot work in parallel</b>. With very long sequences the gradients can still vanish.</p>

<h2>Sequence to sequence, and its problem</h2>
<p>For translation, an <b>encoder</b> RNN reads the English sentence. Its last hidden state is the <b>context vector</b> $c$. A <b>decoder</b> RNN writes the French sentence from it.</p>
<div class="table"><table>
<tr><th>Part</th><th>Without attention</th><th>With attention</th></tr>
<tr><td>Encoder</td><td>$h_i = e(x_i, h_{i-1})$</td><td>the same, but keep <b>all</b> $h_i$</td></tr>
<tr><td>Context</td><td>$c = h_m$, one for everything</td><td>$c_j = \sum_i\alpha_{j,i}h_i$, a new one for each output word $j$</td></tr>
<tr><td>Decoder</td><td>$s_j = d(y_{j-1}, s_{j-1}, c)$</td><td>$s_j = d(y_{j-1}, s_{j-1}, c_j)$</td></tr>
</table></div>
<p>Here $y_{j-1}$ is the word that was written last, and $s_j$ is the state of the decoder.</p>
<div class="box trap"><b>The bottleneck</b><p>The whole sentence, short or 50 words long, must fit into one vector $c$. The beginning of long sentences is lost.</p></div>

<h2>Attention: look at the important parts</h2>
<p>The idea of Bahdanau: do not use one context for everything. For <b>each output word</b>, look back at <b>all</b> encoder states $h_1,\dots,h_m$ and decide which ones are important now.</p>
<ol>
<li><b>Score:</b> how well does encoder state $h_i$ fit my current decoder state $s$? $\;e_i = \text{align}(h_i, s)$</li>
<li><b>Softmax:</b> turn scores into weights $\alpha_i$ that add up to 1.</li>
<li><b>Weighted sum:</b> $c = \alpha_1h_1 + \dots + \alpha_mh_m$</li>
</ol>
<div class="box easy"><b>In plain words</b><p>When you translate a long sentence, you do not learn it by heart. For each word you look back at the part of the original that you need now.</p></div>
<h3>How is the score calculated?</h3>
<ul>
<li><b>Additive</b> (Bahdanau): a tiny network with trainable $v$ and $W$: $\;e_i = v^T\tanh(W[h_i; s])$. The sign $[h_i;s]$ means: write both vectors below each other.</li>
<li><b>Scaled dot product</b> (modern): $\;e_i = \dfrac{h_i\cdot s}{\sqrt D}$. Nothing to learn in this step, and very fast as a matrix product.</li>
</ul>
<div class="box"><b>Worked example</b><p>Three encoder states with one number each, $h = (4, 2, -1)$. The scores are $e = (2, 1, 0)$.</p><p>Softmax: $\alpha = (0.67, 0.24, 0.09)$. Context: $c = 0.67\cdot4 + 0.24\cdot2 - 0.09\cdot1 = 3.07$.</p><p>Mostly the first word, a little of the second one.</p></div>
<h3>Two extreme cases</h3>
<ul>
<li>One weight is 1 and all others are 0: attention takes exactly one value. That is like looking up <b>one entry in a database</b>.</li>
<li>All weights are equal, $\alpha_i = \frac1m$: attention takes the simple average. That is <b>average pooling</b>.</li>
</ul>
<p>Real attention is somewhere in between, and the network learns where.</p>
<h3>Attention for images: write a sentence about a photo</h3>
<p>For <b>image captioning</b>, a CNN is the encoder. Its feature map has the shape $H\times W\times D$: for each of the $H\cdot W$ places in the image there is one vector with $D$ numbers. These places play the role of the words.</p>
<ol><li>Score each place against the decoder state: $e_{x,y} = \text{align}(s, z_{x,y})$, shape $H\times W$.</li><li>Softmax over <b>all</b> places. The weights are a "heat map" that shows where the network looks.</li><li>Weighted sum of the vectors: one context vector with $D$ numbers.</li><li>The decoder writes one word. Then repeat with the new state.</li></ol>
<p>When it writes "dog", the weights are large around the dog. For calculation, the map is stretched into a table with $N = H\cdot W$ rows and $D$ columns, the same form as a sentence with $N$ words.</p>

<h2>Query, key and value</h2>
<p>Modern attention uses three roles. Think of a library:</p>
<ul>
<li><b>Query $Q$:</b> what I am looking for ("a book about cats").</li>
<li><b>Key $K$:</b> the label on each book, which I compare with my query.</li>
<li><b>Value $V$:</b> the content of the book, which I take home.</li>
</ul>
<p>A normal library gives you one book. Attention gives you a <b>mix</b> of all books: much from the ones that fit well, little from the others.</p>
$$\text{Attention}(Q,K,V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$$
<ul>
<li>$QK^T$: compare each query with each key (dot product). A large number means that they fit.</li>
<li>$\sqrt{d_k}$: with long vectors the dot products get very large. Then softmax gives almost only 0 and 1, and its gradient is nearly 0. Dividing keeps the numbers moderate.</li>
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
<h3>Self-attention</h3>
<p>In <b>self-attention</b>, $Q$, $K$ and $V$ all come from the same input: $Q = XW_Q$, $K = XW_K$, $V = XW_V$. The three weight matrices are learned. So each word asks all words of its own sentence: "Who is important for me?"</p>
<p>Example: a "mole" can be an animal, a spot on the skin, a unit in chemistry, or a spy. The first embedding is always the same. Self-attention adds information from the neighbours and moves the vector to the correct meaning.</p>
<figure class="widget" data-widget="attention"></figure>
<div class="box"><b>Worked example</b><p>Three words with 2 numbers each. To keep it simple, $Q=K=V=X$, so $d_k = 2$.</p>
$$X = \begin{pmatrix}1&0\\0&1\\1&1\end{pmatrix}\qquad QK^T = \begin{pmatrix}1&0&1\\0&1&1\\1&1&2\end{pmatrix}$$
<p>First row divided by $\sqrt2$: $(0.71, 0, 0.71)$. Softmax: $(0.40, 0.20, 0.40)$.</p>
<p>New vector of word 1: $0.40\cdot(1,0) + 0.20\cdot(0,1) + 0.40\cdot(1,1) = (0.80, 0.60)$.</p>
<p>Before, word 1 was $(1,0)$. Now it also contains something from its neighbours.</p></div>
<pre><code>import torch

def attention(Q, K, V, mask=None):
    scores = Q @ K.transpose(-2, -1) / K.shape[-1] ** 0.5
    if mask is not None:                       # mask is True where looking is forbidden
        scores = scores.masked_fill(mask, float('-inf'))
    return torch.softmax(scores, dim=-1) @ V</code></pre>

<h2>Masked attention: no cheating</h2>
<p>GPT learns to predict the next word. If it could see the next word during training, it would simply copy it. So we set the scores of all future words to $-\infty$. Softmax makes them exactly 0. Switch on the mask in the animation above and look at the table: the upper right part becomes 0.</p>
<div class="box"><b>Worked example, now with the mask</b><p>The same three words as above. Scaled scores with mask, then softmax:</p>
$$\begin{pmatrix}0.71&-\infty&-\infty\\0&0.71&-\infty\\0.71&0.71&1.41\end{pmatrix}\;\longrightarrow\;\begin{pmatrix}1&0&0\\0.33&0.67&0\\0.25&0.25&0.50\end{pmatrix}$$
<p>Word 1 can only look at itself, so it stays $(1,0)$. Word 2 mixes words 1 and 2: $0.33\cdot(1,0)+0.67\cdot(0,1) = (0.33, 0.67)$. Word 3 is the last one and may look at everything.</p></div>

<h2>Multi-head attention</h2>
<p>One attention can look for one kind of relation. With $H$ <b>heads</b> we do it several times in parallel: one head can look at grammar, another at meaning. Each head works with smaller vectors of size $D_h = D/H$. At the end, the results are joined and multiplied by one more matrix $W_O$.</p>
<div class="box"><b>Worked example: GPT-3</b><p>$D = 12{,}288$, $H = 96$ heads, so $D_h = 12288/96 = 128$. There are $L = 96$ layers.</p><p>Each layer has four matrices ($W_Q, W_K, W_V, W_O$) of size $D\times D$:</p>$$12288^2\cdot4\cdot96 \approx 58 \text{ billion weights}$$<p>That is about one third of all 175 billion weights in GPT-3.</p></div>
<h3>One sentence on its way through GPT-3</h3>
<p>$B$ = sentences in the batch, $T$ = tokens (word pieces) per sentence, $D$ = 12,288:</p>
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
$$P(k,2i) = \sin\left(\frac{k}{10000^{2i/d}}\right) \qquad P(k,2i+1) = \cos\left(\frac{k}{10000^{2i/d}}\right)$$
<figure class="widget" data-widget="posenc"></figure>
<div class="box easy"><b>In plain words</b><p>It is like a clock. The second hand moves quickly, the minute hand slowly, the hour hand very slowly. Together they show one exact time. Fast and slow waves together show one exact position.</p></div>
<p>Positions can also be learned instead of calculated.</p>

<h2>The transformer</h2>
<p>From the paper "Attention Is All You Need". There is no RNN inside.</p>
<h3>Encoder block</h3>
<ol><li>Word embedding + positional encoding (only once, at the start)</li><li>Multi-head self-attention</li><li>Residual connection (add the input again) and layer normalisation</li><li>MLP, for each word separately</li><li>Residual connection and layer normalisation</li></ol>
<p>Only the attention step mixes information between words. All other steps treat each word alone.</p>
<h3>Decoder block</h3>
<ol><li><b>Masked</b> self-attention over the words written so far</li><li><b>Cross-attention:</b> the query comes from the decoder, key and value come from the encoder</li><li>MLP. After the last block: a linear layer and softmax to choose the next word</li></ol>
<p>Around each step there are again residual connections and layer normalisation.</p>
<div class="table"><table>
<tr><th></th><th>RNN / LSTM</th><th>Transformer</th></tr>
<tr><td>Reads</td><td>one word after another</td><td>all words at once</td></tr>
<tr><td>Parallel?</td><td>no</td><td>yes</td></tr>
<tr><td>Long sentences</td><td>difficult</td><td>good</td></tr>
<tr><td>Order</td><td>automatic</td><td>needs positional encoding</td></tr>
<tr><td>Memory</td><td>small</td><td>large: $N\times N$ attention table for each head</td></tr>
</table></div>
<h3>Self-attention inside a CNN</h3>
<p>A convolution sees only a small neighbourhood. Self-attention can connect two places that are far apart, for example the left and the right eye of a face. So you can put a self-attention layer between convolution layers:</p>
<ol><li>The feature map $H\times W\times C$ gives $Q$, $K$ and $V$ through three $1\times1$ convolutions.</li><li>Every place is compared with every place: a table of $(H\cdot W)\times(H\cdot W)$.</li><li>The result is brought back to $C$ channels and added to the input (residual connection).</li></ol>
<p>The table gets very large. A $64\times64$ map has 4096 places, so the table has $4096^2 \approx 16.8$ million numbers. That is why it is used on small feature maps.</p>
<h3>Vision transformer</h3>
<p>It uses the same encoder for images. Cut the image into small squares (patches) and treat each patch like a word. An image of $224\times224$ with patches of $16\times16$ gives $14\cdot14 = 196$ "words". No convolution backbone is needed.</p>
<div class="box keep"><b>Four types of attention</b><p><b>General (cross):</b> the query comes from another sequence. <b>Self:</b> query, key and value come from the same sequence. <b>Masked:</b> the future is hidden. <b>Multi-head:</b> several attentions in parallel.</p></div>`,
  practice: [
    { q: String.raw`<p>LSTM with numbers: $F = 0.9$, $I = 0.5$, $O = 1$, $C_{t-1} = 2$, $\tilde C_t = -0.6$. Calculate $C_t$ and $h_t$. ($\tanh(1.5) = 0.905$)</p>`, hints: ['Keep a part of the old memory, then add a part of the candidate.'], a: String.raw`<p>$C_t = 0.9\cdot2 + 0.5\cdot(-0.6) = 1.8 - 0.3 = 1.5$. $h_t = 1\cdot\tanh(1.5) = 0.905$.</p>` },
    { q: String.raw`<p>A sentence has 10 words, $D = 512$ and $H = 8$. Give $D_h$, the shape of $Q$ for one head, the shape of the attention table of one head, and the shape after joining all heads.</p>`, hints: [String.raw`$D_h = D/H$.`, 'The table compares every word with every word.'], a: String.raw`<p>$D_h = 64$, $Q$: $10\times64$, attention table: $10\times10$, after joining: $10\times512$.</p>` },
    { q: String.raw`<p>Calculate the second row of the worked example ($X$ with three words): the scaled scores, the weights and the new vector of word 2.</p>`, hints: [String.raw`The row of $QK^T$ is $(0,1,1)$.`, 'Compare with row 1. What is symmetric?'], a: String.raw`<p>Scaled: $(0, 0.71, 0.71)$. Weights: $(0.20, 0.40, 0.40)$. New vector: $0.20(1,0)+0.40(0,1)+0.40(1,1) = (0.60, 0.80)$.</p>` },
    { q: '<p>Why does a transformer need positional encoding, but an RNN does not?</p>', hints: ['How does each of them read a sentence?'], a: '<p>An RNN reads word by word, so the order is part of the calculation. Self-attention sees all words at once as a set. If you shuffle the input, the output is only shuffled in the same way. The positional encoding adds the missing information about the order.</p>' },
    { q: String.raw`<p>GRU with numbers: $h_{t-1} = 0.8$, $\tilde h_t = -0.4$. Calculate $h_t$ for $Z_t = 1$, $Z_t = 0$ and $Z_t = 0.75$. What does each case mean?</p>`, hints: [String.raw`$h_t = Z_t h_{t-1} + (1-Z_t)\tilde h_t$`], a: String.raw`<p>$Z_t=1$: 0.8, everything old is kept. $Z_t=0$: −0.4, only the new candidate. $Z_t=0.75$: $0.6 - 0.1 = 0.5$, mostly the old state.</p>` },
    { q: String.raw`<p>A CNN gives a feature map of $7\times7\times512$ for an image. The decoder state is one query of size 512. Give the shape of the scores, of the attention weights and of the context vector. What do the weights add up to?</p>`, hints: ['Every place in the 7 × 7 map is like one word.'], a: String.raw`<p>Stretch the map: $49\times512$. Scores: 49 numbers (or $7\times7$). Weights: the same shape, and all 49 add up to 1. Context vector: 512 numbers.</p>` },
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
  ],
});
