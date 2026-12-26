/* Search over the whole site. No page access, so it can be tested in Node. */
(function (DL) {
  const S = DL.search = {};
  S.slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&nbsp;': ' ' };
  S.plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, (e) => ENTITIES[e] || ' ').replace(/\s+/g, ' ').trim();
  /* Text for the eye: formulas inside a title are left as readable words */
  const title = (html) => S.plain(html).replace(/\$([^$]*)\$/g, (_, t) => t.replace(/\\[a-z]+|[{}^_\\]/gi, ' ').replace(/\s+/g, ' ').trim());

  /* The id of a section, made from its heading. The lesson page and the search use the same one. */
  S.headId = (html) => 's-' + S.slug(html.replace(/<[^>]+>/g, '').replace(/&\w+;/g, ' '));

  let index = null;
  S.index = () => (index ??= [
    ...DL.lessons.map((l) => ({ kind: 'Lecture', href: '#/l/' + l.id, name: l.title, more: `${l.id}. ${l.what}` })),
    ...DL.skills.map((s) => ({ kind: 'Calculate', href: '#/train/' + s.id, name: s.name, more: `Lecture ${s.lesson}` })),
    ...DL.lessons.flatMap((l) => [...l.body.matchAll(/<h2>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2>|$)/g)].flatMap(([, head, text]) => {
      const name = title(head), href = `#/l/${l.id}/${S.headId(head)}`;
      return [{ kind: 'Section', href, name, more: l.title }, ...[...text.matchAll(/<h3>([\s\S]*?)<\/h3>/g)].map((m) => ({ kind: 'Section', href, name: title(m[1]), more: `${l.title}: ${name}` }))];
    })),
    ...DL.words.map(([name, meaning]) => ({ kind: 'Word', href: '#/words/' + S.slug(name), name, more: title(meaning) })),
    ...DL.formulas.flatMap((g) => g.items.map(([name, , plain]) => ({ kind: 'Formula', href: '#/formulas/' + g.id, name, more: plain }))),
    ...DL.exams.flatMap((x) => x.tasks.map((t, i) => ({ kind: 'Mock exam', href: `#/exam/${x.id}/q${i + 1}`, name: t.title, more: `Exam ${x.id}, question ${i + 1}` }))),
  ].map((e) => ({ ...e, low: e.name.toLowerCase(), all: `${e.name} ${e.more}`.toLowerCase() })));

  /* Every word of the question must be found. A hit in the name counts more than a hit in the text. */
  S.find = (question, limit = 12) => {
    const words = question.toLowerCase().trim().split(/\s+/).filter(Boolean), whole = words.join(' ');
    if (!words.length) return [];
    return S.index().filter((e) => words.every((w) => e.all.includes(w)))
      .map((e) => ({ e, rank: e.low === whole ? 0 : e.low.startsWith(whole) ? 1 : new RegExp('(^|[^a-z0-9])' + whole.replace(/[^a-z0-9 ]/g, '\\$&')).test(e.low) ? 2 : words.every((w) => e.low.includes(w)) ? 3 : 4 }))
      .sort((a, b) => a.rank - b.rank).slice(0, limit).map((x) => x.e);
  };
})(globalThis.DL);
