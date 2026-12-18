import { getCurriculum, getAllLessons, flatLessons, lessonContext } from '../data.js';
import { h, svgIcon, esc, emptyState } from '../ui.js';

const strip = s => String(s || '').replace(/[*_`]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
function mark(text, terms) {
  let s = esc(text);
  terms.forEach(t => { if (t.length > 1) s = s.replace(new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>'); });
  return s;
}
function snippet(text, term, len = 140) {
  const i = text.toLowerCase().indexOf(term);
  if (i < 0) return text.slice(0, len) + (text.length > len ? '…' : '');
  const a = Math.max(0, i - 50);
  return (a ? '…' : '') + text.slice(a, a + len) + (a + len < text.length ? '…' : '');
}

export default async function search({ query }) {
  const c = await getCurriculum();
  let index = flatLessons(c).map(m => ({ id: m.id, title: m.title, body: '', terms: [] }));
  let fullLoaded = false;
  const input = h('input', { type: 'search', placeholder: 'Search lessons, attacks, key terms…', 'aria-label': 'Search', autocomplete: 'off', spellcheck: 'false', value: query.get('q') || '' });
  const status = h('p.faint', { style: { fontSize: '.82rem', marginTop: '10px' }, 'aria-live': 'polite' });
  const results = h('div.results');
  const suggestions = ['phishing', 'encryption', 'SQL injection', 'firewall', 'prompt injection', 'ransomware', 'zero trust', 'MFA'];

  function run() {
    const q = input.value.trim().toLowerCase();
    results.innerHTML = '';
    try { history.replaceState(null, '', '#/search' + (q ? '?q=' + encodeURIComponent(input.value.trim()) : '')); } catch {}
    if (!q) {
      status.textContent = '';
      results.appendChild(h('div', h('div.eyebrow', { style: { margin: '8px 0 12px' }, text: 'Try' }), h('div.term-chips', suggestions.map(s => h('button.chip', { type: 'button', onclick: () => { input.value = s; run(); } }, svgIcon('search'), s)))));
      return;
    }
    const words = q.split(/\s+/).filter(Boolean);
    const lessonHits = [], termHits = [];
    for (const it of index) {
      const t = it.title.toLowerCase(), b = it.body.toLowerCase();
      let score = 0;
      if (t.includes(q)) score += 10;
      words.forEach(w => { if (t.includes(w)) score += 3; if (b.includes(w)) score += 1; });
      if (b.includes(q)) score += 3;
      if (score >= words.length) lessonHits.push({ it, score });
      it.terms.forEach(k => { const tt = k.term.toLowerCase(); if (tt.includes(q) || words.every(w => (tt + ' ' + k.definition.toLowerCase()).includes(w))) termHits.push({ k, it, score: tt.includes(q) ? (tt === q ? 20 : 10) : 1 }); });
    }
    lessonHits.sort((a, b) => b.score - a.score);
    termHits.sort((a, b) => b.score - a.score);
    const seenTerms = new Set();
    const terms = termHits.filter(x => { const k = x.k.term.toLowerCase(); if (seenTerms.has(k)) return false; seenTerms.add(k); return true; }).slice(0, 8);
    status.textContent = `${lessonHits.length} lesson${lessonHits.length === 1 ? '' : 's'}, ${terms.length} term${terms.length === 1 ? '' : 's'}${fullLoaded ? '' : ' · indexing content…'}`;
    if (!lessonHits.length && !terms.length) { results.appendChild(emptyState('search', 'No matches', `Nothing found for "${input.value.trim()}". Try a broader term.`)); return; }
    if (terms.length) {
      results.appendChild(h('div.eyebrow', { style: { marginTop: '6px' }, text: 'Key terms' }));
      terms.forEach(({ k }) => results.appendChild(h('a.card.card-link.result', { href: `#/glossary?term=${encodeURIComponent(k.term)}`, style: { '--c': 'var(--violet)' } }, h('span.r-ico', svgIcon('hash')), h('div', h('b', { html: mark(k.term, words) }), h('p', { html: mark(snippet(k.definition, q), words) })))));
    }
    if (lessonHits.length) {
      results.appendChild(h('div.eyebrow', { style: { marginTop: '14px' }, text: 'Lessons' }));
      lessonHits.slice(0, 40).forEach(({ it }) => {
        const ctx = lessonContext(it.id);
        results.appendChild(h('a.card.card-link.result', { href: `#/lesson/${encodeURIComponent(it.id)}`, style: { '--c': ctx ? ctx.level.color : null } }, h('span.r-ico', svgIcon('book')),
          h('div', h('b', { html: mark(it.title, words) }), h('p', { html: it.body ? mark(snippet(it.body, words[0]), words) : esc(ctx ? `${ctx.level.title} · ${ctx.module.title}` : '') }))));
      });
    }
  }
  let t = 0;
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 120); });

  getAllLessons().then(all => {
    const byId = new Map(all.map(l => [l.id, l]));
    index = index.map(it => {
      const L = byId.get(it.id);
      if (!L) return it;
      const body = [...(L.objectives || []), ...(L.blocks || []).map(b => b.md || b.text || (b.items ? b.items.map(x => typeof x === 'string' ? x : `${x.title} ${x.text || ''}`).join(' ') : '') || b.caption || '')].map(strip).filter(Boolean).join(' · ');
      return { ...it, body, terms: (L.keyTerms || []).map(k => ({ term: k.term, definition: strip(k.definition) })) };
    });
    fullLoaded = true;
    run();
  }).catch(() => { fullLoaded = true; });

  const node = h('div',
    h('div.page-head', h('div.eyebrow', { text: 'Find anything' }), h('h1', { text: 'Search' })),
    h('div.search-box', svgIcon('search'), input), status, results);
  run();
  return { title: 'Search', node, narrow: true, after() { if (!matchMedia('(pointer: coarse)').matches) input.focus(); } };
}
