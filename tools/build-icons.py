#!/usr/bin/env python3
"""Build assets/icons/sprite.svg from the individual icons in assets/icons/src/.

Usage (from the project root):
    python3 tools/build-icons.py

Each source file becomes a <symbol id="i-<filename>">, used in HTML as:
    <svg class="icon"><use href="assets/icons/sprite.svg#i-leaf"></use></svg>
Icons inherit their colour from CSS `color` (they use currentColor).
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "icons" / "src"
OUT = ROOT / "assets" / "icons" / "sprite.svg"

ROOT_ATTRS = ("viewBox", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin")

symbols = []
for path in sorted(SRC.glob("*.svg")):
    svg = path.read_text(encoding="utf-8")
    root = re.search(r"<svg\b([^>]*)>", svg)
    inner = re.search(r"<svg\b[^>]*>(.*)</svg>", svg, re.S)
    if not root or not inner:
        raise SystemExit(f"Could not parse {path.name}")
    attrs = []
    for name in ROOT_ATTRS:
        m = re.search(rf'\s{name}="([^"]*)"', root.group(1))
        if m:
            attrs.append(f'{name}="{m.group(1)}"')
    body = re.sub(r"\s+", " ", inner.group(1)).strip()
    symbols.append(f'  <symbol id="i-{path.stem}" {" ".join(attrs)}>{body}</symbol>')

OUT.write_text(
    '<svg xmlns="http://www.w3.org/2000/svg">\n'
    + "\n".join(symbols)
    + "\n</svg>\n",
    encoding="utf-8",
)
print(f"Wrote {OUT.relative_to(ROOT)} with {len(symbols)} icons")
