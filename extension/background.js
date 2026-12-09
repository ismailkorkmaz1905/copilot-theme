importScripts('prompts-seed.js');   // CT_SEED_PROMPTS
// Theme rules ship with the extension (theme.css). The extension makes no network calls;
// updates arrive only when a new version is installed from the zip.
async function loadBundled() {
  const css = await (await fetch(chrome.runtime.getURL('theme.css'))).text();
  await chrome.storage.local.set({ themeCss: css });
  // Clear keys left by versions that checked GitHub.
  await chrome.storage.local.remove(['remoteStyles', 'stylesCheckedAt', 'stylesUpdatedAt', 'latestVersion', 'checkedAt']);
  if (chrome.alarms) chrome.alarms.clearAll();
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
    // A newer revision of a default prompt replaces the old one, unless the user edited it.
    let changed = add.length > 0;
    const updated = prompts.map(p => {
      const seed = CT_SEED_PROMPTS.find(x => x.id && x.id === p.id);
      if (seed && !p.edited && (seed.rev || 1) > (p.rev || 1)) { changed = true; return { ...seed }; }
      return p;
    });
    if (changed) await chrome.storage.local.set({ prompts: [...updated, ...add] });
  }
  await chrome.storage.local.set({ seenSeeds: [...new Set([...seenSeeds, ...ids])] });
}

chrome.runtime.onInstalled.addListener(async () => {
  await mergeSeeds();
  await loadBundled();
});
chrome.runtime.onStartup.addListener(loadBundled);
chrome.runtime.onMessage.addListener(msg => {
  if (msg === 'ct-open-prompts') chrome.runtime.openOptionsPage();
});
