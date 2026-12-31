# KN7 Cricket · The Finisher Experience

## Product direction

Third-person is the default because the supplied generated reference emphasizes the complete batter, stumps and field composition. First-person remains an optional camera. Suggestions from the pasted first-person prompt are applied only where they improve the existing shared game, including delivery and shot variety, flight visibility, shot-specific movement and feedback.

The referenced WhatsApp recording could not be reviewed because the video-analysis service was unavailable. No video-specific visual changes are claimed.

## Third-person batting

The default WebGL camera frames the striker from behind the wicket. The vertical field of view varies from 29 degrees on desktop to 40 degrees in portrait. Press C during play or switch views from Pause. Replay adds broadcast, side and ball-follow views. The 2D fallback has a fixed view.

The players, equipment, surface textures and audio are generated in the project. Articulated joint transforms, inverse kinematics and pose interpolation drive the characters. No external models, commercial game assets or recording of play are used. The generated reference was used for composition only.

The match awards distance-based runs by default. After grounded contact, tap Run or press R to attempt crossings. Each completed crossing adds one run. A fielder collecting the ball during a crossing can produce a run out. Distant support players and the crowd have simplified geometry. Gloves stay anchored to the handle. The solver allows shoulder extension for assisted shots, so extreme poses can stretch.

## First-person guard

The grip is the shared pivot for the gloves, blade and collision sweep. The renderer supplies horizontal framing from the aspect ratio and vertical FOV. Narrow screens tip the blade forward to leave room for the top controls. The guard unwinds before contact so the shot timing and scoring rules stay unchanged. Run `node players.test.mjs` to check release, hand anchors and blade framing.

## Run locally

Use `python -m pip install -r requirements.txt`, then `python app.py`. Open http://127.0.0.1:8000/#signature. For static hosting run `python build.py` and serve `dist/` over HTTP. The existing Render build and publish settings are unchanged. Three.js r180 ships locally under the MIT license. No new dependency, analytics service or backend was added.

## First-person player update

The optional first-person view starts at a 1.65 m eye height with a 66° vertical field of view. Choose 60°, 66° or 70° in Settings. The procedural player module loads with the stadium. Both padded hands use bat-local anchors. The top glove sits 52 mm above the grip origin and the bottom glove 53 mm below. The first-person shoulder position is camera-relative to keep sleeves continuous at the edge of the frame. External views use torso-relative shoulders. The pose solver changes the preparation and follow-through while preserving the calibrated strike. The lightweight Canvas fallback remains a simplified view.

Run `node players.test.mjs` for two-handed grip and release tests. An earlier first-person Chrome mobile emulation run on Low recorded 1.80 s to play, three input-to-feedback DOM samples of 8.2, 4.9 and 8.6 ms and 117.6 animation callbacks per second. These figures do not establish display frame rate or performance on an 8 GB laptop. The Finisher ended at 18 runs from three balls. Helicopter activation and forced context-loss recovery passed.

## Play

- Click, tap, press Space or use Drive. Release near the middle of the timing band. Holding builds power over about 0.7 seconds. A/D or left/right selects a side. Repeat the same side to straighten. Mouse movement adjusts direction. W/up resets aim to straight. S/down selects defence. Right-click to loft. On touch, drag the stick to set direction, then use Drive, Loft or Defend. A second finger can strike while aiming.
- Automatic selection considers line, length, height, speed and timing. Choose a fixed technique in Settings. Good contact adds 20%, perfect adds 35%, and hitting the sweet spot adds 10%. Press H or the gold button during a delivery to spend a full meter on the helicopter shot. A miss still costs the charge.
- Escape pauses or leaves fullscreen. M toggles audio. Use R to watch the last resolved shot. Analysis is available through Pause or the results screen. Native sharing, WhatsApp, copying a challenge URL and PNG downloads always require a user action. Nicknames are optional. Links use www.krushnanarwade.space with the selected mode.
- Bat My Name requires seven scoring shots. Wickets preserve letters. The Finisher needs 16 off six with one wicket. Ending on 15 is a tie. Last Ball Hero requires a six. Super Over lasts six balls. Practice Nets supports a fixed delivery and pace. The demo never writes records.
- Ground shots use distance bands at 21 m and 37 m. Reaching the 52 m rope on the full earns six. A prior bounce makes it four. Six fielders run at up to 5.5 m/s and can intercept or catch. Distances stop at the simulated end of the shot, including the boundary. Timing accuracy is the share of balls with good or perfect contact.

## Implementation

- `playground.js` and `cricket.css` manage the selector, game loading, settings, transitions and shared SVG lettering. The existing basketball module is unchanged.
- `bat.js` computes the pose and swept collision in the moving bat frame. It uses a tapered blade, cylindrical handle approximation and a 37 mm ball. Relative normal speed, wrist motion, energy transfer, edge offset and spin affect the exit. The model uses assisted reach, simplified drag and a fixed 360 Hz step.
- `innings.js` simulates deliveries, fielding and scoring. `match.js` resolves targets and replays the release, initial field positions and recorded stroke on an isolated score. The wagon wheel retains at most 60 outcomes.
- `cricket.js` handles controls, audio, timing, pause, render scheduling, settings and match progression. `scorecard.js` generates the PNG locally.
- `stadium.js` creates the procedural WebGL scene. `flat.js` is a simplified single-camera Canvas renderer. Devices without WebGL2 skip the Three.js import. After context loss the match continues in Canvas. Distant balls are enlarged for readability. Auto quality adapts resolution to frame time.

## Third-person local render sample

Chrome WebGL2, medium quality. The test advances one physics step, renders, then synchronises with a single-pixel readback per sample for 24 samples after an initial draw. Results below are medians from one run per view. They measure this short rendering workload only. Browser scheduling, sustained FPS and performance on the intended laptop require separate measurements.

| Render size | Previous first person | New third person |
|---|---:|---:|
| 960 × 520 | 9.4 ms | 7.8 ms |
| 350 × 610 | 8.0 ms | 7.9 ms |

## Verification

After building, run `python -m unittest -v`, `node innings.test.mjs`, `node browser-check.cjs` and `node kn7-check.cjs`. Browser checks require Chrome and the existing Playwright Core setup from CI. Use `QA_CAPTURE=1` to retain game screenshots in .qa.

The physics suite exercises 360 combinations of 12 deliveries, ten strokes and three difficulty settings. Identical timing with the blade shifted sideways produced a sweet spot, two edges or a complete miss. Additional checks cover wickets, catches, boundaries, duplicate scoring, seven letters, power, target outcomes and immutable replay.

### Current local measurements

A 900 × 760 headless Chrome run on each static export used the same local HTTP harness, software WebGL enabled and a returning portfolio session. Initial load uses the navigation load event. Startup measures demo activation to detection of the game canvas, excluding the camera introduction. Frame figures count animation callbacks during the first 5.5 seconds, which now include the opening. They do not measure physical display refresh.

| Measurement | Previous | KN7 |
| --- | ---: | ---: |
| Portfolio load event | 527 ms | 587 ms |
| Initial game requests | 0 | 0 |
| Demo click to canvas | 1,733 ms | 517 ms |
| Frame callbacks per second | 113.4 | 116.4 |
| JS heap after four switches, KiB | 5,346 | 5,606 |

Each column is one run. The 60 ms increase in initial load and the faster canvas detection need repeated sampling before attributing either to the changes. Forced-GC heap measurements after each return to basketball were 5,232 / 5,248 / 5,278 / 5,346 KiB before and 5,491 / 5,503 / 5,551 / 5,606 KiB after. GPU memory was not measured.

Chrome checked 360, 390, 430, 768, 1024, 1366, 1440 and 1920 px. The 768 px timing bar was narrowed after a control overlap. The repeat sweep found no overlapping HUD controls or page overflow. Last Ball Hero scored six with a tap and Space in separate runs. Replay preserved totals and PNG downloads succeeded. The demo scored 36 runs from seven balls. Low quality at 390 px recorded 1.66 s to the canvas and 112.1 frame callbacks/s during a 21-run, four-ball Finisher win. Four pointer releases took 2.4–6.8 ms to update the feedback DOM. This excludes display and hardware input latency. H consumed a full charge and a forced WebGL context loss switched to Canvas without a page error.

Physical Android, iOS, 8 GB integrated graphics, native share sheets, WhatsApp delivery and haptics still need device testing. No score was sent externally. Profile sustained frame times and memory through several matches on the target laptop before changing the default quality thresholds.


## Previous release measurements · Bat My Name

Historical results below predate KN7.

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
