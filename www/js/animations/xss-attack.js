import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Cross-site scripting (XSS)',
    build(k) {
      const atk = k.node(60, 70, 96, 60, { icon: 'hacker', label: 'Attacker', color: C.red, iconSize: 20 });
      const srv = k.node(280, 70, 120, 60, { icon: 'server', label: 'Forum site', color: C.violet, iconSize: 20 });
      const vic = k.node(500, 70, 96, 60, { icon: 'user', label: 'Victim', color: C.cyan, iconSize: 20 });
      k.line(110, 70, 218, 70, { arrow: true }); k.line(342, 70, 450, 70, { arrow: true });
      const payload = k.token('<script>steal()</script>', { color: C.red, mono: true });
      const browser = k.g({});
      k.rect(300, 130, 244, 150, { rx: 12, parent: browser, cls: 'ax-node-bg' });
      k.rect(300, 130, 244, 24, { rx: 12, parent: browser, fill: C.border, opacity: .4 });
      k.text(316, 142, 'forum.example/thread/42', { parent: browser, cls: 'xs mono', anchor: 'start' });
      k.text(316, 172, 'Comments', { parent: browser, cls: 'sm', anchor: 'start', weight: 700 });
      const cmt = k.text(316, 198, '', { parent: browser, cls: 'xs mono', anchor: 'start' });
      const run = k.text(316, 224, '', { parent: browser, cls: 'xs mono', anchor: 'start', color: C.red });
      const run2 = k.text(316, 246, '', { parent: browser, cls: 'xs mono', anchor: 'start', color: C.red });
      const cookie = k.token('session cookie', { color: C.amber, icon: 'key' });
      const def = k.g({});
      k.rect(16, 150, 266, 130, { rx: 12, parent: def, fill: `color-mix(in srgb, ${C.green} 10%, var(--surface-solid))`, stroke: C.green });
      k.text(30, 170, 'Defences', { parent: def, cls: 'sm', anchor: 'start', color: C.green });
      ['Output encoding: < becomes &lt;', 'Content-Security-Policy:', '  blocks inline scripts', 'HttpOnly cookies: JS can\'t', '  read the session'].forEach((s, j) => k.text(30, 194 + j * 18, s, { parent: def, cls: 'xs', anchor: 'start' }));
      const ok = badge(k, 530, 270, true), no = badge(k, 530, 270, false);
      return { atk, srv, vic, payload, browser, cmt, run, run2, cookie, def, ok, no };
    },
    steps: [
      { caption: 'An attacker posts a "comment" that contains a script instead of text. The site stores it without sanitising.' },
      { caption: 'A victim opens the thread. The server sends the stored comment as part of the page HTML.' },
      { caption: 'The victim\'s browser can\'t tell it apart from the site\'s own code, so the script RUNS with the site\'s privileges.' },
      { caption: 'It can steal session cookies, read the page or act as the user. That is stored XSS. Reflected and DOM XSS work similarly.' },
      { caption: 'Fix: encode output so the script shows as harmless text. Add a Content-Security-Policy and HttpOnly cookies.' },
    ],
    update(i, r, k) {
      const fixed = i === 4;
      k.show(r.payload, i <= 1);
      if (i === 0) { k.move(r.payload, 80, 110, true); k.after(60, () => k.move(r.payload, 280, 110, false, 1400)); }
      if (i === 1) { k.move(r.payload, 280, 110, true); k.after(60, () => k.move(r.payload, 420, 110, false, 1400)); }
      k.show(r.browser, i >= 1);
      k.setText(r.cmt, i >= 1 ? (fixed ? '&lt;script&gt;steal()&lt;/script&gt;' : 'Nice post! [hidden script]') : '');
      r.cmt.style.fill = fixed ? C.green : C.text;
      k.setText(r.run, i === 2 || i === 3 ? '▶ script executing…' : fixed ? 'shown as text, never run' : '');
      r.run.style.fill = fixed ? C.green : C.red;
      k.setText(r.run2, i === 3 ? '→ sending cookie to attacker' : fixed ? 'CSP: inline script blocked' : '');
      r.run2.style.fill = fixed ? C.green : C.red;
      k.show(r.cookie, i === 3);
      if (i === 3) { k.move(r.cookie, 420, 290, true); k.after(400, () => k.move(r.cookie, 90, 130, false, 1800)); }
      k.show(r.def, fixed); k.show(r.ok, fixed); k.show(r.no, i === 3);
      k.hl(r.vic, i === 2 || i === 3, C.red); k.hl(r.atk, i === 3, C.red); k.hl(r.srv, fixed, C.green);
    },
  });
}
