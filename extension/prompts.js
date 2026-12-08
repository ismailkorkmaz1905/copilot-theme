// Prompt library: a small button on each Copilot message box that inserts a saved prompt.
(() => {
  if (window !== window.top) return;
  let prompts = [];
  let enabled = true;

  const css = document.createElement('style');
  css.id = 'ct-pl-style';
  css.textContent = `
  .ct-pl-btn { position: fixed; z-index: 2147482000; display: inline-flex; align-items: center; gap: 6px;
    height: 24px; padding: 0 10px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,.08); border: 1px solid var(--rw-border, #ccc);
    background: var(--rw-surface, #fff); color: var(--rw-text, #222); font: 500 12px/1 var(--ui-font, system-ui); cursor: pointer; opacity: .85; }
  .ct-pl-btn:hover { opacity: 1; border-color: var(--rw-accent, #0A7E8C); color: var(--rw-accent, #0A7E8C); }
  .ct-pl-menu { position: fixed; z-index: 2147483000; width: 340px; max-height: 360px; overflow: auto; padding: 6px;
    background: var(--rw-surface, #fff); color: var(--rw-text, #222); border: 1px solid var(--rw-border, #ccc);
    border-radius: 12px; box-shadow: 0 8px 28px rgba(0,0,0,.18); font: 13px/1.35 var(--ui-font, system-ui); }
  .ct-pl-item { display: block; width: 100%; text-align: left; border: 0; background: none; color: inherit; font: inherit;
    padding: 8px 10px; border-radius: 8px; cursor: pointer; }
  .ct-pl-item:hover, .ct-pl-item:focus { background: var(--rw-surface2, #eee); outline: none; }
  .ct-pl-item small { display: block; color: var(--rw-text2, #666); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }
  .ct-pl-foot { display: block; width: 100%; text-align: left; border: 0; border-top: 1px solid var(--rw-border, #ddd); background: none;
    color: var(--rw-accent, #0A7E8C); font: inherit; padding: 8px 10px 4px; margin-top: 4px; cursor: pointer; }
  .ct-pl-empty { padding: 10px; color: var(--rw-text2, #666); }`;

  // Only real message boxes get the button, not editable answer cards such as email drafts.
  // A message box has a placeholder/label like "Message Copilot" or a microphone button next to it.
  function isComposer(ed) {
    const hint = ['placeholder', 'aria-placeholder', 'data-placeholder', 'aria-label']
      .map(a => ed.getAttribute(a) || '').join(' ');
    if (/message|ask|task|prompt|chat|create|anything|reply/i.test(hint)) return true;
    const box = boxOf(ed);
    return !!box?.querySelector('button[aria-label*="mic" i], button[aria-label*="dictat" i], button[aria-label*="voice" i], button[title*="dictat" i]');
  }
  const editors = () => [...document.querySelectorAll('[contenteditable="true"], textarea')]
    .filter(e => e.offsetParent !== null && e.getBoundingClientRect().width > 200 && isComposer(e));

  // The message box is the first ancestor of the editor that paints a background.
  function boxOf(ed) {
    let el = ed.parentElement;
    for (let i = 0; el && el !== document.body && i < 10; i++, el = el.parentElement) {
      const bg = getComputedStyle(el).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return el;
    }
    return ed.parentElement || null;
  }

  function insert(ed, text) {
    ed.focus();
    if (ed.tagName === 'TEXTAREA') {
      const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
      const before = ed.value ? ed.value + '\n\n' : '';
      set.call(ed, before + text);
      ed.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    // Rich editors (Lexical etc.) listen for real input events; insertText goes through them.
    // insertText drops "\n" in Copilot's editor, so insert line by line with real line breaks.
    const sel = getSelection();
    sel.selectAllChildren(ed); sel.collapseToEnd();
    const lines = text.split('\n');
    const br = () => document.execCommand('insertLineBreak') || document.execCommand('insertParagraph');
    if (ed.innerText.trim()) { br(); br(); }
    lines.forEach((line, i) => {
      if (i) br();
      if (line) document.execCommand('insertText', false, line);
    });
  }

  let menu = null;
  function closeMenu() { menu?.remove(); menu = null; }
  function openMenu(btn, ed) {
    closeMenu();
    if (!btn?.isConnected || !ed?.isConnected) return;
    menu = document.createElement('div');
    menu.className = 'ct-pl-menu';
    if (!prompts.length) menu.innerHTML = '<div class="ct-pl-empty">No prompts yet.</div>';
    prompts.forEach(p => {
      const b = document.createElement('button');
      b.className = 'ct-pl-item';
      b.textContent = p.title;
      const s = document.createElement('small'); s.textContent = p.text.replace(/\s+/g, ' ').slice(0, 90);
      b.appendChild(s);
      b.onclick = e => { e.preventDefault(); e.stopPropagation(); closeMenu(); insert(ed, p.text); };
      menu.appendChild(b);
    });
    const manage = document.createElement('button');
    manage.className = 'ct-pl-foot'; manage.textContent = 'Manage prompts...';
    manage.onclick = () => { closeMenu(); chrome.runtime.sendMessage('ct-open-prompts'); };
    menu.appendChild(manage);
    document.body.appendChild(menu);
    const r = btn.getBoundingClientRect();
    const h = Math.min(menu.scrollHeight, 360);
    const top = r.top - h - 8 > 8 ? r.top - h - 8 : r.bottom + 8;   // open upwards when there is room
    menu.style.top = top + 'px';
    menu.style.left = Math.max(8, Math.min(r.right - 340, innerWidth - 348)) + 'px';
  }
  document.addEventListener('mousedown', e => { if (menu && !menu.contains(e.target) && !e.target.closest('.ct-pl-btn')) closeMenu(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); }, true);

  // One floating button per message box, placed just above its top-right corner,
  // so it never covers Copilot's own controls inside the box.
  const buttons = new Map();   // editor -> button
  function place(ed, btn) {
    const box = ed.isConnected ? boxOf(ed) : null;
    if (!box) { btn.style.display = 'none'; return; }      // message box was removed from the page
    const r = box.getBoundingClientRect();
    const hidden = ed.offsetParent === null || r.width < 200 || r.bottom < 0 || r.top > innerHeight;
    btn.style.display = hidden ? 'none' : '';
    if (hidden) return;
    btn.style.top = Math.max(4, r.top - 30) + 'px';
    btn.style.left = (r.right - btn.offsetWidth - 16) + 'px';
  }
  function attachButtons() {
    if (!enabled) { buttons.forEach(b => b.remove()); buttons.clear(); closeMenu(); return; }
    if (!css.isConnected) document.documentElement.appendChild(css);
    for (const [ed, btn] of buttons) if (!ed.isConnected) { btn.remove(); buttons.delete(ed); }
    for (const ed of editors()) {
      if (buttons.has(ed)) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ct-pl-btn';
      btn.title = 'Insert a saved prompt';
      btn.textContent = 'Prompts';
      btn.onmousedown = e => e.preventDefault();          // keep the editor's focus and caret
      btn.onclick = e => { e.preventDefault(); e.stopPropagation(); menu ? closeMenu() : openMenu(btn, ed); };
      document.documentElement.appendChild(btn);
      buttons.set(ed, btn);
    }
    buttons.forEach((btn, ed) => place(ed, btn));
  }
  const reposition = () => buttons.forEach((btn, ed) => {
    if (!ed.isConnected) { btn.remove(); buttons.delete(ed); return; }
    place(ed, btn);
  });
  addEventListener('resize', reposition);
  addEventListener('scroll', reposition, true);
  setInterval(reposition, 700);

  chrome.storage.local.get({ prompts: null }, s => { prompts = s.prompts || CT_SEED_PROMPTS; attachButtons(); });
  chrome.storage.sync.get({ enabled: true, promptButton: true }, s => { enabled = s.enabled && s.promptButton; attachButtons(); });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area === 'local' && c.prompts) prompts = c.prompts.newValue || CT_SEED_PROMPTS;
    if (area === 'sync' && (c.enabled || c.promptButton)) {
      chrome.storage.sync.get({ enabled: true, promptButton: true }, s => { enabled = s.enabled && s.promptButton; attachButtons(); });
    }
  });
  let t = 0;
  new MutationObserver(() => { if (!t) t = setTimeout(() => { t = 0; attachButtons(); }, 500); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
