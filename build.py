"""Assemble a portable, zero-dependency offline/single-request build of Miner Isle."""
from pathlib import Path
import re

root = Path(__file__).resolve().parent
page = (root / "index.html").read_text(encoding="utf-8")
css = (root / "style.css").read_text(encoding="utf-8")

css_match = re.search(r'<link\s+rel="stylesheet"\s+href="style\.css(?:\?[^"]*)?">', page)
assert css_match, "Missing stylesheet link in index.html"
page = page[: css_match.start()] + f"<style>{css}</style>" + page[css_match.end() :]

for src in ("engine.js", "data.js", "art.js", "app.js"):
    code = (root / src).read_text(encoding="utf-8")
    assert "</script>" not in code, f"Unexpected </script> inside {src}"
    pattern = rf'<script\s+src="{re.escape(src)}(?:\?[^"]*)?"></script>'
    match = re.search(pattern, page)
    assert match, f"Missing {src} script tag in index.html"
    page = page[: match.start()] + f"<script>{code}</script>" + page[match.end() :]

dest = root / "output" / "Miner-Isle.html"
dest.parent.mkdir(exist_ok=True)
dest.write_text(page, encoding="utf-8")
print(dest)
