import { createPlayer, C } from './_lib.js';

const SIGNALS = [['Eye blinking', 'natural', 'odd'], ['Lighting & shadows', 'consistent', 'off'], ['Lip-sync', 'in sync', 'drifts'], ['Face edges / hair', 'clean', 'warping'], ['Provenance (C2PA)', 'signed', 'missing']];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Spotting deepfakes',
    build(k) {
      const face = (cx, cy, fake) => {
        const g = k.g({});
        k.rect(cx - 70, cy - 86, 140, 172, { rx: 14, parent: g, fill: 'var(--bg)', stroke: C.border, sw: 1.5 });
        const head = k.el('ellipse', { cx, cy: cy - 6, rx: 40, ry: 50 }, g); head.style.fill = '#e0b48f'; head.style.stroke = fake ? '#c9967a' : '#b07c5a';
        if (fake) head.style.filter = 'blur(.6px)';
        const hair = k.path(`M${cx - 42} ${cy - 20} Q${cx} ${cy - 80} ${cx + 42} ${cy - 20} Q${cx + 30} ${cy - 50} ${cx} ${cy - 52} Q${cx - 30} ${cy - 50} ${cx - 42} ${cy - 20}`, { parent: g, fill: '#3b2a20', color: '#3b2a20' });
        const eyes = [cx - 15, cx + 15].map(x => k.el('ellipse', { cx: x, cy: cy - 10, rx: 6, ry: 4 }, g));
        eyes.forEach(e => e.style.fill = '#1e293b');
        const mouth = k.path(`M${cx - 14} ${cy + 22} Q${cx} ${cy + 30} ${cx + 14} ${cy + 22}`, { parent: g, color: '#9a4a3a', sw: 3 });
        k.text(cx, cy + 102, fake ? 'Synthetic?' : 'Real video', { parent: g, cls: 'xs', color: fake ? C.red : C.green });
        g.eyes = eyes; g.mouth = mouth; return g;
      };
      const real = face(90, 120, false), fake = face(250, 120, true);
      const scan = k.rect(170, 34, 160, 4, { rx: 2, fill: C.cyan });
      scan.style.filter = `drop-shadow(0 0 8px ${C.cyan})`;
      const glitch = k.rect(208, 86, 84, 6, { rx: 2, fill: C.pink, opacity: .6 });
      const list = SIGNALS.map(([n, r, f], j) => {
        const y = 54 + j * 46;
        const g = k.g({});
        const bg = k.rect(354, y - 18, 190, 38, { rx: 9, parent: g, fill: C.surface, stroke: C.border });
        k.text(366, y - 4, n, { parent: g, cls: 'xs', anchor: 'start', weight: 700, color: C.text });
        const v = k.text(366, y + 11, '', { parent: g, cls: 'xs', anchor: 'start' });
        return { g, bg, v, r, f };
      });
      const meter = k.g({});
      k.text(170, 286, 'Fake likelihood', { parent: meter, cls: 'xs', color: C.text2 });
      k.rect(70, 300, 200, 14, { rx: 7, parent: meter, fill: 'var(--bg)', stroke: C.border });
      const mv = k.rect(70, 300, 10, 14, { rx: 7, parent: meter, fill: C.green });
      const mt = k.text(170, 334, '', { parent: meter, cls: 'sm mono' });
      return { real, fake, scan, glitch, list, mv, mt };
    },
    steps: [
      { caption: 'Generative AI can swap faces and clone voices. Deepfakes power CEO-fraud calls, scams and disinformation.' },
      { caption: 'Detectors look for physiological signals: unnatural blinking and stiff micro-expressions.' },
      { caption: 'Physics clues: lighting and reflections that don\'t match the scene, and shadows in the wrong place.' },
      { caption: 'Audio-visual sync and artefacts: lips drifting from speech, warping at the face edges, hair or earrings.' },
      { caption: 'Best defence is process, not eyes: check provenance (C2PA content credentials) and verify urgent requests via a known second channel.' },
    ],
    update(i, r, k) {
      const shown = [0, 1, 2, 4, 5][i];
      r.list.forEach((s, j) => {
        const on = j < shown;
        k.setText(s.v, on ? `✓ ${s.r}   ✗ ${s.f}` : '');
        s.bg.style.stroke = on ? (j === shown - 1 ? C.amber : C.border) : C.border;
        k.opacity(s.g, on ? 1 : .45);
      });
      const score = [0, 35, 58, 82, 94][i];
      r.mv.setAttribute('width', Math.max(14, score * 2));
      r.mv.style.fill = score > 70 ? C.red : score > 40 ? C.amber : C.green;
      k.setText(r.mt, i ? `${score}%` : '–');
      r.mt.style.fill = score > 70 ? C.red : C.text;
      k.move(r.scan, 0, 0, true);
      if (i > 0) { k.after(50, () => k.move(r.scan, 0, 200, false, 1800)); }
      k.show(r.scan, i > 0);
      k.show(r.glitch, i >= 3);
      r.real.eyes.forEach(e => e.setAttribute('ry', 4)); r.fake.eyes.forEach(e => e.setAttribute('ry', 4));
      if (i >= 1) [0, 1, 2, 3].forEach(q => k.after(400 + q * 900, () => { r.real.eyes.forEach(e => e.setAttribute('ry', .6)); k.after(140, () => r.real.eyes.forEach(e => e.setAttribute('ry', 4))); }));
      r.fake.style.filter = i >= 2 ? `drop-shadow(0 0 10px ${C.red})` : '';
    },
  });
}
