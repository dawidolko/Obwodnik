/*
 * Sets the day or night theme before the first paint, from the saved choice
 * or the system setting, and handles the switch in the header.
 */
(function () {
  var KEY = 'obwodnik:theme';
  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  function saved() {
    try {
      var value = localStorage.getItem(KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
    }
  }
  function apply() {
    root.dataset.theme = saved() || (system.matches ? 'dark' : 'light');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    });
  }
  apply();
  if (system.addEventListener) system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('[data-theme-toggle]');
    if (!button) return;
    try {
      localStorage.setItem(KEY, root.dataset.theme === 'dark' ? 'light' : 'dark');
    } catch {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      return;
    }
    apply();
  });
})();
