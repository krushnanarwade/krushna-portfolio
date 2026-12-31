# Portfolio roadmap

Hosting on Render · GitHub Actions checks main before deployment

## Cricket direction · third-person default
- [x] Keep third-person as the default, matching the supplied generated composition and showing the batter’s full stance.
- [x] Keep first-person available as an optional camera.
- [x] Reuse the existing swept-contact physics, delivery simulation, shot profiles, five modes, stadium and responsive controls.
- [x] Adapt useful master-prompt ideas within the current game, including delivery variety, flight tracking, crowd/stadium reactions, shot feedback and timing.
- [ ] Review the WhatsApp gameplay recording for visual and UX feedback. Video service was unavailable during review.
- [x] Add optional Run input after a grounded contact, completed crossing counts and run-out outcomes when fielders collect the ball mid-crossing.
- [ ] Improve natural movement through independently blended stance, run-up and recovery poses.
- [ ] Verify sustained performance on a physical phone and an 8 GB integrated-graphics laptop.

## KN7 third-person release · local development
- [x] Capture baseline render timings and review the existing solver, match modes and HUD.
- [x] Frame the wicket, full batter and field.
- [x] Verify controls, contact, ten techniques and replay.
- [x] Inspect desktop and phone captures and compare performance.
- [x] Check touch aiming with a second finger, camera switching, scoring and eight responsive widths.
- [ ] Validate sustained frame pacing and input latency on physical phones and an 8 GB laptop.
- [ ] Extend the distance-based scoring model to support full running between wickets and run-outs.
- [ ] Refine joint limits on extreme reaches and the distant character rigs.

## Portfolio visual refinement
- [x] Establish a shared type scale and spacing based on 8 px for section and card layouts.
- [x] Add subtle silver surfaces and ambient light to navigation, projects, services and contact.
- [x] Improve the score and timing hierarchy without adding blur to the game canvas.

## KN7 batting stance · automatic release via main
- [x] Verify WebGL gameplay at eight widths, shot timing, replay and scorecard export.
- [x] Offer first person and behind-batter options. The third-person release changes the default.
- [x] Refine the optional behind-batter camera, front-foot placement, heel lift, helmet direction and stance shadow.
- [x] Lower the resting guard, turn the blade and lift the hands during preparation.
- [x] Adjust the lead arm, tuck the rear elbow and rotate the shoulders through contact.
- [x] Adapt the blade angle for phones and check framing at three fields of view.

## Social preview and KN7 guard · deployed ef980a5
- [x] Recompose the 1200 × 630 card from the original portrait. Check 1.91, 1.78, 1.55 and square centre crops.
- [x] Publish versioned JPEG metadata in the initial HTML and include the file in the static build.
- [x] Raise the blade beside the right shoulder, swivel the gloves around the handle and keep the strike transform shared.
- [x] Compact the HUD, mute the pitch and batch the six articulated fielders.
- [x] Validate grip anchors, release, framing, scoring and eight viewport widths locally.
- [x] Confirm the JPEG responds with HTTP 200 on the canonical domain.
- [ ] Refresh LinkedIn and WhatsApp previews.
- [ ] Check frame pacing on the target 8 GB laptop and a physical phone.

## KN7 first-person player
- [x] Replace floating gloves with paired grip anchors, articulated arms, jersey sleeves, contoured forearms and a jointed bowler.
- [x] Add adjustable 60°, 66° and 70° vertical fields of view, pitch tap, shot-specific recovery, contact vibration and wood impact audio.
- [x] Inspect WebGL stance, lifts, release and stroke frames. Check both hands on all eight strokes and release position and speed across 11 deliveries. Run the physics, game, build and portfolio tests.
- [ ] Verify on physical integrated graphics and touch devices.
- [x] Approved for deployment through GitHub Actions and Render.
- [x] Deployed 4ad418c after [CI passed](https://github.com/krushnanarwade/krushna-portfolio/actions/runs/52906733036). All six changed scripts matched on Render and the public domain. Chrome mobile emulation verified the three FOV options and scored two runs at 70° without page errors.

## KN7 Cricket
- [x] Review architecture, basketball controls, rendering, timing and baseline performance.
- [x] Verify swept contact and batting input.
- [x] Verify shot selection, helicopter, bowling, cameras and stadium.
- [x] Verify match outcomes, replay isolation, PNG downloads, tablet HUD fix, all eight requested widths, context recovery and portfolio regression. See [measurements and controls](CRICKET.md).
- [ ] Confirm physical-device performance, haptics and native sharing. No external messages were sent.
- [x] Approved for release through GitHub Actions and Render.
- [x] Deployed c03710e after [CI passed](https://github.com/krushnanarwade/krushna-portfolio/actions/runs/52897445574). All nine game files matched on Render and the custom domain. Mobile Chrome emulation verified a live Finisher delivery and switching to basketball without page errors.

## Google Analytics · 31 December 2026

- [x] Load GTM-MFL9WB98 from the shared head script on the home and 404 pages after opt-in. Keep advertising consent denied and honor Global Privacy Control.
- [x] Add Menu → Analytics settings for withdrawal. Remove GA cookies and reload on withdrawal.
- [x] Verify the published container with collection intercepted locally. GA4 G-33GJM90VNM generated one page view per load and scroll events. Test campaign parameters remained intact. Static export, Python tests and Chrome checks at seven widths passed.
- [x] Published 83f2ca7 on Render after [CI passed](https://github.com/krushnanarwade/krushna-portfolio/actions/runs/52892126097). Verified all four public files, opt-in, withdrawal, Global Privacy Control, campaign parameters and one page view per load in live Chrome.
- [ ] Confirm receipt of a real consenting visit in GA4 Realtime. Test requests were intercepted before collection.

## Bat My Name

- [x] Approved feature scope on 30 December 2026. Cricket opens by default. Preserve Shoot My Name, the shared metallic wordmark and the existing portfolio.
- [x] Implement the lazy selector, stadium preview, original Three.js game, assisted batting, seven deliveries, scoring, sound, replay, demo, Super Over, Practice and Canvas fallback.
- [x] Check the static build, unit tests, physics, all eight viewport widths, seven-letter demo, fullscreen, switching and memory. See [local performance measurements and controls](CRICKET.md).
- [x] Standalone Chrome regression suite passed at 360, 390, 768, 1024, 1366, 1440 and 1920px. Verified touch, mouse, Space and offscreen pause separately in the throttled fallback.
- [ ] Test on physical Android, iOS and integrated graphics hardware. Profile startup, frame pacing and long sessions. Recheck initial page timing on a quiet machine.
- [x] Approved for push to main and automatic deployment after CI passes.
- [x] Verified 395875f on Render after [CI passed](https://github.com/krushnanarwade/krushna-portfolio/actions/runs/52793916076). All 11 checked live files matched the release.

## Change 5 - Square pixel portrait

Published 5310aa2 through [GitHub Actions](https://github.com/krushnanarwade/krushna-portfolio/actions/runs/52786018824) and Render. Verified the live script and mobile portrait at 390px.

- [x] Sample the existing portrait into a cached WebGL grid. Form the face over 1.65 seconds and stop drawing when settled. Keep the existing photo reveal and metallic heading.
- [x] Inspect the December 29 reference at 4.5-6.5 seconds and compare the local 6.1-second frame. Verify idle drawing at 360, 390, 768, 1024, 1440 and 1920px. Recheck light and dark desktop and mobile views after adjusting shoulder fade and contrast.
- [x] Static build and both Python tests passed. No new assets or packages.
- [x] Approved for release through GitHub Actions and Render.

## UI simplification and performance · 30 December 2026

Published commit aaa6baf on [Render](https://krushna-portfolio-29rh.onrender.com/) after [CI passed](https://github.com/krushnanarwade/krushna-portfolio/actions/runs/52782947822). Verified 16 live files and tested Menu, Contact Me and a successful basketball shot in mobile Chrome.

- [x] Keep just the centered current-year copyright below the animated KRUSHNA wordmark. Preserve basketball, completion controls and contact links elsewhere.
- [x] Use one hamburger Menu button, retain Ctrl+K, Cmd+K, Escape and the active navigation underline.
- [x] Keep one outlined Contact Me button in the hero. Retain project navigation, replay and both remaining résumé downloads.
- [x] Defer basketball logic, desktop effects and tree preparation. Add responsive WebP previews, device-aware rendering and media cache rules.
- [x] Verify all seven Chrome widths and both Python build tests. Confirm the first mobile contact jump lands below the header and Skip Intro works before GSAP finishes loading.
- [x] Record measured results and limitations in [the performance review](PERFORMANCE.md). Final Lighthouse samples scored 94 and 82. Slow 4G still showed an 8.12 s cold LCP across the full opening, versus 0.84 s on repeat.
- [x] Checked production headers. JavaScript uses Brotli. The font and portrait still use max-age=0, s-maxage=300.
- [ ] Confirm Render dashboard cache rules, physical device performance and field INP.

## Single game update

- Removed Break the Bugs, its terminal, controls, script, styles and build references. Experience now leads directly to Contact.
- Playground now opens Shoot My Name in the footer. This supersedes the earlier two-game layout.
- Included in the approved UI and performance release.

## Release approved · 30 December 2026

- Publish the portfolio redesign, Break the Bugs and Shoot My Name through GitHub CI and Render. This approval supersedes the earlier local-only holds below.
- Added theme-aware image skeletons for the hero portrait, About portrait and project previews. Slow images retain their layout and reduced-motion mode disables the shimmer.
- Local checks passed for the 31-file export, Python tests and delayed image loading. All seven local Chrome viewport checks passed.

- **Live and verified** on [Render](https://krushna-portfolio-29rh.onrender.com/#signature) at commit f96d5c0. [GitHub Actions](https://github.com/krushnanarwade/krushna-portfolio/actions/runs/52773119777) passed. The published HTML, scripts and styles matched the export. A 390px Chrome session scored the first basket without page errors or horizontal overflow.

## Approved footer game · 30 December 2026

| Scope | Implementation | Verification | Release |
| --- | --- | --- | --- |
| Shoot My Name using the existing KRUSHNA lettering | Implemented | Passed local build and Chrome tests | Local only |

- Reused the footer SVG paths for all seven projectiles. Added the pull-back guide, collisions, net response, letter placement, finish sequence, keyboard controls, muted audio, automatic demo, skip and reset.
- Best score counts the fewest shots needed to finish seven letters. Demos and skips do not set records.
- Tested real browser input at 360, 390, 768, 1024, 1366 and 1920 CSS pixels. Completed seven-letter rounds at 390 and 1366. Verified one increment per basket, replay, reset during flight, skip, demo, sound toggle and assistance after three misses.
- Checked the trajectory samples against the fixed-step solver and tested the rim, board, floor and upward crossings. The 31-file export, both Python tests and seven-width portfolio regression suite passed.
- Physical phone performance and sustained 60 FPS remain unmeasured. No push or deployment.

Keep the existing playground and footer links. Use the supplied WhatsApp interaction recording. The separately named VID recording and HTML prototype were unavailable.

## Approved work · 29 December 2026

Record each new request here when Krushna approves it. Include the date, scope, current state and evidence. Keep proposals separate until approved. Track local implementation, verification and publication independently. A checked implementation item does not imply deployment.

### Skeleton structure

| Approved scope | Implementation | Verification | Release |
| --- | --- | --- | --- |
| Record approved requests and keep their status current | Done | Reviewed this log | Local only |
| Cinematic intro, square particle portrait, photo reveal, navigation and typography | Implemented | Chrome intro, skip, replay, tap and photo fade | Local only |
| Editorial About, six expertise rows and six featured projects | Implemented | Visual review, accordion and case studies | Local only |
| Break the Bugs with keyboard, pointer and touch input | Implemented | Chrome score, pause, restart and exit | Local only |
| Expandable experience, contact panel and outlined footer | Implemented | Timeline, contact draft and footer controls | Local only |
| Static build, mobile layout and accessibility checks | Implemented | Build, two Python tests, Chrome and axe | Local only |

### Verification · 30 December 2026

- Exported 29 files with the existing Render build. Both Python tests passed. The deployment configuration is unchanged.
- Reviewed section captures and passed browser-check.cjs at 360, 390, 768, 1024, 1366, 1440 and 1920 CSS pixels. No console errors or failed resource requests were recorded by the suite.
- Tested navigation, reduced motion, theme persistence, the PDF download, project details, game controls and local email draft. At 390px the monochrome reveal fully replaces the particles. Automated axe scans reported no violations in either theme at that width.
- Real phone performance, sustained frame rate on integrated graphics, a full game victory and manual screen reader checks remain unverified.
- Local revision only. No push, CI run on GitHub or Render release for this revision.

### Waiting for evidence or assets

- Confirm the Shree Sai Developers role, dates and testing responsibilities before adding employment history. Supply credential verification URLs if available.
- Use verified screenshots for PulseCheck and Deepfake Detection when supplied. Until then show labeled repository excerpts. Replace the InsureReminder dashboard crop with a native phone capture when available.
- Add demo links only for verified public deployments. No public WhatsApp number was provided.
- Only the written brief arrived in the latest attachment folder. Compare with the four intended screenshots if supplied.
- Push and Render deployment require separate approval for this revision.

### Suggestions awaiting approval

No new proposals approved beyond the scope above.

## Earlier work and release notes

### Footer redesign · local update

- [x] Replace the letter wave with an angular SVG signature. Trace the outline on entry and sweep a reflection across the metal on touch or mouse movement.
- [x] Verify the design in light and dark mode on a phone-sized viewport and keep the name visible with reduced motion.

## Appearance · published

- [x] Add a portrait tap ripple, animated mobile navigation, skill icons, project reveals and touch feedback. Preserve native scrolling and reduced motion.
- [x] Check portrait phone widths from 320 to 430 px and landscape at 667 and 844 px in Chrome emulation. Retain physical Android and iOS testing as an open item.
- [x] Animate the footer name on entry, hover and touch. Check both themes, reduced motion and the Back to top link.
- [x] Add a keyboard-accessible sun and moon button to desktop and mobile navigation. Default to dark and remember the chosen mode, including on the 404 page.
- [x] Adapt the particle portrait, timeline, intro, navigation, forms and project sections for a light background.
- [x] Test the toggle at six widths, including preference persistence and keyboard activation.

## Portrait clarity

- [x] Reserve three quarters of the particle budget for the head, preserve shadow detail and soften the transition into the shoulders.
- [x] Reduce pointer displacement near facial features, start the reveal earlier and stagger the closing text.

Mark an item complete after verification and add a dated entry below with the change, files and result.

## Branching timeline and hero · live

- [x] Integrate split, rotating copy and an intro progress line into the existing six-second portrait sequence.
- [x] Grow an original particle tree alongside education, mentorship and training. Keep the milestones readable without animation.
- [x] Connect the skills, project and contact interactions with ice-blue light and a dimensional KN monogram.
- [x] Check desktop and mobile layouts, scroll reversal, reduced motion, browser tests and static export.

Local checks passed at 360, 390, 768, 1024, 1440 and 1920 px. The browser suite checks the four timeline stages and reverse scrolling at 390 and 1440 px. All 24 local routes returned 200. The updated static export scored 97 performance and 100 accessibility in one mobile Lighthouse run, with a 2.6 s LCP. Recheck on Render after publication.

## Portfolio cleanup · 2026-12-29

- [x] Keep one prominent Download Resume button in About. Remove duplicates from Contact and the command menu.
- [x] Remove the fictional renewal queue, demo controls, animation trigger and metadata. Keep the InsureReminder case study and full screenshot.

- [x] Verified the PDF download, case study, screenshot and draft on desktop and mobile Chrome. Build and unit tests passed.

## Project and performance update · 2026-12-29

- [x] Label View Projects in the hero. Preserve one résumé download and the contact draft.
- [x] Check seven public repositories. Add PulseCheck, Deepfake Detection, FoodHub and Student Registration alongside the existing projects. Keep Hotel Management separate because its repository was not identified.
- [x] Add three screenshot previews from the original project templates. Keep the supplied InsureReminder screenshot. Describe the implementations without inventing usage, accuracy or revenue metrics.
- [x] Confirm résumé, MCA and availability with Krushna.
- [x] Defer GPU setup on the first visit and lower the mobile rendering budget. Keep the six-second sequence and reduced motion.
- [x] Add a 1200 × 630 social image, canonical URL, social metadata and a custom 404 page.
- [x] Add desktop and mobile browser tests to the workflow. Run locally at 360, 390, 768, 1024, 1440 and 1920 px. Verify 23 public routes on port 8000.

### Performance measurements

| Build | Mobile Lighthouse scores | Median performance | Median blocking time | Median LCP |
| --- | --- | --- | --- | --- |
| 2026-12-29 | journey.js, site.js, index.html, style.css, motion.js, app.py, browser checks | Added scrolling tree, animated copy, KN interactions and connected skills. Verified static export and local server. |
| Previous live Render version | 94, 94, 96 | 94 | 264 ms | 1.9 s |
| Updated local export | 96, 98, 98 | 98 | 50 ms | 2.4 s |

All three updated accessibility scores were 100. These are separate environments. Repeat the audit on Render after publication, especially LCP. An earlier single live score of 68 carried a slow CPU warning.

### Next checks and decisions

- [ ] Publish only when authorized. Check the new GitHub Actions job and Render deployment, including /share.jpg, an unknown path, all project images and the résumé.
- [ ] Test animation frame pacing and touch gestures on physical Android and iOS devices. Desktop Chrome emulation cannot verify either phone.
- [ ] Add AWS Academy and Tata Forage verification links when Krushna supplies public credentials. LinkedIn blocked automated verification during the review.
- [ ] Collect authentic screenshots for PulseCheck, TurfHub, Deepfake Detection and Hotel Management. Add measured results if documented.
- [ ] Keep the current Render address until a domain is chosen and ownership verified. Update canonical and social URLs together when changing it.
- [ ] Keep the email draft for now. Direct delivery requires a selected provider, recipient verification, server-side credentials, abuse controls and a decision on enquiry data handling. Never put mail credentials in the static export.

## Release history · Silver portrait intro

- [x] Add GitHub Actions checks for main and pull requests, plus a Render static site Blueprint gated on CI.
- [x] Verified the live Render Static Site at https://krushna-portfolio-29rh.onrender.com/ in Chrome. The replay control appeared, four demo records loaded and the résumé returned HTTP 200. No JavaScript page errors were reported during the check.
- [x] Owner confirmed Render auto-deployment after CI and manual pull request previews.

- [x] Review the 214 decoded frames of the supplied WhatsApp reference and compare the browser sequence with the source.
- [x] Build the six-second GSAP timeline with a pivoting exclamation mark, swinging KRUSHNA letters, individual masked replacements and PORTFOLIO descent.
- [x] Sample the existing portrait using an offscreen canvas and render its silhouette with a single WebGL points draw call. Add pointer and touch response, scroll dispersion and return, adaptive counts and inactive-tab pause.
- [x] Add session playback, Skip Intro, Escape and replay. Keep the original sculpture in the command menu.
- [x] Verify six Chrome widths, desktop and mobile navigation, contact draft, renewal demo, reduced motion and WebGL-disabled fallback. No axe violations in the tested Chrome states.
- [x] Rebuild the 18-file static export. No deployment performed.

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

## Change log

| Date | Files | Result |
| --- | --- | --- |
| 2026-12-29 | Portfolio, screenshots, CI, 404 | Verified the updated 23-file export and browser checks locally |
| 2026-12-29 | index.html, site.js, motion.js, style.css | Consolidated résumé download and removed renewal simulation |
| 2026-12-29 | index.html, site.js, style.css, motion.js | New monochrome introduction, particle portrait and ordered navigation |
| 2026-12-29 | index.html, style.css, site.js, fonts, WebP assets, PDF | Redesigned portfolio and preserved project and enquiry flows |
| 2026-12-29 | sculpture.js, motion.js, gsap.min.js, ScrollTrigger.min.js | Desktop motion and fallback paths tested in Chrome |
| 2026-12-29 | app.py, build.py, README.md, ignore files | Public asset checks and 18-file static export passed |
| 2026-12-29 | style.css, motion.js | Reduced mobile rendering work and removed low-contrast scroll fades |

## Repeat checks

Run the build and test commands in README.md. The browser tests start a temporary loopback server for the exported files and close it on completion.
