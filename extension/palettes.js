// Shared by content script and popup.
const CT_DEFAULTS = { enabled: true, mode: 'light', accent: 'turquoise', custom: '#0A7E8C', autoModel: 'Opus 5.5' };

const CT_BASE = {
  light: { canvas: '#F2FAFA', side: '#E4F3F3', surface: '#FFFFFF', surface2: '#D4ECEC', border: '#C7E2E2',
           text: '#0F2A33', text2: '#4B6770', bubble: '#D9F2F3' },
  dark:  { canvas: '#0B1420', side: '#0E1A28', surface: '#122030', surface2: '#1A2C40', border: '#24384F',
           text: '#E8F4F6', text2: '#9DB6BF', bubble: '#12343C' }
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

function ctVarsBlock(scheme, accent) {
  const b = CT_BASE[scheme];
  const hover = scheme === 'light'
    ? `color-mix(in srgb, ${accent} 82%, black)`
    : `color-mix(in srgb, ${accent} 75%, white)`;
  const onAccent = scheme === 'light' ? '#FFFFFF' : b.canvas;
  return `color-scheme: ${scheme} !important;
  --rw-canvas: ${b.canvas} !important; --rw-side: ${b.side} !important; --rw-surface: ${b.surface} !important;
  --rw-surface2: ${b.surface2} !important; --rw-border: ${b.border} !important; --rw-text: ${b.text} !important;
  --rw-text2: ${b.text2} !important; --rw-bubble: ${b.bubble} !important;
  --rw-accent: ${accent} !important; --rw-accent-h: ${hover} !important; --rw-on-accent: ${onAccent} !important;`;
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
