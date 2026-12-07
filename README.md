# Copilot Sunset Theme

A personal [Stylus](https://add0n.com/stylus.html) user style for Microsoft 365 Copilot web (copilot.cloud.microsoft, m365.cloud.microsoft).
Peach and magenta by day, neon pink and teal on deep purple by night.

![preview](preview.png)

*Preview is a mockup, not a screenshot.*

## Install
1. Install the Stylus extension in Edge or Chrome.
2. Open: https://raw.githubusercontent.com/ismailkorkmaz1905/copilot-theme/main/copilot-sunset.user.css
3. Click **Install style**. Stylus checks this URL for updates automatically.

## Options
Stylus menu > gear icon next to the style:
- **Mode**: Light (default), Dark, or Follow Windows
- **Accent**: Neon pink (default), Ocean teal, Sunset orange, Night purple, or Custom

![accent presets](preview-accents.png)
- Every color has its own color picker

## How it works
Copilot web uses Fluent UI v9, which exposes its theme as CSS custom properties on `.fui-FluentProvider`. The style overrides those tokens instead of generated class names, so it survives most UI updates.

## License
Style: MIT. Embedded font Figtree: SIL Open Font License 1.1, see `LICENSE-Figtree.txt`.
