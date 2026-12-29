"""Export only the files served by Flask for static hosting."""
from pathlib import Path
from shutil import copyfile

from app import ASSETS, app

if __name__ == "__main__":
    root = Path(app.root_path)
    output = root / "dist"
    output.mkdir(exist_ok=True)
    with app.test_client() as client:
        for name in sorted(ASSETS | {"index.html"}):
            path = "/" if name == "index.html" else "/" + name
            with client.get(path) as response:
                if response.status_code != 200:
                    raise RuntimeError(f"Cannot serve {path}")
            copyfile(root / name, output / name)
    print(f"Exported {len(ASSETS) + 1} files to dist/")

