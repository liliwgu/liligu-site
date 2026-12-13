#!/usr/bin/env python3
"""Checks the built site for common mistakes. Run after build.py:  python3 tools/check_site.py

- every local link, image, video, script, and style file a page points to exists
- every page has exactly one main heading (h1), a title, and a description
- every image has alt text (alt="" is fine for decorative images)
Prints what's wrong and exits with an error if anything is.
"""
import pathlib, re, sys
from html.parser import HTMLParser

root = pathlib.Path(__file__).resolve().parent.parent
PAGES = ["index", "film", "commercial", "other-work", "about", "press", "contact", "404"]
problems = []


class Scan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.h1, self.imgs_no_alt, self.title, self.desc = [], 0, [], False, False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for k in ("src", "href", "poster", "data-src"):
            if a.get(k):
                self.refs.append(a[k])
        if a.get("srcset"):
            self.refs += [part.strip().split(" ")[0] for part in a["srcset"].split(",")]
        if tag == "h1":
            self.h1 += 1
        if tag == "img" and "alt" not in a:
            self.imgs_no_alt.append(a.get("src"))
        if tag == "title":
            self.title = True
        if tag == "meta" and a.get("name") == "description" and a.get("content"):
            self.desc = True


def local_file(ref):
    ref = ref.split("#")[0].split("?")[0]
    if not ref or re.match(r"^(https?:|mailto:|tel:|data:|javascript:|//)", ref):
        return None
    path = root / ref.lstrip("/")
    if ref in ("/", ""):
        return root / "index.html"
    if path.suffix == "" and not path.is_dir():
        path = path.with_suffix(".html")
    return path


for name in PAGES:
    f = root / f"{name}.html"
    s = Scan()
    s.feed(f.read_text())
    for ref in s.refs:
        p = local_file(ref)
        if p and not p.exists():
            problems.append(f"{name}.html points to {ref}, which doesn't exist")
    if s.h1 != 1:
        problems.append(f"{name}.html has {s.h1} main headings (h1); it should have exactly 1")
    if not s.title:
        problems.append(f"{name}.html has no title")
    if not s.desc:
        problems.append(f"{name}.html has no description")
    for src in s.imgs_no_alt:
        problems.append(f"{name}.html: image {src} has no alt text")

# images and stills that scripts and styles load
for f in list((root / "assets").glob("*")) + [root / f"{n}.html" for n in PAGES]:
    for ref in re.findall(r"""(?<![\w.])(/?(?:img|media|fonts)/[\w./-]+\.(?:webp|jpg|png|mp4|webm|woff2))""", f.read_text()):
        if not (root / ref.lstrip("/")).exists():
            problems.append(f"{f.name} uses {ref}, which doesn't exist")
# film stills named in the filmography list
for js in (root / "assets").glob("film.*.js"):
    for n in re.findall(r'img:"([\w-]+)"', js.read_text()):
        if not (root / f"img/{n}.webp").exists():
            problems.append(f"filmography still img/{n}.webp doesn't exist")

if problems:
    print("Found problems:\n- " + "\n- ".join(sorted(set(problems))))
    sys.exit(1)
print("All pages look good.")
