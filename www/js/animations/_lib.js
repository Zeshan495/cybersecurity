// ==========================================================================
// Shared animation toolkit.
//
// Every animation module does:
//   import { createPlayer } from './_lib.js';
//   export default function mount(container, opts) {
//     return createPlayer(container, opts, {
//       title, w, h,                    // viewBox size (default 560x360)
//       build(k) { ...draw...; return refs },
//       steps: [{ caption, dur? }],     // one caption per step
//       update(i, refs, k) { ... }      // set the full visual state for step i (deterministic)
//     });
//   }
// The player provides Play/Pause, Prev/Next step, restart, step scrubber, captions,
// looping, keyboard control, pause when off-screen, and prefers-reduced-motion support.
// ==========================================================================
import { ICONS, icon as uiIcon } from '../icons.js';

const NS = 'http://www.w3.org/2000/svg';
export const C = {
  cyan: 'var(--cyan)', teal: 'var(--teal)', violet: 'var(--violet)', pink: 'var(--pink)', green: 'var(--green)',
  amber: 'var(--amber)', red: 'var(--red)', blue: 'var(--blue)', text: 'var(--text)', text2: 'var(--text-2)', text3: 'var(--text-3)',
  surface: 'var(--surface-solid)', border: 'var(--border-strong)', bg: 'var(--bg)',
};

export function reducedMotion() {
  try {
    return document.documentElement.classList.contains('reduce-motion') ||
      (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch { return false; }
}

/** Create an SVG element. attrs: plain attributes; `style` may be an object; `class` string. */
export function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k === 'text') e.textContent = v;
    else e.setAttribute(k, v);
  }
  if (parent) parent.appendChild(e);
  return e;
}

function makeKit(svg) {
  const timers = new Set();
  const k = {
    svg, C, el,
    root: svg,
    g(attrs = {}, parent = svg) { return el('g', attrs, parent); },
    /** text(x, y, str, {cls, color, size, weight, anchor, parent}) */
    text(x, y, str, o = {}) {
      const t = el('text', { x, y, class: o.cls || '', style: {} }, o.parent || svg);
      if (o.color) t.style.fill = o.color;
      if (o.size) t.style.fontSize = o.size + 'px';
      if (o.weight) t.style.fontWeight = o.weight;
      if (o.anchor) t.style.textAnchor = o.anchor;
      t.textContent = str;
      return t;
    },
    rect(x, y, w, h, o = {}) {
      const r = el('rect', { x, y, width: w, height: h, rx: o.rx ?? 10, class: o.cls || '' }, o.parent || svg);
      if (o.fill) r.style.fill = o.fill;
      if (o.stroke) r.style.stroke = o.stroke;
      if (o.sw) r.style.strokeWidth = o.sw;
      if (o.opacity != null) r.style.opacity = o.opacity;
      if (o.dash) r.style.strokeDasharray = o.dash;
      return r;
    },
    circle(cx, cy, r, o = {}) {
      const c = el('circle', { cx, cy, r, class: o.cls || '' }, o.parent || svg);
      if (o.fill) c.style.fill = o.fill;
      if (o.stroke) c.style.stroke = o.stroke;
      if (o.sw) c.style.strokeWidth = o.sw;
      if (o.opacity != null) c.style.opacity = o.opacity;
      return c;
    },
    /** Line or polyline path. pts = [[x,y],...]. o.arrow adds arrowhead, o.flow animates dashes. */
    path(d, o = {}) {
      const p = el('path', { d, class: 'ax-line' + (o.flow ? ' ax-flow' : '') + (o.cls ? ' ' + o.cls : '') }, o.parent || svg);
      if (o.color) p.style.stroke = o.color;
      if (o.sw) p.style.strokeWidth = o.sw;
      if (o.dash) p.style.strokeDasharray = o.dash;
      if (o.fill) p.style.fill = o.fill;
      if (o.arrow) p.setAttribute('marker-end', `url(#${k.marker(o.color || C.border)})`);
      return p;
    },
    line(x1, y1, x2, y2, o = {}) { return k.path(`M${x1} ${y1} L${x2} ${y2}`, o); },
    poly(pts, o = {}) { return k.path('M' + pts.map(p => p.join(' ')).join(' L'), o); },
    _markers: new Map(),
    marker(color) {
      if (k._markers.has(color)) return k._markers.get(color);
      const id = 'mk' + Math.random().toString(36).slice(2, 8);
      let defs = svg.querySelector('defs') || el('defs', {}, svg);
      const m = el('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      const p = el('path', { d: 'M0 0 L10 5 L0 10 z' }, m);
      p.style.fill = color;
      k._markers.set(color, id);
      return id;
    },
    /** Icon from the shared set, centred on (cx, cy) with size s. */
    icon(name, cx, cy, s = 28, o = {}) {
      const g = el('g', { class: o.cls || '' }, o.parent || svg);
      const inner = el('g', { transform: `translate(${cx - s / 2} ${cy - s / 2}) scale(${s / 24})`, fill: 'none', 'stroke-width': o.sw || 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      inner.style.stroke = o.color || C.text;
      inner.style.color = o.color || C.text;
      inner.innerHTML = ICONS[name] || ICONS.shield;
      return g;
    },
    /** Rounded node card with optional icon, label and sub-label. Returns <g> with .bg, .label, .sub. */
    node(cx, cy, w, h, o = {}) {
      const g = el('g', { class: 'ax-node' }, o.parent || svg);
      if (o.color) g.style.setProperty('--hc', o.color);
      const bg = el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: o.rx ?? 12, class: 'ax-node-bg' }, g);
      if (o.fill) bg.style.fill = o.fill;
      if (o.stroke) bg.style.stroke = o.stroke;
      g.bg = bg;
      let ly = cy;
      if (o.icon) {
        const isz = o.iconSize || Math.min(28, h * .42);
        const iy = o.label ? cy - (o.sub ? h * .2 : h * .14) : cy;
        g.ic = k.icon(o.icon, cx, iy, isz, { parent: g, color: o.iconColor || o.color || C.text });
        ly = iy + isz / 2 + 12;
      } else if (o.sub) ly = cy - 9;
      if (o.label) g.label = k.text(cx, ly, o.label, { parent: g, cls: o.labelCls || (o.icon ? 'sm' : ''), color: o.icon ? C.text : undefined, weight: o.icon ? 650 : undefined });
      if (o.sub) g.sub = k.text(cx, ly + (o.icon ? 15 : 18), o.sub, { parent: g, cls: 'xs' });
      return g;
    },
    /** Small pill token (packet, message, key...). Created at origin; position with k.move. */
    token(label, o = {}) {
      const g = el('g', { class: 'ax-token' }, o.parent || svg);
      const w = o.w || Math.max(46, label.length * (o.mono ? 8.4 : 7.6) + 22), h = o.h || 26;
      const r = el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2 }, g);
      const col = o.color || C.cyan;
      r.style.fill = `color-mix(in srgb, ${col} 22%, var(--surface-solid))`;
      r.style.stroke = col; r.style.strokeWidth = 1.6;
      g.style.filter = `drop-shadow(0 0 6px ${col})`;
      const t = k.text(o.icon ? 9 : 0, 1, label, { parent: g, cls: 'sm' + (o.mono ? ' mono' : ''), color: C.text, weight: 700 });
      if (o.icon) k.icon(o.icon, -w / 2 + 15, 0, 14, { parent: g, color: col, sw: 2.2 });
      g.bg = r; g.label = t; g.w = w;
      k.move(g, o.x ?? 0, o.y ?? 0, true);
      return g;
    },
    /** Position an element with a CSS transform (animated via CSS transitions). */
    move(e, x, y, instant = false, ms) {
      if (!e) return;
      if (instant) { const prev = e.style.transition; e.style.transition = 'none'; e.style.transform = `translate(${x}px, ${y}px)`; e.getBoundingClientRect?.(); e.style.transition = prev; }
      else { e.style.transitionDuration = ms ? ms + 'ms' : ''; e.style.transform = `translate(${x}px, ${y}px)`; }
      e._x = x; e._y = y;
    },
    /** Scale an element around its own centre. */
    scale(e, s, x = e._x || 0, y = e._y || 0) { e.style.transformBox = 'fill-box'; e.style.transform = `translate(${x}px, ${y}px) scale(${s})`; },
    show(e, on = true) { if (!e) return; (Array.isArray(e) ? e : [e]).forEach(x => x && x.classList.toggle('ax-hide', !on)); },
    hide(e) { k.show(e, false); },
    opacity(e, v) { if (e) e.style.opacity = v; },
    /** Highlight a node (glow + coloured border). */
    hl(e, on = true, color) { if (!e) return; (Array.isArray(e) ? e : [e]).forEach(x => { if (!x) return; x.classList.toggle('ax-hl', !!on); if (color) x.style.setProperty('--hc', color); }); },
    setText(t, s) { if (t && t.textContent !== s) t.textContent = s; },
    fill(e, color) { if (e) e.style.fill = color; },
    stroke(e, color) { if (e) e.style.stroke = color; },
    cls(e, c, on) { if (e) e.classList.toggle(c, !!on); },
    /** Reveal a path by stroke drawing (0..1). Call prepDraw once after creating. */
    prepDraw(p) { const L = p.getTotalLength ? p.getTotalLength() : 300; p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = L; p._L = L; return p; },
    draw(p, f) { if (p && p._L) { p.style.strokeDashoffset = p._L * (1 - f); p.style.opacity = f > 0 ? 1 : 0; } },
    /** Run fn after ms, scoped to the current step (cleared when the step changes). */
    after(ms, fn) {
      if (reducedMotion()) { fn(); return; }
      const t = setTimeout(() => { timers.delete(t); fn(); }, ms);
      timers.add(t);
    },
    /** Move along points one leg after another; legMs per leg. */
    travel(e, pts, legMs = 700, startDelay = 0) {
      pts.forEach((p, i) => k.after(startDelay + i * legMs, () => k.move(e, p[0], p[1], false, legMs)));
    },
    clearTimers() { timers.forEach(clearTimeout); timers.clear(); },
    /** Glow filter colour helper. */
    glow(e, color) { if (e) e.style.filter = color ? `drop-shadow(0 0 8px ${color})` : ''; },
    rand: seeded(7),
  };
  return k;
}

/** Deterministic PRNG so animations look the same every loop. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

/**
 * Create the interactive player. See header comment for spec.
 */
export function createPlayer(container, opts = {}, spec) {
  const W = spec.w || 560, H = spec.h || 360;
  const steps = spec.steps || [{ caption: '' }];
  const root = document.createElement('figure');
  root.className = 'ax';
  root.tabIndex = 0;
  root.setAttribute('role', 'group');
  root.setAttribute('aria-roledescription', 'animation');
  root.setAttribute('aria-label', (spec.title || 'Animation') + '. Space to play or pause, arrow keys to step.');
  root.style.margin = '0';
  root.innerHTML = `
    <div class="ax-head"><span class="live" aria-hidden="true"></span><span class="ax-title"></span><span class="ax-count mono"></span><button class="icon-btn ax-fs" type="button" aria-label="Full screen" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
    <div class="ax-stage" style="--ax-ratio:${W} / ${H}"></div>
    <figcaption class="ax-foot">
      <div class="ax-caption"><span class="n"></span><p aria-live="polite"></p></div>
      <div class="ax-controls">
        <button class="icon-btn ax-restart" type="button" aria-label="Restart">${uiIcon('restart')}</button>
        <button class="icon-btn ax-prev" type="button" aria-label="Previous step">${uiIcon('prev')}</button>
        <button class="icon-btn ax-play" type="button" aria-label="Pause">${uiIcon('pause')}</button>
        <button class="icon-btn ax-next" type="button" aria-label="Next step">${uiIcon('next')}</button>
        <div class="ax-segs" role="tablist" aria-label="Steps"></div>
      </div>
      ${opts.caption ? `<div class="ax-caption-full"></div>` : ''}
    </figcaption>`;
  container.appendChild(root);
  root.querySelector('.ax-title').textContent = spec.title || 'Animation';
  if (opts.caption) root.querySelector('.ax-caption-full').textContent = opts.caption;
  const stage = root.querySelector('.ax-stage');
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': spec.title || 'Animation', preserveAspectRatio: 'xMidYMid meet' });
  stage.appendChild(svg);
  const capN = root.querySelector('.ax-caption .n');
  const capP = root.querySelector('.ax-caption p');
  const countEl = root.querySelector('.ax-count');
  const playBtn = root.querySelector('.ax-play');
  const segs = root.querySelector('.ax-segs');
  const segBtns = steps.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', `Step ${i + 1}`);
    b.innerHTML = '<i></i>';
    b.addEventListener('click', () => { go(i, true); });
    segs.appendChild(b);
    return b;
  });

  const k = makeKit(svg);
  let refs;
  try { refs = spec.build(k) || {}; } catch (e) { console.error('[animation build]', e); throw e; }

  let idx = -1, playing = !reducedMotion() && opts.autoplay !== false, visible = true, destroyed = false;
  let stepStart = 0, elapsed = 0, raf = 0;
  const durOf = i => steps[i].dur || Math.min(9000, Math.max(3200, (steps[i].caption || '').length * 52 + 1600));

  function render(i, instant) {
    k.clearTimers();
    if (instant) svg.classList.add('instant');
    try { spec.update(i, refs, k); } catch (e) { console.error('[animation update]', e); }
    if (instant) { svg.getBoundingClientRect(); requestAnimationFrame(() => svg.classList.remove('instant')); }
  }

  function go(i, user = false) {
    const n = steps.length;
    i = ((i % n) + n) % n;
    const instant = idx === -1 || !(i === idx + 1) ;
    idx = i;
    render(i, instant && !(idx === 0 && false));
    capN.textContent = `${i + 1}/${n}`;
    countEl.textContent = `STEP ${i + 1}/${n}`;
    capP.textContent = steps[i].caption || '';
    capP.style.animation = 'none'; capP.offsetHeight; capP.style.animation = '';
    segBtns.forEach((b, j) => { b.classList.toggle('done', j < i); b.classList.toggle('cur', j === i); b.setAttribute('aria-selected', String(j === i)); b.style.setProperty('--fill', '0%'); });
    elapsed = 0; stepStart = performance.now();
    if (user && opts.onInteract) opts.onInteract();
  }

  function setPlaying(p) {
    playing = p;
    root.classList.toggle('paused', !p);
    playBtn.innerHTML = uiIcon(p ? 'pause' : 'play');
    playBtn.setAttribute('aria-label', p ? 'Pause' : 'Play');
    stepStart = performance.now() - elapsed;
  }

  function tick(now) {
    if (destroyed) return;
    raf = requestAnimationFrame(tick);
    if (!playing || !visible || document.hidden) { stepStart = now - elapsed; return; }
    elapsed = now - stepStart;
    const d = durOf(idx);
    const b = segBtns[idx]; if (b) b.style.setProperty('--fill', Math.min(100, elapsed / d * 100) + '%');
    if (elapsed >= d) go(idx + 1);
  }

  const fsBtn = root.querySelector('.ax-fs');
  if (document.fullscreenEnabled && root.requestFullscreen) {
    fsBtn.hidden = false;
    fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement === root) document.exitFullscreen();
      else root.requestFullscreen().then(() => { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch {} }).catch(() => {});
    });
  }
  playBtn.addEventListener('click', () => setPlaying(!playing));
  root.querySelector('.ax-next').addEventListener('click', () => { setPlaying(false); go(idx + 1, true); });
  root.querySelector('.ax-prev').addEventListener('click', () => { setPlaying(false); go(idx - 1, true); });
  root.querySelector('.ax-restart').addEventListener('click', () => { go(0, true); setPlaying(true); });
  const onKey = e => {
    if (e.target !== root) return;
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); setPlaying(!playing); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); setPlaying(false); go(idx + 1, true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); setPlaying(false); go(idx - 1, true); }
  };
  root.addEventListener('keydown', onKey);

  let io;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0.2 });
    io.observe(root);
  }

  go(0);
  setPlaying(playing);
  raf = requestAnimationFrame(tick);

  return {
    el: root,
    play() { setPlaying(true); }, pause() { setPlaying(false); },
    step(i) { go(i); },
    get stepCount() { return steps.length; },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      k.clearTimers();
      io && io.disconnect();
      root.removeEventListener('keydown', onKey);
      root.remove();
    },
  };
}

/** Convenience: layout helper returning evenly spaced positions between a and b. */
export function spread(n, a, b) { return Array.from({ length: n }, (_, i) => n === 1 ? (a + b) / 2 : a + (b - a) * i / (n - 1)); }

/**
 * Info panel: rounded card with an icon, title and up to n text lines, updated per step.
 *   const p = panel(k, x, y, w, h); p.set({ icon:'lock', title:'Confidentiality', lines:['...'], color: C.cyan });
 */
export function panel(k, x, y, w, h, o = {}) {
  const g = k.g({ class: 'ax-panel' });
  const bg = k.rect(x, y, w, h, { rx: 14, parent: g, cls: 'ax-node-bg' });
  const bar = k.rect(x, y + 14, 3, h - 28, { rx: 1.5, parent: g, fill: C.cyan });
  const icoG = k.g({}, g);
  const hasIcon = o.icon !== false;
  const tx = x + (hasIcon ? 52 : 18);
  const title = k.text(tx, y + 28, '', { parent: g, anchor: 'start', weight: 750 });
  const n = o.lines || 3;
  const lines = Array.from({ length: n }, (_, i) => k.text(x + 18, y + (o.top || 62) + i * (o.lh || 21), '', { parent: g, cls: 'sm', anchor: 'start' }));
  let cur = '';
  return {
    g, bg, title, lines,
    set({ icon, title: t = '', lines: ls = [], color = C.cyan }) {
      k.setText(title, t);
      title.style.fill = color;
      bar.style.fill = color;
      bg.style.stroke = `color-mix(in srgb, ${color} 45%, transparent)`;
      if (hasIcon && icon !== cur) { icoG.innerHTML = ''; if (icon) k.icon(icon, x + 30, y + 28, 24, { parent: icoG, color }); cur = icon; }
      if (hasIcon) icoG.querySelectorAll('g').forEach(e => { e.style.stroke = color; });
      lines.forEach((l, i) => k.setText(l, ls[i] || ''));
    },
  };
}

/** A tick/cross badge at (x,y). Returns <g>; use k.show to toggle. */
export function badge(k, x, y, ok = true, r = 13) {
  const g = k.g({});
  const col = ok ? C.green : C.red;
  k.circle(x, y, r, { parent: g, fill: col });
  k.icon(ok ? 'check' : 'x', x, y, r * 1.25, { parent: g, color: '#fff', sw: 3 });
  g.style.filter = `drop-shadow(0 0 6px ${col})`;
  return g;
}
