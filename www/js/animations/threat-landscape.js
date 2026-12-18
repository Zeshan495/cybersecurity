import { createPlayer, C, spread } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Threat landscape',
    build(k) {
      const cols = [80, 280, 480];
      ['ATTACKERS', 'ATTACK VECTORS', 'ASSETS'].forEach((t, i) => k.text(cols[i], 26, t, { cls: 'xs mono' }));
      const mk = (items, x, color) => spread(items.length, 72, 318).map((y, j) => ({ n: k.node(x, y, 136, 48, { icon: items[j][0], label: items[j][1], color, iconSize: 18 }), x, y }));
      const att = mk([['hacker', 'Cybercriminal'], ['user', 'Insider'], ['building', 'Nation-state'], ['bug', 'Hacktivist']], cols[0], C.red);
      const vec = mk([['mail', 'Phishing'], ['bug', 'Malware'], ['alert', 'Unpatched vuln'], ['key', 'Weak password']], cols[1], C.amber);
      const ast = mk([['db', 'Customer data'], ['money', 'Money'], ['server', 'Services'], ['star', 'Reputation']], cols[2], C.cyan);
      const links = [];
      const link = (a, b, col) => { const p = k.line(a.x + 68, a.y, b.x - 68, b.y, { color: col, sw: 2.5, flow: true, arrow: true }); links.push(p); return p; };
      const L = [link(att[0], vec[0], C.red), link(vec[0], ast[0], C.red), link(att[2], vec[2], C.violet), link(vec[2], ast[2], C.violet), link(att[1], vec[3], C.amber), link(vec[3], ast[1], C.amber)];
      const wall = k.g({});
      k.rect(371, 54, 14, 284, { rx: 7, parent: wall, fill: `color-mix(in srgb, ${C.green} 30%, transparent)`, stroke: C.green, sw: 2 });
      k.icon('shieldCheck', 378, 40, 22, { parent: wall, color: C.green });
      k.text(378, 350, 'Defences', { parent: wall, cls: 'xs', color: C.green });
      return { att, vec, ast, L, wall };
    },
    steps: [
      { caption: 'Threat actors differ in motive and skill: criminals want money, insiders may have grudges, nation-states want secrets, hacktivists want attention.' },
      { caption: 'They reach targets through attack vectors. Phishing, malware, unpatched software and weak passwords cause most real breaches.' },
      { caption: 'Example: a criminal sends phishing emails to steal logins, then exfiltrates customer data.' },
      { caption: 'A nation-state exploits an unpatched server to disrupt services; an insider abuses a weak shared password to move money.' },
      { caption: 'Defenders map these paths (threat modelling) and place controls on the vectors: awareness training, patching, MFA and monitoring.' },
    ],
    update(i, r, k) {
      const all = [...r.att, ...r.vec, ...r.ast];
      all.forEach(n => { k.opacity(n.n, 1); k.hl(n.n, false); });
      k.show(r.vec.map(n => n.n), i >= 1); k.show(r.ast.map(n => n.n), i >= 1);
      r.L.forEach((p, j) => k.show(p, (i === 2 && j < 2) || (i === 3 && j >= 2) || i === 4));
      if (i === 0) k.hl(r.att.map(n => n.n), true);
      if (i === 1) k.hl(r.vec.map(n => n.n), true);
      if (i === 2) { k.hl([r.att[0].n, r.vec[0].n, r.ast[0].n], true); [r.att[1], r.att[2], r.att[3], r.vec[1], r.vec[2], r.vec[3], r.ast[1], r.ast[2], r.ast[3]].forEach(n => k.opacity(n.n, .35)); }
      if (i === 3) { k.hl([r.att[2].n, r.vec[2].n, r.ast[2].n, r.att[1].n, r.vec[3].n, r.ast[1].n], true); [r.att[0], r.att[3], r.vec[0], r.vec[1], r.ast[0], r.ast[3]].forEach(n => k.opacity(n.n, .35)); }
      k.show(r.wall, i === 4);
      r.L.forEach(p => p.style.opacity = i === 4 ? .35 : '');
      if (i === 4) k.hl(r.ast.map(n => n.n), true, C.green);
    },
  });
}
