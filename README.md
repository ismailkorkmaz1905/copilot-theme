# Copilot Turquoise Theme

A personal [Stylus](https://add0n.com/stylus.html) user style for Microsoft 365 Copilot web (copilot.cloud.microsoft, m365.cloud.microsoft).
Turquoise on cool white by day, turquoise on deep navy by night.

![preview](preview.png)

*Preview is a mockup, not a screenshot.*

## Chrome / Edge extension (recommended)
A small extension in `extension/` does the same without Stylus: a toolbar popup with Light / Dark / System, accent swatches, a custom color, an option that picks your preferred model (default Opus 5.5) whenever Copilot opens or a new chat starts, and a prompt library: a **Prompts** button on each message box inserts a saved prompt in one click (edit them under Manage prompts; export/import as JSON). Changes apply instantly. Theme rules (`extension/theme.css`) refresh from this repo every 6 hours; bump `theme-version` when changing them.

1. Download this repo (Code > Download ZIP) and extract it.
2. Open `chrome://extensions` (or `edge://extensions`), turn on **Developer mode**.
3. **Load unpacked** and pick the `extension` folder.
4. Pin the extension and open Copilot.

## Stylus user style (alternative)
1. Install the Stylus extension in Edge or Chrome.
2. Open: https://raw.githubusercontent.com/ismailkorkmaz1905/copilot-theme/main/copilot-sunset.user.css
3. Click **Install style**. Stylus checks this URL for updates automatically.

## Options
Stylus menu > gear icon next to the style:
- **Mode**: Light (default), Dark, or Follow Windows
- **Accent**: Turquoise (default, uses the color pickers), Neon pink, Sunset orange, Night purple
- Every color has its own color picker

## How it works
Copilot web uses Fluent UI v9, which exposes its theme as CSS custom properties on `.fui-FluentProvider`. The style overrides those tokens instead of generated class names, so it survives most UI updates.

## License
Style: MIT. Embedded font Figtree: SIL Open Font License 1.1, see `LICENSE-Figtree.txt`.
