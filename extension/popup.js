const $ = id => document.getElementById(id);
let s = { ...CT_DEFAULTS };

for (const [key, a] of Object.entries(CT_ACCENTS)) {
  const b = document.createElement('button');
  b.dataset.v = key; b.title = a.label;
  b.style.background = `linear-gradient(135deg, ${a.light} 50%, ${a.dark} 50%)`;
  $('accent').appendChild(b);
}

function paint() {
  $('enabled').checked = s.enabled;
  document.body.classList.toggle('off', !s.enabled);
  for (const b of $('mode').children) b.classList.toggle('on', b.dataset.v === s.mode);
  for (const b of $('accent').children) b.classList.toggle('on', b.dataset.v === s.accent);
  $('custom').value = s.custom;
  $('autoModel').value = s.autoModel;
  $('custom').parentElement.classList.toggle('on', s.accent === 'custom');
}
function save(patch) { Object.assign(s, patch); paint(); chrome.storage.sync.set(patch); }

chrome.storage.sync.get(CT_DEFAULTS, v => { s = v; paint(); });
$('enabled').onchange = e => save({ enabled: e.target.checked });
$('mode').onclick = e => e.target.dataset.v && save({ mode: e.target.dataset.v });
$('accent').onclick = e => e.target.dataset.v && save({ accent: e.target.dataset.v });
$('autoModel').onchange = e => save({ autoModel: e.target.value });
$('custom').oninput = e => save({ accent: 'custom', custom: e.target.value });
$('check').onclick = () => {
  $('status').textContent = '...';
  chrome.runtime.sendMessage('ct-check', () => {
    chrome.storage.local.get({ themeCss: '' }, ({ themeCss }) => {
      const v = (themeCss.match(/theme-version:\s*(\d+)/) || [])[1] || '?';
      $('status').textContent = 'Rules v' + v;
    });
  });
};
