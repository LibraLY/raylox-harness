#!/usr/bin/env python3
"""Derive the Raylox desktop artwork from the supplied emblem.

Requires Pillow and NumPy. Run from the repository root:

    python branding/generate_icons.py
"""

from __future__ import annotations

import base64
import io
import struct
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "branding" / "source" / "raylox-logo-source.png"
RESOURCES = ROOT / "apps" / "desktop" / "resources"
WELCOME = ROOT / "apps" / "desktop" / "renderer" / "assets" / "welcome-brand.svg"
TRAY_SIZES = (16, 20, 24, 32, 40, 48, 64)


def trimmed_emblem() -> Image.Image:
    """Trim transparent fringe, make the tile interior opaque and return a square emblem."""
    source = Image.open(SOURCE).convert("RGBA")
    alpha = np.array(source)[..., 3]
    ys, xs = np.where(alpha > 64)
    box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    emblem = source.crop(box)
    red, green, blue, alpha_channel = emblem.split()
    alpha_channel = alpha_channel.point(lambda value: 0 if value < 2 else min(255, round(value * 255 / 253)))
    emblem = Image.merge("RGBA", (red, green, blue, alpha_channel))
    side = max(emblem.size)
    return ImageOps.pad(
        emblem,
        (side, side),
        method=Image.Resampling.LANCZOS,
        color=(0, 0, 0, 0),
        centering=(0.5, 0.5),
    )


def pack_tray_icon(emblem: Image.Image) -> bytes:
    """Pack PNG-compressed RGBA frames in the ICO layout consumed by render-tray-icon.ts."""
    entries: list[tuple[int, bytes]] = []
    for edge in TRAY_SIZES:
        frame = emblem.resize((edge, edge), Image.Resampling.LANCZOS)
        buffer = io.BytesIO()
        frame.save(buffer, format="PNG", optimize=True)
        data = buffer.getvalue()
        width, height = struct.unpack(">II", data[16:24])
        if width != edge or height != edge:
            raise ValueError(f"frame {width}x{height} does not match declared edge {edge}")
        entries.append((edge, data))
    header = bytearray(6 + 16 * len(entries))
    struct.pack_into("<HHH", header, 0, 0, 1, len(entries))
    offset = len(header)
    for index, (edge, data) in enumerate(entries):
        at = 6 + 16 * index
        struct.pack_into("<BBBBHHII", header, at, edge % 256, edge % 256, 0, 0, 1, 32, len(data), offset)
        offset += len(data)
    return bytes(header) + b"".join(data for _, data in entries)


def write_text(path: Path, text: str) -> None:
    """Write UTF-8 with LF line endings so Windows checkouts stay clean."""
    path.write_text(text, newline="\n", encoding="utf-8")


def welcome_wordmark(emblem: Image.Image) -> str:
    """Return the 472 x 40 welcome wordmark with light/dark palette variables."""
    buffer = io.BytesIO()
    emblem.resize((256, 256), Image.Resampling.LANCZOS).save(buffer, format="PNG", optimize=True)
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")
    return f'''<svg width="472" height="40" viewBox="0 0 472 40" fill="none" xmlns="http://www.w3.org/2000/svg">
<style>
  :root {{
    --raylox-ink: #211f1c;
    --raylox-pill-fill: #2c2925;
    --raylox-pill-stroke: #2c2925;
    --raylox-pill-ink: #ffffff;
    --raylox-mark-ring: rgba(33,31,28,0.14);
  }}
  @media (prefers-color-scheme: dark) {{
    :root {{
      --raylox-ink: #ece8e1;
      --raylox-pill-fill: rgba(236,232,225,0.10);
      --raylox-pill-stroke: rgba(236,232,225,0.26);
      --raylox-pill-ink: #ece8e1;
      --raylox-mark-ring: rgba(236,232,225,0.26);
    }}
  }}
  text {{ font-family: Montserrat, "Segoe UI", Arial, sans-serif; }}
</style>
<g transform="translate(115,0)">
  <image x="0" y="1" width="38" height="38" href="data:image/png;base64,{encoded}"/>
  <rect x="0.5" y="1.5" width="37" height="37" rx="7" fill="none" stroke="var(--raylox-mark-ring)" stroke-width="1"/>
  <text x="49" y="30.5" font-size="31" font-weight="600" textLength="98" lengthAdjust="spacingAndGlyphs" fill="var(--raylox-ink)">Raylox</text>
  <rect x="155" y="8" width="86" height="25" rx="4" fill="var(--raylox-pill-fill)" stroke="var(--raylox-pill-stroke)" stroke-width="1"/>
  <text x="161" y="25.8" font-size="13.5" font-weight="600" letter-spacing="1.35" fill="var(--raylox-pill-ink)">HARNESS</text>
</g>
</svg>
'''


def main() -> None:
    emblem = trimmed_emblem()
    emblem.resize((1104, 1104), Image.Resampling.LANCZOS).save(RESOURCES / "icon.png", optimize=True)
    emblem.resize((1024, 1024), Image.Resampling.LANCZOS).save(RESOURCES / "icon-windows.png", optimize=True)
    macos = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    macos.alpha_composite(emblem.resize((880, 880), Image.Resampling.LANCZOS), (72, 72))
    macos.save(RESOURCES / "icon-macos.png", optimize=True)
    (RESOURCES / "tray-windows.ico").write_bytes(pack_tray_icon(emblem))

    buffer = io.BytesIO()
    emblem.resize((256, 256), Image.Resampling.LANCZOS).save(buffer, format="PNG", optimize=True)
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")
    for name in ("icon.svg", "icon-windows.svg", "icon-macos.svg"):
        svg = (
            '<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">\n'
            '<!-- Raylox emblem: supplied by the project owner; raster wrapper around the authoritative PNG icon. -->\n'
            f'<g id="tray-glyph"><image width="1024" height="1024" href="data:image/png;base64,{encoded}"/></g>\n'
            '</svg>\n'
        )
        write_text(RESOURCES / name, svg)
    write_text(WELCOME, welcome_wordmark(emblem))
    print("Generated Raylox desktop icons, tray icon and welcome wordmark.")


if __name__ == "__main__":
    main()
