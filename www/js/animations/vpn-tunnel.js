import { createPlayer, C } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'VPN: an encrypted tunnel',
    build(k) {
      const lap = k.node(60, 150, 96, 70, { icon: 'laptop', label: 'You', color: C.cyan });
      k.node(60, 260, 96, 50, { icon: 'wifi', label: 'Café Wi-Fi', color: C.amber, iconSize: 18 });
      const cloud = k.g({});
      k.icon('cloud', 280, 150, 150, { parent: cloud, color: C.border, sw: 1 });
      k.text(280, 166, 'Public internet', { parent: cloud, cls: 'xs' });
      const gw = k.node(440, 150, 90, 70, { icon: 'shield', label: 'Gateway', color: C.green, iconSize: 22 });
      const corp = k.node(520, 270, 70, 60, { icon: 'building', label: 'Office', color: C.violet, iconSize: 20 });
      k.line(108, 150, 395, 150, { sw: 2 }); k.line(470, 186, 506, 238, { arrow: true });
      const tunnel = k.rect(108, 128, 287, 44, { rx: 22, fill: `color-mix(in srgb, ${C.green} 14%, transparent)`, stroke: C.green, sw: 2.5, dash: '10 6' });
      tunnel.classList.add('ax-flow');
      const eve = k.node(200, 280, 120, 50, { icon: 'hacker', label: 'Snooper', color: C.red, iconSize: 20 });
      k.line(200, 255, 200, 176, { color: C.red, dash: '3 5' });
      const sees = k.text(200, 320, '', { cls: 'xs mono', color: C.red });
      const inner = k.token('to: intranet  data', { color: C.cyan, mono: true });
      const outer = k.g({});
      const ob = k.rect(-108, -17, 216, 34, { rx: 17, parent: outer, fill: `color-mix(in srgb, ${C.green} 22%, var(--surface-solid))`, stroke: C.green, sw: 1.6 });
      k.text(-62, 0, 'to: gateway', { parent: outer, cls: 'xs mono', color: C.green });
      k.text(42, 0, '🔒 ▒▒▒▒▒▒▒', { parent: outer, cls: 'xs mono' });
      return { lap, gw, tunnel, eve, sees, inner, outer, corp };
    },
    steps: [
      { caption: 'On public Wi-Fi, anyone on the same network (or a rogue hotspot) may watch or tamper with your traffic.' },
      { caption: 'Without a VPN, unencrypted traffic and metadata like the sites you visit are visible to the snooper.' },
      { caption: 'A VPN client builds an encrypted TUNNEL (WireGuard, IPsec or OpenVPN) to a trusted VPN gateway.' },
      { caption: 'Each original packet is encrypted and wrapped inside a new outer packet addressed to the gateway (encapsulation).' },
      { caption: 'The gateway decrypts it and forwards it to the private network. The snooper only sees encrypted bytes going to one gateway.' },
    ],
    update(i, r, k) {
      const vpn = i >= 2;
      k.show(r.tunnel, vpn);
      k.show(r.inner, i === 1 || i === 4);
      k.show(r.outer, i === 3 || i === 4);
      k.setText(r.sees, i === 1 ? 'sees: intranet, login data' : vpn ? 'sees: ▒▒▒ to gateway only' : '');
      r.sees.style.fill = vpn ? C.green : C.red;
      k.hl(r.eve, i === 1, C.red); k.hl(r.gw, vpn, C.green);
      if (i === 1) { k.move(r.inner, 110, 106, true); k.after(60, () => k.move(r.inner, 380, 106, false, 2200)); }
      if (i === 3) { k.move(r.outer, 180, 150, true); k.opacity(r.outer, 0); k.after(200, () => k.opacity(r.outer, 1)); k.after(900, () => k.move(r.outer, 300, 150, false, 1600)); }
      if (i === 4) { k.opacity(r.outer, 1); k.move(r.outer, 300, 150, true); k.move(r.inner, 440, 96, true); k.opacity(r.inner, 0); k.after(60, () => k.move(r.outer, 380, 150, false, 900)); k.after(1000, () => { k.opacity(r.outer, 0); k.opacity(r.inner, 1); }); k.after(1300, () => k.move(r.inner, 500, 220, false, 1000)); k.hl(r.corp, true, C.violet); }
      else { k.opacity(r.inner, 1); k.hl(r.corp, false); }
    },
  });
}
