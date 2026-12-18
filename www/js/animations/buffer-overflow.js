import { createPlayer, C, panel } from './_lib.js';

// Stack grows downward; we draw memory high→low top→bottom, buffer at bottom, writes go UP.
const SLOTS = [['return address', 'ret'], ['saved frame ptr', 'sfp'], ['canary', 'can'], ['buffer[8]', 'b2'], ['', 'b1']];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Stack buffer overflow',
    build(k) {
      const x = 56, w = 214, h = 46, y0 = 56;
      k.text(x + w / 2, 30, 'STACK FRAME', { cls: 'xs mono' });
      k.text(x - 14, y0, 'high', { cls: 'xs mono', anchor: 'end' }); k.text(x - 14, y0 + h * 4.6, 'low', { cls: 'xs mono', anchor: 'end' });
      const cells = SLOTS.map(([lbl, id], j) => {
        const g = k.g({});
        const r = k.rect(x, y0 + j * h, w, h - 4, { rx: 8, parent: g, cls: 'ax-node-bg' });
        const name = k.text(x + 12, y0 + j * h + h / 2 - 2, lbl, { parent: g, cls: 'xs', anchor: 'start', color: C.text2 });
        const val = k.text(x + w - 12, y0 + j * h + h / 2 - 2, '', { parent: g, cls: 'sm mono', anchor: 'end' });
        return { g, r, name, val, id };
      });
      const arrow = k.line(x + w + 24, y0 + h * 5 - 10, x + w + 24, y0 + 6, { color: C.amber, arrow: true, sw: 2.5 });
      const arrowT = k.text(x + w + 24, y0 - 8, 'writes', { cls: 'xs', color: C.amber });
      const input = k.text(155, 310, '', { cls: 'sm mono', color: C.amber });
      const p = panel(k, 330, 50, 214, 250, { lines: 7, lh: 22 });
      return { cells, arrow, arrowT, input, p };
    },
    steps: [
      { caption: 'When a function runs, its stack frame holds local variables (an 8-byte buffer) and, above it, the RETURN ADDRESS: where to go when the function ends.' },
      { caption: 'Normal input "HELLO" fits in the buffer. The function returns to the correct place.' },
      { caption: 'An unsafe copy (like C\'s strcpy/gets) doesn\'t check length. Long input keeps writing upward past the buffer…' },
      { caption: '…and overwrites the saved return address. On return, the CPU jumps wherever the attacker chose, a control-flow hijack.' },
      { caption: 'Stack CANARY: a secret random value sits before the return address. If it changed, the program aborts instead of jumping.' },
      { caption: 'ASLR randomises addresses and DEP/NX blocks running data as code. Best fix: bounds-checked APIs and memory-safe languages (Rust, Go).' },
    ],
    update(i, r, k) {
      const canary = i >= 4;
      const c = Object.fromEntries(r.cells.map(x => [x.id, x]));
      const set = (id, v, col) => { k.setText(c[id].val, v); c[id].val.style.fill = col || C.text; c[id].r.style.stroke = col && col !== C.text ? col : ''; };
      k.setText(c.can.name, canary ? 'canary' : '(locals)');
      k.setText(c.b2.name, 'buffer[8]'); k.setText(c.b1.name, '');
      const base = () => { set('ret', i === 5 ? '0x7f3a…(random)' : '0x401136', C.green); set('sfp', '0x7ffe…', C.text); set('can', canary ? '0x9c1e…' : '', canary ? C.violet : C.text); set('b2', '', C.text); set('b1', '', C.text); };
      base();
      k.show([r.arrow, r.arrowT], i >= 1 && i <= 4);
      k.setText(r.input, ['', 'input: "HELLO"', 'input: "AAAAAAAAAAAAAAAA…"', 'input: "AAAA…" + evil addr', 'input: "AAAA…" + evil addr', ''][i]);
      const fill = (ids, v, col, delay = 400) => ids.forEach((id, s) => k.after(delay + s * 450, () => set(id, v, col)));
      if (i === 1) fill(['b1'], 'HELLO', C.amber);
      if (i === 2) fill(['b1', 'b2', 'can', 'sfp'], 'AAAAAAAA', C.red);
      if (i === 3) { ['b1', 'b2', 'can', 'sfp'].forEach(id => set(id, 'AAAAAAAA', C.red)); k.after(400, () => set('ret', '0xdeadbeef', C.red)); }
      if (i === 4) { fill(['b1', 'b2'], 'AAAAAAAA', C.red, 300); k.after(1300, () => set('can', 'AAAAAAAA ✗', C.red)); k.after(2000, () => { k.setText(r.input, '*** stack smashing detected ***'); r.input.style.fill = C.green; }); }
      else r.input.style.fill = C.amber;
      const info = [
        { icon: 'cpu', title: 'The stack', color: C.cyan, lines: ['Each function call', 'pushes a frame:', '• local variables', '• saved frame pointer', '• return address', '', 'Writes go upward →'] },
        { icon: 'check', title: 'Fits', color: C.green, lines: ['5 bytes into an', '8-byte buffer.', '', 'Return address', 'untouched.', '', 'Program is fine.'] },
        { icon: 'alert', title: 'Overflow', color: C.amber, lines: ['No bounds check!', 'Extra bytes spill', 'into neighbouring', 'memory: locals,', 'frame pointer…', '', ''] },
        { icon: 'skull', title: 'Hijack', color: C.red, lines: ['Return address', 'overwritten.', '', 'CPU jumps to an', 'attacker-chosen', 'address → code', 'execution / crash'] },
        { icon: 'shield', title: 'Canary', color: C.violet, lines: ['Random value checked', 'before returning.', '', 'Overflow must', 'pass through it,', 'so it\'s detected', '→ abort safely.'] },
        { icon: 'shieldCheck', title: 'Mitigations', color: C.green, lines: ['• Stack canaries', '• ASLR (random addr)', '• DEP / NX bit', '• CFI', '• Safe APIs (strncpy,', '  snprintf)', '• Memory-safe langs'] },
      ][i];
      r.p.set(info);
    },
  });
}
