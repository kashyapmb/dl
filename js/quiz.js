/* Multiple-choice questions, the mixed review and the timed mock exam */
(function (DL) {
  const { h, store, button, icon } = DL.ui, Q = DL.quiz = {};
  const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const keyOf = (id, i) => `${id}:${i}`;

  Q.mistakes = () => store.get('mistakes', []);
  const remember = (key, right) => {
    const rest = Q.mistakes().filter((k) => k !== key);
    store.set('mistakes', right ? rest : [...rest, key]);
  };
  const find = (key) => { const [id, i] = key.split(':'), lesson = DL.lessons.find((l) => l.id === id), item = lesson && lesson.quiz[+i]; return item ? { key, item, lesson } : null; };

  const question = ({ key, item, lesson }, n, onanswer, showSource) => {
    const why = h('p', { class: 'why', 'aria-live': 'polite' });
    const choices = shuffle(item.o.map((text, i) => ({ text, right: i === 0 })));
    const buttons = choices.map((c, place) => h('button', { type: 'button', class: 'opt', onclick: () => {
      buttons.forEach((b, i) => { b.disabled = true; if (choices[i].right) { b.classList.add('right'); b.append(h('span', { class: 'mark' }, icon('check'), 'Correct')); } else if (choices[i] === c) { b.classList.add('wrong'); b.append(h('span', { class: 'mark' }, icon('cross'), 'Your answer')); } });
      why.innerHTML = `<b>${c.right ? 'Right.' : 'Not quite.'}</b> ${item.why}`;
      if (showSource) why.append(' ', h('a', { href: '#/l/' + lesson.id }, `Read lecture ${lesson.id}`));
      DL.renderMath(why); remember(key, c.right); onanswer(c.right);
    } }, h('span', { class: 'letter', 'aria-hidden': 'true' }, 'ABCD'[place]), h('span', { html: c.text })));
    return h('fieldset', { class: 'q' }, h('legend', { html: `${n}. ${item.q}` }), buttons, why);
  };

  Q.build = (items, onfinish, showSource = false) => {
    let done = 0, right = 0;
    const result = h('p', { class: 'lead', role: 'status' });
    const root = h('div', {}, items.map((it, n) => question(it, n + 1, (ok) => {
      done++; right += ok ? 1 : 0;
      if (done < items.length) return;
      result.textContent = `${right} of ${items.length} correct. ` + (right === items.length ? 'Excellent!' : 'Your mistakes are saved in "Quiz mix", so you can repeat them.');
      onfinish(right, items.length);
    }, showSource)), result);
    return root;
  };
  Q.lesson = (lesson, onfinish) => Q.build(lesson.quiz.map((item, i) => ({ key: keyOf(lesson.id, i), item, lesson })), onfinish);

  Q.review = () => {
    const area = h('div'), all = DL.lessons.flatMap((l) => l.quiz.map((_, i) => keyOf(l.id, i)));
    const start = (keys) => { area.replaceChildren(Q.build(shuffle(keys).slice(0, 15).map(find).filter(Boolean), refresh, true)); DL.renderMath(area); area.scrollIntoView(); };
    const again = button('No saved mistakes', () => start(Q.mistakes().filter(find))), info = h('p', { class: 'meta' });
    const refresh = () => {
      const n = Q.mistakes().filter(find).length;
      again.disabled = !n; again.textContent = n ? `Repeat my mistakes (${n})` : 'No saved mistakes';
      info.textContent = n ? 'A mistake leaves the list when you answer the question correctly.' : 'Questions you get wrong will be collected here.';
    };
    refresh();
    return h('div', { class: 'page' }, h('h1', {}, 'Quiz mix'), h('p', { class: 'lead' }, 'Questions from all lectures in random order. Mixing topics is harder than one topic at a time, and it helps you remember more.'),
      h('div', { class: 'steps' }, button('15 random questions', () => start(all), 'main'), again), info, area);
  };

  const clockText = (sec) => `${sec < 0 ? '−' : ''}${Math.floor(Math.abs(sec) / 60)}:${String(Math.abs(sec) % 60).padStart(2, '0')}`;
  Q.exam = () => {
    const { tasks, minutes } = DL.exam, total = tasks.reduce((s, t) => s + t.points, 0), given = tasks.map(() => null);
    let end = null;
    const time = h('strong', {}, clockText(minutes * 60)), sum = h('span', {}, `Points: 0 of ${total}`), note = h('span', { role: 'status' });
    const start = button('Start the clock', () => {
      start.disabled = true; end = Date.now() + minutes * 60000;
      const tick = () => { if (!time.isConnected) return; const left = Math.round((end - Date.now()) / 1000); time.textContent = clockText(left); if (left <= 0 && !note.textContent) note.textContent = 'Time is up. Put your pen down and check your answers.'; setTimeout(tick, 1000); };
      tick();
    }, 'main');
    const score = () => { sum.textContent = `Points: ${given.reduce((s, p) => s + (p || 0), 0)} of ${total}`; };
    return h('div', { class: 'page' }, h('h1', {}, 'Mock exam'), h('p', { class: 'lead' }, `${total} points in ${minutes} minutes: about one minute for each point.`),
      h('p', {}, 'Write your answers on paper, as in the real exam. Prepare your own three pages of notes and use only those. Open a solution when you have finished, then give yourself points honestly.'),
      h('p', { class: 'meta' }, 'These are practice questions written for this site. They are not from a real exam, and the real exam can look different.'),
      h('div', { class: 'clock' }, time, start, sum, note),
      tasks.map((t, i) => h('section', { class: 'task' }, h('h2', {}, `${i + 1}. ${t.title} (${t.points} points)`), h('div', { html: t.q }), h('details', {}, h('summary', {}, 'Show solution'), h('div', { html: t.a }),
        h('div', { class: 'points' }, h('label', { for: 'pt' + i }, 'My points'), h('input', { id: 'pt' + i, type: 'number', min: 0, max: t.points, step: 0.5, oninput: (e) => { given[i] = Math.max(0, Math.min(t.points, +e.target.value || 0)); score(); } }), `of ${t.points}`)))));
  };
})(globalThis.DL);
