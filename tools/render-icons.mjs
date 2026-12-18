// Renders www/assets/icons/icon.svg -> icon-1024.png (+512/192, square variant) and splash.png 2732x2732.
// Usage: npm i -D @resvg/resvg-js && node tools/render-icons.mjs [www/assets/icons]
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'fs';
const dir = process.argv[2] || new URL('../www/assets/icons', import.meta.url).pathname;
const svg = readFileSync(dir + '/icon.svg', 'utf8');
const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1024 } }).render().asPng();
writeFileSync(dir + '/icon-1024.png', png);
for (const s of [512, 192]) writeFileSync(`${dir}/icon-${s}.png`, new Resvg(svg, { fitTo: { mode: 'width', value: s } }).render().asPng());
// Foreground for Android adaptive icon (no rounded clip, extra padding): reuse with full-bleed bg
const full = svg.replace('rx="228"', 'rx="0"');
writeFileSync(dir + '/icon-1024-square.png', new Resvg(full, { fitTo: { mode: 'width', value: 1024 } }).render().asPng());
// Splash 2732x2732: dark bg, grid, centered icon + wordmark
const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const splash = `<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732" viewBox="0 0 2732 2732">
<defs><radialGradient id="sg" cx="0.5" cy="0.45" r="0.5"><stop offset="0" stop-color="#22d3ee" stop-opacity="0.18"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
<pattern id="sgrid" width="88" height="88" patternUnits="userSpaceOnUse"><path d="M88 0H0V88" fill="none" stroke="#5b8bd6" stroke-opacity="0.07" stroke-width="2"/></pattern></defs>
<rect width="2732" height="2732" fill="#060a14"/><rect width="2732" height="2732" fill="url(#sgrid)"/><rect width="2732" height="2732" fill="url(#sg)"/>
<g transform="translate(1066 966) scale(0.586)">${inner}</g>
<text x="1366" y="1720" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="120" font-weight="700" fill="#e6eefc" letter-spacing="2">Cybersecurity</text>
<text x="1366" y="1810" text-anchor="middle" font-family="Menlo, monospace" font-size="44" fill="#22d3ee" letter-spacing="10">LEARN · DEFEND · MASTER</text>
</svg>`;
writeFileSync(dir + '/splash.svg', splash);
writeFileSync(dir + '/splash.png', new Resvg(splash, { fitTo: { mode: 'width', value: 2732 }, font: { loadSystemFonts: true } }).render().asPng());
console.log('ok');
