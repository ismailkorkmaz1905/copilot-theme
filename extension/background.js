importScripts('prompts-seed.js');   // CT_SEED_PROMPTS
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

// New default prompts reach users who already edited their list: add seeds they have not seen yet.
// A seed the user deleted is not added again (its id stays in seenSeeds).
async function mergeSeeds() {
  const { prompts, seenSeeds = [] } = await chrome.storage.local.get(['prompts', 'seenSeeds']);
  const ids = CT_SEED_PROMPTS.map(p => p.id);
  if (prompts) {
    const have = new Set(prompts.map(p => p.id).filter(Boolean));
    const titles = new Set(prompts.map(p => p.title));
    const add = CT_SEED_PROMPTS.filter(p => !seenSeeds.includes(p.id) && !have.has(p.id) && !titles.has(p.title));
    if (add.length) await chrome.storage.local.set({ prompts: [...prompts, ...add] });
  }
  await chrome.storage.local.set({ seenSeeds: [...new Set([...seenSeeds, ...ids])] });
}

chrome.runtime.onInstalled.addListener(async () => {
  await mergeSeeds();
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
