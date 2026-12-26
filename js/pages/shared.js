/* Parts that several pages use: saved state, the score sheet, the list of sections */
(function (DL) {
  const { h, icon, store } = DL.ui, T = DL.train, W = DL.site = {};
  DL.pages = {};
  W.NOTE = 'Unofficial study notes in our own words, made by students for students. Not an official page of the university or the professor. For the original slides, use Moodle.';

  /* Saved state. app.js sets onchange, so the lists at the side stay correct. */
  W.onchange = () => {};
  W.progress = () => store.get('progress', {});
  W.update = (id, change) => { const p = W.progress(); store.set('progress', { ...p, [id]: { ...p[id], ...change } }); W.onchange(); };
  W.levels = () => store.get('levels', {});
  W.setLevel = (id, level) => { store.set('levels', { ...W.levels(), [id]: level }); W.onchange(); };
  W.examDay = () => DL.plan.parseDay(store.get('examDate', ''));
  W.state = () => {
    const levels = W.levels(), progress = W.progress(), exams = store.get('exams', {});
    return { progress, levels, exams, due: DL.cards.count(DL.cards.all(), store.get('cards', {}), DL.plan.day()).due };
  };

  W.lesson = (id) => DL.lessons.find((l) => l.id === id);
  W.skillsOf = (lessons) => DL.skills.filter((s) => lessons.includes(s.lesson));
  W.html = (text, tag = 'div') => h(tag, { html: text });
  W.time = (minutes) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`);

  /* Small squares that fill up. Half a point fills half a square. */
  W.squares = (value, of, label = `${value} of ${of}`) => h('span', { class: 'squares', role: 'img', 'aria-label': label },
    Array.from({ length: of }, (_, i) => h('i', { class: value >= i + 1 ? 'full' : value > i ? 'half' : null })));

  /* The table on the cover of an exam: questions, possible and reached points, sum, grade.
     cols = [{ name, href, points (null = open) }], each with 15 possible points. goal = show the next better grade, not the current one. */
  const nextGrade = (sum) => {
    const step = [...T.SCALE].reverse().find(([points]) => points > sum), box = (grade, text) => h('div', {}, h('span', {}, 'Next step'), h('strong', {}, grade), h('span', {}, text));
    return step ? box(step[1], `at ~${step[0]} points`) : sum < T.SAFE ? box('1.0', `safe at ${T.SAFE}`) : h('div', { class: 'pass' }, h('span', {}, 'Goal reached'), h('strong', {}, '1.0'), h('span', {}, 'keep repeating'));
  };
  W.sheet = ({ cols, caption, first, foot, goal }) => {
    const open = cols.every((c) => c.points === null), sum = cols.reduce((n, c) => n + (c.points || 0), 0), total = cols.length * 15, [best, pass] = [T.SCALE[0][0], T.SCALE.at(-1)[0]], passed = sum >= pass;
    return h('section', { class: 'sheet' + (open ? ' open' : ''), 'aria-label': caption },
      h('ol', { class: 'sheet-cols' }, cols.map((c, i) => h('li', {}, h('a', { href: c.href, onclick: c.onclick },
        h('span', { class: 'sheet-name' }, h('b', {}, String(i + 1)), h('span', { class: c.hide ? 'hide' : null }, c.name)), W.squares(c.points || 0, 15, `${c.points || 0} of 15 points`),
        h('span', { class: 'sheet-points' }, h('strong', {}, c.points === null ? '–' : String(c.points)), '/15'))))),
      h('div', { class: 'sheet-sum' }, h('div', {}, h('span', {}, first), h('strong', {}, open ? '–' : String(sum)), h('span', {}, `of ${total}`)),
        goal ? nextGrade(sum) : h('div', { class: open ? null : passed ? 'pass' : 'low' }, h('span', {}, 'Grade'), h('strong', {}, open ? '–' : T.grade(sum, total)), h('span', {}, open || !passed ? `4.0 from ~${pass}` : `1.0 from ~${best}`))),
      foot ? h('p', { class: 'sheet-foot' }, foot) : null);
  };
  W.SCALE_NOTE = `The grade is only an estimate, based on an earlier exam: about ${T.SCALE.at(-1)[0]} points for a 4.0 and about ${T.SCALE[0][0]} for a 1.0. Your exam may use another scale, so aim for ${T.SAFE} or more.`;

  const BOX_ICONS = ['easy', 'trap', 'keep'];
  W.addBoxIcons = (root) => root.querySelectorAll('.box > b:first-child').forEach((b) => b.prepend(icon(BOX_ICONS.find((c) => b.parentNode.classList.contains(c)) || 'example')));

  /* Page with a list of its sections. On wide screens the list stays visible and shows where you are. */
  let spy = null;
  W.leave = () => { spy?.disconnect(); spy = null; };
  W.withToc = (cls, base, head, content, sections) => {
    const links = new Map(sections.map(([node, text]) => [node, h('a', { href: `${base}/${node.id}` }, text)]));
    /* The current section is the last one whose heading has passed the upper third of the window */
    spy = new IntersectionObserver(() => {
      const here = [...links.keys()].filter((node) => node.getBoundingClientRect().top < innerHeight * 0.35).pop();
      links.forEach((a, node) => (node === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    }, { rootMargin: '99999px 0px -65% 0px' });
    links.forEach((_, node) => spy.observe(node));
    return h('article', { class: 'with-toc ' + cls }, head, h('nav', { class: 'toc', 'aria-label': 'On this page' }, h('h2', {}, 'On this page'), h('ul', {}, [...links.values()].map((a) => h('li', {}, a)))), content);
  };

  /* Rows of calculations with their three squares */
  W.skillList = (skills, levels = W.levels()) => h('ul', { class: 'skills' }, skills.map((s) => h('li', {}, h('a', { href: '#/train/' + s.id },
    h('span', {}, s.name), h('span', { class: 'mins' }, `${s.minutes} min`), W.squares(levels[s.id] || 0, T.FULL)))));
})(globalThis.DL);
