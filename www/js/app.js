// App shell: theme/settings, navigation, hash router, view lifecycle.
import { store } from './store.js';
import { getCurriculum } from './data.js';
import { h, svgIcon, emptyState, toast } from './ui.js';
import { icon, levelIcon } from './icons.js';
import { maybeOnboard } from './views/onboarding.js';
import { checkBadges } from './badges.js';

const VIEWS = {
  home: () => import('./views/home.js'),
  level: () => import('./views/level.js'),
  lesson: () => import('./views/lesson.js'),
  quiz: () => import('./views/quiz.js'),
  search: () => import('./views/search.js'),
  glossary: () => import('./views/glossary.js'),
  progress: () => import('./views/progress.js'),
  settings: () => import('./views/settings.js'),
};
const NAV = [['home', 'Home', 'home'], ['search', 'Search', 'search'], ['glossary', 'Glossary', 'book'], ['progress', 'Progress', 'trophy'], ['settings', 'Settings', 'settings']];

const $ = s => document.querySelector(s);
const viewEl = $('#view');
let current = null;
let navToken = 0;

/* ---------- settings ---------- */
const THEME_BG = { light: '#eef3fb', dark: '#060a14', reading: '#f5eedf' };
export function applySettings() {
  const s = store.settings();
  let theme = s.theme;
  if (theme === 'system') theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.setProperty('--text-scale', String(s.textSize || 1));
  document.documentElement.classList.toggle('reduce-motion', !!s.reduceMotion);
  document.documentElement.classList.toggle('reading-focus', !!s.readingFocus);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = THEME_BG[theme] || THEME_BG.light;
}
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', () => store.settings().theme === 'system' && applySettings());

/* ---------- navigation chrome ---------- */
function buildNav(curr) {
  const side = $('#nav-side'), tabs = $('#nav-tabs');
  side.innerHTML = ''; tabs.innerHTML = '';
  NAV.forEach(([r, label, ic]) => {
    side.appendChild(h('a.nav-item', { href: `#/${r}`, 'data-route': r, html: icon(ic) + `<span>${label}</span>` }));
    tabs.appendChild(h('a.tab', { href: `#/${r}`, 'data-route': r, html: icon(ic) + `<span>${label}</span>` }));
  });
  if (curr) {
    side.appendChild(h('div.eyebrow', { style: { margin: '18px 12px 6px', fontSize: '.68rem' } }, 'Tracks'));
    curr.levels.forEach(L => side.appendChild(h('a.nav-item', { href: `#/level/${L.id}`, 'data-route': 'level', 'data-id': L.id, style: { '--c': L.color }, html: `<span style="color:${L.color};display:contents">${icon(levelIcon(L.icon))}</span><span>${escapeHtml(L.title)}</span>` })));
  }
}
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function updateSidebarFoot() {
  const foot = $('#sidebar-foot');
  const st = store.state;
  foot.innerHTML = '';
  foot.appendChild(h('div.card', { style: { padding: '12px 14px', display: 'flex', gap: '14px', alignItems: 'center', fontSize: '.82rem' } },
    h('span.row', { style: { gap: '6px', color: '#fb923c' } }, svgIcon('flame'), h('b', { text: String(store.streak()) })),
    h('span.row', { style: { gap: '6px', color: 'var(--amber)' } }, svgIcon('bolt'), h('b', { text: `${st.xp} XP` })),
  ));
  foot.querySelectorAll('svg').forEach(s => { s.style.width = '18px'; s.style.height = '18px'; });
}

function markActive(route, id) {
  document.querySelectorAll('[data-route]').forEach(a => {
    const on = a.dataset.route === route && (!a.dataset.id || a.dataset.id === id) && !(route === 'level' && !a.dataset.id);
    const homeish = route === 'home' && a.dataset.route === 'home';
    if (on || homeish) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  // Level/lesson/quiz pages highlight Home tab on mobile
  if (['level', 'lesson', 'quiz'].includes(route)) document.querySelectorAll('.tab[data-route="home"]').forEach(a => a.setAttribute('aria-current', 'page'));
}

/* ---------- router ---------- */
export function parseHash() {
  const raw = (location.hash || '#/home').replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  return { route: parts[0] || 'home', params: parts.slice(1), query: new URLSearchParams(qs || '') };
}
export const go = hash => { if (location.hash === hash) render(); else location.hash = hash; };

async function render() {
  const token = ++navToken;
  const { route, params, query } = parseHash();
  const loader = VIEWS[route];
  if (!loader) { location.replace('#/home'); return; }

  if (current && current.destroy) { try { current.destroy(); } catch (e) { console.error(e); } }
  current = null;
  document.body.classList.toggle('in-lesson', route === 'lesson' || route === 'quiz');
  document.body.classList.toggle('in-reader', route === 'lesson');
  markActive(route, params[0]);

  const slow = setTimeout(() => { if (token === navToken) { viewEl.innerHTML = ''; viewEl.appendChild(skeleton()); } }, 120);
  let res;
  try {
    const mod = await loader();
    res = await mod.default({ params, query, go });
  } catch (e) {
    console.error('[view]', route, e);
    res = { title: 'Error', node: emptyState('alert', 'Something went wrong', 'This content could not be loaded. ' + (e && e.message ? e.message : ''), h('button.btn.primary', { type: 'button', onclick: () => render() }, 'Try again')) };
  }
  clearTimeout(slow);
  if (token !== navToken) { res && res.destroy && res.destroy(); return; }

  current = res;
  viewEl.className = 'view' + (res.narrow ? ' narrow' : '');
  viewEl.innerHTML = '';
  viewEl.appendChild(res.node);
  void viewEl.offsetWidth; viewEl.classList.add('enter');
  window.scrollTo(0, 0);
  // Topbar (mobile)
  $('#topbar-title').textContent = res.title || 'Cybersecurity';
  const back = $('#back-btn');
  back.hidden = !res.back;
  back.innerHTML = icon('back');
  back.onclick = () => { if (res.back) location.hash = res.back; };
  const actions = $('#topbar-actions');
  actions.innerHTML = '';
  if (route !== 'search') actions.appendChild(h('a.icon-btn', { href: '#/search', 'aria-label': 'Search', html: icon('search') }));
  document.title = res.title && res.title !== 'Cybersecurity' ? `${res.title} · Cybersecurity` : 'Cybersecurity';
  if (res.after) try { res.after(); } catch (e) { console.error(e); }
  // Move focus for screen readers on route change (not on first load)
  if (render.count++ > 0) $('#main').focus({ preventScroll: true });
}
render.count = 0;

function skeleton() {
  return h('div', { 'aria-busy': 'true', 'aria-label': 'Loading' },
    h('div.skeleton', { style: { height: '160px', marginBottom: '16px' } }),
    h('div.grid.cols-3', [1, 2, 3].map(() => h('div.skeleton', { style: { height: '180px' } }))));
}

/* ---------- boot ---------- */
async function boot() {
  applySettings();
  buildNav(null);
  updateSidebarFoot();
  store.subscribe(() => { updateSidebarFoot(); });
  window.addEventListener('hashchange', render);
  let curr = null;
  try { curr = await getCurriculum(); buildNav(curr); } catch (e) { console.error('[boot] curriculum', e); }
  if (!location.hash) history.replaceState(null, '', '#/home');
  await maybeOnboard();
  render();
  if (curr) checkBadges(curr, { silent: true });
}

// Hooks for native wrappers (used by js/native.js for the Android back button).
window.CyberApp = {
  go,
  /** Returns true if it navigated back inside the app, false if already on Home. */
  back() { if (parseHash().route === 'home') return false; history.length > 1 ? history.back() : go('#/home'); return true; },
};

boot();
