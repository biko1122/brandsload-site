"""List every placeholder still left in the built site, so nothing ships by accident.
Usage: python check_placeholders.py   (run after python build.py). Exit code 1 if any are left."""
import os, re, sys, collections
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
found = collections.defaultdict(set)
for dp, _, fs in os.walk(ROOT):
    for f in fs:
        if not f.endswith(".html"): continue
        p = os.path.join(dp, f); h = open(p, encoding="utf-8").read()
        for m in re.finditer(r'class="?ph"?>([^<]+)<', h): found[m.group(1).strip()].add(os.path.relpath(p, ROOT).replace(os.sep, "/"))
        for m in re.finditer(r'>(\[[^<\]]{3,80}\])<', h): found[m.group(1)].add(os.path.relpath(p, ROOT).replace(os.sep, "/"))
        if f == "privacy.html":
            for m in re.finditer(r"\[[^\]<]{4,70}\]", h): found[m.group(0)].add(os.path.relpath(p, ROOT).replace(os.sep, "/"))
        if "wa.me/0000000000" in h: found["WhatsApp link wa.me/0000000000"].add(os.path.relpath(p, ROOT).replace(os.sep, "/"))
if not found: print("No placeholders left."); sys.exit(0)
for k, pages in sorted(found.items()): print(f"{len(pages):3d} pages  {k}")
sys.exit(1)
