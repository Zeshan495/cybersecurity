// Renders lesson content blocks (see CONTRACT.md). Animation blocks are lazy-mounted when
// they approach the viewport and destroyed via the returned cleanup function.
import { h, svgIcon, esc, toast } from './ui.js';
import { inlineMd, highlight } from './markdown.js';

const CALLOUT = { tip: ['bulb', 'Tip'], warning: ['alert', 'Warning'], defense: ['shieldCheck', 'Defense'], info: ['info', 'Info'] };

export function renderBlocks(blocks, container) {
  const handles = [];
  const pending = [];
  let destroyed = false;
  let hIdx = 0;

  for (const b of blocks || []) {
    let el = null;
    try {
      switch (b.type) {
        case 'heading':
          el = h('h2.b-heading', { id: 'sec-' + (hIdx++), text: b.text || '' });
          break;
        case 'text':
          el = h('p.b-text', { html: inlineMd(b.md ?? b.text ?? '') });
          break;
        case 'list': {
          el = h(b.ordered ? 'ol.b-list' : 'ul.b-list');
          (b.items || []).forEach(it => el.appendChild(h('li', { html: inlineMd(String(it)) })));
          break;
        }
        case 'callout': {
          const v = CALLOUT[b.variant] ? b.variant : 'info';
          const [ic, def] = CALLOUT[v];
          el = h(`aside.callout.${v}`, { role: 'note' },
            h('div.c-ico', svgIcon(ic)),
            h('div.c-body', h('span.c-title', { text: b.title || def }), h('div', { html: inlineMd(b.text || b.md || '') })));
          break;
        }
        case 'code': {
          const code = String(b.code || '');
          const copy = h('button.copy', { type: 'button', 'aria-label': 'Copy code' }, svgIcon('copy'), h('span', { text: 'Copy' }));
          copy.addEventListener('click', async () => {
            const ok = await copyText(code);
            copy.classList.toggle('ok', ok);
            copy.lastChild.textContent = ok ? 'Copied' : 'Failed';
            if (ok) toast('Code copied');
            setTimeout(() => { copy.classList.remove('ok'); copy.lastChild.textContent = 'Copy'; }, 1600);
          });
          const pre = h('pre', { tabindex: '0' }, h('code', { html: highlight(code, b.lang) }));
          el = h('div.codeblock', h('div.cb-head', h('div.cb-dots', h('i'), h('i'), h('i')), h('span.cb-lang', { text: b.lang || 'text' }), copy), pre);
          break;
        }
        case 'table': {
          const t = h('table');
          if (b.headers && b.headers.length) t.appendChild(h('thead', h('tr', b.headers.map(x => h('th', { scope: 'col', html: inlineMd(String(x)) })))));
          t.appendChild(h('tbody', (b.rows || []).map(r => h('tr', r.map(c => h('td', { html: inlineMd(String(c)) }))))));
          el = h('div.table-wrap', { tabindex: '0', role: 'region', 'aria-label': 'Table' }, t);
          break;
        }
        case 'steps':
          el = h('ol.steps', (b.items || []).map((s, i) => h('li', h('span.s-num', { 'aria-hidden': 'true', text: String(i + 1).padStart(2, '0') }), h('b', { html: inlineMd(s.title || '') }), s.text ? h('p', { html: inlineMd(s.text) }) : null)));
          break;
        case 'compare': {
          const side = (d, cls, ic) => h(`div.side.${cls}`, h('h4', svgIcon(ic), h('span', { text: (d && d.title) || '' })), h('ul', ((d && d.items) || []).map(x => h('li', h('span', { html: inlineMd(String(x)) })))));
          el = h('div.compare', side(b.left, 'left', 'x'), h('div.vs', { 'aria-hidden': 'true', text: 'VS' }), side(b.right, 'right', 'check'));
          break;
        }
        case 'animation': {
          el = h('div.b-anim', { style: { minHeight: '200px' } });
          pending.push({ el, id: b.id, caption: b.caption });
          break;
        }
        default:
          console.warn('[blocks] unknown block type', b.type);
      }
    } catch (e) { console.error('[blocks] failed to render', b, e); }
    if (el) { el.classList.add('reveal'); container.appendChild(el); }
  }

  // Lazy-mount animations
  const mount = async p => {
    if (p.mounted) return; p.mounted = true;
    try {
      const { mountAnimation } = await import('./animations/index.js');
      if (destroyed) return;
      const hd = await mountAnimation(p.id, p.el, { caption: p.caption });
      if (destroyed) { hd.destroy(); return; }
      p.el.style.minHeight = '';
      handles.push(hd);
    } catch (e) {
      console.error('[animation] failed', p.id, e);
      p.el.appendChild(h('div.ax.ax-error', { text: `Animation "${p.id}" could not be loaded.` }));
    }
  };
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { io.unobserve(en.target); const p = pending.find(x => x.el === en.target); p && mount(p); } }), { rootMargin: '400px 0px' });
    pending.forEach(p => io.observe(p.el));
  } else pending.forEach(mount);

  return () => { destroyed = true; io && io.disconnect(); handles.forEach(hd => { try { hd.destroy(); } catch {} }); };
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    try {
      const ta = h('textarea', { style: { position: 'fixed', opacity: '0' } }); ta.value = text;
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch { return false; }
  }
}
export { esc };
