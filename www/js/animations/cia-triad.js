import { createPlayer, panel, C } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'The CIA Triad',
    build(k) {
      const P = { c: [160, 62], i: [52, 290], a: [268, 290] };
      const sides = {
        ci: k.line(...P.c, ...P.i, { sw: 3 }), ia: k.line(...P.i, ...P.a, { sw: 3 }), ac: k.line(...P.a, ...P.c, { sw: 3 }),
      };
      const shield = k.icon('shieldCheck', 160, 210, 64, { color: C.text3 });
      const centerLbl = k.text(160, 258, 'Security', { cls: 'xs mono' });
      const v = {};
      const defs = { c: ['C', 'Confidentiality', C.cyan, 'lock'], i: ['I', 'Integrity', C.violet, 'fingerprint'], a: ['A', 'Availability', C.green, 'server'] };
      for (const [key, [letter, name, col]] of Object.entries(defs)) {
        const [x, y] = P[key];
        const g = k.g({});
        const ring = k.circle(x, y, 30, { parent: g, fill: C.surface, stroke: C.border, sw: 2 });
        const t = k.text(x, y + 1, letter, { parent: g, cls: 'lg', color: C.text3 });
        const lbl = k.text(x, key === 'c' ? y - 46 : y + 50, name, { parent: g, cls: 'sm' });
        v[key] = { g, ring, t, lbl, col };
      }
      const p = panel(k, 322, 70, 222, 220, { lines: 5 });
      return { P, sides, shield, centerLbl, v, p };
    },
    steps: [
      { caption: 'Every security control protects at least one of three goals: Confidentiality, Integrity and Availability, the CIA triad.' },
      { caption: 'Confidentiality: only authorised people can read the data. Encryption and access control keep secrets secret.' },
      { caption: 'Integrity: data is not altered without detection. Hashes, digital signatures and change logs prove nothing was tampered with.' },
      { caption: 'Availability: systems and data are there when needed. Backups, redundancy and DDoS protection keep services running.' },
      { caption: 'A strong design balances all three. Too much lockdown hurts availability; too little hurts confidentiality.' },
    ],
    update(i, r, k) {
      const on = { c: i === 1 || i === 4, i: i === 2 || i === 4, a: i === 3 || i === 4 };
      for (const [key, n] of Object.entries(r.v)) {
        n.ring.style.stroke = on[key] ? n.col : C.border;
        n.ring.style.fill = on[key] ? `color-mix(in srgb, ${n.col} 18%, var(--surface-solid))` : C.surface;
        n.t.style.fill = on[key] ? n.col : C.text3;
        n.g.style.filter = on[key] ? `drop-shadow(0 0 10px ${n.col})` : '';
      }
      const sc = (a, b) => on[a] && on[b];
      r.sides.ci.style.stroke = sc('c', 'i') ? C.cyan : C.border;
      r.sides.ia.style.stroke = sc('i', 'a') ? C.violet : C.border;
      r.sides.ac.style.stroke = sc('a', 'c') ? C.green : C.border;
      r.shield.querySelector('g').style.stroke = i === 4 ? C.cyan : C.text3;
      k.glow(r.shield, i === 4 ? C.cyan : null);
      const content = [
        { icon: 'shield', title: 'CIA Triad', color: C.cyan, lines: ['C  Confidentiality', 'I   Integrity', 'A  Availability', '', 'The core goals of security'] },
        { icon: 'lock', title: 'Confidentiality', color: C.cyan, lines: ['Who can SEE it?', '• Encryption (AES, TLS)', '• Access control / MFA', '• Least privilege', 'Breach: data leak'] },
        { icon: 'fingerprint', title: 'Integrity', color: C.violet, lines: ['Is it UNCHANGED?', '• Hashes (SHA-256)', '• Digital signatures', '• Version control, logs', 'Breach: tampering'] },
        { icon: 'server', title: 'Availability', color: C.green, lines: ['Can we USE it?', '• Backups & redundancy', '• Patching, monitoring', '• DDoS protection', 'Breach: outage'] },
        { icon: 'shieldCheck', title: 'Balanced', color: C.amber, lines: ['Protect all three', 'according to risk.', '', 'Bank: integrity++', 'Hospital: availability++'] },
      ][i];
      r.p.set(content);
    },
  });
}
