import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'TCP three-way handshake',
    build(k) {
      const cx = 100, sx = 460;
      k.node(cx, 46, 130, 52, { icon: 'laptop', label: 'Client', color: C.cyan });
      k.node(sx, 46, 130, 52, { icon: 'server', label: 'Server :443', color: C.violet });
      k.line(cx, 76, cx, 340, { dash: '4 6' }); k.line(sx, 76, sx, 340, { dash: '4 6' });
      const cState = k.text(cx, 100, 'CLOSED', { cls: 'xs mono' }); const sState = k.text(sx, 100, 'LISTEN', { cls: 'xs mono' });
      const arrows = [[cx, 130, sx, 170, C.cyan], [sx, 180, cx, 220, C.violet], [cx, 230, sx, 270, C.cyan]].map(([a, b, c, d, col]) => k.prepDraw(k.line(a, b, c, d, { color: col, sw: 2.5, arrow: true })));
      const toks = [k.token('SYN  seq=100', { color: C.cyan, mono: true }), k.token('SYN-ACK  seq=300 ack=101', { color: C.violet, mono: true }), k.token('ACK  ack=301', { color: C.cyan, mono: true })];
      const est = k.g({});
      k.rect(160, 292, 240, 40, { rx: 20, parent: est, fill: `color-mix(in srgb, ${C.green} 18%, var(--surface-solid))`, stroke: C.green, sw: 2 });
      k.text(280, 313, 'ESTABLISHED: data flows', { parent: est, cls: 'sm', color: C.green, weight: 700 });
      const data = [0, 1, 2].map(() => k.token('data', { color: C.green, w: 50, h: 20 }));
      return { cx, sx, cState, sState, arrows, toks, est, data };
    },
    steps: [
      { caption: 'Before any data moves, TCP sets up a reliable connection. The server is LISTENing on a port (443 for HTTPS).' },
      { caption: '① SYN: the client asks to connect and sends its starting sequence number (seq=100).' },
      { caption: '② SYN-ACK: the server agrees, acknowledges 101 (next expected byte) and sends its own sequence number (seq=300).' },
      { caption: '③ ACK: the client acknowledges 301. Both sides now agree on sequence numbers, so lost or out-of-order data can be detected.' },
      { caption: 'The connection is ESTABLISHED and data flows. Security note: a SYN flood sends many SYNs and never ACKs; SYN cookies defend against it.' },
    ],
    update(i, r, k) {
      const mid = [[280, 150], [280, 200], [280, 250]];
      r.arrows.forEach((a, j) => k.draw(a, i > j ? 1 : 0));
      r.toks.forEach((t, j) => { k.show(t, i > j); k.move(t, mid[j][0], mid[j][1] - 16, true); });
      if (i >= 1 && i <= 3) { const j = i - 1; k.opacity(r.toks[j], 0); k.move(r.toks[j], j === 1 ? 400 : 160, mid[j][1] - 16, true); k.after(30, () => { k.opacity(r.toks[j], 1); k.move(r.toks[j], mid[j][0], mid[j][1] - 16); }); }
      k.setText(r.cState, ['CLOSED', 'SYN-SENT', 'SYN-SENT', 'ESTABLISHED', 'ESTABLISHED'][i]);
      k.setText(r.sState, ['LISTEN', 'SYN-RECEIVED', 'SYN-RECEIVED', 'ESTABLISHED', 'ESTABLISHED'][i]);
      r.cState.style.fill = i >= 3 ? C.green : ''; r.sState.style.fill = i >= 3 ? C.green : '';
      k.show(r.est, i === 4);
      r.data.forEach((d, j) => { k.show(d, i === 4); k.move(d, r.cx + 20, 312, true); if (i === 4) k.after(300 + j * 600, () => k.move(d, r.sx - 20, 312, false, 1600)); });
      r.data.forEach(d => k.opacity(d, i === 4 ? 1 : 0));
      if (i === 4) r.data.forEach(d => k.opacity(d, 0)), r.data.forEach((d, j) => k.after(300 + j * 600, () => k.opacity(d, 1)));
    },
  });
}
