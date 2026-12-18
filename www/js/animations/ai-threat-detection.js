import { createPlayer, C, seeded } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'AI anomaly detection',
    build(k) {
      const X = 40, Y = 30, W = 330, H = 300;
      k.rect(X, Y, W, H, { rx: 12, cls: 'ax-node-bg' });
      k.text(X + W / 2, Y + H + 16, 'bytes sent →', { cls: 'xs' });
      k.text(X - 8, Y + H / 2, 'logins/hour', { cls: 'xs', anchor: 'end' }).setAttribute('transform', `rotate(-90 ${X - 8} ${Y + H / 2})`);
      const rnd = seeded(5);
      const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
      const cx = X + W * .42, cy = Y + H * .55;
      const normal = Array.from({ length: 46 }, () => k.circle(cx + gauss() * 90, cy + gauss() * 70, 4, { fill: C.cyan, opacity: .85 }));
      const boundary = k.el('ellipse', { cx, cy, rx: 112, ry: 92 }, k.svg);
      boundary.style.fill = `color-mix(in srgb, ${C.green} 7%, transparent)`; boundary.style.stroke = C.green; boundary.style.strokeWidth = 2; boundary.style.strokeDasharray = '7 6';
      const newPts = [[cx + 40, cy - 30, false], [cx - 60, cy + 20, false], [X + W - 40, Y + 46, true], [cx + 20, cy + 50, false], [X + 40, Y + 40, true]].map(([x, y, bad]) => { const c = k.circle(x, y, 7, { fill: C.text3 }); c._bad = bad; return c; });
      const rings = newPts.map(p => { const r = k.circle(+p.getAttribute('cx'), +p.getAttribute('cy'), 16, { fill: 'none', stroke: C.red, sw: 2 }); r.classList.add('ax-pulse'); return r; });
      const model = k.node(462, 90, 132, 80, { icon: 'brain', label: 'ML model', sub: '', color: C.violet });
      const out = k.g({});
      const outBg = k.rect(396, 200, 148, 120, { rx: 12, parent: out, cls: 'ax-node-bg' });
      const o1 = k.text(470, 224, '', { parent: out, cls: 'sm', weight: 700 });
      const o2 = k.text(470, 252, '', { parent: out, cls: 'xs' });
      const o3 = k.text(470, 272, '', { parent: out, cls: 'xs' });
      const o4 = k.text(470, 296, '', { parent: out, cls: 'xs mono' });
      return { normal, boundary, newPts, rings, model, o1, o2, o3, o4, outBg };
    },
    steps: [
      { caption: 'The model is trained on weeks of NORMAL activity: how much data each user sends, when they log in, which hosts they reach.' },
      { caption: 'It learns a boundary of "normal behaviour" (a baseline) without needing signatures of known attacks.' },
      { caption: 'New events stream in and are scored. Most fall inside the baseline and are ignored.' },
      { caption: 'An event far outside (3 AM login + 40 GB upload) gets a high anomaly score and is flagged. It could be data exfiltration.' },
      { caption: 'Analysts confirm or dismiss flags; that feedback retrains the model. AI reduces noise, but humans stay in the loop.' },
    ],
    update(i, r, k) {
      r.normal.forEach((c, j) => { c.style.opacity = 0; k.after(i === 0 ? j * 30 : 0, () => c.style.opacity = .85); });
      k.show(r.boundary, i >= 1);
      r.newPts.forEach((p, j) => { k.show(p, i >= 2); p.style.fill = C.text3; k.show(r.rings[j], false); });
      if (i >= 2) r.newPts.forEach((p, j) => k.after(300 + j * 450, () => {
        const flag = p._bad && i >= 3;
        p.style.fill = flag ? C.red : (p._bad && i === 2 ? C.text3 : C.green);
        k.show(r.rings[j], flag);
      }));
      k.hl(r.model, i >= 1);
      const outs = [['Training…', 'learning baseline', 'from normal data', 'epoch 12/50'], ['Baseline ready', 'normal = inside', 'the green region', 'threshold: 0.9'], ['Scoring', 'events inside', '→ normal', 'score 0.12  ✓'], ['ANOMALY', '03:12 login', '40 GB upload', 'score 0.97  ⚠'], ['Feedback', 'analyst: true +', 'model retrains', 'fewer false +']][i];
      k.setText(r.o1, outs[0]); k.setText(r.o2, outs[1]); k.setText(r.o3, outs[2]); k.setText(r.o4, outs[3]);
      r.o1.style.fill = i === 3 ? C.red : i === 4 ? C.green : C.violet;
      r.outBg.style.stroke = i === 3 ? C.red : '';
    },
  });
}
