/* Shared registry. Content and widget files add themselves here. */
(function (root) {
  const DL = root.DL = { lessons: [], widgets: {}, exam: null, formulas: [] };
  DL.lesson = (lesson) => DL.lessons.push(lesson);
  DL.widget = (name, build) => { DL.widgets[name] = build; };
})(globalThis);
