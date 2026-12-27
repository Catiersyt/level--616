from pathlib import Path
from re import sub

ROOT = Path(__file__).resolve().parents[1]


def inline(match):
    name = match[1] or match[2]
    text = (ROOT / name).read_text(encoding="utf-8")
    tag = "style" if name.endswith(".css") else "script"
    if f"</{tag}" in text.lower():
        raise ValueError(f"Unexpected closing tag in {name}")
    return f"<{tag}>\n{text}</{tag}>"


if __name__ == "__main__":
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    html = sub(r'<link rel="stylesheet" href="([\w.-]+[.]css)(?:\?v=[\w.-]+)?">|<script src="([\w.-]+[.]js)"></script>', inline, html)
    output = ROOT / "dist/index.html"
    output.parent.mkdir(exist_ok=True)
    output.write_text(html, encoding="utf-8", newline="\n")
    print(output)
