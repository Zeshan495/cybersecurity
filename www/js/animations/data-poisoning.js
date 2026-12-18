import { createPlayer, C, seeded } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Training-data poisoning',
    build(k) {
      const X = 30, Y = 30, W = 320, H = 290;
      k.rect(X, Y, W, H, { rx: 12, cls: 'ax-node-bg' });
      const rnd = seeded(21);
      const pts = [];
      for (let j = 0; j < 26; j++) pts.push({ x: X + 30 + rnd() * 120, y: Y + 30 + rnd() * 230, good: true });
      for (let j = 0; j < 26; j++) pts.push({ x: X + 180 + rnd() * 120, y: Y + 30 + rnd() * 230, good: false });
      const dots = pts.map(p => k.circle(p.x, p.y, 5, { fill: p.good ? C.green : C.red }));
      const poison = [[X + 205, Y + 60], [X + 220, Y + 140], [X + 200, Y + 210], [X + 240, Y + 100], [X + 230, Y + 250], [X + 215, Y + 180]].map(([x, y]) => { const c = k.circle(x, y, 6, { fill: C.green, stroke: C.amber, sw: 2.5 }); return c; });
      const line = k.line(X + 165, Y + 10, X + 165, Y + H - 10, { color: C.violet, sw: 3 });
      const target = k.circle(X + 210, Y + 120, 9, { fill: C.red, stroke: '#fff', sw: 2 });
      const tl = k.text(X + 210, Y + 98, 'new malware', { cls: 'xs halo', color: C.red });
      k.text(X + 80, Y + H + 18, '● benign', { cls: 'xs', color: C.green }); k.text(X + 240, Y + H + 18, '● malicious', { cls: 'xs', color: C.red });
      const atk = k.node(468, 60, 120, 60, { icon: 'hacker', label: 'Attacker', color: C.red, iconSize: 20 });
      const info = k.g({});
      const ib = k.rect(380, 140, 164, 180, { rx: 12, parent: info, cls: 'ax-node-bg' });
      const t = [0, 1, 2, 3, 4, 5].map(j => k.text(394, 164 + j * 26, '', { parent: info, cls: 'xs', anchor: 'start' }));
      return { dots, poison, line, target, tl, atk, t, ib };
    },
    steps: [
      { caption: 'A malware classifier learns from labelled examples: benign files (green) and malicious files (red). It draws a decision boundary.' },
      { caption: 'An attacker slips mislabelled samples into the training data, malicious-looking files tagged "benign", via scraped data or a compromised feed.' },
      { caption: 'Retrained on poisoned data, the boundary shifts. The model has quietly learned the attacker\'s pattern is "safe".' },
      { caption: 'Now the attacker\'s new malware lands on the benign side and slips through. Backdoor triggers can work the same way.' },
      { caption: 'Defend: verify data provenance, restrict who can add data, detect outliers/label noise, and test models against held-out clean sets.' },
    ],
    update(i, r, k) {
      const X = 30;
      r.poison.forEach((p, j) => { k.show(p, i >= 1 && i <= 3); p.style.opacity = 0; k.after(i === 1 ? j * 200 : 0, () => p.style.opacity = 1); });
      const shifted = i === 2 || i === 3;
      r.line.setAttribute('d', shifted ? `M${X + 165} 40 Q${X + 285} 170 ${X + 165} 310` : `M${X + 165} 40 L${X + 165} 310`);
      r.line.style.stroke = shifted ? C.amber : C.violet;
      k.show([r.target, r.tl], i === 3);
      k.hl(r.atk, i === 1 || i === 3, C.red); k.opacity(r.atk, i === 0 || i === 4 ? .35 : 1);
      const txt = [
        ['Training set', 'green = benign', 'red = malicious', '', 'Boundary separates', 'them cleanly'],
        ['Poisoning', '6 bad samples', 'labelled "benign"', '', 'Only ~1% of data', 'can be enough'],
        ['Retrained', 'boundary bends', 'around the poison', '', 'Accuracy on normal', 'tests looks fine!'],
        ['Evasion', 'new malware', 'classified BENIGN', '', 'Attack succeeds', 'silently'],
        ['Defences', '• data provenance', '• access control', '• outlier detection', '• clean test sets', '• monitor drift'],
      ][i];
      r.t.forEach((t, j) => { k.setText(t, txt[j]); t.style.fill = j === 0 ? (i === 4 ? C.green : i === 0 ? C.violet : C.red) : ''; t.style.fontWeight = j === 0 ? 700 : ''; });
    },
  });
}
