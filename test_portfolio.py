from html.parser import HTMLParser
from pathlib import Path
import unittest

from app import app, ASSETS


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id":
                self.ids.append(value)
            if key in ("href", "src") and value:
                self.links.append(value)


class PortfolioTests(unittest.TestCase):
    def test_export_matches_public_routes(self):
        folder = Path("dist")
        self.assertEqual({p.name for p in folder.iterdir()}, ASSETS | {"index.html"})
        with app.test_client() as client:
            for item in folder.iterdir():
                route = "/" if item.name == "index.html" else "/" + item.name
                with client.get(route) as response:
                    self.assertEqual(response.status_code, 200, route)
                    self.assertEqual(response.data, item.read_bytes(), route)
            for url in ("/app.py", "/missing/page"):
                with client.get(url) as response:
                    self.assertEqual(response.status_code, 404)
                    self.assertIn(b"Page not found", response.data)

    def test_social_card(self):
        base = 'https://krushnanarwade.space/'
        filename = 'krushna-portfolio-og-v2.jpg'
        with app.test_client() as client:
            with client.get('/') as response:
                html = response.get_data(as_text=True).split('</head>')[0]
            self.assertEqual(html.count('rel="canonical"'), 1)
            self.assertIn(f'rel="canonical" href="{base}"', html)
            for field in ('og:url', 'og:type', 'og:image:secure_url', 'og:image:type',
                          'og:image:width', 'og:image:height', 'twitter:card'):
                self.assertEqual(html.count(f'"{field}"'), 1)
            for prefix in ('og', 'twitter'):
                for field in ('title', 'description', 'image', 'image:alt'):
                    self.assertEqual(html.count(f'"{prefix}:{field}"'), 1)
                self.assertIn(f'"{prefix}:image" content="{base}{filename}"', html)
            self.assertNotIn('onrender.com', html)
            with client.get('/' + filename, headers={'User-Agent': 'LinkedInBot'}) as response:
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.mimetype, 'image/jpeg')
                self.assertTrue(response.data.startswith(bytes.fromhex('ffd8ff')))

    def test_navigation_and_assets(self):
        page = Page()
        page.feed(Path("dist/index.html").read_text(encoding="utf8"))
        self.assertEqual(len(page.ids), len(set(page.ids)))
        self.assertEqual(page.links.count("Krushna-Narwade.pdf"), 2)
        self.assertNotIn("demo", page.ids)
        for link in page.links:
            if link.startswith("#"):
                self.assertIn(link[1:], page.ids)
            elif ":" not in link:
                self.assertIn(link, ASSETS)
