// Runs before first paint so the resolved theme doesn't flash.
// The theme follows the device setting until the visitor picks one with the
// switch; a saved choice overrides it. Also marks the page as scripted (.js)
// so the stylesheet can keep the menu usable when scripts do not run.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch (e) {}
  root.dataset.theme = theme;
  var scheme = document.querySelector('meta[name="color-scheme"]');
  if (scheme) scheme.content = theme === 'light' ? 'light dark' : 'dark light';
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'light' ? '#ffffff' : '#0e1116';
})();
