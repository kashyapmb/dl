DL.lesson({
  id: '08-1', part: 'Network architectures', title: 'Convolutional neural networks', what: 'Kernels, stride, padding, pooling, YOLO, U-Net', mins: 75,
  slides: 'DEL-08-1-Architectures-Learning-Concepts-CNN, pages 5–90',
  body: String.raw`
<h2>What is computer vision?</h2>
<p><b>Computer vision</b> means: a computer understands images and videos. You meet it every day: a phone unlocks with your face, a car sees people and traffic signs, a doctor gets help with X-ray images, a factory finds broken parts, a shop counts its products.</p>
<div class="table"><table>
<tr><th>Year</th><th>Step</th></tr>
<tr><td>1959</td><td>Hubel and Wiesel find brain cells in cats that react to edges in one direction, each in a small part of the picture</td></tr>
<tr><td>1980</td><td>Fukushima's Neocognitron copies this idea with layers</td></tr>
<tr><td>1989–1998</td><td>LeCun trains CNNs with backpropagation to read handwritten numbers (LeNet)</td></tr>
<tr><td>2012</td><td>AlexNet wins ImageNet, and CNNs become the standard</td></tr>
<tr><td>2015–2016</td><td>U-Net (segmentation) and YOLO (fast object detection)</td></tr>
</table></div>

<h2>How does a computer see an image?</h2>
<p>An image is a table of numbers. A grey image has one number per pixel (its brightness, usually from 0 = black to 255 = white): $M\times N\times1$. A colour image has three: red, green and blue, so $M\times N\times3$.</p>
<p>To get a grey value, you can take the average of the three colours. Our eyes see green best, so programs often use a weighted average: $0.299R + 0.587G + 0.114B$.</p>
<div class="box"><b>Worked example</b><p>Pixel $(R,G,B) = (100, 200, 50)$. Simple average: $350/3 \approx 117$. Weighted: $29.9 + 117.4 + 5.7 = 153$.</p></div>
<h2>Why not a normal network?</h2>
<p>An MLP needs a flat list of numbers. For images that has two problems:</p>
<ul>
<li><b>Neighbours are lost.</b> After flattening, the network no longer knows which pixels were next to each other.</li>
<li><b>Too many weights.</b> A grey image with $1024\times1024$ pixels and only 10 neurons needs $1024\cdot1024\cdot10 + 10 = 10{,}485{,}770$ parameters.</li>
</ul>
<p>A convolutional layer with 10 kernels of size $5\times5$ for a colour image needs only $5\cdot5\cdot3\cdot10 + 10 = 760$. And this number does not depend on the image size!</p>

<h2>Convolution: a small window slides over the image</h2>
<p>A <b>kernel</b> (or filter) is a small matrix of weights, for example $3\times3$. Put it on a part of the image, multiply number by number, and add everything. The result is one number. Then move the kernel and repeat. All results together form the <b>feature map</b>.</p>
<div class="box easy"><b>In plain words</b><p>You hold a small magnifying glass with a pattern on it and move it over a photo. At each place you note: "How well does the pattern fit here?" The feature map is your list of notes.</p></div>
<figure class="widget" data-widget="conv"></figure>
<p>Try the vertical-edge kernel on "dark left, bright right": it answers strongly only at the border. Now use the horizontal-edge kernel on the same image: nothing.</p>
<div class="box"><b>Worked example by hand</b><p>Kernel $\begin{pmatrix}1&0\\0&-1\end{pmatrix}$, stride 1, no padding:</p>
$$\begin{pmatrix}1&2&0&1\\0&1&3&1\\2&1&0&0\\1&0&1&2\end{pmatrix} \;\longrightarrow\; \begin{pmatrix}0&-1&-1\\-1&1&3\\2&0&-2\end{pmatrix}$$
<p>Top left: $1\cdot1 + 2\cdot0 + 0\cdot0 + 1\cdot(-1) = 0$. Next to it: $2 - 3 = -1$.</p></div>
<h3>The formula</h3>
<p>For an image $X$, a $k\times k$ kernel $W$ and a bias $b$, the output at row $i$ and column $j$ is:</p>
$$Z_{i,j} = \sum_{u=0}^{k-1}\sum_{v=0}^{k-1} X_{i+u,\;j+v}\cdot W_{u,v} + b$$
<details><summary>Is this really a "convolution"?</summary><p>In mathematics, a convolution turns the kernel around first: $(x*w)(n) = \sum_kx(k)\,w(n-k)$. Deep learning programs do not turn it. The exact name for this is <b>cross-correlation</b>. For a CNN it makes no difference: the kernel is learned, so the network would simply learn the turned version.</p></details>
<p>In the old days, people designed kernels by hand (Sobel for edges, Gauss for blur). In a CNN <b>the numbers in the kernel are learned</b>.</p>

<h2>Stride, padding and output size</h2>
<ul>
<li><b>Stride $s$:</b> how far the kernel moves. Stride 2 makes the output about half as big.</li>
<li><b>Padding $p$:</b> a border of zeros around the image. Without it, the image shrinks in every layer, and border pixels are used less often.</li>
</ul>
$$\text{output size} = \left\lfloor\frac{n + 2p - k}{s}\right\rfloor + 1$$
<div class="box"><b>Worked example</b><p>Image 25, kernel 5, padding 2, stride 2: $\left\lfloor\frac{25+4-5}{2}\right\rfloor + 1 = 12 + 1 = 13$.</p><p>With stride 1 and no padding, the formula is simply $n-k+1$. To keep the size with stride 1, use $p = \frac{k-1}{2}$ (for odd $k$).</p></div>
<h2>Channels and parameters</h2>
<p>For a colour image each filter has one $k\times k$ kernel <b>for each input channel</b>. The three results are added, plus one bias, and give one feature map. For $c_{out}$ feature maps you need $c_{out}$ filters:</p>
$$\text{parameters} = k\cdot k\cdot c_{in}\cdot c_{out} + c_{out}$$
<div class="box"><b>Worked example</b><p>Input with 32 channels, 64 filters of size $3\times3$: $3\cdot3\cdot32\cdot64 + 64 = 18{,}496$ parameters.</p></div>
<div class="box trap"><b>Common mistake</b><p>Forgetting $c_{in}$. A "$3\times3$ filter" on a 32-channel input really has $3\times3\times32 = 288$ weights.</p></div>

<h2>Why CNNs work so well</h2>
<ul>
<li><b>Local receptive field:</b> each output looks only at a small region, because neighbouring pixels belong together. In an MLP each neuron looks at everything.</li>
<li><b>Shared weights:</b> the same kernel is used everywhere. That saves an enormous number of parameters.</li>
<li><b>Translation equivariance:</b> if the cat moves to the right in the image, its pattern moves to the right in the feature map.</li>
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
<p>It saves calculation, and small shifts in the image change the result only a little (local translation <b>invariance</b>).</p>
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
<ul><li><b>Classification:</b> what is in the image? One label.</li><li><b>Object detection:</b> what is where? Boxes with labels.</li><li><b>Segmentation:</b> which pixel belongs to what? A label for each pixel.</li></ul>
<h3>Object detection with YOLO</h3>
<p>YOLO ("You Only Look Once") finds all objects in one single pass, so it is fast enough for live video. For each box it predicts:</p>
$$b = [x_c,\; y_c,\; w,\; h,\; p_o,\; p_1,\dots,p_c]$$
<p>These are the centre, the width and height, the <b>objectness score</b> $p_o$ ("is there any object?") and the class probabilities. The coordinates are <b>normalised</b>: divided by the image size, so they are always between 0 and 1. In a $640\times480$ image, a box with its centre at pixel $(320, 120)$, width 160 and height 240 becomes $(0.5,\,0.25,\,0.25,\,0.5)$.</p>
<p>YOLO does regression and classification together, so it adds several losses:</p>
<div class="table"><table>
<tr><th>Part</th><th>Question</th><th>Loss</th></tr>
<tr><td>$x_c, y_c, w, h$</td><td>Where is the box?</td><td>regression loss</td></tr>
<tr><td>$p_o$</td><td>Is there an object?</td><td>binary cross-entropy</td></tr>
<tr><td>$p_1,\dots,p_c$</td><td>Which class?</td><td>binary cross-entropy for each class (multi-label)</td></tr>
</table></div>
<p>(YOLO has many versions. These losses and the three sizes below belong to version 3 and later. The first version from 2016 was simpler.)</p>
<p>For training, every image needs the true boxes and their classes. The network has two parts. The <b>backbone</b> extracts features. The <b>feature pyramid</b> detects objects at three sizes: small, medium and large.</p>
<h3>Too many boxes: non-maximum suppression (NMS)</h3>
<p>Often several boxes find the same object. We compare boxes with the <b>IoU</b> (intersection over union): shared area divided by total area. 1 means identical, 0 means no overlap.</p>
<div class="box"><b>Worked example</b><p>Two $4\times4$ boxes share a $2\times2$ area. IoU $= \frac{4}{16+16-4} = 0.14$.</p></div>
<ol><li>Delete boxes with a low objectness score.</li><li>Take the box with the highest confidence ($p_o\cdot p_c$) and keep it.</li><li>Delete all boxes that overlap it too much (IoU above a limit). Repeat with the next box.</li></ol>
<h3>Segmentation with U-Net</h3>
<div class="table"><table>
<tr><th>Type</th><th>Result</th></tr>
<tr><td>Semantic</td><td>Each pixel gets a class. Two cars have the same colour.</td></tr>
<tr><td>Instance</td><td>Each object gets its own mask. Car 1 and car 2 are different.</td></tr>
<tr><td>Panoptic</td><td>Both: countable "things" (cars, people) and uncountable "stuff" (sky, road).</td></tr>
</table></div>
<p><b>U-Net</b> looks like the letter U. The <b>encoder</b> makes the image smaller and understands <i>what</i> is there. The <b>decoder</b> makes it large again and says <i>where</i> it is. <b>Skip connections</b> copy details from the encoder directly to the decoder, because exact borders get lost in the small middle part (the bottleneck).</p>
<p>For training you need <b>pairs</b>: an image, and for each class a black-and-white <b>mask</b> that marks the correct pixels. The output has the same height and width as the image and one channel for each class. The loss compares every pixel, for example with cross-entropy. U-Net has only convolutions and no fully connected layer (<b>fully convolutional</b>), so it works with different image sizes.</p>`,
  practice: [
    { q: String.raw`<p>Input $64\times64\times3$, 16 filters $5\times5$, stride 2, padding 2. Give the output shape and the number of parameters.</p>`, hints: ['Output size: (64 + 4 − 5)/2, rounded down, plus 1.'], a: String.raw`<p>$\lfloor63/2\rfloor+1 = 32$, so the output is $32\times32\times16$. Parameters: $5\cdot5\cdot3\cdot16+16 = 1216$.</p>` },
    { q: String.raw`<p>Calculate by hand: image $\begin{pmatrix}1&0&2&1\\3&1&0&0\\0&2&1&1\\1&0&0&2\end{pmatrix}$, kernel $\begin{pmatrix}1&-1\\1&-1\end{pmatrix}$, stride 1, no padding. Then use $2\times2$ max pooling (stride 2) on the <b>original</b> image.</p>`, hints: ['The kernel calculates "left column minus right column".', 'The convolution output is 3×3, the pooling output is 2×2.'], a: String.raw`<p>Convolution: $\begin{pmatrix}3&-1&1\\0&2&0\\-1&1&-2\end{pmatrix}$. Max pooling: $\begin{pmatrix}3&2\\2&2\end{pmatrix}$.</p>` },
    { q: '<p>An image goes through: Conv 3×3 (padding 1, stride 1, 8 filters) → MaxPool 2×2 → Conv 3×3 (no padding, stride 1, 16 filters) → MaxPool 2×2. The input is 28×28×1. What is the shape after every step?</p>', hints: ['Pooling halves the size and keeps the channels.'], a: '<p>28×28×8 → 14×14×8 → 12×12×16 → 6×6×16.</p>' },
    { q: '<p>Explain why U-Net needs skip connections.</p>', hints: ['What information is lost in the bottleneck?'], a: '<p>The encoder makes the image small. The bottleneck knows what is in the image, but exact positions and borders are lost. Skip connections bring the detailed feature maps of the encoder directly to the decoder, so the mask can have exact borders.</p>' },
    { q: '<p>A detector finds three boxes for "dog": A with confidence 0.9, B with 0.8 and C with 0.7. IoU(A,B) = 0.75, IoU(A,C) = 0.1, IoU(B,C) = 0.05. The IoU limit is 0.5. Which boxes stay after non-maximum suppression?</p>', hints: ['Start with the box that has the highest confidence.'], a: '<p>Keep A. B overlaps A with 0.75 &gt; 0.5, so B is deleted. C overlaps A only with 0.1, so it stays: it is probably a second dog. Result: <b>A and C</b>.</p>' },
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
  ],
});
