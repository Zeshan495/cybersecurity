import { createPlayer, C, spread } from './_lib.js';

const STAGES = [['mail', 'Entry'], ['network', 'Spread'], ['lock', 'Encrypt'], ['money', 'Extort'], ['db', 'Recover']];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Ransomware lifecycle',
    build(k) {
      const xs = spread(5, 62, 498);
      k.line(xs[0], 310, xs[4], 310, { sw: 3 });
      const prog = k.prepDraw(k.line(xs[0], 310, xs[4], 310, { sw: 3, color: C.red }));
      const st = STAGES.map(([ic, n], j) => { const g = k.g({}); const c = k.circle(xs[j], 310, 20, { parent: g, fill: C.surface, stroke: C.border, sw: 2 }); k.icon(ic, xs[j], 310, 18, { parent: g, color: C.text2 }); k.text(xs[j], 342, n, { parent: g, cls: 'xs' }); g.c = c; return g; });
      // network scene
      const hosts = [[120, 90], [220, 70], [320, 90], [420, 70], [170, 170], [280, 180], [390, 170]].map(([x, y], j) => ({ n: k.node(x, y, 62, 44, { icon: j === 5 ? 'server' : 'laptop', color: C.cyan, iconSize: 22 }), x, y }));
      const backup = k.node(500, 190, 84, 60, { icon: 'db', label: 'Offline backup', color: C.green, iconSize: 20 });
      k.text(500, 232, 'air-gapped', { cls: 'xs', color: C.green });
      const mail = k.token('invoice.zip', { color: C.amber, icon: 'mail', x: 40, y: 40 });
      const note = k.g({});
      k.rect(160, 104, 240, 92, { rx: 12, parent: note, fill: `color-mix(in srgb, ${C.red} 22%, var(--surface-solid))`, stroke: C.red, sw: 2 });
      k.icon('skull', 190, 130, 26, { parent: note, color: C.red });
      k.text(296, 128, 'YOUR FILES ARE ENCRYPTED', { parent: note, cls: 'xs mono', color: C.red, weight: 700 });
      k.text(280, 154, 'Pay 50 BTC in 72h', { parent: note, cls: 'sm', weight: 700 });
      k.text(280, 176, '…or we leak your data', { parent: note, cls: 'xs', color: C.text2 });
      return { xs, prog, st, hosts, backup, mail, note };
    },
    steps: [
      { caption: 'ENTRY: attackers get in via a phishing attachment, stolen VPN/RDP credentials or an unpatched internet-facing server.' },
      { caption: 'SPREAD: they escalate privileges and move laterally, stealing data and hunting for backups to destroy, often for days.' },
      { caption: 'ENCRYPT: at a chosen moment, ransomware encrypts files across many machines at once.' },
      { caption: 'EXTORT: a ransom note demands payment, often with "double extortion": pay or the stolen data gets leaked.' },
      { caption: 'RECOVER: with tested, offline/immutable backups (3-2-1 rule), you rebuild cleanly instead of paying. Then close the entry hole.' },
    ],
    update(i, r, k) {
      k.draw(r.prog, i / 4);
      r.st.forEach((g, j) => { const on = j === i; g.c.style.stroke = j <= i ? (j === 4 ? C.green : C.red) : C.border; g.c.style.fill = on ? `color-mix(in srgb, ${j === 4 ? C.green : C.red} 25%, var(--surface-solid))` : C.surface; g.style.filter = on ? `drop-shadow(0 0 8px ${j === 4 ? C.green : C.red})` : ''; });
      const paint = (h, c, lock) => { k.hl(h.n, !!c, c); };
      r.hosts.forEach(h => paint(h, null));
      k.show(r.mail, i === 0);
      if (i === 0) { k.move(r.mail, 40, 30, true); k.after(80, () => k.move(r.mail, 120, 40, false, 1200)); k.after(1400, () => paint(r.hosts[0], C.red)); }
      if (i === 1) { paint(r.hosts[0], C.red); [4, 1, 5, 2].forEach((j, s) => k.after(500 + s * 500, () => paint(r.hosts[j], C.amber))); }
      if (i === 2 || i === 3) r.hosts.forEach((h, s) => { if (i === 2) k.after(s * 220, () => paint(h, C.red)); else paint(h, C.red); });
      if (i === 4) r.hosts.forEach((h, s) => k.after(s * 250, () => paint(h, C.green)));
      k.show(r.note, i === 3);
      k.hl(r.backup, i === 4, C.green);
      k.opacity(r.backup, i === 4 ? 1 : .5);
    },
  });
}
