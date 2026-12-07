"""Brandsload inline SVG icons and illustrations ("packing room" look).

ICONS: 24px outline icons, stroke=currentColor.
ILLUS: flat scenes coloured only through --ill-* CSS variables:
  --ill-ink --ill-royal --ill-sky --ill-paper --ill-soft
Scenes carry a tiny <style> (classes prefixed "z") and their own tape pattern id.
svg(name) returns the markup for any key of ICONS or ILLUS.
"""
from math import cos, sin, radians

# ---------------------------------------------------------------- icons
_I = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">{}</svg>')

ICONS = {k: _I.format(v) for k, v in {
    "website": '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M6.5 6.5h.01M9 6.5h.01"/>'
               '<path d="M8.6 15a3.4 3.4 0 0 1 6-1.9M15.4 11v2.3h-2.3M15.4 15a3.4 3.4 0 0 1-6 1.9M8.6 19v-2.3h2.3" transform="translate(0 -.8) scale(1 .98)"/>',
    "store": '<path d="M3 4h18l1 5.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z"/>'
             '<path d="M5 12.5V20h14v-7.5M10 20v-4.5h4V20"/>',
    "leads": '<path d="M4 8h16l-6 6v6l-4 1.5V14Z"/><circle cx="12" cy="3.6" r="1.8"/>',
    "mvp": '<path d="M12 2c3 2.5 4.5 6 4.5 10l-2 3h-5l-2-3c0-4 1.500-7.500 4.500-10Z"/><circle cx="12" cy="9" r="1.6"/>'
           '<path d="M7.500 12.500 5 15v3l3-1.500M16.500 12.500 19 15v3l-3-1.500M10.500 18.500 12 22l1.500-3.500"/>',
    "content": '<rect x="3" y="7" width="15" height="13" rx="2.500"/><path d="M9.500 11.200v5.600l4.500-2.800Z"/>'
               '<path d="M20 2v4.500M17.800 4.250h4.400"/>',
    "agents": '<rect x="4" y="8" width="16" height="12" rx="3.500"/><path d="M12 8V4.500M2 13v3M22 13v3M9.500 16.800h5"/>'
              '<circle cx="12" cy="3.400" r="1"/><circle cx="9" cy="13" r=".6"/><circle cx="15" cy="13" r=".6"/>',
    "venture": '<path d="M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.900.400-1.600 1-2.100A6 6 0 0 0 12 3ZM9.500 18.500h5M10.500 21h3"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.200 2"/>',
    "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "check": '<path d="M5 12.500l4.500 4.500L19 7"/>',
    "spark": '<path d="M12 3c.9 5.400 3.600 8.100 9 9-5.400.9-8.100 3.600-9 9-.9-5.400-3.600-8.100-9-9 5.400-.9 8.100-3.600 9-9Z"/>',
}.items()}

# ---------------------------------------------------------------- helpers
_T = "zt"  # id of the tape pattern of the scene being built

_CSS = (".zk{fill:none;stroke:var(--ill-ink);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}"
        ".zw{stroke-width:1.5}.zq{stroke:var(--ill-royal)}"
        ".zr{fill:var(--ill-royal)}.zs{fill:var(--ill-sky)}.zp{fill:var(--ill-paper)}"
        ".zf{fill:var(--ill-soft)}.zi{fill:var(--ill-ink)}.zn{stroke:none}")


def _n(v):
    s = ("%.1f" % v).rstrip("0").rstrip(".")
    return s if s != "-0" else "0"


def rect(x, y, w, h, c="zp", rx=0, a=""):
    r = ' rx="%s"' % _n(rx) if rx else ""
    return '<rect class="zk %s" x="%s" y="%s" width="%s" height="%s"%s%s/>' % (c, _n(x), _n(y), _n(w), _n(h), r, a)


def path(d, c="", a=""):
    return '<path class="zk %s" d="%s"%s/>' % (c, d, a)


def circ(cx, cy, r, c="zp"):
    return '<circle class="zk %s" cx="%s" cy="%s" r="%s"/>' % (c, _n(cx), _n(cy), _n(r))


def grp(rot, cx, cy, body):
    return '<g transform="rotate(%s %s %s)">%s</g>' % (_n(rot), _n(cx), _n(cy), body) if rot else body


def tape(x, y, w, h, rot=0):
    return grp(rot, x + w / 2, y + h / 2,
               '<rect class="zk zw" style="fill:url(#%s)" x="%s" y="%s" width="%s" height="%s"/>' % (_T, _n(x), _n(y), _n(w), _n(h)))


def spark(cx, cy, s=7, c="zr"):
    return ('<path class="zn %s" d="M%s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sZ"/>' %
            (c, cx, cy - s, cx, cy, cx + s, cy, cx, cy, cx, cy + s, cx, cy, cx - s, cy, cx, cy, cx, cy - s))


def blob(d="M26 118C20 60 84 20 160 22S300 60 296 126 244 218 160 218 32 176 26 118Z"):
    return '<path class="zf zn" d="%s"/>' % d


def ground(x1=22, x2=298, y=214):
    return path("M%s %sH%s" % (x1, y, x2))


def parcel(x, y, w, h, c="zs", rot=0, lab=False, tp=True):
    b = rect(x, y, w, h, c, 3) + path("M%s %sH%s" % (x, y + 8, x + w), "zw")
    if tp:
        b += tape(x + w / 2 - 6, y, 12, h)
    if lab:
        b += rect(x + w * .1, y + h * .5, w * .3, h * .34, "zp zw", 1.5)
    return grp(rot, x + w / 2, y + h / 2, b)


def stamp(cx, cy, r, rot=0):
    a = r * .38
    b = ('<circle class="zk zq zp" r="%s"/><circle class="zk zq zw" r="%s"/>' % (_n(r), _n(r - 4.5)) +
         '<path class="zk zq" d="M%s %sl%s %sl%s -%s"/>' % (_n(-a), _n(a * .1), _n(a * .8), _n(a * .8), _n(a * 1.4), _n(a * 1.7)))
    return '<g transform="translate(%s %s) rotate(%s)">%s</g>' % (_n(cx), _n(cy), _n(rot), b)


def barcode(x, y, w, h, rot=0):
    xs, d, u = [0, 2, 3.5, 6, 7, 9.5, 11, 12, 14.5, 16, 18], "", w - 12
    for i, t in enumerate(xs):
        px = x + 6 + t / 18 * u
        d += "M%s %sV%s" % (_n(px), _n(y + 6), _n(y + h - 6))
    b = rect(x, y, w, h, "zp zw", 2) + path(d, "zw")
    return grp(rot, x + w / 2, y + h / 2, b)


def person(cx, by, s=1, c="zr", rot=0, hair=""):
    hy = by - 30 * s
    hr = 10 * s
    if hair == "cap":
        h = path("M%s %sa%s %s 0 0 1 %s 0Z" % (_n(cx - hr - 1), _n(hy - 2 * s), _n(hr + 1), _n(hr + 1), _n(2 * hr + 2)), "zi")
    elif hair == "bun":
        h = circ(cx, hy - hr - 3 * s, 4.5 * s, "zi") + path("M%s %sa%s %s 0 0 1 %s 0Z" % (_n(cx - hr), _n(hy - 2 * s), _n(hr), _n(hr), _n(2 * hr)), "zi")
    else:
        h = ""
    b = (path("M%s %sC%s %s %s %s %s %sZ" % (_n(cx - 17 * s), _n(by), _n(cx - 17 * s), _n(by - 30 * s),
                                             _n(cx + 17 * s), _n(by - 30 * s), _n(cx + 17 * s), _n(by)), c) +
         circ(cx, hy, hr, "zp")) + h
    return grp(rot, cx, by, b)


def robot(cx, top, s=1, c="zs"):
    def X(v):
        return _n(cx + v * s)

    def Y(v):
        return _n(top + v * s)
    return (rect(cx - 22 * s, top + 36 * s, 44 * s, 40 * s, "zr", 9 * s) +
            rect(cx - 9 * s, top + 48 * s, 18 * s, 12 * s, "zp zw", 3 * s) +
            path("M%s %sV%s" % (X(0), Y(0), Y(-10))) + circ(cx, top - 12 * s, 3.5 * s, "zr") +
            rect(cx - 27 * s, top + 10 * s, 6 * s, 14 * s, "zr", 3 * s) +
            rect(cx + 21 * s, top + 10 * s, 6 * s, 14 * s, "zr", 3 * s) +
            rect(cx - 22 * s, top, 44 * s, 34 * s, c, 10 * s) +
            '<circle class="zn zi" cx="%s" cy="%s" r="%s"/><circle class="zn zi" cx="%s" cy="%s" r="%s"/>' %
            (X(-8), Y(15), _n(3.2 * s), X(8), Y(15), _n(3.2 * s)) +
            path("M%s %sh%s" % (X(-5), Y(25), _n(10 * s)), "zw") +
            rect(cx - 26 * s, top + 78 * s, 52 * s, 10 * s, "zi", 5 * s))


def arm(d):
    return ('<path class="zk" style="stroke-width:13" d="%s"/><path d="%s" style="fill:none;stroke:var(--ill-royal);stroke-width:8;stroke-linecap:round"/>' % (d, d))


def clockface(cx, cy, r, hr, mn):
    d = ""
    for a in (0, 90, 180, 270):
        x0, y0 = cx + (r - 6) * sin(radians(a)), cy - (r - 6) * cos(radians(a))
        x1, y1 = cx + (r - 11) * sin(radians(a)), cy - (r - 11) * cos(radians(a))
        d += "M%s %sL%s %s" % (_n(x0), _n(y0), _n(x1), _n(y1))
    hx, hy = cx + r * .45 * sin(radians(hr)), cy - r * .45 * cos(radians(hr))
    mx, my = cx + r * .68 * sin(radians(mn)), cy - r * .68 * cos(radians(mn))
    return (circ(cx, cy, r, "zp") + path(d, "zw") +
            path("M%s %sL%s %sM%s %sL%s %s" % (_n(cx), _n(cy), _n(hx), _n(hy), _n(cx), _n(cy), _n(mx), _n(my))) +
            '<circle class="zn zr" cx="%s" cy="%s" r="3"/>' % (_n(cx), _n(cy)))


def play(cx, cy, r, c="zr"):
    return circ(cx, cy, r, c) + path("M%s %sl%s %sl-%s %sZ" % (_n(cx - r * .3), _n(cy - r * .42), _n(r * .8), _n(r * .42), _n(r * .8), _n(r * .42)), "zp zw")


def mini(x, y, w, h, kind=0, c="zp", rot=0):
    """tiny app window."""
    b = rect(x, y, w, h, c, 5) + path("M%s %sH%s" % (x, y + 11, x + w), "zw")
    b += '<circle class="zn zr" cx="%s" cy="%s" r="1.8"/>' % (_n(x + 7), _n(y + 5.5))
    ix, iy, iw, ih = x + 7, y + 18, w - 14, h - 25
    if kind == 0:
        b += rect(ix, iy, iw * .55, ih, "zr zw", 2) + path("M%s %sH%s" % (ix + iw * .65, iy + 4, ix + iw)) + path("M%s %sH%s" % (ix + iw * .65, iy + ih - 3, ix + iw * .9), "zw")
    elif kind == 1:
        b += circ(ix + iw * .25, iy + ih / 2, ih * .38, "zs zw") + circ(ix + iw * .7, iy + ih / 2, ih * .38, "zr zw")
    elif kind == 2:
        b += path("M%s %sH%s" % (ix, iy + 3, ix + iw)) + path("M%s %sH%s" % (ix, iy + ih / 2, ix + iw * .7), "zw") + path("M%s %sH%s" % (ix, iy + ih - 2, ix + iw * .8), "zw")
    else:
        b += play(x + w / 2, iy + ih / 2, min(ih, iw) * .4, "zr")
    return grp(rot, x + w / 2, y + h / 2, b)


# ---------------------------------------------------------------- scenes
def hero_deco():
    s = rect(-4, 100, 608, 30, "zf") + path("M-4 100H604")
    s += parcel(22, 66, 104, 34, "zs", 0, True)
    s += parcel(34, 40, 78, 26, "zr", -3)
    s += parcel(46, 18, 52, 22, "zp", 4, False)
    s += circ(170, 80, 20, "zs") + circ(170, 80, 8, "zp") + tape(170, 96, 38, 6) + spark(196, 52, 6)
    s += parcel(232, 52, 96, 48, "zp", 0, True) + stamp(300, 72, 14, -12)
    s += barcode(354, 56, 72, 44, -5)
    s += rect(446, 88, 40, 12, "zr", 3) + rect(459, 62, 14, 26, "zs", 3) + circ(466, 54, 11, "zr")
    s += spark(512, 60, 8) + spark(420, 30, 5)
    s += '<g transform="rotate(-3 540 93)">' + rect(496, 86, 12, 14, "zs", 3) + rect(508, 86, 56, 14, "zr") +          path("M564 86l20 7-20 7Z", "zp") + path("M578 90.500l6 2.500-6 2.500", "zi zn") + path("M508 93h56", "zw") + '</g>'
    s += parcel(574, 72, 24, 28, "zs", 0, False)
    return s


def svc_website():
    s = blob() + ground()
    s += rect(66, 42, 188, 130, "zp", 10)
    s += path("M66 70V52a10 10 0 0 1 10-10h168a10 10 0 0 1 10 10v18Z", "zs")
    s += '<circle class="zn zr" cx="80" cy="56" r="3.5"/><circle class="zn zp" cx="92" cy="56" r="3.5"/>'
    s += rect(80, 82, 96, 38, "zr", 5) + path("M80 134h68M80 148h44", "zw")
    s += rect(188, 82, 52, 66, "zf", 5) + path("M196 96h36M196 108h24", "zw")
    s += tape(40, 50, 54, 14, -35)
    s += circ(254, 50, 21, "zs")
    s += path("M244.500 54a10 10 0 0 0 17.500 3M264 62v-7h-7M263.500 46a10 10 0 0 0-17.500-3M244 38v7h7")
    s += path("M196 112l0 32 8.500-7.500 6 13 6-3-6-13 11-1Z", "zp")
    s += '<g transform="translate(72 206) rotate(-42)">' + path("M-6 -8V-56L-14 -66a14 14 0 0 1 8-14v12h12v-12a14 14 0 0 1 8 14L6 -56V-8a6 6 0 0 1-12 0Z", "zr") + '</g>'
    s += spark(280, 116, 7) + spark(34, 130, 5)
    return s


def svc_store():
    s = blob() + ground()
    s += rect(36, 92, 150, 122, "zp")
    for i in range(5):
        s += path("M%s 62h32v24a16 16 0 0 1-32 0Z" % (28 + i * 32), "zr" if i % 2 == 0 else "zp")
    s += rect(24, 50, 168, 14, "zs", 3)
    s += rect(54, 140, 36, 74, "zs", 3) + '<circle class="zn zi" cx="82" cy="178" r="2.5"/>'
    s += rect(104, 128, 66, 52, "zf", 4) + parcel(112, 154, 22, 26, "zs", 0, False, False) + parcel(138, 146, 24, 34, "zr", 0, False, False)
    s += '<g transform="rotate(5 250 126)">' + rect(204, 62, 92, 128, "zp", 10) + rect(212, 72, 76, 74, "zs", 5) + play(250, 109, 20, "zr") + \
         path("M214 160h40M214 174h26", "zw") + '</g>'
    s += '<g transform="translate(246 200) rotate(-12)">' + path("M-4 0l12-11h26a3 3 0 0 1 3 3V8a3 3 0 0 1-3 3H8Z", "zr") + circ(7, 0, 2.5, "zp zw") + '</g>'
    s += spark(40, 30, 7) + tape(150, 36, 40, 12, 12)
    return s


def svc_leads():
    s = blob() + ground()
    s += path("M92 56H228L184 108V140H136V108Z", "zs")
    s += '<ellipse class="zk zp" cx="160" cy="56" rx="68" ry="10"/>'
    for x, y, c, h in ((108, 36, "zr", "cap"), (160, 20, "zs", "bun"), (212, 36, "zr", "")):
        s += person(x, y + 12, .72, c, 0, h)
    s += circ(140, 66, 4, "zr zw") + circ(176, 72, 4, "zr zw") + circ(158, 90, 4, "zp zw")
    s += path("M160 146v14", "zw", ' stroke-dasharray="3 5"')
    s += parcel(104, 162, 112, 52, "zp", 0, True)
    s += stamp(206, 186, 17, 12)
    s += barcode(112, 184, 44, 22, 0) + spark(268, 100, 7) + spark(44, 90, 5)
    return s


def svc_mvp():
    s = blob() + ground()
    s += rect(116, 76, 132, 118, "zp", 10)
    s += path("M116 100V86a10 10 0 0 1 10-10h112a10 10 0 0 1 10 10v14Z", "zs") + path("M116 100H248", "zw")
    s += rect(128, 112, 56, 28, "zr", 4) + rect(192, 112, 44, 28, "zf", 4)
    s += rect(128, 150, 108, 32, "zp zw", 4, ' stroke-dasharray="5 5"')
    # crane
    s += rect(56, 56, 12, 158, "zs") + path("M56 76l12 18M56 96l12 18M56 116l12 18M68 76L56 94M68 96L56 114", "zw")
    s += rect(36, 206, 52, 8, "zr", 2)
    s += path("M32 56H236M62 56V38M62 38L32 56M62 38L206 56", "") + rect(30, 58, 22, 12, "zr", 2)
    s += path("M206 58V102", "zw") + path("M200 102a6 6 0 0 0 12 0", "zw")
    s += parcel(190, 108, 32, 26, "zr", -6, False)
    s += parcel(78, 190, 28, 24, "zs", 0, False) + parcel(92, 170, 20, 20, "zp", 4, False, False)
    # rocket stub
    s += '<g transform="rotate(10 276 150)">' + path("M276 98c14 12 18 30 18 52l-8 12h-20l-8-12c0-22 4-40 18-52Z", "zp") + \
         circ(276, 126, 7, "zs") + path("M258 150l-10 14 10 0M294 150l10 14-10 0", "zr") + path("M270 168l6 18 6-18", "zs") + '</g>'
    s += spark(266, 60, 6)
    return s


def svc_content():
    s = blob() + ground()
    # box
    s += path("M96 150L80 122h34l8 28M224 150l16-28h-34l-8 28", "zs")
    s += rect(96, 150, 128, 64, "zr", 3) + tape(148, 150, 24, 64) + rect(104, 186, 28, 20, "zp zw", 2)
    # clapper
    s += '<g transform="rotate(-10 72 66)">' + rect(42, 52, 60, 42, "zp", 4) + path("M42 52l10-16h56l-8 16Z", "zs") + \
         path("M60 52l8-16M78 52l8-16", "zw") + circ(72, 74, 8, "zr zw") + '</g>'
    # picture frame
    s += '<g transform="rotate(4 160 60)">' + rect(128, 28, 64, 56, "zp", 4) + rect(136, 36, 48, 40, "zs", 2) + \
         path("M136 70l14-14 12 10 8-8 14 12", "zr") + circ(172, 48, 5, "zr zw") + '</g>'
    # camera
    s += '<g transform="rotate(8 246 70)">' + rect(214, 48, 64, 44, "zp", 6) + rect(226, 40, 20, 10, "zr", 2) + circ(246, 70, 13, "zr") + circ(246, 70, 5, "zs zw") + '</g>'
    s += path("M120 118c0-10 4-14 4-20M160 108v-8M206 116c2-8 0-12 4-18", "zw", ' stroke-dasharray="3 6"')
    s += spark(100, 104, 8) + spark(224, 124, 6) + spark(272, 120, 5, "zi") + spark(40, 130, 5)
    return s


def svc_agents():
    s = blob() + ground() + robot(96, 84, 1.4, "zs") + robot(236, 84, 1.4, "zp")
    s += arm("M68 144C58 164 64 174 82 176M124 144C134 164 128 174 110 176")
    s += parcel(66, 150, 60, 40, "zp", -4, True)
    s += arm("M208 144C198 164 204 176 218 178M264 144C274 164 268 176 254 178")
    s += '<g transform="rotate(3 236 170)">' + rect(204, 168, 64, 10, "zr", 3) +          rect(210, 146, 52, 22, "zp", 2) + path("M216 156h30M216 162h20", "zw") + rect(214, 136, 44, 10, "zp", 2) + '</g>'
    s += path("M28 214H292", "zw", ' stroke-dasharray="2 7"') + spark(166, 100, 7) + spark(290, 60, 5) + spark(36, 70, 5)
    return s


def venture():
    s = blob("M20 130C14 60 90 16 200 16S384 66 380 134 300 220 200 220 26 190 20 130Z")
    s += rect(80, 208, 240, 14, "zf") + tape(80, 208, 240, 14)
    s += path("M120 222v8M280 222v8", "")
    # smoke
    s += circ(126, 194, 14, "zp zw") + circ(110, 200, 9, "zp zw") + circ(276, 194, 13, "zp zw") + circ(294, 200, 8, "zp zw")
    # rocket
    s += path("M200 22c20 24 26 52 24 82l-12 18h-24l-12-18c-2-30 4-58 24-82Z", "zp")
    s += circ(200, 66, 11, "zs") + path("M176 98l-18 22 0 14 20-8M224 98l18 22v14l-20-8", "zr") + path("M190 126l10 34 10-34", "zs")
    s += path("M200 22c8 10 14 20 18 32H182c4-12 10-22 18-32Z", "zr")
    # crate
    s += path("M144 148L126 120h26l10 28M256 148l18-28h-26l-10 28", "zs")
    s += rect(144, 148, 112, 60, "zr", 3) + path("M144 168H256M144 188H256", "zw") + tape(188, 148, 24, 60)
    s += barcode(152, 176, 30, 24, 0) + stamp(236, 176, 13, 10)
    s += spark(100, 70, 9) + spark(310, 60, 8) + spark(330, 130, 5, "zi") + spark(70, 140, 5, "zi")
    s += path("M200 164v26", "zw", ' stroke-dasharray="3 6"')
    return s


def steps_call():
    s = blob("M8 62C6 20 54 6 86 8S154 24 152 62 124 112 80 112 10 100 8 62Z")
    s += path("M20 62a32 32 0 0 1 64 0", "") + rect(12, 58, 16, 30, "zr", 7) + rect(76, 58, 16, 30, "zr", 7)
    s += path("M20 88q0 16 24 18", "") + circ(48, 106, 4, "zs zw")
    s += clockface(120, 62, 26, 90, 0)
    s += '<path class="zn zr" d="M120 62V36a26 26 0 0 1 26 26Z"/>'
    s += circ(120, 62, 26, "") + path("M120 62V42M120 62L140 62", "") + spark(104, 22, 7) + spark(148, 22, 4)
    return s


def steps_quote():
    s = blob("M16 60C14 16 60 6 84 8S148 20 146 60 116 114 80 114 18 104 16 60Z")
    s += '<g transform="rotate(-5 76 60)">' + path("M34 12H112V100l-8 -6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6Z".replace("V100l-8 -6", "V104l-8 -6"), "zp") + \
         rect(44, 22, 34, 12, "zs zw", 2) + path("M44 48H100M44 60H100M44 72H80", "zw") + '</g>'
    s += stamp(104, 80, 17, 14) + spark(138, 26, 6) + tape(24, 4, 34, 10, -20)
    return s


def steps_demo():
    s = blob("M10 64C8 18 56 6 84 8S152 22 150 64 120 114 80 114 12 106 10 64Z")
    s += rect(14, 20, 86, 58, "zp", 5) + path("M6 78H108l-6 10H12Z", "zs")
    s += rect(24, 56, 66, 9, "zf zw", 4.5) + rect(24, 56, 42, 9, "zr zw", 4.5) + rect(24, 30, 38, 16, "zs zw", 3) + path("M70 33h20M70 43h14", "zw")
    s += rect(104, 34, 46, 56, "zp", 5) + path("M104 48H150", "") + path("M104 40a5 5 0 0 1 5-6h36a5 5 0 0 1 5 6v8H104Z", "zr") + \
         path("M114 30v-6M140 30v-6", "")
    for i, (x, y) in enumerate(((112, 56), (130, 56), (112, 74), (130, 74))):
        s += rect(x, y, 12, 12, "zf zw", 2) + path("M%s %sl3 3 5-6" % (x + 2.5, y + 6.5), "zq")
    s += spark(90, 100, 6)
    return s


def cta():
    s = blob("M20 120C14 50 80 16 180 14S346 56 342 130 280 214 180 214 26 184 20 120Z")
    s += clockface(88, 62, 40, 300, 0) + circ(88, 62, 40, "") + path("M88 22V14", "")
    s += rect(24, 142, 312, 14, "zs", 3) + rect(40, 156, 280, 58, "zp", 2)
    s += path("M180 156V214", "") + rect(56, 168, 112, 36, "zf zw", 3) + rect(192, 168, 112, 36, "zf zw", 3)
    s += path("M100 188h24M236 188h24", "")
    s += path("M150 142a22 22 0 0 1 44 0Z", "zr") + path("M172 120v-6M164 114h16", "") + rect(146, 142, 52, 5, "zp zw", 2)
    s += '<g transform="rotate(-8 60 128)">' + rect(52, 128, 14, 18, "zs", 4) + rect(34, 110, 50, 22, "zr", 6) + rect(30, 114, 6, 14, "zp zw", 2) + '</g>'
    s += path("M18 112l-8-4M16 122H6M18 132l-8 4", "zw zq")
    s += arm("M356 96C330 96 312 104 296 110")
    s += parcel(222, 82, 74, 52, "zr", -5, False) + barcode(232, 96, 36, 26, -5)
    s += circ(298, 111, 9, "zp")
    s += spark(130, 36, 7) + spark(310, 50, 6) + spark(262, 56, 5)
    return s


def work():
    s = ""
    kinds = [(0, "zp"), (3, "zs"), (1, "zp"), (2, "zp"), (0, "zs"), (3, "zp"), (1, "zs"), (2, "zs"), (0, "zp")]
    for i, (k, c) in enumerate(kinds):
        r, cc = divmod(i, 3)
        x, y = 24 + cc * 94, 12 + r * 74
        s += mini(x, y, 80, 54, k, c, (-2, 0, 2)[(i + r) % 3])
    for r in range(3):
        s += rect(12, 68 + r * 74, 296, 8, "zr" if r != 1 else "zs", 2)
    s += spark(160, 6, 0)
    return s


def about():
    s = blob() + ground()
    s += person(78, 154, 2.1, "zs", 0, "cap") + person(160, 150, 2.4, "zr", 0, "bun") + person(242, 154, 2.1, "zf")
    s += rect(44, 150, 232, 14, "zs", 3) + path("M62 164v50M258 164v50", "")
    s += parcel(130, 110, 60, 40, "zp", 0, True)
    s += circ(104, 148, 6, "zp") + circ(216, 148, 6, "zp")
    s += circ(240, 140, 11, "zs") + circ(240, 140, 4, "zp zw") + tape(64, 144, 28, 6, 0)
    s += spark(40, 70, 6) + spark(286, 60, 7)
    return s


def lost():
    s = blob() + ground()
    # tape trail
    d = "M110 156c-30 14-60-6-76 22s30 34 60 28"
    s += '<path class="zk" d="%s" style="stroke-width:15"/><path d="%s" style="fill:none;stroke:url(#%s);stroke-width:10;stroke-linecap:round"/>' % (d, d, _T)
    s += '<g transform="rotate(-8 170 130)">' + rect(104, 70, 132, 108, "zp", 5) + path("M104 92H236", "zw") + tape(176, 70, 14, 22) + \
         '<circle class="zn zi" cx="146" cy="130" r="5"/><circle class="zn zi" cx="194" cy="130" r="5"/>' + path("M154 156h32") + \
         '</g>'
    s += barcode(220, 176, 54, 30, 8) + spark(60, 80, 6) + spark(276, 78, 7)
    s += path("M232 52l8-10M250 58l12-6M222 40l2-10", "zw")
    return s


SCENES = {
    "hero_deco": ("0 0 600 120", hero_deco), "svc_website": ("0 0 320 240", svc_website),
    "svc_store": ("0 0 320 240", svc_store), "svc_leads": ("0 0 320 240", svc_leads),
    "svc_mvp": ("0 0 320 240", svc_mvp), "svc_content": ("0 0 320 240", svc_content),
    "svc_agents": ("0 0 320 240", svc_agents), "venture": ("0 0 400 240", venture),
    "steps_call": ("0 0 160 120", steps_call), "steps_quote": ("0 0 160 120", steps_quote),
    "steps_demo": ("0 0 160 120", steps_demo), "cta": ("0 0 360 220", cta),
    "work": ("0 0 320 240", work), "about": ("0 0 320 240", about), "lost": ("0 0 320 240", lost),
}


def _build(name):
    global _T
    _T = "zt-" + name.replace("_", "")
    vb, fn = SCENES[name]
    pat = ('<pattern id="%s" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
           '<rect width="9" height="9" style="fill:var(--ill-soft)"/><rect width="4.500" height="9" style="fill:var(--ill-sky)"/></pattern>' % _T)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s" focusable="false"><style>%s</style><defs>%s</defs>%s</svg>'
            % (vb, _CSS, pat, fn()))


ILLUS = {k: _build(k) for k in SCENES}


def svg(name):
    return ICONS[name] if name in ICONS else ILLUS[name]
