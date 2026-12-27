"""Compare current content and parsed styles with a trusted, local Git revision."""
import os
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = sys.argv[1] if len(sys.argv) > 1 else "0d3d66d"
original = subprocess.check_output(["git", "show", BASE + ":index.html"], cwd=ROOT)

with sync_playwright() as p:
    browser = p.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chrome"))
    def snapshot(entry):
        page = browser.new_page()
        def serve(route):
            url = route.request.url
            if not url.startswith("http://localhost/"):
                route.abort()
            elif url == "http://localhost/":
                route.fulfill(body=original if entry is None else (ROOT/entry).read_bytes(),
                              content_type="text/html; charset=utf-8")
            else:
                path = (ROOT / url.removeprefix("http://localhost/")).resolve()
                if ROOT in path.parents and path.suffix in (".css", ".js"):
                    route.fulfill(path=path)
                else:
                    route.abort()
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
    # Compare the original rules unchanged, followed by the approved UX additions
    # in the same order for both entry points. No original rule may be replaced.
    additions = ("motion", "playback", "guide", "hints", "controls")
    reference = browser.new_page()
    for name in additions:
        reference.add_style_tag(path=ROOT / "css" / (name + ".css"))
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
