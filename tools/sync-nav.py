#!/usr/bin/env python3
"""Write the shared top bar and footer into every page, so the menu stays the same everywhere.

Each page marks the spots with <!-- bar --><!-- /bar --> and <!-- foot --><!-- /foot -->.
Run from the repo root:  python3 tools/sync-nav.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# (folder, menu label). "" is the home page.
PAGES = [
    ("", "Home"),
    ("bread", "Our Bread"),
    ("this-week", "This Week"),
    ("specials", "Special Bakes"),
    ("survey", "Survey"),
    ("feedback", "Feedback"),
    ("help", "Customer Service"),
]

# Pages that get the bar and footer but aren't in the menu (the footer links to them).
EXTRA = ["privacy", "terms"]


def bar(here: str) -> str:
    up = "" if here == "" else "../"
    links = []
    for folder, label in PAGES:
        href = up + (folder + "/" if folder else "") or "./"
        cur = ' aria-current="page"' if folder == here else ""
        links.append(f'      <li><a href="{href}"{cur}>{label}</a></li>')
    return f"""<!-- bar -->
<header class="bar">
  <div class="bar-in">
    <a class="brand" href="{up or './'}"><img src="{up}icon.png" alt="" width="34" height="34">Bread is Life</a>
    <a class="order-pill" href="{up}order/">Order</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><span aria-hidden="true"></span>Menu</button>
    <nav class="nav" id="nav" aria-label="Site">
      <ul>
{chr(10).join(links)}
      </ul>
    </nav>
  </div>
</header>
<!-- /bar -->"""


def foot(here: str) -> str:
    up = "" if here == "" else "../"
    return f"""<!-- foot -->
<footer class="foot-site">
  Bread is Life · Fresh artisan bread · Enfield, CT<br>
  <a href="mailto:orders@breadislife.app">orders@breadislife.app</a> · <a href="tel:+18603592225">(860) 359-2225</a> · <a href="{up}help/">Customer service</a><br>
  <a href="{up}privacy/">Privacy</a> · <a href="{up}terms/">Terms</a><br>
  Licensed Connecticut cottage food operation · App by <a href="https://donstech.com">donstech</a><br>
  Bread is Life is a trade name of donstech L.L.C.
</footer>
<!-- /foot -->"""


def main() -> None:
    for folder in [f for f, _ in PAGES] + EXTRA:
        path = ROOT / folder / "index.html" if folder else ROOT / "index.html"
        if not path.exists():
            print("missing", path)
            continue
        s = path.read_text()
        s2 = re.sub(r"<!-- bar -->.*?<!-- /bar -->", lambda m: bar(folder), s, flags=re.S)
        s2 = re.sub(r"<!-- foot -->.*?<!-- /foot -->", lambda m: foot(folder), s2, flags=re.S)
        if s2 != s:
            path.write_text(s2)
            print("updated", path.relative_to(ROOT))


if __name__ == "__main__":
    main()
