import { createPlayer, C } from './_lib.js';

const PH = [
  ['Prepare', 'clipboard', C.cyan, ['Plans, playbooks, contacts', 'Logging & backups ready', 'Practice with tabletop drills']],
  ['Detect', 'radar', C.amber, ['Alerts from SIEM / EDR / users', 'Triage: real incident?', 'Scope & severity']],
  ['Contain', 'lock', C.red, ['Isolate infected hosts', 'Disable compromised accounts', 'Preserve evidence']],
  ['Eradicate', 'bug', C.pink, ['Remove malware & backdoors', 'Patch the exploited hole', 'Reset credentials']],
  ['Recover', 'server', C.green, ['Restore from clean backups', 'Monitor closely', 'Return to normal ops']],
  ['Lessons', 'bulb', C.violet, ['Blameless post-mortem', 'Fix root causes', 'Update playbooks → Prepare']],
];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Incident response lifecycle',
    build(k) {
      const cx = 170, cy = 182, R = 122;
      k.circle(cx, cy, R, { fill: 'none', stroke: C.border, sw: 2 }).style.strokeDasharray = '4 8';
      const nodes = PH.map(([n, ic, col], j) => {
        const a = (-90 + j * 60) * Math.PI / 180;
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        const g = k.g({});
        const c = k.circle(x, y, 26, { parent: g, fill: C.surface, stroke: col, sw: 2 });
        const ico = k.icon(ic === 'clipboard' ? 'list' : ic, x, y, 20, { parent: g, color: col });
        k.text(x, y + (y > cy + 10 ? 42 : -40), n, { parent: g, cls: 'xs', weight: 700, color: col });
        return { g, c, x, y, col, ico };
      });
      const dot = k.circle(0, 0, 34, { fill: 'none', stroke: C.cyan, sw: 2.5 }); dot.style.strokeDasharray = '6 6';
      const centerT = k.text(cx, cy - 6, '', { cls: 'lg' });
      const centerS = k.text(cx, cy + 18, '', { cls: 'xs mono' });
      const card = k.g({});
      k.rect(328, 70, 216, 224, { rx: 14, parent: card, cls: 'ax-node-bg' });
      const title = k.text(344, 98, '', { parent: card, anchor: 'start', weight: 750 });
      const lines = [0, 1, 2].map(j => k.text(344, 140 + j * 38, '', { parent: card, cls: 'xs', anchor: 'start' }));
      const bul = [0, 1, 2].map(j => k.circle(336, 140 + j * 38, 3, { parent: card, fill: C.cyan }));
      k.text(436, 316, 'NIST SP 800-61 / SANS PICERL', { cls: 'xs mono' });
      return { cx, cy, R, nodes, dot, centerT, centerS, title, lines, bul };
    },
    steps: PH.map(([n, , , l]) => ({ caption: `${n.toUpperCase()}: ${l.join('; ')}.` })),
    update(i, r, k) {
      r.nodes.forEach((n, j) => { const on = j === i; n.c.style.fill = on ? `color-mix(in srgb, ${n.col} 28%, var(--surface-solid))` : C.surface; n.c.style.filter = on ? `drop-shadow(0 0 10px ${n.col})` : ''; n.ico.querySelector('g').style.stroke = on ? C.text : n.col; k.opacity(n.g, j <= i ? 1 : .5); });
      const n = r.nodes[i];
      k.move(r.dot, n.x, n.y);
      r.dot.style.stroke = n.col; r.dot.setAttribute('cx', 0); r.dot.setAttribute('cy', 0);
      k.setText(r.centerT, `${i + 1}`); r.centerT.style.fill = n.col;
      k.setText(r.centerS, `phase of 6`);
      const [name, , col, l] = PH[i];
      k.setText(r.title, name); r.title.style.fill = col;
      r.lines.forEach((t, j) => k.setText(t, l[j]));
      r.bul.forEach(b => b.style.fill = col);
    },
  });
}
