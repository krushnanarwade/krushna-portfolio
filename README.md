# Krushna Narwade portfolio

## Render and GitHub Actions

The live site is https://krushna-portfolio-29rh.onrender.com/.
It uses Render Static Site with the output directory `dist`. Render is configured
to deploy main after CI passes. Pull request previews are manual.
The existing service was created manually. The Blueprint is for new setups.

To reproduce CI with Python, Node 22 and Chrome installed, run the following
after installing requirements.txt.

```powershell
python build.py
python -m unittest -v
npm install --prefix .qa --ignore-scripts --no-audit --no-fund playwright-core@1.66.1
node browser-check.cjs
```

The preview images analyzer.jpg, foodhub.jpg and students.jpg show the
original project templates rendered locally with a preview session.
They do not use real customer or student records. The social card is share.jpg.
Update absolute metadata URLs in index.html when changing domains.

See [ROADMAP.md](ROADMAP.md) for completed work, verification and remaining content.

## Local development

Use Python 3.11 or newer. In this directory run

```powershell
python -m pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:8000/ and restart Flask after changing the asset list.
If port 8000 already serves an earlier version, use
`python -m flask --app app run --port 8143` and visit http://127.0.0.1:8143/.

For Linux hosting, use `gunicorn app:app --bind 0.0.0.0:$PORT`.

## Production and Vercel

Run `python build.py` to check the public routes and copy the public files into
`dist/`. Preview that directory with
`python -m http.server 8144 --bind 127.0.0.1 --directory dist`.
Open http://127.0.0.1:8144/.

For a static Vercel deployment, run `npx vercel ./dist` from the project
directory when ready. Choose Other and leave the build command empty if prompted.
Review the preview before running `npx vercel ./dist --prod`.
Only deploy the generated directory. The Flask app serves the same files locally.
The enquiry form prepares an email draft or copies it locally. It has no
submission database or automatic delivery.

## Editing

- Edit content in `index.html`. Register new public files in `app.py`.
- `site.js` handles navigation, commands, forms and motion preferences.
- `motion.js` coordinates local GSAP and ScrollTrigger scripts. `sculpture.js` uses WebGL.
- The Ctrl K button or Ctrl/Cmd+K opens commands, including motion controls.
- Fonts are local with their licenses. No npm install is needed to run the site.
- Rebuild after edits. The build copies files into dist without clearing older files.



## Silver portrait intro

Visit the root URL in a fresh tab for the automatic six-second sequence.
Use Replay animation below the headline to see it again. Skip Intro and Escape
finish it immediately. Reduced motion bypasses autoplay. The Ctrl K menu also
opens the previous chrome sculpture.

The GSAP timeline and WebGL portrait live in site.js. sampleFace traces the
silhouette of portrait.webp using coordinates at half the source resolution.
Update that outline if replacing the photograph. Use Flask or the static HTTP
preview for pixel sampling. Browsers may restrict canvas access on file URLs.
