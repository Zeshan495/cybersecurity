import { createPlayer, C, seeded } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'DDoS attack & mitigation',
    build(k) {
      const c2 = k.node(70, 46, 110, 50, { icon: 'hacker', label: 'C2 server', color: C.red, iconSize: 20 });
      const rnd = seeded(3);
      const bots = Array.from({ length: 9 }, (_, j) => { const x = 36 + (j % 3) * 48, y = 120 + Math.floor(j / 3) * 56; return { x, y, n: k.node(x, y, 40, 40, { icon: 'bot', color: C.text3, iconSize: 22 }) }; });
      const cmd = bots.map(b => k.line(70, 72, b.x, b.y - 20, { color: C.red, dash: '2 5' }));
      const users = [k.node(200, 330, 80, 36, { icon: 'user', label: '', color: C.cyan, iconSize: 18 })];
      k.text(260, 330, 'real users', { cls: 'xs', color: C.cyan, anchor: 'start' });
      const cdn = k.node(330, 180, 84, 200, { icon: 'cloud', label: 'CDN / scrubbing', color: C.green, iconSize: 28 });
      const srv = k.node(492, 180, 92, 80, { icon: 'server', label: 'Website', color: C.cyan });
      const gaugeBg = k.rect(450, 236, 84, 12, { rx: 6, fill: 'var(--bg)', stroke: C.border });
      const gauge = k.rect(450, 236, 10, 12, { rx: 6, fill: C.green });
      const load = k.text(492, 264, 'load 8%', { cls: 'xs mono' });
      const floods = Array.from({ length: 18 }, (_, j) => { const c = k.circle(0, 0, 5, { fill: C.red }); c._b = bots[j % 9]; c._d = rnd() * 600; return c; });
      const good = [0, 1].map(() => k.circle(0, 0, 6, { fill: C.cyan }));
      const status = k.text(492, 120, '', { cls: 'sm mono' });
      return { c2, bots, cmd, cdn, srv, gauge, load, floods, good, status };
    },
    steps: [
      { caption: 'Attackers infect thousands of insecure devices (IoT cameras, routers) to build a BOTNET controlled by a C2 server.' },
      { caption: 'On command, every bot floods the target with traffic or requests at once: a Distributed Denial of Service.' },
      { caption: 'The server\'s bandwidth/CPU is exhausted. Real users time out, so AVAILABILITY is lost.' },
      { caption: 'Mitigation: a CDN or scrubbing service with huge capacity absorbs the flood and filters bad traffic (rate limits, WAF, anycast).' },
      { caption: 'Legitimate users get through to the healthy server. Plan ahead: DDoS protection, autoscaling and a response runbook.' },
    ],
    update(i, r, k) {
      const attacking = i >= 1 && i <= 4;
      const mitig = i >= 3;
      k.show(r.cmd, i <= 1);
      r.bots.forEach((b, j) => { k.hl(b.n, i >= 0, C.red); k.after(j * 90, () => b.n.ic.querySelector('g').style.stroke = C.red); });
      k.show(r.cdn, mitig);
      const loadPct = [8, 70, 100, 18, 12][i];
      r.gauge.setAttribute('width', Math.max(10, loadPct * .84));
      r.gauge.style.fill = loadPct > 80 ? C.red : loadPct > 50 ? C.amber : C.green;
      k.setText(r.load, `load ${loadPct}%`);
      k.setText(r.status, i === 2 ? '503 TIMEOUT' : i >= 3 ? 'ONLINE' : '');
      r.status.style.fill = i === 2 ? C.red : C.green;
      k.hl(r.srv, i === 2, C.red);
      if (i >= 3) k.hl(r.srv, true, C.green);
      r.floods.forEach(f => { k.show(f, attacking); k.move(f, f._b.x, f._b.y, true); f.style.opacity = attacking ? 1 : 0; });
      if (attacking) {
        const loop = () => r.floods.forEach(f => {
          k.move(f, f._b.x, f._b.y, true); f.style.opacity = 1;
          k.after(f._d, () => { k.move(f, mitig ? 300 : 450, 160 + (f._d % 40), false, 900); });
          k.after(f._d + 900, () => { f.style.opacity = 0; });
        });
        for (let t = 0; t < 12000; t += 1700) k.after(t, loop);
      }
      r.good.forEach((g, j) => { k.move(g, 200, 330, true); g.style.opacity = 1; k.after(500 + j * 900, () => k.move(g, i === 2 ? 360 : 450, i === 2 ? 260 : 200, false, 1400)); if (i === 2) k.after(2000 + j * 900, () => { g.style.opacity = .2; }); });
    },
  });
}
