/* Pages, navigation and progress */
(function (DL) {
  const { h, store, button } = DL.ui, main = document.getElementById('main'), nav = document.getElementById('nav'), menu = document.getElementById('menu'), themeBtn = document.getElementById('theme');
  const REPO_NOTE = 'Unofficial study notes in our own words, made by students for students. Not an official page of the university or the professor. For the original slides, use Moodle.';

  DL.renderMath = (node) => renderMathInElement(node, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
  const progress = () => store.get('progress', {});
  const update = (id, change) => { const p = progress(); store.set('progress', { ...p, [id]: { ...p[id], ...change } }); drawNav(); };
  const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const mountWidgets = (root) => root.querySelectorAll('[data-widget]').forEach((node) => {
    const build = DL.widgets[node.dataset.widget];
    if (build) build(node, { ...node.dataset }); else node.textContent = 'This animation could not be loaded.';
  });

  const drawNav = () => {
    const p = progress(), here = location.hash;
    nav.replaceChildren(h('ol', {}, DL.lessons.map((l) => h('li', {}, h('a', { href: '#/l/' + l.id, 'aria-current': here.split('?')[0] === '#/l/' + l.id ? 'page' : null }, h('span', { class: 'n' }, l.id), h('span', {}, l.title), p[l.id]?.done ? h('span', { class: 'done-mark', role: 'img', 'aria-label': 'done' }, '✓') : null)))));
    document.querySelectorAll('.tools a').forEach((a) => (a.getAttribute('href') === here ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  };

  const home = () => {
    const p = progress(), next = DL.lessons.find((l) => !p[l.id]?.done), doneCount = DL.lessons.filter((l) => p[l.id]?.done).length;
    const state = (l) => { const s = p[l.id] || {}; return h('span', { class: 'state ' + (s.done ? 'ok' : '') }, s.done ? '✓ Done' : s.quiz ? `Quiz ${s.quiz}` : `${l.mins} min`); };
    const parts = [...new Set(DL.lessons.map((l) => l.part))];
    return h('div', {}, h('section', { class: 'intro' },
      h('div', {}, h('h1', {}, 'Deep learning, step by step'), h('p', { class: 'lead' }, 'Simple English, small numbers, and pictures you can play with. From the first neuron to transformers.'),
        h('div', { class: 'steps' }, h('a', { class: 'btn main', href: next ? '#/l/' + next.id : '#/exam' }, !next ? 'All done: try the mock exam' : doneCount ? `Continue with lecture ${next.id}` : 'Start with lecture 01')),
        h('p', { class: 'meta', style: 'margin-top:1rem' }, `${doneCount} of ${DL.lessons.length} lectures done. Your progress stays in this browser.`),
        h('p', {}, 'Colours have a meaning on every page: ', h('b', { class: 'key-fwd' }, 'blue'), ' is data moving forward to an answer, ', h('b', { class: 'key-back' }, 'orange'), ' is the error coming back.')),
      h('figure', { class: 'widget', 'data-widget': 'playground', 'data-mini': '1' })),
      parts.map((part) => h('section', {}, h('h2', {}, part), h('ol', { class: 'path' }, DL.lessons.filter((l) => l.part === part).map((l) => h('li', {}, h('a', { href: '#/l/' + l.id }, h('span', { class: 'n' }, l.id), h('span', {}, h('strong', {}, l.title), h('span', { class: 'what' }, l.what)), state(l))))))),
      h('section', {}, h('h2', {}, 'How to study with this site'), h('ol', {}, ['Read one lecture and play with every animation.', 'Do the practice tasks on paper before you open the solution.', 'Take the quiz. Your mistakes are saved in "Quiz mix".', 'When all lectures are done, write your own three pages of notes and take the mock exam.'].map((t) => h('li', {}, t)))),
      h('p', { class: 'foot' }, REPO_NOTE));
  };

  const lessonPage = (l) => {
    const i = DL.lessons.indexOf(l), body = h('div', { html: l.body }), prev = DL.lessons[i - 1], next = DL.lessons[i + 1], scoreText = h('p', { class: 'meta' });
    const sections = [...body.querySelectorAll('h2')].map((x) => { x.id = 's-' + slug(x.textContent); return [x.id, x.textContent]; });
    const jump = (id) => (e) => { e.preventDefault(); const t = document.getElementById(id); t.scrollIntoView(); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); };
    const showScore = () => { const q = progress()[l.id]?.quiz; scoreText.textContent = q ? `Your last result: ${q}` : ''; };
    const done = button('', () => { update(l.id, { done: !progress()[l.id]?.done }); label(); }, 'main');
    const label = () => { done.textContent = progress()[l.id]?.done ? '✓ Done (click to undo)' : 'Mark lecture as done'; };
    const quizArea = h('div'), newQuiz = () => { quizArea.replaceChildren(DL.quiz.lesson(l, (r, n) => { update(l.id, { quiz: `${r}/${n}` }); showScore(); quizArea.append(button('Try the quiz again', () => { newQuiz(); DL.renderMath(quizArea); quizArea.scrollIntoView(); })); })); };
    newQuiz(); label(); showScore();
    return h('article', { class: 'lesson' }, h('p', { class: 'meta' }, `Lecture ${l.id}, about ${l.mins} minutes`), h('h1', {}, l.title), h('p', { class: 'lead' }, l.what),
      h('nav', { class: 'toc', 'aria-label': 'On this page' }, h('h2', {}, 'On this page'), h('ul', {}, [...sections, ['practice', 'Practice'], ['quiz', 'Quiz']].map(([id, t]) => h('li', {}, h('a', { href: '#', onclick: jump(id) }, t))))),
      body, h('p', { class: 'meta' }, `In your course slides: ${l.slides}`),
      h('h2', { id: 'practice' }, 'Practice'), h('p', {}, 'Take a pen and paper. Try first, then open the hint, and only then the solution.'),
      l.practice.map((t, n) => h('section', { class: 'task' }, h('h3', {}, `Task ${n + 1}`), h('div', { html: t.q }), t.hints.map((x, k) => h('details', {}, h('summary', {}, t.hints.length > 1 ? `Hint ${k + 1}` : 'Hint'), h('div', { html: x }))), h('details', {}, h('summary', {}, 'Solution'), h('div', { html: t.a })))),
      h('h2', { id: 'quiz' }, 'Quiz'), scoreText, quizArea,
      h('div', { class: 'steps' }, done),
      h('nav', { class: 'pager', 'aria-label': 'Previous and next lecture' }, prev ? h('a', { class: 'btn', href: '#/l/' + prev.id }, `← ${prev.id} ${prev.title}`) : h('span'), next ? h('a', { class: 'btn', href: '#/l/' + next.id }, `${next.id} ${next.title} →`) : h('a', { class: 'btn', href: '#/exam' }, 'Mock exam →')),
      h('p', { class: 'foot' }, REPO_NOTE));
  };

  const formulasPage = () => h('div', { class: 'page' }, h('h1', {}, 'Formulas'), h('p', { class: 'lead' }, 'All important formulas with one plain sentence each.'),
    h('p', {}, 'In the exam you may bring up to three pages of notes. Do not just print this list. Choose what you need and write it yourself: writing is part of learning.'),
    DL.formulas.map((g) => { const l = DL.lessons.find((x) => x.id === g.id); return h('section', {}, h('h2', {}, h('a', { href: '#/l/' + l.id }, `${l.id} ${l.title}`)), h('div', { class: 'table' }, h('table', {}, g.items.map(([name, tex, plain]) => h('tr', {}, h('th', { scope: 'row' }, name), h('td', {}, '$\\displaystyle ' + tex + '$'), h('td', {}, plain)))))); }));

  const route = () => {
    const [, page, id] = location.hash.split('/'), lesson = DL.lessons.find((l) => l.id === id);
    if (page === 'l' && lesson) return [lesson.title, lessonPage(lesson)];
    if (page === 'review') return ['Quiz mix', DL.quiz.review()];
    if (page === 'exam') return ['Mock exam', DL.quiz.exam()];
    if (page === 'formulas') return ['Formulas', formulasPage()];
    return ['', home()];
  };
  const render = () => {
    const [title, node] = route();
    document.title = (title ? title + ' | ' : '') + 'Deep Learning, Step by Step';
    document.body.classList.toggle('at-home', !title); main.replaceChildren(node); mountWidgets(main); DL.renderMath(main); drawNav(); closeMenu();
  };
  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });

  const isDark = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
  const themeLabel = () => { themeBtn.textContent = isDark() ? 'Light' : 'Dark'; themeBtn.setAttribute('aria-label', isDark() ? 'Use light colours' : 'Use dark colours'); };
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
