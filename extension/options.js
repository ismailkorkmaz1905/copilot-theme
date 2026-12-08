const $ = id => document.getElementById(id);
let prompts = [];
let timer = 0;

function save() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    chrome.storage.local.set({ prompts }, () => { $('saved').textContent = 'Saved ' + new Date().toLocaleTimeString(); });
  }, 300);
}

function render() {
  const list = $('list');
  list.textContent = '';
  prompts.forEach((p, i) => {
    const row = $('row').content.firstElementChild.cloneNode(true);
    const title = row.querySelector('.title'), text = row.querySelector('.text');
    title.value = p.title; text.value = p.text;
    title.oninput = () => { p.title = title.value; p.edited = true; save(); };
    text.oninput = () => { p.text = text.value; p.edited = true; save(); };
    row.querySelector('.del').onclick = () => {
      if (!confirm(`Delete "${p.title || 'Untitled'}"?`)) return;
      prompts.splice(i, 1); save(); render();
    };
    row.querySelector('.up').onclick = () => { if (i > 0) { [prompts[i - 1], prompts[i]] = [prompts[i], prompts[i - 1]]; save(); render(); } };
    row.querySelector('.down').onclick = () => { if (i < prompts.length - 1) { [prompts[i + 1], prompts[i]] = [prompts[i], prompts[i + 1]]; save(); render(); } };
    list.appendChild(row);
  });
}

chrome.storage.local.get({ prompts: null }, s => { prompts = s.prompts || structuredClone(CT_SEED_PROMPTS); render(); });

$('add').onclick = () => {
  prompts.unshift({ title: 'New prompt', text: 'Goal:\nContext:\nSource:\nExpectations:\n' });
  save(); render();
  document.querySelector('.title')?.select();
};
$('reset').onclick = () => {
  if (!confirm('Replace all prompts with the default set?')) return;
  prompts = structuredClone(CT_SEED_PROMPTS); save(); render();
};
$('export').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(prompts, null, 2)], { type: 'application/json' }));
  a.download = 'copilot-prompts.json'; a.click();
};
$('import').onchange = async e => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(data) || !data.every(p => typeof p.title === 'string' && typeof p.text === 'string')) throw new Error();
    prompts = data; save(); render();
  } catch { alert('That file is not a prompt export.'); }
  e.target.value = '';
};
