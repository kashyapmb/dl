/* What to do next, and how much time that needs. No page access, so it can be tested in Node. */
(function (DL) {
  const T = DL.train, P = DL.plan = {};
  const DAY = 86400000;
  /* Days since 1970 in local time. Cards and the exam date use the same counting. */
  P.day = (date = new Date()) => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY);
  /* "2027-02-11" to a day number, or null */
  P.parseDay = (text) => {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(text || ''); if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCMonth() === +m[2] - 1 ? Math.round(d / DAY) : null;
  };

  const EXAM_MINUTES = 120; /* 90 minutes for writing, 30 for checking */
  const missing = (levels, skill) => T.FULL - Math.min(T.FULL, levels[skill.id] || 0);
  /* Minutes for everything that is still open: lectures, calculations, mock exams */
  P.minutesLeft = ({ progress, levels, exams }) =>
    DL.lessons.reduce((sum, l) => sum + (progress[l.id]?.done ? 0 : l.mins), 0)
    + DL.skills.reduce((sum, s) => sum + missing(levels, s) * s.minutes, 0)
    + DL.exams.reduce((sum, x) => sum + ((exams[x.id] || []).some(Number.isFinite) ? 0 : EXAM_MINUTES), 0);

  /* The calculation to do next: first the lectures that are finished, then the lowest level */
  P.weakest = ({ progress, levels }) => {
    const open = DL.skills.filter((s) => missing(levels, s) > 0), read = open.filter((s) => progress[s.lesson]?.done || levels[s.id]);
    return [...(read.length ? read : open)].sort((a, b) => (levels[a.id] || 0) - (levels[b.id] || 0))[0] || null;
  };

  /* At most four things for today: { kind, href, title, minutes } */
  P.today = (state) => {
    const { progress, exams, due } = state, list = [];
    const lesson = DL.lessons.find((l) => !progress[l.id]?.done), begun = DL.lessons.some((l) => progress[l.id]?.done) || Object.keys(state.levels).length > 0;
    if (lesson) list.push({ kind: 'Read', href: '#/l/' + lesson.id, title: `Lecture ${lesson.id}: ${lesson.title}`, minutes: lesson.mins });
    const skill = begun ? P.weakest(state) : null;
    if (skill) list.push({ kind: 'Calculate', href: '#/train/' + skill.id, title: skill.name, minutes: skill.minutes });
    if (due) list.push({ kind: 'Repeat', href: '#/cards', title: `${due} ${due === 1 ? 'card is' : 'cards are'} due`, minutes: Math.ceil(due / 3) });
    const read = DL.lessons.filter((l) => progress[l.id]?.done).length, exam = DL.exams.find((x) => !(exams[x.id] || []).some(Number.isFinite));
    if (exam && read >= DL.lessons.length - 3) list.push({ kind: 'Test yourself', href: '#/exam/' + exam.id, title: `Mock exam ${exam.id}`, minutes: EXAM_MINUTES });
    return list;
  };
})(globalThis.DL);
