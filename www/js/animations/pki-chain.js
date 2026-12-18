import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'PKI certificate chain of trust',
    build(k) {
      const cert = (x, y, title, sub, col) => {
        const g = k.g({});
        const bg = k.rect(x - 92, y - 34, 184, 68, { rx: 10, parent: g, fill: `color-mix(in srgb, ${col} 10%, var(--surface-solid))`, stroke: col, sw: 1.8 });
        k.icon('award', x - 66, y, 24, { parent: g, color: col });
        k.text(x - 46, y - 10, title, { parent: g, cls: 'sm', anchor: 'start', weight: 700 });
        k.text(x - 46, y + 12, sub, { parent: g, cls: 'xs mono', anchor: 'start' });
        g.bg = bg; return g;
      };
      const root = cert(150, 60, 'Root CA', 'self-signed', C.amber);
      const inter = cert(150, 180, 'Intermediate CA', 'signed by Root', C.violet);
      const leaf = cert(150, 300, 'bank.example', 'signed by Inter.', C.cyan);
      const s1 = k.prepDraw(k.line(150, 266, 150, 216, { color: C.violet, sw: 2.5, arrow: true }));
      const s2 = k.prepDraw(k.line(150, 146, 150, 96, { color: C.amber, sw: 2.5, arrow: true }));
      const store = k.g({});
      k.rect(330, 26, 214, 82, { rx: 12, parent: store, cls: 'ax-node-bg' });
      k.icon('monitor', 352, 50, 22, { parent: store, color: C.amber });
      k.text(372, 50, 'OS / browser trust store', { parent: store, cls: 'xs', anchor: 'start', weight: 700 });
      k.text(346, 78, '~150 pre-installed root CAs', { parent: store, cls: 'xs', anchor: 'start' });
      const check = k.g({});
      k.rect(330, 130, 214, 150, { rx: 12, parent: check, cls: 'ax-node-bg' });
      k.text(346, 150, 'Browser checks', { parent: check, cls: 'sm', anchor: 'start', color: C.cyan });
      const items = ['Name matches site', 'Not expired', 'Signature valid', 'Chains to trusted root', 'Not revoked (OCSP/CRL)'].map((t, j) => ({ t: k.text(366, 176 + j * 22, t, { parent: check, cls: 'xs', anchor: 'start' }), m: k.text(350, 176 + j * 22, '', { parent: check, cls: 'xs' }) }));
      const lock = k.g({});
      k.rect(330, 296, 214, 44, { rx: 22, parent: lock, fill: `color-mix(in srgb, ${C.green} 16%, var(--surface-solid))`, stroke: C.green, sw: 2 });
      const lockT = k.text(437, 318, '🔒 https://bank.example', { parent: lock, cls: 'sm mono', color: C.green });
      const okR = badge(k, 236, 40, true);
      return { root, inter, leaf, s1, s2, store, check, items, lock, lockT, okR };
    },
    steps: [
      { caption: 'When you visit bank.example, the server sends its LEAF certificate (plus intermediates) during the TLS handshake.' },
      { caption: 'The browser checks the leaf\'s name and dates, then verifies its signature with the INTERMEDIATE CA\'s public key.' },
      { caption: 'Next it verifies the intermediate was signed by a ROOT CA. Roots are kept offline; intermediates do daily signing.' },
      { caption: 'The root is already in your device\'s trust store, so the whole chain is trusted. Padlock shown.' },
      { caption: 'If anything fails (wrong name, expired, revoked, unknown root) you get a warning. That is exactly what blocks MITM attackers.' },
    ],
    update(i, r, k) {
      const fail = i === 4;
      k.draw(r.s1, i >= 1 ? 1 : 0); k.draw(r.s2, i >= 2 ? 1 : 0);
      [[r.leaf, 0], [r.inter, 1], [r.root, 2]].forEach(([g, lvl]) => { g.style.filter = (lvl === i || (i === 3 && lvl === 2)) ? 'drop-shadow(0 0 8px var(--cyan))' : ''; });
      k.show(r.okR, i === 3); k.hl(r.store, i === 3, C.amber);
      const n = [1, 3, 4, 5, 5][i];
      r.items.forEach((it, j) => {
        const bad = fail && j === 0;
        k.setText(it.m, j < n ? (bad ? '✗' : '✓') : '');
        it.m.style.fill = bad ? C.red : C.green;
        it.t.style.fill = bad ? C.red : '';
      });
      k.show(r.lock, i >= 3);
      k.setText(r.lockT, fail ? '⚠ NET::ERR_CERT_COMMON_NAME' : '🔒 https://bank.example');
      r.lockT.style.fill = fail ? C.red : C.green;
      r.lock.querySelector('rect').style.stroke = fail ? C.red : C.green;
      r.lock.querySelector('rect').style.fill = `color-mix(in srgb, ${fail ? C.red : C.green} 16%, var(--surface-solid))`;
    },
  });
}
