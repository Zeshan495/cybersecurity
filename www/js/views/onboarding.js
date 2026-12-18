// First-run animated onboarding (3 slides). Resolves when dismissed.
import { store } from '../store.js';
import { h } from '../ui.js';

const ART = [
  // 1. Logo / shield with orbits
  `<svg viewBox="0 0 300 300" class="art splash-logo" aria-hidden="true">
    <defs><linearGradient id="obg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--cyan)"/><stop offset="1" stop-color="var(--violet)"/></linearGradient>
    <filter id="obglow"><feGaussianBlur stdDeviation="6"/></filter></defs>
    <g class="ob-orbit"><circle cx="150" cy="150" r="130" fill="none" stroke="var(--cyan)" stroke-opacity=".35" stroke-dasharray="2 10"/><circle cx="280" cy="150" r="6" fill="var(--cyan)"/></g>
    <g class="ob-orbit r"><circle cx="150" cy="150" r="104" fill="none" stroke="var(--violet)" stroke-opacity=".35" stroke-dasharray="30 14"/><circle cx="46" cy="150" r="5" fill="var(--violet)"/></g>
    <g class="ob-pulse"><path d="M150 62 88 86v48c0 42 27 77 62 88 35-11 62-46 62-88V86z" fill="url(#obg)" opacity=".25" filter="url(#obglow)"/></g>
    <path d="M150 62 88 86v48c0 42 27 77 62 88 35-11 62-46 62-88V86z" fill="var(--surface-solid)" stroke="url(#obg)" stroke-width="4"/>
    <rect x="128" y="132" width="44" height="36" rx="6" fill="none" stroke="var(--cyan)" stroke-width="4"/>
    <path d="M136 132v-10a14 14 0 0 1 28 0v10" fill="none" stroke="var(--cyan)" stroke-width="4"/>
    <circle cx="150" cy="148" r="4" fill="var(--cyan)"/><path d="M150 152v7" stroke="var(--cyan)" stroke-width="4"/>
    <g stroke="var(--violet)" stroke-width="2.5" fill="none" stroke-linecap="round"><path class="ob-dash" d="M88 110H52v-30"/><path class="ob-dash" d="M212 110h36v-30"/><path class="ob-dash" d="M120 210l-20 30h-30"/><path class="ob-dash" d="M180 210l20 30h30"/></g>
    <g fill="var(--violet)"><circle cx="52" cy="78" r="5"/><circle cx="248" cy="78" r="5"/><circle cx="68" cy="240" r="5"/><circle cx="232" cy="240" r="5"/></g>
  </svg>`,
  // 2. Interactive learning: network nodes with moving packet
  `<svg viewBox="0 0 300 300" class="art" aria-hidden="true">
    <g fill="var(--surface-solid)" stroke="var(--border-strong)" stroke-width="2">
      <rect x="20" y="120" width="70" height="60" rx="14"/><rect x="210" y="40" width="70" height="60" rx="14"/><rect x="210" y="200" width="70" height="60" rx="14"/><rect x="118" y="120" width="64" height="60" rx="14" stroke="var(--cyan)"/>
    </g>
    <g stroke="var(--cyan)" stroke-width="2.5" fill="none"><path class="ob-dash" d="M90 150h28"/><path class="ob-dash" d="M182 140l28-40"/><path class="ob-dash" d="M182 160l28 40"/></g>
    <g fill="none" stroke="var(--text)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M40 135h30v20H40zM35 165h40"/><path d="M228 55h34v14h-34zM228 75h34v14h-34z"/><path d="M228 215h34v14h-34zM228 235h34v14h-34z"/>
      <path d="M150 135l-16 6v10c0 9 7 16 16 19 9-3 16-10 16-19v-10z" stroke="var(--cyan)"/>
    </g>
    <circle r="7" fill="var(--violet)"><animateMotion dur="2.4s" repeatCount="indefinite" path="M55 150 H150 L245 70"/></circle>
    <circle r="7" fill="var(--green)"><animateMotion dur="2.4s" begin="1.2s" repeatCount="indefinite" path="M55 150 H150 L245 230"/></circle>
    <text x="150" y="290" text-anchor="middle" font-family="var(--font-mono)" font-size="13" fill="var(--text-3)" class="ob-blink">▶ play • pause • step</text>
  </svg>`,
  // 3. Ethics: shield + checkmark + AI chip
  `<svg viewBox="0 0 300 300" class="art" aria-hidden="true">
    <circle cx="150" cy="150" r="120" fill="none" stroke="var(--green)" stroke-opacity=".3" stroke-width="2" class="ob-pulse"/>
    <path d="M150 60 82 86v52c0 46 29 84 68 96 39-12 68-50 68-96V86z" fill="color-mix(in srgb, var(--green) 12%, var(--surface-solid))" stroke="var(--green)" stroke-width="4"/>
    <path d="M118 148l22 22 44-48" fill="none" stroke="var(--green)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="100" stroke-dashoffset="0"/>
    <g transform="translate(206 186)"><rect x="0" y="0" width="64" height="64" rx="12" fill="var(--surface-solid)" stroke="var(--amber)" stroke-width="3"/>
      <text x="32" y="40" text-anchor="middle" font-weight="800" font-size="20" fill="var(--amber)" font-family="var(--font-mono)">AI</text>
      <g stroke="var(--amber)" stroke-width="3"><path d="M16 0v-10M32 0v-10M48 0v-10M16 64v10M32 64v10M48 64v10"/></g></g>
  </svg>`,
];
const SLIDES = [
  ['Cybersecurity', 'Learn security from absolute zero to expert, then master how AI is changing attack and defence. Fully offline.'],
  ['See how attacks really work', 'Interactive animations break down packets, encryption, phishing, injections and AI threats step by step.'],
  ['Learn to defend, ethically', 'Only test systems you own or are authorised to test. Practise safely in legal labs. Earn XP, streaks and badges as you go.'],
];

export function maybeOnboard() {
  if (store.state.onboarded) return Promise.resolve();
  return new Promise(resolve => {
    let i = 0;
    const slides = SLIDES.map(([t, p], j) => h('section.slide', { 'aria-hidden': j ? 'true' : 'false', role: 'group', 'aria-roledescription': 'slide', 'aria-label': `${j + 1} of 3` },
      h('div', { html: ART[j] }), h('div.eyebrow', { text: j === 0 ? 'Welcome' : `Step ${j + 1} of 3` }), h('h1', { text: t }), h('p', { text: p })));
    const dots = SLIDES.map((_, j) => h('button', { type: 'button', 'aria-label': `Go to slide ${j + 1}`, onclick: () => show(j) }));
    const next = h('button.btn.primary', { type: 'button', onclick: () => i < 2 ? show(i + 1) : done() }, 'Next');
    const skip = h('button.btn.ghost.onboard-skip', { type: 'button', onclick: () => done() }, 'Skip');
    const root = h('div.onboard', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Welcome to Cybersecurity' },
      h('div.bg-grid'), h('div.bg-glow'), skip, h('div.slides', slides), h('div.onboard-foot', h('div.dots', dots), next));
    function show(j) {
      i = j;
      slides.forEach((s, k) => { s.classList.toggle('active', k === j); s.classList.toggle('prev', k < j); s.setAttribute('aria-hidden', String(k !== j)); });
      dots.forEach((d, k) => d.setAttribute('aria-current', String(k === j)));
      next.textContent = j === 2 ? 'Start learning' : 'Next';
    }
    function done() {
      store.setOnboarded();
      root.classList.add('leaving');
      document.removeEventListener('keydown', onKey);
      setTimeout(() => { root.remove(); resolve(); }, 450);
    }
    const onKey = e => { if (e.key === 'ArrowRight') show(Math.min(2, i + 1)); if (e.key === 'ArrowLeft') show(Math.max(0, i - 1)); if (e.key === 'Escape') done(); };
    document.addEventListener('keydown', onKey);
    // swipe
    let sx = null;
    root.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(Math.max(0, Math.min(2, i + (dx < 0 ? 1 : -1)))); sx = null; });
    document.getElementById('overlay-root').appendChild(root);
    show(0);
    next.focus();
  });
}
