# Nail Revolution — upgrade review

## Restore point
Original checkout: commit `977aa0e` on main. Local tag: `backup/pre-premium-2026-12-02`.
Independent ZIP: `../backups/nail-revolution-before-premium-2026-12-02.zip`.
Upgrade branch: `upgrade/premium-2026-12-02`. Production/main has not been changed or pushed.

To inspect the old version safely: create a separate worktree from the backup tag. To restore production later, request a reviewed restore commit/deployment; do not force-push or discard subsequent work. Keep the ZIP even if branches change. No database exists to restore.

## Preview and edit
Private local preview: http://127.0.0.1:4174/ . This is a review build, not a new public live link.
Content is editable in `content/site.json`; run `python3 tools/build.py` to regenerate HTML, JSON, sitemap, robots and security headers. Styles and frontend route modules are in dist. No package manager or runtime dependency is needed. Run `python3 -m http.server 4174 --directory dist` if the review server is stopped.
Use the same content-to-build pattern for future CMS read integration; this release does not provide a nontechnical CMS dashboard.

## Completed
- Shared burgundy/ivory/rose/gold design tokens, preserved existing wordmark and local font families, fluid editorial typography and reusable page generator.
- Cinematic hero with separate mobile/desktop footage, instant photographic poster fallback, CSS text reveal, no pinned scroll hijacking, reduced-motion/save-data handling and video visibility pause.
- Photographic swipeable collections, filters, full image dialog, local saved collection and Book This Look handoff.
- Expanded layered SVG colour/shape study: six shapes, three lengths, six colours, six finishes, four art directions and three skin-tone backdrops. Reset, local save, shareable configuration link (native Share/clipboard) and booking handoff. Explicitly not a photographic or AI try-on.
- Four service detail pages and service catalogue. No unverified prices, duration or active offers shown.
- Authentic studio, founder, client quotes and on-demand campaign/social section. No fabricated ratings or reviews.
- Separate academy journey, three course pages with dedicated enquiries, retained complete syllabi, genuine certificate-community photo, downloadable HTML course guide (print to PDF), assessment/fee/student/trial-resource pages.
- Three-step appointment-request journey, native field validation, selected service/design handoff, local reference preview with size/type/signature checks, edit/review, WhatsApp and clipboard. No reservation claim, fake availability or OTP.
- Owner-confirmed WhatsApp number, mobile Home/Explore/Book/WhatsApp navigation, safe area handling, focus states, keyboard-aware bottom bar, visible FAQ answers and no emoji decoration.
- Local privacy choice, consent-gated allowlisted dataLayer bridge and UTM session attribution; no analytics vendor is loaded and no personally identifying form fields enter event payloads.
- Unique titles/descriptions, canonical/OG, sitemap, beauty-business/service/course JSON-LD, staging noindex and disallow, configurable production indexing flag.
- Vercel security headers: CSP, nosniff, anti-framing, referrer and permissions policies. CSP hashes early refresh script; no external scripts. Asset caching retained.
- Provider-independent CRM event envelope/input-validation/adapter contract and tests, backend/admin/transactional availability specification. These are integration scaffolding, not running backend services.
- Touch- and keyboard-friendly before/after custom element supplied but not mounted without genuine paired photographs.

## Pages
All 21 existing HTML routes have refreshed content/layout while retaining URLs. Nine new routes:
collections.html, services.html, gel-polish.html, nail-extensions.html, custom-nail-art.html, nail-care.html, contact.html, privacy.html, academy-guide.html.
(There are 30 HTML files total; existing count was 21.) The legacy course routes lead to their course details; source-notes route has contact content rather than internal research. Research remains private in the repo.

## Testing results and limits
See `review/static-audit.json`, `review/responsive.json`, `review/route-checks.json`, `review/desktop-routes.json` and screenshots.
- Generated 30 pages; local file/anchor references, one H1, titles/descriptions, unique IDs and image alt/dimension declarations pass the static audit.
- Seven requested widths (360,390,430,768,1024,1440,1920) have no homepage horizontal overflow.
- 25 main routes checked at 390 and 1440: no horizontal overflow and one H1 each.
- Browser-checked: shape/colour/length/finish/tone changes; local save persisted through reload; custom look transferred to booking; three request steps and review; selected Pro course in academy enquiry; saved collection filter; large image dialog; privacy dialog and essential-only choice; mobile menu.
- Node tests: 5 passed, 0 failed. Invalid request fields, oversized input, invalid calendar dates, missing consent, event validation, unconfigured CRM response and injected transport contract.
- Screenshots include original mobile/desktop, upgraded mobile/desktop hero, collection, customiser, academy and booking review. Review screenshots contain synthetic test names/numbers only, never a real submitted message.
- Browser UI was tested through the in-app browser. No claim of physical iOS/Android, standalone Safari, Firefox or Chrome cross-engine certification. Source-level reduced-motion rules exist; OS preference emulation was not performed.
- Lighthouse/axe and field performance metrics have not been run. No 90/95 score, LCP, INP, CLS or WCAG conformance claim is made. Static checks and manual keyboard/semantics checks are not a full accessibility audit. Deployed security headers require preview/production HTTP verification.
- No actual WhatsApp message was sent, no CRM delivery was tested, and no actual booking was confirmed. Native Share and OS clipboard availability depend on browser permissions; fallbacks are present but not tested on every device.
- Image reference client validation exists; server upload security is a future requirement because files never leave the browser here.

## Performance audit (source and payload)
No new libraries or animation dependencies. Static HTML needs no hydration. Self-hosted local fonts with swap; lightweight WebP images below fold are lazy; imagery has dimensions. Only the page's modules load; comparison is not imported globally. Video starts after initial page load/idle, reduced-motion/save-data keeps poster, social video uses preload none. Desktop film is 1,245,680 bytes and mobile is 710,878 bytes; homepage JS common+studio+customiser is about 4.7KB gzip. Actual transfer depends on caching/compression at deployment; these are source-size measurements, not speed scores. Course guide is long by design and loaded only on its own route. Original unused campaign files are retained for reversibility but not requested by the new UI.

## External configuration and missing content
See INTEGRATIONS.md and ASSETS.md. Need backend/identity/database provider choice; Big Funnel API documentation, auth and workspace credentials; WhatsApp automation provider/templates if automation is wanted; private image storage if uploads are wanted; current fees/durations/hours/batches; verified Google review metadata; before/after pairs; genuine course preview video; photo-based customiser layers; final logo file if required. There is no new paid service or API dependency.
No database changes/migrations or production data deletion occurred. There is no public admin dashboard until authentication and server authorisation are configured.

## Before production approval
- Review design and workflows on real phones and desktop browsers; run Lighthouse and automated accessibility checks against a Vercel preview, then fix actual results.
- Confirm service/course facts and photograph/testimonial permissions, final domain ownership/DNS, business privacy contact and retention policy.
- Resolve verified production origin (currently www.nailrevolution.in) and indexing. Keep previews noindex/disallow; only set indexProduction true for the final approved domain and control preview indexing at deployment as well.
- Review customer-facing privacy text. Consent-gated tracking needs configured providers and privacy review before it sends analytics.
- If launching request-only, verify WhatsApp handoff on real devices; if adding booking backend, implement and test transaction conflict prevention, auth/RBAC, CSRF/origin checks, distributed rate limiting, outbox retries and backups before claiming real booking.
- Test CSP/security headers over HTTPS and download/print flows on target browsers.
- Approve this branch for deployment; do not push to main automatically. Retain backup tag/ZIP and prepare rollback.
