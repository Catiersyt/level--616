"""Copy the editable single page to the share directory."""
from pathlib import Path
from shutil import copyfile

ROOT = Path(__file__).resolve().parents[1]


if __name__ == "__main__":
    output = ROOT / "dist/index.html"
    output.parent.mkdir(exist_ok=True)
    copyfile(ROOT / "index.html", output)
    print(output)
