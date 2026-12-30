# Portfolio performance review

Local production exports · 30 December 2026

The baseline is the working copy immediately before the UI and speed changes, including the earlier removal of Break the Bugs. The public Render site was checked for response headers only. No build was uploaded.

## Lighthouse mobile

The first pair used one cold navigation per build with Lighthouse 13.9.1 and the same default simulated mobile profile. Both reports used a loopback Python static server. The server does not apply Render gzip or caching rules.

| Metric | Before | Final | Goal |
| --- | ---: | ---: | --- |
| Performance | 57 | 94 | 90+ |
| Accessibility | 100 | 100 |  |
| First contentful paint (s) | 1.87 | 1.17 | < 1.8 |
| Largest contentful paint (s) | 4.01 | 1.17 | < 2.5 |
| Layout shift | 0.0000 | 0.0000 | < 0.1 |
| Total blocking time (ms) | 1842 | 286 |  |
| Speed Index (s) | 3.61 | 1.67 |  |
| Main thread work (s) | 8.11 | 4.07 |  |

Both Lighthouse traces identified **Skip Intro** as their LCP element. That timing measures the first control, not the completed portrait. The nine-second Chrome trace below is more informative about the full opening. Both Lighthouse runs warned about a slow host CPU. The host benchmark index changed from 531 to 917.5, so the score difference cannot be attributed entirely to code changes.

### Reverse-order check

A second Lighthouse pair ran the final build first, then the same saved baseline. These are independent samples using the same test settings. Scores vary with host load.

| Run | CPU index | Performance | FCP (s) | LCP (s) | TBT (ms) | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Final | 900 | 82 | 1.52 | 1.52 | 719 | 0.0000 |
| Before | 977.5 | 70 | 1.42 | 3.55 | 885 | 0.0000 |

## Chrome loading and responsiveness

Each cell shows before → final. The cold visit plays the full opening. The repeat visit uses the same session and cache. Values are single samples and fluctuate with host load.

| Profile | FCP (s) | LCP (s) | Layout shift sum | Transfer (KiB) | JS heap (MiB) | Frames/s | Theme input (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile cold | 2.95 → 2.56 | 8.92 → 8.12 | 0.0003 → 0.0000 | 234.4 → 230.2 | 3.79 → 3.75 | 18.9 → 39.2 | 504 → 248 |
| Mobile repeat | 0.84 → 0.84 | 0.84 → 0.84 | 0.0007 → 0.0007 | 8.6 → 9.1 | 5.73 → 5.59 | 57.7 → 105.8 | 392 → 208 |
| Desktop cold | 2.42 → 0.70 | 8.00 → 6.64 | 0.0008 → 0.0001 | 394.6 → 230.2 | 5.04 → 4.19 | 32.4 → 70.9 | 312 → 120 |
| Desktop repeat | 0.79 → 0.46 | 0.79 → 0.46 | 0.0003 → 0.0000 | 8.6 → 9.1 | 5.04 → 4.28 | 49.0 → 117.6 | 264 → 128 |

- Chrome ran headless with software WebGL available. Mobile used 390 × 844, 4× CPU slowdown, 150 ms latency, 1.6 Mbps down and 750 Kbps up. Desktop used 1440 × 900 without throttling. Both exports used the same gzip loopback server with one-hour caching for non-HTML files.
- The nine-second browser trace includes the full cinematic intro. The last large paint can occur well after the first visible frame. Lighthouse uses a different simulation and observation window. Repeat visits bypass automatic playback.
- Frame rate is requestAnimationFrame callback cadence over seconds 3–8, not a hardware GPU measurement. JS heap is one DevTools snapshot near nine seconds and excludes GPU memory. Layout shift sums exclude recent input.
- Theme input is the longest Event Timing entry for one scripted toggle. Field INP requires representative user visits. These samples cannot establish a sub-200 ms field INP or guarantee 60 FPS on a physical 8 GB laptop.

## JavaScript requested before scrolling

Cold-load external scripts only. Raw size is the sum of uncompressed files. Transfer size includes Chrome's response header allowance. All sizes are KiB.

| Device | Before requests | Before raw | Before transfer | Final requests | Final raw | Final transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 4 | 117.6 | 46.1 | 3 | 106.7 | 41.5 |
| Desktop | 6 | 165.2 | 65.8 | 3 | 106.7 | 41.5 |

The local export still includes GSAP, ScrollTrigger, the alternative sculpture and basketball. A repeat visit can show the hero without fetching GSAP. Replay and desktop scroll effects share the same script request.

## Initial network waterfall

Cold requests excluding the HTML document. Each entry gives start time / duration in milliseconds. A dash means no request in this window.

| File | Mobile before | Mobile final | Desktop before | Desktop final |
| --- | --- | --- | --- | --- |
| portrait.webp | 407 / 568 | 300 / 769 | 60 / 16 | 44 / 28 |
| inter.woff2 | 410 / 838 | 305 / 889 | 63 / 57 | 47 / 35 |
| style.css | 413 / 373 | 307 / 411 | 63 / 60 | 48 / 31 |
| gsap.min.js | 415 / 911 | 349 / 746 | 64 / 99 | 72 / 33 |
| site.js | 417 / 770 | 309 / 461 | 64 / 115 | 48 / 51 |
| journey.js | 421 / 678 | 310 / 317 | 64 / 114 | 48 / 50 |
| shoot.css | 422 / 299 | 351 / 485 | 64 / 70 | 73 / 33 |
| shoot.js | 422 / 706 | — | 64 / 128 | — |
| instrument.woff2 | 1113 / 1997 | 861 / 922 | 322 / 1063 | 165 / 352 |
| jetbrains-mono.woff2 | 1113 / 2037 | 862 / 918 | 319 / 1065 | 165 / 353 |
| tight.woff2 | 1113 / 2188 | 1429 / 773 | 324 / 1063 | 166 / 358 |
| dashboard.webp | — | — | 290 / 24 | — |
| ScrollTrigger.min.js | — | — | 1101 / 18 | — |
| motion.js | — | — | 2188 / 8 | — |

## What still needs attention

Cold mobile paint remained slower than the 1.8 s and 2.5 s targets in the direct trace. The themed interaction took 248 ms cold and 208 ms warm on the throttled profile. The full intro preserved the letter transition and portrait formation, and cold mobile frame cadence stayed below 60. The small increase in repeat transfer is from the HTML document. There were no failed Lighthouse resource requests in either export.

## Delivery and rendering changes

- Kept the portrait preload and local WOFF2 fonts. Removed an unused Space Grotesk declaration. No third-party runtime downloads or new packages are required.
- Reused the sampled portrait canvas, capped device pixel ratio, adapted density under sustained load, and reduced idle draw calls. The animation pauses when hidden. Desktop scroll effects, timeline preparation and basketball logic wait for use or proximity.
- The three original JPEG screenshots total 234,175 bytes. The 640px WebP previews total 52,938 bytes and their 1200px variants total 139,098 bytes. The 640px dashboard preview is 37,518 bytes versus 143,552 bytes at full width. The original full-size project links remain available.
- The live Render responses for site.js and portrait.webp included ETags, public max-age=0 and s-maxage=300. JavaScript used gzip. The local Blueprint adds a week of browser caching for fonts and a day for WebP and JPEG images. Confirm the actual headers after a future approved [Render Blueprint](https://render.com/docs/blueprint-spec) sync. Dashboard-managed services may need the equivalent [static-site headers](https://render.com/docs/static-site-headers). HTML and scripts retain existing revalidation behavior.
- Chrome regression checks cover the menu, shortcuts, smooth contact jump, hero replay, image loading, PDF, themes, basketball and mobile navigation. Test the next approved release on a physical low-memory phone and collect field INP before claiming device-level performance.
