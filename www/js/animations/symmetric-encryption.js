import { createPlayer, C } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Symmetric encryption',
    build(k) {
      const alice = k.node(56, 120, 92, 70, { icon: 'user', label: 'Alice', color: C.cyan });
      const bob = k.node(504, 120, 92, 70, { icon: 'user', label: 'Bob', color: C.cyan });
      const enc = k.node(170, 120, 96, 60, { label: 'Encrypt', sub: 'AES-256', color: C.violet });
      const dec = k.node(390, 120, 96, 60, { label: 'Decrypt', sub: 'AES-256', color: C.violet });
      k.line(102, 120, 122, 120, { arrow: true }); k.line(218, 120, 342, 120, { arrow: true, flow: true }); k.line(438, 120, 458, 120, { arrow: true });
      const keyA = k.icon('key', 170, 196, 30, { color: C.amber }); const keyB = k.icon('key', 390, 196, 30, { color: C.amber });
      k.text(170, 226, 'shared key', { cls: 'xs', color: C.amber }); k.text(390, 226, 'same key', { cls: 'xs', color: C.amber });
      const msg = k.token('HELLO BOB', { color: C.green, mono: true });
      const eve = k.node(280, 290, 150, 50, { icon: 'hacker', label: 'Eve sees: ???', color: C.red, iconSize: 20 });
      k.line(280, 140, 280, 264, { color: C.red, dash: '3 6' });
      const problem = k.g({});
      k.path('M170 240 Q280 330 390 240', { parent: problem, color: C.amber, dash: '5 5', arrow: true });
      k.text(280, 320, 'How do we share the key safely?', { parent: problem, cls: 'sm', color: C.amber });
      return { alice, bob, enc, dec, msg, eve, problem, keyA, keyB };
    },
    steps: [
      { caption: 'Symmetric encryption uses ONE secret key for both locking and unlocking. Alice and Bob must both have it.' },
      { caption: 'Alice encrypts her plaintext "HELLO BOB" with the key using a cipher like AES.' },
      { caption: 'The ciphertext travels across the network. Without the key, Eve sees only random-looking bytes.' },
      { caption: 'Bob decrypts with the SAME key and recovers the original message. It is very fast, ideal for bulk data and disks.' },
      { caption: 'The catch: key distribution. Sharing the key safely is hard, which is why asymmetric crypto is used to exchange it (e.g. in TLS).' },
    ],
    update(i, r, k) {
      const pos = [[56, 70], [170, 70], [280, 70], [504, 70], [504, 70]][i];
      const label = ['HELLO BOB', 'HELLO BOB', 'x9#Qv!7Lp', 'HELLO BOB', 'HELLO BOB'][i];
      k.setText(r.msg.label, label);
      r.msg.bg.style.stroke = i === 2 ? C.violet : C.green;
      if (i === 3) { k.setText(r.msg.label, 'x9#Qv!7Lp'); k.move(r.msg, 280, 70, true); k.after(50, () => k.move(r.msg, 390, 70, false, 900)); k.after(1000, () => { k.setText(r.msg.label, 'HELLO BOB'); r.msg.bg.style.stroke = C.green; k.move(r.msg, 504, 70, false, 800); }); }
      else if (i === 1) { k.move(r.msg, 56, 70, true); k.after(50, () => k.move(r.msg, 170, 70)); k.after(1000, () => { k.setText(r.msg.label, 'x9#Qv!7Lp'); r.msg.bg.style.stroke = C.violet; }); }
      else k.move(r.msg, pos[0], pos[1], i !== 2);
      k.hl(r.enc, i === 1); k.hl(r.dec, i === 3); k.hl(r.eve, i === 2, C.red);
      k.show(r.eve, i === 2);
      k.show(r.problem, i === 4);
      [r.keyA, r.keyB].forEach(kk => k.glow(kk, i === 1 || i === 3 || i === 4 ? C.amber : null));
    },
  });
}
