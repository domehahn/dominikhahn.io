// Runs synchronously in <head> before first paint to prevent a theme flash.
// External file (not inline) so the Content Security Policy can stay at script-src 'self'.
(function () {
  var root = document.documentElement;
  try {
    var stored = localStorage.getItem('theme');
    var theme =
      stored === 'light' || stored === 'dark' ? stored : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.setAttribute('data-theme', theme);
  } catch (_e) {
    root.setAttribute('data-theme', 'dark');
  }
})();
