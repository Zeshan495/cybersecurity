import { store, rankFor, today } from '../store.js';
import { getCurriculum, levelProgress, overallProgress } from '../data.js';
import { h, svgIcon, ring, bar } from '../ui.js';
import { badgeList, checkBadges } from '../badges.js';

export default async function progress() {
  const c = await getCurriculum();
  checkBadges(c, { silent: true });
  const st = store.state;
  const ov = overallProgress(c);
  const rank = rankFor(st.xp);
  const perfect = Object.values(st.quizBest).filter(q => q.pct === 100).length;

  const summary = h('section.card.hero',
    h('div.greet',
      h('div.eyebrow', { text: `Rank ${rank.level} · ${rank.name}` }),
      h('h1', { text: `${st.xp} XP` }),
      h('p', { text: rank.next ? `${rank.next - st.xp} XP to ${rank.nextName}` : 'Maximum rank reached. Legendary.' }),
      h('div', { style: { marginTop: '12px', maxWidth: '360px' } }, bar(rank.pct, 'var(--amber)')),
      h('div.stats',
        h('div.stat.fire', svgIcon('flame'), h('div', h('b', { text: String(store.streak()) }), h('span', { text: `best ${st.streak.best || 0}` }))),
        h('div.stat', svgIcon('check'), h('div', h('b', { text: `${ov.done}/${ov.total}` }), h('span', { text: 'lessons' }))),
        h('div.stat.xp', svgIcon('star'), h('div', h('b', { text: String(perfect) }), h('span', { text: 'perfect' }))))),
    ring(ov.pct, { size: 132, stroke: 9, sub: 'overall' }));
  summary.querySelectorAll('.stat svg')[1].style.color = 'var(--green)';

  const levels = h('section.card.pad', c.levels.map(L => {
    const p = levelProgress(L);
    return h('a.level-progress-row', { href: `#/level/${L.id}`, style: { '--c': L.color, color: 'inherit', textDecoration: 'none' } },
      h('span.lp-name', h('i'), h('span', { text: L.title })), bar(p.pct, L.color), h('span.lp-val', { text: `${p.done}/${p.total}` }));
  }));

  // last 28 days activity
  const days = new Set(st.days);
  const heat = h('div.heat', { role: 'img', 'aria-label': `Active ${[...days].length} days in the last 4 weeks` });
  for (let i = 27; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const key = today(d); heat.appendChild(h('i' + (days.has(key) ? '.on' : ''), { title: key })); }
  const activity = h('section.card.pad', h('div.row', h('b', { text: 'Last 4 weeks' }), h('span.spacer'), h('span.faint.mono', { style: { fontSize: '.78rem' }, text: `${[...days].filter(d => d >= today(new Date(Date.now() - 27 * 864e5))).length} active days` })), heat);

  const badges = badgeList(c);
  const got = badges.filter(b => b.got).length;
  const grid = h('div.badges.stagger', badges.map(b => h('div.card.badge-card' + (b.got ? '' : '.locked'), { style: { '--c': b.color }, 'aria-label': `${b.name}: ${b.desc}${b.got ? ', earned' : ', locked'}` },
    h('div.badge-medal', svgIcon(b.got ? b.icon : 'lock')), h('b', { text: b.name }), h('span', { text: b.desc }))));

  return {
    title: 'Progress',
    node: h('div', summary,
      h('div.section-title', h('h2', { text: 'Levels' })), levels,
      h('div.section-title', h('h2', { text: 'Activity' })), activity,
      h('div.section-title', h('h2', { text: 'Achievements' }), h('span.faint.mono', { style: { fontSize: '.8rem' }, text: `${got}/${badges.length}` })), grid),
  };
}
