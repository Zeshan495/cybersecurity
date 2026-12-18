import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'TLS 1.3 handshake',
    build(k) {
      const cx = 90, sx = 470;
      const cl = k.node(cx, 42, 124, 50, { icon: 'laptop', label: 'Browser', color: C.cyan, iconSize: 20 });
      const sv = k.node(sx, 42, 124, 50, { icon: 'server', label: 'bank.example', color: C.violet, iconSize: 20 });
      k.line(cx, 68, cx, 344, { dash: '4 6' }); k.line(sx, 68, sx, 344, { dash: '4 6' });
      const rows = [96, 146, 196, 246];
      const arrows = [[cx, rows[0], sx, rows[0] + 18, C.cyan], [sx, rows[1], cx, rows[1] + 18, C.violet], [cx, rows[3], sx, rows[3] + 18, C.cyan]].map(([a, b, c, d, col]) => k.prepDraw(k.line(a, b, c, d, { color: col, sw: 2.5, arrow: true })));
      const labels = [k.text(280, rows[0] - 4, 'ClientHello: ciphers + key share', { cls: 'sm mono', color: C.cyan }), k.text(280, rows[1] - 4, 'ServerHello + Certificate + key share', { cls: 'sm mono', color: C.violet }), k.text(280, rows[3] - 4, 'Finished (encrypted)', { cls: 'sm mono', color: C.cyan })];
      const cert = k.g({});
      k.rect(cx - 72, 176, 144, 46, { rx: 8, parent: cert, fill: `color-mix(in srgb, ${C.violet} 16%, var(--surface-solid))`, stroke: C.violet });
      k.text(cx, 192, 'cert: bank.example', { parent: cert, cls: 'xs mono' });
      k.text(cx, 208, 'signed by CA ✓', { parent: cert, cls: 'xs mono', color: C.green });
      const keysC = k.icon('key', cx + 96, 196, 24, { color: C.amber }), keysS = k.icon('key', sx - 96, 196, 24, { color: C.amber });
      const derive = k.text(280, 236, 'both derive the same session keys (ECDHE)', { cls: 'xs', color: C.amber });
      const tunnel = k.rect(cx, 290, sx - cx, 40, { rx: 20, fill: `color-mix(in srgb, ${C.green} 14%, transparent)`, stroke: C.green, sw: 2 });
      const lock = k.icon('lock', 280, 310, 20, { color: C.green });
      const data = [0, 1, 2].map(() => k.token('▒▒▒', { color: C.green, w: 44, h: 18 }));
      return { cx, sx, arrows, labels, cert, keysC, keysS, derive, tunnel, lock, data, cl, sv };
    },
    steps: [
      { caption: 'ClientHello: the browser lists supported cipher suites, a random value and its half of a key exchange (ephemeral Diffie-Hellman).' },
      { caption: 'ServerHello: the server picks a cipher, sends its key share and its CERTIFICATE proving it really is bank.example.' },
      { caption: 'The browser verifies the certificate: valid dates, correct hostname, signed by a trusted Certificate Authority.' },
      { caption: 'Each side combines the key shares to derive the same session keys, without ever sending them over the wire.' },
      { caption: 'Finished messages confirm nothing was tampered with. All application data now flows encrypted and integrity-protected.' },
    ],
    update(i, r, k) {
      r.arrows.forEach((a, j) => k.draw(a, (j === 0 && i >= 0) || (j === 1 && i >= 1) || (j === 2 && i >= 4) ? 1 : 0));
      if (i === 0) { k.draw(r.arrows[0], 0); k.after(60, () => k.draw(r.arrows[0], 1)); }
      r.labels.forEach((l, j) => k.show(l, (j === 0) || (j === 1 && i >= 1) || (j === 2 && i >= 4)));
      k.show(r.cert, i >= 2); k.hl(r.cl, i === 2, C.green);
      k.show([r.keysC, r.keysS], i >= 3); k.show(r.derive, i === 3);
      [r.keysC, r.keysS].forEach(x => k.glow(x, i === 3 ? C.amber : null));
      k.show([r.tunnel, r.lock], i >= 4);
      r.data.forEach((d, j) => { k.show(d, i === 4); k.move(d, r.cx + 30, 310, true); if (i === 4) k.after(800 + j * 500, () => k.move(d, r.sx - 30, 310, false, 1500)); });
    },
  });
}
