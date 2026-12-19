// One preference for the guest page, the guide iframe and this hotel's desk.
const key = 'cs_bagong.theme';
const icons = {
  light: '<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>',
  dark: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
};

export function mountTheme(button) {
  const root = document.documentElement;
  const chrome = document.querySelector('meta[name="theme-color"]');
  const initialChrome = chrome?.content;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try { preference = localStorage.getItem(key); } catch { /* Storage is optional. */ }

  function paint() {
    const mode = ['dark', 'light'].includes(preference) ? preference : system.matches ? 'dark' : 'light';
    const dark = mode === 'dark';
    root.dataset.bagongTheme = mode;
    if (chrome) chrome.content = dark ? '#382622' : initialChrome;
    button.title = dark ? '切换到亮色 / Light mode' : '切换到暗色 / Dark mode';
    button.setAttribute('aria-label', button.title);
    button.innerHTML = '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      icons[mode] + '</svg><span>' + (dark ? '亮色' : '暗色') + '</span>';
    button.hidden = false;
  }
  function toggle() {
    preference = root.dataset.bagongTheme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, preference); } catch { /* Keep the choice for this view. */ }
    paint();
  }
  function sync(event) {
    if (event.key !== key && event.key !== null) return;
    preference = event.newValue;
    paint();
  }
  paint();
  button.addEventListener('click', toggle);
  window.addEventListener('storage', sync);
  system.addEventListener('change', paint);
  return () => {
    button.removeEventListener('click', toggle);
    window.removeEventListener('storage', sync);
    system.removeEventListener('change', paint);
    delete root.dataset.bagongTheme;
    if (chrome) chrome.content = initialChrome;
  };
}
