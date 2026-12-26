/* Start page: the course as a neural network, the score sheet, and what to do today */
(function (DL) {
  const { h, s, icon, store } = DL.ui, W = DL.site, P = DL.plan;
  const PARTS = W.PARTS = [...new Set(DL.lessons.map((l) => l.part))].map((name) => ({ name, lessons: DL.lessons.filter((l) => l.part === name) }));

  /* One layer for each part of the course, one neuron for each lecture.
     When the page opens, one signal runs forward (white) and one error runs back (orange). */
  const gap = (from, to, i) => {
    const y = (k) => k * 100 + 50, lines = [], signals = [];
    from.lessons.forEach((a, j) => to.lessons.forEach((b, k) => {
      const at = { x1: 0, y1: y(j), x2: 100, y2: y(k) };
      lines.push(s('line', at));
      signals.push(s('line', { ...at, pathLength: 1, class: 'go', style: `animation-delay:${0.3 + i * 0.35}s` }), s('line', { ...at, pathLength: 1, class: 'back', style: `animation-delay:${1.75 + (PARTS.length - 2 - i) * 0.35}s` }));
    }));
    return s('svg', { class: 'gap', viewBox: '0 0 100 300', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, lines, signals);
  };
  const neuron = (l, p, next) => {
    const done = p[l.id]?.done;
    return h('li', {}, h('a', { href: '#/l/' + l.id, class: 'neuron' + (done ? ' done' : l === next ? ' next' : '') },
      h('span', { class: 'n' }, done ? icon('check') : l.id), h('span', {}, l.title, done ? h('span', { class: 'hide' }, ', done') : null)));
  };
  const net = (p, next) => h('nav', { class: 'net', 'aria-label': 'All lectures' }, PARTS.flatMap((part, i) => [
    i ? gap(PARTS[i - 1], part, i - 1) : null,
    h('section', { class: 'layer' }, h('h2', {}, part.name), h('ol', {}, part.lessons.map((l) => neuron(l, p, next)))),
  ]));

  const plan = (state) => {
    const text = h('p', { role: 'status' }), field = h('input', { type: 'date', id: 'exam-date', value: store.get('examDate', ''), onchange: () => { store.set('examDate', field.value); show(); } });
    const show = () => {
      const day = P.parseDay(field.value), left = day === null ? null : day - P.day(), work = P.minutesLeft(state);
      text.textContent = left === null ? 'Set the date and you see how much there is to do each day.'
        : left < 0 ? 'This date is in the past.' : left === 0 ? 'Today is the day. Good luck!'
          : `${left} ${left === 1 ? 'day' : 'days'} left. ${work ? `About ${W.time(Math.ceil(work / left / 5) * 5)} a day finishes everything on this site.` : 'You have finished everything. Repeat your cards every day.'}`;
    };
    show();
    return h('section', { class: 'date' }, h('label', { for: 'exam-date' }, 'My exam is on'), field, text);
  };

  const HOW = [
    ['Read one lecture', 'Never been to a lecture? No problem. Start with 01 and go in order. Play with every animation.'],
    ['Practise on paper', 'Do the practice tasks of the lecture before you open a hint or the solution.'],
    ['Calculate with new numbers', 'Open "Calculate" and repeat a topic until its three squares are full.'],
    ['Explain it out loud', 'Answer the exam questions as if you explain them to a friend. The cards ask them again after some days.'],
    ['Write your three pages', 'Make your own notes for the exam. The formula page shows what is important.'],
    ['Take the mock exams', 'Use a clock, paper and only your own notes. Then repeat the topics where you lost points.'],
  ];

  DL.pages.home = () => {
    const state = W.state(), { progress: p, levels } = state, next = DL.lessons.find((l) => !p[l.id]?.done), count = DL.lessons.filter((l) => p[l.id]?.done).length;
    const points = DL.train.areas.map((a) => DL.train.points(a, state)), started = points.some((x) => x > 0);
    const status = (l) => { const q = p[l.id] || {}; return h('span', { class: 'state ' + (q.done ? 'ok' : '') }, q.done ? [icon('check'), ' Done'] : q.quiz ? `Quiz ${q.quiz}` : `${l.mins} min`); };
    const row = (l) => h('li', {}, h('a', { href: '#/l/' + l.id }, h('span', { class: 'n' }, l.id), h('span', {}, h('strong', {}, l.title), h('span', { class: 'what' }, l.what)), status(l), icon('next')));
    return h('div', { class: 'home' },
      h('section', { class: 'intro' }, h('div', { class: 'wide' },
        h('div', { class: 'hello' }, h('h1', {}, 'From the first neuron to a 1.0'),
          h('div', {}, h('p', { class: 'lead' }, 'All 12 deep learning lectures in simple English, with small numbers that you can calculate by hand. Then tasks, cards and mock exams.'),
            h('a', { class: 'btn main', href: next ? '#/l/' + next.id : '#/exam' }, !next ? 'All lectures done: take a mock exam' : count ? `Continue with lecture ${next.id}` : 'Start with lecture 01', icon('next')))),
        net(p, next))),
      h('div', { class: 'wide' },
        W.sheet({ caption: 'Your practice as an exam sheet', first: 'My points', goal: true, cols: DL.train.areas.map((a, i) => ({ name: a.name, href: '#/train/area-' + (i + 1), points: started ? points[i] : null })),
          foot: 'Each area has 15 points, like a question in the exam: 3 for its lectures, 4 for the quizzes, 8 for the calculations. This shows what you have practised. It cannot predict your grade. ' + W.SCALE_NOTE }),
        h('div', { class: 'today' }, h('section', {}, h('h2', {}, started ? 'Next for you' : 'Start here'), h('ul', { class: 'actions' }, P.today(state).map((a) => h('li', {}, h('a', { href: a.href }, h('span', { class: 'kind' }, a.kind), h('strong', {}, a.title), h('span', { class: 'mins' }, W.time(a.minutes)), icon('next')))))), plan(state)),
        h('section', { class: 'block' }, h('h2', {}, 'What is in each lecture'), PARTS.map(({ name, lessons }) => h('section', { class: 'part' }, h('h3', {}, name), h('ol', { class: 'path' }, lessons.map(row))))),
        h('section', { class: 'block try' },
          h('div', {}, h('h2', {}, 'Train a network right now'), h('p', {}, 'Press "Train" and watch a small network learn to separate the two groups of points. Every lecture has animations like this one.'),
            h('p', {}, 'Colours have a meaning on every page: ', h('b', { class: 'key-fwd' }, 'blue'), ' is data moving forward to an answer, ', h('b', { class: 'key-back' }, 'orange'), ' is the error coming back, ', h('b', { class: 'key-ok' }, 'green'), ' is correct or done.')),
          h('figure', { class: 'widget', 'data-widget': 'playground', 'data-mini': '1' })),
        h('section', { class: 'block' }, h('h2', {}, 'How to study with this site'), h('ol', { class: 'how' }, HOW.map(([name, text]) => h('li', {}, h('h3', {}, name), h('p', {}, text))))),
        h('p', { class: 'foot' }, W.NOTE, ' Your progress stays in this browser.')));
  };
})(globalThis.DL);
