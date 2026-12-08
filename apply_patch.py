#!/usr/bin/env python3
"""Run from the project root (next to index.html):  python apply_patch.py
Updates index.html: new Vercel URL, cinematic.css link, Lenis + GSAP + cinematic.js.
Safe to run twice. Makes index.html.bak first."""
import shutil, sys
from pathlib import Path

p = Path("index.html")
if not p.exists():
    sys.exit("index.html not found - run this from the project root.")
html = p.read_text(encoding="utf-8")
shutil.copy(p, "index.html.bak")

html = html.replace("saidbouzidi-portfolio.vercel.app", "saidbouzidi.vercel.app")

css_old = '<link rel="stylesheet" href="assets/css/style.css">'
css_new = css_old + '\n  <link rel="stylesheet" href="assets/css/cinematic.css">'
if "cinematic.css" not in html:
    if css_old not in html:
        sys.exit("Could not find the style.css link.")
    html = html.replace(css_old, css_new)

js_old = '<script src="assets/js/script.js"></script>'
js_new = '''<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="assets/js/script.js"></script>
  <script src="assets/js/cinematic.js"></script>'''
if "cinematic.js" not in html:
    if js_old not in html:
        sys.exit("Could not find the script.js tag.")
    html = html.replace(js_old, js_new)

p.write_text(html, encoding="utf-8")
print("index.html updated (backup: index.html.bak)")
