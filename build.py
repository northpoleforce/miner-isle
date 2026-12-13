"""Assemble a portable, zero-dependency offline build of Miner Isle."""
from pathlib import Path

root = Path(__file__).resolve().parent
page = (root / "index.html").read_text(encoding="utf-8")
css = (root / "style.css").read_text(encoding="utf-8")
css_tag = '<link rel="stylesheet" href="style.css">'
assert css_tag in page, "Missing stylesheet link in index.html"
page = page.replace(css_tag, f"<style>{css}</style>", 1)

for src in ("engine.js", "data.js", "art.js", "app.js"):
    code = (root / src).read_text(encoding="utf-8")
    assert "</script>" not in code, f"Unexpected </script> inside {src}"
    tag = f'<script src="{src}"></script>'
    assert tag in page, f"Missing {tag} in index.html"
    page = page.replace(tag, f"<script>{code}</script>", 1)

dest = root / "output" / "Miner-Isle.html"
dest.parent.mkdir(exist_ok=True)
dest.write_text(page, encoding="utf-8")
print(dest)
