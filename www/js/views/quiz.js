import { store } from '../store.js';
import { getCurriculum, getLesson, lessonContext, isLessonUnlocked } from '../data.js';
import { h, svgIcon, emptyState, ring, bar, confetti, toast } from '../ui.js';
import { inlineMd } from '../markdown.js';
import { checkBadges } from '../badges.js';

const KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default async function quiz({ params }) {
  const id = params[0];
  const c = await getCurriculum();
  const ctx = lessonContext(id);
  if (!ctx) return { title: 'Not found', back: '#/home', node: emptyState('target', 'Quiz not found', `No lesson with id "${id}".`) };
  const lessonHash = `#/lesson/${encodeURIComponent(id)}`;
  if (!isLessonUnlocked(id)) return { title: 'Locked', back: `#/level/${ctx.level.id}`, node: emptyState('lock', 'Quiz locked', 'Finish the previous lesson first.') };
  const L = await getLesson(id);
  const Q = (L.quiz || []).filter(q => q && Array.isArray(q.options) && q.options.length);
  if (!Q.length) return { title: 'Quiz', back: lessonHash, node: emptyState('target', 'No quiz for this lesson', 'Mark the lesson complete from the lesson page instead.', h('a.btn.primary', { href: lessonHash }, 'Back to lesson')) };

  const root = h('div.quiz', { style: { '--c': ctx.level.color } });
  let qi = 0, correct = 0, answered = false;
  const answers = [];
  let keyHandler = null;

  const progress = bar(0);
  const count = h('span.qcount');
  const top = h('div.quiz-top', h('a.icon-btn', { href: lessonHash, 'aria-label': 'Exit quiz', html: svgIcon('x').outerHTML }), progress, count);

  function renderQ() {
    answered = false;
    const q = Q[qi];
    progress.firstChild.style.setProperty('--p', `${qi / Q.length * 100}%`);
    count.textContent = `${qi + 1} / ${Q.length}`;
    const explain = h('div', { 'aria-live': 'polite' });
    const nextBtn = h('button.btn.primary', { type: 'button', hidden: true, onclick: () => { qi++; qi < Q.length ? renderQ() : renderResult(); } }, qi + 1 < Q.length ? 'Next question' : 'See results', svgIcon('arrow'));
    const opts = q.options.map((o, i) => h('button.option', { type: 'button', onclick: () => choose(i) }, h('span.key', { text: KEYS[i] }), h('span', { html: inlineMd(String(o)) })));
    function choose(i) {
      if (answered) return; answered = true;
      const ok = i === q.answer;
      if (ok) correct++;
      answers.push({ q: q.q, ok, chosen: q.options[i], right: q.options[q.answer] });
      opts.forEach((b, j) => { b.disabled = true; if (j === q.answer) b.classList.add('correct'); else if (j === i) b.classList.add('wrong'); else b.classList.add('dim'); });
      explain.appendChild(h('div.explain' + (ok ? '.ok' : '.bad'), h('b', svgIcon(ok ? 'check' : 'x'), ok ? 'Correct!' : 'Not quite'), q.explain ? h('div', { html: inlineMd(q.explain) }) : null));
      nextBtn.hidden = false; nextBtn.focus();
      progress.firstChild.style.setProperty('--p', `${(qi + 1) / Q.length * 100}%`);
    }
    keyHandler = e => {
      if (e.target.tagName === 'INPUT') return;
      const k = e.key.toUpperCase();
      const idx = KEYS.indexOf(k) >= 0 ? KEYS.indexOf(k) : (/^[1-6]$/.test(k) ? +k - 1 : -1);
      if (!answered && idx >= 0 && idx < opts.length) { e.preventDefault(); choose(idx); }
      else if (answered && e.key === 'Enter' && document.activeElement !== nextBtn) { e.preventDefault(); nextBtn.click(); }
    };
    const card = h('section.card.q-card', { 'aria-labelledby': 'qtext' },
      h('div.eyebrow', { style: { marginBottom: '10px' }, text: `Question ${qi + 1}` }),
      h('div.q-text#qtext', { html: inlineMd(q.q) }),
      h('div.options', { role: 'group', 'aria-label': 'Answer options' }, opts), explain, h('div.quiz-actions', nextBtn));
    root.innerHTML = '';
    root.append(top, card);
    card.classList.add('enter'); card.style.animation = 'rise .4s var(--ease) both';
    opts[0].focus({ preventScroll: true });
  }

  function renderResult() {
    keyHandler = null;
    const total = Q.length;
    const res = store.recordQuiz(id, correct, total);
    const pct = res.pct;
    const pass = res.passed;
    const msg = pct === 100 ? 'Perfect score!' : pass ? 'Lesson complete!' : 'Almost there';
    const sub = pass ? (res.firstCompletion ? 'You unlocked the next lesson.' : 'Great review. Knowledge reinforced.') : 'Score 60% or more to complete the lesson. Review and try again.';
    const actions = h('div.row',
      h('button.btn', { type: 'button', onclick: () => { qi = 0; correct = 0; answers.length = 0; renderQ(); } }, svgIcon('restart'), 'Retry'),
      pass && ctx.next ? h('a.btn.primary', { href: `#/lesson/${encodeURIComponent(ctx.next.id)}` }, 'Next lesson', svgIcon('arrow')) : h('a.btn.primary', { href: pass ? `#/level/${ctx.level.id}` : lessonHash }, pass ? 'Back to level' : 'Review lesson'));
    const card = h('section.card.result-card', { style: { '--rc': pass ? 'var(--green)' : 'var(--amber)' } },
      ring(pct, { size: 140, stroke: 10, label: `${correct}/${total}`, sub: `${pct}%` }),
      h('h1', { text: msg }), h('p', { text: sub }),
      res.xpGained ? h('div.xp-gain', svgIcon('bolt'), `+${res.xpGained} XP`) : h('p.faint', { style: { marginTop: '14px', fontSize: '.85rem' }, text: 'No new XP: beat your best score to earn more.' }),
      actions,
      h('div.review', answers.map(a => h('div.rv' + (a.ok ? '.ok' : '.bad'), h('b', { html: inlineMd(a.q) }), a.ok ? null : h('span', { html: 'Answer: ' + inlineMd(String(a.right)) })))));
    progress.firstChild.style.setProperty('--p', '100%');
    count.textContent = 'Done';
    root.innerHTML = '';
    root.append(top, card);
    if (pass) { confetti(); }
    const fresh = checkBadges(c);
    if (res.firstCompletion) toast('Lesson completed', 'check');
    void fresh;
  }

  const onKey = e => keyHandler && keyHandler(e);
  document.addEventListener('keydown', onKey);
  renderQ();
  return { title: `Quiz: ${L.title || ctx.meta.title}`, back: lessonHash, narrow: true, node: root, destroy() { document.removeEventListener('keydown', onKey); } };
}
