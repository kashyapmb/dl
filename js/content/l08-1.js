DL.lesson({
  id: '08-1', part: 'Network architectures', title: 'Convolutional neural networks', what: 'Kernels, stride, padding, pooling, YOLO, U-Net', mins: 75,
  slides: 'DEL-08-1-Architectures-Learning-Concepts-CNN, pages 5–90',
  body: String.raw`
<h2>What is computer vision?</h2>
<p><b>Computer vision</b> is the part of AI in which a computer reads, analyses and understands images and videos. It copies the way we see:</p>
<div class="table"><table>
<tr><th></th><th>Image</th><th>Sensing device (takes the picture)</th><th>Interpreting device (understands it)</th></tr>
<tr><td>Human</td><td>the world</td><td>eye</td><td>brain with biological neurons</td></tr>
<tr><td>Computer</td><td>the world</td><td>camera</td><td>computer with mathematical neurons</td></tr>
</table></div>
<p><b>Where is it used?</b> Self-driving cars and traffic cameras, medical images (X-ray), quality control and predictive maintenance in factories, robots, counting animals in nature, understanding a scene, creating new images, games (AlphaGo beat the Go champion Lee Sedol in March 2016).</p>
<details><summary>A short history of computer vision</summary>
<div class="table"><table>
<tr><th>Time</th><th>What happened</th></tr>
<tr><td>1950–1960</td><td>First steps: the perceptron as a model of a neuron. In 1959 Hubel and Wiesel find brain cells in cats that react to edges in a small part of the picture</td></tr>
<tr><td>1960–1970</td><td>AI becomes a field of study. First scanners bring images into the computer</td></tr>
<tr><td>1970–1980</td><td>Classic image processing: filters (max, Gauss, Sobel), thresholds, edges and corners, reading printed letters (OCR). Fukushima's Neocognitron (1980) uses layers</td></tr>
<tr><td>1980–2000</td><td>Machine learning with hand-made features: SIFT, Gaussian mixture models, SVM, AdaBoost, a little later the Viola-Jones face detector. LeCun reads handwritten numbers with a CNN (LeNet, 1989–1998)</td></tr>
<tr><td>2000–2010</td><td>Deep learning starts to rise. The large image collection ImageNet and its competition (ILSVRC)</td></tr>
<tr><td>2010–today</td><td>Deep learning takes over: AlexNet (2012), U-Net and ResNet (2015), YOLO (2016), VAE, GAN, attention, Transformer, GPT, Stable Diffusion, Vision Transformer. Better hardware (GPU, TPU) makes it possible</td></tr>
</table></div></details>

<h2>How does a computer see an image?</h2>
<p>An image is a table of numbers. A grey image has one number per pixel (its brightness, usually from 0 = black to 255 = white): $M\times N\times1$. A colour image has three: red, green and blue, so $M\times N\times3$.</p>
<p>$M$ is the height and $N$ the width, both in pixels. You can write a colour pixel at the place $(x,y)$ as a small vector of three brightness values: $f(x,y) = (f_r, f_g, f_b)^T$.</p>
<p>To get a grey value, take the average of the three colours: $f_{grey} = \frac{f_r+f_g+f_b}{3}$. This is the version of the lecture. Our eyes see green best, so programs often use a weighted average: $0.299R + 0.587G + 0.114B$.</p>
<div class="box"><b>Worked example</b><p>Pixel $(R,G,B) = (100, 200, 50)$. Simple average: $350/3 \approx 117$. Weighted: $29.9 + 117.4 + 5.7 = 153$.</p></div>
<h2>Why not a normal network?</h2>
<p>An MLP needs a flat list of numbers. For images that has two problems:</p>
<ul>
<li><b>Neighbours are lost.</b> After flattening, the network no longer knows which pixels were next to each other.</li>
<li><b>Too many weights.</b> A grey image with $500\times500$ pixels and only 20 neurons needs $500\cdot500\cdot20 + 20 = 5{,}000{,}020$ parameters.</li>
</ul>
<p>A convolutional layer with 20 filters of size $3\times3$ for a colour image needs only $3\cdot3\cdot3\cdot20 + 20 = 560$. And this number does not depend on the image size!</p>

<h2>Convolution: a small window slides over the image</h2>
<p>A <b>kernel</b> (or filter) is a small matrix of weights, for example $3\times3$. Put it on a part of the image, multiply number by number, and add everything. The result is one number. Then move the kernel and repeat. All results together form the <b>feature map</b>.</p>
<div class="box easy"><b>In plain words</b><p>You hold a small magnifying glass with a pattern on it and move it over a photo. At each place you note: "How well does the pattern fit here?" The feature map is your list of notes.</p></div>
<figure class="widget" data-widget="conv"></figure>
<p>Try the vertical-edge kernel on "dark left, bright right": it answers strongly only at the border. Now use the horizontal-edge kernel on the same image: nothing.</p>
<p>The same thing with a real picture. This is what one block of a CNN does: filter, ReLU, pooling.</p>
<figure class="widget" data-widget="filters"></figure>
<div class="box"><b>Worked example by hand</b><p>Kernel $\begin{pmatrix}1&0\\0&-1\end{pmatrix}$, stride 1, no padding:</p>
$$\begin{pmatrix}1&2&0&1\\0&1&3&1\\2&1&0&0\\1&0&1&2\end{pmatrix} \;\longrightarrow\; \begin{pmatrix}0&-1&-1\\-1&1&3\\2&0&-2\end{pmatrix}$$
<p>Top left: $1\cdot1 + 2\cdot0 + 0\cdot0 + 1\cdot(-1) = 0$. Next to it: $2 - 3 = -1$.</p></div>
<h3>The formula</h3>
<p>For an image $X$, a $k\times k$ kernel $W$ and a bias $b$, the output at row $i$ and column $j$ is:</p>
$$Z_{i,j} = \sum_{u=0}^{k-1}\sum_{v=0}^{k-1} X_{i+u,\;j+v}\cdot W_{u,v} + b$$
<details><summary>Show me the formula as a NumPy program</summary><pre><code>import numpy as np

def conv2d(X, W, b=0.0, stride=1, pad=0):
    X = np.pad(X, pad)                                  # zeros around the image
    k = W.shape[0]
    rows = (X.shape[0] - k) // stride + 1
    cols = (X.shape[1] - k) // stride + 1
    Z = np.zeros((rows, cols))
    for i in range(rows):
        for j in range(cols):
            r, c = i * stride, j * stride
            Z[i, j] = np.sum(X[r:r + k, c:c + k] * W) + b
    return Z</code></pre></details>
<details><summary>Is this really a "convolution"?</summary><p>In mathematics, a convolution turns the kernel around first: $(x*w)(n) = \sum_kx(k)\,w(n-k)$. Deep learning programs do not turn it. The exact name for this is <b>cross-correlation</b>. For a CNN it makes no difference: the kernel is learned, so the network would simply learn the turned version.</p></details>
<p>In the old days, people designed kernels by hand (Sobel for edges, Gauss for blur). In a CNN <b>the numbers in the kernel are learned</b>.</p>

<h2>Stride, padding and output size</h2>
<ul>
<li><b>Stride $s$:</b> how far the kernel moves. Stride 2 makes the output about half as big.</li>
<li><b>Padding $p$:</b> a border of zeros around the image (<b>zero padding</b>). Without it, the image shrinks in every layer, and border pixels are used less often. $p$ is the number of zeros on <b>each side</b>.</li>
</ul>
$$\text{output size} = \left\lfloor\frac{n + 2p - k}{s}\right\rfloor + 1$$
<p>$\lfloor\;\rfloor$ means: round down. If the image is not square, use the formula twice: once for the height, once for the width.</p>
<div class="box"><b>Worked example</b><p>Image 31, kernel 3, padding 1, stride 2: $\left\lfloor\frac{31+2-3}{2}\right\rfloor + 1 = 15 + 1 = 16$.</p><p>With stride 1 and no padding, the formula is simply $n-k+1$. To keep the size with stride 1, use $p = \frac{k-1}{2}$ (for odd $k$).</p></div>
<div class="box trap"><b>Careful: two ways to count the padding</b><p>In the pictures of the lecture, $p_h$ and $p_w$ are the zeros of <b>both sides together</b> (top + bottom, left + right). Our formula and PyTorch count <b>one side</b>. So "$p_h = 4$" in the lecture means $p = 2$ here. With the total number the formula is $\left\lfloor\frac{n+p_{total}-k}{s}\right\rfloor+1$, without the factor 2.</p><p>In the exam, read which one is meant and write it down: "2 zeros on each side".</p></div>
<figure class="widget" data-widget="outsize"></figure>
<div class="box"><b>Worked example with padding</b><p>$3\times3$ image, padding 1, so we calculate on a $5\times5$ image with zeros around it:</p>
$$\begin{pmatrix}2&1&0\\1&3&1\\0&1&2\end{pmatrix},\ \text{kernel}\begin{pmatrix}0&1&0\\1&-2&1\\0&1&0\end{pmatrix}\;\xrightarrow{s=1,\,p=1}\;\begin{pmatrix}-2&3&2\\3&-2&3\\2&3&-2\end{pmatrix}\qquad\xrightarrow{s=2,\,p=1}\;\begin{pmatrix}-2&2\\2&-2\end{pmatrix}$$
<p>Top left: the kernel centre is on the 2. Above and left are only zeros: $-2\cdot2 + 1\cdot1 + 1\cdot1 = -2$. With stride 2 you use only every second position.</p></div>
<h2>Channels and parameters</h2>
<p>For a colour image each filter has one $k\times k$ kernel <b>for each input channel</b>. The three results are added, plus one bias, and give one feature map. For $c_{out}$ feature maps you need $c_{out}$ filters:</p>
$$\text{parameters} = k\cdot k\cdot c_{in}\cdot c_{out} + c_{out}$$
<p>All weights of the layer together have the shape $c_{out}\times c_{in}\times k\times k$. One feature map has only <b>one</b> bias, used at every position. It is called a <b>tied bias</b>. Later layers usually have more feature maps than earlier ones.</p>
<div class="box"><b>Worked example</b><p>Input with 32 channels, 64 filters of size $3\times3$: $3\cdot3\cdot32\cdot64 + 64 = 18{,}496$ parameters.</p></div>
<div class="box"><b>Worked example: two input channels, one filter</b><p>The filter has one kernel for each channel. Bias $b = 1$.</p>
$$\underbrace{\begin{pmatrix}1&2&0\\0&1&1\\2&0&1\end{pmatrix}*\begin{pmatrix}1&0\\0&1\end{pmatrix}}_{\text{channel 1}} = \begin{pmatrix}2&3\\0&2\end{pmatrix}, \qquad \underbrace{\begin{pmatrix}0&1&1\\2&0&1\\1&1&0\end{pmatrix}*\begin{pmatrix}0&1\\1&0\end{pmatrix}}_{\text{channel 2}} = \begin{pmatrix}3&1\\1&2\end{pmatrix}$$
<p>Add both results and the bias: $\begin{pmatrix}2+3+1&3+1+1\\0+1+1&2+2+1\end{pmatrix} = \begin{pmatrix}6&5\\2&5\end{pmatrix}$. This is <b>one</b> feature map. The activation function comes after it.</p></div>
<div class="box trap"><b>Common mistake</b><p>Forgetting $c_{in}$. A "$3\times3$ filter" on a 32-channel input really has $3\times3\times32 = 288$ weights.</p></div>

<h2>Why CNNs work so well</h2>
<div class="table"><table>
<tr><th></th><th>Fully connected layer (MLP)</th><th>Convolution layer (CNN)</th></tr>
<tr><td>Input</td><td>flat vector, neighbours are lost</td><td>keeps the 2D or 3D form of the image</td></tr>
<tr><td>One neuron sees</td><td>all inputs</td><td>a small region</td></tr>
<tr><td>Weights</td><td>every connection has its own</td><td>one kernel is shared by the whole feature map</td></tr>
<tr><td>Number of parameters</td><td>depends on the image size, very large</td><td>does not depend on the image size, small</td></tr>
</table></div>
<ul>
<li><b>Local receptive field:</b> each output looks only at a small region, because neighbouring pixels belong together. In an MLP each neuron looks at everything.</li>
<li><b>Shared weights:</b> the same kernel is used everywhere. That saves an enormous number of parameters.</li>
<li><b>Translation equivariance:</b> if the cat moves to the right in the image, its pattern moves to the right in the feature map. The reason is that the same kernel is used for the whole image.</li>
<li><b>Feature hierarchy:</b> early layers find edges, middle layers find shapes, later layers find objects.</li>
<li><b>Any image size:</b> the number of weights of a convolution layer does not depend on the image size.</li>
</ul>
<div class="box"><b>How can a small kernel see a big object?</b><p>By using several layers. Each number in the second layer looks at $3\times3$ numbers of the first layer, and each of those looked at $3\times3$ pixels. Together that is a region of $5\times5$ pixels. A third layer sees $7\times7$. Pooling and stride make this <b>receptive field</b> grow even faster.</p></div>

<h2>Pooling: make it smaller</h2>
<p><b>Max pooling</b> keeps only the largest value of each region. <b>Average pooling</b> takes the mean. Pooling has <b>no trainable weights</b>, and the number of channels stays the same.</p>
<div class="box"><b>Worked example</b><p>$2\times2$ pooling with stride 2:</p>
$$\begin{pmatrix}1&3&2&0\\5&7&4&2\\0&2&9&1\\4&2&3&3\end{pmatrix}\;\xrightarrow{\text{max}}\;\begin{pmatrix}7&4\\4&9\end{pmatrix}\qquad\xrightarrow{\text{average}}\;\begin{pmatrix}4&2\\2&4\end{pmatrix}$$
<p>Top left: the largest of 1, 3, 5, 7 is 7, and the average is $16/4 = 4$.</p></div>
<figure class="widget" data-widget="pool"></figure>
<p>Pooling is a kind of <b>downsampling</b>. It saves calculation, and small shifts in the image change the result only a little (local translation <b>invariance</b>). Pooling works on each channel alone, so $c_{out} = c_{in}$. For the output size use the same formula as for the convolution.</p>
<div class="box keep"><b>Do not mix these up</b><p><b>Equivariant:</b> the input moves, and the output moves too (convolution). <b>Invariant:</b> the input moves a little, and the output stays the same (pooling).</p></div>

<h2>Normalisation layers</h2>
<p>They all do "subtract the mean, divide by the standard deviation". They differ in <b>which values</b> they average over:</p>
<div class="table"><table>
<tr><th>Type</th><th>Average over</th></tr>
<tr><td>Batch norm</td><td>all images of the batch, separately for each channel</td></tr>
<tr><td>Layer norm</td><td>all channels of one image</td></tr>
<tr><td>Instance norm</td><td>one channel of one image</td></tr>
<tr><td>Group norm</td><td>a group of channels of one image</td></tr>
</table></div>

<h2>A complete CNN</h2>
<p>The classic order is: <b>convolution → normalisation → activation → pooling</b>, repeated several times. At the end, the values are flattened and go through fully connected layers with softmax. On the way, the images get smaller and the number of channels grows.</p>
<pre><code>import torch
from torch import nn

cnn = nn.Sequential(
    nn.Conv2d(3, 16, kernel_size=3, padding=1),   # 3x32x32  -> 16x32x32
    nn.BatchNorm2d(16), nn.ReLU(),
    nn.MaxPool2d(2),                              # 16x32x32 -> 16x16x16
    nn.Conv2d(16, 32, kernel_size=3, padding=1),  #          -> 32x16x16
    nn.BatchNorm2d(32), nn.ReLU(),
    nn.MaxPool2d(2),                              #          -> 32x8x8
    nn.Flatten(),                                 #          -> 2048 numbers
    nn.Linear(32 * 8 * 8, 10))                    # 10 class scores
print(cnn(torch.randn(1, 3, 32, 32)).shape)       # torch.Size([1, 10])</code></pre>
<div class="box"><b>Count the parameters of this network</b><p>Conv 1: $3\cdot3\cdot3\cdot16+16 = 448$. Batch norm: $2\cdot16 = 32$.<br>Conv 2: $3\cdot3\cdot16\cdot32+32 = 4640$. Batch norm: $2\cdot32 = 64$.<br>Linear: $2048\cdot10+10 = 20{,}490$. ReLU, pooling, flatten: 0.<br>Total: <b>25,674</b>. Most of them are in the one fully connected layer!</p></div>
<h3>The old way and the new way</h3>
<div class="table"><table>
<tr><th></th><th>Traditional pipeline</th><th>CNN, end-to-end</th></tr>
<tr><td>Steps</td><td>image → preprocessing → features made by hand → classifier</td><td>image → network → answer</td></tr>
<tr><td>Who finds the features?</td><td>an expert, for example with Sobel edges</td><td>the convolution layers, by training</td></tr>
<tr><td>What is trained?</td><td>only the classifier</td><td>everything together, with one loss</td></tr>
<tr><td>New task?</td><td>design new features</td><td>train again with new data</td></tr>
</table></div>
<p>Training from pixels to answer in one system is called <b>end-to-end</b> learning.</p>

<h2>Three tasks in computer vision</h2>
<ul><li><b>Classification:</b> what is in the image? One label.</li><li><b>Object detection:</b> what is where? Boxes with labels. It is <b>localisation</b> (where?) plus <b>classification</b> (what?).</li><li><b>Segmentation:</b> which pixel belongs to what? A label for each pixel.</li></ul>
<h3>Object detection with YOLO</h3>
<p>YOLO ("You Only Look Once", Redmon and others, 2016) finds all objects in one single pass (<b>single-stage</b>), so it is fast enough for live video (<b>real time</b>). It uses only convolutions (<b>fully convolutional</b>) and looks for objects at several sizes (<b>multi-scale</b>). For each <b>bounding box</b> it predicts:</p>
$$b = [x_c,\; y_c,\; w,\; h,\; p_o,\; p_1,\dots,p_c]$$
<p>These are the centre, the width and height, the <b>objectness score</b> $p_o$ ("is there any object?") and the class probabilities $P(c_j\,|\,\text{object})$: "if there is an object, how likely is class $j$?" The coordinates are <b>normalised</b>: divided by the image size, so they are always between 0 and 1. In a $640\times480$ image, a box with its centre at pixel $(320, 120)$, width 160 and height 240 becomes $(0.5,\,0.25,\,0.25,\,0.5)$.</p>
<p>YOLO does regression and classification together, so it adds several losses:</p>
<div class="table"><table>
<tr><th>Part</th><th>Question</th><th>Loss</th></tr>
<tr><td>$x_c, y_c, w, h$</td><td>Where is the box?</td><td>regression loss</td></tr>
<tr><td>$p_o$</td><td>Is there an object?</td><td>binary cross-entropy</td></tr>
<tr><td>$p_1,\dots,p_c$</td><td>Which class?</td><td>binary cross-entropy for each class (multi-label)</td></tr>
</table></div>
<p>(YOLO has many versions. These losses and the three sizes below belong to version 3 and later. The first version from 2016 was simpler.)</p>
<p>For training, every image needs the true boxes and their classes. The network has two parts. The <b>backbone</b> (feature extraction network) turns the image into small but meaningful feature maps. The <b>feature pyramid network</b> (the detector) finds objects at three sizes: small, medium and large. Both parts are trained together, end-to-end.</p>
<h3>Too many boxes: non-maximum suppression (NMS)</h3>
<p>Often several boxes find the same object. We compare boxes with the <b>IoU</b> (intersection over union): shared area divided by total area. 1 means identical, 0 means no overlap.</p>
<div class="box"><b>Worked example</b><p>Two $4\times4$ boxes share a $2\times2$ area. IoU $= \frac{4}{16+16-4} = 0.14$.</p></div>
$$\text{IoU} = \frac{\text{area of the intersection}}{\text{area}_1 + \text{area}_2 - \text{area of the intersection}}$$
<figure class="widget" data-widget="iou"></figure>
<ol><li>Delete boxes with a low objectness score: $p_o \le \delta_{p_o}$.</li><li>Take the box with the highest <b>confidence</b> $p_{oc} = p_o\cdot p_c$ and keep it.</li><li>Delete all boxes that overlap it too much: $\text{IoU} > \delta_{nms}$. Repeat with the next box.</li></ol>
<p>Example for the confidence: objectness 0.9 and class probability "car" 0.8 give $0.9\cdot0.8 = 0.72$.</p>
<figure class="widget" data-widget="nms"></figure>
<h3>Segmentation with U-Net</h3>
<p><b>Segmentation</b> cuts the image into areas that do not overlap and together cover the whole image. It is a mix of localisation and classification: every single <b>pixel</b> gets a class.</p>
<div class="table"><table>
<tr><th>Type</th><th>Result</th></tr>
<tr><td>Semantic</td><td>Each pixel gets a class. Two cars have the same colour.</td></tr>
<tr><td>Instance</td><td>Each object gets its own mask. Car 1 and car 2 are different.</td></tr>
<tr><td>Panoptic</td><td>Both: countable "things" (cars, people) and uncountable "stuff" (sky, road).</td></tr>
</table></div>
<p><b>U-Net</b> (Ronneberger and others, 2015) looks like the letter U. The <b>encoder</b> (contracting path) makes the image smaller and understands <i>what</i> is there. The <b>decoder</b> (expansive path) makes it large again and says <i>where</i> it is. <b>Skip connections</b> copy details from the encoder directly to the decoder, because exact borders get lost in the small middle part (the bottleneck).</p>
<figure class="widget" data-widget="unet"></figure>
<p>For training you need <b>pairs</b>: an image, and for each class a black-and-white <b>mask</b> that marks the correct pixels. The output has the same height and width as the image and one channel for each class. The loss compares every pixel, for example with cross-entropy. U-Net has only convolutions and no fully connected layer (<b>fully convolutional</b>), so it works with different image sizes.</p>`,
  practice: [
    { q: String.raw`<p>Input $64\times64\times3$, 16 filters $5\times5$, stride 2, padding 2. Give the output shape and the number of parameters.</p>`, hints: ['Output size: (64 + 4 − 5)/2, rounded down, plus 1.'], a: String.raw`<p>$\lfloor63/2\rfloor+1 = 32$, so the output is $32\times32\times16$. Parameters: $5\cdot5\cdot3\cdot16+16 = 1216$.</p>` },
    { q: String.raw`<p>Calculate by hand: image $\begin{pmatrix}1&0&2&1\\3&1&0&0\\0&2&1&1\\1&0&0&2\end{pmatrix}$, kernel $\begin{pmatrix}1&-1\\1&-1\end{pmatrix}$, stride 1, no padding. Then use $2\times2$ max pooling (stride 2) on the <b>original</b> image.</p>`, hints: ['The kernel calculates "left column minus right column".', 'The convolution output is 3×3, the pooling output is 2×2.'], a: String.raw`<p>Convolution: $\begin{pmatrix}3&-1&1\\0&2&0\\-1&1&-2\end{pmatrix}$. Max pooling: $\begin{pmatrix}3&2\\2&2\end{pmatrix}$.</p>` },
    { q: '<p>An image goes through: Conv 3×3 (padding 1, stride 1, 8 filters) → MaxPool 2×2 → Conv 3×3 (no padding, stride 1, 16 filters) → MaxPool 2×2. The input is 28×28×1. What is the shape after every step?</p>', hints: ['Pooling halves the size and keeps the channels.'], a: '<p>28×28×8 → 14×14×8 → 12×12×16 → 6×6×16.</p>' },
    { q: '<p>Explain why U-Net needs skip connections.</p>', hints: ['What information is lost in the bottleneck?'], a: '<p>The encoder makes the image small. The bottleneck knows what is in the image, but exact positions and borders are lost. Skip connections bring the detailed feature maps of the encoder directly to the decoder, so the mask can have exact borders.</p>' },
    { q: '<p>A detector finds three boxes for "dog": A with confidence 0.9, B with 0.8 and C with 0.7. IoU(A,B) = 0.75, IoU(A,C) = 0.1, IoU(B,C) = 0.05. The IoU limit is 0.5. Which boxes stay after non-maximum suppression?</p>', hints: ['Start with the box that has the highest confidence.'], a: '<p>Keep A. B overlaps A with 0.75 &gt; 0.5, so B is deleted. C overlaps A only with 0.1, so it stays: it is probably a second dog. Result: <b>A and C</b>.</p>' },
    { q: String.raw`<p>Box 1 goes from the corner $(0,0)$ to $(6,4)$, box 2 from $(2,1)$ to $(8,5)$. Calculate the IoU. Is box 2 deleted with the limit 0.5?</p>`, hints: ['The shared region goes from the larger left/bottom corner to the smaller right/top corner.', 'Shared region: from (2,1) to (6,4).'], a: String.raw`<p>Intersection: $4\cdot3 = 12$. Both areas: $6\cdot4 = 24$. IoU $= \frac{12}{24+24-12} = \frac{12}{36} = 0.33$. This is not more than 0.5, so box 2 stays.</p>` },
    { q: String.raw`<p><b>Programming.</b> Write a PyTorch CNN for grey images $28\times28$ with 10 classes: one convolution with 8 filters $3\times3$ that keeps the size, ReLU, max pooling $2\times2$, and a linear layer. How many parameters does it have?</p>`, hints: ['Padding 1 keeps the size of a 3×3 convolution.', 'After pooling the shape is 8×14×14.'], a: String.raw`<pre><code>model = nn.Sequential(
    nn.Conv2d(1, 8, kernel_size=3, padding=1),
    nn.ReLU(),
    nn.MaxPool2d(2),
    nn.Flatten(),
    nn.Linear(8 * 14 * 14, 10))</code></pre><p>Convolution: $3\cdot3\cdot1\cdot8+8 = 80$. Linear: $1568\cdot10+10 = 15{,}690$. Together 15,770.</p>` },
  ],
  ask: [
    ['Why are CNNs better for images than MLPs?', 'An MLP needs a flat vector, so spatial relations between pixels are lost, and every neuron has its own weight for every pixel, which gives a huge number of parameters. A CNN keeps the 2D structure, looks at small local regions and uses the same kernel everywhere (shared weights). So it has far fewer parameters, and their number does not depend on the image size.'],
    ['Explain stride and padding. How large is the output?', String.raw`Stride: number of pixels the kernel moves in one step. A larger stride makes the output smaller. Padding: zeros around the image, so that the size does not shrink. Output size: $\left\lfloor\frac{n+2p-k}{s}\right\rfloor+1$ with $p$ zeros on each side. Without padding and with stride 1: $n-k+1$.`],
    ['How does a convolution layer work on a colour image, and how many parameters does it have?', String.raw`Every filter has one $k\times k$ kernel for each input channel. Each kernel is moved over its channel, the results are added together with one bias, and this gives one feature map. $c_{out}$ filters give $c_{out}$ feature maps. Parameters: $k\cdot k\cdot c_{in}\cdot c_{out}+c_{out}$.`],
    ['Explain translation equivariance and translation invariance.', 'Equivariance: if the input is shifted, the output is shifted in the same way. Convolution has this property because the same kernel is used everywhere. Invariance: the output does not change if the input is shifted a little. Max pooling gives local invariance.'],
    ['What does a pooling layer do? Does it have weights?', 'It makes the feature maps smaller by taking the maximum or the average of small regions. This saves calculation and makes the network less sensitive to small shifts. It has no trainable weights, and the number of channels does not change.'],
    ['Describe the typical structure of a CNN.', 'Several blocks of convolution, normalisation, activation and pooling extract features: first edges, then shapes, then objects. The images get smaller, the number of channels grows. Then the values are flattened, and fully connected layers with softmax do the classification. Everything is trained together (end-to-end).'],
    ['What is the difference between feature extraction and feature learning?', 'Traditional: experts design features by hand, for example edges, and then train a classifier on them. Deep learning: the network learns the features itself from the data, together with the classifier (end-to-end).'],
    ['What does YOLO predict for each bounding box, and which losses are used?', String.raw`$[x_c,y_c,w,h,p_o,p_1,\dots,p_c]$: normalised centre, width and height (regression loss), objectness score (binary cross-entropy) and class probabilities (binary cross-entropy for each class). The total loss adds these parts.`],
    ['Explain the steps of non-maximum suppression.', String.raw`1) Remove boxes with an objectness score below a limit. 2) Choose the box with the highest confidence $p_o\cdot p_c$ and keep it. 3) Remove all boxes whose IoU with this box is above a limit, because they show the same object. Repeat 2 and 3 with the remaining boxes.`],
    ['Compare semantic, instance and panoptic segmentation.', 'Semantic: every pixel gets a class, but objects of the same class are not separated ("stuff"). Instance: every countable object ("thing") gets its own mask. Panoptic: both together.'],
    ['Describe the U-Net architecture.', 'A fully convolutional network with a U shape. The encoder (contracting path) compresses the image into a small representation (bottleneck). The decoder (expansive path) brings it back to the original size. Skip connections copy feature maps from the encoder to the decoder at the same level, so that exact borders are not lost. Training uses pairs of images and binary masks for each class.'],
  ],
  quiz: [
    { q: 'What does a CNN learn?', o: ['The numbers inside the kernels', 'The stride', 'The pooling regions', 'The image size'], why: 'Kernel values are weights. Stride and kernel size are hyperparameters, and pooling has no weights.' },
    { q: 'Image 32×32, kernel 5×5, stride 1, no padding. Output size?', o: ['28×28', '32×32', '27×27', '30×30'], why: '32 − 5 + 1 = 28.' },
    { q: 'How many weights has a max pooling layer 2×2?', o: ['0', '4', '5', '2'], why: 'It only takes the maximum. There is nothing to learn.' },
    { q: 'Parameters of a layer with 10 filters 3×3 on an RGB image (with bias)?', o: ['280', '100', '90', '270'], why: '3·3·3·10 + 10 = 280. The factor 3 for the colours is often forgotten.' },
    { q: 'The object moves to the right, and its pattern in the feature map moves to the right too. This is …', o: ['translation equivariance', 'translation invariance', 'overfitting', 'pooling'], why: 'Invariance would mean that the output does not change.' },
    { q: 'Why does a CNN need fewer weights than an MLP for images?', o: ['Shared weights and local connections', 'It uses smaller numbers', 'It ignores colours', 'It has no bias'], why: 'The same small kernel is used at every position.' },
    { q: 'What does non-maximum suppression do?', o: ['Removes extra boxes that show the same object', 'Removes small weights', 'Finds the largest pixel', 'Makes the image smaller'], why: 'It keeps the best box and deletes boxes with a high IoU to it.' },
    { q: 'Two people stand next to each other and get two different masks. Which segmentation is this?', o: ['Instance segmentation', 'Semantic segmentation', 'Classification', 'Object detection'], why: 'Semantic segmentation would give both people the same label without separating them.' },
    { q: 'Two convolution layers with 3×3 kernels, stride 1. How large is the region of the input that one output number sees?', o: ['5×5', '3×3', '6×6', '9×9'], why: 'Each additional 3×3 layer adds one pixel on every side: 3, 5, 7, …' },
    { q: 'Which loss does YOLO use for the question "is there an object in this box?"', o: ['Binary cross-entropy', 'Squared error of the box size', 'KL divergence', 'Hinge loss'], why: 'The objectness score is a yes/no probability. The box coordinates use a regression loss.' },
    { q: 'How many biases does a convolution layer with 24 filters have?', o: ['24', '1', 'One for every pixel', '24 times the number of input channels'], why: 'One tied bias for every feature map. It is used at all positions.' },
    { q: 'Image 20×20, kernel 4×4, stride 2, one zero on each side. Output size?', o: ['10×10', '9×9', '11×11', '8×8'], why: '(20 + 2 − 4)/2 + 1 = 9 + 1 = 10.' },
  ],
});
