/* Shared registry. Content and widget files add themselves here. */
(function (root) {
  const DL = root.DL = { lessons: [], widgets: {}, exams: [], formulas: [] };
  DL.lesson = (lesson) => DL.lessons.push(lesson);
  /* A mock exam: questions with parts [question, points, solution]. [[1&2\\3&4]] becomes a matrix. */
  const matrix = (text) => text.replace(/\[\[([\s\S]*?)\]\]/g, (_, cells) => `\\begin{pmatrix}${cells}\\end{pmatrix}`);
  DL.mock = (tasks) => DL.exams.push({ id: String(DL.exams.length + 1), minutes: 90, tasks: tasks.map((t) => ({
    title: t.title, lesson: t.lesson, intro: matrix(t.intro || ''), parts: t.parts.map(([q, points, a]) => ({ q: matrix(q), points, a: matrix(a) })), points: t.parts.reduce((sum, part) => sum + part[1], 0),
  })) });
  DL.widget = (name, build) => { DL.widgets[name] = build; };
})(globalThis);
