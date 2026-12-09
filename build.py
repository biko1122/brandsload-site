#!/usr/bin/env python3
"""Brandsload 2.0 static site generator. Run: python build.py  ->  writes ./site/*.html
All offer data lives in SERVICES below (single source of truth for cards, pricing, service pages)."""
import os, html, sys, re, json, posixpath
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import visuals, i18n, legal
try:
    import illus
except ImportError:
    illus = None

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
WA = "https://wa.me/0000000000"   # PLACEHOLDER: replace with founders' WhatsApp number
YEAR = 2026

# ---------------- Offer data (prices/timelines are final per brief; copy is DRAFT) ----------------
SERVICES = [
 dict(slug="website-modernization", name="Website Modernization", group="Build", goals="website",
      price="$1,500 to $4,000", time="5 to 10 days", unit="",
      short="Your old site rebuilt fast, clean and current.",
      desc="Transform outdated corporate websites into modern, multilingual, AI-enabled digital experiences.",
      deliver=["Redesigned site on a modern, fast stack", "Multilingual setup, ready for more languages", "AI features such as chat or smart search", "SEO-safe migration from the old site"],
      white=True),
 dict(slug="ecommerce", name="Next-Generation E-commerce", group="Build", goals="store", komrz=True,
      price="$2,000 to $7,500", time="7 to 21 days", unit="",
      short="Stores and shoppable video, powered by Komrz.",
      desc="Launch a store with shoppable videos, an AI shopping assistant and automated operations on the Komrz commerce platform.",
      deliver=["A live store on the Komrz commerce platform", "Shoppable videos on product pages", "An AI shopping assistant that answers customers", "Automated orders, stock and follow-ups", "Payments and shipping set up for your market"]),
 dict(slug="clients-acquisition", name="Clients Acquisition & Management", group="Growth", goals="ai",
      price="$1,000 to $5,000", time="5 to 14 days", unit="",
      short="Leads, outreach and CRM run as one system.",
      desc="Automate repetitive operations, CRM, lead qualification, reporting and customer follow-ups.",
      deliver=["CRM set up around your sales process", "Automated lead capture and qualification", "Follow-up sequences that run on their own", "A simple weekly report"]),
 dict(slug="rapid-mvp", name="Rapid MVP Development", group="Build", goals="product",
      price="$5,000 to $15,000", time="14 to 30 days", unit="",
      short="From idea to a working product.",
      desc="Turn your idea into a working, narrowly scoped web application using AI-assisted development.",
      deliver=["A working, narrowly scoped web application", "Clean code and a cloud deployment you own", "Weekly demos so you see it grow", "Handover notes for your next developer"],
      cross=("Need strategy and launch support too?", "See Venture Studio", "venture-studio.html")),
 dict(slug="ai-content-studio", name="AI Content Studio", group="AI and Automation", goals="content",
      price="$500 to $2,000", time="Recurring", unit="per month",
      short="Visuals, video and copy produced with AI.",
      desc="Product photography, advertising videos, UGC-style commercials and social media creatives, every month.",
      deliver=["Product photography", "Advertising videos", "UGC-style commercials", "Social media creatives, every month"]),
 dict(slug="ai-employees", name="AI Employees", group="AI and Automation", goals="ai",
      price="$1,500 to $5,000", time="7 to 14 days", unit="", note="Monthly maintenance available.",
      short="AI agents that take over repeat work.",
      desc="AI customer service agents, sales assistants, WhatsApp agents and appointment booking assistants for your business.",
      deliver=["AI customer service agent", "AI sales assistant", "WhatsApp agent", "Appointment booking assistant"]),
]
BY = {s["slug"]: s for s in SERVICES}
GROUPS = ["AI and Automation", "Build", "Growth"]
CHOOSE = "Not sure which one? Choose Venture Studio if you are starting from an idea and need strategy, design, the build and the launch. Choose Rapid MVP if you already know what to build and only need it built."
VENTURE = dict(price="$7,500", time="30 days",
    incl=["Product strategy", "UI/UX design", "Functional MVP", "AI integration", "Perks and credits", "Cloud deployment", "Launch-ready website"])
WORK = [("Komrz", "komrz.com", "The commerce platform built for modern brands"), ("Orders Jet", "ordersjet.com", "F&B ordering and management"),
        ("Entertainment Grow", "entertainmentgrow.com", "Entertainment incubator and accelerator"), ("We-Pay", "we-pay.io", "Payments platform"),
        ("EdfaPay", "edfapay.com", "Payment infrastructure"), ("Fluxrise", "fluxrise.net", "Affiliate marketing"),
        ("Foodji", "foodji.co.uk", "eCommerce, food and beverage"), ("AJLA", "ajla.sa", "Saudi holding group"), ("Travidias", "travidias.com", "Travel booking")]
FAQ_GENERIC = [
 ("How much does it cost?", "{price}{unit}. The price is published, and you get a fixed quote within 48 hours of the call."),
 ("How long does it take?", "{time}. You see a working demo every week."),
 ("Who owns the work when it is done?", "You own the project we deliver to you."),
 ("What happens after launch?", "We make sure the project keeps working after launch. Any change you ask for after launch is quoted at an extra cost."),
 ("Can my agency white-label this?", "Yes. Agencies can white-label our work."),
]

# ---------------- Layout pieces ----------------
ICON = dict(
 sun='<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 moon='<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>',
 menu='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
 clock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 ext='<svg class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>',
 arrow='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="arr"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 wa='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 01-12.6 7.4L3 20.5l1.7-5.200A8.500 8.500 0 1121 11.500z"/><path d="M9 9.500c0 3 2.500 5.500 5.500 5.500l1.200-1.500-2-1-.8.800c-.8-.4-1.600-1.200-2-2l.8-.8-1-2z"/></svg>')

ARR = '<span class="arr" aria-hidden="true">↗</span>'
HOME_PRICES = False  # the Figma design shows price ranges on the home cards; set False to hide them
_CTX = {"file": "index.html", "lang": "en"}
LANGS = ["en", "fr", "ar"]
import hashlib, pathlib
VER = hashlib.md5(b"".join(p.read_bytes() for p in sorted(pathlib.Path("site/assets").glob("*.[jc]s*")))).hexdigest()[:8]
BASE = "https://brandsload.com/"
PAGES = []

def langswitch(cls=""):
    f, cur = _CTX["file"], _CTX["lang"]
    here = ("" if cur == "en" else cur + "/") + f
    items = []
    for L, label in (("en", "EN"), ("fr", "FR"), ("ar", "AR")):
        target = ("" if L == "en" else L + "/") + f
        href = posixpath.relpath(target, posixpath.dirname(here) or ".")
        now = ' aria-current="true"' if L == cur else ""
        items.append(f'<a href="{href}" lang="{L}" hreflang="{L}"{now}>{label}</a>')
    return f'<div class="lang {cls}" role="group" aria-label="Language">' + "".join(items) + "</div>"

def page_url(file, lang):
    p = ("" if lang == "en" else lang + "/") + file
    p = re.sub(r"(^|/)index\.html$", r"\1", p)
    return BASE + re.sub(r"\.html$", "", p)

def logo(on="dark"):
    return f'<img class="logo-img" src="{{A}}assets/lockup-on-{on}.svg" alt="Brandsload" width="154" height="34">'

def chips(s):
    unit = f" {s['unit']}" if s.get("unit") else ""
    return (f'<div class="chips"><span class="chip price num" data-track="price_chip" data-detail="{s["slug"]}">{s["price"]}{unit}</span>'
            f'<span class="chip num">{ICON["clock"]}{s["time"]}</span></div>')

def header(page):
    menu = "".join(
        f'<div><h4>{g}</h4>' + "".join(f'<a href="{{R}}services/{s["slug"]}.html"><span>{s["name"]}</span><small>{s["time"]}</small></a>' for s in SERVICES if s["group"] == g) + '</div>'
        for g in GROUPS)
    def cur(p): return ' aria-current="page"' if page == p else ""
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="hdr"><div class="wrap">
<a class="logo" href="{{R}}index.html" aria-label="Brandsload home">{logo("dark")}</a>
<nav class="nav" id="nav" aria-label="Main">
 <div class="dd"><button type="button" aria-expanded="false" aria-haspopup="true">Services <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true" style="margin-inline-start:6px"><path d="M6 9l6 6 6-6"/></svg></button><div class="dd-menu">{menu}</div></div>
 <a href="{{R}}venture-studio.html"{cur("venture")}>Venture Studio</a>
 <a href="{{R}}work.html"{cur("work")}>Work</a>
 <a href="{{R}}pricing.html"{cur("pricing")}>Pricing</a>
 <a href="{{R}}about.html"{cur("about")}>About</a>
 {langswitch("lang-m")}
</nav>
<div class="tools">
 {langswitch()}
 <a class="btn btn-primary btn-sm btn-call" href="{{R}}book.html" data-track="book_call" data-detail="header">Book a call</a>
 <button class="iconbtn burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu">{ICON["menu"]}</button>
</div></div></header>'''

def footer():
    svc = "".join(f'<li><a href="{{R}}services/{s["slug"]}.html">{s["name"]}</a></li>' for s in SERVICES)
    return f'''<footer class="ftr"><div class="wrap">
<div class="fgrid">
 <div><a class="logo" href="{{R}}index.html" aria-label="Brandsload home">{logo("light")}</a>
  <p style="margin-top:16px;max-width:34ch">Build smarter. Grow faster. AI-powered digital solutions for ambitious businesses.</p>
  <p>WhatsApp: <a href="{WA}" data-track="whatsapp" data-detail="footer"><span class="ph">[WhatsApp number]</span></a><br>Email: <span class="ph">[email address]</span></p></div>
 <div><h2 class="fh">Services</h2><ul>{svc}</ul></div>
 <div><h2 class="fh">Company</h2><ul><li><a href="{{R}}venture-studio.html">Venture Studio</a></li><li><a href="{{R}}work.html">Work</a></li><li><a href="{{R}}pricing.html">Pricing</a></li><li><a href="{{R}}about.html">About and founders</a></li><li><a href="{{R}}book.html">Book a call</a></li></ul></div>
 <div><h2 class="fh">Legal</h2><ul><li><a href="{{R}}privacy.html">Privacy policy</a></li></ul>
  {langswitch("lang-f")}</div>
</div>
<div class="fbot"><span>© {YEAR} Brandsload. All rights reserved.</span><span>Also from our founders: <a href="https://komrz.com" target="_blank" rel="noopener">Komrz</a></span></div>
</div></footer>
<div class="mbar"><a class="btn btn-primary" href="{{R}}book.html" data-track="book_call" data-detail="sticky-mobile">Book a 15-minute call</a><a class="btn btn-wa" href="{WA}" aria-label="Message us on WhatsApp" data-track="whatsapp" data-detail="sticky-mobile">{ICON["wa"]}</a></div>
<div class="cookie" role="dialog" aria-label="Cookie notice"><p>We use cookies to measure which pages help visitors and to improve the site. You choose. <a href="{{R}}privacy.html">Privacy policy</a></p><div class="row"><button class="btn btn-primary btn-sm" type="button" data-cookie="all">Accept</button><button class="btn btn-ghost btn-sm" type="button" data-cookie="essential">Essential only</button></div></div>'''

def jsonld(objs, lang):
    out = ""
    for o in objs:
        o = i18n.translate_json(o, lang)
        out += '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c") + "</script>\n"
    return out

OG_LOCALE = {"en": "en_US", "fr": "fr_FR", "ar": "ar_AR"}
MISSING = {"fr": set(), "ar": set()}

def clean_links(doc):
    """Internal links without .html: about.html -> about, index.html -> its folder (or ./)."""
    def f(m):
        pre, name, frag = m.group(1), m.group(2), m.group(3) or ""
        if name == "index": return 'href="' + (pre or "./") + frag + '"'
        return 'href="' + pre + name + frag + '"'
    return re.sub(r'href="((?:\.\./)*(?:(?:fr|ar)/)?)([\w\-/]+)\.html(#[^"]*)?"', f, doc)

def page(file, title, desc, body, current="", ld=None, crumbs=None, noindex=False):
    title0, desc0, body0 = title, desc, body
    for lang in LANGS:
        _CTX["file"], _CTX["lang"] = file, lang
        loc = isinstance(title0, dict)          # legal pages: already written in each language
        title = "@@TITLE@@" if loc else title0
        desc = "@@DESC@@" if loc else desc0
        body = body0[lang] if isinstance(body0, dict) else body0
        depth = file.count("/")
        R = "../" * depth                      # to the language root (pages)
        A = "../" * (depth + (0 if lang == "en" else 1))   # to the site root (assets)
        canon = page_url(file, lang)
        alts = ("".join(f'<link rel="alternate" hreflang="{L}" href="{page_url(file, L)}">\n' for L in LANGS)
                + f'<link rel="alternate" hreflang="x-default" href="{page_url(file, "en")}">\n') if not noindex else ""
        objs = list(ld or [])
        if crumbs:
            items = [{"@type": "ListItem", "position": 1, "name": "Home", "item": page_url("index.html", lang)}]
            for i, (label, f2) in enumerate(crumbs, 2):
                items.append({"@type": "ListItem", "position": i, "name": label, "item": page_url(f2, lang)})
            objs.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items})
        og = ("" if noindex else
              f'<meta property="og:type" content="website"><meta property="og:site_name" content="Brandsload">'
              f'<meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}">'
              f'<meta property="og:url" content="{canon}"><meta property="og:image" content="{BASE}assets/og.png">'
              f'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
              f'<meta property="og:locale" content="{OG_LOCALE[lang]}">'
              + "".join(f'<meta property="og:locale:alternate" content="{OG_LOCALE[L]}">' for L in LANGS if L != lang)
              + '<meta name="twitter:card" content="summary_large_image">')
        doc = f'''<!doctype html>
<html lang="{lang}" dir="{"rtl" if lang == "ar" else "ltr"}" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="robots" content="{"noindex,follow" if noindex else "index,follow,max-image-preview:large"}">
<meta name="theme-color" content="#1D1A18">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="canonical" href="{canon}">
{alts}{og}
<link rel="icon" href="{{A}}assets/app-icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{{A}}assets/app-icon-180.png">
<link rel="preload" href="{{A}}assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>{'<link rel="preload" href="{A}assets/fonts/noto-sans-arabic.woff2" as="font" type="font/woff2" crossorigin>' if lang == "ar" else '<link rel="preload" href="{A}assets/fonts/newsreader-latin.woff2" as="font" type="font/woff2" crossorigin>'}<link rel="stylesheet" href="{{A}}assets/fonts.css?v={VER}">
<link rel="stylesheet" href="{{A}}assets/style.css?v={VER}">
<link rel="stylesheet" href="{{A}}assets/demos.css?v={VER}">
<link rel="stylesheet" href="{{A}}assets/editorial.css?v={VER}">
{jsonld(objs, lang)}</head>
<body>
{header(current)}
<main id="main">
{body}
</main>
{footer()}
<script src="{{A}}assets/app.js?v={VER}" defer></script>
<script src="{{A}}assets/vendor/lenis/lenis.min.js?v={VER}" defer></script><script src="{{A}}assets/motion.js?v={VER}" defer></script>
{('<script src="{A}assets/demos.js?v=' + VER + '" defer></script><script type="module" src="{A}assets/companion.js?v=' + VER + '"></script>') if file == "index.html" else ""}
</body></html>'''
        miss = set()
        doc = i18n.translate_html(doc, lang, miss)
        if loc: doc = doc.replace("@@TITLE@@", html.escape(title0[lang])).replace("@@DESC@@", html.escape(desc0[lang]))
        if lang != "en": MISSING[lang] |= miss
        doc = doc.replace("{R}", R).replace("{A}", A)
        doc = clean_links(doc)
        rel = ("" if lang == "en" else lang + "/") + file
        path = os.path.join(OUT, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f: f.write(doc)
    if not noindex: PAGES.append(file)

def cta_pair(src, band=False):
    return (f'<a class="btn btn-primary" href="{{R}}book.html" data-track="book_call" data-detail="{src}">Book a 15-minute call</a>'
            f'<a class="btn btn-wa" href="{WA}?text=Hi%20Brandsload%2C%20I%20came%20from%20{src}" data-track="whatsapp" data-detail="{src}">{ICON["wa"]} WhatsApp us</a>')

def service_card(s, i):
    unit = f" {s['unit']}" if s["unit"] else ""
    return f'''<a class="card rv" href="{{R}}services/{s["slug"]}.html" data-track="service_card" data-detail="{s["slug"]}">
<span class="no">0{i}</span><h3>{html.escape(s["name"])}</h3><p>{s["short"]}</p>{chips(s)}<span class="more">See details {ICON["arrow"]}</span></a>'''

def cards_by_group():
    out = ""
    for g in GROUPS:
        items = [(SERVICES.index(s) + 1, s) for s in SERVICES if s["group"] == g]
        out += f'<div class="group-label">{g}</div><div class="cards">' + "".join(service_card(s, i) for i, s in items) + "</div>"
    return out

def service_manifest():
    n = [0]
    out = '<div class="manifest"><div class="mtop" aria-hidden="true"><span>No.</span><span>Service</span><span>Price</span><span>Delivery</span><span></span></div>'
    for g in GROUPS:
        out += f'<div class="mgroup"><h3 class="mhead">{g}</h3>'
        for s in [x for x in SERVICES if x["group"] == g]:
            n[0] += 1; i = n[0]; unit = f" {s['unit']}" if s["unit"] else ""
            out += (f'<a class="mrow" href="{{R}}services/{s["slug"]}.html" data-track="service_card" data-detail="{s["slug"]}"><span class="mno num">0{i}</span>'
                    f'<span class="mname"><b>{html.escape(s["name"])}</b><small>{s["short"]}</small></span>'
                    f'<span class="mrate num" data-price="{s["slug"]}">{s["price"]}{unit}</span><span class="mtime num">{s["time"]}</span><span class="mgo">{ICON["arrow"]}</span></a>')
        out += "</div>"
    return out + '</div>'

SVC_ICON = {"website-modernization": "website", "ecommerce": "store", "clients-acquisition": "leads", "rapid-mvp": "mvp", "ai-content-studio": "content", "ai-employees": "agents"}

SVC_SCENE = {"website-modernization": "svc_website", "ecommerce": "svc_store", "clients-acquisition": "svc_leads", "rapid-mvp": "svc_mvp", "ai-content-studio": "svc_content", "ai-employees": "svc_agents"}

def svc_icon(slug):
    if illus and hasattr(illus, "ICONS") and SVC_ICON.get(slug) in illus.ICONS:
        return illus.ICONS[SVC_ICON[slug]]
    return ICON["arrow"]

def ill(name, cls=""):
    """Inline SVG illustration (decorative); empty if the module or key is missing."""
    if illus and hasattr(illus, "ILLUS") and name in illus.ILLUS:
        return f'<div class="ill {cls}" aria-hidden="true">{illus.ILLUS[name]}</div>'
    return ""

def service_cards():
    out = '<div class="svc-grid">'
    for n, s in enumerate(SERVICES, 1):
        out += (f'<a class="svc rv" href="{{R}}services/{s["slug"]}.html" data-no="0{n}" data-track="service_card" data-detail="{s["slug"]}">'
                f'<span class="svc-ico" aria-hidden="true">{svc_icon(s["slug"])}</span>'
                f'<span class="svc-cat">{s["group"]}</span><h3 class="svc-name">{html.escape(s["name"])}</h3>'
                f'<p class="svc-desc">{s["desc"]}</p>'
                f'<span class="svc-pill num">{ICON["clock"]}{s["time"]}</span></a>')
    return out + '</div>'

def final_cta(src):
    return f'''<section class="ink section cta" id="book" data-c3d="book"><div class="wrap two">
 <div class="rv"><span class="label" data-n="{"07" if src == "home" else "—"}">Book a call</span><h2>Let’s talk about <em>your project.</em></h2>
  <p class="sub">15 minutes, no pitch deck. You leave knowing what it costs and how fast it ships.</p>
  <p class="ctas"><a class="btn btn-line" href="{WA}?text=Hi%20Brandsload%2C%20I%20came%20from%20{src}" data-track="whatsapp" data-detail="{src}-final">Message us on WhatsApp {ARR}</a></p></div>
 <div class="panel rv"><span class="label">15-minute call</span><h3>Pick a time</h3><p class="sub"><small id="tz">Times shown in your time zone.</small></p><hr>
  <a class="btn btn-white" href="{{R}}book.html" data-track="book_call" data-detail="{src}-final">Book a 15-minute call {ARR}</a></div>
</div></section>'''

def work_cards():
    out = ""
    for n, d, c in WORK:
        out += (f'<a class="work rv" href="https://{d}" target="_blank" rel="noopener" data-track="work_card" data-detail="{d}">'
                f'<div class="shot"><img src="{{A}}assets/work/{d}.webp" alt="{n} homepage: {c}" width="1200" height="750" loading="lazy" decoding="async"></div>'
                f'<div class="meta"><div><b>{n}</b><br><small>{c}</small></div><span class="dom">{d}{ICON["ext"]}</span></div><span class="sr">Opens in a new tab</span></a>')
    return out

def process(src):
    return f'''<div class="steps">
<div class="pstep rv">{ill("steps_call", "step-ill")}<h3>15-minute call</h3><p>Tell us what you need. We tell you honestly if we can do it.</p></div>
<div class="pstep rv">{ill("steps_quote", "step-ill")}<h3>Fixed quote in 48 hours</h3><p>One price, one timeline, in writing. No surprises later.</p></div>
<div class="pstep rv">{ill("steps_demo", "step-ill")}<h3>Build with weekly demos</h3><p>You see working progress every week, not at the end.</p></div></div>'''

# ---------------- Pages ----------------
def home():
    demos = visuals.demos()
    def row(text, src):
        return f'<div class="srow"><span>{text}</span><a class="btn btn-maroon" href="{{R}}book.html" data-track="book_call" data-detail="{src}">Book a call {ARR}</a></div>'
    cards = ""
    for s in SERVICES:
        unit = f" {s['unit']}" if s["unit"] else ""
        price = f'<span class="price num">{s["price"]}{unit}</span>' if HOME_PRICES else '<span class="price">See details</span>'
        cards += (f'<a class="svc" href="{{R}}services/{s["slug"]}.html" data-track="service_card" data-detail="{s["slug"]}">'
                  f'<span class="cat">{s["group"]}</span>{ARR}<h3>{html.escape(s["name"])}</h3><p>{s["desc"]}</p>'
                  f'<span class="meta">{price}<span class="chip num">{s["time"]}</span></span></a>')
    works = ""
    for i, (n, d, c) in enumerate(WORK, 1):
        works += (f'<a class="wk" href="https://{d}" target="_blank" rel="noopener" data-track="work_card" data-detail="{d}"><span class="n num">0{i}</span>'
                  f'<span><b>{n}</b><small>{c}</small></span><span class="dom">{d}</span>{ARR}<span class="sr">Opens in a new tab</span></a>')
    body = f'''
<section class="ink hero-ed" data-c3d="hero"><div class="wrap">
 <div class="hero-grid2">
  <div><span class="label" data-n="—">AI-native technology agency</span>
   <h1>Build smarter. <em>Grow faster.</em></h1>
   <p class="lead">AI-powered digital solutions for ambitious businesses. Six fixed-price services, shipped in 5 to 30 days.</p>
   <div class="ctas"><a class="btn btn-tan" href="{{R}}book.html" data-track="book_call" data-detail="hero">Book a 15-minute call {ARR}</a><a class="btn btn-line" href="{{R}}pricing.html" data-track="see_prices" data-detail="hero">See prices</a></div></div>
  <div class="lab" data-lab aria-hidden="true"><i class="lt tl" data-t="BRANDSLOAD / 01"></i><i class="lt bl" data-t="KOMRZ STOREFRONT"></i><i class="lt br" data-t="3D"></i>
   <div class="lab-art"><div class="plates"><b></b><b></b><b></b></div><div class="shop"><u></u><div><span></span><p><s></s><s></s><em></em></p></div></div><div class="assist"><s></s><s></s><s></s></div></div></div>
 </div>
 <div class="hstrip"><span>Founders of Komrz</span><span>Agency since 2012</span><span>Prices published</span><span>Fixed quote in 48 hours</span></div>
</div></section>

<section class="section" id="services" data-c3d="services"><div class="wrap">
 <div class="shead rv"><span class="label" data-n="01">Services</span><h2>Choose what to build next.</h2><p class="sub">Six services with upfront pricing and clear delivery timelines.</p></div>
 <div class="svcs rv">{cards}</div>
 {row("Not sure which service fits your project?", "home-services")}
</div></section>

<section class="ink section vs" id="venture" data-c3d="venture"><div class="wrap two">
 <div class="rv"><span class="label" data-n="02">Venture Studio</span><h2>From Idea to Startup <em>in 30 Days.</em></h2>
  <p class="sub">You bring the idea. We bring the technology, product experience and execution.</p>
  <div class="chips2">{('<span class="chip"><small>Starting from</small> <b class="num">' + VENTURE["price"] + '</b></span>') if HOME_PRICES else ""}<span class="chip num">Delivered in {VENTURE["time"]}</span></div>
  <p class="ctas"><a class="btn btn-white" href="{{R}}venture-studio.html" data-track="start_idea" data-detail="home-venture">Start your idea {ARR}</a><a class="tlink" href="{{R}}services/rapid-mvp.html" data-track="cross_link" data-detail="home-venture-mvp">Only need the build? {ARR}</a></p></div>
 <div class="incl2 rv"><span class="label">What you get</span><ol>{"".join(f"<li>{i}</li>" for i in VENTURE["incl"])}</ol></div>
</div></section>

<section class="section beige" id="demos" data-c3d="demos"><div class="wrap">
 <div class="shead rv"><span class="label" data-n="03">Live demos</span><h2>See it in action.</h2><p class="sub">Three small demos of what we build. Each one starts by itself as you reach it.</p></div>
 {demos}
 {row("Want to see how this would work for your business?", "home-demos")}
</div></section>

<section class="section" id="work" data-c3d="work"><div class="wrap">
 <div class="shead rv"><span class="label" data-n="04">Work</span><h2>Selected work.</h2><p class="sub">Our founders run these companies. Each card opens the live site.</p></div>
 <div class="wks rv">{works}</div>
 <div class="srow"><a class="tlink" href="{{R}}work.html" data-track="view_work" data-detail="home">View all work {ARR}</a><a class="btn btn-maroon" href="{{R}}book.html" data-track="book_call" data-detail="home-work">Book a call {ARR}</a></div>
</div></section>

<section class="section beige" id="process" data-c3d="process"><div class="wrap">
 <div class="shead rv"><span class="label" data-n="05">Process</span><h2>How we work.</h2><p class="sub">Start with a short conversation. Know the cost before we build.</p></div>
 <div class="psteps rv">
  <div class="pst"><span class="n num">01</span><h3>15-minute call</h3><p>Tell us what you need. We tell you honestly if we can do it.</p></div>
  <div class="pst"><span class="n num">02</span><h3>Fixed quote in 48 hours</h3><p>One price, one timeline, in writing. No surprises later.</p></div>
  <div class="pst"><span class="n num">03</span><h3>Build with weekly demos</h3><p>You see working progress every week, not at the end.</p></div></div>
 {row("Start with a 15-minute conversation.", "home-process")}
</div></section>

<section class="section" id="founders" data-c3d="founders"><div class="wrap">
 <div class="two"><div class="rv"><span class="label" data-n="06">About</span><h2>Meet the founders of Komrz.</h2>
  <p class="sub">Brandsload is an AI-native technology agency. Our founders also run Komrz, the commerce platform built for modern brands.</p>
  <p class="ctas"><a class="tlink" href="{{R}}about.html" data-track="about" data-detail="home">About and founders {ARR}</a></p></div>
  <ol class="facts rv"><li>Prices and timelines are published, not hidden behind a quote.</li><li>Projects ship in 5 to 30 days.</li><li>The founders also run Komrz.</li><li>Operating since 2012</li></ol></div>
 {row("Talk directly with the team that will build your project.", "home-founders")}
</div></section>
{final_cta("home")}'''
    ld = [{"@context": "https://schema.org", "@type": "Organization", "name": "Brandsload", "url": BASE, "logo": BASE + "assets/app-icon-512.png", "slogan": "Build smarter. Grow faster."},
          {"@context": "https://schema.org", "@type": "WebSite", "name": "Brandsload", "url": BASE}]
    page("index.html", "Brandsload: Build smarter. Grow faster. Fixed-price AI-powered services",
         "Six fixed-price services and a Venture Studio. Published prices, delivery in 5 to 30 days. Book a 15-minute call.", body, ld=ld)

def related(s):
    others = [x for x in SERVICES if x["slug"] != s["slug"] and (x["group"] == s["group"] or x["goals"] == s["goals"])][:2]
    if len(others) < 2: others += [x for x in SERVICES if x["slug"] != s["slug"] and x not in others][: 2 - len(others)]
    return '<div class="cards">' + "".join(service_card(x, SERVICES.index(x) + 1) for x in others) + "</div>"

def faq(items, s=None):
    out = ""
    for q, a in items:
        if s: a = a.format(price=s["price"], unit=(" " + s["unit"]) if s["unit"] else "", time=s["time"])
        a = a.replace("[Founders to confirm", '<span class="ph">[Founders to confirm').replace("terms]", "terms]</span>")
        out += f"<details><summary>{q}</summary><p>{a}</p></details>"
    return f'<div class="faq">{out}</div>'

def service_page(s):
    name = s["name"]; unit = f" {s['unit']}" if s["unit"] else ""
    cross = ""
    if s.get("cross"):
        cross = f'<div class="crosslink" style="margin-top:24px"><span>{s["cross"][0]}</span><a class="btn btn-ghost btn-sm" href="{{R}}{s["cross"][2]}" data-track="cross_link" data-detail="rapid-mvp">{s["cross"][1]}</a></div>'
    komrz = ('<p class="callout">Powered by Komrz, the commerce platform built for modern brands.</p>' if s.get("komrz") else "")
    if s["slug"] == "ecommerce":
        eg = "A store that sells with video and answers customers by itself."
    else:
        eg = s["short"]
    body = f'''
<section class="hero"><div class="blob" aria-hidden="true"></div><div class="wrap">
 {ill(SVC_SCENE.get(s["slug"], ""), "hero-ill hero-ill-svc")}
 <div class="waybill" aria-hidden="true"><small>Price</small><b class="num">{s["price"]}</b><small>{unit.strip() if unit.strip() else "Delivery"}</small><b class="num">{s["time"]}</b><span class="barcode"></span></div>
 <p class="crumb"><a href="{{R}}index.html">Home</a> / <a href="{{R}}pricing.html">Services</a> / {name}</p>
 <span class="eyebrow">{s["group"]}</span><h1 style="font-size:clamp(2.3rem,6vw,4.2rem);max-width:16ch">{name}</h1>
 <p class="lead">{s["desc"]}</p>
 <div style="margin:22px 0">{chips(s)}</div>{f'<p class="num" style="color:var(--muted);font-weight:600">{s["note"]}</p>' if s.get("note") else ""}
 <div class="ctas" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:20px">{cta_pair("service-" + s["slug"])}</div>
 {komrz}
</div></section>

<section class="section" style="padding-top:24px"><div class="wrap two">
 <div><span class="eyebrow">What you get</span><h2>Deliverables.</h2><p class="lead">What is included.</p></div>
 <ul class="deliv">{"".join(f"<li><span>{d.replace('[', '<span class=ph>[').replace(']', ']</span>')}</span></li>" for d in s["deliver"])}</ul>
</div></section>

<section class="section" style="background:var(--bg-2)"><div class="wrap">
 <div class="shead"><h2>How it works.</h2><p>Same three steps for every service. Your timeline: <b class="num">{s["time"]}</b>.</p></div>
 {process(s["slug"])}
</div></section>


<section class="section" style="background:var(--bg-2)"><div class="wrap two">
 <div><span class="eyebrow">Questions</span><h2>Straight answers.</h2></div>
 <div>{faq(FAQ_GENERIC, s)}</div>
</div></section>

<section class="section"><div class="wrap">
 <div class="shead"><h2>Related services.</h2></div>
 {related(s)}
 {cross}
</div></section>
{final_cta("service-" + s["slug"])}'''
    lo, hi = [x.replace(",", "") for x in re.findall(r"\$([\d,]+)", s["price"])]
    ld = [{"@context": "https://schema.org", "@type": "Service", "name": name, "description": s["desc"],
           "provider": {"@type": "Organization", "name": "Brandsload", "url": BASE},
           "offers": {"@type": "AggregateOffer", "priceCurrency": "USD", "lowPrice": lo, "highPrice": hi}},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
              {"@type": "Question", "name": "How much does it cost?", "acceptedAnswer": {"@type": "Answer", "text": f"{s['price']}{unit}. The price is published, and you get a fixed quote within 48 hours of the call."}},
              {"@type": "Question", "name": "How long does it take?", "acceptedAnswer": {"@type": "Answer", "text": f"{s['time']}. You see a working demo every week."}}]}]
    page(f"services/{s['slug']}.html", f"{name}: {s['price']}{unit}, {s['time']} | Brandsload", s["desc"], body, ld=ld, crumbs=[("Services", "pricing.html"), (name, f"services/{s['slug']}.html")])

def venture():
    body = f'''
<section class="band on-band hero" style="padding-bottom:clamp(48px,8vw,96px)"><div class="wrap vs-grid">
 <div><p class="crumb" style="color:var(--band-muted)"><a href="{{R}}index.html" style="color:var(--band-muted)">Home</a> / Venture Studio</p>
 <span class="eyebrow">Venture Studio, for entrepreneurs</span><h1>From Idea to Startup in 30 Days.</h1>
 <p class="lead">You bring the idea. We bring the technology, product experience and execution.</p>
 <div class="ctas" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px"><a class="btn btn-primary" href="{{R}}book.html" data-track="start_idea" data-detail="venture-hero">Start your idea</a><a class="btn btn-wa" href="{WA}?text=Hi%20Brandsload%2C%20I%20came%20from%20venture-studio" data-track="whatsapp" data-detail="venture-hero">{ICON["wa"]} WhatsApp us</a></div></div>
 <div><div class="bigprice num"><small>Starting from</small>{VENTURE["price"]}</div><div class="chips" style="margin-top:16px"><span class="chip num">{ICON["clock"]}Delivered in {VENTURE["time"]}</span></div></div>
</div></section>
<section class="section"><div class="wrap two"><div><span class="eyebrow">What you get</span><h2>Seven things, one package.</h2></div>
 <ul class="deliv">{"".join(f"<li><span>{i}" + "</span></li>" for i in VENTURE["incl"])}</ul></div></section>
<section class="section" style="background:var(--bg-2)"><div class="wrap"><div class="shead"><h2>How it works.</h2><p>Same three steps. Your timeline: <b class="num">30 days</b>.</p></div>{process("venture")}
 <div class="crosslink" style="margin-top:32px"><span>Only need the build? Rapid MVP Development: <b class="num">$5,000 to $15,000</b>, 14 to 30 days.</span><a class="btn btn-ghost btn-sm" href="{{R}}services/rapid-mvp.html" data-track="cross_link" data-detail="venture-to-mvp">See Rapid MVP</a></div>
 <p class="callout" style="margin-top:16px">{CHOOSE}</p></div></section>
<section class="section"><div class="wrap two"><div><span class="eyebrow">Questions</span><h2>Straight answers.</h2></div><div>{faq([("How much does it cost?", "Starting from $7,500."), ("How long does it take?", "30 days from kickoff."), ("Who owns the product?", "You own the project we deliver to you."), ("What happens after launch?", "We make sure the project keeps working after launch. Any change you ask for after launch is quoted at an extra cost.")])}</div></div></section>
{final_cta("venture-studio")}'''
    page("venture-studio.html", "Venture Studio: From Idea to Startup in 30 Days, from $7,500 | Brandsload", "Product strategy, UI/UX, a functional MVP, AI integration, cloud deployment and a launch-ready website. From $7,500, in 30 days.", body, current="venture",
         ld=[{"@context": "https://schema.org", "@type": "Service", "name": "Venture Studio", "description": "Product strategy, UI/UX, a functional MVP, AI integration, cloud deployment and a launch-ready website. From $7,500, in 30 days.", "provider": {"@type": "Organization", "name": "Brandsload", "url": BASE}, "offers": {"@type": "Offer", "priceCurrency": "USD", "priceSpecification": {"@type": "PriceSpecification", "minPrice": 7500, "priceCurrency": "USD"}}}],
         crumbs=[("Venture Studio", "venture-studio.html")])

def pricing():
    goals = [("all", "All"), ("website", "Website"), ("store", "Store"), ("ai", "AI"), ("content", "Content"), ("product", "Product")]
    rows = ""
    for s in SERVICES:
        unit = f" {s['unit']}" if s["unit"] else ""
        rows += f'''<a class="prow" data-goals="{s["goals"]}" href="{{R}}services/{s["slug"]}.html" data-track="price_row" data-detail="{s["slug"]}"><div><h3>{s["name"]}</h3><p>{s["short"]}</p></div><div class="big num"><small>Price</small>{s["price"]}<small style="text-transform:none;letter-spacing:0;font-size:.8rem">{s["unit"]}</small></div><div class="big num"><small>Delivery</small>{s["time"]}</div><span class="btn btn-ghost btn-sm">Details</span></a>'''
    rows += f'''<a class="prow" data-goals="product" href="{{R}}venture-studio.html" data-track="price_row" data-detail="venture"><div><h3>Venture Studio</h3><p>From idea to launch, one package for entrepreneurs.</p></div><div class="big num"><small>Starting from</small>$7,500</div><div class="big num"><small>Delivery</small>30 days</div><span class="btn btn-ghost btn-sm">Details</span></a>'''
    body = f'''<section class="hero"><div class="blob" aria-hidden="true"></div><div class="wrap">
<span class="eyebrow">Pricing</span><h1 style="font-size:clamp(2.3rem,6vw,4.2rem)">Prices are published.</h1><p class="lead">Tell us your goal. We show the matching services with price and delivery time.</p></div></section>
<section class="section" style="padding-top:8px"><div class="wrap">
<h2 class="sr">Services</h2>
<div class="filters" role="group" aria-label="Filter by goal">{"".join(f'<button class="fbtn" type="button" data-goal="{k}" aria-pressed="{"true" if k=="all" else "false"}">{v}</button>' for k, v in goals)}</div>
<p aria-live="polite" class="sr" id="fcount"></p>
<div class="ptable">{rows}</div>
<p class="callout" style="margin-top:24px">Prices are ranges. Your fixed quote arrives within 48 hours of the call.</p></div></section>
{final_cta("pricing")}'''
    page("pricing.html", "Pricing: six fixed-price services from $500 | Brandsload", "See the price and delivery time of every Brandsload service. Filter by goal: website, store, AI, content or product.", body, current="pricing", crumbs=[("Pricing", "pricing.html")])

def work():
    body = f'''<section class="hero"><div class="blob" aria-hidden="true"></div><div class="wrap"><span class="eyebrow">Work</span><h1 style="font-size:clamp(2.3rem,6vw,4.2rem)">Built by people who build.</h1><p class="lead">Nine companies and platforms from our founders. Each card opens the live site in a new tab.</p>{ill("work", "hero-ill")}</div></section>
<section class="section" style="padding-top:8px"><div class="wrap"><div class="work-grid">{work_cards()}</div>
<p class="callout" style="margin-top:28px">Previews are screenshots of each live homepage. No client results or testimonials are shown until real ones are supplied.</p></div></section>
{final_cta("work")}'''
    page("work.html", "Work: built by people who build | Brandsload", "Komrz, Orders Jet, EdfaPay, We-Pay, Fluxrise, Foodji, AJLA, Travidias and Entertainment Grow: companies built by the Brandsload founders.", body, current="work", crumbs=[("Work", "work.html")])

def about():
    body = f'''<section class="hero"><div class="blob" aria-hidden="true"></div><div class="wrap"><span class="eyebrow">About</span><h1 style="font-size:clamp(2.3rem,6vw,4.2rem);max-width:18ch">An AI-native agency that ships in days, not months.</h1>
<p class="lead">Brandsload is an AI-native technology agency. Our founders also run Komrz, the commerce platform built for modern brands.</p>{ill("about", "hero-ill")}</div></section>
<section class="section" style="padding-top:8px"><div class="wrap"><div class="two" style="margin-bottom:48px"><div><span class="eyebrow">Why Brandsload</span><h2>Four things you can check.</h2></div>
<ul class="deliv"><li>Prices and timelines are published, not hidden behind a quote.</li><li>Projects ship in 5 to 30 days.</li><li>The founders also run Komrz.</li><li>Operating since 2012</li></ul></div>

<p style="margin-top:24px"><a class="btn btn-ghost" href="{{R}}work.html" data-track="view_work" data-detail="about">See what we have built {ICON["arrow"]}</a></p>
</div></section>
{final_cta("about")}'''
    page("about.html", "About Brandsload and its founders", "An AI-native technology agency run by the founders of Komrz. Published prices, delivery in 5 to 30 days.", body, current="about", crumbs=[("About", "about.html")])

def book():
    body = f'''<section class="band on-band hero"><div class="wrap"><span class="eyebrow">Book a call</span><h1 style="font-size:clamp(2.3rem,6vw,4.2rem)">15 minutes. One clear next step.</h1><p class="lead">Pick a time, or message us on WhatsApp.</p></div></section>
<section class="section" style="padding-top:40px"><div class="wrap two">
 <div><div class="cal"><h2 style="font-size:clamp(1.25rem,2vw,1.55rem)">Pick a time</h2><small id="tz">Times shown in your time zone.</small><div class="slots" role="group" aria-label="Pick a time"><button class="slot" type="button" aria-pressed="false">[Slot 1]</button><button class="slot" type="button" aria-pressed="false">[Slot 2]</button><button class="slot" type="button" aria-pressed="false">[Slot 3]</button><button class="slot" type="button" aria-pressed="false">[Slot 4]</button></div><p class="callout">Placeholder: Calendly (or chosen booking tool) embed goes here. <span class="ph">[booking link]</span></p></div>
 <p style="margin-top:20px"><a class="btn btn-wa" href="{WA}?text=Hi%20Brandsload%2C%20I%20came%20from%20book" data-track="whatsapp" data-detail="book">{ICON["wa"]} Or message us on WhatsApp</a></p></div>
 <div><h2 style="font-size:1.8rem">Or ask one question.</h2>
 <form class="form" id="contact" novalidate>
  <div class="field"><label for="n">Name</label><input id="n" name="name" autocomplete="name" maxlength="100"><div class="err">Enter your name so we know who to reply to.</div></div>
  <div class="field"><label for="e">Email</label><input id="e" name="email" type="email" autocomplete="email" maxlength="254"><div class="err">Enter an email like name@company.com so we can reply.</div></div>
  <div class="field"><label for="q">Your question</label><textarea id="q" name="q" maxlength="1000"></textarea><div class="err">Write one line about what you need.</div></div>
  <div class="hp" aria-hidden="true"><label>Leave this field empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div><button class="btn btn-primary" type="submit">Send</button><div class="form-ok" role="status">Thanks. We reply within 1 to 3 working days.</div></form></div>
</div></section>'''
    page("book.html", "Book a 15-minute call | Brandsload", "Pick a time for a 15-minute call, or message Brandsload on WhatsApp.", body, current="book", crumbs=[("Book a call", "book.html")])

def legal_pages():
    for kind in ("privacy",):
        m = legal.META[kind]
        page(f"{kind}.html", {l: m[l][0] for l in LANGS}, {l: m[l][1] for l in LANGS}, {l: legal.render(kind, l) for l in LANGS},
             crumbs=[("Privacy policy", f"{kind}.html")])

def notfound():
    body = f'''<section class="hero"><div class="wrap"><span class="eyebrow">404</span><h1 style="font-size:clamp(2.3rem,6vw,4.2rem)">Page not found.</h1>
<p class="lead">That page does not exist. Go to the homepage, or book a call and we will point you the right way.</p>
<div class="ctas" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px"><a class="btn btn-primary" href="{{R}}index.html">Home</a><a class="btn btn-ghost" href="{{R}}book.html">Book a call</a></div>{ill("lost", "hero-ill")}</div></section>'''
    page("404.html", "Page not found | Brandsload", "This page does not exist.", body, noindex=True)

def seo_files():
    urls = []
    for f in PAGES:
        alts = "".join('<xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (L, page_url(f, L)) for L in LANGS)
        alts += '<xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % page_url(f, "en")
        for L in LANGS:
            urls.append("<url><loc>%s</loc>%s</url>" % (page_url(f, L), alts))
    head = '<?xml version="1.0" encoding="UTF-8"?>' + chr(10) + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' + chr(10)
    with open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8") as fh:
        fh.write(head + chr(10).join(urls) + chr(10) + "</urlset>" + chr(10))
    with open(os.path.join(OUT, "robots.txt"), "w", encoding="utf-8") as fh:
        fh.write("User-agent: *" + chr(10) + "Allow: /" + chr(10) + chr(10) + "Sitemap: " + BASE + "sitemap.xml" + chr(10))

def security_files():
    """Security headers for static hosts that read a _headers file (Netlify, Cloudflare Pages). Copy the same values into
    nginx, Apache or a CDN rule if you host elsewhere. The CSP hash must match the one inline theme script."""
    import hashlib, base64
    h = open(os.path.join(OUT, "index.html"), encoding="utf-8").read()
    assert "<script>" not in h, "inline script found: add its hash to the CSP"
    csp = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
           "font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-src 'none'; object-src 'none'; "
           "base-uri 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests")
    lines = ["/*", "  Content-Security-Policy: " + csp, "  Strict-Transport-Security: max-age=31536000",
             "  X-Content-Type-Options: nosniff", "  Referrer-Policy: strict-origin-when-cross-origin",
             "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
             "  Cross-Origin-Opener-Policy: same-origin", ""]
    with open(os.path.join(OUT, "_headers"), "w", encoding="utf-8") as fh: fh.write(chr(10).join(lines))
    import json
    # AWS (S3 + CloudFront): response-headers policy generated from the same values
    os.makedirs(os.path.join(os.path.dirname(OUT), "deploy", "aws"), exist_ok=True)
    hv = {l.split(": ", 1)[0].strip(): l.split(": ", 1)[1] for l in lines[1:] if ": " in l}
    pol = {"Name": "brandsload-security-headers", "Comment": "Generated by build.py. CSP, HSTS and the other security headers.",
           "SecurityHeadersConfig": {
               "ContentSecurityPolicy": {"Override": True, "ContentSecurityPolicy": hv["Content-Security-Policy"]},
               "StrictTransportSecurity": {"Override": True, "AccessControlMaxAgeSec": 31536000, "IncludeSubdomains": False, "Preload": False},
               "ContentTypeOptions": {"Override": True},
               "FrameOptions": {"Override": True, "FrameOption": "DENY"},
               "ReferrerPolicy": {"Override": True, "ReferrerPolicy": "strict-origin-when-cross-origin"}},
           "CustomHeadersConfig": {"Quantity": 2, "Items": [
               {"Header": "Permissions-Policy", "Value": hv["Permissions-Policy"], "Override": True},
               {"Header": "Cross-Origin-Opener-Policy", "Value": hv["Cross-Origin-Opener-Policy"], "Override": True}]}}
    with open(os.path.join(os.path.dirname(OUT), "deploy", "aws", "response-headers-policy.json"), "w", encoding="utf-8") as fh: fh.write(json.dumps(pol, indent=2) + chr(10))
    # Vercel reads vercel.json at the repository root instead of _headers
    import json
    hdrs = [{"key": l.split(": ", 1)[0].strip(), "value": l.split(": ", 1)[1]} for l in lines[1:] if ": " in l]
    cfg = {"framework": None, "buildCommand": "", "installCommand": "", "outputDirectory": "site", "cleanUrls": True,
           "headers": [{"source": "/(.*)", "headers": hdrs}]}
    with open(os.path.join(os.path.dirname(OUT), "vercel.json"), "w", encoding="utf-8") as fh: fh.write(json.dumps(cfg, indent=2) + chr(10))

if __name__ == "__main__":
    home(); [service_page(s) for s in SERVICES]; venture(); pricing(); work(); about(); book(); legal_pages(); notfound(); seo_files(); security_files()
    print("built", sum(len(f) for _, _, f in os.walk(OUT)), "files in", OUT)
    for L, m in MISSING.items():
        if m: print(f"UNTRANSLATED [{L}] ({len(m)}):"); [print("  ", x) for x in sorted(m)]
