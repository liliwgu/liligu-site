#!/usr/bin/env python3
"""Builds liligu.com from the pieces in src/.

Run:  python3 build.py

Where things live (edit these, never the .html files at the top of the repo):
  src/pages/<page>.html   the content of each page (home.html is the big LILI GU title and reel)
  src/parts/head.html     what goes at the top of every page (fonts, sharing image, theme switch)
  src/parts/footer.html   the footer on every page
  src/parts/popup.html    the pop-up video player on every page
  src/site.css            the look of the whole site (src/fonts.css loads the fonts from fonts/)
  src/js/*.js             the moving parts (film.js = the filmography list and its data)

The build writes index.html, film.html, commercial.html, other-work.html, about.html, press.html,
contact.html, 404.html, the forwarding pages for old addresses, assets/ (the shared style and
script files), sitemap.xml, and robots.txt. Commit them all.
"""
import hashlib, json, pathlib, re, shutil

root = pathlib.Path(__file__).parent
SRC = root / "src"
SITE = "https://www.liligu.com"


def read(path):
    return (SRC / path).read_text()


# ---- Pages -------------------------------------------------------------------
# slug, nav label, page title, home tile image, description (for Google and link previews)
PAGES = [
    ("film", "Film", "Film & video", "haircut.webp",
     "Documentaries, narrative shorts, and experimental films by Lili Gu, with her full filmography."),
    ("commercial", "Commercial", "Commercial & branded", "b-microsoft.webp",
     "Brand films, launch videos, social content, and how-to series Lili Gu has made for companies "
     "including Chan Zuckerberg Initiative, Lumafield, Smartsheet, and Microsoft."),
    ("other-work", "Other work", "Other work", "dontgiveup.webp",
     "Ceramics, collage, poetry performance, and food photography by Lili Gu."),
    ("about", "About", "About", "portrait.webp",
     "About Lili Gu, a filmmaker, poet, and mixed media artist: artist statement, awards, fellowships, and roles."),
    ("press", "Press", "Press & readings", None,
     "Interviews, essays, features, and poetry readings featuring Lili Gu."),
    ("contact", "Contact", "Contact", None,
     "Get in touch with Lili Gu, or find her on Instagram, LinkedIn, and Twitter."),
]
HOME_DESC = "Lili Gu is a West Coast-based filmmaker, poet, and aspiring mixed media artist."

# Which scripts each page needs, besides the ones every page gets (effects.js and popup.js).
PAGE_JS = {"home": ["home-reel"], "film": ["film"], "commercial": ["commercial", "plusgrid"]}

# ---- Shared style and script files ---------------------------------------------
# Each file's name carries a short fingerprint of its contents, so when it changes,
# browsers fetch the new one right away instead of using an old saved copy.
assets = root / "assets"
if assets.exists():
    shutil.rmtree(assets)
assets.mkdir()


def asset(name, text):
    stem, ext = name.rsplit(".", 1)
    h = hashlib.sha1(text.encode()).hexdigest()[:8]
    out = f"{stem}.{h}.{ext}"
    (assets / out).write_text(text)
    return f"/assets/{out}"


CSS = asset("site.css", read("fonts.css") + read("site.css"))
JS = {p.stem: asset(p.name, p.read_text()) for p in sorted((SRC / "js").glob("*.js"))}


def scripts(names):
    return "".join(f'<script src="{JS[n]}"></script>\n' for n in names)


# ---- Building blocks -----------------------------------------------------------
HEAD = read("parts/head.html")
FOOTER = read("parts/footer.html")
POPUP = read("parts/popup.html")


def nav(current):
    items = "\n".join(
        f'        <li><a href="/{slug}"{" aria-current=\"page\"" if slug == current else ""}>{label}</a></li>'
        for slug, label, *_ in PAGES)
    mark = '' if current == "home" else '    <a class="mark" href="/" aria-label="Lili Gu, home"><img class="t-light" src="/img/mark.webp" alt="" width="526" height="120"><img class="t-dark" src="/img/mark-bright.webp" alt="" width="526" height="120"></a>\n'
    return f'''<header class="site{' home' if current == 'home' else ''}">
  <div class="wrap">
{mark}    <nav aria-label="Main">
      <ul>
{items}
        <li class="reel-li"><a class="reel-btn" href="https://vimeo.com/158287395" data-reel aria-haspopup="dialog"><span class="pl" aria-hidden="true"></span>Reel</a></li>
        <li class="th-li"><button class="th-drop" type="button" aria-label="Switch to dark mode" title="Light or dark"></button></li>
      </ul>
    </nav>
  </div>
</header>
'''


def page_head(title, path, desc, extra=""):
    h = HEAD
    h = h.replace("<title>Lili Gu</title>", f"<title>{title}</title>")
    h = h.replace('<meta property="og:title" content="Lili Gu">', f'<meta property="og:title" content="{title}">')
    h = h.replace(f'content="{SITE}/"', f'content="{SITE}/{path}"')
    h = h.replace(f'href="{SITE}/"', f'href="{SITE}/{path}"')
    h = h.replace(f'content="{HOME_DESC}"', f'content="{desc}"')
    return h + f'<link rel="stylesheet" href="{CSS}">\n' + extra + "</head>\n"


# each page's title uses League Spartan; the home page's title is a painting, so it doesn't load the font early
TITLE_FONT = re.search(r'<link rel="preload" href="/fonts/league-spartan[^>]*>\n', HEAD).group(0)


def page(title, path, current, body, desc, js, inline_js="", extra_head=""):
    head = page_head(title, path, desc, extra_head)
    if current == "home":
        head = head.replace(TITLE_FONT, "")
    return (head
            + "<body>\n<a class=\"skip\" href=\"#main\">Skip to content</a>\n" + nav(current)
            + f'\n<main id="main" class="{"home" if current == "home" else "inner"}">\n' + body + "</main>\n\n"
            + FOOTER + "\n" + POPUP + inline_js + scripts(js + ["effects", "popup"]) + "</body>\n</html>\n")


def write(name, text):
    (root / name).write_text(text)


# ---- Home ------------------------------------------------------------------------
tiles = "\n".join(
    f'      <a class="tile" href="/{slug}"><span class="ph"><img src="img/{img}" alt="" loading="lazy"></span><span class="tl">{title} <span aria-hidden="true">→</span></span></a>'
    for slug, _, title, img, _ in PAGES if img)
home_body = read("pages/home.html") + f'''
  <section class="tiles-wrap" aria-label="Explore">
    <div class="wrap tiles">
{tiles}
    </div>
  </section>
'''
# old one-page links like liligu.com/#about still land on the right page
redirect_js = '''<script>
(function(){var m={film:"/film",brand:"/commercial",portfolio:"/commercial",other:"/other-work",about:"/about",press:"/press",contact:"/contact",films:"/film"};var h=location.hash.slice(1);if(m[h])location.replace(m[h]);})();
</script>
'''
# Tells Google who the site is about and links her profiles together.
person = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Lili Gu",
    "url": SITE + "/",
    "image": SITE + "/img/portrait.jpg",
    "jobTitle": "Filmmaker",
    "description": HOME_DESC,
    "knowsAbout": ["Filmmaking", "Documentary film", "Poetry", "Ceramics", "Collage"],
    "sameAs": [
        "https://vimeo.com/liligu",
        "https://www.instagram.com/wiwigoo/",
        "https://www.linkedin.com/in/lili-gu/",
        "https://twitter.com/wiwigoo",
    ],
}
website = {"@context": "https://schema.org", "@type": "WebSite", "name": "Lili Gu", "url": SITE + "/"}
ld = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in (person, website))
write("index.html", page("Lili Gu", "", "home", home_body, HOME_DESC, PAGE_JS["home"], redirect_js, ld))

# ---- Section pages -------------------------------------------------------------
for slug, label, title, _, desc in PAGES:
    write(f"{slug}.html", page(f"{title} · Lili Gu", slug, slug, read(f"pages/{slug}.html"), desc, PAGE_JS.get(slug, [])))

# ---- Old addresses that Google still remembers ------------------------------------
# Each one gets a tiny page that forwards to where that content lives now.
OLD = {
    "portfolio": ("/commercial", "Commercial &amp; branded work"),  # old Google Sites portfolio
    "home": ("/", "Home"),                                          # Google Sites home page
    "brand-marketing-portfolio": ("/commercial", "Commercial &amp; branded work"),  # Google Sites page name
    "film-concept": ("/film", "Film &amp; video"),               # retired design concept
    "bio": ("/about", "About"),                                  # Google Sites bio page
}
for old, (to, label) in OLD.items():
    write(f"{old}.html", f'<!doctype html><meta charset="utf-8"><title>{label} · Lili Gu</title><meta name="robots" content="noindex"><link rel="canonical" href="{SITE}{to}"><meta http-equiv="refresh" content="0; url={to}"><a href="{to}">{label}</a>\n')

# ---- Page not found ----------------------------------------------------------------
# GitHub Pages shows 404.html for any address that doesn't exist.
# Addresses with a stray slash or .html (liligu.com/film/, /about.html/) are sent to the real page;
# anything else gets a friendly page with links instead of GitHub's plain error.
known = {"": "/", "index": "/", "films": "/film", "brand": "/commercial", "other": "/other-work"}
known.update({s: "/" + s for s, *_ in PAGES})
known.update({o: t for o, (t, _) in OLD.items()})
fix_js = '<script>\n(function(){var m=' + json.dumps(known, separators=(",", ":")) + ''';
var p=location.pathname.toLowerCase().replace(/\\/+$/,"").replace(/\\.html?$/,"").replace(/^\\/+/,"");
if(p in m)location.replace(m[p]+location.hash);})();
</script>
'''
nf_body = '''  <section class="block" id="notfound">
    <div class="wrap">
      <h1>Page not found</h1>
      <p>This page has moved or no longer exists. Try one of these instead:</p>
      <ul>
''' + "\n".join(f'        <li><a href="/{s}">{t}</a></li>' for s, _, t, *_ in PAGES) + '''
        <li><a href="/">Home</a></li>
      </ul>
    </div>
  </section>
'''
nf = page("Page not found · Lili Gu", "", "404", nf_body, HOME_DESC, [], fix_js)
# served at any depth, so make relative links (img/…) resolve from the site root; keep it out of search
nf = re.sub(r'<link rel="canonical"[^>]*>\n?', '', nf)
nf = nf.replace("<head>", '<head>\n<base href="/">\n<meta name="robots" content="noindex">', 1)
write("404.html", nf)

# ---- For search engines ---------------------------------------------------------------
write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + "".join(f"  <url><loc>{SITE}/{s}</loc></url>\n" for s in [""] + [p[0] for p in PAGES]) + "</urlset>\n")
write("robots.txt", "User-agent: *\n# /_/ was the old Google Sites' internal error reporter (/_/view/jserror); nothing lives there now\nDisallow: /_/\n\nSitemap: https://www.liligu.com/sitemap.xml\n")

print("built", ["index"] + [p[0] for p in PAGES] + ["404"])
