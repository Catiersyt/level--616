"""Compare current content and parsed styles with a trusted, local Git revision."""
import io
import os
import subprocess
import sys
import zipfile
from pathlib import Path
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = sys.argv[1] if len(sys.argv) > 1 else "ce69e60"


def git_archive(revision):
    return zipfile.ZipFile(io.BytesIO(subprocess.check_output(
        ["git", "archive", "--format=zip", revision], cwd=ROOT)))


original = git_archive(BASE)
legacy_base = subprocess.check_output(
    ["git", "rev-parse", BASE], cwd=ROOT
) == subprocess.check_output(["git", "rev-parse", "0d3d66d"], cwd=ROOT)

with sync_playwright() as p:
    browser = p.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chrome"))
    def snapshot(entry):
        page = browser.new_page()
        def serve(route):
            url = urlsplit(route.request.url)
            if url.scheme != "http" or url.netloc != "localhost":
                return route.abort()
            name = unquote(url.path).lstrip("/") or "index.html"
            path = (ROOT / name).resolve()
            if ROOT not in path.parents or path.suffix not in (".html", ".css", ".js"):
                return route.abort()
            try:
                data = original.read(name) if entry is None else (
                    ROOT / entry if name == "index.html" else path
                ).read_bytes()
            except (KeyError, FileNotFoundError):
                return route.abort()
            content_type = {".html": "text/html", ".css": "text/css", ".js": "text/javascript"}
            route.fulfill(body=data, content_type=content_type[path.suffix] + "; charset=utf-8")
        page.route("**/*", serve)
        page.goto("http://localhost/")
        result = page.evaluate("""()=>{
          if(!window.__lv616Ready) throw Error('Failed to load');
          const data={REC,C,AL,GR,ROUTE,LORE,styles:[...document.styleSheets]
            .filter(s=>!s.href||s.href.startsWith(location.origin))
            .flatMap(s=>[...s.cssRules].map(r=>r.cssText.replaceAll('\\r\\n','\\n')))};
          for(clr of [1,2,3]){
            named=clr===3;
            for(const [key,page] of Object.entries(P)) data[clr+key]=[page.n,page.l,page.h()];
          }
          return data;
        }""")
        page.close()
        return result

    baseline = snapshot(None)
    # The original single-file edition predates these approved style additions.
    # Read them from the fixed Git revision so consolidation cannot alter the baseline.
    if legacy_base:
        additions = git_archive("ce69e60")
        reference = browser.new_page()
        for name in ("motion", "playback", "controls"):
            reference.add_style_tag(content=additions.read("css/" + name + ".css").decode("utf-8"))
        baseline["styles"].extend(reference.evaluate("""[...document.styleSheets].flatMap(
            s=>[...s.cssRules].map(r=>r.cssText.replaceAll('\\r\\n','\\n')))"""))
        reference.close()
    for entry in ("index.html", "dist/index.html"):
        current = snapshot(entry)
        diff = [key for key in baseline if current.get(key) != baseline[key]]
        print(entry, len(current["styles"]), "CSS rules,", len(current["REC"]), "recordings. Changed:",diff)
        if diff:
            for k in diff:
                if k=="styles":
                    print([(a[:90],b[:90]) for a,b in zip(baseline[k],current[k]) if a!=b][:3])
            raise SystemExit(1)
    browser.close()
