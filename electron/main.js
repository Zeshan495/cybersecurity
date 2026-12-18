'use strict';
/**
 * Cybersecurity — Electron main process.
 * Serves the offline web app in ../www through a privileged, sandboxed `app://` scheme.
 */
const { app, BrowserWindow, Menu, protocol, shell, net, screen } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

const SCHEME = 'app';
const HOST = 'cyber';
const START_URL = `${SCHEME}://${HOST}/index.html`;
const WEB_ROOT = path.join(__dirname, '..', 'www');
const pkg = require('../package.json');
const REPO_URL = String(pkg.homepage || 'https://github.com').replace(/\/$/, '');
const isDev = !app.isPackaged || process.argv.includes('--dev');
const isMac = process.platform === 'darwin';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

// Must run before the app is ready.
protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: false, stream: true } },
]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
}

app.setName('Cybersecurity');
app.setAboutPanelOptions({
  applicationName: 'Cybersecurity',
  applicationVersion: app.getVersion(),
  copyright: 'MIT License — for education and authorized security practice only.',
  website: REPO_URL,
});

/* ---------------- app:// protocol ---------------- */
function notFound() { return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } }); }

function registerAppProtocol() {
  protocol.handle(SCHEME, async (request) => {
    let url;
    try { url = new URL(request.url); } catch { return notFound(); }
    if (url.host !== HOST) return notFound();

    let rel;
    try { rel = decodeURIComponent(url.pathname); } catch { return notFound(); }
    if (rel.includes('\0')) return notFound();
    if (rel === '/' || rel === '') rel = '/index.html';

    // Path-traversal protection: resolve and ensure the result stays inside WEB_ROOT.
    const filePath = path.normalize(path.join(WEB_ROOT, rel));
    if (filePath !== WEB_ROOT && !filePath.startsWith(WEB_ROOT + path.sep)) return notFound();

    let stat;
    try { stat = await fs.promises.stat(filePath); } catch { return notFound(); }
    if (!stat.isFile()) return notFound();

    const res = await net.fetch(pathToFileURL(filePath).toString());
    const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    return new Response(res.body, {
      status: 200,
      headers: { 'content-type': type, 'x-content-type-options': 'nosniff', 'cache-control': 'no-cache' },
    });
  });
}

/* ---------------- window state ---------------- */
const stateFile = () => path.join(app.getPath('userData'), 'window-state.json');
function loadWindowState() {
  const def = { width: 1280, height: 820 };
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    if (!(s.width >= 900 && s.height >= 640)) return def;
    if (typeof s.x === 'number' && typeof s.y === 'number') {
      const visible = screen.getAllDisplays().some(({ workArea: a }) =>
        s.x + 100 > a.x && s.y + 50 > a.y && s.x < a.x + a.width - 100 && s.y < a.y + a.height - 50);
      if (!visible) { delete s.x; delete s.y; }
    }
    return s;
  } catch { return def; }
}
function trackWindowState(win) {
  let t = null;
  const save = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (win.isDestroyed() || win.isMinimized()) return;
      const b = win.getNormalBounds();
      const data = { ...b, maximized: win.isMaximized(), fullscreen: win.isFullScreen() };
      fs.promises.writeFile(stateFile(), JSON.stringify(data)).catch(() => {});
    }, 400);
  };
  ['resize', 'move', 'maximize', 'unmaximize', 'enter-full-screen', 'leave-full-screen'].forEach((e) => win.on(e, save));
  win.on('close', save);
}

/* ---------------- security helpers ---------------- */
function isAppUrl(u) {
  try { const x = new URL(u); return x.protocol === `${SCHEME}:` && x.host === HOST; } catch { return false; }
}
function openExternalSafely(u) {
  try {
    const x = new URL(u);
    if (x.protocol === 'https:' || x.protocol === 'http:') shell.openExternal(x.toString());
  } catch { /* ignore malformed */ }
}

/* ---------------- window ---------------- */
let mainWindow = null;
function createWindow() {
  const st = loadWindowState();
  const win = new BrowserWindow({
    x: st.x, y: st.y, width: st.width, height: st.height,
    minWidth: 900, minHeight: 640,
    title: 'Cybersecurity',
    show: false,
    backgroundColor: '#eef3fb',
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    trafficLightPosition: isMac ? { x: 16, y: 16 } : undefined,
    autoHideMenuBar: !isMac,
    icon: isMac ? undefined : path.join(WEB_ROOT, 'assets', 'icons', 'icon-512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
      devTools: isDev,
    },
  });
  mainWindow = win;
  if (st.maximized) win.maximize();
  if (st.fullscreen) win.setFullScreen(true);
  trackWindowState(win);

  // External links → default browser (http/https only). Never open new Electron windows.
  win.webContents.setWindowOpenHandler(({ url }) => { openExternalSafely(url); return { action: 'deny' }; });
  // Block navigation away from the bundled app.
  win.webContents.on('will-navigate', (e, url) => { if (!isAppUrl(url)) { e.preventDefault(); openExternalSafely(url); } });
  win.webContents.on('will-redirect', (e, url) => { if (!isAppUrl(url)) e.preventDefault(); });
  win.webContents.on('will-attach-webview', (e) => e.preventDefault());
  // No permissions needed by a learning app.
  win.webContents.session.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));

  if (process.env.CYBER_SMOKE) {
    win.webContents.on('console-message', (...args) => {
      const d = args[0] && typeof args[0] === 'object' && 'message' in args[0] ? args[0] : { level: args[1], message: args[2] };
      console.log(`[renderer:${d.level}] ${d.message}`);
    });
    win.webContents.on('did-fail-load', (_e, code, desc, url) => { console.error('[smoke] did-fail-load', code, desc, url); app.exit(2); });
    win.webContents.on('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const r = await win.webContents.executeJavaScript(
            `(async () => ({
              url: location.href, title: document.title,
              levels: document.querySelectorAll('a[href^="#/level/"]').length,
              body: document.body.className,
              hasApi: !!(window.cyberNative && window.cyberNative.isElectron),
              data: (await fetch('data/curriculum.json')).status,
              dataType: (await fetch('data/curriculum.json')).headers.get('content-type'),
              traversal: (await fetch('app://cyber/%2e%2e/package.json')).status,
              traversal2: (await fetch('app://cyber/..%2fpackage.json')).status,
            }))()`);
          console.log('[smoke] ' + JSON.stringify(r));
          const ok = r.levels > 0 && r.hasApi && r.data === 200 && r.traversal === 404 && r.traversal2 === 404;
          app.exit(ok ? 0 : 3);
        } catch (err) { console.error('[smoke] error', err); app.exit(4); }
      }, 2500);
    });
  }

  win.once('ready-to-show', () => win.show());
  win.on('closed', () => { if (mainWindow === win) mainWindow = null; });
  win.loadURL(START_URL);
  return win;
}

/* ---------------- menu ---------------- */
function navigate(hash) {
  const win = BrowserWindow.getFocusedWindow() || mainWindow;
  if (win) win.webContents.executeJavaScript(`window.CyberApp && window.CyberApp.go(${JSON.stringify(hash)})`).catch(() => {});
}
function buildMenu() {
  const viewSub = [
    { label: 'Home', accelerator: 'CmdOrCtrl+1', click: () => navigate('#/home') },
    { label: 'Progress', accelerator: 'CmdOrCtrl+2', click: () => navigate('#/progress') },
    { label: 'Glossary', accelerator: 'CmdOrCtrl+3', click: () => navigate('#/glossary') },
    { label: 'Search', accelerator: 'CmdOrCtrl+F', click: () => navigate('#/search') },
    { type: 'separator' },
    { label: 'Back', accelerator: 'CmdOrCtrl+[', click: () => { const w = BrowserWindow.getFocusedWindow(); if (w) w.webContents.executeJavaScript('window.CyberApp && window.CyberApp.back()').catch(() => {}); } },
    { type: 'separator' },
    { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
    { type: 'separator' },
    { role: 'togglefullscreen' },
  ];
  if (isDev) viewSub.push({ type: 'separator' }, { role: 'reload' }, { role: 'forceReload' }, { role: 'toggleDevTools' });

  const template = [
    ...(isMac ? [{
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { label: 'Settings…', accelerator: 'Cmd+,', click: () => navigate('#/settings') },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    }] : [{ label: 'File', submenu: [{ label: 'Settings', accelerator: 'Ctrl+,', click: () => navigate('#/settings') }, { type: 'separator' }, { role: 'quit' }] }]),
    { label: 'Edit', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] },
    { label: 'View', submenu: viewSub },
    { label: 'Window', submenu: isMac ? [{ role: 'minimize' }, { role: 'zoom' }, { type: 'separator' }, { role: 'front' }] : [{ role: 'minimize' }, { role: 'close' }] },
    {
      role: 'help',
      submenu: [
        { label: 'Project on GitHub', click: () => openExternalSafely(REPO_URL) },
        { label: 'Report an Issue', click: () => openExternalSafely(REPO_URL + '/issues') },
        { type: 'separator' },
        { label: 'OWASP Top 10', click: () => openExternalSafely('https://owasp.org/www-project-top-ten/') },
        { label: 'MITRE ATT&CK', click: () => openExternalSafely('https://attack.mitre.org/') },
        ...(!isMac ? [{ type: 'separator' }, { role: 'about' }] : []),
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

/* ---------------- global hardening ---------------- */
app.on('web-contents-created', (_e, contents) => {
  contents.setWindowOpenHandler(({ url }) => { openExternalSafely(url); return { action: 'deny' }; });
  contents.on('will-navigate', (e, url) => { if (!isAppUrl(url)) e.preventDefault(); });
});

app.whenReady().then(() => {
  registerAppProtocol();
  buildMenu();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (!isMac) app.quit(); });
