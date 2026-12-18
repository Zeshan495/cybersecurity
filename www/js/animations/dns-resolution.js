import { createPlayer, C, panel } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'DNS resolution',
    build(k) {
      const N = {
        browser: k.node(70, 180, 110, 62, { icon: 'globe', label: 'Browser', color: C.cyan }),
        resolver: k.node(250, 180, 120, 62, { icon: 'server', label: 'Resolver', color: C.violet }),
        root: k.node(468, 62, 136, 56, { icon: 'globe', label: 'Root  ( . )', color: C.amber }),
        tld: k.node(468, 180, 136, 56, { icon: 'network', label: 'TLD  (.com)', color: C.amber }),
        auth: k.node(468, 298, 136, 56, { icon: 'db', label: 'example.com NS', color: C.green }),
      };
      const at = { browser: [70, 180], resolver: [250, 180], root: [468, 62], tld: [468, 180], auth: [468, 298] };
      const lines = { br: k.line(125, 180, 190, 180, { flow: true }), rr: k.line(310, 165, 400, 75, { flow: true }), rt: k.line(310, 180, 400, 180, { flow: true }), ra: k.line(310, 195, 400, 290, { flow: true }) };
      const tok = k.token('example.com ?', { color: C.cyan, mono: true });
      const cache = k.g({}); k.rect(196, 228, 108, 26, { rx: 8, parent: cache, fill: `color-mix(in srgb, ${C.violet} 15%, var(--surface-solid))`, stroke: C.violet }); const cacheT = k.text(250, 242, 'cache: empty', { parent: cache, cls: 'xs mono', color: C.text });
      const p = panel(k, 14, 262, 156, 90, { icon: false, lines: 2, lh: 19 });
      return { N, at, lines, tok, cacheT, p };
    },
    steps: [
      { caption: 'You type example.com. Computers need an IP address, so the browser asks its DNS resolver (often your ISP or 1.1.1.1).' },
      { caption: 'Cache miss. The resolver asks a ROOT server, which replies: "I don\'t know, but ask the .com TLD servers."' },
      { caption: 'The .com TLD server replies: "Ask example.com\'s authoritative name server."' },
      { caption: 'The AUTHORITATIVE server knows the answer: example.com → 93.184.216.34.' },
      { caption: 'The resolver returns the IP and caches it for its TTL, so the next lookup is instant. The browser can now connect.' },
      { caption: 'Risks: DNS spoofing/cache poisoning returns a fake IP. Defences: DNSSEC signs records; DoH/DoT encrypt queries.' },
    ],
    update(i, r, k) {
      const { N, at, tok } = r;
      Object.values(N).forEach(n => k.hl(n, false));
      const hi = [['browser', 'resolver'], ['resolver', 'root'], ['resolver', 'tld'], ['resolver', 'auth'], ['resolver', 'browser'], ['resolver']][i];
      hi.forEach(h => k.hl(N[h], true));
      k.show(r.lines.rr, i === 1); k.show(r.lines.rt, i === 2); k.show(r.lines.ra, i === 3); k.show(r.lines.br, i === 0 || i === 4);
      const label = ['example.com ?', 'example.com ?', 'example.com ?', 'example.com ?', '93.184.216.34', '93.184.216.34'][i];
      k.setText(tok.label, label);
      const go = (from, to, back) => { k.move(tok, at[from][0], at[from][1] - 50, true); k.after(60, () => k.move(tok, at[to][0], at[to][1] - 50, false, 1100)); if (back) k.after(1500, () => { k.setText(tok.label, back); k.move(tok, at[from][0], at[from][1] - 50, false, 1100); }); };
      if (i === 0) go('browser', 'resolver');
      if (i === 1) go('resolver', 'root', '→ ask .com');
      if (i === 2) go('resolver', 'tld', '→ ask ns1');
      if (i === 3) go('resolver', 'auth', '93.184.216.34');
      if (i === 4) go('resolver', 'browser');
      k.show(tok, i < 5);
      k.setText(r.cacheT, i >= 4 ? 'cache: TTL 3600s' : 'cache: empty');
      const pn = [
        ['Query', 'A record for example.com'], ['Root', '13 root server clusters'], ['TLD', '.com, .org, .uk ...'], ['Authoritative', 'Owns the zone records'], ['Answer', 'A 93.184.216.34'], ['Protect', 'DNSSEC  •  DoH / DoT'],
      ][i];
      r.p.set({ title: pn[0], lines: [pn[1]], color: i === 5 ? C.green : C.cyan });
    },
  });
}
