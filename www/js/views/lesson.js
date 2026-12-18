import { store } from '../store.js';
import { getCurriculum, getLesson, lessonContext, isLessonUnlocked } from '../data.js';
import { h, svgIcon, emptyState, revealOnScroll, toast, confetti } from '../ui.js';
import { renderBlocks } from '../blocks.js';
import { checkBadges } from '../badges.js';
import { inlineMd } from '../markdown.js';
import { applySettings } from '../app.js';

export default async function lesson({ params }) {
  const id = params[0];
  const c = await getCurriculum();
  const ctx = lessonContext(id);
  if (!ctx) return { title: 'Not found', back: '#/home', node: emptyState('book', 'Lesson not found', `No lesson with id "${id}".`, h('a.btn.primary', { href: '#/home' }, 'Go home')) };
  const back = `#/level/${ctx.level.id}`;
  if (!isLessonUnlocked(id)) {
    return { title: ctx.meta.title, back, node: emptyState('lock', 'Lesson locked', `Finish "${ctx.prev ? ctx.prev.title : 'the previous lesson'}" first, or enable "Unlock all content" in Settings.`, h('a.btn.primary', { href: back }, 'Back to level')) };
  }
  const L = await getLesson(id);
  store.viewLesson(id);
  const color = ctx.level.color;
  const hasQuiz = Array.isArray(L.quiz) && L.quiz.length > 0;
  const done = store.isComplete(id);

  // Reading mode: distraction-free column with a book-style font (persisted setting).
  const setReading = on => {
    store.setSetting('readingFocus', on); applySettings();
    readToggle.setAttribute('aria-pressed', String(on));
    readToggle.lastChild.textContent = on ? 'Reading mode on' : 'Reading mode';
    readTop.setAttribute('aria-pressed', String(on));
  };
  const readOn = !!store.settings().readingFocus;
  const readToggle = h('button.read-toggle', { type: 'button', 'aria-pressed': String(readOn), title: 'Hide menus and read in a book-style layout',
    onclick: () => setReading(!store.settings().readingFocus) }, svgIcon('book'), h('span', { text: readOn ? 'Reading mode on' : 'Reading mode' }));
  const readExit = h('button.read-exit', { type: 'button', 'aria-label': 'Exit reading mode', onclick: () => setReading(false) }, svgIcon('x'), 'Exit reading');
  document.body.appendChild(readExit);
  const readTop = h('button.icon-btn.read-top', { type: 'button', 'aria-label': 'Reading mode', title: 'Reading mode', 'aria-pressed': String(readOn),
    onclick: () => setReading(!store.settings().readingFocus) }, svgIcon('book'));

  const head = h('header.lesson-head',
    h('nav.crumbs', { 'aria-label': 'Breadcrumb' },
      h('a', { href: '#/home' }, 'Home'), svgIcon('chevron'),
      h('a', { href: back, text: ctx.level.title }), svgIcon('chevron'),
      h('span', { text: ctx.module.title })),
    h('h1', { text: L.title || ctx.meta.title }),
    h('div.lesson-meta',
      h('span.badge-pill', { style: { '--c': color }, text: ctx.level.title }),
      h('span.m', svgIcon('clock'), `${L.minutes || ctx.meta.minutes || 5} min`),
      hasQuiz ? h('span.m', svgIcon('target'), `${L.quiz.length} questions`) : null,
      done ? h('span.m', { style: { color: 'var(--green)' } }, svgIcon('check'), 'Completed') : null,
      readToggle));

  const objectives = (L.objectives && L.objectives.length)
    ? h('section.card.objectives', h('h2', { text: 'You will learn' }), h('ul', L.objectives.map(o => h('li', svgIcon('target'), h('span', { html: inlineMd(o) })))))
    : null;

  const prose = h('article.prose');
  const cleanupBlocks = renderBlocks(L.blocks || [], prose);

  // Key terms
  let terms = null;
  if (L.keyTerms && L.keyTerms.length) {
    const def = h('div', { 'aria-live': 'polite' });
    const chips = L.keyTerms.map((t, i) => h('button.chip', { type: 'button', 'aria-expanded': 'false', onclick: e => {
      const on = e.currentTarget.getAttribute('aria-expanded') !== 'true';
      chips.forEach(c => c.setAttribute('aria-expanded', 'false'));
      e.currentTarget.setAttribute('aria-expanded', String(on));
      def.innerHTML = '';
      if (on) def.appendChild(h('div.term-def', h('b', { text: t.term }), h('p', { html: inlineMd(t.definition || '') }), h('a', { href: `#/glossary?term=${encodeURIComponent(t.term)}`, style: { fontSize: '.82rem' } }, 'Open in glossary →')));
    } }, svgIcon('hash'), t.term));
    terms = h('section.card.keyterms', h('h2', svgIcon('book'), 'Key terms'), h('div.term-chips', chips), def);
  }

  const end = h('section.card.lesson-end',
    h('div.eyebrow', { text: hasQuiz ? 'Check your understanding' : 'Nice work' }),
    h('h2', { text: hasQuiz ? 'Ready for the quiz?' : (done ? 'Lesson complete' : 'Finished reading?') }),
    h('p', { text: hasQuiz ? `${L.quiz.length} quick questions. Score 60% or more to complete this lesson and earn XP.` : 'Mark this lesson complete to earn 50 XP and unlock the next one.' }),
    h('div.row', hasQuiz
      ? h('a.btn.primary', { href: `#/quiz/${encodeURIComponent(id)}` }, svgIcon('target'), done ? 'Retake quiz' : 'Start quiz')
      : (done ? (ctx.next ? h('a.btn.primary', { href: `#/lesson/${encodeURIComponent(ctx.next.id)}` }, 'Next lesson', svgIcon('arrow')) : h('a.btn.primary', { href: back }, 'Back to level'))
        : h('button.btn.primary', { type: 'button', onclick: () => { const xp = store.markComplete(id); confetti(); toast(`Lesson complete · +${xp} XP`, 'bolt'); checkBadges(c); location.hash = ctx.next ? `#/lesson/${encodeURIComponent(ctx.next.id)}` : back; } }, svgIcon('check'), 'Mark complete'))));

  const nav = h('nav.lesson-nav', { 'aria-label': 'Lesson navigation' },
    ctx.prev ? h('a.card.card-link', { href: `#/lesson/${encodeURIComponent(ctx.prev.id)}` }, h('span', { text: '← Previous' }), h('b', { text: ctx.prev.title })) : h('span', { style: { flex: 1 } }),
    ctx.next && (store.isComplete(id) || store.settings().unlockAll) ? h('a.card.card-link.next', { href: `#/lesson/${encodeURIComponent(ctx.next.id)}` }, h('span', { text: 'Next →' }), h('b', { text: ctx.next.title })) : null);

  const node = h('div', { style: { '--c': color } }, head, objectives, prose, terms, end, nav);

  // Reading progress bar
  const rp = h('div.read-progress', { 'aria-hidden': 'true' }, h('i'));
  document.body.appendChild(rp);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    rp.firstChild.style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true });
  let stopReveal = () => {};

  return {
    title: L.title || ctx.meta.title, back, narrow: true, node,
    after() { stopReveal = revealOnScroll(node); onScroll(); const a = document.getElementById('topbar-actions'); if (a) a.prepend(readTop); },
    destroy() { cleanupBlocks(); stopReveal(); removeEventListener('scroll', onScroll); rp.remove(); readExit.remove(); },
  };
}
