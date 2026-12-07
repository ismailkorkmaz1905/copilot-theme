// Picks the preferred model in Copilot's model picker when a page or a new chat opens.
// It acts once per page/route, so a model you pick by hand afterwards is respected.
(() => {
  if (window !== window.top) return;
  const MODEL_RE = /^(auto|opus|sonnet|haiku|fable|gpt|claude|o\d)/i;
  const ITEM_SEL = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"]';
  const norm = t => (t || '').replace(/\s+/g, ' ').trim();
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  let preferred = '';
  let doneFor = null;   // route we already handled
  let running = false;
  const attempts = {};  // route -> tries, so a missing menu item can't cause a click loop


  const PROVIDER = [[/opus|sonnet|haiku|fable|claude/i, 'anthropic'], [/gpt|o\d/i, 'openai']];
  const visible = e => e.offsetParent !== null || e.getClientRects().length > 0;
  const items = () => [...document.querySelectorAll(ITEM_SEL)].filter(visible);

  // Copilot's menu has top-level entries such as "Auto", "Opus 5.5 Anthropic", "GPT OpenAI";
  // a provider entry opens a submenu with the actual models. Walk at most 3 levels.
  async function choose(picker, want) {
    const provider = (PROVIDER.find(([re]) => re.test(want)) || [])[1];
    const clicked = new Set();
    for (let level = 0; level < 3; level++) {
      let pick = null;
      for (let j = 0; j < 20 && !pick; j++) {
        await sleep(100);
        const list = items().filter(e => !clicked.has(e));
        const exact = list.filter(e => norm(e.innerText).toLowerCase() === want);
        const radios = list.filter(e => /radio|option/.test(e.getAttribute('role')) && norm(e.innerText).toLowerCase().startsWith(want));
        const contains = list.filter(e => norm(e.innerText).toLowerCase().includes(want));
        const byProvider = provider ? list.filter(e => norm(e.innerText).toLowerCase().includes(provider)) : [];
        pick = exact[0] || radios[0] || contains[0] || byProvider[0] || null;
      }
      if (!pick) break;
      clicked.add(pick);
      pick.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
      pick.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      pick.click();
      await sleep(300);
      if (norm(picker.innerText).toLowerCase().startsWith(want)) {
        // Close the menu if a submenu left it open.
        if (items().length) document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        return true;
      }
    }
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    return false;
  }

  function findPicker() {
    const cands = document.querySelectorAll('button, [role="button"], [role="combobox"]');
    for (const el of cands) {
      const t = norm(el.innerText);
      if (t.length && t.length < 30 && MODEL_RE.test(t) && el.offsetParent !== null) return el;
    }
    return null;
  }

  async function ensureModel() {
    if (!preferred || running) return;
    const route = location.pathname + location.hash;
    if (doneFor === route || (attempts[route] || 0) >= 3) return;
    attempts[route] = (attempts[route] || 0) + 1;
    running = true;
    try {
      for (let i = 0; i < 40; i++) {              // wait up to ~10 s for the picker
        const picker = findPicker();
        if (picker) {
          const want = preferred.toLowerCase();
          if (norm(picker.innerText).toLowerCase().startsWith(want)) { doneFor = route; return; }
          picker.click();
          await choose(picker, want);
          doneFor = route;
          return;
        }
        await sleep(250);
      }
    } finally { running = false; }
  }

  chrome.storage.sync.get({ autoModel: 'Opus 5.5' }, s => { preferred = s.autoModel; ensureModel(); });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area === 'sync' && c.autoModel) { preferred = c.autoModel.newValue || ''; doneFor = null; ensureModel(); }
  });

  // Copilot is a single-page app: watch for route changes (new chat, project, etc.).
  let last = location.href;
  setInterval(() => {
    if (location.href !== last) { last = location.href; ensureModel(); }
  }, 500);
  // A new chat can also open without a URL change; re-check when the picker shows "Auto" again.
  let pending = 0;
  new MutationObserver(() => {
    if (pending || running || !preferred) return;
    pending = setTimeout(() => {
      pending = 0;
      const p = findPicker();
      if (p && /^auto/i.test(norm(p.innerText))) { doneFor = null; ensureModel(); }
    }, 500);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
