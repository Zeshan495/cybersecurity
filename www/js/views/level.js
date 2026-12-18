import { store } from '../store.js';
import { getCurriculum, levelProgress, isLevelUnlocked, isLessonUnlocked, unlockRequirement, levelLessons } from '../data.js';
import { h, svgIcon, ring, emptyState } from '../ui.js';
import { levelIcon } from '../icons.js';

export default async function level({ params }) {
  const c = await getCurriculum();
  const L = c.levels.find(l => l.id === params[0]);
  if (!L) return { title: 'Not found', back: '#/home', node: emptyState('map', 'Level not found', 'This level does not exist.', h('a.btn.primary', { href: '#/home' }, 'Go home')) };
  const p = levelProgress(L);
  const open = isLevelUnlocked(L);
  const firstOpen = levelLessons(L).find(x => !store.isComplete(x.id) && isLessonUnlocked(x.id));

  const head = h('section.card.level-hero', { style: { '--c': L.color } },
    ring(p.pct, { size: 104, stroke: 9, sub: `${p.done}/${p.total}` }),
    h('div', { style: { flex: '1', minWidth: '0' } },
      h('div.eyebrow', { style: { color: L.color }, text: `Level ${L.index + 1}` }),
      h('h1', { text: L.title }),
      h('p', { text: L.description || '' }),
      open && firstOpen ? h('a.btn.primary', { href: `#/lesson/${encodeURIComponent(firstOpen.id)}`, style: { marginTop: '16px' } }, svgIcon('play'), p.done ? 'Continue' : 'Start level') : null,
      !open ? h('p.row', { style: { marginTop: '12px', color: 'var(--amber)' } }, svgIcon('lock'), h('span', { text: `Locked · ${unlockRequirement(L)} (or enable "Unlock all" in Settings)` })) : null));

  let num = 0;
  const modules = L.modules.map((m, mi) => {
    const list = h('ol.lesson-list');
    m.lessons.forEach(ls => {
      num++;
      const done = store.isComplete(ls.id);
      const unlocked = open && isLessonUnlocked(ls.id);
      const isNext = firstOpen && firstOpen.id === ls.id;
      const best = store.state.quizBest[ls.id];
      const state = h('span.li-state', done ? svgIcon('check') : unlocked ? String(num) : svgIcon('lock'));
      const inner = [state, h('span.li-title', { text: ls.title }), best ? h('span.li-score', { text: `${best.pct}%` }) : null, h('span.li-meta', { text: `${ls.minutes || 5}m` })];
      const li = h('li.lesson-item' + (done ? '.done' : '') + (isNext ? '.next' : '') + (!unlocked ? '.locked' : ''));
      li.appendChild(unlocked
        ? h('a', { href: `#/lesson/${encodeURIComponent(ls.id)}`, 'aria-label': `${ls.title}${done ? ', completed' : ''}` }, inner)
        : h('div.locked-row', { 'aria-label': `${ls.title}, locked`, role: 'listitem' }, inner));
      list.appendChild(li);
    });
    return h('section.card.module', { style: { '--c': L.color } },
      h('div.module-head', h('span.mnum', { text: String(mi + 1).padStart(2, '0') }), h('div', h('h3', { text: m.title }), m.summary ? h('p', { text: m.summary }) : null)),
      list);
  });

  return { title: L.title, back: '#/home', node: h('div', head, h('div.stagger', modules)) };
}
