import { store, rankFor } from '../store.js';
import { getCurriculum, levelProgress, overallProgress, isLevelUnlocked, unlockRequirement, nextUp, lessonContext } from '../data.js';
import { h, svgIcon, ring, bar } from '../ui.js';
import { levelIcon } from '../icons.js';

function greeting() {
  const hr = new Date().getHours();
  return hr < 5 ? 'Burning the midnight oil' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
}

export default async function home() {
  const c = await getCurriculum();
  const st = store.state;
  const ov = overallProgress(c);
  const rank = rankFor(st.xp);
  const streak = store.streak();

  const hero = h('section.card.hero',
    h('div.greet',
      h('div.eyebrow', { text: `${greeting()} · ${rank.name}` }),
      h('h1', { text: ov.done ? 'Keep defending.' : 'Start your security journey.' }),
      h('p', { text: ov.done ? `${ov.done} of ${ov.total} lessons complete. Every lesson makes you harder to hack.` : 'From the CIA triad to AI red-teaming: short lessons, animated explainers and quizzes.' }),
      h('div.stats',
        h('div.stat.fire', svgIcon('flame'), h('div', h('b', { text: String(streak) }), h('span', { text: 'streak' }))),
        h('div.stat.xp', svgIcon('bolt'), h('div', h('b', { text: String(st.xp) }), h('span', { text: 'XP' }))),
        h('div.stat.rank', svgIcon('award'), h('div', h('b', { text: `Lv ${rank.level}` }), h('span', { text: rank.name }))),
      )),
    ring(ov.pct, { size: 132, stroke: 9, sub: 'complete' }));

  const up = nextUp(c);
  let cont = null;
  if (up) {
    const ctx = lessonContext(up.id);
    const started = !!st.viewed[up.id];
    cont = h('a.card.card-link.continue', { href: `#/lesson/${encodeURIComponent(up.id)}`, style: { '--c': ctx.level.color } },
      h('div.play', svgIcon('play')),
      h('div.meta', h('span', { text: started ? 'Continue learning' : (ov.done ? 'Up next' : 'Start here') }), h('b', { text: up.title }), h('span', { text: `${ctx.level.title} · ${ctx.module.title} · ${up.minutes || 5} min` })),
      svgIcon('chevron', 'chev'));
  } else if (ov.total) {
    cont = h('div.card.continue', h('div.play', svgIcon('trophy')), h('div.meta', h('b', { text: 'All unlocked lessons complete!' }), h('span', { text: 'Review any level or check your badges.' })));
  }

  const levels = h('div.grid.cols-3.stagger', c.levels.map((L, i) => {
    const p = levelProgress(L);
    const open = isLevelUnlocked(L);
    const card = h(open ? 'a.card.card-link.level-card' : 'div.card.level-card.locked', { href: open ? `#/level/${L.id}` : null, style: { '--c': L.color }, 'aria-label': open ? null : `${L.title}, locked. ${unlockRequirement(L)}` },
      h('div.lc-icon', svgIcon(open ? levelIcon(L.icon) : 'lock')),
      open ? h('span.level-num', { text: `0${i + 1}` }) : h('span.lock-tag', svgIcon('lock'), 'Locked'),
      h('h3', { text: L.title }),
      h('p', { text: open ? (L.description || '') : unlockRequirement(L) }),
      h('div.lc-foot', bar(p.pct, L.color), h('span', { text: `${p.done}/${p.total}` })));
    return card;
  }));

  const node = h('div',
    hero, cont,
    h('div.section-title', h('h2', { text: 'Learning path' }), h('span.faint.mono', { style: { fontSize: '.8rem' }, text: `${c.levels.length} levels · ${ov.total} lessons` })),
    levels);
  return { title: 'Cybersecurity', node };
}
