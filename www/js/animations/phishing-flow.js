import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Anatomy of a phishing attack',
    build(k) {
      const mail = k.g({});
      k.rect(16, 40, 250, 170, { rx: 14, parent: mail, cls: 'ax-node-bg' });
      k.icon('mail', 40, 64, 20, { parent: mail, color: C.amber });
      const from = k.text(58, 64, 'From: alert@paypa1.co', { parent: mail, cls: 'xs mono', anchor: 'start' });
      const subj = k.text(30, 92, 'URGENT: Account suspended!', { parent: mail, cls: 'sm', anchor: 'start', weight: 700 });
      k.text(30, 116, 'Verify within 24 hours or', { parent: mail, cls: 'xs', anchor: 'start' });
      k.text(30, 134, 'lose access permanently.', { parent: mail, cls: 'xs', anchor: 'start' });
      const btn = k.rect(30, 152, 120, 30, { rx: 8, parent: mail, fill: C.blue });
      k.text(90, 167, 'Verify now', { parent: mail, cls: 'xs', color: '#fff', weight: 700 });
      const hover = k.text(30, 198, '→ http://paypa1-verify.co/login', { parent: mail, cls: 'xs mono', anchor: 'start', color: C.red });
      const site = k.g({});
      k.rect(296, 40, 248, 170, { rx: 14, parent: site, cls: 'ax-node-bg' });
      k.rect(306, 50, 228, 24, { rx: 6, parent: site, fill: 'var(--bg)' });
      const url = k.text(318, 62, '⚠ paypa1-verify.co/login', { parent: site, cls: 'xs mono', anchor: 'start', color: C.red });
      k.text(420, 96, 'PayPal', { parent: site, cls: 'lg', color: C.blue });
      k.rect(340, 114, 160, 22, { rx: 6, parent: site, fill: 'var(--bg)', stroke: C.border });
      k.rect(340, 142, 160, 22, { rx: 6, parent: site, fill: 'var(--bg)', stroke: C.border });
      const typed = k.text(350, 153, '', { parent: site, cls: 'xs mono', anchor: 'start', color: C.amber });
      k.text(350, 125, 'ana@mail.com', { parent: site, cls: 'xs mono', anchor: 'start' });
      k.rect(370, 174, 100, 24, { rx: 8, parent: site, fill: C.blue });
      k.text(420, 186, 'Log in', { parent: site, cls: 'xs', color: '#fff', weight: 700 });
      const atk = k.node(420, 300, 140, 60, { icon: 'hacker', label: 'Attacker server', color: C.red, iconSize: 22 });
      const cred = k.token('ana • P@ssw0rd', { color: C.red, mono: true });
      const flags = [[from, 'sender domain'], [subj, 'urgency / fear'], [hover, 'link ≠ real site'], [url, 'look-alike URL']];
      const marks = flags.map(([t], j) => { const b = t.getBBox ? null : null; return k.circle(0, 0, 9, { fill: C.amber }); });
      const flagList = k.g({});
      k.rect(16, 232, 250, 116, { rx: 14, parent: flagList, fill: `color-mix(in srgb, ${C.amber} 10%, var(--surface-solid))`, stroke: C.amber });
      k.text(30, 252, 'Red flags', { parent: flagList, cls: 'sm', color: C.amber, anchor: 'start' });
      ['Misspelled sender domain', 'Urgency & threats', 'Link doesn\'t match brand', 'Asks for credentials'].forEach((s, j) => k.text(30, 276 + j * 19, `${j + 1}. ${s}`, { parent: flagList, cls: 'xs', anchor: 'start' }));
      const report = k.g({});
      k.rect(296, 240, 248, 46, { rx: 12, parent: report, fill: `color-mix(in srgb, ${C.green} 14%, var(--surface-solid))`, stroke: C.green });
      k.icon('shieldCheck', 320, 263, 22, { parent: report, color: C.green });
      k.text(436, 263, 'Report phish → IT blocks domain', { parent: report, cls: 'xs', color: C.green });
      marks.forEach(m => m.remove());
      return { mail, site, btn, hover, url, typed, atk, cred, flagList, report, from, subj };
    },
    steps: [
      { caption: 'A spoofed email impersonates a trusted brand. It creates urgency ("account suspended!") so you act before thinking.' },
      { caption: 'Hovering the button reveals the real link: a look-alike domain, not the brand\'s site.' },
      { caption: 'The link opens a pixel-perfect fake login page. The address bar is the giveaway: paypa1-verify.co.' },
      { caption: 'The victim types their password, and it goes straight to the attacker, who can now log in as them.' },
      { caption: 'Spot the red flags: odd sender, urgency, mismatched links, requests for credentials or payment.' },
      { caption: 'Defend: report it, never log in via email links, use MFA/passkeys and a password manager (it won\'t autofill on fake domains).' },
    ],
    update(i, r, k) {
      k.show(r.site, i >= 2 && i <= 4); k.show(r.atk, i === 3 || i === 4); k.show(r.cred, i === 3);
      k.show(r.hover, i >= 1);
      r.btn.style.filter = i === 1 ? `drop-shadow(0 0 8px ${C.blue})` : '';
      k.setText(r.typed, i >= 3 ? '••••••••' : '');
      if (i === 3) { k.move(r.cred, 420, 200, true); k.after(700, () => k.move(r.cred, 420, 262, false, 1000)); }
      k.show(r.flagList, i >= 4); k.show(r.report, i === 5);
      [r.from, r.subj, r.hover, r.url].forEach(t => { t.style.fill = i >= 4 ? C.amber : ''; });
      if (i < 4) { r.hover.style.fill = C.red; r.url.style.fill = C.red; }
      k.hl(r.atk, i === 3, C.red);
    },
  });
}
