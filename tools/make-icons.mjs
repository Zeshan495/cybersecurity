// Generates platform icons from www/assets/icons/*.png
//   build/icon.png + build/icon.icns            (macOS app icon, Big Sur-style padding)
//   android/app/src/main/res/mipmap-*/ic_launcher*.png  (legacy, round, adaptive foreground)
//   android/app/src/main/res/drawable*/splash.png       (portrait + landscape splash)
// Usage: node tools/make-icons.mjs   (run again after `npx cap add android`)
import sharp from 'sharp';
import png2icons from 'png2icons';
import { mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const icons = path.join(root, 'www/assets/icons');
const ICON = path.join(icons, 'icon-1024.png');          // rounded, transparent corners
const SQUARE = path.join(icons, 'icon-1024-square.png'); // full-bleed square
const SPLASH = path.join(icons, 'splash.png');           // 2732x2732, centered artwork
const BG = '#060a14';

/* ---------- macOS ---------- */
async function mac() {
  const out = path.join(root, 'build');
  mkdirSync(out, { recursive: true });
  // Apple grid: 824x824 artwork on a 1024 canvas, with a soft drop shadow.
  const art = await sharp(ICON).resize(824, 824).png().toBuffer();
  const shadow = await sharp(ICON).resize(824, 824).extractChannel('alpha')
    .toColourspace('b-w').linear(0.45, 0).blur(14).toBuffer();
  const shadowRgba = await sharp({ create: { width: 824, height: 824, channels: 3, background: '#000000' } })
    .joinChannel(shadow).png().toBuffer();
  const png = await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: shadowRgba, left: 100, top: 112 }, { input: art, left: 100, top: 100 }])
    .png().toBuffer();
  writeFileSync(path.join(out, 'icon.png'), png);
  const icns = png2icons.createICNS(png, png2icons.BICUBIC2, 0);
  if (!icns) throw new Error('ICNS conversion failed');
  writeFileSync(path.join(out, 'icon.icns'), icns);
  console.log('macOS: build/icon.png, build/icon.icns');
}

/* ---------- Android ---------- */
const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const SPLASH_PORT = { mdpi: [320, 480], hdpi: [480, 800], xhdpi: [720, 1280], xxhdpi: [960, 1600], xxxhdpi: [1280, 1920] };

async function android() {
  const res = path.join(root, 'android/app/src/main/res');
  if (!existsSync(res)) { console.log('Android: android/ not found, skipped (run `npx cap add android` first)'); return; }
  const circle = (s) => Buffer.from(`<svg width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}"/></svg>`);
  for (const [d, k] of Object.entries(DENSITIES)) {
    const dir = path.join(res, `mipmap-${d}`);
    mkdirSync(dir, { recursive: true });
    const legacy = Math.round(48 * k), fg = Math.round(108 * k), inner = Math.round(72 * k);
    // Legacy launcher icon (pre-Android 8): rounded square with small margin.
    const lm = Math.round(legacy * 0.04);
    const lic = await sharp(ICON).resize(legacy - 2 * lm, legacy - 2 * lm).toBuffer();
    await sharp({ create: { width: legacy, height: legacy, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: lic, left: lm, top: lm }]).png().toFile(path.join(dir, 'ic_launcher.png'));
    // Round launcher icon.
    await sharp(SQUARE).resize(legacy, legacy).composite([{ input: circle(legacy), blend: 'dest-in' }])
      .png().toFile(path.join(dir, 'ic_launcher_round.png'));
    // Adaptive foreground: 108dp canvas, visible artwork in the central 72dp.
    const art = await sharp(SQUARE).resize(inner, inner).toBuffer();
    const off = Math.round((fg - inner) / 2);
    await sharp({ create: { width: fg, height: fg, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: art, left: off, top: off }]).png().toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }
  // Adaptive background colour.
  writeFileSync(path.join(res, 'values/ic_launcher_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0B1430</color>\n</resources>\n`);
  // The default vector foreground from the template is not used.
  rmSync(path.join(res, 'drawable-v24/ic_launcher_foreground.xml'), { force: true });

  // Splash images (cover-cropped from the square 2732 artwork).
  const splash = async (w, h, file) => {
    mkdirSync(path.dirname(file), { recursive: true });
    await sharp(SPLASH).resize(w, h, { fit: 'cover', position: 'centre' }).flatten({ background: BG }).png({ compressionLevel: 9 }).toFile(file);
  };
  for (const [d, [w, h]] of Object.entries(SPLASH_PORT)) {
    await splash(w, h, path.join(res, `drawable-port-${d}/splash.png`));
    await splash(h, w, path.join(res, `drawable-land-${d}/splash.png`));
  }
  await splash(480, 320, path.join(res, 'drawable/splash.png'));
  console.log('Android: mipmaps (legacy, round, adaptive) + splash screens');
}

await mac();
await android();
