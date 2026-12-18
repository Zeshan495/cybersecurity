import { createPlayer, C } from './_lib.js';

const ROWS = ['Data & content', 'Identities & access', 'Applications', 'Runtime & OS', 'Network controls', 'Virtualization', 'Physical datacenter'];
// number of bottom rows managed by provider per model
const MODELS = [['On-prem', 0], ['IaaS', 2], ['PaaS', 4], ['SaaS', 5]];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Cloud shared responsibility',
    build(k) {
      const x0 = 168, cw = 92, y0 = 58, rh = 38;
      ROWS.forEach((r, j) => k.text(x0 - 12, y0 + j * rh + rh / 2, r, { cls: 'xs', anchor: 'end', color: C.text }));
      const heads = MODELS.map(([m], c) => k.text(x0 + c * cw + cw / 2, 38, m, { cls: 'sm', weight: 700 }));
      const cells = MODELS.map((_, c) => ROWS.map((_, j) => k.rect(x0 + c * cw + 4, y0 + j * rh + 3, cw - 8, rh - 6, { rx: 7, fill: C.surface, stroke: C.border })));
      const colHl = MODELS.map((_, c) => k.rect(x0 + c * cw, y0 - 36, cw, ROWS.length * rh + 40, { rx: 12, fill: 'transparent', stroke: C.cyan, sw: 2 }));
      const leg = k.g({});
      k.rect(176, 336, 14, 14, { rx: 4, parent: leg, fill: C.cyan }); k.text(196, 343, 'You (customer)', { parent: leg, cls: 'xs', anchor: 'start' });
      k.rect(316, 336, 14, 14, { rx: 4, parent: leg, fill: C.violet }); k.text(336, 343, 'Cloud provider', { parent: leg, cls: 'xs', anchor: 'start' });
      const always = k.rect(x0 - 160, y0, 160 + cw * 4, rh * 2, { rx: 10, fill: 'transparent', stroke: C.amber, sw: 2.5, dash: '6 5' });
      return { cells, colHl, heads, always };
    },
    steps: [
      { caption: 'On-premises, you own every layer, from the building and hardware all the way up to your data.' },
      { caption: 'IaaS (e.g. virtual machines): the provider runs datacenters and virtualization; you patch the OS, configure networks and apps.' },
      { caption: 'PaaS (e.g. managed databases, app platforms): the provider also handles OS and runtime. You manage your app and access.' },
      { caption: 'SaaS (e.g. email, CRM): the provider runs almost everything. You still configure who has access and what data goes in.' },
      { caption: 'In EVERY model your data and identities are your responsibility. Most cloud breaches are customer misconfigurations, like public storage buckets.' },
    ],
    update(i, r, k) {
      const upto = i === 4 ? 3 : i;
      r.cells.forEach((col, c) => {
        const prov = MODELS[c][1];
        col.forEach((cell, j) => {
          const isProv = j >= ROWS.length - prov;
          const shown = c <= upto || i === 4;
          const color = isProv ? C.violet : C.cyan;
          k.after(shown && c === upto && i < 4 ? (ROWS.length - j) * 90 : 0, () => {
            cell.style.fill = shown ? `color-mix(in srgb, ${color} ${c === upto || i === 4 ? 40 : 22}%, var(--surface-solid))` : C.surface;
            cell.style.stroke = shown ? color : C.border;
          });
        });
      });
      r.colHl.forEach((h, c) => k.show(h, c === i && i < 4));
      r.heads.forEach((h, c) => { h.style.fill = c === i ? C.cyan : ''; });
      k.show(r.always, i === 4);
    },
  });
}
