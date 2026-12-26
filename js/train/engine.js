/* The calculation trainer without any page access, so it can be tested in Node.
   A skill makes a new task with random numbers: { q, ask: [field], steps: [html], d: raw numbers for the tests }.
   A field is a number { t, v, d } (d = decimals, 0 = whole number) or a choice { t, options, v: index of the right one }. */
(function (DL) {
  const M = DL.math, T = DL.train = {};
  DL.skills = [];
  DL.skill = (skill) => DL.skills.push(skill);

  /* Six areas with 15 points each, like the six questions of the exam */
  T.areas = [
    { name: 'Neurons and data', lessons: ['01', '02'] },
    { name: 'Maths', lessons: ['03'] },
    { name: 'Linear, logistic, softmax', lessons: ['04-1', '04-2'] },
    { name: 'Backpropagation, optimisation', lessons: ['05', '06'] },
    { name: 'Initialisation, regularisation', lessons: ['07-1', '07-2'] },
    { name: 'Architectures', lessons: ['08-1', '08-2', '08-3'] },
  ];
  T.areaOf = (lesson) => T.areas.findIndex((a) => a.lessons.includes(lesson));

  /* Random numbers that are pleasant to calculate with */
  T.dice = (rand) => {
    const r = {
      int: (a, b) => a + Math.floor(rand() * (b - a + 1)),
      step: (a, b, s) => +(a + s * r.int(0, Math.round((b - a) / s))).toFixed(6),
      pick: (list) => list[r.int(0, list.length - 1)],
      not0: (a, b, s = 1) => { let v = 0; while (v === 0) v = r.step(a, b, s); return v; },
      shuffle: (list) => list.map((v) => [rand(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]),
      /* Repeat until the numbers fit */
      until: (make, ok) => { for (let i = 0; i < 5000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('no suitable numbers found'); },
    };
    return r;
  };

  /* Numbers inside formulas */
  const clean = (t) => (Number(t) === 0 ? t.replace('-', '') : t);
  T.f = (x, d = 3) => clean(Number(x).toFixed(d));
  T.n = (x) => clean(String(+Number(x).toFixed(4)));
  T.p = (x) => (T.n(x)[0] === '-' ? `(${T.n(x)})` : T.n(x));
  T.fp = (x, d) => (T.f(x, d)[0] === '-' ? `(${T.f(x, d)})` : T.f(x, d));
  T.pm = (x) => (T.n(x)[0] === '-' ? `- ${T.n(x).slice(1)}` : `+ ${T.n(x)}`);
  T.big = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
  T.mat = (rows) => `\\begin{pmatrix}${rows.map((r) => r.map((v) => (typeof v === 'number' ? T.n(v) : v)).join('&')).join('\\\\')}\\end{pmatrix}`;
  T.col = (v) => T.mat(v.map((x) => [x]));
  T.vec = (v) => `(${v.map((x) => (typeof x === 'number' ? T.n(x) : x)).join(',\\; ')})`;

  T.num = (t, v, d = 2) => ({ t, v, d });
  T.whole = (t, v) => ({ t, v, d: 0 });
  T.choice = (t, options, v) => ({ t, options, v });

  /* "0,5", "−2", "1/3" and "1 200" are all fine. Returns null if it is not a number. */
  T.parse = (text) => {
    const t = String(text).trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(',', '.'), part = t.split('/');
    const num = (x) => (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(x) ? Number(x) : NaN);
    const v = part.length === 1 ? num(t) : part.length === 2 && num(part[1]) !== 0 ? num(part[0]) / num(part[1]) : NaN;
    return Number.isFinite(v) ? v : null;
  };
  /* Rounded steps in between change the last digit a little, so that is allowed */
  T.tolerance = (field) => (field.d ? Math.max(1.6 * 10 ** -field.d, 0.012 * Math.abs(field.v)) : 1e-6);
  T.check = (field, given) => {
    if (field.options) return given === null || given === '' ? null : Number(given) === field.v;
    const v = T.parse(given);
    return v === null ? null : Math.abs(v - field.v) <= T.tolerance(field);
  };
  T.show = (field) => (field.options ? field.options[field.v] : T.f(field.v, field.d));

  T.make = (skill, seed) => skill.make(T.dice(M.rng(seed)));

  /* Three correct tasks in a row, without the solution, fill the three squares of a skill. A mistake takes one away. */
  T.FULL = 3;
  T.next = (level = 0, right) => (right ? Math.min(T.FULL, level + 1) : Math.max(0, level - 1));

  /* Points of one area: 3 for the lectures, 4 for the quizzes, 8 for the calculations. 15 like one exam question. */
  T.points = (area, { progress, levels }) => {
    const ls = area.lessons.map((id) => progress[id] || {}), skills = DL.skills.filter((s) => area.lessons.includes(s.lesson));
    const quiz = ls.map(({ quiz: q }) => { const [a, b] = (q || '0/1').split('/').map(Number); return b ? a / b : 0; });
    const level = skills.map((s) => Math.min(T.FULL, levels[s.id] || 0) / T.FULL);
    return Math.round((3 * M.mean(ls.map((l) => (l.done ? 1 : 0))) + 4 * M.mean(quiz) + (skills.length ? 8 * M.mean(level) : 0)) * 2) / 2;
  };

  /* Points of 90 for each grade: a rough estimate based on an earlier exam, no number is exact. The next exam may use another scale, so SAFE is the goal: a 1.0 with some points to spare. */
  T.SCALE = [[67, '1.0'], [64, '1.3'], [61, '1.7'], [58, '2.0'], [55, '2.3'], [52, '2.7'], [49, '3.0'], [46, '3.3'], [43, '3.7'], [40, '4.0']];
  T.SAFE = 75;
  T.grade = (points, total) => (T.SCALE.find(([p]) => points * 90 >= p * total) || [0, '5.0'])[1];
})(globalThis.DL);
