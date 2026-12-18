/* Native bridge for the Capacitor (Android) build. Classic script; a no-op in browsers and Electron.
 * Capacitor injects window.Capacitor (with .Plugins) into the WebView, so no bundler/npm import is needed. */
(function () {
  'use strict';
  var Cap = window.Capacitor;
  if (!Cap || typeof Cap.isNativePlatform !== 'function' || !Cap.isNativePlatform()) return;

  var platform = typeof Cap.getPlatform === 'function' ? Cap.getPlatform() : 'native';
  document.documentElement.classList.add('is-native', 'platform-' + platform);

  var P = Cap.Plugins || {};
  var App = P.App, StatusBar = P.StatusBar, SplashScreen = P.SplashScreen;

  function safe(fn) { try { var r = fn(); if (r && typeof r.catch === 'function') r.catch(function () {}); } catch (e) { /* plugin missing */ } }

  // Android hardware/gesture back: navigate inside the app, exit on Home.
  if (App && App.addListener) {
    safe(function () {
      return App.addListener('backButton', function () {
        // Close an open overlay/dialog first, if any.
        var overlay = document.querySelector('#overlay-root > *');
        if (overlay) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; }
        var handled = window.CyberApp && typeof window.CyberApp.back === 'function' && window.CyberApp.back();
        if (!handled) safe(function () { return App.exitApp(); });
      });
    });
  }

  // Status bar follows the app theme (light by default; "reading" is a light paper theme).
  var BG = { light: '#eef3fb', reading: '#f5eedf', dark: '#060a14' };
  function syncStatusBar() {
    if (!StatusBar) return;
    var t = document.documentElement.getAttribute('data-theme') || 'light';
    var light = t !== 'dark';
    safe(function () { return StatusBar.setStyle({ style: light ? 'LIGHT' : 'DARK' }); });
    safe(function () { return StatusBar.setBackgroundColor({ color: BG[t] || BG.light }); });
  }
  syncStatusBar();
  try { new MutationObserver(syncStatusBar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) {}

  // Hide the splash once the first view has rendered.
  function hideSplash() { if (SplashScreen) safe(function () { return SplashScreen.hide({ fadeOutDuration: 250 }); }); }
  if (document.readyState === 'complete') setTimeout(hideSplash, 300);
  else window.addEventListener('load', function () { setTimeout(hideSplash, 300); });
})();
