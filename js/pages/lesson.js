/* One lecture: explanation, practice, exam questions, quiz */
(function (DL) {
  const { h, icon, button } = DL.ui, W = DL.site;

  const taskCard = (t, n) => h('section', { class: 'task' }, h('h3', {}, `Task ${n + 1}`), W.html(t.q),
    t.hints.map((x, k) => h('details', {}, h('summary', {}, t.hints.length > 1 ? `Hint ${k + 1}` : 'Hint'), W.html(x))),
    h('details', { class: 'solution' }, h('summary', {}, 'Solution'), W.html(t.a)));
  /* Theory question with a short model answer */
  const askCard = ([q, a]) => h('details', { class: 'ask' }, h('summary', { html: q }), W.html(a));

  const pager = (prev, next) => h('nav', { class: 'pager', 'aria-label': 'Previous and next lecture' },
    prev ? h('a', { href: '#/l/' + prev.id }, icon('prev'), h('span', {}, h('small', {}, `Lecture ${prev.id}`), prev.title)) : null,
    h('a', { class: 'to-next', href: next ? '#/l/' + next.id : '#/exam' }, h('span', {}, h('small', {}, next ? `Lecture ${next.id}` : 'After the last lecture'), next ? next.title : 'Mock exams'), icon('next')));

  DL.pages.lesson = (l) => {
    const i = DL.lessons.indexOf(l), body = W.html(l.body), scoreText = h('p', { class: 'meta' }), skills = W.skillsOf([l.id]);
    W.addBoxIcons(body);
    const showScore = () => { const q = W.progress()[l.id]?.quiz; scoreText.textContent = q ? `Your last result: ${q}` : ''; };
    const done = button('', () => { W.update(l.id, { done: !W.progress()[l.id]?.done }); label(); });
    const label = () => { const is = !!W.progress()[l.id]?.done; done.className = 'btn ' + (is ? 'is-done' : 'main'); done.replaceChildren(icon('check'), is ? 'Done (click to undo)' : 'Mark lecture as done'); };
    const quizArea = h('div'), newQuiz = () => { quizArea.replaceChildren(DL.quiz.lesson(l, (r, n) => { W.update(l.id, { quiz: `${r}/${n}` }); showScore(); quizArea.append(button('Try the quiz again', () => { newQuiz(); DL.renderMath(quizArea); quizArea.scrollIntoView(); })); })); };
    newQuiz(); label(); showScore();
    const part = (id, text) => h('h2', { id }, text), practice = part('practice', 'Practice'), calc = part('calculate', 'Calculate with new numbers'), ask = part('ask', 'Exam questions'), quiz = part('quiz', 'Quiz');
    const sections = [...body.querySelectorAll('h2')].map((x) => { x.id = DL.search.headId(x.innerHTML); return [x, x.textContent]; });
    return W.withToc('lesson', '#/l/' + l.id,
      h('header', { class: 'head' }, h('h1', {}, l.title), h('p', { class: 'lead' }, l.what),
        h('p', { class: 'facts' }, h('span', {}, icon('clock'), `Lecture ${l.id}, about ${l.mins} minutes`), h('span', {}, icon('slides'), `In your course slides: ${l.slides}`))),
      h('div', { class: 'content' }, body,
        practice, h('p', {}, 'Take a pen and paper. Try first, then open the hint, and only then the solution.'), l.practice.map(taskCard),
        calc, h('p', {}, 'Each of these gives you a new task every time. Three correct tasks in a row fill the three squares.'), W.skillList(skills),
        ask, h('p', {}, 'Theory questions that could come in the exam. Answer out loud or on paper first. Then open the short model answer and compare.'), l.ask.map(askCard),
        quiz, scoreText, quizArea,
        h('div', { class: 'finish' }, h('p', {}, 'Finished with this lecture?'), done),
        pager(DL.lessons[i - 1], DL.lessons[i + 1]), h('p', { class: 'foot' }, W.NOTE)),
      [...sections, [practice, 'Practice'], [calc, 'Calculate with new numbers'], [ask, 'Exam questions'], [quiz, 'Quiz']]);
  };
})(globalThis.DL);
