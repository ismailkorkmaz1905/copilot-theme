(() => {
  const root = document.documentElement;
  const vars = document.createElement('style');
  const rules = document.createElement('style');
  const font = document.createElement('style');
  vars.id = 'ct-vars'; rules.id = 'ct-rules'; font.id = 'ct-font';
  // Embed the bundled font as a data: URL; Copilot's security policy may block other font URLs.
  const fontFace = src => `@font-face { font-family: 'CT Figtree'; font-weight: 100 900; font-display: swap; src: ${src}; }`;
  font.textContent = fontFace("local('Figtree')");
  if (window === window.top) {
    fetch(chrome.runtime.getURL('fonts/Figtree.ttf')).then(r => r.blob()).then(b => {
      const fr = new FileReader();
      fr.onload = () => { font.textContent = fontFace(`local('Figtree'), url('${fr.result}') format('truetype')`); };
      fr.readAsDataURL(b);
    }).catch(() => {});
  }

  // Keep our styles last in <html> so they win over the page's own styles.
  function attach() {
    for (const el of [font, vars, rules]) if (el.parentNode !== root || root.lastElementChild !== rules) root.appendChild(el);
  }
  function detach() { for (const el of [font, vars, rules]) el.remove(); }

  let settings = { ...CT_DEFAULTS };
  function render() {
    if (!settings.enabled) { detach(); return; }
    vars.textContent = ctVariablesCss(settings);
    attach();
  }

  chrome.storage.sync.get(CT_DEFAULTS, s => { settings = s; render(); });
  chrome.storage.local.get({ themeCss: '' }, ({ themeCss }) => { rules.textContent = themeCss; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync') {
      for (const [k, { newValue }] of Object.entries(changes)) settings[k] = newValue;
      render();
    }
    if (area === 'local' && changes.themeCss) rules.textContent = changes.themeCss.newValue || '';
  });

  // The page may re-create <head>/<body> content; re-append if something moves our styles.
  new MutationObserver(() => { if (settings.enabled && root.lastElementChild !== rules) attach(); })
    .observe(root, { childList: true });
})();
