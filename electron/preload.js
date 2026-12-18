'use strict';
/**
 * Preload (sandboxed, contextIsolation on). Exposes a tiny read-only API and tags <body>
 * with platform classes so the UI can make room for the macOS traffic lights.
 */
const { contextBridge } = require('electron');

const platform = process.platform; // 'darwin' | 'win32' | 'linux'
const cls = ['is-electron', platform === 'darwin' ? 'platform-mac' : platform === 'win32' ? 'platform-windows' : 'platform-linux'];

contextBridge.exposeInMainWorld('cyberNative', Object.freeze({ isElectron: true, platform }));

function tag() { document.documentElement.classList.add(...cls); if (document.body) document.body.classList.add(...cls); }
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', tag, { once: true });
} else {
  tag();
}
