/* Calculate: the list of all skills, and one task with new random numbers */
(function (DL) {
  const { h, button, icon } = DL.ui, W = DL.site, T = DL.train;
  const newSeed = () => Math.floor(Math.random() * 2 ** 31);

  DL.pages.train = () => {
    const levels = W.levels(), full = DL.skills.filter((s) => (levels[s.id] || 0) >= T.FULL).length;
    return h('div', { class: 'page train-list' }, h('h1', {}, 'Calculate'),
      h('p', { class: 'lead' }, `${DL.skills.length} kinds of exam calculations. Every task has new numbers, the site checks your result, and the solution shows every step.`),
      h('p', { class: 'start-row' }, h('a', { class: 'btn main', href: '#/train/mix' }, 'Mixed tasks', icon('next')), h('span', { class: 'meta' }, full ? `${full} of ${DL.skills.length} are full.` : 'Three correct tasks in a row fill the three squares.')),
      T.areas.map((a, i) => h('section', { id: 'area-' + (i + 1) }, h('h2', {}, a.name), W.skillList(W.skillsOf(a.lessons), levels))));
  };

  /* One answer field: a number, or a list of choices */
  const answerField = (f, i, oninput) => {
    const id = 'answer' + i, mark = h('span', { class: 'mark' });
    const input = f.options
      ? h('select', { id, onchange: oninput }, h('option', { value: '' }, 'Choose'), f.options.map((o, k) => h('option', { value: k }, o)))
      : h('input', { id, type: 'text', inputmode: 'text', autocomplete: 'off', spellcheck: 'false', oninput, 'aria-describedby': id + 'd' });
    const row = h('div', { class: 'answer' }, h('label', { for: id, html: f.t }), input, f.options ? null : h('span', { class: 'meta', id: id + 'd' }, f.d === 0 ? 'whole number' : f.d === 1 ? '1 decimal' : `${f.d} decimals`), mark);
    return { row, input, show: (right) => {
      row.classList.toggle('right', right === true); row.classList.toggle('wrong', right === false); row.classList.toggle('empty', right === null);
      mark.replaceChildren(...(right === true ? [icon('check'), 'Correct'] : right === false ? [icon('cross'), 'Not correct'] : right === null ? ['Write a number'] : []));
      if (right === null && f.options) mark.textContent = 'Choose one';
    }, solve: () => { mark.append(h('span', { class: 'sol', html: ` Solution: <b>${T.show(f)}</b>` })); } };
  };

  /* next = function that gives the skill of the following task */
  const taskArea = (first, next, ontask) => {
    const area = h('div', { class: 'trainer' });
    const load = (skill) => {
      const task = T.make(skill, newSeed()); let missed = false, over = false;
      const fields = task.ask.map((f, i) => answerField(f, i, () => fields[i].show(undefined)));
      const say = h('p', { class: 'result', role: 'status' }), squares = h('span', { class: 'level' }), after = h('div', { class: 'after', hidden: true });
      const level = () => squares.replaceChildren(W.squares(W.levels()[skill.id] || 0, T.FULL, `Level ${W.levels()[skill.id] || 0} of ${T.FULL}`));
      const finish = (text) => {
        over = true; say.textContent = text; checkBtn.remove(); openBtn.remove(); level(); after.hidden = false;
        fields.forEach((f) => { f.input.disabled = true; }); again.focus({ preventScroll: true });
      };
      const check = () => {
        const results = task.ask.map((f, i) => T.check(f, fields[i].input.value)); results.forEach((r, i) => fields[i].show(r));
        if (results.includes(null)) { say.textContent = 'Fill in every field first.'; fields[results.indexOf(null)].input.focus(); return; }
        const right = results.every(Boolean), old = W.levels()[skill.id] || 0;
        if (!missed) W.setLevel(skill.id, T.next(old, right));
        if (right) return finish(missed ? 'Correct now. Try new numbers to fill a square.' : old + 1 >= T.FULL ? 'Correct. All three squares are full.' : 'Correct. One more square is full.');
        missed = true; level(); say.textContent = 'Not yet. Look for the mistake and check again, or open the solution.'; fields[results.indexOf(false)].input.focus();
      };
      const solve = () => { fields.forEach((f) => f.solve()); finish('Read the steps, then try the same with new numbers.'); };
      const checkBtn = h('button', { type: 'submit', class: 'btn main' }, 'Check'), openBtn = button('Show the solution', solve);
      const again = button('New numbers', () => load(skill), 'main'), other = button('Another topic', () => load(next(skill)));
      after.append(h('h3', {}, 'Solution'), h('ol', { class: 'solution-steps' }, task.steps.map((t) => h('li', { html: t }))), skill.tip ? h('p', { class: 'tip' }, h('b', {}, 'Tip: '), h('span', { html: skill.tip })) : null, h('div', { class: 'steps' }, again, other));
      const l = W.lesson(skill.lesson);
      area.replaceChildren(h('header', { class: 'train-head' }, h('h1', {}, skill.name), h('p', { class: 'facts' }, squares, h('span', {}, `about ${skill.minutes} min`), h('a', { href: '#/l/' + l.id }, `Lecture ${l.id}: ${l.title}`))),
        h('div', { class: 'given' }, W.html(task.q)),
        h('form', { class: 'work', novalidate: true, onsubmit: (e) => { e.preventDefault(); if (!over) check(); } }, h('div', { class: 'answers' }, fields.map((f) => f.row)), say, h('div', { class: 'steps' }, checkBtn, openBtn)), after);
      level(); DL.renderMath(area); ontask(skill);
      if (area.isConnected) { scrollTo(0, 0); fields[0].input.focus({ preventScroll: true }); }
    };
    load(first);
    return area;
  };

  /* Mixed tasks: weak skills come more often than full ones */
  const pick = (old) => {
    const levels = W.levels(), p = W.progress(), known = DL.skills.filter((s) => p[s.lesson]?.done || levels[s.id]), pool = (known.length >= 5 ? known : DL.skills).filter((s) => s !== old);
    const weights = pool.map((s) => [6, 4, 2, 1][levels[s.id] || 0]); let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    return pool.find((_, i) => (r -= weights[i]) < 0) || pool[0];
  };
  DL.pages.task = (skill) => {
    const mixed = !skill, first = skill || pick(null);
    const next = (old) => { if (mixed) return pick(old); const list = W.skillsOf(T.areas[T.areaOf(old.lesson)].lessons); return list[(list.indexOf(old) + 1) % list.length]; };
    return h('div', { class: 'page' }, taskArea(first, next, (s) => { DL.pages.task.current = s; W.onchange(); }));
  };
})(globalThis.DL);
