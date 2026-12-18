import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'IDS vs IPS',
    build(k) {
      k.node(50, 120, 80, 60, { icon: 'globe', label: 'Internet', color: C.text2, iconSize: 22 });
      const srv = k.node(510, 120, 80, 60, { icon: 'server', label: 'Server', color: C.cyan, iconSize: 22 });
      k.line(90, 120, 470, 120, { sw: 3 });
      const ids = k.node(280, 250, 130, 64, { icon: 'eye', label: 'IDS (monitor)', color: C.amber });
      const tap = k.line(280, 120, 280, 218, { color: C.amber, dash: '4 5' });
      const tapT = k.text(296, 170, 'copy (SPAN/TAP)', { cls: 'xs', color: C.amber, anchor: 'start' });
      const ips = k.node(280, 120, 110, 64, { icon: 'shield', label: 'IPS (inline)', color: C.violet });
      const analyst = k.node(470, 270, 110, 56, { icon: 'user', label: 'Analyst', color: C.amber, iconSize: 20 });
      const alertLine = k.line(345, 260, 415, 270, { color: C.amber, arrow: true });
      const bell = k.text(470, 228, '⚠ ALERT', { cls: 'sm mono', color: C.amber });
      const pk = [0, 1, 2, 3].map(j => k.token(j === 2 ? 'exploit' : 'ok', { color: j === 2 ? C.red : C.green, w: j === 2 ? 70 : 44, h: 22 }));
      const tag = k.text(280, 34, '', { cls: 'sm mono' });
      const no = badge(k, 280, 74, false);
      const sig = k.g({});
      k.rect(16, 218, 190, 130, { rx: 12, parent: sig, cls: 'ax-node-bg' });
      k.text(30, 238, 'Detection methods', { parent: sig, cls: 'sm', anchor: 'start', color: C.cyan });
      ['Signature: known bad', 'patterns (fast, exact)', 'Anomaly: deviation from', 'normal baseline (finds', 'new attacks, more noise)'].forEach((s, j) => k.text(30, 262 + j * 18, s, { parent: sig, cls: 'xs', anchor: 'start' }));
      return { tapT, ids, tap, ips, analyst, alertLine, bell, pk, tag, no, sig, srv };
    },
    steps: [
      { caption: 'Normal traffic flows to the server. Security sensors inspect packets for signs of attack.' },
      { caption: 'An IDS (Intrusion DETECTION System) watches a copy of the traffic. It spots the exploit and raises an alert…' },
      { caption: '…but the malicious packet still reaches the server. IDS is passive: a human or SOAR must respond.' },
      { caption: 'An IPS (Intrusion PREVENTION System) sits INLINE. It inspects each packet and drops the exploit before it arrives.' },
      { caption: 'Trade-off: IPS false positives can block real users, so rules are tuned carefully. Both use signature and anomaly detection.' },
    ],
    update(i, r, k) {
      const idsMode = i === 1 || i === 2;
      const ipsMode = i === 3 || i === 4;
      k.show([r.ids, r.tap, r.tapT], i <= 2); k.show(r.ips, ipsMode);
      k.show([r.analyst, r.alertLine, r.bell], i === 1 || i === 2);
      k.show(r.sig, i === 4); k.show(r.no, false);
      k.setText(r.tag, ['monitoring', 'IDS: detect + alert', 'IDS: attack gets through', 'IPS: detect + block', 'signatures vs anomalies'][i]);
      r.tag.style.fill = i === 2 ? C.red : ipsMode ? C.violet : C.amber;
      k.hl(r.srv, i === 2, C.red);
      r.pk.forEach((p, j) => {
        k.opacity(p, 0); k.move(p, 60, 92, true);
        const bad = j === 2;
        k.after(j * 600, () => {
          k.opacity(p, 1);
          if (ipsMode && bad) { k.move(p, 225, 92, false, 900); k.after(950, () => { k.show(r.no, true); k.opacity(p, 0); }); }
          else k.move(p, 470, 92, false, 1800);
        });
        k.show(p, i !== 4 || true);
      });
      if (idsMode) k.after(1200 + 900, () => k.hl(r.ids, true, C.amber));
      else k.hl(r.ids, false);
      k.hl(r.ips, ipsMode, C.violet);
    },
  });
}
