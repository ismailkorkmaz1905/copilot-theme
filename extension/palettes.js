// Shared by content script and popup.
const CT_DEFAULTS = { enabled: true, mode: 'light', accent: 'turquoise', custom: '#0A7E8C', modelChain: 'Opus 5.5, Sonnet 5.5, GPT-6.2 Sol', promptButton: true };

const CT_BASE = {
  light: { text: '#16212B', text2: '#53616C' },
  dark:  { text: '#E9EEF2', text2: '#9AA8B3' }
};

// [light accent, dark accent]
const CT_ACCENTS = {
  turquoise: { label: 'Turquoise', light: '#0A7E8C', dark: '#30D5C8' },
  blue:      { label: 'Blue',      light: '#1F5FBF', dark: '#6AA8FF' },
  green:     { label: 'Green',     light: '#2B7A3D', dark: '#5FD38A' },
  orange:    { label: 'Orange',    light: '#B93D0A', dark: '#FF9F43' },
  pink:      { label: 'Pink',      light: '#CC1F69', dark: '#FF5FAE' },
  purple:    { label: 'Purple',    light: '#7034D6', dark: '#B98CFF' }
};

// Backgrounds, borders and the message bubble are tinted with the accent,
// so picking another accent recolors the whole page, not only buttons and links.
function ctVarsBlock(scheme, accent) {
  const b = CT_BASE[scheme];
  const mix = (pct, base) => `color-mix(in srgb, ${accent} ${pct}%, ${base})`;
  const light = scheme === 'light';
  const bg = light ? '#FFFFFF' : '#0A0F17';
  const v = {
    canvas:   light ? mix(4, bg)  : mix(5, bg),
    side:     light ? mix(9, bg)  : mix(8, bg),
    surface:  light ? '#FFFFFF'   : mix(11, bg),
    surface2: light ? mix(16, bg) : mix(18, bg),
    border:   light ? mix(22, bg) : mix(26, bg),
    bubble:   light ? mix(14, bg) : mix(24, bg),
    text: b.text, text2: b.text2,
    accent,
    'accent-h': light ? `color-mix(in srgb, ${accent} 82%, black)` : `color-mix(in srgb, ${accent} 75%, white)`,
    'on-accent': light ? '#FFFFFF' : '#0A0F17'
  };
  return `color-scheme: ${scheme} !important;\n` +
    Object.entries(v).map(([k, val]) => `  --rw-${k}: ${val} !important;`).join('\n');
}

function ctAccentFor(settings, scheme) {
  if (settings.accent === 'custom') return settings.custom;
  return (CT_ACCENTS[settings.accent] || CT_ACCENTS.turquoise)[scheme];
}

function ctVariablesCss(settings) {
  const sel = ':root, .fui-FluentProvider';
  const common = `${sel} {
  --radius: 16px !important;
  --ui-font: 'CT Figtree', 'Figtree', 'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif;
  --mono-font: 'JetBrains Mono', 'Cascadia Mono', Consolas, monospace;
}\n`;
  const light = `${sel} { ${ctVarsBlock('light', ctAccentFor(settings, 'light'))} }`;
  const dark = `${sel} { ${ctVarsBlock('dark', ctAccentFor(settings, 'dark'))} }`;
  if (settings.mode === 'dark') return common + dark;
  if (settings.mode === 'system') return common + light + `\n@media (prefers-color-scheme: dark) { ${dark} }`;
  return common + light;
}
