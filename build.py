"""Build Miner Isle single-file bundle, content-hashed modular refs, version manifest, and release kit."""
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import zipfile

root = Path(__file__).resolve().parent
version = (root / "VERSION").read_text(encoding="utf-8").strip()
assert re.fullmatch(r"\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?", version), f"Invalid VERSION: {version}"

ASSETS = ("style.css", "engine.js", "data.js", "art.js", "pineacam.js", "story.js", "app.js")


def sha8(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:8]


asset_hashes = {name: sha8(root / name) for name in ASSETS}

# 1. Sync per-file content hashes in index.html so modular deployments NEVER suffer cache skew.
index_path = root / "index.html"
index_src = index_path.read_text(encoding="utf-8")

index_updated = re.sub(
    r'href="style\.css(?:\?[^"]*)?"',
    f'href="style.css?h={asset_hashes["style.css"]}"',
    index_src,
    count=1,
)
for js in ("engine.js", "data.js", "art.js", "pineacam.js", "story.js", "app.js"):
    index_updated = re.sub(
        rf'src="{re.escape(js)}(?:\?[^"]*)?"',
        f'src="{js}?h={asset_hashes[js]}"',
        index_updated,
        count=1,
    )

# Compute deterministic, idempotent aggregate buildId from VERSION + canonical index.html + all asset hashes.
meta_tag_pattern = r'<meta name="miner-isle-build" content="[^"]*">'
if not re.search(meta_tag_pattern, index_updated):
    index_updated = index_updated.replace(
        '<meta name="theme-color" content="#eaf7f8">',
        '<meta name="theme-color" content="#eaf7f8">\n  <meta name="miner-isle-build" content="">',
        1,
    )
canonical_index = re.sub(meta_tag_pattern, '<meta name="miner-isle-build" content="">', index_updated)
agg = hashlib.sha256()
agg.update(version.encode("utf-8"))
agg.update(canonical_index.encode("utf-8"))
for name in ASSETS:
    agg.update(asset_hashes[name].encode("utf-8"))
build_hash = agg.hexdigest()[:8]
build_id = f"{version}-{build_hash}"

meta_tag = f'<meta name="miner-isle-build" content="{build_id}">'
index_updated = re.sub(meta_tag_pattern, meta_tag, index_updated, count=1)

if index_updated != index_src:
    index_path.write_text(index_updated, encoding="utf-8")

# 2. Assemble zero-dependency single-request HTML bundle.
page = index_updated
css = (root / "style.css").read_text(encoding="utf-8")
css_match = re.search(r'<link\s+rel="stylesheet"\s+href="style\.css(?:\?[^"]*)?">', page)
assert css_match, "Missing stylesheet link in index.html"
page = page[: css_match.start()] + f"<style>{css}</style>" + page[css_match.end() :]

for src in ("engine.js", "data.js", "art.js", "pineacam.js", "story.js", "app.js"):
    code = (root / src).read_text(encoding="utf-8")
    assert "</script>" not in code, f"Unexpected </script> inside {src}"
    pattern = rf'<script\s+src="{re.escape(src)}(?:\?[^"]*)?"></script>'
    match = re.search(pattern, page)
    assert match, f"Missing {src} script tag in index.html"
    page = page[: match.start()] + f"<script>{code}</script>" + page[match.end() :]

out_dir = root / "output"
out_dir.mkdir(exist_ok=True)
dest_html = out_dir / "Miner-Isle.html"
dest_html.write_text(page, encoding="utf-8")

# 2b. Assemble zero-dependency single-file Roadshow Scenario Opening (output/The-Last-Light.html).
ll_src_path = root / "last-light.html"
dest_ll = out_dir / "The-Last-Light.html"
if ll_src_path.exists():
    ll_page = ll_src_path.read_text(encoding="utf-8")
    for src in ("engine.js", "art.js"):
        code = (root / src).read_text(encoding="utf-8")
        pattern = rf'<script\s+src="{re.escape(src)}(?:\?[^"]*)?"></script>'
        match = re.search(pattern, ll_page)
        if match:
            ll_page = ll_page[: match.start()] + f"<script>{code}</script>" + ll_page[match.end() :]
    ll_page = ll_page.replace("location.href = 'pitch.html?slide=1'", "location.href = '../pitch.html?slide=1'")
    ll_page = ll_page.replace("location.href = 'index.html?demo=1'", "location.href = 'Miner-Isle.html?demo=1'")
    ll_page = ll_page.replace('href="index.html?demo=1"', 'href="Miner-Isle.html?demo=1"')
    dest_ll.write_text(ll_page, encoding="utf-8")

# 3. Emit lightweight version.json manifest for runtime update watchdog.
manifest = {
    "version": version,
    "buildId": build_id,
    "builtAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "assets": asset_hashes,
    "notes": "支持自动版本更新提示、浏览器前进后退历史路由、无损存档迁移与重置",
}
dest_ver = out_dir / "version.json"
dest_ver.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# 4. Also write root version.json for local static server testing & consistent relative path.
(root / "version.json").write_text(dest_ver.read_text(encoding="utf-8"), encoding="utf-8")

# 5. Rebuild complete release kit zip.
out_zip = out_dir / "Miner-Isle-kit.zip"
kit_files = [
    "VERSION",
    "version.json",
    "README.md",
    ".gitignore",
    "index.html",
    "style.css",
    "engine.js",
    "data.js",
    "art.js",
    "pineacam.js",
    "story.js",
    "app.js",
    "last-light.html",
    "pitch.html",
    "build.py",
    "verify.py",
    "assets/icon.svg",
    "assets/preview.png",
    *[str(p.relative_to(root)) for p in sorted((root / "assets" / "sfx").glob("*.mp3"))],
    "tests/engine.test.js",
    "tests/flow.py",
    "tests/pineacam.test.py",
    "tests/last_light_pitch.py",
    "output/Miner-Isle.html",
    "output/The-Last-Light.html",
    "output/version.json",
    "output/pdf/Miner-Isle.pdf",
    *[str(p.relative_to(root)) for p in sorted((root / "docs").glob("*.md"))],
]
with zipfile.ZipFile(out_zip, "w", zipfile.ZIP_DEFLATED) as zf:
    for rel in kit_files:
        p = root / rel
        if p.exists():
            zf.write(p, f"Miner-Isle/{rel}")

print(f"Built {build_id} -> {dest_html} & {dest_ver} & {out_zip} ({len(kit_files)} files)")
