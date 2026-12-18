import { createPlayer, C, panel, spread } from './_lib.js';

const ST = [
  ['Recon', 'target', 'Research staff, tech, exposed services', 'Limit public info; monitor scans', 'TA0043 Reconnaissance'],
  ['Weaponize', 'bug', 'Build a malicious doc or exploit', 'Threat intel on attacker tooling', 'TA0042 Resource Dev.'],
  ['Deliver', 'mail', 'Phishing email, malicious link, USB', 'Email filtering, user training', 'TA0001 Initial Access'],
  ['Exploit', 'alert', 'Code runs via a vuln or user click', 'Patching, app hardening, EDR', 'TA0002 Execution'],
  ['Install', 'file', 'Malware persists on the host', 'Allow-listing, EDR, least privilege', 'TA0003 Persistence'],
  ['C2', 'radar', 'Implant beacons to attacker server', 'Egress filtering, DNS monitoring', 'TA0011 Command & Control'],
  ['Actions', 'db', 'Steal, encrypt or destroy data', 'DLP, segmentation, backups', 'TA0010 Exfiltration / Impact'],
];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Cyber Kill Chain + MITRE ATT&CK',
    build(k) {
      const xs = spread(7, 42, 518);
      const chev = ST.map(([n, ic], j) => {
        const g = k.g({});
        const x = xs[j] - 36, y = 40, w = 72, h = 74;
        const p = k.path(`M${x} ${y} L${x + w - 8} ${y} L${x + w + 6} ${y + h / 2} L${x + w - 8} ${y + h} L${x} ${y + h} L${x + 12} ${y + h / 2} Z`, { parent: g, fill: C.surface, color: C.border, sw: 1.5 });
        k.icon(ic, xs[j] + 3, y + 26, 20, { parent: g, color: C.text2 });
        k.text(xs[j] + 3, y + 54, n, { parent: g, cls: 'xs', color: C.text });
        g.p = p; return g;
      });
      const brk = k.g({});
      const p = panel(k, 16, 140, 528, 206, { lines: 6, lh: 26 });
      return { xs, chev, p };
    },
    steps: [
      ...ST.map(([n, , what, def]) => ({ caption: `${n.toUpperCase()}: ${what}. Defender\'s chance: ${def[0].toLowerCase() + def.slice(1)}.` })),
      { caption: 'Break ANY link and the attack fails, and the earlier the cheaper. MITRE ATT&CK maps hundreds of detailed techniques to similar tactics.' },
    ],
    update(i, r, k) {
      r.chev.forEach((g, j) => {
        const on = i === 7 ? true : j === i;
        const past = j < i && i < 7;
        g.p.style.stroke = on ? (i === 7 ? C.green : C.red) : past ? `color-mix(in srgb, ${C.red} 50%, transparent)` : C.border;
        g.p.style.fill = on ? `color-mix(in srgb, ${i === 7 ? C.green : C.red} 18%, var(--surface-solid))` : C.surface;
        g.style.filter = on && i < 7 ? `drop-shadow(0 0 8px ${C.red})` : '';
        g.querySelector('g g').style.stroke = on ? (i === 7 ? C.green : C.red) : C.text2;
      });
      if (i < 7) {
        const [n, ic, what, def, attck] = ST[i];
        r.p.set({ icon: ic, title: `Stage ${i + 1}: ${n}`, color: C.red, lines: ['ATTACKER', '  ' + what, 'DEFENDER', '  ' + def, 'MITRE ATT&CK tactic', '  ' + attck] });
        [0, 2, 4].forEach(q => r.p.lines[q].style.fill = q === 2 ? C.green : q === 4 ? C.violet : C.red);
      } else {
        r.p.set({ icon: 'shieldCheck', title: 'Break the chain', color: C.green, lines: ['Detect & stop early → least damage', '  Recon / Delivery: cheap to block', 'Later stages → costly incident response', '  Exploit … Actions', 'ATT&CK: 14 tactics, 200+ techniques', '  used to map detections & gaps'] });
        [0, 2, 4].forEach(q => r.p.lines[q].style.fill = C.text);
      }
    },
  });
}
