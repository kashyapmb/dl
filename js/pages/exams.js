/* Mock exams: the list, and one exam with clock, points table and grade */
(function (DL) {
  const { h, store, button, icon } = DL.ui, W = DL.site, T = DL.train;
  /* Points that the student gave: { examId: [points of question 1, ...] } */
  const allPoints = () => store.get('exams', {});
  const pointsOf = (exam) => { const saved = allPoints()[exam.id]; return exam.tasks.map((_, i) => (Array.isArray(saved) && Number.isFinite(saved[i]) ? saved[i] : null)); };
  const savePoints = (exam, given) => { store.set('exams', { ...allPoints(), [exam.id]: given }); W.onchange(); };
  const add = (list) => list.reduce((sum, p) => sum + (p || 0), 0);
  const isDone = (given) => given.every((p) => p !== null);
  const total = (exam) => add(exam.tasks.map((t) => t.points));
  /* Text such as "62/90", or null if no question has points yet */
  W.examResult = (exam) => { const given = pointsOf(exam); return given.every((p) => p === null) ? null : `${add(given)}/${total(exam)}`; };
  const clockText = (sec) => [h('span', { class: 'num' }, `${sec < 0 ? '−' : ''}${Math.floor(Math.abs(sec) / 60)}`), ':', h('span', { class: 'num' }, String(Math.abs(sec) % 60).padStart(2, '0'))];

  const question = (t, i, saved, onpoints) => h('section', { class: 'task', id: 'q' + (i + 1) },
    h('h2', {}, `${i + 1}. ${t.title}`, h('span', { class: 'worth' }, `${t.points} points`)), W.html(t.intro),
    h('ol', { type: 'a', class: 'parts' }, t.parts.map((p) => h('li', {}, W.html(p.q, 'span'), ' ', h('span', { class: 'worth' }, `(${p.points} ${p.points === 1 ? 'point' : 'points'})`)))),
    h('details', { class: 'solution' }, h('summary', {}, 'Show solution'), h('div', {}, h('ol', { type: 'a', class: 'parts' }, t.parts.map((p) => h('li', { html: p.a }))),
      h('div', { class: 'points' }, h('label', { for: 'pt' + i }, 'My points'),
        h('input', { id: 'pt' + i, type: 'number', min: 0, max: t.points, step: 0.5, value: saved, oninput: (e) => onpoints(e.target.value === '' ? null : Math.max(0, Math.min(t.points, +e.target.value || 0))) }), `of ${t.points}`))));

  /* What to repeat: every question below 80% */
  const advice = (exam, given) => {
    const weak = exam.tasks.map((t, i) => ({ t, p: given[i] })).filter(({ t, p }) => p < 0.8 * t.points).sort((a, b) => a.p - b.p);
    if (!weak.length) return [h('h2', {}, 'Very good'), h('p', {}, 'You have at least 80% in every question. Take the next exam, and try to be faster.')];
    return [h('h2', {}, 'Repeat these topics'), h('p', {}, 'Here you have less than 80% of the points. Read the lecture again, then calculate with new numbers.'),
      h('ul', { class: 'weak' }, weak.map(({ t, p }) => { const l = W.lesson(t.lesson); return h('li', {}, h('b', {}, `${t.title}: ${p} of ${t.points}`), h('a', { href: '#/l/' + l.id }, `Lecture ${l.id}: ${l.title}`), W.skillsOf([l.id]).slice(0, 3).map((s) => h('a', { href: '#/train/' + s.id }, s.name))); }))];
  };

  const clock = (exam) => {
    const time = h('strong', {}, clockText(exam.minutes * 60)), note = h('span', { role: 'status' }, `${exam.minutes / exam.tasks.length} minutes for each question`), sum = h('span', {});
    const start = button('Start the clock', () => {
      start.remove(); const end = Date.now() + exam.minutes * 60000;
      const say = (text) => { if (note.textContent !== text) note.textContent = text; };
      const tick = () => {
        if (!time.isConnected) return;
        const left = Math.round((end - Date.now()) / 1000), now = Math.min(exam.tasks.length, Math.floor((exam.minutes * 60 - left) / (exam.minutes * 60 / exam.tasks.length)) + 1);
        time.replaceChildren(...clockText(left));
        say(left <= 0 ? 'Time is up. Put your pen down and check your answers.' : left <= 300 ? 'Last 5 minutes: write something for every part.' : `You should be at question ${now} now`);
        setTimeout(tick, 1000);
      };
      tick();
    }, 'main');
    return { node: h('div', { class: 'clock' }, time, start, note, sum), sum };
  };

  DL.pages.exam = (exam) => {
    let given = pointsOf(exam);
    const next = DL.exams[DL.exams.indexOf(exam) + 1], cover = h('div'), end = h('section', { class: 'advice', 'aria-live': 'polite' }), bar = clock(exam);
    const show = () => {
      cover.replaceChildren(W.sheet({ caption: `Points in mock exam ${exam.id}`, first: 'Points', cols: exam.tasks.map((t, i) => ({ name: t.title, hide: true, href: `#/exam/${exam.id}/q${i + 1}`, points: given[i] })), foot: isDone(given) ? W.SCALE_NOTE : 'Open a solution when you have finished, and give yourself points. They appear here.' }));
      bar.sum.textContent = `Points: ${add(given)} of ${total(exam)}`;
      end.replaceChildren(...(isDone(given) ? advice(exam, given) : []));
    };
    show();
    return h('div', { class: 'page exam' }, h('h1', {}, `Mock exam ${exam.id}`),
      h('p', { class: 'lead' }, `${exam.tasks.length} questions, ${total(exam)} points, ${exam.minutes} minutes. Write on paper and use only your own three pages of notes.`),
      cover, h('p', { class: 'print-row' }, button('Print the questions', () => print()), h('span', { class: 'meta' }, 'without the solutions')), bar.node,
      exam.tasks.map((t, i) => question(t, i, given[i], (points) => { given = given.map((p, k) => (k === i ? points : p)); savePoints(exam, given); show(); })), end,
      h('nav', { class: 'pager', 'aria-label': 'Next exam' }, next
        ? h('a', { class: 'to-next', href: '#/exam/' + next.id }, h('span', {}, h('small', {}, 'Next'), `Mock exam ${next.id}`), icon('next'))
        : h('a', { class: 'to-next', href: '#/train' }, h('span', {}, h('small', {}, 'All exams done'), 'Calculate with new numbers'), icon('next'))));
  };

  const NOTES = [
    ['Page 1: basics', ['The formula of a layer with the shapes of X, W and b, and how to count parameters', 'Activation functions with their slopes', 'Squared error and cross-entropy, and the gradient ŷ − y', 'Accuracy, precision, recall, F1', 'Derivative rules, chain rule, and how eigenvalues show a minimum, a maximum or a saddle point']],
    ['Page 2: training', ['One complete example with small numbers: forward, loss, backward, update', 'Update rules: gradient descent, SGD, mini-batch, momentum', 'Xavier, He, batch normalisation, dropout with the factor 1/(1 − p), L1 and L2', 'A small table: problem and what helps (overfitting, vanishing gradient, loss jumps)']],
    ['Page 3: architectures', ['Output size and parameters of a convolution, IoU', 'Autoencoder, VAE and GAN: idea, picture, loss', 'RNN and LSTM formulas', 'The attention formula with all shapes, and the parts of a transformer', 'Short code: training loop, softmax, attention']],
  ];
  DL.pages.exams = () => h('div', { class: 'page' }, h('h1', {}, 'Mock exams'),
    h('p', { class: 'lead' }, `${DL.exams.length} different exams in the format of the real one: 6 questions with 15 points each, 90 points in 90 minutes.`),
    h('p', {}, 'Write your answers on paper. Prepare your own three pages of notes and use only those. Open a solution when you have finished, then give yourself points honestly. You get a grade and a list of topics to repeat.'),
    h('p', { class: 'meta' }, 'These are practice questions written for this site. They are not from a real exam, and the real exam can look different.'),
    h('ol', { class: 'path exam-list' }, DL.exams.map((x) => {
      const given = pointsOf(x), result = W.examResult(x);
      return h('li', {}, h('a', { href: '#/exam/' + x.id }, h('span', {}, h('strong', {}, `Mock exam ${x.id}`), h('span', { class: 'what' }, x.tasks.map((t) => t.title).join(', '))),
        h('span', { class: 'state' + (isDone(given) ? ' ok' : '') }, isDone(given) ? [h('b', { class: 'grade' }, T.grade(add(given), total(x))), ` ${result}`] : result || 'Not started'), icon('next')));
    })),
    h('p', { class: 'meta' }, W.SCALE_NOTE),
    h('h2', { id: 'notes' }, 'Ideas for your three pages of notes'),
    h('p', {}, 'You may bring notes, so do not learn every formula by heart. Practise finding and using them quickly. Write the pages yourself, and use them in every mock exam. If you miss something, add it.'),
    NOTES.map(([title, items]) => h('section', {}, h('h3', {}, title), h('ul', {}, items.map((t) => h('li', {}, t))))));
})(globalThis.DL);
