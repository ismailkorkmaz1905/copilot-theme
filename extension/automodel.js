// Picks a model in Copilot's model picker when a page or a new chat opens.
// It walks a fallback chain (e.g. Opus 5.5 -> Sonnet 5.5 -> GPT-6.2 Sol): a model that is greyed out
// (for example when today's priority access is used up) is skipped for the rest of the day.
// It acts once per page/route, so a model you pick by hand afterwards is respected.
(() => {
  if (window !== window.top) return;
  const LABEL_RE = /^(auto|quick|think|opus|sonnet|haiku|fable|gpt|claude|o\d)/i;
  const ITEM_SEL = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"]';
  const PROVIDER = [[/opus|sonnet|haiku|fable|claude/i, /anthropic|claude/i], [/gpt|o\d/i, /openai|gpt/i]];
  const norm = t => (t || '').replace(/\s+/g, ' ').trim();
  const low = e => norm(e.innerText).toLowerCase();
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const visible = e => e.offsetParent !== null || e.getClientRects().length > 0;
  const items = () => [...document.querySelectorAll(ITEM_SEL)].filter(visible);
  const isDisabled = e => e.getAttribute('aria-disabled') === 'true' || e.hasAttribute('disabled') ||
    e.getAttribute('data-disabled') === 'true' || /disabled/i.test(e.className);
  const isSubmenu = e => e.hasAttribute('aria-haspopup') || e.getAttribute('aria-expanded') !== null;
  const today = () => new Date().toISOString().slice(0, 10);

  let chain = [];
  let doneFor = null;   // route we already handled
  let running = false;
  const attempts = {};  // route -> tries, so a missing menu item can't cause a click loop

  // Models found greyed out today are skipped until tomorrow.
  const unavailable = () => { try { const u = JSON.parse(sessionStorage.ctUnavailable || '{}'); return u.day === today() ? u : { day: today(), m: [] }; } catch { return { day: today(), m: [] }; } };
  const markUnavailable = m => { const u = unavailable(); if (!u.m.includes(m)) u.m.push(m); sessionStorage.ctUnavailable = JSON.stringify(u); };

  function hover(e) {
    e.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
    e.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
  }
  const escape = () => document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

  // The model item: its text starts with the model name and it does not open a submenu.
  const modelItem = want => items().find(e => low(e).startsWith(want) && !isSubmenu(e));

  // Try one model with the menu already open. Returns 'ok', 'disabled' or 'missing'.
  async function tryModel(picker, want) {
    const providerRe = (PROVIDER.find(([re]) => re.test(want)) || [])[1];
    for (let step = 0; step < 3; step++) {
      let item = null;
      for (let j = 0; j < 10 && !item; j++) { item = modelItem(want); if (!item) await sleep(100); }
      if (item) {
        if (isDisabled(item)) return 'disabled';
        hover(item); item.click();
        await sleep(350);
        return low(picker).startsWith(want) ? 'ok' : 'missing';
      }
      // Not visible yet: open the provider's submenu (e.g. "Claude / Anthropic", "GPT-6.2 Sol / OpenAI").
      const sub = items().find(e => isSubmenu(e) && (providerRe ? providerRe.test(low(e)) : low(e).includes(want)));
      if (!sub) return 'missing';
      hover(sub); sub.click();
      await sleep(300);
    }
    return 'missing';
  }

  function findPicker() {
    for (const el of document.querySelectorAll('button, [role="button"], [role="combobox"]')) {
      const t = norm(el.innerText);
      if (t.length && t.length < 30 && LABEL_RE.test(t) && el.offsetParent !== null) return el;
    }
    return null;
  }

  async function ensureModel() {
    if (!chain.length || running) return;
    const route = location.pathname + location.hash;
    if (doneFor === route || (attempts[route] || 0) >= 3) return;
    attempts[route] = (attempts[route] || 0) + 1;
    running = true;
    try {
      let picker = null;
      for (let i = 0; i < 40 && !picker; i++) { picker = findPicker(); if (!picker) await sleep(250); }  // wait up to ~10 s
      if (!picker) return;
      const skip = unavailable().m;
      const wants = chain.map(m => m.toLowerCase()).filter(m => !skip.includes(m));
      if (!wants.length) { doneFor = route; return; }
      if (low(picker).startsWith(wants[0])) { doneFor = route; return; }   // already the best available model
      picker.click();
      await sleep(300);
      for (const want of wants) {
        const r = await tryModel(picker, want);
        if (r === 'ok') break;
        if (r === 'disabled') markUnavailable(want);
        if (low(picker).startsWith(want)) break;
      }
      if (items().length) escape();
      doneFor = route;
    } finally { running = false; }
  }

  const parse = v => (Array.isArray(v) ? v : String(v || '').split(',')).map(norm).filter(Boolean);
  chrome.storage.sync.get({ modelChain: CT_DEFAULTS.modelChain }, s => { chain = parse(s.modelChain); ensureModel(); });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area === 'sync' && c.modelChain) { chain = parse(c.modelChain.newValue); doneFor = null; ensureModel(); }
  });

  // Copilot is a single-page app: watch for route changes (new chat, project, etc.).
  let last = location.href;
  setInterval(() => { if (location.href !== last) { last = location.href; ensureModel(); } }, 500);
  // A new chat can also open without a URL change; re-check when the picker shows "Auto" again.
  let pending = 0;
  new MutationObserver(() => {
    if (pending || running || !chain.length) return;
    pending = setTimeout(() => {
      pending = 0;
      const p = findPicker();
      if (p && /^auto/i.test(norm(p.innerText))) { doneFor = null; ensureModel(); }
    }, 500);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
