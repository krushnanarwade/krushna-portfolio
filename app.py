from flask import Flask, abort, send_from_directory

app = Flask(__name__, static_folder=None)

ASSETS = {
    "analytics.js",
    "foodhub-640.webp", "foodhub-1200.webp", "students-640.webp", "students-1200.webp", "analyzer-640.webp", "analyzer-1200.webp", "dashboard-640.webp",
    "analyzer.jpg", "students.jpg", "foodhub.jpg", "share.jpg", "krushna-portfolio-og-v2.jpg", "404.html",
    "gsap.min.js", "ScrollTrigger.min.js", "motion.js", "journey.js", "site.js", "playground.js", "cricket.css", "stadium.svg", "cricket.js", "innings.js", "bat.js", "match.js", "flat.js", "scorecard.js", "stadium.js", "players.js",
    "three.module.min.js", "three.core.min.js", "three-LICENSE.txt", "shoot.js", "shoot.css", "style.css", "sculpture.js", "Krushna-Narwade.pdf",
    "insurereminder.png", "dashboard.webp", "portrait.webp", "chrome.webp",
    "tight.woff2", "tight-LICENSE.txt", "instrument.woff2", "instrument-LICENSE.txt", "inter.woff2", "space-grotesk.woff2", "jetbrains-mono.woff2",
    "inter-LICENSE.txt", "space-grotesk-LICENSE.txt", "jetbrains-mono-LICENSE.txt",
}


@app.errorhandler(404)
def missing_page(_error):
    return send_from_directory(app.root_path, "404.html"), 404


@app.get("/")
def home():
    return send_from_directory(app.root_path, "index.html")


@app.get("/<asset>")
def public_asset(asset):
    if asset not in ASSETS:
        abort(404)
    return send_from_directory(app.root_path, asset)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, debug=False)
