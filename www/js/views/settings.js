import { store } from '../store.js';
import { getCurriculum } from '../data.js';
import { h, svgIcon, confirmModal, toast } from '../ui.js';
import { applySettings } from '../app.js';

export default async function settings() {
  const c = await getCurriculum().catch(() => null);
  const s = store.settings();

  const seg = (key, options, onChange) => {
    const wrap = h('div.seg', { role: 'group' });
    options.forEach(([val, label, ic]) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(s[key] === val), 'aria-label': label }, ic ? svgIcon(ic) : null, ic ? null : label);
      if (ic) { b.title = label; b.querySelector('svg').style.cssText = 'width:18px;height:18px;vertical-align:middle'; }
      b.addEventListener('click', () => { store.setSetting(key, val); wrap.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); applySettings(); onChange && onChange(val); });
      wrap.appendChild(b);
    });
    return wrap;
  };
  const sw = (key, label, onChange) => {
    const b = h('button.switch', { type: 'button', role: 'switch', 'aria-checked': String(!!s[key]), 'aria-label': label });
    b.addEventListener('click', () => { const v = !store.settings()[key]; store.setSetting(key, v); b.setAttribute('aria-checked', String(v)); applySettings(); onChange && onChange(v); });
    return b;
  };
  const row = (title, desc, control) => h('div.setting', h('div.s-text', h('b', { text: title }), h('span', { text: desc })), control);

  const appearance = h('section.card',
    row('Theme', 'Light, warm paper for reading, dark neon, or follow your system.', seg('theme', [['light', 'Light', 'sun'], ['reading', 'Reading (paper)', 'book'], ['dark', 'Dark', 'moon'], ['system', 'System', 'monitor']])),
    row('Reading mode', 'Distraction-free lessons: hides menus, uses a book-style font and a narrower column.', sw('readingFocus', 'Reading mode')),
    row('Text size', 'Adjust reading size across the app.', seg('textSize', [[0.9, 'S'], [1, 'M'], [1.1, 'L'], [1.22, 'XL']])),
    row('Reduce motion', 'Minimise animation. Explainers become step-by-step.', sw('reduceMotion', 'Reduce motion')));

  const learning = h('section.card',
    row('Unlock all content', 'Skip the learning path locks if you already know the basics.', sw('unlockAll', 'Unlock all content', v => toast(v ? 'All levels unlocked' : 'Learning path locks restored', v ? 'unlock' : 'lock'))),
    row('Reset progress', 'Erase XP, streaks, badges and completed lessons on this device.', h('button.btn.danger', { type: 'button', onclick: async () => {
      if (await confirmModal({ title: 'Reset all progress?', text: 'This permanently deletes your XP, streak, badges and lesson completions on this device. This cannot be undone.', ok: 'Reset', danger: true })) { store.reset(); toast('Progress reset', 'restart'); location.hash = '#/home'; }
    } }, svgIcon('trash'), 'Reset')));

  const ethics = h('section.card.pad.ethics',
    h('div.row', { style: { color: 'var(--amber)' } }, svgIcon('alert'), h('b', { text: 'Ethics & legal use' })),
    h('p.muted', { style: { marginTop: '10px', fontSize: '.92rem' } }, 'This app teaches how attacks work so you can defend against them. Only test systems you own or have explicit written permission to test. Unauthorised access is illegal in most countries (e.g. the Computer Fraud and Abuse Act in the US and the Computer Misuse Act in the UK).'),
    h('p.muted', { style: { marginTop: '10px', fontSize: '.92rem' } }, 'Practise legally in purpose-built labs: TryHackMe, Hack The Box, OWASP Juice Shop, PortSwigger Web Security Academy, and your own virtual machines.'));

  const about = h('section.card.pad',
    h('div.row', h('img', { src: 'assets/icons/icon.svg', alt: '', width: 48, height: 48 }), h('div', h('b', { text: 'Cybersecurity' }), h('div.faint.mono', { style: { fontSize: '.8rem' }, text: `v${(c && c.version) || '1.0.0'} · works offline · no tracking` }))),
    h('p.muted', { style: { marginTop: '12px', fontSize: '.92rem' } }, 'From fundamentals to expert topics and AI security, with interactive animations, quizzes and achievements. Progress is stored only on this device.'));

  return {
    title: 'Settings', narrow: true,
    node: h('div', h('div.page-head', h('div.eyebrow', { text: 'Preferences' }), h('h1', { text: 'Settings' })),
      h('div.section-title', { style: { marginTop: '0' } }, h('h2', { text: 'Appearance' })), appearance,
      h('div.section-title', h('h2', { text: 'Learning' })), learning,
      h('div.section-title', h('h2', { text: 'About' })), about, h('div', { style: { height: '16px' } }), ethics),
  };
}
