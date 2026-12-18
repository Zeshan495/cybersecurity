// Small DOM helpers, toast, modal, progress ring, confetti.
import { icon } from './icons.js';

/** Hyperscript: h('div.card.pad', {onclick, attrs...}, children...) */
export function h(sel, props, ...kids) {
  const m = sel.match(/^([a-z0-9-]+)?((?:[.#][\w-]+)*)$/i);
  const tag = (m && m[1]) || 'div';
  const e = document.createElement(tag);
  if (m && m[2]) for (const part of m[2].match(/[.#][\w-]+/g) || []) {
    if (part[0] === '.') e.classList.add(part.slice(1)); else e.id = part.slice(1);
  }
  if (props && (typeof props !== 'object' || props instanceof Node || Array.isArray(props))) { kids.unshift(props); props = null; }
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'style' && typeof v === 'object') Object.entries(v).forEach(([sk, sv]) => sk.startsWith('--') ? e.style.setProperty(sk, sv) : (e.style[sk] = sv));
    else if (k === 'class') e.className += ' ' + v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  appendKids(e, kids);
  return e;
}
function appendKids(e, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false) continue;
    e.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}
export const svgIcon = (name, cls) => { const t = document.createElement('template'); t.innerHTML = icon(name, cls); return t.content.firstChild; };

export function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/** Progress ring element. pct 0..100 */
export function ring(pct, { size = 120, stroke = 10, label = '', sub = '' } = {}) {
  const r = (100 - stroke) / 2, c = 2 * Math.PI * r;
  const el = h('div.ring', { style: { '--size': size + 'px' }, role: 'img', 'aria-label': `${Math.round(pct)}% ${sub}` });
  el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--cyan)"/><stop offset="1" stop-color="var(--violet)"/></linearGradient></defs>
    <circle class="track" cx="50" cy="50" r="${r}" fill="none" stroke-width="${stroke}"/>
    <circle class="val" cx="50" cy="50" r="${r}" fill="none" stroke-width="${stroke}" stroke-dasharray="${c}" stroke-dashoffset="${c}"/></svg>
    <div class="ring-label"><b>${esc(label || Math.round(pct) + '%')}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
  requestAnimationFrame(() => requestAnimationFrame(() => { const v = el.querySelector('.val'); if (v) v.style.strokeDashoffset = c * (1 - Math.max(0, Math.min(100, pct)) / 100); }));
  return el;
}

export function bar(pct, color) {
  const b = h('div.bar', { role: 'progressbar', 'aria-valuenow': Math.round(pct), 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i'));
  if (color) b.style.setProperty('--c', color);
  requestAnimationFrame(() => requestAnimationFrame(() => b.firstChild.style.setProperty('--p', pct + '%')));
  return b;
}

export function toast(msg, iconName = 'check', ms = 2600) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const t = h('div.toast', { role: 'status' }, svgIcon(iconName), h('span', { text: msg }));
  root.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, ms);
}

/** Promise<boolean> confirm dialog. */
export function confirmModal({ title, text, ok = 'Confirm', cancel = 'Cancel', danger = false }) {
  return new Promise(resolve => {
    const prevFocus = document.activeElement;
    const close = v => { bd.remove(); document.removeEventListener('keydown', onKey); prevFocus && prevFocus.focus && prevFocus.focus(); resolve(v); };
    const okBtn = h('button.btn' + (danger ? '.danger' : '.primary'), { type: 'button', onclick: () => close(true) }, ok);
    const cancelBtn = h('button.btn.ghost', { type: 'button', onclick: () => close(false) }, cancel);
    const modal = h('div.modal.card', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'mdl-t' }, h('h2#mdl-t', { text: title }), h('p', { text: text }), h('div.row', cancelBtn, okBtn));
    const bd = h('div.modal-backdrop', { onclick: e => { if (e.target === bd) close(false); } }, modal);
    const onKey = e => {
      if (e.key === 'Escape') close(false);
      if (e.key === 'Tab') { const f = [cancelBtn, okBtn]; const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.getElementById('overlay-root').appendChild(bd);
    cancelBtn.focus();
  });
}

export function reducedMotion() {
  return document.documentElement.classList.contains('reduce-motion') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/** Celebration burst. */
export function confetti({ count = 140, duration = 2600 } = {}) {
  if (reducedMotion()) return;
  const cv = h('canvas.confetti', { 'aria-hidden': 'true' });
  document.body.appendChild(cv);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
  const ctx = cv.getContext('2d');
  const cs = getComputedStyle(document.documentElement);
  const cols = ['--cyan', '--violet', '--green', '--amber', '--pink'].map(v => cs.getPropertyValue(v).trim() || '#22d3ee');
  const P = Array.from({ length: count }, () => ({
    x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35,
    vx: (Math.random() - .5) * 18 * dpr, vy: (-Math.random() * 16 - 6) * dpr,
    w: (5 + Math.random() * 6) * dpr, h: (8 + Math.random() * 8) * dpr,
    r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3, c: cols[(Math.random() * cols.length) | 0], shape: Math.random() < .3 ? 1 : 0,
  }));
  const t0 = performance.now();
  (function frame(t) {
    const el = t - t0;
    ctx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.vy += .45 * dpr; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - el / duration); ctx.fillStyle = p.c;
      if (p.shape) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 7); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (el < duration) requestAnimationFrame(frame); else cv.remove();
  })(t0);
}

/** Fade/slide blocks in as they scroll into view. Returns disconnect fn. */
export function revealOnScroll(root) {
  const els = root.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reducedMotion()) { els.forEach(e => e.classList.add('in')); return () => {}; }
  const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  els.forEach(e => io.observe(e));
  return () => io.disconnect();
}

export function emptyState(iconName, title, text, action) {
  return h('div.empty', svgIcon(iconName), h('b', { text: title }), h('p', { text }), action ? h('div', { style: { marginTop: '18px' } }, action) : null);
}
