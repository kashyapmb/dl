/* Router, navigation, menu and theme */
(function (DL) {
  const { h, icon, store } = DL.ui, W = DL.site, P = DL.pages, $ = (id) => document.getElementById(id);
  const main = $('main'), nav = $('nav'), menu = $('menu'), themeBtn = $('theme'), tools = document.querySelector('.tools');

  /* Several equations in one formula stand side by side if there is room, and below each other if not. A wide space separates them. */
  const splitEquations = (html) => {
    const groups = [[]];
    [...html.children].forEach((base) => {
      groups.at(-1).push(base);
      const gap = [...base.children].find((e) => e.matches('.mspace') && parseFloat(e.style.marginRight) >= 1);
      if (gap) { gap.remove(); groups.push([]); }
    });
    if (groups.length > 1) html.replaceChildren(...groups.filter((g) => g.length).map((g) => h('span', { class: 'eq' }, g)));
  };
  DL.renderMath = (node) => {
    renderMathInElement(node, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false, preProcess: (tex) => tex.replace(/\\q?quad(?![a-zA-Z])/g, '$&\\allowbreak ') });
    node.querySelectorAll('.katex-display .katex-html').forEach(splitEquations);
    /* Screen readers skip a name that is only a formula. So give the button or field the formula as text */
    node.querySelectorAll('button, label').forEach((e) => {
      const math = [...e.querySelectorAll('.katex-mathml semantics > :first-child')].map((m) => m.textContent).join(' '), rest = e.cloneNode(true);
      rest.querySelectorAll('.katex, [aria-hidden]').forEach((k) => k.remove());
      if (math && !rest.textContent.trim()) (e.control || e).setAttribute('aria-label', math);
    });
    /* Long program lines scroll: the keyboard must reach them */
    node.querySelectorAll('pre').forEach((e) => { if (e.scrollWidth > e.clientWidth) e.tabIndex = 0; });
    /* A short formula must not be split at the end of a line */
    node.querySelectorAll('p .katex-html, li .katex-html').forEach((k) => { if (k.textContent.length < 20) k.classList.add('short'); });
  };
  const mountWidgets = (root) => root.querySelectorAll('[data-widget]').forEach((node) => {
    const build = DL.widgets[node.dataset.widget];
    if (build) build(node, { ...node.dataset }); else node.textContent = 'This animation could not be loaded.';
  });

  const TOOLS = [['#/train', 'Calculate'], ['#/cards', 'Cards'], ['#/review', 'Quiz mix'], ['#/exam', 'Mock exams'], ['#/formulas', 'Formulas'], ['#/words', 'Words']];
  const inside = (href) => (location.hash + '/').startsWith(href + '/');
  const link = (href, ...kids) => h('a', { href, 'aria-current': inside(href) ? 'page' : null }, ...kids);
  const back = () => h('section', { class: 'back' }, h('ul', {}, h('li', {}, h('a', { href: '#/' }, h('span', {}, icon('prev')), 'All lectures'))));

  const lectureList = () => {
    const p = W.progress(), tick = () => h('span', { role: 'img', 'aria-label': 'done' }, icon('check'));
    return W.PARTS.map(({ name, lessons }) => h('section', {}, h('h2', {}, name), h('ol', {}, lessons.map((l) => h('li', {}, link('#/l/' + l.id, h('span', { class: 'n' }, l.id), h('span', {}, l.title), p[l.id]?.done ? tick() : null))))));
  };
  const examList = () => [h('section', { class: 'exams' }, h('h2', {}, 'Mock exams'), h('ol', {}, DL.exams.map((x) => h('li', {}, link('#/exam/' + x.id, h('span', {}, `Mock exam ${x.id}`), h('span', { class: 'score' }, W.examResult(x))))))), back()];
  const skillList = () => {
    const levels = W.levels(), now = P.task.current?.id;
    return [...DL.train.areas.map((a) => h('section', { class: 'exams' }, h('h2', {}, a.name), h('ol', {}, W.skillsOf(a.lessons).map((s) => h('li', {}, h('a', { href: '#/train/' + s.id, 'aria-current': s.id === now ? 'page' : null }, h('span', {}, s.name), W.squares(levels[s.id] || 0, DL.train.FULL))))))), back()];
  };
  const inTask = () => inside('#/train') && P.task.current;
  const drawNav = () => {
    const kind = inside('#/exam') && location.hash !== '#/exam' ? 'Mock exams' : inTask() ? 'Calculations' : 'Lectures', top = nav.scrollTop, same = nav.getAttribute('aria-label') === kind;
    nav.replaceChildren(h('section', { class: 'extra' }, h('h2', {}, 'Practise'), h('ul', {}, TOOLS.map(([href, text]) => h('li', {}, link(href, text))))),
      ...(kind === 'Mock exams' ? examList() : kind === 'Calculations' ? skillList() : lectureList()));
    tools.replaceChildren(...TOOLS.map(([href, text]) => link(href, text)));
    nav.setAttribute('aria-label', kind);
    if (same) nav.scrollTop = top; else nav.querySelector('ol [aria-current]')?.scrollIntoView({ block: 'center' });
  };
  W.onchange = drawNav;

  /* Address: #/page/id/place on the page */
  const parts = () => location.hash.split('/').slice(1).map(decodeURIComponent);
  const route = () => {
    const [page, id] = parts(), lesson = W.lesson(id), exam = DL.exams.find((x) => x.id === id), skill = DL.skills.find((s) => s.id === id);
    if (page === 'l' && lesson) return [lesson.title, () => P.lesson(lesson)];
    if (page === 'train') return skill ? [skill.name, () => P.task(skill)] : id === 'mix' ? ['Mixed tasks', () => P.task(null)] : ['Calculate', P.train];
    if (page === 'cards') return ['Cards', P.cards];
    if (page === 'review') return ['Quiz mix', DL.quiz.review];
    if (page === 'exam') return exam ? [`Mock exam ${exam.id}`, () => P.exam(exam)] : ['Mock exams', P.exams];
    if (page === 'formulas') return ['Formulas', P.formulas];
    if (page === 'words') return ['Word list', () => P.words(id)];
    return ['', P.home];
  };
  /* The same page with another place: only scroll. For example #/l/05 and #/l/05/practice */
  const pageKey = () => { const [page = '', id = ''] = parts(); return page === 'formulas' || (page === 'train' && id.startsWith('area-')) ? page : `${page}/${id}`; };
  const place = () => { const [page, id, spot] = parts(); return page === 'formulas' || (page === 'train' && (id || '').startsWith('area-')) ? id : spot; };
  let drawn = null;
  const toPlace = () => {
    const target = place() && $(place());
    if (!target) { scrollTo(0, 0); main.focus({ preventScroll: true }); return; }
    target.scrollIntoView(); target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true });
  };
  const render = () => {
    W.leave(); P.task.current = null; drawn = pageKey();
    const [title, build] = route();
    document.title = (title ? title + ' | ' : '') + 'Deep Learning, Step by Step';
    document.body.classList.toggle('at-home', !title);
    main.replaceChildren(build()); mountWidgets(main); DL.renderMath(main); drawNav(); closeMenu();
  };

  const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.replaceChildren(icon(open ? 'cross' : 'menu')); if (open) nav.scrollTop = 0; };
  const closeMenu = () => setMenu(false), menuOpen = () => nav.classList.contains('open');
  menu.addEventListener('click', () => setMenu(!menuOpen()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen()) { closeMenu(); menu.focus(); } });
  document.addEventListener('click', (e) => { const path = e.composedPath(); if (menuOpen() && !path.includes(nav) && !path.includes(menu)) closeMenu(); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });

  $('search').append(icon('search'), h('span', {}, 'Search'), h('kbd', {}, 'Ctrl K')); $('search').addEventListener('click', DL.search.open);

  const isDark = () => document.documentElement.dataset.theme === 'dark';
  const themeLabel = () => { themeBtn.replaceChildren(icon(isDark() ? 'sun' : 'moon')); themeBtn.setAttribute('aria-label', isDark() ? 'Use light colours' : 'Use dark colours'); };
  themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = next; store.set('theme', next); themeLabel();
    /* CSS does not reach canvas pictures: ask them to draw again, and keep their state */
    main.querySelectorAll('canvas').forEach((c) => c.dispatchEvent(new Event('themechange')));
  });
  /* "#main" is not a page of the router, so the skip link moves the focus itself */
  document.querySelector('.skip').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });

  addEventListener('hashchange', () => { if (pageKey() !== drawn) render(); toPlace(); });
  themeLabel(); render(); if (place()) toPlace();
})(globalThis.DL);
