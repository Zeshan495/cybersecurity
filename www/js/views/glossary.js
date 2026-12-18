import { getCurriculum, getAllLessons, lessonContext } from '../data.js';
import { h, svgIcon, emptyState } from '../ui.js';
import { inlineMd } from '../markdown.js';

export default async function glossary({ query }) {
  await getCurriculum();
  const all = await getAllLessons();
  const map = new Map();
  for (const L of all) for (const k of L.keyTerms || []) {
    if (!k || !k.term) continue;
    const key = k.term.trim().toLowerCase();
    if (!map.has(key)) map.set(key, { term: k.term.trim(), definition: k.definition || '', lessons: [] });
    const e = map.get(key);
    if (!e.lessons.find(x => x.id === L.id)) e.lessons.push({ id: L.id, title: L.title });
  }
  const terms = [...map.values()].sort((a, b) => a.term.localeCompare(b.term, undefined, { sensitivity: 'base' }));
  const letterOf = t => { const ch = t.term[0].toUpperCase(); return /[A-Z]/.test(ch) ? ch : '#'; };

  const filter = h('input', { type: 'search', placeholder: `Filter ${terms.length} terms…`, 'aria-label': 'Filter glossary', autocomplete: 'off' });
  const list = h('div');
  const az = h('nav.az', { 'aria-label': 'Jump to letter' });

  function draw() {
    const q = filter.value.trim().toLowerCase();
    const shown = q ? terms.filter(t => t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q)) : terms;
    list.innerHTML = '';
    if (!shown.length) { list.appendChild(emptyState('book', terms.length ? 'No matching terms' : 'Glossary is empty', terms.length ? 'Try another word.' : 'Key terms from lessons will appear here.')); }
    const letters = new Set();
    let cur = null;
    shown.forEach(t => {
      const L = letterOf(t);
      if (L !== cur) { cur = L; letters.add(L); list.appendChild(h('h2.gloss-letter', { id: `gl-${L}`, text: L })); }
      const ctx = t.lessons[0] && lessonContext(t.lessons[0].id);
      list.appendChild(h('dl.card.gloss-item', { id: 'term-' + slug(t.term), style: { '--c': ctx ? ctx.level.color : null } },
        h('dt', { text: t.term }), h('dd', { html: inlineMd(t.definition) }),
        h('div.from.faint', 'From: ', t.lessons.slice(0, 3).map((l, i) => [i ? ', ' : '', h('a', { href: `#/lesson/${encodeURIComponent(l.id)}`, text: l.title })]))));
    });
    az.innerHTML = '';
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('').forEach(ch => az.appendChild(h('a' + (letters.has(ch) ? '' : '.off'), { href: '#', 'aria-label': `Letter ${ch}`, onclick: e => { e.preventDefault(); const el = document.getElementById('gl-' + ch); el && el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, ch)));
  }
  filter.addEventListener('input', draw);
  draw();

  const focusTerm = query.get('term');
  return {
    title: 'Glossary', narrow: true,
    node: h('div', h('div.page-head', h('div.eyebrow', { text: `${terms.length} terms` }), h('h1', { text: 'Glossary' }), h('p', { text: 'Every key term from every lesson, A to Z.' })), h('div.search-box', svgIcon('search'), filter), az, list),
    after() {
      if (!focusTerm) return;
      const el = document.getElementById('term-' + slug(focusTerm));
      if (el) setTimeout(() => { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); }, 80);
    },
  };
}
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
