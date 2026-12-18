import { createPlayer, C, badge } from './_lib.js';

const BRUTE = ['aaaa', 'aaab', 'aaac', 'aaad', '…', 'zzzy', 'zzzz'];
const DICT = ['123456', 'password', 'qwerty', 'iloveyou', 'summer24'];

export default function mount(container, opts = {}) {
  return createPlayer(container, opts, {
    title: 'Password attacks vs MFA',
    build(k) {
      const atk = k.node(70, 130, 110, 70, { icon: 'hacker', label: 'Attacker', color: C.red });
      const login = k.g({});
      k.rect(200, 70, 170, 140, { rx: 14, parent: login, cls: 'ax-node-bg' });
      k.text(285, 92, 'Sign in', { parent: login, cls: 'sm', weight: 700 });
      k.rect(216, 108, 138, 26, { rx: 6, parent: login, fill: 'var(--bg)', stroke: C.border });
      k.text(226, 121, 'ana@corp.com', { parent: login, cls: 'xs mono', anchor: 'start' });
      k.rect(216, 142, 138, 26, { rx: 6, parent: login, fill: 'var(--bg)', stroke: C.border });
      const guess = k.text(226, 155, '', { parent: login, cls: 'sm mono', anchor: 'start', color: C.amber });
      const result = k.text(285, 192, '', { parent: login, cls: 'xs mono' });
      const acct = k.node(480, 130, 110, 70, { icon: 'db', label: 'Account', color: C.cyan });
      k.line(126, 130, 198, 130, { flow: true, color: C.red, arrow: true }); k.line(372, 130, 424, 130, { arrow: true });
      const counter = k.text(70, 186, '', { cls: 'xs mono', color: C.text2 });
      const mfa = k.g({});
      k.rect(206, 236, 160, 92, { rx: 14, parent: mfa, fill: `color-mix(in srgb, ${C.green} 12%, var(--surface-solid))`, stroke: C.green, sw: 2 });
      k.icon('phone', 238, 282, 34, { parent: mfa, color: C.green });
      k.text(310, 266, '2nd factor', { parent: mfa, cls: 'sm', color: C.green });
      k.text(310, 290, 'code / push', { parent: mfa, cls: 'xs' });
      k.text(310, 310, 'attacker has none', { parent: mfa, cls: 'xs', color: C.red });
      const lockout = k.text(285, 236, '🔒 Locked for 15 min after 5 tries', { cls: 'xs', color: C.amber });
      const ok = badge(k, 480, 84, true), no = badge(k, 480, 84, false);
      const tag = k.text(280, 30, '', { cls: 'sm mono', color: C.red });
      return { atk, guess, result, acct, counter, mfa, lockout, ok, no, tag };
    },
    steps: [
      { caption: 'Brute force tries every combination. A 4-letter lowercase password falls in seconds; each extra character multiplies the work.' },
      { caption: 'Dictionary attacks try common and leaked passwords first. "summer24" style passwords are found quickly.' },
      { caption: 'Credential stuffing reuses passwords leaked from other sites. Rate limiting and lockouts slow online guessing.' },
      { caption: 'Even with the CORRECT password, MFA stops the attacker: they don\'t have the second factor.' },
      { caption: 'Defend with long unique passphrases, a password manager, breached-password checks and MFA (passkeys are best).' },
    ],
    update(i, r, k) {
      k.show(r.mfa, i >= 3); k.show(r.lockout, i === 2);
      k.show([r.ok, r.no], false);
      const tags = ['BRUTE FORCE', 'DICTIONARY', 'CREDENTIAL STUFFING', 'MFA', 'DEFENCE'];
      k.setText(r.tag, tags[i]); r.tag.style.fill = i >= 3 ? C.green : C.red;
      k.setText(r.result, ''); k.setText(r.counter, '');
      const seq = i === 0 ? BRUTE : i === 1 ? DICT : i === 2 ? ['leaked#1', 'leaked#2', 'leaked#3', 'leaked#4', 'leaked#5'] : ['summer24'];
      seq.forEach((s, j) => k.after(j * 380, () => {
        k.setText(r.guess, s);
        k.setText(r.counter, `attempts: ${i === 0 ? (j + 1) * 76234 : j + 1}`);
        const last = j === seq.length - 1;
        if (i === 1 && last) { k.setText(r.result, 'MATCH: summer24'); r.result.style.fill = C.red; k.show(r.no, true); k.hl(r.acct, true, C.red); }
        else if (i === 2 && last) { k.setText(r.result, 'ACCOUNT LOCKED'); r.result.style.fill = C.amber; }
        else if (i >= 3) { k.setText(r.result, 'password ✓ → MFA required'); r.result.style.fill = C.amber; k.after(1000, () => { k.setText(r.result, 'BLOCKED: no 2nd factor'); r.result.style.fill = C.green; k.show(r.ok, true); }); }
        else { k.setText(r.result, 'wrong'); r.result.style.fill = C.text3; }
      }));
      k.hl(r.acct, false); k.hl(r.mfa, i >= 3);
      if (i === 4) { k.setText(r.guess, 'correct-horse-…'); k.setText(r.result, 'long + unique + MFA'); r.result.style.fill = C.green; }
    },
  });
}
