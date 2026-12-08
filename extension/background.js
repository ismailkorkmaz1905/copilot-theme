// Theme rules ship with the extension (theme.css) and are refreshed from GitHub,
// so style fixes arrive without reinstalling. Only CSS is downloaded, never code.
const REMOTE = 'https://raw.githubusercontent.com/ismailkorkmaz1905/copilot-theme/main/extension/theme.css';
const REMOTE_MANIFEST = 'https://raw.githubusercontent.com/ismailkorkmaz1905/copilot-theme/main/extension/manifest.json';
const versionOf = css => Number((css.match(/theme-version:\s*(\d+)/) || [])[1] || 0);

async function loadBundled() {
  const css = await (await fetch(chrome.runtime.getURL('theme.css'))).text();
  const { themeCss = '' } = await chrome.storage.local.get('themeCss');
  if (versionOf(css) >= versionOf(themeCss)) await chrome.storage.local.set({ themeCss: css });
}

async function checkRemote() {
  try {
    const res = await fetch(REMOTE, { cache: 'no-store' });
    if (!res.ok) return;
    const css = await res.text();
    const { themeCss = '' } = await chrome.storage.local.get('themeCss');
    await chrome.storage.local.set({ remoteStyles: versionOf(css), stylesCheckedAt: Date.now() });
    if (css.includes('--rw-') && versionOf(css) > versionOf(themeCss)) {
      await chrome.storage.local.set({ themeCss: css, stylesUpdatedAt: Date.now() });
    }
  } catch (e) { /* offline: keep current rules */ }
  try {
    const res = await fetch(REMOTE_MANIFEST, { cache: 'no-store' });
    if (res.ok) {
      const { version } = await res.json();
      if (version) await chrome.storage.local.set({ latestVersion: version, checkedAt: Date.now() });
    }
  } catch (e) { /* offline */ }
}

chrome.runtime.onInstalled.addListener(async () => {
  await loadBundled();
  await checkRemote();
  chrome.alarms.create('ct-update', { periodInMinutes: 360 });
});
chrome.runtime.onStartup.addListener(checkRemote);
chrome.alarms.onAlarm.addListener(a => { if (a.name === 'ct-update') checkRemote(); });
chrome.runtime.onMessage.addListener((msg, _s, reply) => {
  if (msg === 'ct-open-prompts') { chrome.runtime.openOptionsPage(); return; }
  if (msg === 'ct-check') { checkRemote().then(() => reply(true)); return true; }
});
