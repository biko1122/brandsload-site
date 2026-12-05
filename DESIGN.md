---
name: Brandsload
description: A brand is a parcel. The packing room and dispatch desk, built on the Sky palette, in light and dark.
colors:
  sky-50: "#EAF4FF"
  sky-300: "#8CC8FF"
  royal: "#0B63D6"
  royal-hover: "#0A52B0"
  ink: "#0B1F3A"
  paper: "#F7FBFF"
  surface: "#FFFFFF"
  surface-2: "#F2F8FF"
  bg-2: "#F6FAFF"
  muted: "#41536E"
  line: "#C9DEF5"
  perforation: "#A9C9EC"
  ok: "#0B7A4B"
  night-bg: "#07101F"
  night-bg-2: "#0A1628"
  night-surface: "#0E1B31"
  night-surface-2: "#12233E"
  night-paper: "#0F2036"
  night-text: "#EAF4FF"
  night-muted: "#A9BDD8"
  night-line: "#1E3556"
  night-perforation: "#2A4A75"
  night-ok: "#5FD3A0"
  band-muted: "#B7CBE6"
typography:
  display:
    fontFamily: "Archivo, Noto Kufi Arabic, Manrope, system-ui, sans-serif"
    fontSize: "clamp(2.7rem, 7.4vw, 5.6rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Archivo, Noto Kufi Arabic, Manrope, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.8vw, 3.4rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Archivo, Noto Kufi Arabic, Manrope, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Manrope, Noto Sans Arabic, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "JetBrains Mono, ui-monospace, Consolas, monospace"
    fontSize: "0.78rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.1em"
rounded:
  label: "6px"
  parcel: "10px"
  button: "8px"
  card-legacy: "16px"
  pill: "999px"
spacing:
  gutter: "clamp(20px, 5vw, 40px)"
  section: "clamp(56px, 9vw, 112px)"
  row-x: "22px"
  row-y: "18px"
  max-width: "1200px"
components:
  button-primary:
    backgroundColor: "{colors.royal}"
    textColor: "{colors.surface}"
    rounded: "{rounded.button}"
    height: "48px"
    padding: "0 24px"
  button-primary-hover:
    backgroundColor: "{colors.royal-hover}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    height: "48px"
  manifest:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.parcel}"
  manifest-header:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sky-50}"
    typography: "{typography.label}"
  stamp:
    textColor: "{colors.royal}"
    rounded: "{rounded.label}"
    typography: "{typography.label}"
  pallet-label:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.parcel}"
    padding: "26px 28px 22px"
  work-card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.parcel}"
  packing-slip:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.parcel}"
    padding: "16px 20px"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    height: "48px"
---

# Design System: Brandsload

## Overview

**Creative North Star: "The Packing Room"**

A brand is a parcel. Brandsload packs it, labels it and dispatches it on a stated date for a stated price. The shipped site is a packing room and dispatch desk drawn in the Sky palette: pale Sky ground, navy ink, royal blue as the carton and the one primary action, light blue as tape and tint. Every service is a labelled line on a manifest with a waybill number, a rate and a transit time; proof arrives as stencil stamps; lists are packing slips; the home hero is one interactive 3D Sky-blue parcel (Three.js, `site/assets/hero/`) with a static poster fallback per theme.

The system is flat-printed, not glossy. Surfaces are paper-white sheets with a 2px ink rule, a soft lift shadow, dashed perforation dividers and a 10px corner. Type is two voices plus a stamp: a heavy Archivo for headlines, Manrope for reading, JetBrains Mono for tracking-number details (numbers, times, tabs, stamps). Density is calm and legible; the parcel language lives in borders, tape, perforation and slight rotations, not in illustration.

Brand commitments carried in from the product: the Sky tokens (#EAF4FF, #8CC8FF, #0B63D6, #0B1F3A), the logo and the light/dark switch are fixed; all copy, prices and delivery times are frozen and must not be rewritten for visual convenience; three languages (EN, FR, AR) with real RTL.

**Key Characteristics:**
- Pale Sky ground, navy ink, royal blue for the primary action only.
- Paper sheets with a 2px ink rule, 10px corner, soft lift shadow, dashed perforation seams.
- Diagonal Sky tape bands mark section edges (closing desk, footer, work-card corners, demo video).
- Mono for numbers and tracking; tabular figures for every price and time.
- Stamps (rotated, outlined, mono) are the proof strip; kept to a small count and a slight tilt.
- Dark theme is a navy night-shift of the same room, not a separate design.

## Colors

A cool, single-hue palette: one blue family from near-white Sky to navy, with green reserved for success and WhatsApp hover.

### Primary
- **Carton Royal** (#0B63D6): the primary button, selected states, links, waybill numbers, stamp ink, step numerals. In dark it flips to Tape Blue and royal becomes the tape/accent.
- **Tape Blue** (#8CC8FF): tape stripes, accent bullets, on-band buttons, dark-theme primary and link colour.

### Neutral
- **Sky Ground** (#EAF4FF): page background, light theme. Tint #F6FAFF for secondary panels, #F2F8FF for inset surfaces.
- **Paper** (#F7FBFF): manifest, labels, slips, tickets, work cards; #FFFFFF for form fields and the cal panel.
- **Dispatch Ink** (#0B1F3A): text, 2px sheet borders, manifest header bar, the navy band (closing desk, footer, Venture Studio).
- **Muted Ink** (#41536E): secondary text. **Hairline** (#C9DEF5): 1px dividers. **Perforation** (#A9C9EC): dashed seams.
- **Dispatch Green** (#0B7A4B, dark #5FD3A0): success and WhatsApp hover only.
- **Night theme**: ground #07101F, surface #0E1B31, paper #0F2036, text #EAF4FF, muted #A9BDD8, line #1E3556, perforation #2A4A75, borders switch from ink to perforation colour. Tape becomes royal and navy stripes. The navy band stays #0B1F3A in both themes.

### Named Rules
**The Sky Is Fixed Rule.** #EAF4FF, #8CC8FF, #0B63D6 and #0B1F3A are a brand commitment. Add tints and night variants around them; never replace or re-hue them.
**The One Carton Rule.** Royal is the primary action and the active state. Do not introduce a second saturated accent for decoration.
**The Both Themes Rule.** Every new surface defines light and dark through the existing custom properties (`--bg`, `--paper`, `--perf`, `--stamp`, `--tape`); no hard-coded light-only colours on shared surfaces. Dark follows `prefers-color-scheme` unless the switch sets `data-theme`.

## Typography

**Display Font:** Archivo (variable 100-900; falls back to Noto Kufi Arabic 900, Manrope, system sans)
**Body Font:** Manrope (400-800; Noto Sans Arabic for Arabic)
**Label/Mono Font:** JetBrains Mono (falls back to ui-monospace, Consolas)

**Character:** Stamped, heavy, shipping-crate headlines over a friendly reading face, with a typewriter mono for tracking details. All faces are self-hosted woff2/ttf in `assets/fonts`.

### Hierarchy
- **Display** (900, clamp(2.7rem, 7.4vw, 5.6rem), 1.0, -0.035em): hero H1 only.
- **Headline** (900, clamp(2rem, 4.8vw, 3.4rem), 1.0, -0.035em): section H2.
- **Title** (800, 1.25rem, -0.02em): H3, card and service names; manifest names scale 1.15-1.55rem at 800.
- **Body** (400, 17px, 1.6): Manrope; lead paragraphs 1.1-1.3rem in muted ink, max 44-60ch.
- **Label** (700, 0.72-0.85rem, 0.06-0.1em, uppercase): mono; manifest header, tabs, stamps, waybill numbers, transit times, barcode captions. Prices use Archivo 800 with tabular numerals.

### Named Rules
**The Tabular Rule.** Every price, rate, date and transit time uses tabular figures (`.num`, `.mrate`, `.mtime`, `.chip`).
**The Arabic Rule.** In `[dir="rtl"]` letter-spacing is 0, uppercase is off, headline line-height rises to 1.25, body to 1.75, and mono labels switch to Archivo/Kufi 900. Never track or uppercase Arabic.

## Layout

Single column inside a 1200px wrapper with a fluid gutter (clamp 20-40px) and section padding clamp(56px, 9vw, 112px). The hero is a two-column grid (1.02fr / 0.98fr): stamped headline, lead and CTAs left; the 3D parcel right, bleeding past the gutter by one gutter width. Services are a manifest (one ruled sheet), not a grid of equal cards: columns 3.4rem number, flexible name, 15.5rem rate, 8.5rem time, 2.5rem arrow, grouped by dashed seams. Other grids: process as three stubs of one ticket, deliverables as a slip, work as an auto-fill grid (min 270px), pricing rows in 4 columns.

Breakpoints in use: 1100px (nav collapses to burger, language switch moves into the menu), 900px (hero and band grids stack; parcel moves above the headline at about 72vw height, max 330px), 820px (manifest header hides, rows become 3 columns; steps, demos, pricing rows stack), 760px (sticky mobile CTA bar, cookie bar lifts), 640/560px for the demo internals. Logical properties (`inset-inline-*`, `margin-inline`, `border-inline-start`) are used throughout so RTL mirrors without overrides; directional icons flip with `scaleX(-1)` in RTL.

## Elevation & Depth

Hybrid, mostly flat-printed. Depth is a border (2px ink, or perforation colour in dark) plus one soft lift shadow, never a hard offset block.

### Shadow Vocabulary
- **Lift** (`0 1px 0 rgba(11,31,58,.05), 0 18px 34px -18px rgba(11,31,58,.30)`; dark `0 1px 0 rgba(255,255,255,.04), 0 18px 34px -16px rgba(0,0,0,.7)`): manifest, tickets, slips, work cards, demo frame.
- **Ambient** (`0 1px 2px rgba(11,31,58,.06), 0 12px 32px -12px rgba(11,31,58,.18)`): header menus, cookie bar, legacy device frames.
- **Pallet drop** (`0 24px 40px -20px rgba(0,0,0,.55)`): the Venture Studio price label on the navy band.
- **Button lift** (`0 6px 14px -6px rgba(11,31,58,.45)`): primary button only.

### Named Rules
**The Seam Not The Shadow Rule.** Separate regions inside a sheet with a 2px dashed perforation or a 1px hairline, not extra shadows.

## Shapes

Small, square-ish packaging corners: 10px on sheets (manifest, ticket, slip, demo, work card, cal), 8px on buttons and the video frame, 6px on stamps, chips, tabs and tape, pill (999px) only for the header nav, language switch, filters and legacy chips. Legacy 16-24px radii survive in older blocks (`--r: 16px`, hero device, founders cards, chat bubbles) and are not the system direction. Borders are 2px ink for printed objects and 1px hairline for UI. Shapes tilt, never skew: stamps, tabs and cards use rotations of 0.3-1.6deg (reversed in RTL for the pallet label).

## Components

### Buttons
- **Shape:** 8px corner, 48px tall (44px small), Archivo 800.
- **Primary:** Carton Royal fill, white text, button-lift shadow; hover Royal Deep (#0A52B0) and 1px rise. In dark: Tape Blue fill, #07101F text. On the navy band: Tape Blue fill, ink text.
- **Ghost / WhatsApp:** transparent, 2px ink border (perforation in dark); hover fills ink. WhatsApp hover turns border and text Dispatch Green.
- **Focus:** 3px outline in royal (tape blue in dark), 3px offset.

### Manifest (services list)
Paper sheet, 2px ink border, 10px corner, lift shadow. Navy header bar in mono caps; group headings in Archivo caps muted; rows are number (mono, royal) / name + one-line description / rate (Archivo 800, tabular) / time (mono, muted) / arrow. Row hover tints with 22% tape blue and nudges the arrow 4px. Footer has a dashed top seam.

### Stamp and proof strip
Outlined mono caps in royal (tape blue in dark), 2px border, 6px corner, rotated -1.6deg alternating +1.2deg, pressing in once on load (0.5s). Used for the hero tagline and the three proof facts ("Agency since 2012 / Founders of Komrz / Prices published"). Reduced motion disables the press.

### Tape, perforation, barcode
`.tape` is a 14px band of 45-degree stripes (tape blue on sky; royal on navy in dark) marking the closing desk, footer (10px), work-card corners (74x20px, -4deg) and demo video. `.perf` is a 2px dashed seam. `.barcode` is a 30px repeating-gradient strip in text colour; it also closes the pallet label.

### Pallet label (Venture Studio price)
Paper sheet on the navy band, 2px ink border, 10px corner, rotated 1.2deg (-1.2deg in RTL), Archivo 900 price at clamp(3.4rem, 8vw, 5.6rem), mono caps caption, barcode below. The price text is frozen copy.

### Work cards
Paper sheet with a taped corner, 16:10 screenshot cropped to the top, mono domain line, hover lifts 4px and tilts -0.4deg; image scales 1.04 (off under reduced motion).

### Packing slip and ticket
Deliverables: one ruled sheet, rows divided by 2px dashed seams, square (4px) royal tick. Process steps: one sheet cut into three stubs with dashed vertical seams (horizontal on mobile), numbered by CSS counter in a royal circle.

### Demo frame and tabs
Tabs are mono caps stamps with alternating tilt; the selected tab is royal (tape blue in dark). The demo is a paper sheet split by a dashed seam between copy and stage. Demo content (chat, shoppable video, workflow) is scripted and labelled as a sample.

### Inputs and navigation
Fields: 48px, 12px corner, 1.5px hairline border, focus shows royal border plus 30% royal ring; errors #B42318 (dark #FF9B8F) with a visible message. Header: sticky, translucent bg with blur, 72px, pill nav links (44px targets), mega menu in 3 columns, theme toggle and EN/FR/AR switch as circular/pill controls, sticky bottom CTA bar under 760px.

### 3D parcel hero
`canvas` over a per-theme poster image (`poster-light.webp` / `poster-dark.webp`), soft elliptical contact shadow, grab cursor, `touch-action: pan-y`. The Sky-blue box, tape and label use the palette (#0B63D6, #8CC8FF, #0B1F3A); the label carries the real Venture Studio range. When live, the poster fades out.

## Do's and Don'ts

### Do:
- **Do** keep the Sky tokens (#EAF4FF, #8CC8FF, #0B63D6, #0B1F3A) exact, and keep all copy, prices and delivery times as written.
- **Do** build printed objects from paper (#F7FBFF / night #0F2036), a 2px ink border, a 10px corner, the lift shadow and dashed perforation seams.
- **Do** use mono caps for numbers, times, tabs and stamps, and Archivo 900 for headlines; tabular figures for every figure.
- **Do** give every new surface light, dark and RTL behaviour through the existing properties and logical CSS.
- **Do** keep tilt under 2deg and reserve the stamp press animation for the proof strip; honour `prefers-reduced-motion`.
- **Do** keep touch targets at 44px minimum.

### Don't:
- **Don't** use a gradient hero with a split headline over a row of equal cards; services stay a manifest.
- **Don't** add serif italics, cream backgrounds or a second saturated accent.
- **Don't** letter-space or uppercase Arabic.
- **Don't** use hard offset shadows; depth is the lift shadow plus a rule.
- **Don't** rewrite copy, prices or times, or invent proof; demos stay labelled as samples.

## Defects not canonized
Left in the build, not rules: the visible rotated `.eyebrow` tag in the hero and on the Venture Studio band (a kicker; other section eyebrows are screen-reader only); legacy hero `.device` / `.hv` mock with 22px radius and chat-bubble gradients; `.vid`/`.poster` Sky gradients in demos; pre-dispatch 16-24px radii on founders, booking and cards; `.cal .ph` placeholder highlights.
