// Validates www/data against CONTRACT.md
const fs = require('fs');
const path = require('path');
const APP = path.resolve(__dirname, '../..');
const DATA = path.join(APP, 'www/data');
const contract = fs.readFileSync(path.join(APP, 'docs/CONTRACT.md'), 'utf8');
const catalog = new Set();
const sect = contract.split('## Animation catalog')[1].split('## Safety')[0];
for (const m of sect.matchAll(/^\|\s*([a-z0-9-]+)\s*\|/gm)) if (m[1] !== 'id' && /[a-z]/.test(m[1])) catalog.add(m[1]);

const errors = [], warns = [];
const LEVELS = ['beginner', 'intermediate', 'advanced', 'expert', 'ai-security'];
const VARIANTS = new Set(['tip', 'warning', 'defense', 'info']);
const LANGS = new Set(['bash', 'python', 'sql', 'http', 'js', 'text']);
const isStr = (s) => typeof s === 'string' && s.trim().length > 0;
const strArr = (a) => Array.isArray(a) && a.length > 0 && a.every(isStr);

let cur;
try { cur = JSON.parse(fs.readFileSync(path.join(DATA, 'curriculum.json'), 'utf8')); } catch (e) { console.error('curriculum.json parse error', e.message); process.exit(1); }
if (cur.app !== 'Cybersecurity') errors.push('app name');
const lvIds = cur.levels.map((l) => l.id);
if (JSON.stringify(lvIds) !== JSON.stringify(LEVELS)) errors.push('level ids/order: ' + lvIds.join(','));

const seen = new Set(), modSeen = new Set(), animUse = {}, counts = {};
let totalMin = 0;
for (const lv of cur.levels) {
  counts[lv.id] = 0;
  for (const k of ['title', 'color', 'icon', 'description']) if (!isStr(lv[k])) errors.push(`${lv.id}: missing ${k}`);
  for (const m of lv.modules) {
    if (modSeen.has(m.id)) errors.push('dup module ' + m.id); modSeen.add(m.id);
    if (!isStr(m.title) || !isStr(m.summary)) errors.push(m.id + ': module title/summary');
    for (const ref of m.lessons) {
      counts[lv.id]++;
      const id = ref.id;
      if (seen.has(id)) errors.push('dup lesson ' + id); seen.add(id);
      const fp = path.join(DATA, 'lessons', id + '.json');
      if (!fs.existsSync(fp)) { errors.push('missing file ' + id); continue; }
      let L;
      try { L = JSON.parse(fs.readFileSync(fp, 'utf8')); } catch (e) { errors.push(id + ' parse ' + e.message); continue; }
      const E = (msg) => errors.push(`${id}: ${msg}`);
      if (L.id !== id) E('id mismatch');
      if (L.level !== lv.id) E('level mismatch');
      if (L.title !== ref.title || L.minutes !== ref.minutes) E('title/minutes mismatch with curriculum');
      if (!Number.isInteger(L.minutes) || L.minutes <= 0) E('minutes');
      totalMin += L.minutes;
      if (!strArr(L.objectives)) E('objectives'); else if (L.objectives.length < 3 || L.objectives.length > 6) warns.push(`${id}: ${L.objectives.length} objectives`);
      if (!Array.isArray(L.blocks)) { E('blocks'); continue; }
      if (L.blocks.length < 6 || L.blocks.length > 14) warns.push(`${id}: ${L.blocks.length} blocks`);
      L.blocks.forEach((b, i) => {
        const B = (msg) => E(`block ${i} (${b.type}): ${msg}`);
        switch (b.type) {
          case 'heading': if (!isStr(b.text)) B('text'); break;
          case 'text': if (!isStr(b.md)) B('md'); break;
          case 'list': if (typeof b.ordered !== 'boolean' || !strArr(b.items)) B('items/ordered'); break;
          case 'callout': if (!VARIANTS.has(b.variant) || !isStr(b.title) || !isStr(b.text)) B('variant/title/text'); break;
          case 'animation': if (!catalog.has(b.id)) B('unknown animation ' + b.id); if (!isStr(b.caption)) B('caption'); animUse[b.id] = (animUse[b.id] || 0) + 1; break;
          case 'code': if (!LANGS.has(b.lang) || !isStr(b.code)) B('lang/code ' + b.lang); break;
          case 'table': if (!strArr(b.headers) || !Array.isArray(b.rows) || !b.rows.length || b.rows.some((r) => !strArr(r) || r.length !== b.headers.length)) B('headers/rows shape'); break;
          case 'steps': if (!Array.isArray(b.items) || !b.items.length || b.items.some((s) => !isStr(s.title) || !isStr(s.text))) B('items'); break;
          case 'compare': for (const side of ['left', 'right']) if (!b[side] || !isStr(b[side].title) || !strArr(b[side].items)) B(side); break;
          default: B('unknown type');
        }
        const allowed = { heading: ['type', 'text'], text: ['type', 'md'], list: ['type', 'ordered', 'items'], callout: ['type', 'variant', 'title', 'text'], animation: ['type', 'id', 'caption'], code: ['type', 'lang', 'code'], table: ['type', 'headers', 'rows'], steps: ['type', 'items'], compare: ['type', 'left', 'right'] }[b.type] || [];
        for (const k of Object.keys(b)) if (!allowed.includes(k)) B('extra key ' + k);
      });
      if (!Array.isArray(L.keyTerms) || L.keyTerms.some((t) => !isStr(t.term) || !isStr(t.definition))) E('keyTerms');
      else if (L.keyTerms.length < 4 || L.keyTerms.length > 8) warns.push(`${id}: ${L.keyTerms.length} keyTerms`);
      if (!Array.isArray(L.quiz)) E('quiz');
      else {
        if (L.quiz.length < 4 || L.quiz.length > 6) warns.push(`${id}: ${L.quiz.length} quiz`);
        L.quiz.forEach((q, i) => {
          if (!isStr(q.q) || !strArr(q.options) || q.options.length < 2 || !isStr(q.explain)) E(`quiz ${i} shape`);
          if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options || []).length) E(`quiz ${i} answer index ${q.answer}`);
          if (new Set(q.options).size !== q.options.length) E(`quiz ${i} duplicate options`);
        });
      }
    }
  }
}
// orphan files
for (const f of fs.readdirSync(path.join(DATA, 'lessons'))) if (!seen.has(f.replace(/\.json$/, ''))) errors.push('orphan file ' + f);

console.log('Lessons per level:', counts, 'total', seen.size, 'minutes', totalMin);
console.log('Animation usage:', animUse);
console.log('Unused catalog ids:', [...catalog].filter((c) => !animUse[c]));
console.log('Warnings:', warns.length ? warns : 'none');
console.log('Errors:', errors.length ? errors : 'none');
process.exit(errors.length ? 1 : 0);
