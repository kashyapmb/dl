/* Spaced repetition: a card that you know comes back after a longer and longer break.
   Saved as { key: [box, due day] }. No page access, so it can be tested in Node. */
(function (DL) {
  const C = DL.cards = {};
  /* Days until the next repetition for box 0, 1, 2, ... */
  C.DAYS = [0, 1, 3, 7, 16, 35];
  C.TYPES = { q: 'Exam questions', f: 'Formulas', w: 'Words' };

  const hash = (text) => { let n = 5381; for (const c of text) n = (n * 33 + c.codePointAt(0)) % 4294967296; return n.toString(36); };
  let all = null;
  C.all = () => (all ??= [
    ...DL.lessons.flatMap((l) => l.ask.map(([q, a]) => ({ key: `q:${l.id}:${hash(q)}`, type: 'q', lesson: l.id, front: q, back: a }))),
    ...DL.formulas.flatMap((g) => g.items.map(([name, tex, plain]) => ({ key: `f:${g.id}:${name}`, type: 'f', lesson: g.id, front: `Write down the formula: <b>${name}</b>`, back: `$$${tex}$$<p>${plain}</p>` }))),
    ...DL.words.map(([name, meaning, lesson]) => ({ key: `w:${name}`, type: 'w', lesson, front: `What does this mean: <b>${name}</b>?`, back: `<p>${meaning}</p>` })),
  ]);

  /* New box and new day after an answer. The card always comes back before the exam. */
  C.answer = (old, knew, today, examDay = null) => {
    const box = knew ? Math.min(C.DAYS.length - 1, (old ? old[0] : 0) + 1) : 0;
    const due = today + C.DAYS[box];
    return [box, examDay !== null && examDay > today + 1 ? Math.min(due, examDay - 1) : due];
  };

  C.count = (cards, saved, today) => ({
    due: cards.filter((c) => saved[c.key] && saved[c.key][1] <= today).length,
    fresh: cards.filter((c) => !saved[c.key]).length,
    boxes: C.DAYS.map((_, box) => cards.filter((c) => saved[c.key] && saved[c.key][0] === box).length),
  });
  /* Cards for one round: the longest overdue first, then a few new ones */
  C.round = (cards, saved, today, { size = 20, fresh = 10 } = {}) => {
    const due = cards.filter((c) => saved[c.key] && saved[c.key][1] <= today).sort((a, b) => saved[a.key][1] - saved[b.key][1]).slice(0, size);
    return [...due, ...cards.filter((c) => !saved[c.key]).slice(0, Math.min(fresh, size - due.length))];
  };
})(globalThis.DL);
