import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Hashing & salting passwords',
    build(k) {
      const rowY = [92, 172];
      const users = rowY.map((y, j) => k.node(58, y, 92, 54, { icon: 'user', label: j ? 'Bob' : 'Ana', color: C.cyan, iconSize: 20 }));
      const pw = rowY.map(y => k.token('sunshine', { color: C.cyan, mono: true, x: 168, y }));
      const salt = rowY.map((y, j) => k.token(j ? '+ k2#P' : '+ x7Qa', { color: C.amber, mono: true, x: 262, y, w: 74 }));
      const fn = rowY.map(y => k.node(352, y, 74, 54, { label: 'hash()', sub: 'one-way', color: C.violet }));
      const out = rowY.map(y => k.token('a8f5f1…', { color: C.green, mono: true, x: 478, y, w: 116 }));
      rowY.forEach(y => { k.line(206, y, 222, y, {}); k.line(304, y, 314, y, {}); k.line(390, y, 418, y, { arrow: true }); });
      const same = k.text(478, 132, '', { cls: 'xs', color: C.red });
      const rt = k.g({});
      k.rect(150, 232, 260, 112, { rx: 12, parent: rt, cls: 'ax-node-bg' });
      k.text(280, 252, 'Rainbow table (precomputed)', { parent: rt, cls: 'xs mono', color: C.amber });
      [['123456', 'e10adc…'], ['password', '5f4dcc…'], ['sunshine', 'a8f5f1…']].forEach(([a, b], j) => { k.text(200, 276 + j * 22, a, { parent: rt, cls: 'sm mono', anchor: 'start' }); k.text(320, 276 + j * 22, b, { parent: rt, cls: 'sm mono', anchor: 'start' }); });
      const hitRow = k.rect(186, 310, 210, 22, { rx: 6, fill: 'transparent', stroke: C.red, sw: 2 });
      const ok = badge(k, 430, 300, true), bad = badge(k, 430, 300, false);
      const gauge = k.g({});
      k.text(480, 252, 'Work factor', { parent: gauge, cls: 'xs', color: C.text2 });
      [0, 1, 2, 3, 4].forEach(j => k.rect(452 + j * 12, 320 - j * 12, 9, 12 + j * 12, { rx: 2, parent: gauge, fill: C.green }));
      k.text(480, 338, 'bcrypt / Argon2', { parent: gauge, cls: 'xs mono', color: C.green });
      return { users, pw, salt, fn, out, same, rt, hitRow, ok, bad, gauge };
    },
    steps: [
      { caption: 'Never store passwords. Store a HASH: a one-way fingerprint. Same input → same output, but you can\'t reverse it.' },
      { caption: 'Problem: Ana and Bob both chose "sunshine", so their hashes are identical. Attackers spot duplicates instantly.' },
      { caption: 'Worse, attackers precompute hashes of common passwords (rainbow tables). An unsalted hash is just a lookup away.' },
      { caption: 'Fix: add a unique random SALT per user before hashing. Same password → completely different hashes.' },
      { caption: 'Salts make rainbow tables useless. Slow hashes (bcrypt, scrypt, Argon2) also make each brute-force guess expensive.' },
    ],
    update(i, r, k) {
      const salted = i >= 3;
      r.salt.forEach(s => k.show(s, salted));
      const outs = salted ? ['3c9e0b…', 'f71d2a…'] : ['a8f5f1…', 'a8f5f1…'];
      r.out.forEach((o, j) => { k.setText(o.label, outs[j]); o.bg.style.stroke = (i === 1 || i === 2) ? C.red : C.green; k.opacity(o, 0); k.after(400 + j * 200, () => k.opacity(o, 1)); });
      r.pw.forEach((p, j) => { k.show(p, j === 0 || i >= 1); k.hl(r.fn[j], true); });
      r.pw.forEach((p, j) => k.show(r.users[j], j === 0 || i >= 1));
      r.fn.forEach((f, j) => k.show(f, j === 0 || i >= 1));
      r.out.forEach((o, j) => { if (j === 1 && i === 0) k.opacity(o, 0); });
      k.setText(r.same, i === 1 ? '⚠ identical hashes' : '');
      k.show(r.rt, i === 2 || i === 4);
      k.show(r.hitRow, i === 2);
      k.show(r.bad, i === 4); k.show(r.ok, false);
      if (i === 2) k.after(700, () => k.show(r.ok, false));
      k.show(r.gauge, i === 4);
    },
  });
}
