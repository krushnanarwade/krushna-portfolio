# Bat My Name

Run `python -m pip install -r requirements.txt`, then `python app.py` and open http://127.0.0.1:8000/#signature. For static hosting, run `python build.py` and serve `dist/` over HTTP. The Render build command and publish directory stay unchanged. Three.js r180 ships locally in two ES modules under the MIT license. No npm step is needed in production.

## Play

- Play Cricket starts the selected mode. Watch Demo uses the same engine and collision rules, with assisted inputs. Demo scores never update records.
- Click, tap, press Space or use HIT when the marker is near the centre. Aim left or right with A/D, arrows or a swipe. Repeat a side to straighten. W/up selects loft, S/down selects ground. On touch, swipe up or down. Swing once per delivery.
- Escape pauses or leaves fullscreen. M toggles sound when the game has focus. Skip advances the shot simulation to its result. Pause and End game return to the lobby. Switching games saves the current match in memory. Records and audio preference use local storage.
- Bat My Name needs seven scoring shots. Super Over lasts six balls. Practice allows unlimited deliveries. A wicket never removes letters. Singles, doubles and triples use simulated travel distance with thresholds at 21 and 37 m. Crossing the 52 m rope earns four after ground contact or six on the full.

## Implementation

- `playground.js`, `cricket.css`, `stadium.svg` provide the selector and lightweight preview near the footer. `shoot.js` mounts on Basketball selection and disposes on exit. The two games share the original SVG letter outlines.
- `innings.js` owns the 360 Hz simulation. Gravity is 9.81 m/s². The shot starts about 270 ms before predicted contact. Timing assistance changes swing duration. Collision checks transform the ball into the moving blade's coordinate system. Timing, direction and loft determine launch velocity. The arcade model uses assisted footwork, simplified drag and no fielders.
- `stadium.js` generates geometry and textures. The rendered ball grows slightly with distance for visibility. The collision radius remains 37 mm. WebGL2 failure or context loss selects a simpler Canvas projection with the same physics. The initial quality tier uses device hints and the graphics renderer. Slow frames lower resolution. No GLB models, external images, audio files or remote APIs are required.
- `cricket.js` owns input, game phases, rendering schedule, sound, score and visibility. Stored best scores are per mode. Hidden or offscreen matches pause until resumed.

## Local validation

Run `node innings.test.mjs`, `python build.py`, `python -m unittest -v` and `node browser-check.cjs`. The last check requires Chrome and the existing Playwright Core setup from CI. The physics tests cover seven delivery types, early and late misses, assisted swings, perfect shots, boundaries, wickets, duplicate score prevention and alternative modes.

### Portfolio loading

One local Chrome sample each with gzip and a cold then warm cache. Mobile used a 390 × 844 viewport, 4× CPU throttling, 150 ms latency and 1.6 Mbps download. Desktop used 1440 × 900. Times are seconds. Other local test activity and CPU load varied. These measurements are noisy and do not establish a speed improvement.

| Profile | FCP before | FCP after | LCP before | LCP after |
| --- | ---: | ---: | ---: | ---: |
| Mobile cold | 2.86 | 3.60 | 8.35 | 7.83 |
| Mobile repeat | 1.15 | 2.66 | 1.15 | 2.66 |
| Desktop cold | 1.90 | 2.48 | 7.75 | 8.44 |
| Desktop repeat | 0.73 | 1.62 | 0.73 | 1.62 |

Both cold samples recorded ten resource entries and approximately 235 KB transferred including HTML. The original HTML and site script grew by about 107 uncompressed bytes combined. No cricket engine or basketball script was requested on initial load or while viewing the cricket preview. The preview adds around 6 KB gzip near the footer. Play or Watch Demo requests approximately 749 KB of JavaScript, about 192 KB with local gzip compression. The actual Render transfer depends on server compression.

### Gameplay observations

- Headless Chrome loaded WebGL at 360, 390, 430, 768, 1024, 1366, 1440 and 1920 CSS pixels without horizontal overflow. Preview and gameplay screenshots were inspected on mobile and desktop. Fullscreen, instructions, pause, sound, switching and replay were exercised.
- The automated demo scored 36 runs from seven balls, three fours and four sixes. All seven SVG paths filled. Repeated selector tests reported no page errors.
- The initial layout sweep took 5.4–10.0 s from Play to detecting the canvas, including automation overhead. After reducing software renderer work, two 900 × 760 headless runs measured 2.03 s and 3.52 s from demo click to detecting the canvas. These are different viewport and workload conditions. Animation frame callbacks over the first 5.5 seconds averaged 103.9 and 38.5 per second respectively. Callback counts do not measure physical display refresh or guarantee GPU frame rates.
- Forced garbage collection after successive returns to basketball originally measured 6218, 6834, 7438 and 8088 KiB of JS heap. After fixing cricket disposal, the same sequence measured 5161, 5203, 5237 and 5303 KiB. This measures JS heap only. More cycles on hardware are needed to evaluate long-term memory stability.
- Physical iOS, Android and 8 GB integrated graphics hardware were unavailable. Performance targets remain unverified on those devices. This is local validation only.


### Throttled fallback and input timing

With WebGL2 disabled for the game canvas, Chrome loaded the simplified renderer. Under 150 ms latency and a 1.6 Mbps download cap, local Play-to-canvas checks took 12.07, 14.05 and 13.24 seconds. These runs served the uncompressed static files. The fallback shares the Three.js module download because context detection happens after import. Separating the fallback bundle would benefit low-bandwidth devices.

A right swipe selected direction. Tap scored three runs and Space took the total to seven. A separate pointer trace showed mouse clicks arriving at 87% and 77% of the gauge missed, while 31% scored one run. The first two were outside the playable band. Escape, resume and offscreen pause passed. These scripted tests exercise the game controls and cannot establish real-device input latency.
