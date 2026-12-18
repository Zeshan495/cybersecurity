import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Zero Trust access',
    build(k) {
      const u1 = k.node(70, 90, 124, 64, { icon: 'user', label: 'Ana + laptop', color: C.cyan, iconSize: 22 });
      const u2 = k.node(70, 250, 124, 64, { icon: 'phone', label: 'Unknown device', color: C.red, iconSize: 22 });
      const pe = k.node(270, 170, 140, 210, { color: C.violet });
      k.icon('shield', 270, 92, 30, { color: C.violet });
      k.text(270, 122, 'Policy engine', { cls: 'sm', color: C.violet });
      const checks = ['Identity (MFA)', 'Device health', 'Context / risk', 'Least privilege'].map((t, j) => {
        const y = 152 + j * 40;
        const g = k.g({});
        const bx = k.rect(206, y - 14, 128, 28, { rx: 8, parent: g, fill: 'var(--bg)', stroke: C.border });
        k.text(216, y, t, { parent: g, cls: 'xs', anchor: 'start' });
        const mark = k.text(326, y, '', { parent: g, cls: 'sm', anchor: 'end' });
        return { g, bx, mark };
      });
      const apps = [['HR app', 70], ['Payroll', 170], ['Source code', 270]].map(([n, y]) => k.node(490, y, 104, 54, { icon: 'server', label: n, color: C.green, iconSize: 18 }));
      const req = k.token('request', { color: C.cyan });
      const grant = k.line(342, 160, 436, 78, { color: C.green, arrow: true, sw: 2.5 });
      const no = badge(k, 360, 260, false), ok = badge(k, 360, 120, true);
      const motto = k.text(280, 344, 'Never trust, always verify. Every request, every time.', { cls: 'xs', color: C.violet });
      return { u1, u2, pe, checks, apps, req, grant, no, ok, motto };
    },
    steps: [
      { caption: 'Old model: inside the network = trusted. Zero Trust assumes breach. Location grants nothing, and every request is checked.' },
      { caption: 'Ana requests the HR app. The policy engine verifies her identity with strong MFA…' },
      { caption: '…checks her device is managed, patched and encrypted, and evaluates context: usual location, normal time, low risk.' },
      { caption: 'Access is granted ONLY to the HR app (least privilege), not the whole network, and is re-evaluated continuously.' },
      { caption: 'A request from an unknown, unhealthy device fails the checks and is denied, even with a valid password.' },
    ],
    update(i, r, k) {
      const bad = i === 4;
      const from = bad ? [64, 250] : [64, 90];
      k.hl(r.u1, !bad && i >= 1); k.hl(r.u2, bad, C.red);
      k.show(r.req, i >= 1);
      r.req.bg.style.stroke = bad ? C.red : C.cyan;
      if (i === 1 || i === 4) { k.move(r.req, from[0] + 40, from[1] - 46, true); k.after(60, () => k.move(r.req, 270, 60, false, 1000)); }
      else k.move(r.req, 270, 60, true);
      const res = bad ? ['✓', '✗', '✗', '–'] : ['✓', '✓', '✓', '✓'];
      const shown = [0, 1, 2, 4, 4][i];
      r.checks.forEach((c, j) => { k.setText(c.mark, ''); c.bx.style.stroke = C.border; });
      const reveal = (j, delay) => k.after(delay, () => { const m = res[j]; k.setText(r.checks[j].mark, m); r.checks[j].mark.style.fill = m === '✓' ? C.green : m === '✗' ? C.red : C.text3; r.checks[j].bx.style.stroke = m === '✓' ? C.green : m === '✗' ? C.red : C.border; });
      if (i === 1) reveal(0, 1200);
      if (i === 2) { reveal(0, 0); reveal(1, 500); reveal(2, 1100); }
      if (i === 3) [0, 1, 2, 3].forEach(j => reveal(j, j === 3 ? 400 : 0));
      if (i === 4) [0, 1, 2, 3].forEach(j => reveal(j, 1200 + j * 400));
      k.show(r.grant, i === 3); k.show(r.ok, i === 3); k.show(r.no, false);
      if (bad) k.after(2900, () => k.show(r.no, true));
      r.apps.forEach((a, j) => { k.hl(a, i === 3 && j === 0, C.green); k.opacity(a, i === 3 && j > 0 ? .35 : 1); });
      k.show(r.motto, i === 0 || i === 4);
      k.show(r.u2, i === 4 || i === 0);
    },
  });
}
