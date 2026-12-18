import { createPlayer, C } from './_lib.js';

const LAYERS = [['Policies & training', C.text2, 'users spot phishing'], ['Perimeter', C.amber, 'firewall, email filter'], ['Network', C.blue, 'segmentation, IDS'], ['Endpoint', C.violet, 'EDR, patching'], ['Application', C.pink, 'secure code, WAF'], ['Data', C.cyan, 'encryption, backups']];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Defense in depth',
    build(k) {
      const cx = 200, cy = 182;
      const rings = LAYERS.map(([n, col], j) => {
        const rad = 160 - j * 26;
        const c = k.circle(cx, cy, rad, { fill: `color-mix(in srgb, ${col} ${6 + j * 2}%, transparent)`, stroke: col, sw: 1.5 });
        c.style.strokeOpacity = .5;
        return c;
      });
      k.icon('db', cx, cy, 26, { color: C.cyan });
      const legend = LAYERS.map(([n, col, d], j) => {
        const g = k.g({});
        const y = 48 + j * 50;
        k.circle(390, y, 7, { parent: g, fill: col });
        k.text(404, y - 6, n, { parent: g, cls: 'sm', anchor: 'start' });
        k.text(404, y + 12, d, { parent: g, cls: 'xs', anchor: 'start' });
        return g;
      });
      const atk = k.icon('hacker', 30, 40, 30, { color: C.red });
      const shots = [0, 1, 2, 3, 4].map(() => k.circle(0, 0, 7, { fill: C.red }));
      return { cx, cy, rings, legend, atk, shots };
    },
    steps: [
      { caption: 'No single control is perfect. Defense in depth stacks independent layers so one failure doesn\'t mean a breach.' },
      { caption: 'Outer layers (policies, awareness, perimeter firewalls, email filtering) stop most opportunistic attacks.' },
      { caption: 'If something slips through, network segmentation and monitoring limit where it can go and raise alerts.' },
      { caption: 'Endpoint protection and patching stop malware on devices; secure code and a WAF protect applications.' },
      { caption: 'At the core, the data itself is encrypted, access-controlled and backed up. Each attack is stopped at some layer.' },
    ],
    update(i, r, k) {
      const active = [[0, 1, 2, 3, 4, 5], [0, 1], [2], [3, 4], [5]][i];
      r.rings.forEach((c, j) => { const on = active.includes(j); c.style.strokeOpacity = on ? 1 : .35; c.style.strokeWidth = on ? 3 : 1.5; c.style.filter = on && i > 0 ? `drop-shadow(0 0 6px ${LAYERS[j][1]})` : ''; });
      r.legend.forEach((g, j) => k.opacity(g, active.includes(j) || i === 0 ? 1 : .35));
      // shots: each stops at a layer radius
      const stopAt = [0, 1, 2, 3, 5];
      r.shots.forEach((s, j) => {
        const ang = (-150 + j * 26) * Math.PI / 180;
        const r0 = 200, rr = 160 - stopAt[j] * 26 + 8;
        const show = i === 4 || (i === 1 && j < 2) || (i === 2 && j === 2) || (i === 3 && j === 3);
        k.show(s, show);
        k.move(s, r.cx + Math.cos(ang) * r0, r.cy + Math.sin(ang) * r0, true);
        s.style.fill = C.red;
        if (show) k.after(200 + j * 250, () => { k.move(s, r.cx + Math.cos(ang) * rr, r.cy + Math.sin(ang) * rr, false, 900); k.after(950, () => { s.style.fill = C.green; }); });
      });
    },
  });
}
