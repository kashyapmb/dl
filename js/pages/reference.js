/* Formula page and word list */
(function (DL) {
  const { h } = DL.ui, W = DL.site;

  DL.pages.formulas = () => {
    const groups = DL.formulas.map((g) => { const l = W.lesson(g.id); return { g, l, title: h('h2', { id: l.id }, h('a', { href: '#/l/' + l.id }, l.title)) }; });
    return W.withToc('formulas', '#/formulas',
      h('header', { class: 'head' }, h('h1', {}, 'Formulas'), h('p', { class: 'lead' }, 'All important formulas with one plain sentence each.')),
      h('div', { class: 'content' }, h('p', {}, 'In the exam you may bring up to three pages of notes. Do not just print this list. Choose what you need and write it yourself: writing is part of learning.'),
        groups.map(({ g, title }) => h('section', {}, title, h('div', { class: 'table' }, h('table', {}, g.items.map(([name, tex, plain]) => h('tr', {}, h('th', { scope: 'row' }, name), h('td', {}, '$\\displaystyle ' + tex + '$'), h('td', {}, plain)))))))),
      groups.map(({ l, title }) => [title, l.title]));
  };

  DL.pages.words = (start) => {
    const rows = [...DL.words].sort((a, b) => a[0].localeCompare(b[0], 'en')).map(([name, meaning, id]) => ({ text: `${name} ${meaning}`.toLowerCase(), name: name.toLowerCase(), slug: DL.search.slug(name), full: name, node: h('tr', {}, h('th', { scope: 'row' }, name), h('td', {}, h('span', { html: meaning }), ' ', h('a', { href: '#/l/' + id }, `Lecture ${id}`))) }));
    const count = h('p', { class: 'meta', role: 'status' }), table = h('table', {}, rows.map((r) => r.node));
    const find = () => {
      const q = input.value.trim().toLowerCase(), hits = rows.filter((r) => r.text.includes(q)), first = hits.filter((r) => r.name.includes(q));
      table.replaceChildren(...[...first, ...hits.filter((r) => !first.includes(r))].map((r) => r.node));
      table.parentNode.hidden = !hits.length;
      count.textContent = !q ? `${rows.length} words` : hits.length ? `${hits.length} of ${rows.length} words` : 'No word found. Try a shorter part of the word.';
    };
    const input = h('input', { type: 'search', id: 'find', autocomplete: 'off', placeholder: 'for example: gradient', value: rows.find((r) => r.slug === start)?.full || '', oninput: find });
    const page = h('div', { class: 'page word-list' }, h('h1', {}, 'Word list'), h('p', { class: 'lead' }, 'All important technical words in one or two simple sentences.'),
      h('label', { for: 'find' }, 'Find a word'), input, count, h('div', { class: 'table' }, table));
    find();
    return page;
  };
})(globalThis.DL);
