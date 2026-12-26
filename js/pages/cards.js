/* Cards: short questions that come back after a growing break */
(function (DL) {
  const { h, store, button, select, icon } = DL.ui, W = DL.site, C = DL.cards;
  const saved = () => store.get('cards', {}), today = () => DL.plan.day();
  const NEXT = (days) => (days === 0 ? 'again in this round' : days === 1 ? 'again tomorrow' : `again in ${days} days`);

  DL.pages.cards = () => {
    let choice = { type: 'all', area: 'all', ...store.get('cardChoice', {}) }, queue = [], done = 0, shown = false;
    const deck = () => C.all().filter((c) => (choice.type === 'all' || c.type === choice.type) && (choice.area === 'all' || DL.train.areas[+choice.area].lessons.includes(c.lesson)));
    const stats = h('section', { class: 'sheet boxes', 'aria-label': 'Boxes' }), area = h('div', { class: 'card-area' });
    const showStats = () => {
      const n = C.count(deck(), saved(), today()), names = ['Learning', ...C.DAYS.slice(1).map((d) => (d === 1 ? '1 day' : `${d} days`))];
      stats.replaceChildren(h('ol', { class: 'sheet-cols' }, [['New', n.fresh], ...names.map((name, i) => [name, n.boxes[i]])].map(([name, v]) => h('li', { class: v ? 'some' : null }, h('span', {}, name), h('strong', {}, String(v))))),
        h('div', { class: 'sheet-sum' }, h('div', {}, h('span', {}, 'Due today'), h('strong', {}, String(n.due)))));
      return n;
    };
    const start = () => { queue = C.round(deck(), saved(), today()); done = 0; draw(); area.scrollIntoView({ block: 'nearest' }); };
    const answer = (knew) => {
      const [card, ...rest] = queue, all = saved();
      store.set('cards', { ...all, [card.key]: C.answer(all[card.key], knew, today(), W.examDay()) });
      queue = knew ? rest : [...rest, card]; if (knew) done++;
      showStats(); draw(true);
    };
    const idle = () => {
      const n = showStats(), some = n.due + n.fresh > 0;
      const text = done ? `Round finished. You know ${done} ${done === 1 ? 'card' : 'cards'}.` : n.due ? `${n.due} ${n.due === 1 ? 'card is' : 'cards are'} waiting for you.` : some ? 'Nothing is due. You can learn new cards.' : 'Nothing to do in this deck. Come back tomorrow.';
      area.replaceChildren(h('p', { class: 'lead', role: 'status' }, text), some ? button(done ? 'Next round' : 'Start', start, 'main') : '');
    };
    const draw = (focus) => {
      if (!queue.length) { idle(); if (focus) area.querySelector('.btn')?.focus(); return; }
      const card = queue[0], old = saved()[card.key], l = W.lesson(card.lesson), box = old ? old[0] : 0; shown = false;
      const back = h('div', { class: 'back-side', hidden: true }, W.html(card.back));
      const yes = button('I knew it', () => answer(true), 'main'), no = button('Not yet', () => answer(false)), open = button('Show the answer', () => show(), 'main');
      const hint = h('p', { class: 'meta' }, 'Say your answer out loud first. Keys: Space shows the answer, 1 = not yet, 2 = I knew it.'), buttons = h('div', { class: 'steps' }, open);
      const show = () => {
        shown = true; back.hidden = false; buttons.replaceChildren(no, yes); yes.focus({ preventScroll: true });
        const day = C.answer(old, true, today(), W.examDay())[1] - today(); hint.textContent = `If you knew it: ${NEXT(day)}.`;
      };
      area.replaceChildren(h('article', { class: 'flash' }, h('p', { class: 'facts' }, h('span', {}, C.TYPES[card.type]), h('a', { href: '#/l/' + l.id }, `Lecture ${l.id}`), h('span', {}, `${queue.length} left in this round`), W.squares(Math.min(box, 5), 5, `Box ${box} of 5`)),
        h('div', { class: 'front', html: card.front }), back, buttons), hint);
      area.keys = { show, yes: () => answer(true), no: () => answer(false) };
      DL.renderMath(area); if (focus) open.focus({ preventScroll: true });
    };
    const set = (change) => { choice = { ...choice, ...change }; store.set('cardChoice', choice); queue = []; done = 0; idle(); };
    const root = h('div', { class: 'page cards' }, h('h1', {}, 'Cards'),
      h('p', { class: 'lead' }, 'Exam questions, formulas and words. A card that you know comes back after 1, 3, 7, 16 and 35 days. A card that you do not know comes back at once.'),
      stats, h('div', { class: 'choose' }, select('Cards', [['all', 'All cards'], ...Object.entries(C.TYPES)], choice.type, (type) => set({ type })),
        select('Topic', [['all', 'All topics'], ...DL.train.areas.map((a, i) => [String(i), a.name])], choice.area, (a) => set({ area: a }))), area);
    const onkey = (e) => {
      if (!root.isConnected) return removeEventListener('keydown', onkey);
      if (!queue.length || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.querySelector('dialog[open]')) return undefined;
      if (e.key === ' ' && !shown) { e.preventDefault(); area.keys.show(); }
      if (shown && e.key === '1') area.keys.no(); else if (shown && e.key === '2') area.keys.yes();
      return undefined;
    };
    addEventListener('keydown', onkey);
    idle();
    return root;
  };
})(globalThis.DL);
