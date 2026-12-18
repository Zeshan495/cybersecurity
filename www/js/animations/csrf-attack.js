import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Cross-site request forgery (CSRF)',
    build(k) {
      const user = k.node(70, 170, 110, 80, { icon: 'laptop', label: 'Your browser', color: C.cyan });
      const bank = k.node(480, 80, 130, 70, { icon: 'building', label: 'bank.example', color: C.violet });
      const evil = k.node(480, 270, 130, 70, { icon: 'skull', label: 'evil.example', color: C.red });
      const jar = k.token('🍪 bank session', { color: C.amber, x: 70, y: 236 });
      const l1 = k.line(126, 150, 414, 90, { flow: true });
      const l2 = k.line(126, 190, 414, 262, { flow: true, color: C.red });
      const form = k.g({});
      k.rect(330, 170, 214, 56, { rx: 10, parent: form, fill: `color-mix(in srgb, ${C.red} 12%, var(--surface-solid))`, stroke: C.red, dash: '4 4' });
      k.text(437, 188, 'hidden auto-submit form:', { parent: form, cls: 'xs', color: C.red });
      k.text(437, 208, 'POST bank/transfer to=evil', { parent: form, cls: 'xs mono' });
      const req = k.token('POST /transfer + 🍪', { color: C.red, mono: true });
      const tok = k.text(437, 150, '', { cls: 'xs mono', color: C.green });
      const res = k.text(280, 30, '', { cls: 'sm mono' });
      const ok = badge(k, 548, 52, true), no = badge(k, 548, 52, false);
      return { user, bank, evil, jar, l1, l2, form, req, tok, res, ok, no };
    },
    steps: [
      { caption: 'You log in to your bank. Your browser stores a session cookie and sends it automatically with every request to bank.example.' },
      { caption: 'In another tab you visit a malicious page. It contains a hidden form that targets the bank\'s transfer endpoint.' },
      { caption: 'The form auto-submits. Your browser helpfully attaches the bank cookie, so the bank thinks YOU made the request. Money moves.' },
      { caption: 'Defence 1, CSRF token: the bank embeds a secret random token in its own forms. The forged request lacks it → rejected.' },
      { caption: 'Defence 2, SameSite cookies: the browser won\'t send the session cookie on cross-site POSTs, so the request arrives unauthenticated.' },
    ],
    update(i, r, k) {
      k.show(r.l1, i === 0); k.show(r.l2, i >= 1);
      k.show(r.evil, i >= 1); k.show(r.form, i >= 1 && i <= 2);
      k.show(r.req, i >= 2);
      const withCookie = i !== 4;
      k.setText(r.req.label, i === 4 ? 'POST /transfer  (no 🍪)' : i === 3 ? 'POST /transfer + 🍪, no token' : 'POST /transfer + 🍪');
      r.req.bg.style.stroke = C.red;
      if (i >= 2) { k.move(r.req, 200, 220, true); k.after(300, () => k.move(r.req, 330, 130, false, 1400)); }
      k.show([r.ok, r.no], false);
      k.setText(r.res, ''); k.setText(r.tok, i === 3 ? 'expects csrf_token=8f3a…' : i === 4 ? 'cookie: SameSite=Lax' : '');
      if (i >= 2) k.after(1800, () => {
        if (i === 2) { k.setText(r.res, '200 OK: $5,000 sent to attacker'); r.res.style.fill = C.red; k.show(r.no, true); k.hl(r.bank, true, C.red); }
        else { k.setText(r.res, i === 3 ? '403: invalid CSRF token' : '401: not logged in'); r.res.style.fill = C.green; k.show(r.ok, true); k.hl(r.bank, true, C.green); }
      });
      k.hl(r.bank, i === 0); k.hl(r.evil, i === 1 || i === 2, C.red);
      r.jar.bg.style.stroke = i === 4 ? C.green : C.amber;
      k.setText(r.jar.label, i === 4 ? '🍪 SameSite=Lax' : '🍪 bank session');
    },
  });
}
