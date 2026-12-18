import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'SQL injection vs parameterized queries',
    build(k) {
      const form = k.g({});
      k.rect(16, 30, 200, 92, { rx: 12, parent: form, cls: 'ax-node-bg' });
      k.text(30, 50, 'Username', { parent: form, cls: 'xs', anchor: 'start' });
      k.rect(30, 62, 172, 30, { rx: 7, parent: form, fill: 'var(--bg)', stroke: C.border });
      const input = k.text(40, 77, '', { parent: form, cls: 'sm mono', anchor: 'start', color: C.amber });
      k.text(116, 108, 'Login form', { parent: form, cls: 'xs', color: C.text3 });
      const app = k.node(300, 76, 110, 60, { icon: 'terminal', label: 'App code', color: C.violet, iconSize: 20 });
      const db = k.node(486, 76, 100, 70, { icon: 'db', label: 'Database', color: C.cyan });
      k.line(218, 76, 244, 76, { arrow: true }); k.line(356, 76, 434, 76, { arrow: true, flow: true });
      const q = k.g({});
      k.rect(16, 150, 528, 74, { rx: 12, parent: q, fill: '#050913', stroke: C.border });
      const qtitle = k.text(30, 168, '', { parent: q, cls: 'xs mono', anchor: 'start', color: C.text3 });
      const q1 = k.text(30, 190, '', { parent: q, cls: 'sm mono', anchor: 'start', color: '#d6e2fb' });
      const q2 = k.text(30, 210, '', { parent: q, cls: 'sm mono', anchor: 'start', color: '#d6e2fb' });
      const res = k.g({});
      k.rect(16, 238, 528, 110, { rx: 12, parent: res, cls: 'ax-node-bg' });
      const rt = k.text(30, 256, 'Result', { parent: res, cls: 'xs mono', anchor: 'start', color: C.text3 });
      const rows = ['alice   | admin=0', 'bob     | admin=0', 'carol   | admin=1', 'dave    | admin=0'].map((s, j) => k.text(30, 280 + j * 19, s, { parent: res, cls: 'sm mono', anchor: 'start' }));
      const ok = badge(k, 520, 262, true), no = badge(k, 520, 262, false);
      return { input, app, db, qtitle, q1, q2, rt, rows, ok, no };
    },
    steps: [
      { caption: 'A login form sends the username to the app, which builds an SQL query by gluing strings together. Normal input works fine…' },
      { caption: '…but an attacker types input containing a quote and SQL logic. The quote ends the string early and the rest becomes CODE.' },
      { caption: 'The condition is now always true, so the database returns EVERY user. Data is exposed and login can be bypassed.' },
      { caption: 'Fix: a PARAMETERIZED query. The SQL structure is fixed, and input is sent separately as pure data, never as code.' },
      { caption: 'The same input is now just a weird username that matches nobody. Add least-privilege DB accounts and input validation too.' },
    ],
    update(i, r, k) {
      const evil = i >= 1;
      const safe = i >= 3;
      k.setText(r.input, evil ? "' OR '1'='1" : 'alice');
      k.setText(r.qtitle, safe ? '✓ parameterized (prepared statement)' : '✗ string concatenation');
      r.qtitle.style.fill = safe ? C.green : C.red;
      if (safe) { k.setText(r.q1, 'SELECT * FROM users WHERE name = ?'); k.setText(r.q2, `params: ["' OR '1'='1"]   ← data only`); r.q2.style.fill = C.green; }
      else { k.setText(r.q1, "SELECT * FROM users WHERE name = '" + (evil ? "'" : 'alice') + "'"); k.setText(r.q2, evil ? "  OR '1'='1'      ← always TRUE" : ''); r.q2.style.fill = C.red; if (evil) k.setText(r.q1, "SELECT * FROM users WHERE name = ''"); }
      const showRows = i === 0 ? [0] : i === 2 ? [0, 1, 2, 3] : i === 1 ? [] : [];
      r.rows.forEach((row, j) => { k.show(row, false); row.style.fill = i === 2 ? C.red : C.text; });
      showRows.forEach((j, s) => k.after(500 + s * 250, () => k.show(r.rows[j], true)));
      k.setText(r.rt, i === 2 ? 'Result: ALL ROWS LEAKED' : safe && i === 4 ? 'Result: 0 rows (no user named that)' : 'Result');
      r.rt.style.fill = i === 2 ? C.red : i === 4 ? C.green : C.text3;
      k.show(r.no, i === 2); k.show(r.ok, i === 0 || i === 4);
      k.hl(r.db, i === 2, C.red); k.hl(r.app, i === 3 || i === 4, C.green);
    },
  });
}
