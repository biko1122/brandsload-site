# Brandsload 2.0: security and privacy audit

Date: 2026-12-04. Scope: everything in `D:\clude\brandsload` (build scripts `build.py`, `i18n.py`, `legal.py`, `visuals.py`; static output in `site/`: 42 HTML pages, `app.js`, `demos.js`, CSS, images). The site is static: no server code, no database, no login, no form back end. That removes most classes of attack, so the findings are about the browser side, privacy and what to do before connecting real services.

Method: read all JavaScript and build code; searched for dangerous sinks (`innerHTML`, `eval`, `document.write`, inline handlers), unsafe links, secrets, external origins; checked generated HTML for unescaped content, broken links and invalid JSON-LD (42 pages, 0 problems); ran the site behind the new security headers in a browser and checked the console for CSP violations (none) and that the demos, theme toggle and consent logic still work.

## Findings

| # | Severity | Finding | Status |
|---|----------|---------|--------|
| 1 | High (privacy law) | Click tracking pushed events to `dataLayer` before the visitor answered the cookie notice, and "Essential only" did not stop it. A tag manager connected later would have tracked EU visitors without consent. | **Fixed.** Nothing is recorded unless `bl-cookie` is `all`. "Essential only" clears any queue. The footer "Cookie settings" button was removed to match the brief; a visitor can reset the choice by clearing the site's data. Verified: 0 events before Accept, 1 after. |
| 2 | Medium | No HTTP security headers (CSP, HSTS, nosniff, referrer, permissions, COOP, clickjacking protection). Static hosts send none by default. | **Fixed in the build, to be applied on the host.** `site/_headers` is generated (Netlify and Cloudflare Pages read it; copy the values to nginx or a CDN otherwise). CSP allows only own scripts plus one hashed inline theme script, `frame-ancestors 'none'`, no plugins, `form-action 'self'`. Tested with headers on: no violations. |
| 3 | Medium (privacy) | Fonts loaded from Google (`fonts.googleapis.com`, `fonts.gstatic.com`), which sent every visitor's IP to Google. | **Fixed.** Manrope and Noto Sans Arabic are self-hosted in `site/assets/fonts/` (loaded by `site/assets/fonts.css`). Both Google origins were removed from the CSP and from the Privacy policy. |
| 4 | Low | `esc()` in `demos.js` escaped text but not quotes, so it was unsafe inside HTML attributes if a string ever contained one. Today all strings are constants, so it was not exploitable. | **Fixed.** Escapes `& < > " '`. |
| 5 | Low | The booking link inserted into demo markup came straight from a page attribute without validation. | **Fixed.** Accepts only `book.html` with optional `../` prefixes. |
| 6 | Low | Theme value read from `localStorage` was applied to the page unchecked. | **Fixed.** Only `light` or `dark` is accepted. |
| 7 | Low | JSON-LD was written with `json.dumps`, which leaves `</script>` intact. Data is static today. | **Fixed.** `<` is escaped as `\u003c`. |
| 8 | Info | Contact form: client-side only, nothing is sent. No limits on field size and no spam trap. | **Hardened now.** `maxlength` on all fields and a hidden honeypot field that silently stops bot submissions. **Still required when a back end is added:** server-side validation, rate limiting, CSRF or origin check, output encoding in the email, and a CAPTCHA or Turnstile if spam appears. |
| 9 | Info | Contact details must be protected from scrapers (brief). WhatsApp number, email and booking link are placeholders. | **Open.** When real values arrive: build the `wa.me` and `mailto:` links in JavaScript at click time or use a form, not plain text in the HTML. |
| 10 | Info | Booking calendar (Calendly or similar) will need `frame-src` or `script-src` for that provider. | **Open.** Add the provider to the CSP when it is embedded, and load it only after consent. |

## Checked and clean

- No secrets, keys, tokens or credentials anywhere in the project. `wa.me/0000000000` is a dummy.
- No `eval`, `new Function`, `document.write`, inline event handlers or `javascript:` links.
- User input in the chat demo is inserted with `textContent` only. Nothing typed in a demo leaves the browser.
- Every `target="_blank"` link has `rel="noopener"`. All external links are `https`.
- All HTML, titles, descriptions and Open Graph values are escaped by the build. Internal links resolve in all 3 languages (checked automatically).
- Regexes in the chat demo are simple and cannot cause catastrophic backtracking.
- Build code writes only inside `site/`, reads no untrusted input, and has no network access. Dev tools used (Pillow, Playwright) are not shipped.
- The project folder outside `site/` (logo zip contents, scripts) is not deployed.

## To do before launch (security and legal)

1. Deploy with the generated headers and confirm them with a scanner (securityheaders.com, Mozilla Observatory). Add HSTS `preload` and `includeSubDomains` only once every subdomain of brandsload.com serves HTTPS.
2. Choose the form and email provider, then implement finding 8 and 9, and add it to `form-action` and `connect-src`.
3. Fill the bracketed facts in the Privacy policy: legal entity, address, privacy email, hosting, booking, analytics and form providers, retention periods. Have a lawyer review it in all three languages. It is a draft written from what the site does today, not legal advice. The Terms and Cookie policy pages were removed on request; cover liability and ownership of delivered work in quotes or contracts.
4. When an analytics tool is added, load it only after `bl-cookie` is `all`, and list its cookies in the Privacy policy's cookie section.
5. Keep the old WordPress site patched until it is switched off, and redirect its old addresses to the new pages.

## Addendum: redesign (3D hero)

- New third-party code is self-hosted: Three.js r180 (MIT, `site/assets/vendor/`). No CDN, no new origins. The CSP is unchanged: scripts are same-origin only (the hero module is loaded by `site/assets/hero/boot.js` after the page has loaded and the browser is idle). Tested with the generated headers: no violations, WebGL runs.
- The 3D laptop hero and the three demo scenes (`site/assets/hero/`, `site/assets/demo3d/`) are same-origin ES modules, loaded only after the page is idle or when a demo button is pressed. They draw the page's own text on canvases, send nothing anywhere, and are skipped when the browser asks to save data. Clicking the 3D screen only navigates to links that already exist in the page.
- The hero reads only the page's own text (service names from the manifest) and draws it on a canvas. It sends nothing anywhere.
- Fonts (Archivo, JetBrains Mono, Noto Kufi Arabic) are self-hosted. Reference photo for the 3D model: CC BY 2.0 (credit in `.img2threejs/reference/CREDITS.txt`, not shipped).
- Hosting decision: AWS (S3 + CloudFront). `deploy/aws/` holds the CloudFront Function (clean URLs and `.html` redirects), the response-headers policy generated from the same values as `_headers` (CSP, HSTS, nosniff, referrer, permissions, COOP, frame deny) and step-by-step setup. `vercel.json` and `_headers` are only needed if the site is hosted on Vercel, Netlify or Cloudflare Pages. The Privacy policy now names AWS as the hosting provider and states a 12-month retention period.
- Contact form spam protection: honeypot field now; add a server-side check and rate limit with the form service; add Cloudflare Turnstile only if spam appears (it needs `challenges.cloudflare.com` added to the CSP).

