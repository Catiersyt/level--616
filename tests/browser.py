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

    def test_removed_guide_preserves_existing_save(self):
        page = self.page
        saved = self.js("""()=>{
            const data={
                'level616-guide-v1':JSON.stringify({done:true,step:2,opened:['rules'],last:'rules',y:260}),
                [STORE_KEY]:JSON.stringify({clr:2,found:false,named:false,theme:'light',sfxVol:0}),
                [EGG_KEY]:JSON.stringify({heard:['01'],trig:false,stage:'',gotKey:false,
                    coll:false,collSeen:[],log:[]})
            };
            for(const [key,value] of Object.entries(data)) localStorage.setItem(key,value);
            return data;
        }""")
        page.add_init_script("""(()=>{
            const key='level616-guide-v1';
            const read=Storage.prototype.getItem;
            window.guideStorageCalls=[];
            window.readLegacyGuide=()=>read.call(localStorage,key);
            for(const method of ['getItem','setItem','removeItem']){
                const original=Storage.prototype[method];
                Storage.prototype[method]=function(name,...args){
                    if(name===key) guideStorageCalls.push(method);
                    return original.call(this,name,...args);
                };
            }
        })()""")
        for _ in range(2):
            page.reload()
            page.click('#introSkip')
            self.assertEqual(page.locator('#guide,[data-guide-resume],.guide-opened').count(),0)
            self.assertEqual(self.js('[cur,clr,found,EGG.heard]'),['home',2,False,['01']])
            page.click('[data-page="rules"]')
            self.assertEqual(self.js('guideStorageCalls'),[])
            self.assertEqual(self.js('readLegacyGuide()'),saved['level616-guide-v1'])
            for key in saved.keys()-{'level616-guide-v1'}:
                self.assertEqual(self.js('key=>localStorage.getItem(key)',key),saved[key])

    def test_terminal_keeps_legacy_hint_only(self):
        page = self.page
        page.set_viewport_size({"width":320,"height":640})
        page.click('#authbtn')
        before = self.js('[clr,found,EGG]')
        for _ in range(3):
            page.fill('#code','invalid')
            page.press('#code','Enter')
            page.wait_for_function("document.querySelector('#alog').textContent.includes('無效')")
            self.assertEqual(page.locator('#hintBtn,#authHints,.hint-notice,.hint-available').count(),0)
        page.fill('#code','hint')
        page.press('#code','Enter')
        page.wait_for_function("document.querySelector('#alog').textContent.includes('U-007')")
        self.assertEqual(self.js('[clr,found,EGG]'),before)

    def test_no_storage_and_quick_changes(self):
        self.page.add_init_script("""Object.defineProperty(window,'localStorage',{
            get(){throw new DOMException('denied','SecurityError')}
        })""")
        self.page.reload()
        self.page.click("#introSkip")
        self.js("""()=>{
          go('shade');shadowBlob();
          openSearchResult(runSearch('房間規則').items[0],['房間規則'],false);
          go('exp'); go('home');
        }""")
        self.page.wait_for_timeout(300)
        self.assertEqual(self.page.locator(".transient-shadow,.sr-hit-flash").count(), 0)
        self.assertEqual(self.js("[cur,scrollY]"), ["home",0])

    def test_original_effects_only(self):
        page = self.page
        page.emulate_media(reduced_motion="no-preference")
        animated = self.js("""async()=>{
            go('exp');
            document.querySelector('[data-exf="key"]').click();
            const detail=document.querySelector('details[data-ex="key"]');
            detail.open=true;
            await new Promise(requestAnimationFrame);
            const targets=[document.querySelector('#main h2'),document.querySelector('#nav .cur'),
                document.querySelector('[data-exf="key"]'),detail];
            // The original file tree already transitions its selected background.
            return targets.flatMap(el=>el.getAnimations()
                .filter(a=>!(el.matches('#nav .cur') && a instanceof CSSTransition
                    && a.transitionProperty==='background-color'))
                .map(a=>a.animationName||'script'));
        }""")
        self.assertEqual(animated, [])
        page.click('#authbtn')
        self.assertEqual(self.js("getComputedStyle(document.querySelector('#auth')).animationName"),"none")
        page.keyboard.press("Escape")
        self.assertEqual(self.js("""()=>{
            const el=document.createElement('p');
            el.className='sr-hit-flash';
            document.querySelector('#main').append(el);
            return getComputedStyle(el).animationName;
        }"""),"srFlash")
        page.click('#thm')
        page.wait_for_function("document.querySelector('#dark-eyes').style.display==='block'")
        page.emulate_media(reduced_motion="reduce")
        page.wait_for_function("eyeRaf===0 && eyeWake===0")
        page.click('#thm')
        self.assertEqual(self.js("eyeCanvas.style.display"),'none')

    def test_keyboard_motion_and_navigation(self):
        page = self.page
        page.keyboard.press("/")
        page.fill("#sq","房間")
        page.press("#sq","ArrowDown")
        self.assertTrue(self.js("document.activeElement.matches('.sr-item')"))
        page.keyboard.press("Escape")
        page.keyboard.press("Escape")
        self.js("sfxOn=false")
        for count in range(1,5):
            page.press("#redh","Enter")
            self.assertIsNone(page.get_attribute("#redh","data-knocks"))
            self.assertFalse(page.is_visible("#nbk"))
        page.press("#redh","Space")
        self.assertTrue(page.is_visible("#nbk"))
        page.keyboard.press("Escape")
        self.assertEqual(self.js("motion.scroll()"), "instant")
        page.emulate_media(reduced_motion="no-preference")
        self.js("go('exp'); go('rules'); go('home')")
        self.assertEqual(page.get_attribute('#nav [aria-current="page"]','data-page'),"home")
        page.emulate_media(reduced_motion="reduce")
        page.wait_for_function("!document.querySelector('#main h2').getAnimations().length")
        for width in (320,390,768,1280,1920):
            page.set_viewport_size({"width":width,"height":850})
            self.assertEqual(self.js("""()=>{clr=3;named=found=EGG.coll=true;
                return Object.keys(P).filter(k=>{
                  go(k);
                  return document.documentElement.scrollWidth>innerWidth+1;
                })}"""), [],width)

    def test_footnote_navigation(self):
        p = self.page
        p.locator('#main sup.fn').first.click()
        self.assertTrue(p.is_visible('#fncard'))
        p.keyboard.press('ArrowRight')
        self.assertEqual(self.js("cur"), "rules")
        self.assertEqual(p.locator('#fncard').count(), 0)
        p.keyboard.press('ArrowLeft')
        p.locator('#main sup.fn').first.click()
        self.assertTrue(p.is_visible('#fncard'))

    def test_toc_breakpoint(self):
        p = self.page
        p.set_viewport_size({"width":1399,"height":850})
        self.js("go('exp')")
        self.assertEqual(p.locator('#toc a').count(), 0)
        p.set_viewport_size({"width":1400,"height":850})
        p.wait_for_selector('#toc a')
        count = p.locator('#toc a').count()
        p.set_viewport_size({"width":390,"height":850})
        p.wait_for_selector('#toc a', state='detached')
        self.js("document.querySelector('[data-exf=key]').click()")
        p.set_viewport_size({"width":1500,"height":850})
        p.wait_for_selector('#toc a')
        self.assertLess(p.locator('#toc a').count(), count)
        self.assertEqual(p.locator('#toc a').count(),
                         p.locator('#main > :is(h3,details):not([hidden])').count())

    def test_search_input_once(self):
        self.js("""()=>{
            go('search');
            const search=runSearch;
            window.queries=0;
            runSearch=q=>{window.queries++;return search(q)};
        }""")
        self.page.fill('#srfIn','房間')
        self.assertEqual(self.js('queries'),1)
        count = self.js('SR.items.length')
        self.assertGreater(count, 0)
        self.assertEqual(self.page.locator('#srfRoot a[data-sri]').count(), count)
        self.page.fill('#srfIn','')
        self.assertEqual(self.js('[queries,SR.items.length]'),[2,0])
        self.assertEqual(self.page.locator('#srfRoot a[data-sri]').count(), 0)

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

    def test_cancel_last_character(self):
        result = self.js("""async()=>{
            clr=3;named=true;go('rec');
            const i=recordingIndex.get('I-05/06'), rows=REC[i][3].split('\\n');
            const l=rows.findIndex(s=>s.includes('能有你這樣的搭檔，真是我的——'));
            const sp=line(document.querySelector('#lg'+i),rows[l]);
            sp.textContent=rows[l].slice(2,-1);
            RS[i]={l,c:sp.textContent.length,sp};
            const calls=[];
            for(const name in SFX) SFX[name]=()=>calls.push(name);
            let release;
            const timer=window.setTimeout;
            window.setTimeout=fn=>{release=fn;return 0};
            const playing=play(i,false,true);
            window.setTimeout=timer;
            pauseRecording();
            release();
            await playing;
            return [curP,calls.includes('tapeSlowDown'),sp.parentNode.classList.contains('fx-slip')];
        }""")
        self.assertEqual(result, [-1,False,False])

    def test_restored_chat_drag(self):
        p = self.page
        self.js("""()=>{EGG.trig=true;EGG.stage='ask';
            EGG.log=Array.from({length:60},(_,i)=>['v','<b>'+i+'</b>']);eggSave()}""")
        p.reload()
        p.click('#introSkip')
        p.click('.shchip')
        self.assertEqual(p.locator('.shc .sl .v').count(),60)
        self.assertEqual(p.locator('.shc .sl .v').last.text_content(),'<b>59</b>')
        self.assertTrue(self.js("()=>{const e=document.querySelector('.shc .sl');return e.scrollHeight-e.clientHeight-e.scrollTop<2}"))
        header = p.locator('.shc header').bounding_box()
        p.mouse.move(header['x']+15,header['y']+10)
        p.mouse.down()
        p.mouse.move(0,0,steps=4)
        p.mouse.up()
        box = p.locator('.shc').bounding_box()
        self.assertAlmostEqual(box['x'],0,delta=1)
        self.assertAlmostEqual(box['y'],0,delta=1)
        # A coalesced drag can deliver the final position only on pointerup.
        self.js("""()=>{
            const h=document.querySelector('.shc header');
            for(const [type,x,y] of [['pointerdown',15,10],['pointermove',35,30],
                                    ['pointerup',115,70]])
                h.dispatchEvent(new PointerEvent(type,{pointerId:17,clientX:x,clientY:y}));
        }""")
        box = p.locator('.shc').bounding_box()
        self.assertAlmostEqual(box['x'],100,delta=1)
        self.assertAlmostEqual(box['y'],60,delta=1)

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
