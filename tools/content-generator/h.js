// Compact authoring helpers -> contract block shapes
const H = (text) => ({ type: 'heading', text });
const T = (md) => ({ type: 'text', md });
const L = (items, ordered = false) => ({ type: 'list', ordered, items });
const C = (variant, title, text) => ({ type: 'callout', variant, title, text });
const A = (id, caption) => ({ type: 'animation', id, caption });
const K = (lang, code) => ({ type: 'code', lang, code });
const TB = (headers, rows) => ({ type: 'table', headers, rows });
const S = (pairs) => ({ type: 'steps', items: pairs.map(([title, text]) => ({ title, text })) });
const CMP = (lt, li, rt, ri) => ({ type: 'compare', left: { title: lt, items: li }, right: { title: rt, items: ri } });
const ETHICS = C('warning', 'Stay legal and ethical', 'Only test systems you own or have explicit written permission to test. Practice in legal labs such as TryHackMe, Hack The Box, OWASP Juice Shop and PortSwigger Web Security Academy.');
module.exports = { H, T, L, C, A, K, TB, S, CMP, ETHICS };
