# Portfolio roadmap

Updated 2026-12-29 · Local production build verified · Deployment pending owner decision

Mark an item complete after verification and add a dated entry below with the change, files and result.

## Current release · Silver portrait intro

- [x] Add GitHub Actions checks for main and pull requests, plus a Render static site Blueprint gated on CI.
- [ ] Connect the Blueprint in Render and verify the first live deployment.

- [x] Review the 214 decoded frames of the supplied WhatsApp reference and compare the browser sequence with the source.
- [x] Build the six-second GSAP timeline with a pivoting exclamation mark, swinging KRUSHNA letters, individual masked replacements and PORTFOLIO descent.
- [x] Sample the existing portrait using an offscreen canvas and render its silhouette with a single WebGL points draw call. Add pointer and touch response, scroll dispersion and return, adaptive counts and inactive-tab pause.
- [x] Add session playback, Skip Intro, Escape and replay. Keep the original sculpture in the command menu.
- [x] Verify six Chrome widths, desktop and mobile navigation, contact draft, renewal demo, reduced motion and WebGL-disabled fallback. No axe violations in the tested Chrome states.
- [x] Rebuild the 18-file static export. No deployment performed.
- [ ] Measure frame pacing on physical integrated graphics and mobile devices. Audit this release separately from the previous Lighthouse scores.

## Previous release

- [x] Audit the Flask routes, HTML, inline portrait, styling, demo, form and project material. The original mobile layout hid navigation, the static allowlist excluded new assets and the page lacked motion controls and a résumé.
- [x] Keep Flask, all four documented projects, profile, education, training, services, contact links, original dashboard PNG and the renewal demo.
- [x] Add a KN identity, responsive dark theme, local fonts, first-visit opening, floating navigation, mobile menu and scroll progress.
- [x] Build the animated chrome knot, camera travel, surface deformation, pointer displacement and WebP fallback.
- [x] Add split text, magnetic buttons, scroll-controlled project transitions, masked images, pointer distortion, timeline, orbit, contact lighting and interactive footer.
- [x] Add desktop commands, clipboard actions, motion preference, mobile alternatives and offscreen animation controls.
- [x] Generate a one-page résumé from existing portfolio text. Add local static export and hosting instructions.
- [x] Test Chrome at 360, 390, 768, 1024, 1440 and 1920 CSS pixels. No horizontal overflow detected.
- [x] Check internal destinations, downloads, menu, keyboard commands, motion toggle, fallback, project disclosures, renewal queue, language switching, reset, undo and enquiry controls.
- [x] Inspect desktop section captures and the phone hero. Run axe at 360 and 1440 with no violations reported in the tested states.
- [x] Run the static production build and mobile Lighthouse audit. Pre-portrait local scores were 92 performance and 100 accessibility, with LCP of 2.1 seconds. Scores vary by machine and load.

## Open items

- [ ] Confirm the generated résumé, current degree status and freelance availability before publishing.
- [ ] Verify the original GitHub and LinkedIn profile URLs in a normal browser. Automated access was unavailable. Check email app delivery separately.
- [ ] Add real screenshots and repository or demo URLs when available. Only InsureReminder had a supplied screenshot and interactive demo.
- [ ] Add Student Registration, Uptime and Link Checker, Deepfake Detection or a separate Restaurant Billing project once their details are verified. The existing Hotel Management System includes restaurant billing.
- [ ] Profile sustained frame rate on the target 8 GB laptop and a capable GPU. Check phone Safari and Android Chrome on physical devices.
- [ ] Recheck Lighthouse and navigation on a Vercel preview when deployment is authorized.

## Change log

| Date | Files | Result |
| --- | --- | --- |
| 2026-12-29 | index.html, site.js, style.css, motion.js | New monochrome introduction, particle portrait and ordered navigation |
| 2026-12-29 | index.html, style.css, site.js, fonts, WebP assets, PDF | Redesigned portfolio and preserved project and enquiry flows |
| 2026-12-29 | sculpture.js, motion.js, gsap.min.js, ScrollTrigger.min.js | Desktop motion and fallback paths tested in Chrome |
| 2026-12-29 | app.py, build.py, README.md, ignore files | Public asset checks and 18-file static export passed |
| 2026-12-29 | style.css, motion.js | Reduced mobile rendering work and removed low-contrast scroll fades |

## Repeat checks

Run `python build.py` after source changes. Follow README.md for local preview.
Local-only QA files live in `.qa/`. With Chrome and the installed QA dependencies,
start Flask on port 8000. Run `node .qa/film.cjs`, `node .qa/mobile.cjs` and
`node .qa/fallback.cjs` separately. The older test.cjs targets the previous hero.

The old server on port 8000 was restarted after the asset allowlist changed.
The new portrait release uses the same 18 public routes.
