import { createPlayer, C } from './_lib.js';

const ALERTS = [['Failed login ×3', 'low'], ['Port scan (internal)', 'med'], ['Impossible travel', 'high'], ['AV: adware', 'low'], ['Mass download', 'high'], ['Expired cert', 'low']];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'AI SOC assistant, human in the loop',
    build(k) {
      k.text(100, 26, 'ALERT QUEUE', { cls: 'xs mono' });
      const items = ALERTS.map(([n, sev], j) => {
        const g = k.g({});
        const y = 50 + j * 44;
        const bg = k.rect(12, y - 17, 176, 36, { rx: 9, parent: g, fill: C.surface, stroke: C.border });
        const dot = k.circle(26, y, 5, { parent: g, fill: C.text3 });
        k.text(38, y, n, { parent: g, cls: 'xs', anchor: 'start', color: C.text });
        return { g, bg, dot, sev, y };
      });
      const agent = k.node(260, 150, 110, 120, { icon: 'bot', label: 'AI agent', sub: 'triage', color: C.violet });
      const steps = ['enrich: threat intel', 'correlate: same user', 'score severity', 'draft summary'].map((t, j) => k.text(260, 228 + j * 18, t, { cls: 'xs mono' }));
      const closed = k.node(470, 60, 150, 60, { icon: 'check', label: 'Auto-closed + note', color: C.green, iconSize: 18 });
      const human = k.node(470, 190, 140, 70, { icon: 'user', label: 'Analyst decides', color: C.amber });
      const action = k.g({});
      k.rect(400, 270, 144, 74, { rx: 12, parent: action, fill: `color-mix(in srgb, ${C.cyan} 10%, var(--surface-solid))`, stroke: C.cyan });
      k.text(472, 290, 'Proposed action:', { parent: action, cls: 'xs', color: C.cyan });
      k.text(472, 308, 'isolate laptop-17', { parent: action, cls: 'xs mono' });
      const appr = k.text(472, 328, '', { parent: action, cls: 'xs', weight: 700 });
      const l1 = k.line(316, 130, 398, 70, { arrow: true, color: C.green }); const l2 = k.line(316, 170, 398, 190, { arrow: true, color: C.amber });
      const l3 = k.line(470, 226, 470, 266, { arrow: true, color: C.cyan });
      return { items, agent, steps, closed, human, action, appr, l1, l2, l3 };
    },
    steps: [
      { caption: 'SOC teams face thousands of alerts a day. Most are noise, and alert fatigue means real attacks get missed.' },
      { caption: 'An AI agent picks up each alert and gathers context: threat intel, asset owner, the user\'s recent activity, related alerts.' },
      { caption: 'It scores severity and explains its reasoning. Clear false positives are closed automatically with an audit note.' },
      { caption: 'High-risk alerts are escalated with a summary and a proposed response, so the analyst starts with context, not raw logs.' },
      { caption: 'A human approves impactful actions like isolating a laptop. AI speeds triage; people stay accountable. Agents need least privilege too.' },
    ],
    update(i, r, k) {
      r.items.forEach((it, j) => { it.dot.style.fill = C.text3; it.bg.style.stroke = C.border; k.opacity(it.g, 1); k.move(it.g, 0, 0, true); });
      r.steps.forEach((s, j) => { k.opacity(s, 0); if (i >= 1) k.after(i === 1 ? 300 + j * 450 : 0, () => k.opacity(s, 1)); });
      k.hl(r.agent, i >= 1 && i <= 3);
      k.show([r.closed, r.l1], i >= 2); k.show([r.human, r.l2], i >= 3); k.show([r.action, r.l3], i >= 3);
      const sevCol = { low: C.green, med: C.amber, high: C.red };
      if (i >= 2) r.items.forEach((it, j) => k.after(i === 2 ? j * 300 : 0, () => { it.dot.style.fill = sevCol[it.sev]; it.bg.style.stroke = sevCol[it.sev]; if (it.sev === 'low') k.opacity(it.g, .35); }));
      k.setText(r.appr, i === 4 ? '✓ approved by analyst' : 'awaiting approval…');
      r.appr.style.fill = i === 4 ? C.green : C.amber;
      k.hl(r.human, i === 4, C.amber);
    },
  });
}
