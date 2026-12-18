import { createPlayer, C, badge } from './_lib.js';

const RULES = [['1', 'ALLOW', 'TCP 443', 'any → web'], ['2', 'ALLOW', 'UDP 53', 'any → dns'], ['3', 'DENY', 'TCP 3389', 'any → any'], ['4', 'ALLOW', 'TCP 22', 'admin IP only'], ['*', 'DENY', 'ALL', 'default deny']];
const PKTS = [['TCP 443', 0, true], ['TCP 3389', 2, false], ['TCP 22 ?', 4, false], ['UDP 53', 1, true], ['UDP 9999', 4, false]];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Firewall rule matching',
    build(k) {
      k.node(52, 110, 80, 64, { icon: 'globe', label: 'Internet', color: C.text2, iconSize: 22 });
      const wall = k.node(220, 110, 70, 150, { icon: 'wall', color: C.amber, iconSize: 34 });
      k.text(220, 176, 'Firewall', { cls: 'xs', color: C.amber });
      const lan = k.node(470, 110, 120, 150, { color: C.cyan });
      k.icon('server', 470, 70, 24, { color: C.cyan }); k.text(470, 94, 'web', { cls: 'xs' });
      k.icon('server', 470, 132, 24, { color: C.cyan }); k.text(470, 156, 'dns', { cls: 'xs' });
      k.text(470, 196, 'Private network', { cls: 'xs', color: C.cyan });
      k.line(92, 110, 185, 110, { flow: true }); k.line(255, 110, 410, 110, { flow: true });
      const table = k.g({});
      k.rect(16, 230, 528, 120, { rx: 12, parent: table, cls: 'ax-node-bg' });
      const cols = [36, 70, 170, 290];
      ['#', 'ACTION', 'MATCH', 'SCOPE'].forEach((h, j) => k.text(cols[j], 246, h, { parent: table, cls: 'xs mono', anchor: 'start', color: C.text3 }));
      const rowsHl = RULES.map((row, j) => {
        const y = 266 + j * 18;
        const bg = k.rect(24, y - 9, 512, 18, { rx: 5, parent: table, fill: 'transparent' });
        row.forEach((c, q) => k.text(cols[q], y, c, { parent: table, cls: 'xs mono', anchor: 'start', color: q === 1 ? (c === 'DENY' ? C.red : C.green) : C.text }));
        return bg;
      });
      const pkt = k.token('TCP 443', { color: C.cyan, mono: true });
      const ok = badge(k, 220, 30, true), no = badge(k, 220, 30, false);
      return { wall, rowsHl, pkt, ok, no, lan };
    },
    steps: [
      { caption: 'A packet to TCP port 443 (HTTPS) arrives. The firewall checks rules top-down; rule 1 matches → ALLOW to the web server.' },
      { caption: 'TCP 3389 (Remote Desktop) from the internet hits rule 3 → DENY. Exposed RDP is a top ransomware entry point.' },
      { caption: 'SSH on port 22 is only allowed from the admin IP. This packet comes from elsewhere, so it falls to the default rule → DENY.' },
      { caption: 'UDP 53 (DNS) matches rule 2 → ALLOW. Stateful firewalls also remember connections so replies get back in.' },
      { caption: 'Anything not explicitly allowed hits "default deny". Order matters: the first matching rule wins.' },
    ],
    update(i, r, k) {
      const [label, row, allow] = PKTS[i];
      k.setText(r.pkt.label, label);
      r.pkt.bg.style.stroke = C.cyan;
      r.rowsHl.forEach(b => { b.style.fill = 'transparent'; });
      k.show([r.ok, r.no], false);
      k.opacity(r.pkt, 1);
      k.move(r.pkt, 52, 60, true);
      k.after(80, () => k.move(r.pkt, 220, 60, false, 1000));
      for (let q = 0; q <= row; q++) k.after(1100 + q * 260, () => { r.rowsHl.forEach(b => b.style.fill = 'transparent'); r.rowsHl[q].style.fill = `color-mix(in srgb, ${q === row ? (allow ? C.green : C.red) : C.text3} 22%, transparent)`; });
      const t = 1300 + row * 260;
      k.after(t, () => {
        k.show(allow ? r.ok : r.no, true);
        r.pkt.bg.style.stroke = allow ? C.green : C.red;
        if (allow) k.move(r.pkt, 382, label.startsWith('UDP') ? 132 : 70, false, 1000);
        else { k.move(r.pkt, 150, 60, false, 500); k.after(500, () => k.opacity(r.pkt, 0)); }
      });
      k.hl(r.wall, true, C.amber);
    },
  });
}
