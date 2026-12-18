import { createPlayer, C } from './_lib.js';

const LAYERS = [['Application', 'HTTP / DNS', C.cyan], ['Transport', 'TCP / UDP', C.violet], ['Network', 'IP', C.blue], ['Data Link', 'Ethernet / Wi-Fi', C.amber], ['Physical', 'bits on wire', C.green]];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Packet journey: encapsulation',
    build(k) {
      const ys = LAYERS.map((_, j) => 70 + j * 56);
      const stack = (x, title) => {
        k.text(x, 26, title, { cls: 'xs mono' });
        return LAYERS.map(([n, s, col], j) => k.node(x, ys[j], 120, 46, { label: n, sub: s, color: col }));
      };
      const L = stack(70, 'SENDER'), R = stack(490, 'RECEIVER');
      k.path('M70 322 L70 344 L490 344 L490 322', { color: C.green, sw: 2, flow: true });
      // the data unit: segments [ETH][IP][TCP][DATA][FCS]
      const unit = k.g({});
      const seg = (x, w, label, col) => { const g = k.g({}, unit); k.rect(x, -15, w, 30, { rx: 6, parent: g, fill: `color-mix(in srgb, ${col} 25%, var(--surface-solid))`, stroke: col, sw: 1.5 }); k.text(x + w / 2, 1, label, { parent: g, cls: 'xs mono', color: C.text, weight: 700 }); return g; };
      const parts = { eth: seg(-118, 36, 'ETH', C.amber), ip: seg(-80, 30, 'IP', C.blue), tcp: seg(-48, 38, 'TCP', C.violet), data: seg(-8, 70, 'DATA', C.cyan), fcs: seg(64, 34, 'FCS', C.amber) };
      const bits = k.text(0, 0, '0101 1100 1010 0011', { cls: 'sm mono halo', color: C.green });
      const name = k.text(280, 0, '', { cls: 'sm mono', color: C.text2 });
      return { L, R, ys, unit, parts, bits, name };
    },
    steps: [
      { caption: 'An app (say, a browser) creates data: an HTTP request. At the Application layer it is just DATA.' },
      { caption: 'Transport adds a TCP header: ports, sequence numbers, checksums. Now it is a SEGMENT.' },
      { caption: 'Network adds an IP header with source and destination IP addresses. Now it is a PACKET.' },
      { caption: 'Data Link wraps it in an Ethernet/Wi-Fi FRAME with MAC addresses and an error-check trailer (FCS).' },
      { caption: 'The Physical layer turns the frame into bits: electrical signals, light or radio waves.' },
      { caption: 'The receiver works upward, checking and stripping each header (decapsulation) until the app gets the original data.' },
    ],
    update(i, r, k) {
      const { parts: p } = r;
      const vis = [[0, 0, 0, 1, 0], [0, 0, 1, 1, 0], [0, 1, 1, 1, 0], [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [0, 0, 0, 1, 0]][i];
      ['eth', 'ip', 'tcp', 'data', 'fcs'].forEach((n, j) => k.show(p[n], !!vis[j]));
      r.L.forEach((n, j) => k.hl(n, i < 5 && j === Math.min(i, 4)));
      r.R.forEach(n => k.hl(n, false));
      const names = ['DATA', 'SEGMENT', 'PACKET', 'FRAME', 'BITS', 'DATA'];
      k.setText(r.name, names[i]);
      k.show(r.bits, i === 4);
      const x = 280;
      if (i < 4) { k.move(r.unit, x, r.ys[i]); k.move(r.name, 0, r.ys[i] + 30); k.show(r.unit, true); }
      if (i === 4) { k.show(r.unit, false); k.move(r.bits, 150, 344, true); k.after(50, () => k.move(r.bits, 420, 344, false, 2400)); k.move(r.name, 0, 320); }
      if (i === 5) {
        k.show(r.unit, true);
        ['eth', 'ip', 'tcp', 'fcs'].forEach(n => k.show(p[n], true));
        k.move(r.unit, x, r.ys[3], true); k.move(r.name, 0, r.ys[3] + 30, true);
        k.setText(r.name, 'FRAME');
        const seq = [['eth', 3], ['ip', 2], ['tcp', 1]];
        k.hl(r.R[3], true);
        seq.forEach(([n, lay], j) => k.after(700 + j * 900, () => {
          k.show(p[n], false); if (n === 'eth') k.show(p.fcs, false);
          k.move(r.unit, x, r.ys[lay - 1 + 0] - 0); k.move(r.name, 0, r.ys[lay - 1] + 30);
          k.setText(r.name, ['DATA', 'SEGMENT', 'PACKET'][lay - 1]);
          r.R.forEach((m, q) => k.hl(m, q === lay - 1));
          if (lay === 1) k.after(900, () => { k.move(r.unit, x, r.ys[0]); k.move(r.name, 0, r.ys[0] + 30); k.setText(r.name, 'DATA ✓'); });
        }));
      }
    },
  });
}
