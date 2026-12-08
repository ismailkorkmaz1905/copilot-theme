// Prompt library: a small button on each Copilot message box that inserts a saved prompt.
(() => {
  if (window !== window.top) return;
  let prompts = [];
  let enabled = true;

  const css = document.createElement('style');
  css.id = 'ct-pl-style';
  css.textContent = `
  .ct-pl-btn { position: absolute; top: 10px; right: 14px; z-index: 5; display: inline-flex; align-items: center; gap: 6px;
    height: 26px; padding: 0 10px; border-radius: 13px; border: 1px solid var(--rw-border, #ccc);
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

  const editors = () => [...document.querySelectorAll('[contenteditable="true"], textarea')]
    .filter(e => e.offsetParent !== null && e.getBoundingClientRect().width > 200);

  // The message box is the first ancestor of the editor that paints a background.
  function boxOf(ed) {
    let el = ed.parentElement;
    for (let i = 0; el && el !== document.body && i < 10; i++, el = el.parentElement) {
      const bg = getComputedStyle(el).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return el;
    }
    return ed.parentElement;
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
    const sel = getSelection();
    sel.selectAllChildren(ed); sel.collapseToEnd();
    if (ed.innerText.trim()) document.execCommand('insertText', false, '\n\n');
    if (!document.execCommand('insertText', false, text)) {
      ed.dispatchEvent(new InputEvent('beforeinput', { inputType: 'insertFromPaste', data: text, bubbles: true, cancelable: true }));
    }
  }

  let menu = null;
  function closeMenu() { menu?.remove(); menu = null; }
  function openMenu(btn, ed) {
    closeMenu();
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

  function attachButtons() {
    if (!enabled) { document.querySelectorAll('.ct-pl-btn').forEach(b => b.remove()); return; }
    if (!css.isConnected) document.documentElement.appendChild(css);
    for (const ed of editors()) {
      const box = boxOf(ed);
      if (!box || box.querySelector(':scope > .ct-pl-btn')) continue;
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ct-pl-btn';
      btn.title = 'Insert a saved prompt';
      btn.textContent = 'Prompts';
      btn.onmousedown = e => e.preventDefault();          // keep the editor's focus and caret
      btn.onclick = e => { e.preventDefault(); e.stopPropagation(); menu ? closeMenu() : openMenu(btn, ed); };
      box.appendChild(btn);
    }
  }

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
