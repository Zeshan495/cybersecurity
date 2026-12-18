import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Asymmetric (public-key) encryption',
    build(k) {
      const alice = k.node(70, 100, 100, 70, { icon: 'user', label: 'Alice', color: C.cyan });
      const bob = k.node(490, 100, 100, 70, { icon: 'user', label: 'Bob', color: C.violet });
      const eve = k.node(280, 300, 130, 50, { icon: 'hacker', label: 'Eve', color: C.red, iconSize: 20 });
      const pub = k.token('Public key', { color: C.green, icon: 'key' });
      const priv = k.token('Private key', { color: C.pink, icon: 'key' });
      const msg = k.token('Hi Bob', { color: C.cyan, mono: true });
      const sig = k.token('signature ✎', { color: C.amber });
      const ok = badge(k, 70, 180, true); const no = badge(k, 350, 300, false);
      const note = k.text(280, 30, '', { cls: 'sm', color: C.text2 });
      const vault = k.rect(436, 186, 108, 40, { rx: 10, dash: '4 4', stroke: C.pink, fill: 'transparent' });
      const vt = k.text(490, 240, 'never shared', { cls: 'xs', color: C.pink });
      return { alice, bob, eve, pub, priv, msg, sig, ok, no, note, vault, vt };
    },
    steps: [
      { caption: 'Bob generates a KEY PAIR: a public key he can share with anyone, and a private key he never reveals.' },
      { caption: 'Bob publishes his public key. Alice (and even Eve) can get a copy. That is fine by design.' },
      { caption: 'Alice encrypts "Hi Bob" with Bob\'s PUBLIC key. Once locked, only the matching private key can unlock it.' },
      { caption: 'Eve has the public key too, but it cannot decrypt. Bob uses his PRIVATE key to read the message.' },
      { caption: 'Signing reverses the roles: Bob signs with his private key, and anyone verifies with his public key, proving authorship and integrity.' },
    ],
    update(i, r, k) {
      k.setText(r.note, ['RSA / ECC key pair', 'Public key → share freely', 'Encrypt with PUBLIC', 'Decrypt with PRIVATE', 'Sign with PRIVATE, verify with PUBLIC'][i]);
      k.move(r.priv, 490, 206, i === 0 ? false : true);
      k.show([r.vault, r.vt], true);
      k.show(r.pub, true);
      if (i === 0) { k.move(r.pub, 490, 166, true); }
      else if (i === 1) { k.move(r.pub, 490, 166, true); k.after(60, () => k.move(r.pub, 70, 166, false, 1400)); }
      else k.move(r.pub, 70, 166, true);
      k.show(r.msg, i === 2 || i === 3);
      if (i === 2) { k.setText(r.msg.label, 'Hi Bob'); k.move(r.msg, 70, 230, true); k.after(900, () => { k.setText(r.msg.label, '🔒 7f2a…c9'); r.msg.bg.style.stroke = C.green; }); k.after(1700, () => k.move(r.msg, 280, 230, false, 1100)); }
      if (i === 3) { k.setText(r.msg.label, '🔒 7f2a…c9'); k.move(r.msg, 280, 230, true); k.after(1200, () => k.move(r.msg, 490, 270, false, 1100)); k.after(2400, () => { k.setText(r.msg.label, 'Hi Bob'); r.msg.bg.style.stroke = C.cyan; }); }
      if (i === 2) r.msg.bg.style.stroke = C.cyan;
      k.show(r.eve, i >= 1 && i <= 3); k.hl(r.eve, i === 3, C.red);
      k.show(r.no, i === 3);
      k.show(r.sig, i === 4);
      if (i === 4) { k.move(r.sig, 490, 270, true); k.after(900, () => k.move(r.sig, 70, 230, false, 1400)); }
      k.show(r.ok, false);
      if (i === 4) k.after(2400, () => k.show(r.ok, true));
      k.hl(r.bob, i === 0 || i === 3 || i === 4); k.hl(r.alice, i === 2);
    },
  });
}
