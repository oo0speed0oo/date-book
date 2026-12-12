#!/usr/bin/env python3
"""Builds demo/index.html from index.html.

The demo is the real app with one change: Google's sign-in script is replaced by demo/mock-google.js,
which answers the Calendar, Tasks and Drive calls with made-up data. Run from the project folder:

    python3 tools/make_demo.py
"""
import re, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "index.html").read_text(encoding="utf-8")

# 1. Google's script -> the fake one (it must load before the app's own script)
src, n = re.subn(r'<script[^>]*accounts\.google\.com/gsi/client[^>]*></script>',
                 '<script src="mock-google.js"></script>', src)
if n != 1:
    raise SystemExit("could not find Google's sign-in script tag in index.html")

# 2. a client id that is not the placeholder, so the sign-in button shows
src = src.replace("PASTE_YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com", "demo.apps.googleusercontent.com")

# 3. no service worker in the demo, and files are one folder up
src = src.replace("navigator.serviceWorker.register('sw.js')", "Promise.resolve()")
for name in ("manifest.json", "icon-192.png"):
    src = src.replace('href="%s"' % name, 'href="../%s"' % name)

(root / "demo" / "index.html").write_text(src, encoding="utf-8")
print("wrote demo/index.html", len(src), "bytes")
