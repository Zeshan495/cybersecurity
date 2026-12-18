import { createPlayer, C, badge } from './_lib.js';

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Multi-factor authentication',
    build(k) {
      const user = k.node(70, 110, 110, 70, { icon: 'user', label: 'You', color: C.cyan });
      const atk = k.node(70, 250, 110, 70, { icon: 'hacker', label: 'Attacker', color: C.red });
      const idp = k.node(280, 110, 130, 70, { icon: 'shield', label: 'Login server', color: C.violet });
      const app = k.node(490, 110, 110, 70, { icon: 'building', label: 'App', color: C.green });
      const phone = k.g({});
      k.rect(426, 200, 128, 150, { rx: 18, parent: phone, fill: 'var(--bg)', stroke: C.border, sw: 2 });
      k.rect(470, 208, 40, 5, { rx: 2.5, parent: phone, fill: C.border });
      const ptitle = k.text(490, 240, 'Sign-in request', { parent: phone, cls: 'xs', color: C.text });
      const ploc = k.text(490, 260, '', { parent: phone, cls: 'xs mono', color: C.text2 });
      const approve = k.rect(452, 282, 76, 24, { rx: 8, parent: phone, fill: C.green });
      k.text(490, 295, 'Approve', { parent: phone, cls: 'xs', color: '#04130c', weight: 700 });
      const deny = k.rect(452, 312, 76, 24, { rx: 8, parent: phone, fill: C.red });
      k.text(490, 325, 'Deny', { parent: phone, cls: 'xs', color: '#fff', weight: 700 });
      const tok = k.token('password', { color: C.cyan, icon: 'key' });
      const push = k.token('push', { color: C.amber, w: 60 });
      const ok = badge(k, 490, 62, true), no = badge(k, 280, 62, false);
      const f1 = k.text(280, 166, '', { cls: 'xs mono', color: C.text2 });
      const f2 = k.text(280, 184, '', { cls: 'xs mono', color: C.text2 });
      return { user, atk, idp, app, phone, ploc, approve, deny, tok, push, ok, no, f1, f2 };
    },
    steps: [
      { caption: 'Factor 1, something you KNOW: you enter your password. The server checks it.' },
      { caption: 'Factor 2, something you HAVE: the server sends a push (or asks for a code) to your registered phone.' },
      { caption: 'You recognise the request and tap Approve. Both factors check out, so access is granted.' },
      { caption: 'Now an attacker has phished your password. They try to sign in, and the password alone passes factor 1…' },
      { caption: '…but the push shows an unexpected location. You tap Deny and the login is blocked. Never approve prompts you didn\'t start (MFA fatigue).' },
      { caption: 'Strongest options: passkeys / FIDO2 security keys, which are phishing-resistant because they are bound to the real website.' },
    ],
    update(i, r, k) {
      const attacker = i === 3 || i === 4;
      k.show([r.ok, r.no], false);
      k.hl(r.idp, i <= 4); k.hl(r.app, i === 2); k.hl(r.atk, attacker, C.red); k.hl(r.user, !attacker && i < 5);
      const from = attacker ? [70, 250] : [70, 110];
      k.show(r.tok, i === 0 || i === 3);
      if (i === 0 || i === 3) { k.move(r.tok, from[0] + 40, from[1] - 50, true); k.after(60, () => k.move(r.tok, 280, 60, false, 1300)); }
      k.setText(r.f1, i >= 1 ? 'factor 1: password ✓' : ''); k.setText(r.f2, (i === 2) ? 'factor 2: approved ✓' : (i === 4 ? 'factor 2: denied ✗' : ''));
      r.f2.style.fill = i === 4 ? C.red : C.green; r.f1.style.fill = C.green;
      if (i === 3) { k.setText(r.f1, ''); k.after(1500, () => k.setText(r.f1, 'factor 1: password ✓')); }
      k.show(r.push, i === 1 || i === 4);
      if (i === 1 || i === 4) { k.move(r.push, 340, 150, true); k.after(60, () => k.move(r.push, 490, 196, false, 1100)); }
      k.show(r.phone, i >= 1 && i <= 4);
      k.setText(r.ploc, i === 4 || i === 3 ? 'Moscow, new PC' : 'Lisbon, your Mac');
      r.ploc.style.fill = i >= 3 ? C.red : C.text2;
      r.approve.style.filter = i === 2 ? `drop-shadow(0 0 8px ${C.green})` : ''; r.deny.style.filter = i === 4 ? `drop-shadow(0 0 8px ${C.red})` : '';
      if (i === 2) k.after(800, () => k.show(r.ok, true));
      if (i === 4) k.after(1600, () => k.show(r.no, true));
      if (i === 5) { k.hl(r.user, true, C.green); k.setText(r.f1, 'passkey: bound to real site'); k.setText(r.f2, 'phishing-resistant ✓'); r.f2.style.fill = C.green; }
    },
  });
}
