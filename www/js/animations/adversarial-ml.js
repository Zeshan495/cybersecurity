import { createPlayer, C, seeded } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Adversarial examples',
    build(k) {
      const sign = (cx, cy, s, parent) => {
        const g = k.g({}, parent);
        const pts = Array.from({ length: 8 }, (_, j) => { const a = (22.5 + j * 45) * Math.PI / 180; return [cx + Math.cos(a) * s, cy + Math.sin(a) * s]; });
        k.path('M' + pts.map(p => p.join(' ')).join(' L') + ' Z', { parent: g, fill: '#dc2626', color: '#fff', sw: 3 });
        k.text(cx, cy + 1, 'STOP', { parent: g, cls: 'lg', color: '#fff', size: s * .42 });
        return g;
      };
      const img1 = k.g({}); k.rect(20, 70, 120, 120, { rx: 10, parent: img1, fill: '#9fb7d0' }); sign(80, 130, 46, img1);
      k.text(80, 206, 'original', { cls: 'xs' });
      const plus = k.text(160, 130, '+', { cls: 'lg' });
      const noise = k.g({});
      const rnd = seeded(9);
      for (let x = 0; x < 12; x++) for (let y = 0; y < 12; y++) { const v = rnd(); k.rect(180 + x * 10, 70 + y * 10, 10, 10, { rx: 0, parent: noise, fill: v > .5 ? C.violet : C.cyan, opacity: .15 + v * .5 }); }
      const nl = k.text(240, 206, 'noise ×0.007', { cls: 'xs mono' });
      const eq = k.text(320, 130, '=', { cls: 'lg' });
      const img2 = k.g({}); k.rect(340, 70, 120, 120, { rx: 10, parent: img2, fill: '#9fb7d0' }); sign(400, 130, 46, img2);
      const n2 = k.g({}, img2); for (let x = 0; x < 12; x++) for (let y = 0; y < 12; y++) { const v = rnd(); k.rect(340 + x * 10, 70 + y * 10, 10, 10, { rx: 0, parent: n2, fill: v > .5 ? C.violet : C.cyan, opacity: .05 + v * .07 }); }
      k.text(400, 206, 'looks identical', { cls: 'xs' });
      const human = k.text(520, 100, '👁 human:', { cls: 'xs' }); const hv = k.text(520, 118, 'STOP', { cls: 'sm', color: C.green });
      const bars = k.g({});
      k.text(30, 240, 'Classifier output', { parent: bars, cls: 'xs mono', anchor: 'start', color: C.text3 });
      const mk = (y, lbl) => { k.text(30, y, lbl, { parent: bars, cls: 'xs', anchor: 'start' }); k.rect(170, y - 8, 300, 16, { rx: 8, parent: bars, fill: 'var(--bg)', stroke: C.border }); const b = k.rect(170, y - 8, 10, 16, { rx: 8, parent: bars, fill: C.green }); const t = k.text(486, y, '', { parent: bars, cls: 'xs mono', anchor: 'start' }); return { b, t }; };
      const b1 = mk(266, 'Stop sign'), b2 = mk(294, 'Speed limit 45');
      const def = k.text(280, 334, 'Defences: adversarial training • input transforms • ensembles • robustness testing', { cls: 'xs', color: C.green });
      return { img1, plus, noise, nl, eq, img2, b1, b2, def, hv };
    },
    steps: [
      { caption: 'An image classifier (e.g. in a self-driving car) correctly sees a stop sign with 98% confidence.' },
      { caption: 'An attacker computes a tiny, carefully crafted perturbation that targets the model\'s mathematical blind spots.' },
      { caption: 'Added to the image, the change is invisible to humans. The picture still clearly shows STOP…' },
      { caption: '…but the model now says "Speed limit 45" with high confidence. Physical stickers can do this in the real world.' },
      { caption: 'Defences: train on adversarial examples, preprocess inputs, use ensembles, and red-team models before deployment.' },
    ],
    update(i, r, k) {
      k.show([r.plus, r.noise, r.nl], i >= 1); k.show([r.eq, r.img2], i >= 2);
      const set = (b, p, col) => { b.b.setAttribute('width', Math.max(16, p * 3)); b.b.style.fill = col; k.setText(b.t, p + '%'); };
      if (i <= 2) { set(r.b1, 98, C.green); set(r.b2, 1, C.text3); }
      if (i === 3) { set(r.b1, 98, C.green); set(r.b2, 1, C.text3); k.after(500, () => { set(r.b1, 6, C.text3); set(r.b2, 91, C.red); }); }
      if (i === 4) { set(r.b1, 89, C.green); set(r.b2, 7, C.text3); }
      k.show(r.def, i === 4);
      r.img2.style.filter = i === 3 ? `drop-shadow(0 0 10px ${C.red})` : '';
    },
  });
}
