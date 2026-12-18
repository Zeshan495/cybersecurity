import { createPlayer, C, seeded } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'SIEM pipeline',
    build(k) {
      const srcs = [['wall', 'Firewall'], ['server', 'Servers'], ['laptop', 'Endpoints'], ['cloud', 'Cloud / SaaS']].map(([ic, n], j) => ({ n: k.node(56, 54 + j * 70, 92, 54, { icon: ic, label: n, color: C.cyan, iconSize: 18 }), y: 54 + j * 70 }));
      const col = k.node(190, 160, 90, 110, { icon: 'layers', label: 'Collect', sub: 'normalise', color: C.blue });
      const cor = k.node(320, 160, 110, 110, { icon: 'cpu', label: 'Correlate', sub: 'rules + ML', color: C.violet });
      const alert = k.node(440, 90, 88, 64, { icon: 'alert', label: 'Alert', color: C.amber, iconSize: 20 });
      const ana = k.node(500, 250, 96, 70, { icon: 'user', label: 'SOC analyst', color: C.green, iconSize: 22 });
      srcs.forEach(s => k.line(102, s.y, 145, 160, { flow: true }));
      k.line(235, 160, 265, 160, { flow: true, arrow: true });
      const toAlert = k.line(375, 140, 396, 110, { arrow: true, color: C.amber });
      const toAna = k.line(470, 122, 492, 214, { arrow: true, color: C.amber });
      const rule = k.g({});
      k.rect(150, 260, 290, 86, { rx: 10, parent: rule, fill: '#050913', stroke: C.violet });
      k.text(164, 278, 'RULE: possible account takeover', { parent: rule, cls: 'xs mono', anchor: 'start', color: C.violet });
      const r1 = k.text(164, 298, '5× failed login (VPN)', { parent: rule, cls: 'xs mono', anchor: 'start' });
      const r2 = k.text(164, 316, '+ success from new country', { parent: rule, cls: 'xs mono', anchor: 'start' });
      const r3 = k.text(164, 334, '+ within 10 min → HIGH', { parent: rule, cls: 'xs mono', anchor: 'start' });
      const rnd = seeded(11);
      const logs = Array.from({ length: 12 }, (_, j) => { const c = k.circle(0, 0, 4.5, { fill: C.cyan }); c._s = srcs[j % 4]; c._d = rnd() * 1400; c._bad = j === 1 || j === 5 || j === 9; return c; });
      return { srcs, col, cor, alert, ana, toAlert, toAna, rule, r1, r2, r3, logs };
    },
    steps: [
      { caption: 'Every system produces logs: firewall connections, logins, process launches, cloud API calls. Millions per day.' },
      { caption: 'The SIEM COLLECTS them centrally and NORMALISES different formats into common fields (user, IP, time, action).' },
      { caption: 'The CORRELATION engine links events across sources. Alone each is noise; together they reveal an attack pattern.' },
      { caption: 'A rule fires: repeated failures then a success from a new country. That looks like account takeover → HIGH alert.' },
      { caption: 'A SOC analyst triages the alert with full context and responds (disable account, reset password). Tuning reduces false positives.' },
    ],
    update(i, r, k) {
      k.show(r.rule, i >= 2);
      [r.r1, r.r2, r.r3].forEach((t, j) => { t.style.fill = i >= 3 ? C.amber : C.text; k.opacity(t, i >= 3 || j < 2 ? 1 : .4); });
      k.show([r.alert, r.toAlert], i >= 3); k.show([r.ana, r.toAna], i >= 4);
      k.hl(r.col, i === 1); k.hl(r.cor, i === 2 || i === 3); k.hl(r.alert, i === 3, C.amber); k.hl(r.ana, i === 4, C.green);
      r.srcs.forEach(s => k.hl(s.n, i === 0));
      r.logs.forEach(c => {
        const go = () => {
          k.move(c, 102, c._s.y, true); c.style.opacity = 1; c.style.fill = (i >= 2 && c._bad) ? C.amber : C.cyan;
          k.after(c._d, () => k.move(c, 190, 160, false, 700));
          if (i >= 1) k.after(c._d + 750, () => k.move(c, 320, 160, false, 600));
          k.after(c._d + (i >= 1 ? 1400 : 750), () => { c.style.opacity = 0; });
        };
        for (let t = 0; t < 9000; t += 2400) k.after(t, go);
      });
    },
  });
}
