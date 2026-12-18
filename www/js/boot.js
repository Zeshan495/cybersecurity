/* Runs before first paint: apply saved theme/text-size to avoid a flash. Classic script (not a module). */
(function () {
  try {
    var raw = localStorage.getItem('cyber.progress.v1');
    var s = raw ? (JSON.parse(raw).settings || {}) : {};
    var theme = s.theme || 'light';
    if (theme === 'system') theme = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    if (s.readingFocus) document.documentElement.classList.add('reading-focus');
    if (s.textSize) document.documentElement.style.setProperty('--text-scale', String(s.textSize));
  } catch (e) { /* storage unavailable */ }
})();
