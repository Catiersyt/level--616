"""Offline browser regressions. Each test uses a fresh browser context."""
import os
import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Reader(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.p = sync_playwright().start()
        cls.browser = cls.p.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chrome"))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.p.stop()

    def setUp(self):
        self.page = page = self.browser.new_page(reduced_motion="reduce")
        self.addCleanup(page.close)
        page.set_default_timeout(5000)
        self.errors = []
        page.on("pageerror", lambda error: self.errors.append(str(error)))
        page.route("https://**/*", lambda route: route.abort())
        page.goto((ROOT / os.getenv("ENTRY", "index.html")).as_uri())
        self.js = page.evaluate
        self.assertTrue(self.js("window.__lv616Ready"), self.errors)
        page.click("#introSkip")

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def test_pages(self):
        for width in (1500, 390):
            self.page.set_viewport_size({"width": width, "height": 850})
            for level in (1, 2, 3):
                self.js("l=>{clr=l;named=l===3;found=EGG.coll=l===3}", level)
                for key in self.js("Object.keys(P)"):
                    self.assertTrue(self.js("""k=>{
                        go(k);
                        if (k==='talk'&&!found || k==='coll'&&!EGG.coll) return cur==='home';
                        if (P[k].l>clr) return !!document.querySelector('#ga');
                        return cur===k && !!document.querySelector('#main').textContent.trim()
                            && [...document.querySelectorAll('#main [data-go]')].every(a=>
                               P[a.dataset.go] && (!a.dataset.rec || REC.some(r=>r[0]===a.dataset.rec)));
                    }""", key), (width, level, key))

    def test_auth_close(self):
        p = self.page
        p.click('#nav button:text("研究訪談")')
        p.click("#ga")
        p.fill("#code", "特工")
        p.click("#ok")
        p.wait_for_function("clr===2")
        p.click("#cl")
        p.wait_for_timeout(100)
        self.assertFalse(p.locator("#ga").count())
        self.assertEqual(p.inner_text("#badge"), "權限 2 級")

    def test_search_and_playback(self):
        p = self.page
        self.assertFalse(self.js("runSearch('貓').items.some(x=>x.kind==='rec')"))
        self.js("clr=3; named=true; go('home')")
        p.fill("#sq", "貓")
        p.press("#sq", "Enter")
        self.assertEqual(self.js("SR.items.find(x=>x.kind==='rec').rid"), "P-05")
        self.js("go('rec')")
        button = '[data-rid="01"] [data-p]'
        p.click(button)
        p.wait_for_function("RS[curP]?.c>=3")
        p.click(button)
        paused = p.inner_text('[data-rid="01"] .lg')
        p.wait_for_timeout(200)
        self.assertEqual(p.inner_text('[data-rid="01"] .lg'), paused)
        p.click(button)
        p.wait_for_function("RS[curP]?.c>=8")
        self.assertTrue(p.inner_text('[data-rid="01"] .lg').startswith(paused))
        p.click('[data-rid="01"] [data-x]')
        self.assertEqual(self.js("[curP,EGG.heard.length]"), [-1,0])

    def test_cue_alignment(self):
        # Record calls without playing sound. Accelerate only the transcript delays.
        self.js("""()=>{
            clr=3;named=true;go('rec');
            window.calls=[];
            for(const name in SFX) SFX[name]=()=>calls.push(name);
            window.setTimeout=(fn)=>{queueMicrotask(fn);return 0};
        }""")
        for key, cue in [("P-05","meow"),("P-08","corridorShift"),("06","bladeClash"),
                         ("03","vacuumCut"),("I-05/06","tapeSlowDown")]:
            calls = self.js("""async key=>{
                calls.length=0;
                await play(recordingIndex.get(key),false,false);
                return calls;
            }""",key)
            self.assertIn(cue, calls, key)

    def test_partial_save(self):
        self.js("""localStorage.setItem(EGG_KEY,JSON.stringify({
            heard:['01','01',false],collSeen:null,log:[null,['s','ok']]
        }))""")
        self.page.reload()
        self.assertEqual(self.js("[EGG.heard,EGG.collSeen,EGG.log]"), [["01"],[],[["s","ok"]]])

    def test_recordings(self):
        self.js("clr=3;named=true;go('rec')")
        self.page.click('[data-rid="01"] [data-f]')
        self.assertEqual(self.js("[...document.querySelectorAll('[data-rpg]')].map(x=>x.textContent.split('/').pop())"),
                         ["6", "8", "6"])
        self.js("""for(const d of [...document.querySelectorAll('[data-rid]')]){
            d.open=true;d.querySelector('[data-f]').click()
        }""")
        self.assertEqual(self.js("[EGG.heard.length,EGG.stage]"), [20,"ask"])
        self.assertEqual(self.page.locator("[data-u006]").count(), 1)
        self.page.click('details.rg:has([data-rpg="i05"]) > summary')
        self.page.click('[data-rid="I-05/06"] [data-f]')
        self.assertEqual(self.page.locator("[data-u006]").count(), 1)
        self.js("EGG.coll=true;eggSave();go('coll')")
        for button in self.page.locator(".bk-idx button").all():
            button.click()
            self.page.click(".bk-pg:not([hidden]) [data-f]")
        self.page.reload()
        self.assertEqual(self.js("[found,EGG.collSeen.length,EGG.heard.length]"), [True,5,20])


if __name__ == "__main__":
    unittest.main()
