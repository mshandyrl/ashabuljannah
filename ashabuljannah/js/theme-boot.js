/* Apply saved theme and font scale early to avoid flash of unstyled theme */
(function () {
  try {
    var raw = window.localStorage.getItem('aj:preferences:v1');
    var prefs = raw ? JSON.parse(raw) : {};
    var theme = prefs && (prefs.theme === 'dark' || prefs.theme === 'light') ? prefs.theme : 'system';
    var resolved = theme;
    if (theme === 'system') {
      resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', resolved);

    var scale = prefs && (prefs.fontScale === 'small' || prefs.fontScale === 'medium' || prefs.fontScale === 'large')
      ? prefs.fontScale
      : 'medium';
    document.documentElement.setAttribute('data-font-scale', scale);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.setAttribute('data-font-scale', 'medium');
  }
})();
