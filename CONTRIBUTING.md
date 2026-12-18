# Contributing to Cybersecurity

Thanks for helping people learn security! Here's how to get started.

## Setup

```bash
npm install
npm run serve        # http://localhost:8080
npm start            # desktop app
```

## Before you open a pull request

```bash
npm run validate     # content schema + animation ids
npm run test:smoke   # headless Chrome (set CHROME_PATH if Chrome is not in a standard location)
```

CI runs both on every pull request.

## Lessons and content

- Lesson content is generated from `tools/content-generator/*.js`. Edit those files, **not** the JSON in `www/data/`, and then run `npm run content:build`.
- Lesson and block formats and the animation catalog are defined in [`docs/CONTRACT.md`](docs/CONTRACT.md). Use only the animation ids listed there.
- **Safety rules:** content must be educational and defensive. Show *vulnerable vs. secure* patterns and explain defenses. Do **not** add working exploit payloads, malware or step-by-step instructions for attacking real systems. Always point learners to legal practice labs.

## Code

- Plain HTML/CSS/ES modules in `www/`: no framework, no CDN, nothing that needs the network at runtime.
- New animations go in `www/js/animations/<id>.js` (default export `mount(container, opts) → { destroy() }`), get registered in `www/js/animations/index.js`, and must respect `prefers-reduced-motion`. You can preview them all in `tools/anim-gallery.html` (open it via `npx http-server .`).
- Keep the Electron security settings (`contextIsolation`, `sandbox`, no `nodeIntegration`) and the CSP in `www/index.html` intact.

## Commits and pull requests

- Keep pull requests focused, and describe what changed and why. Include screenshots for UI changes.
- For releases, maintainers bump `version` in `package.json` and push a `vX.Y.Z` tag.

By contributing you agree that your work is licensed under the [MIT License](LICENSE).
