# Raylox brand assets

The project owner supplied the single source emblem `source/raylox-logo-source.png`
(1254 × 1254 RGBA, rounded-square dark tile with a metallic R). It is the source for
all Raylox artwork in this fork.

`generate_icons.py` (Python 3 with Pillow and NumPy) derives:

- `apps/desktop/resources/icon.png` — 1104 × 1104 full-bleed application artwork.
- `apps/desktop/resources/icon-windows.png` — 1024 × 1024 Windows application icon.
- `apps/desktop/resources/icon-macos.png` — 1024 × 1024 macOS icon with inset padding.
- `apps/desktop/resources/icon*.svg` — self-contained SVG wrappers around the supplied
  raster artwork for tools that require an SVG source path.
- `apps/desktop/resources/tray-windows.ico` — PNG-entry ICO for 16, 20, 24, 32, 40,
  48 and 64 px tray sizes.
- `apps/desktop/renderer/assets/welcome-brand.svg` — 472 × 40 desktop welcome
  wordmark, with light/dark colors using the same graphite, silver and alabaster
  palette as the Web client.

Run from the repository root:

```powershell
python branding/generate_icons.py
```

The Web client's sidebar/blank-home artwork is `packages/client/ui-brand-official/`;
its build imports a 256 × 256 transparent PNG derived from the same source. The
separately installed reversible plugin at `E:\deepseek\raylox-harness` is an earlier
preview of the same visual identity and is not used by the source build.
