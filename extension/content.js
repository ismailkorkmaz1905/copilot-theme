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
    if (inFrame && !frameFix.isConnected) root.appendChild(frameFix);
    for (const el of [font, vars, rules]) if (el.parentNode !== root || root.lastElementChild !== rules) root.appendChild(el);
  }
  function detach() { for (const el of [font, vars, rules, frameFix]) el.remove(); }

  // Inside embedded frames (e.g. Copilot's HTML preview card) Copilot sets the text color
  // from its own theme; force the theme's text color so it stays readable on our background.
  const inFrame = window !== window.top;
  const frameFix = document.createElement('style');
  frameFix.id = 'ct-frame';
  frameFix.textContent = 'html, body { color: var(--rw-text) !important; background: transparent !important; }';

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
      if (changes.mode) { document.querySelectorAll('[data-ct-composer]').forEach(e => e.removeAttribute('data-ct-composer')); setTimeout(tagComposers, 100); }
    }
    if (area === 'local' && changes.themeCss) rules.textContent = changes.themeCss.newValue || '';
  });

  // Copilot paints its message boxes with a fixed color. Tag the painted wrappers
  // around each text input so theme.css can recolor them.
  const lum = c => { const m = c.match(/\d+(\.\d+)?/g); if (!m) return null;
    const [r, g, b, a = 1] = m.map(Number); return a < 0.05 ? null : (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  function tagComposers() {
    if (!settings.enabled) return;
    const want = settings.mode === 'dark' || (settings.mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    for (const ed of document.querySelectorAll('[contenteditable="true"], textarea')) {
      let el = ed.parentElement;
      for (let i = 0; el && el !== document.body && i < 8; i++, el = el.parentElement) {
        if (el.hasAttribute('data-ct-composer')) continue;
        const l = lum(getComputedStyle(el).backgroundColor);
        if (l === null) continue;
        if ((want === 'light' && l < 0.5) || (want === 'dark' && l > 0.5)) el.setAttribute('data-ct-composer', '');
      }
    }
  }
  let tagTimer = 0;
  new MutationObserver(() => { if (!tagTimer) tagTimer = setTimeout(() => { tagTimer = 0; tagComposers(); }, 400); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(tagComposers, 1500);

  // The page may re-create <head>/<body> content; re-append if something moves our styles.
  new MutationObserver(() => { if (settings.enabled && root.lastElementChild !== rules) attach(); })
    .observe(root, { childList: true });
})();
