(() => {
  const root = document.documentElement;
  const storageKey = 'republic-theme';
  let savedTheme;
  try {
    savedTheme = localStorage.getItem(storageKey);
  } catch {}

  const preferredTheme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  applyTheme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : preferredTheme);

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const button = document.getElementById('theme-toggle');
    if (!button) return;

    const label = theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  document.addEventListener('DOMContentLoaded', () => applyTheme(root.dataset.theme), { once: true });
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !event.target.closest('#theme-toggle')) return;

    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(theme);
    try {
      localStorage.setItem(storageKey, theme);
    } catch {}
  });
})();
