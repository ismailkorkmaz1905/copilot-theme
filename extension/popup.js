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
// ---- version info ----
const running = chrome.runtime.getManifest().version;
const ZIP = 'https://github.com/ismailkorkmaz1905/copilot-theme/archive/refs/heads/main.zip';
$('ver').textContent = 'v' + running;
const newer = (a, b) => {           // is a > b ?
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};
function notice(html) { $('notice').innerHTML = html; $('notice').hidden = !html; }
async function showVersionState() {
  // Files replaced on disk but the extension not reloaded yet: Chrome still runs the old code.
  try {
    const onDisk = (await (await fetch(chrome.runtime.getURL('manifest.json'))).json()).version;
    if (onDisk !== running) {
      return notice(`v${onDisk} is on disk but v${running} is still running. Click the reload arrow on Copilot Theme in <b>chrome://extensions</b>, then reload Copilot.`);
    }
  } catch (e) {}
  const { latestVersion, themeCss = '' } = await chrome.storage.local.get(['latestVersion', 'themeCss']);
  const rules = (themeCss.match(/theme-version:\s*(\d+)/) || [])[1] || '?';
  $('status').textContent = 'Styles v' + rules;
  if (latestVersion && newer(latestVersion, running)) {
    notice(`You are on v${running}. v${latestVersion} is available: <a href="${ZIP}" target="_blank">download</a>, copy its <b>extension</b> folder over your current one, then click the reload arrow in <b>chrome://extensions</b>.`);
  } else notice('');
}
showVersionState();
chrome.runtime.sendMessage('ct-check', () => showVersionState());   // quiet check on open

$('check').onclick = () => {
  $('status').textContent = 'Checking...';
  chrome.runtime.sendMessage('ct-check', () => showVersionState());
};
