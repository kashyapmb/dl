/* The search window: Ctrl + K or "/" opens it, arrow keys and Enter choose */
(function (DL) {
  const { h, icon } = DL.ui, S = DL.search, START = [['#/train', 'Calculate with new numbers'], ['#/cards', 'Cards'], ['#/exam', 'Mock exams'], ['#/formulas', 'Formulas'], ['#/words', 'Word list']];
  let hits = [], at = 0;
  const list = h('ul', { id: 'hits', role: 'listbox', 'aria-label': 'Results' }), note = h('p', { class: 'meta', role: 'status' });
  const input = h('input', { type: 'search', id: 'search-text', autocomplete: 'off', spellcheck: 'false', placeholder: 'Topic, word or formula', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'hits', 'aria-label': 'Search the whole site', oninput: () => find() });
  const box = h('dialog', { class: 'search', 'aria-label': 'Search' }, h('div', { class: 'search-in' }, h('div', { class: 'search-top' }, icon('search'), input, h('button', { type: 'button', class: 'btn icon-btn', 'aria-label': 'Close', onclick: () => box.close() }, icon('cross'))), list, note));
  const mark = () => [...list.children].forEach((li, i) => { li.setAttribute('aria-selected', String(i === at)); if (i === at) { input.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } });
  const go = (href) => { box.close(); if (location.hash === href) dispatchEvent(new Event('hashchange')); else location.hash = href; };
  const find = () => {
    const q = input.value.trim(); at = 0;
    hits = q ? S.find(q) : START.map(([href, name]) => ({ kind: 'Page', href, name, more: '' }));
    list.replaceChildren(...hits.map((x, i) => h('li', { id: 'hit' + i, role: 'option', onclick: () => go(x.href), onmousemove: () => { if (at !== i) { at = i; mark(); } } }, h('span', { class: 'kind' }, x.kind), h('span', { class: 'hit' }, h('b', {}, x.name), x.more ? h('small', {}, x.more) : null))));
    note.textContent = hits.length ? '' : 'Nothing found. Try one shorter word.'; mark();
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { at = (at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; mark(); } }
    if (e.key === 'Escape') { e.preventDefault(); box.close(); }
    if (e.key === 'Enter' && hits[at]) { e.preventDefault(); go(hits[at].href); }
  });
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  document.body.append(box);
  S.open = () => { if (box.open) return; input.value = ''; find(); box.showModal(); input.focus(); };
  addEventListener('keydown', (e) => {
    const typing = /INPUT|SELECT|TEXTAREA/.test(e.target.tagName);
    if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); S.open(); }
  });
})(globalThis.DL);
