"""Run offline A/B checks from the repo root. Use a trusted Git baseline."""
import io
import os
import statistics
import subprocess
import zipfile
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist" / "review"
OUTPUT.mkdir(parents=True, exist_ok=True)
BASE = os.getenv("READER_BASE", "55a5698")
archive = zipfile.ZipFile(io.BytesIO(subprocess.check_output(
    ["git", "archive", "--format=zip", BASE], cwd=ROOT)))
ORIGIN = "http://localhost/level--616/"


def load(browser, before):
    page = browser.new_page(viewport={"width": 1440, "height": 900})

    def serve(route):
        url = route.request.url
        if not url.startswith(ORIGIN):
            return route.abort()
        name = url[len(ORIGIN):] or "index.html"
        path = (ROOT / name).resolve()
        if ROOT not in path.parents or path.suffix not in (".css", ".js", ".html"):
            return route.abort()
        data = archive.read(name) if before else path.read_bytes()
        route.fulfill(body=data, content_type={
            ".css": "text/css", ".js": "text/javascript", ".html": "text/html"
        }[path.suffix] + "; charset=utf-8")

    page.route("**/*", serve)
    page.goto(ORIGIN)
    assert page.evaluate("window.__lv616Ready")
    return page


def run(browser, before, capture):
    page = load(browser, before)
    try:
        entry = page.evaluate("""async()=>{
          const start=performance.now();
          document.querySelector('#introSkip').click();
          while(document.querySelector('#intro')) await new Promise(requestAnimationFrame);
          if(!document.querySelector('#main h2').offsetHeight) throw Error('entry');
          return performance.now()-start;
        }""")
        if capture:
            tag = "before" if before else "after"
            page.wait_for_timeout(550)
            page.screenshot(path=OUTPUT / f"{tag}-home.png")
            page.set_viewport_size({"width":390,"height":844})
            page.click("#authbtn")
            page.wait_for_timeout(500)
            page.screenshot(path=OUTPUT / f"{tag}-auth.png")
            page.keyboard.press("Escape")
            page.set_viewport_size({"width":1440,"height":900})
        result = page.evaluate("""()=>{
          clr=3; named=true;
          const queries=['門','錄音','特工','陰影','出口','貓','I-05','房間 規則'];
          const search=()=>queries.map(q=>runSearch(q).items);
          const check=JSON.stringify(search());
          const t=performance.now();
          let hits=0;
          for(let i=0;i<10;i++)for(const items of search()) hits+=items.length;
          const elapsed=performance.now()-t;
          if(!hits||JSON.stringify(search())!==check)throw Error('search');
          const ids=['rules','space','exp','shade','fc','rec','home'];
          const pages=[];
          const t2=performance.now();
          for(const k of ids){
            go(k);
            pages.push([cur,document.querySelector('#main h2').textContent,
                        document.querySelector('#main').offsetHeight>0]);
          }
          return [elapsed,performance.now()-t2,check,hits,pages];
        }""")
        # Measure the longest gap between frame callbacks during a real page switch.
        measure_frame = """async()=>{
            const tick=()=>new Promise(requestAnimationFrame);
            await tick();
            let last=await tick();
            const start=last;
            go('exp');
            let gap=0;
            while(last-start<500){
                const now=await tick();
                gap=Math.max(gap,now-last);
                last=now;
            }
            if(document.querySelectorAll('[data-ex]').length!==23)throw Error('transition');
            return gap;
        }"""
        burst = page.evaluate(measure_frame)
        page.evaluate("go('home')")
        page.wait_for_timeout(650)
        settled = page.evaluate(measure_frame)
        page.evaluate("document.querySelector('#thm').click()")
        page.wait_for_function("eyeCanvas.style.display==='block' && eyes.length>0")
        idle = page.evaluate("""async()=>{
            const clear=eyeCtx.clearRect.bind(eyeCtx);
            window.draws=0;
            eyeCtx.clearRect=(...args)=>{window.draws++;clear(...args)};
            await new Promise(resolve=>setTimeout(resolve,2000));
            return window.draws;
        }""")
        page.mouse.move(230,420)
        page.wait_for_function("n=>eyeMouse.x===230 && eyeMouse.y===420 && window.draws>n",arg=idle)
        return [entry,*result[:2],burst,settled,idle,*result[2:]]
    finally:
        page.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(channel=os.getenv("BROWSER_CHANNEL","chrome"))
        print("Browser",browser.version,"baseline",BASE)
        samples={"before":[],"after":[]}
        expected=None
        for i in range(6):
            for tag in (["before","after"] if i%2==0 else ["after","before"]):
                data=run(browser,tag=="before",i==0)
                if expected is None:
                    expected=data[6:]
                assert data[6:]==expected, "workload or output changed"
                samples[tag].append(data[:6])
        print("hits",expected[1],"pages",len(expected[2]))
        for name,rows in samples.items():
            for kind,values in zip(["skip intro","80 warm queries","7 synchronous page layouts","exploration frame gap after burst","exploration frame gap from idle","idle eye redraws in 2s"],zip(*rows)):
                unit = "count" if kind.startswith("idle eye") else "ms"
                print(name,kind,len(values),"median/min/max",unit,*(round(x,2) for x in
                      (statistics.median(values),min(values),max(values))))
        browser.close()
