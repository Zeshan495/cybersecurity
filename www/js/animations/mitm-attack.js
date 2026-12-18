import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Man-in-the-middle attack',
    build(k) {
      const a = k.node(60, 100, 96, 70, { icon: 'user', label: 'Alice', color: C.cyan });
      const b = k.node(500, 100, 96, 70, { icon: 'building', label: 'Bank', color: C.violet });
      const m = k.node(280, 250, 120, 70, { icon: 'hacker', label: 'Mallory', color: C.red });
      const direct = k.line(110, 100, 450, 100, { sw: 2.5, flow: true });
      const via = k.poly([[110, 116], [220, 236]], { color: C.red, sw: 2.5, flow: true, arrow: true });
      const via2 = k.poly([[340, 236], [450, 116]], { color: C.red, sw: 2.5, flow: true, arrow: true });
      const msg = k.token('Pay Bob $10', { color: C.cyan });
      const spoof = k.text(280, 306, 'ARP spoofing / rogue Wi-Fi', { cls: 'xs', color: C.red });
      const warn = k.g({});
      k.rect(150, 150, 260, 60, { rx: 12, parent: warn, fill: `color-mix(in srgb, ${C.amber} 18%, var(--surface-solid))`, stroke: C.amber, sw: 2 });
      k.text(280, 170, '⚠ Your connection is not private', { parent: warn, cls: 'sm', color: C.amber });
      k.text(280, 192, 'certificate does not match bank.com', { parent: warn, cls: 'xs' });
      const lock = k.icon('lock', 280, 72, 22, { color: C.green });
      const no = badge(k, 330, 222, false);
      return { a, b, m, direct, via, via2, msg, spoof, warn, lock, no };
    },
    steps: [
      { caption: 'Normally Alice talks directly to her bank.' },
      { caption: 'Mallory positions herself in the middle, e.g. with a rogue Wi-Fi hotspot or ARP spoofing on the local network.' },
      { caption: 'Now traffic flows through Mallory. Over plain HTTP she can read AND modify it: "Pay Bob $10" becomes "Pay Mal $1000".' },
      { caption: 'With TLS, Mallory can\'t present a valid certificate for bank.com, so the browser shows a big warning. Never click through it.' },
      { caption: 'Even if she relays traffic, it stays encrypted end-to-end. HSTS stops downgrade tricks to HTTP.' },
    ],
    update(i, r, k) {
      const inMiddle = i >= 1;
      k.show(r.direct, i === 0 || i === 4); k.show([r.via, r.via2], i >= 1 && i <= 3); k.show(r.spoof, i >= 1 && i <= 2);
      k.show(r.m, inMiddle); k.hl(r.m, i === 2, C.red);
      k.show(r.warn, i === 3); k.show(r.lock, i === 4); k.show(r.no, i === 4);
      r.direct.style.stroke = i === 4 ? C.green : C.border;
      k.show(r.msg, i === 0 || i === 2 || i === 4);
      r.msg.bg.style.stroke = C.cyan;
      if (i === 0) { k.setText(r.msg.label, 'Pay Bob $10'); k.move(r.msg, 120, 66, true); k.after(60, () => k.move(r.msg, 440, 66, false, 2000)); }
      if (i === 2) { k.setText(r.msg.label, 'Pay Bob $10'); k.move(r.msg, 120, 140, true); k.after(60, () => k.move(r.msg, 280, 200, false, 1200)); k.after(1500, () => { k.setText(r.msg.label, 'Pay Mal $1000'); r.msg.bg.style.stroke = C.red; }); k.after(2100, () => k.move(r.msg, 440, 140, false, 1200)); }
      if (i === 4) { k.setText(r.msg.label, '🔒 ▒▒▒▒▒▒'); r.msg.bg.style.stroke = C.green; k.move(r.msg, 120, 66, true); k.after(60, () => k.move(r.msg, 440, 66, false, 2000)); }
    },
  });
}
