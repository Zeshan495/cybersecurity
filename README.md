<div align="center">

<img src="www/assets/icons/icon-1024.png" width="128" alt="Cybersecurity app icon">

# Cybersecurity

**Learn cybersecurity from absolute zero to expert level, plus Cybersecurity with AI.**
Interactive animations, bite-sized lessons, quizzes, XP and badges. Runs fully offline on **macOS** and **Android**.

[![CI](https://github.com/Zeshan495/cybersecurity/actions/workflows/ci.yml/badge.svg)](https://github.com/Zeshan495/cybersecurity/actions/workflows/ci.yml)
[![Release](https://github.com/Zeshan495/cybersecurity/actions/workflows/release.yml/badge.svg)](https://github.com/Zeshan495/cybersecurity/releases)
![Platforms](https://img.shields.io/badge/platforms-macOS%20%7C%20Android-0b1430)
![License](https://img.shields.io/badge/license-MIT-22d3ee)

<img src="docs/screenshots/desk-light-home.png" width="760" alt="Home screen on desktop (light theme)">

</div>

> Replace every `Zeshan495` in this README and in `package.json` (`homepage`, `repository`) with your GitHub username. See [Publish to GitHub](#publish-to-github).

---

## Features

- **76 lessons in 5 levels**: Beginner, Intermediate, Advanced, Expert and **Cybersecurity with AI**. About 13.5 hours of content.
- **37 animated explainers**: TCP handshake, TLS, SQL injection, XSS, CSRF, buffer overflow, ransomware lifecycle, zero trust, kill chain, prompt injection, adversarial ML, deepfake detection and more. Each one has play/pause and step controls and respects *reduce motion*.
- **A quiz for every lesson**, with explanations, XP, streaks, levels and badges.
- **Vulnerabilities explained safely**: vulnerable vs. secure code side by side (for example string-concatenated SQL vs. parameterized queries), with a defense for every attack.
- **Glossary and full-text search** across all key terms and lessons.
- **Light theme by default**, plus a warm-paper **Reading** theme, a dark neon theme, and System.
- **Reading mode**: one tap on any lesson hides the menus and switches to a narrow, book-style serif column for comfortable long reading (also in Settings).
- Adjustable text size, keyboard navigation, screen-reader labels.
- **100% offline and private**: no accounts, analytics or network calls. Progress stays on the device.
- **Native feel**: macOS window with inset traffic lights, app menu and shortcuts (`⌘1–3`, `⌘F`, `⌘[`, `⌘,`). On Android: hardware back button, themed status bar and splash screen, adaptive icon.

## Screenshots

| Light · Lesson | Reading mode (paper) | Dark · Lesson animation |
|---|---|---|
| <img src="docs/screenshots/desk-light-lesson.png" width="300"> | <img src="docs/screenshots/desk-paper-reading.png" width="300"> | <img src="docs/screenshots/1440x900-dark-lesson_a1-l2-sql-injection__b-anim.png" width="300"> |

| Phone · Home | Phone · Reading mode | Phone · Settings | Phone · Dark |
|---|---|---|---|
| <img src="docs/screenshots/phone-light-home.png" width="150"> | <img src="docs/screenshots/phone-paper-reading.png" width="150"> | <img src="docs/screenshots/phone-settings.png" width="150"> | <img src="docs/screenshots/390x844-dark-home.png" width="150"> |

More are in [`docs/screenshots/`](docs/screenshots).

## Curriculum

| Level | Lessons | Time | Modules |
|---|---:|---:|---|
| **Beginner** | 17 | ~2.6 h | Foundations of Security · How Computers & the Internet Work · Protecting Yourself · Your First Security Skills |
| **Intermediate** | 18 | ~3.1 h | Networking Deep Dive · Cryptography · Network Attacks & Defenses · Identity, Hardening & Logging · Vulnerability Management & Frameworks |
| **Advanced** | 14 | ~2.7 h | Web Application Security · Systems & Exploitation Concepts · Penetration Testing Methodology · Cloud, Containers, Mobile & Wireless |
| **Expert** | 14 | ~2.7 h | Understanding Adversaries · Detection & Response · Security Architecture & Engineering · Governance, Risk & Career |
| **Cybersecurity with AI** | 13 | ~2.4 h | AI for Defense · LLM & Agent Security · Attacks on Machine Learning · AI-Powered Threats & Governance |

Levels unlock as you progress (60% of the previous level). You can turn on *Unlock all* in Settings.

---

## Run locally

Requirements: **Node.js 24+** (see `.nvmrc`) and npm.

```bash
npm install
npm run serve          # web version at http://localhost:8080
npm start              # desktop app (Electron)
npm run dev            # desktop app with reload + DevTools
```

Other scripts:

| Script | What it does |
|---|---|
| `npm run validate` | Checks the curriculum and every lesson against [`docs/CONTRACT.md`](docs/CONTRACT.md) |
| `npm run content:build` | Regenerates `www/data/**` from `tools/content-generator/` and validates it |
| `npm run bundle:data` | Writes `www/data/bundle.js`, an offline fallback used if a WebView blocks `fetch()` |
| `npm run icons` | Regenerates the macOS `.icns` and the Android launcher icons and splash screens |
| `npm run test:smoke` | Headless Chrome test: home, all 68 lessons with animations, quiz flow, no console errors |

## Build for macOS

On a Mac:

```bash
npm ci
npm run dist:mac          # universal (Apple Silicon + Intel) .dmg and .zip in dist/
# or: npm run dist:mac:split   # separate x64 and arm64 builds
```

The app is **ad-hoc signed but not notarized** because no Apple Developer account is needed. The first time you open it, macOS Gatekeeper will warn you. To open it:

1. Drag **Cybersecurity.app** to **Applications**.
2. **Right-click → Open**, then confirm **Open**. You only need to do this once.
   On macOS 15 or later you may have to go to **System Settings → Privacy & Security → "Open Anyway"**.
3. Or remove the quarantine flag in Terminal:
   ```bash
   xattr -cr /Applications/Cybersecurity.app
   ```

To sign and notarize, set `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD` and `APPLE_TEAM_ID`, remove `"identity": "-"` and `"notarize": false` from `package.json`, then build again.

## Build for Android (APK)

Requirements: **JDK 21** and the **Android SDK** (installing Android Studio gives you both). Set `ANDROID_HOME`.

```bash
npm ci
npm run android:apk       # bundles data, runs `cap sync android`, then ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

You can also run `npm run cap:sync && npm run android:open` and press **Run** in Android Studio.

The debug APK installs on any phone. Enable *Install unknown apps* for your browser or file manager first.
For a **signed release APK** (needed for the Play Store), create a keystore once:

```bash
keytool -genkeypair -v -keystore release.jks -alias cybersecurity -keyalg RSA -keysize 4096 -validity 10000
```

Then either build locally with `ANDROID_KEYSTORE_FILE`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD` set and run `npm run android:release`, or add these as repository secrets so CI signs for you:

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | `base64 -i release.jks` output |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | `cybersecurity` |
| `ANDROID_KEY_PASSWORD` | key password (if different) |

**Never commit the keystore.** `*.jks` and `*.keystore` are in `.gitignore`.

## Publish to GitHub

You need [Git](https://git-scm.com) and the [GitHub CLI](https://cli.github.com) (`brew install gh`, then `gh auth login`).

```bash
cd cybersecurity-app

# 1. Put your username into the links
sed -i '' 's/Zeshan495/<your-github-username>/g' package.json README.md   # macOS sed; on Linux use: sed -i

# 2. Create the repository and push
git init -b main
git add .
git commit -m "Cybersecurity v1.0.0"
gh repo create cybersecurity --public --source=. --remote=origin --push

# 3. Create a release: CI builds the .dmg and .apk and attaches them
git tag v1.0.0
git push origin v1.0.0
```

After about 10–15 minutes, the **Releases** page (`https://github.com/<you>/cybersecurity/releases`) will have:

- `Cybersecurity-1.0.0-mac-universal.dmg` / `.zip`
- `Cybersecurity-1.0.0-debug.apk`, plus `Cybersecurity-1.0.0.apk` if signing secrets are set

For a new version, bump `"version"` in `package.json`, commit, then `git tag vX.Y.Z && git push origin vX.Y.Z`.

### CI workflows

| Workflow | Trigger | What it does |
|---|---|---|
| [`ci.yml`](.github/workflows/ci.yml) | push and PR to `main` | `npm ci`, content validation, headless Chrome smoke test |
| [`build-mac.yml`](.github/workflows/build-mac.yml) | push to `main`, manual | universal `.dmg` and `.zip` saved as workflow artifacts |
| [`build-android.yml`](.github/workflows/build-android.yml) | push to `main`, manual | debug APK, plus a signed release APK when secrets exist, saved as artifacts |
| [`release.yml`](.github/workflows/release.yml) | tag `v*` | runs both builds and publishes a GitHub Release with the files |

## Project structure

```
www/                  Web app (shared by Electron and Capacitor): no framework, no CDN, ES modules
  index.html
  css/                Design system, lesson and animation styles
  js/                 Router, views, quiz engine, progress store, native bridge (native.js)
  js/animations/      37 self-contained SVG/Canvas animations
  data/               curriculum.json + lessons/*.json (generated content)
  assets/icons/       App icon (SVG + PNG) and splash screen
electron/             macOS desktop shell (main.js, preload.js)
android/              Capacitor Android project (generated, then customized: icons, theme, signing)
build/                Electron build resources (icon.icns, icon.png)
tools/
  content-generator/  Lesson sources + build/validate scripts
  build-data-bundle.mjs, make-icons.mjs, smoke-test.mjs, anim-gallery.html
docs/                 CONTRACT.md (content schema, animation catalog), screenshots
.github/workflows/    CI, macOS build, Android build, release
```

### Security of the desktop shell

The Electron shell serves `www/` through a privileged `app://` scheme with MIME types and path-traversal protection. It runs with `contextIsolation`, `sandbox` and no Node.js in the renderer, plus a strict Content-Security-Policy. All permission requests are denied and navigation away from the app is blocked. External links open in your browser, and only `http(s)` links are allowed.

## Ethics and legal disclaimer

This app is for **education and defense**. It explains how attacks work conceptually so you can recognize and stop them. It contains **no working exploits or malware**.

- Only test systems that **you own** or have **written permission** to test. Unauthorized access is a crime in most countries (for example the CFAA in the US, the Computer Misuse Act in the UK and the IT Act in India).
- Practice legally on purpose-built labs: [TryHackMe](https://tryhackme.com), [Hack The Box](https://www.hackthebox.com), [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/) and [PortSwigger Web Security Academy](https://portswigger.net/web-security).
- The content is provided as-is and is not professional security, legal or compliance advice.

## Contributing

Contributions are welcome: fixes, new lessons, translations and animations. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
