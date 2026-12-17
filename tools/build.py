#!/usr/bin/env python3
"""Build the static site with content-versioned local asset URLs."""
from hashlib import sha256
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'dist'


def version(data):
    return sha256(data).hexdigest()[:12]


def replace_url(text, path, digest):
    # Match complete local references, including an existing version query.
    pattern = re.compile(r'(?<![\w/.-])(\./)?' + re.escape(path) + r'(?:\?v=[\w.-]+)?(?=[\s"\'\)])')
    return pattern.sub(lambda match: (match.group(1) or '') + path + '?v=' + digest, text)


OUT.mkdir(exist_ok=True)
shutil.copytree(ROOT / 'assets', OUT / 'assets', dirs_exist_ok=True)
shutil.copytree(ROOT / 'legal', OUT / 'legal', dirs_exist_ok=True)
assets = {p.relative_to(ROOT).as_posix(): version(p.read_bytes())
          for p in (ROOT / 'assets').rglob('*') if p.is_file()}

for name in ('styles.css', 'script.js'):
    text = (ROOT / name).read_text(encoding='utf-8')
    for path, digest in assets.items():
        text = replace_url(text, path, digest)
    (OUT / name).write_text(text, encoding='utf-8')

for page in ('index.html', 'join.html', 'games.html', 'companions.html', 'reviews.html', 'experience.html'):
    html = (ROOT / page).read_text(encoding='utf-8')
    for path, digest in assets.items():
        html = replace_url(html, path, digest)
    for name in ('styles.css', 'script.js'):
        html = replace_url(html, name, version((OUT / name).read_bytes()))
    (OUT / page).write_text(html, encoding='utf-8')
print('Built dist with content-versioned assets.')
