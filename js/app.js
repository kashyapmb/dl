/* Pages, navigation and progress */
(function (DL) {
  const { h, s, icon, store, button } = DL.ui, main = document.getElementById('main'), nav = document.getElementById('nav'), menu = document.getElementById('menu'), themeBtn = document.getElementById('theme'), tools = document.querySelector('.tools');
  const REPO_NOTE = 'Unofficial study notes in our own words, made by students for students. Not an official page of the university or the professor. For the original slides, use Moodle.';

  DL.renderMath = (node) => renderMathInElement(node, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
  const progress = () => store.get('progress', {});
  const update = (id, change) => { const p = progress(); store.set('progress', { ...p, [id]: { ...p[id], ...change } }); drawNav(); };
  const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const mountWidgets = (root) => root.querySelectorAll('[data-widget]').forEach((node) => {
    const build = DL.widgets[node.dataset.widget];
    if (build) build(node, { ...node.dataset }); else node.textContent = 'This animation could not be loaded.';
  });

  const TOOLS = [['#/review', 'Quiz mix'], ['#/exam', 'Mock exams'], ['#/formulas', 'Formulas'], ['#/words', 'Word list']];
  const PARTS = [...new Set(DL.lessons.map((l) => l.part))].map((name) => ({ name, lessons: DL.lessons.filter((l) => l.part === name) }));
  const link = (href, ...kids) => h('a', { href, 'aria-current': location.hash === href ? 'page' : null }, ...kids);
  const toolLink = ([href, text]) => h('a', { href, 'aria-current': (location.hash + '/').startsWith(href + '/') ? 'page' : null }, text);
  const inExams = () => (location.hash + '/').startsWith('#/exam/');

  const drawNav = () => {
    const p = progress(), tick = () => h('span', { role: 'img', 'aria-label': 'done' }, icon('check'));
    const examRow = (x) => h('li', {}, link('#/exam/' + x.id, h('span', {}, `Mock exam ${x.id}`), h('span', { class: 'score' }, DL.quiz.examResult(x))));
    const lists = inExams()
      ? [h('section', { class: 'exams' }, h('h2', {}, 'Mock exams'), h('ol', {}, DL.exams.map(examRow))), h('section', { class: 'back' }, h('ul', {}, h('li', {}, link('#/', h('span', {}, icon('prev')), 'All lectures'))))]
      : PARTS.map(({ name, lessons }) => h('section', {}, h('h2', {}, name), h('ol', {}, lessons.map((l) => h('li', {}, link('#/l/' + l.id, h('span', { class: 'n' }, l.id), h('span', {}, l.title), p[l.id]?.done ? tick() : null))))));
    nav.replaceChildren(...lists,
      h('section', { class: 'extra' }, h('h2', {}, 'Exam tools'), h('ul', {}, TOOLS.map((t) => h('li', {}, toolLink(t))))));
    tools.replaceChildren(...TOOLS.map(toolLink));
    nav.setAttribute('aria-label', inExams() ? 'Mock exams' : 'Lectures');
  };

  /* The course as a network: one layer for each part, one neuron for each lecture */
  const courseMap = (p, next) => {
    const say = h('p', { class: 'map-say', 'aria-hidden': 'true' }), isDone = (l) => !!p[l.id]?.done;
    const rest = () => { say.textContent = next ? `Next: ${next.title}` : 'All lectures done'; };
    const x = (i) => i * 100 + 50, edges = [], pulses = [];
    PARTS.slice(1).forEach((to, i) => PARTS[i].lessons.forEach((a, j) => to.lessons.forEach((b, k) => {
      const at = { x1: x(i), y1: x(j), x2: x(i + 1), y2: x(k) };
      edges.push(s('line', { ...at, class: isDone(a) && isDone(b) ? 'lit' : null }));
      pulses.push(s('line', { ...at, class: 'pulse', style: `animation-delay:${0.25 + i * 0.45}s` }));
    })));
    rest();
    return h('nav', { class: 'map', 'aria-label': 'Course map' },
      h('div', { class: 'map-net' }, s('svg', { viewBox: `0 0 ${PARTS.length * 100} 300`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, edges, pulses),
        PARTS.map((part) => h('ol', { 'aria-label': part.name }, part.lessons.map((l) => {
          const show = () => { say.textContent = l.title; };
          return h('li', {}, h('a', { href: '#/l/' + l.id, class: isDone(l) ? 'done' : l === next ? 'next' : null, 'aria-label': `Lecture ${l.id}: ${l.title}${isDone(l) ? ', done' : ''}`, onmouseenter: show, onfocus: show, onmouseleave: rest, onblur: rest }, l.id));
        })))),
      h('div', { class: 'map-parts', 'aria-hidden': 'true' }, PARTS.map((part) => h('span', {}, part.name))), say);
  };

  const HOW = ['Never been to a lecture? No problem. Start with lecture 01 and go in order. If a word is new, look in the "Word list".', 'Read one lecture and play with every animation.', 'Do the practice tasks on paper before you open the solution.', 'Answer the exam questions out loud, as if you explain them to a friend.', 'Take the quiz. Your mistakes are saved in "Quiz mix".', 'When all lectures are done, write your own three pages of notes and take the mock exams.'];
  const home = () => {
    const p = progress(), next = DL.lessons.find((l) => !p[l.id]?.done), doneCount = DL.lessons.filter((l) => p[l.id]?.done).length;
    const state = (l) => { const q = p[l.id] || {}; return h('span', { class: 'state ' + (q.done ? 'ok' : '') }, q.done ? [icon('check'), ' Done'] : q.quiz ? `Quiz ${q.quiz}` : `${l.mins} min`); };
    const row = (l) => h('li', {}, h('a', { href: '#/l/' + l.id }, h('span', { class: 'n' }, l.id), h('span', {}, h('strong', {}, l.title), h('span', { class: 'what' }, l.what)), state(l), icon('next')));
    return h('div', {},
      h('section', { class: 'intro' }, h('div', { class: 'wide' },
        h('div', {}, h('h1', {}, 'Deep learning, step by step'), h('p', { class: 'lead' }, 'Simple English, small numbers, and pictures you can play with. From the first neuron to transformers.'),
          h('a', { class: 'btn main', href: next ? '#/l/' + next.id : '#/exam' }, !next ? 'All done: try a mock exam' : doneCount ? `Continue with lecture ${next.id}` : 'Start with lecture 01', icon('next')),
          h('p', { class: 'meta' }, `${doneCount} of ${DL.lessons.length} lectures done. Your progress stays in this browser.`)),
        courseMap(p, next))),
      h('div', { class: 'wide' },
        h('section', { class: 'block' }, h('h2', {}, 'Lectures'), PARTS.map(({ name, lessons }) => h('section', { class: 'part' }, h('h3', {}, name), h('ol', { class: 'path' }, lessons.map(row))))),
        h('section', { class: 'block try' },
          h('div', {}, h('h2', {}, 'Train a network right now'), h('p', {}, 'Press "Train" and watch a small network learn to separate the two groups of points. Every lecture has animations like this one.'),
            h('p', {}, 'Colours have a meaning on every page: ', h('b', { class: 'key-fwd' }, 'blue'), ' is data moving forward to an answer, ', h('b', { class: 'key-back' }, 'orange'), ' is the error coming back.')),
          h('figure', { class: 'widget', 'data-widget': 'playground', 'data-mini': '1' })),
        h('section', { class: 'block' }, h('h2', {}, 'How to study with this site'), h('ol', { class: 'how' }, HOW.map((t) => h('li', {}, t)))),
        h('p', { class: 'foot' }, REPO_NOTE)));
  };

  /* Page with a list of its sections. On wide screens the list stays visible and shows where you are. */
  let spy = null;
  const withToc = (cls, head, content, sections) => {
    const jump = (id) => (e) => { e.preventDefault(); const t = document.getElementById(id); t.scrollIntoView(); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); };
    const links = new Map(sections.map(([node, text]) => [node, h('a', { href: '#', onclick: jump(node.id) }, text)]));
    /* The current section is the last one whose heading has passed the upper third of the window */
    spy = new IntersectionObserver(() => {
      const here = [...links.keys()].filter((node) => node.getBoundingClientRect().top < innerHeight * 0.35).pop();
      links.forEach((a, node) => (node === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    }, { rootMargin: '99999px 0px -65% 0px' });
    links.forEach((_, node) => spy.observe(node));
    return h('article', { class: 'with-toc ' + cls }, head, h('nav', { class: 'toc', 'aria-label': 'On this page' }, h('h2', {}, 'On this page'), h('ul', {}, [...links.values()].map((a) => h('li', {}, a)))), content);
  };

  const BOX_ICONS = ['easy', 'trap', 'keep'];
  const addBoxIcons = (root) => root.querySelectorAll('.box > b:first-child').forEach((b) => b.prepend(icon(BOX_ICONS.find((c) => b.parentNode.classList.contains(c)) || 'example')));

  const taskCard = (t, n) => h('section', { class: 'task' }, h('h3', {}, `Task ${n + 1}`), h('div', { html: t.q }),
    t.hints.map((x, k) => h('details', {}, h('summary', {}, t.hints.length > 1 ? `Hint ${k + 1}` : 'Hint'), h('div', { html: x }))),
    h('details', {}, h('summary', {}, 'Solution'), h('div', { html: t.a })));

  /* Theory question with a short model answer */
  const askCard = ([q, a]) => h('details', { class: 'ask' }, h('summary', { html: q }), h('div', { html: a }));

  const pager = (prev, next) => h('nav', { class: 'pager', 'aria-label': 'Previous and next lecture' },
    prev ? h('a', { href: '#/l/' + prev.id }, icon('prev'), h('span', {}, h('small', {}, `Lecture ${prev.id}`), prev.title)) : null,
    h('a', { class: 'to-next', href: next ? '#/l/' + next.id : '#/exam' }, h('span', {}, h('small', {}, next ? `Lecture ${next.id}` : 'After the last lecture'), next ? next.title : 'Mock exams'), icon('next')));

  const lessonPage = (l) => {
    const i = DL.lessons.indexOf(l), body = h('div', { html: l.body }), scoreText = h('p', { class: 'meta' });
    addBoxIcons(body);
    const showScore = () => { const q = progress()[l.id]?.quiz; scoreText.textContent = q ? `Your last result: ${q}` : ''; };
    const done = button('', () => { update(l.id, { done: !progress()[l.id]?.done }); label(); });
    const label = () => { const is = !!progress()[l.id]?.done; done.className = 'btn ' + (is ? 'is-done' : 'main'); done.replaceChildren(icon('check'), is ? 'Done (click to undo)' : 'Mark lecture as done'); };
    const quizArea = h('div'), newQuiz = () => { quizArea.replaceChildren(DL.quiz.lesson(l, (r, n) => { update(l.id, { quiz: `${r}/${n}` }); showScore(); quizArea.append(button('Try the quiz again', () => { newQuiz(); DL.renderMath(quizArea); quizArea.scrollIntoView(); })); })); };
    newQuiz(); label(); showScore();
    const practice = h('h2', { id: 'practice' }, 'Practice'), ask = h('h2', { id: 'ask' }, 'Exam questions'), quiz = h('h2', { id: 'quiz' }, 'Quiz');
    const sections = [...body.querySelectorAll('h2')].map((x) => { x.id = 's-' + slug(x.textContent); return [x, x.textContent]; });
    return withToc('lesson',
      h('header', { class: 'head' }, h('h1', {}, l.title), h('p', { class: 'lead' }, l.what),
        h('p', { class: 'facts' }, h('span', {}, icon('clock'), `Lecture ${l.id}, about ${l.mins} minutes`), h('span', {}, icon('slides'), `In your course slides: ${l.slides}`))),
      h('div', { class: 'content' }, body,
        practice, h('p', {}, 'Take a pen and paper. Try first, then open the hint, and only then the solution.'), l.practice.map(taskCard),
        ask, h('p', {}, 'Theory questions that could come in the exam. Answer out loud or on paper first. Then open the short model answer and compare.'), l.ask.map(askCard),
        quiz, scoreText, quizArea,
        h('div', { class: 'finish' }, h('p', {}, 'Finished with this lecture?'), done),
        pager(DL.lessons[i - 1], DL.lessons[i + 1]), h('p', { class: 'foot' }, REPO_NOTE)),
      [...sections, [practice, 'Practice'], [ask, 'Exam questions'], [quiz, 'Quiz']]);
  };

  const formulasPage = () => {
    const groups = DL.formulas.map((g) => { const l = DL.lessons.find((x) => x.id === g.id); return { g, l, title: h('h2', { id: 'f-' + l.id }, h('a', { href: '#/l/' + l.id }, l.title)) }; });
    return withToc('formulas',
      h('header', { class: 'head' }, h('h1', {}, 'Formulas'), h('p', { class: 'lead' }, 'All important formulas with one plain sentence each.')),
      h('div', { class: 'content' }, h('p', {}, 'In the exam you may bring up to three pages of notes. Do not just print this list. Choose what you need and write it yourself: writing is part of learning.'),
        groups.map(({ g, title }) => h('section', {}, title, h('div', { class: 'table' }, h('table', {}, g.items.map(([name, tex, plain]) => h('tr', {}, h('th', { scope: 'row' }, name), h('td', {}, '$\\displaystyle ' + tex + '$'), h('td', {}, plain)))))))),
      groups.map(({ l, title }) => [title, l.title]));
  };

  const wordsPage = () => {
    const rows = [...DL.words].sort((a, b) => a[0].localeCompare(b[0], 'en')).map(([name, meaning, id]) => ({ text: `${name} ${meaning}`.toLowerCase(), name: name.toLowerCase(), node: h('tr', {}, h('th', { scope: 'row' }, name), h('td', {}, h('span', { html: meaning }), ' ', h('a', { href: '#/l/' + id }, `Lecture ${id}`))) }));
    const count = h('p', { class: 'meta', role: 'status' }), table = h('table', {}, rows.map((r) => r.node));
    const find = () => {
      const q = input.value.trim().toLowerCase(), hits = rows.filter((r) => r.text.includes(q)), first = hits.filter((r) => r.name.includes(q));
      table.replaceChildren(...[...first, ...hits.filter((r) => !first.includes(r))].map((r) => r.node));
      table.parentNode.hidden = !hits.length;
      count.textContent = !q ? `${rows.length} words` : hits.length ? `${hits.length} of ${rows.length} words` : 'No word found. Try a shorter part of the word.';
    };
    const input = h('input', { type: 'search', id: 'find', autocomplete: 'off', placeholder: 'for example: gradient', oninput: find });
    const page = h('div', { class: 'page word-list' }, h('h1', {}, 'Word list'), h('p', { class: 'lead' }, 'All important technical words in one or two simple sentences.'),
      h('label', { for: 'find' }, 'Find a word'), input, count, h('div', { class: 'table' }, table));
    find();
    return page;
  };

  const NOTES = [
    ['Page 1: basics', ['The formula of a layer with the shapes of X, W and b, and how to count parameters', 'Activation functions with their slopes', 'Squared error and cross-entropy, and the gradient ŷ − y', 'Accuracy, precision, recall, F1', 'Derivative rules, chain rule, and how eigenvalues show a minimum, a maximum or a saddle point']],
    ['Page 2: training', ['One complete example with small numbers: forward, loss, backward, update', 'Update rules: gradient descent, SGD, mini-batch, momentum', 'Xavier, He, batch normalisation, dropout with the factor 1/(1 − p), L1 and L2', 'A small table: problem and what helps (overfitting, vanishing gradient, loss jumps)']],
    ['Page 3: architectures', ['Output size and parameters of a convolution, IoU', 'Autoencoder, VAE and GAN: idea, picture, loss', 'RNN and LSTM formulas', 'The attention formula with all shapes, and the parts of a transformer', 'Short code: training loop, softmax, attention']],
  ];
  const examsPage = () => h('div', { class: 'page' }, h('h1', {}, 'Mock exams'),
    h('p', { class: 'lead' }, `${DL.exams.length} different exams in the format of the real one: 6 questions with 15 points each, 90 points in 90 minutes.`),
    h('p', {}, 'Write your answers on paper. Prepare your own three pages of notes and use only those. Open a solution when you have finished, then give yourself points honestly. Your points are saved in this browser.'),
    h('p', { class: 'meta' }, 'These are practice questions written for this site. They are not from a real exam, and the real exam can look different.'),
    h('ol', { class: 'path exam-list' }, DL.exams.map((x) => h('li', {}, h('a', { href: '#/exam/' + x.id }, h('span', {}, h('strong', {}, `Mock exam ${x.id}`), h('span', { class: 'what' }, x.tasks.map((t) => t.title).join(', '))), h('span', { class: 'state' }, DL.quiz.examResult(x) || 'Not started'), icon('next'))))),
    h('h2', { id: 'notes' }, 'Ideas for your three pages of notes'),
    h('p', {}, 'You may bring notes, so do not learn every formula by heart. Practise finding and using them quickly. Write the pages yourself, and use them in every mock exam. If you miss something, add it.'),
    NOTES.map(([title, items]) => h('section', {}, h('h3', {}, title), h('ul', {}, items.map((t) => h('li', {}, t))))));

  const examPage = (x) => {
    const page = DL.quiz.exam(x, () => drawNav()), next = DL.exams[DL.exams.indexOf(x) + 1];
    page.append(h('nav', { class: 'pager', 'aria-label': 'Next exam' }, next
      ? h('a', { class: 'to-next', href: '#/exam/' + next.id }, h('span', {}, h('small', {}, 'Next'), `Mock exam ${next.id}`), icon('next'))
      : h('a', { class: 'to-next', href: '#/review' }, h('span', {}, h('small', {}, 'All exams done'), 'Quiz mix'), icon('next'))));
    return page;
  };

  const route = () => {
    const [, page, id] = location.hash.split('/'), lesson = DL.lessons.find((l) => l.id === id), exam = DL.exams.find((x) => x.id === id);
    if (page === 'l' && lesson) return [lesson.title, lessonPage(lesson)];
    if (page === 'review') return ['Quiz mix', DL.quiz.review()];
    if (page === 'exam') return exam ? [`Mock exam ${exam.id}`, examPage(exam)] : ['Mock exams', examsPage()];
    if (page === 'formulas') return ['Formulas', formulasPage()];
    if (page === 'words') return ['Word list', wordsPage()];
    return ['', home()];
  };
  const render = () => {
    spy?.disconnect();
    const [title, node] = route();
    document.title = (title ? title + ' | ' : '') + 'Deep Learning, Step by Step';
    document.body.classList.toggle('at-home', !title); main.replaceChildren(node); mountWidgets(main); DL.renderMath(main); drawNav(); closeMenu();
  };
  const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.replaceChildren(icon(open ? 'cross' : 'menu')); if (open) nav.scrollTop = 0; };
  const closeMenu = () => setMenu(false), menuOpen = () => nav.classList.contains('open');
  menu.addEventListener('click', () => setMenu(!menuOpen()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen()) { closeMenu(); menu.focus(); } });
  document.addEventListener('click', (e) => { const path = e.composedPath(); if (menuOpen() && !path.includes(nav) && !path.includes(menu)) closeMenu(); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });

  const isDark = () => document.documentElement.dataset.theme === 'dark';
  const themeLabel = () => { themeBtn.replaceChildren(icon(isDark() ? 'sun' : 'moon')); themeBtn.setAttribute('aria-label', isDark() ? 'Use light colours' : 'Use dark colours'); };
  themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = next; store.set('theme', next); themeLabel();
    /* CSS does not reach canvas pictures: ask them to draw again, and keep their state */
    main.querySelectorAll('canvas').forEach((c) => c.dispatchEvent(new Event('themechange')));
  });
  /* "#main" is not a page of the router, so the skip link moves the focus itself */
  document.querySelector('.skip').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });

  addEventListener('hashchange', () => { render(); scrollTo(0, 0); main.focus({ preventScroll: true }); });
  themeLabel(); render();
})(globalThis.DL);
