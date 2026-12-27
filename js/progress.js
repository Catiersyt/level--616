/* ---------- 隱藏彩蛋：14 段普通音檔 → Shade 搭話 → 私人收藏 ---------- */
(function () {
  let panel,
    logEl,
    inp,
    chip,
    busy = false,
    isOpen = false,
    misses = 0,
    nearN = 0,
    unread = 0,
    speech = 0,
    startTimer = 0;
  const who = () => (named ? 'Shade' : '白日之影');
  const active = () => ['ask', 'offer', 'key'].includes(EGG.stage);

  const canUnlockTalk = () =>
    !found &&
    EGG.coll &&
    COLL_IDS.every((x) => EGG.collSeen.includes(x)) &&
    EGG_ORD.every((x) => EGG.heard.includes(x)) &&
    I05_IDS.every((x) => EGG.heard.includes(x));
  function markRecSeen(id) {
    const d = $$('#main details[data-rid]').find((x) => x.dataset.rid === id);
    const sm = d && d.querySelector(':scope > summary');
    if (sm && !sm.querySelector('.rec-seen'))
      sm.insertAdjacentHTML('beforeend', '<span class="rec-seen">· 已讀取</span>');
    for (const el of $$('#main [data-rpg]')) {
      el.textContent = recordingProgress(recordingGroups[el.dataset.rpg]);
    }
  }
  function markCollSeen(id) {
    const b = $$('#main .bk-idx button[data-k]').find((x) => x.dataset.k === id);
    if (b) b.classList.add('seen');
  }
  function onEnded(id) {
    if (COLL_IDS.includes(id)) {
      if (!EGG.collSeen.includes(id)) {
        EGG.collSeen.push(id);
        eggSave();
      }
      markCollSeen(id);
      if (canUnlockTalk()) unlockTalk();
      return;
    }
    if (!id || id.startsWith('__')) return;
    if (!EGG.heard.includes(id)) {
      EGG.heard.push(id);
      eggSave();
    }
    markRecSeen(id);
    if (canUnlockTalk()) unlockTalk();
    if (!EGG_ORD.includes(id)) return;
    if (!EGG.trig && EGG_ORD.every((x) => EGG.heard.includes(x))) {
      EGG.trig = true;
      EGG.stage = 'ask';
      eggSave();
      startTimer = setTimeout(start, 5500);
    }
  }
  document.addEventListener('rec:ended', (e) => onEnded(e.detail && e.detail.id));
  document.addEventListener(
    'ended',
    (e) => {
      const a = e.target;
      if (a && a.tagName === 'AUDIO') onEnded(a.dataset.recId || a.dataset.id || a.id);
    },
    true,
  );
  document.addEventListener('egg:unlocked', () => {
    EGG.stage = 'done';
    speech++;
    clearTimeout(startTimer);
    busy = false;
    eggSave();
    if (panel) panel.hidden = true;
    if (chip) chip.hidden = true;
    isOpen = false;
  });

  function syncNames() {
    if (panel) {
      panel.setAttribute('aria-label', who());
      panel.querySelector('b').textContent = who();
    }
    if (chip) {
      chip.textContent = who() + ' ▸';
      chip.dataset.unread = String(unread);
      chip.setAttribute(
        'aria-label',
        who() + (unread ? '，' + unread + ' 則未讀訊息' : '，開啟對話'),
      );
    }
  }
  function build() {
    if (panel) return;
    panel = document.createElement('section');
    panel.className = 'shc';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', who());
    panel.setAttribute('aria-modal', 'false');
    panel.innerHTML =
      '<header><b></b><span></span><button type="button" aria-label="收起">–</button></header><div class="sl" aria-live="polite"></div><form autocomplete="off"><input type="text" maxlength="80" placeholder="說點什麼……" aria-label="回覆"><button>送出</button></form>';
    panel.querySelector('b').textContent = who();
    const hd = panel.querySelector('header');
    hd.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      const r = panel.getBoundingClientRect(),
        dx = e.clientX - r.left,
        dy = e.clientY - r.top;
      panel.style.left = r.left + 'px';
      panel.style.top = r.top + 'px';
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      panel.style.animation = 'none';
      hd.style.cursor = 'grabbing';
      try {
        hd.setPointerCapture(e.pointerId);
      } catch (_) {}
      const mv = (ev) => {
        panel.style.left =
          Math.min(Math.max(0, ev.clientX - dx), Math.max(0, innerWidth - panel.offsetWidth)) +
          'px';
        panel.style.top =
          Math.min(Math.max(0, ev.clientY - dy), Math.max(0, innerHeight - panel.offsetHeight)) +
          'px';
      };
      const up = () => {
        hd.style.cursor = '';
        hd.removeEventListener('pointermove', mv);
        hd.removeEventListener('pointerup', up);
        hd.removeEventListener('pointercancel', up);
      };
      hd.addEventListener('pointermove', mv);
      hd.addEventListener('pointerup', up);
      hd.addEventListener('pointercancel', up);
    });
    const fit = () => {
      const viewport = window.visualViewport;
      panel.style.setProperty(
        '--chat-height',
        Math.max(200, (viewport?.height || innerHeight) - 24) + 'px',
      );
      if (matchMedia('(max-width:860px)').matches && !panel.style.top)
        panel.style.bottom =
          Math.max(
            12,
            innerHeight - (viewport?.height || innerHeight) - (viewport?.offsetTop || 0) + 12,
          ) + 'px';
      if (panel.style.top) {
        panel.style.left =
          Math.min(parseFloat(panel.style.left) || 0, Math.max(0, innerWidth - panel.offsetWidth)) +
          'px';
        panel.style.top =
          Math.min(
            parseFloat(panel.style.top) || 0,
            Math.max(0, innerHeight - panel.offsetHeight),
          ) + 'px';
      }
    };
    addEventListener('resize', fit);
    window.visualViewport?.addEventListener('resize', fit);
    fit();
    logEl = panel.querySelector('.sl');
    logEl.setAttribute('role', 'log');
    inp = panel.querySelector('input');
    panel.querySelector('header button').onclick = () => show(false);
    panel.querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      if (busy) return;
      const t = inp.value;
      if (t.trim()) SFX.msgSend();
      inp.value = '';
      handle(t);
    };
    chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'shchip';
    chip.hidden = true;
    chip.textContent = who() + ' ▸';
    chip.onclick = () => {
      show(true);
      inp.focus({ preventScroll: true });
    };
    document.body.append(panel, chip);
    EGG.log.forEach(([k, t]) => draw(k, t));
  }
  function draw(k, t) {
    const near = logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 60,
      d = document.createElement('div');
    d.className = k;
    d.textContent = t;
    logEl.append(d);
    if (isOpen && panel.isConnected && !document.hidden && k !== 't')
      motion.play(
        d,
        [
          { opacity: 0, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 180 },
      );
    if (near || k == 'v') logEl.scrollTop = logEl.scrollHeight;
    return d;
  }
  function push(k, t) {
    draw(k, t);
    if (k === 's' && (!isOpen || document.hidden)) {
      unread++;
      syncNames();
    }
    EGG.log.push([k, t]);
    if (EGG.log.length > 60) EGG.log.shift();
    eggSave();
  }
  function show(v) {
    syncNames();
    isOpen = v;
    if (v) {
      unread = 0;
      syncNames();
    }
    panel.hidden = !v;
    chip.hidden = v || !active();
    if (v) {
      logEl.scrollTop = logEl.scrollHeight;
      motion.play(
        panel,
        [
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 240 },
      );
    }
  }
  async function say(lines) {
    const token = ++speech,
      refocus = document.activeElement === inp;
    busy = true;
    inp.disabled = true;
    panel.querySelector('form button').disabled = true;
    logEl.setAttribute('aria-busy', 'true');
    for (const t of lines) {
      const d = draw('t', '……');
      await wait(650 + Math.min(t.length, 28) * 45);
      d.remove();
      if (token !== speech || !active()) return;
      if (!document.hidden) SFX.shadeChime();
      push('s', t);
    }
    busy = false;
    inp.disabled = false;
    panel.querySelector('form button').disabled = false;
    logEl.setAttribute('aria-busy', 'false');
    if (isOpen && refocus && !document.hidden && !$('dialog[open]'))
      inp.focus({ preventScroll: true });
  }
  function obsRemark() {
    if (OBS.heardU006) return '連第八段後面那四秒你也點開了。……那只是以前留下的習慣。';
    if (OBS.sawCalm) return '人事表底下那層你也翻出來了。他平常不太讓人看那個。';
    if (OBS.openedNbk) return '你翻過筆記本第一頁了。字還是沒寫齊。';
    if (OBS.lampPlayed) return '對了，剛才你一直在按電燈。我以為這裡的開關壞了。';
    if (OBS.waitedDoor === true) return '進來之前，你是等那扇門自己開的。多數人會直接略過。';
    if (OBS.waitedDoor === false) return '剛才進來時你沒等門開就直接跳過了。跟某個人有點像。';
    return '';
  }
  async function start() {
    if (!active() || isOpen) return;
    if ($('dialog[open]') || document.hidden) {
      clearTimeout(startTimer);
      startTimer = setTimeout(start, 2000);
      return;
    }
    build();
    show(true);
    SFX.unlockSecret();
    if (!EGG.log.length) {
      const lines = ['你把它們都聽完了。', '從頭到尾，一段不漏。很少有人這樣。'];
      const rm = obsRemark();
      if (rm) lines.push(rm);
      lines.push('……聽完，有什麼想說的嗎？隨便說什麼都行。');
      await say(lines);
    }
  }

  const CAT = /貓|猫|喵|咪|\bcats?\b|kitt|meow|P-?0?5\b/i;
  const NEAR =
    /紙箱|灰白|小動物|動物|休整區|沒有關係|無關|不相關|沒關聯|突兀|混進|混了|格格不入|不屬於|不該在|不對勁|怪怪的|很奇怪|奇怪的/;
  const NO = /不用|不想|不要|不了|算了|沒興趣|下次|先不|不好|不太|\bno\b/i;
  const YES = /想|要|好|可以|行|看|給我|來|當然|拜託|\bok\b|yes|sure|帶我/i;
  const SOFT = [
    [/怕|恐怖|可怕|毛骨|驚|不安|陰/, '會怕是正常的。他以前也這樣說。'],
    [
      /感動|溫柔|暖|難過|心酸|鼻酸|悲傷|好笑|有趣|可愛/,
      '……他平常講話很快，蹲下來看小東西的時候卻會放慢。',
    ],
    [/你|shade|白日之影|影子/i, '我？……我在聽你說。'],
    [/長|久|累|無聊|吵/, '抱歉。我不太會估時間。'],
  ];
  const POOL = [
    '嗯。',
    '這樣啊。',
    '……是嗎。',
    '還有嗎？隨便什麼都行。',
    '我沒有要打分數。你說就好。',
  ];

  async function handle(t) {
    t = t.trim();
    if (!t || busy) return;
    push('v', t);
    const st = EGG.stage,
      cat = CAT.test(t);
    if (st === 'ask') {
      if (cat) return confess();
      if (NEAR.test(t) && nearN < 2) {
        nearN++;
        return say(['你說的是哪一段？']);
      }
      misses++;
      if (misses >= 9) {
        misses = 6;
        await say(['我去看一下別的。', '你想到什麼，再來說。']);
        return show(false);
      }
      if (misses === 5)
        return say(['……你沒覺得，裡面混進了一段跟這裡沒什麼關係的嗎？', '算了，也不一定。']);
      const s = SOFT.find((x) => x[0].test(t));
      return say([s ? s[1] : POOL[misses % POOL.length]]);
    }
    if (st === 'offer') {
      if (NO.test(t)) return say(['好。', '那就先不看。', '我不會收走的。想看的時候，再說。']);
      if (YES.test(t)) return giveKey();
      if (cat) return say(['對，就是那一隻。', '……想看我留的其他東西嗎？']);
      if (/什麼|哪些|有啥/.test(t)) return say(['很多。都是小東西。', '聽了就知道。……想看嗎？']);
      return say(['想看，還是不想？', '都可以。']);
    }
    if (st === 'key') {
      if (/暗號|密鑰|密碼|鑰匙|怎麼|哪|驗證|門|忘|什麼|再說/.test(t))
        return say(['「再看一眼」。', '在你們那個輸入驗證的小視窗裡。']);
      return say([['嗯。', '去吧。', '我在這。', '不急。'][(Math.random() * 4) | 0]]);
    }
  }
  async function confess() {
    EGG.stage = 'offer';
    eggSave();
    await say([
      '啊。',
      '……你注意到了。',
      '那一段，是我放進去的。',
      '其他的錄音，不是他們收去歸檔，就是他自己留著的。那一段本來不在裡面，我覺得蠻有趣，就自己放進去了。',
      '因為覺得好玩。也可能是……可愛吧。他蹲下去的時候，連說話的聲音都變小了。',
      '我很喜歡那個，所以特地留著。',
      '其實不只那一段。我還留了別的。',
      '不是什麼重要的東西，就是我自己喜歡的。',
      '你想看看嗎？',
    ]);
  }
  async function giveKey() {
    EGG.stage = 'key';
    EGG.gotKey = true;
    eggSave();
    document.dispatchEvent(new Event('egg:key'));
    await say([
      '好。',
      '那個地方不在你們的目錄裡。我不太會做門鎖，所以只想到一個辦法。',
      '去你們那個輸入驗證的小視窗，對它說：「再看一眼」。',
      '他在箱子旁邊說過的。我覺得很適合。',
      '……慢慢看。有些很短。',
    ]);
    setTimeout(() => {
      if (active() && isOpen && !busy) show(false);
    }, 4500);
  }
  function restore() {
    if (EGG.coll) EGG.stage = 'done';
    if (!EGG.trig || !active()) return;
    const launch = () => {
      build();
      if (!EGG.log.length) startTimer = setTimeout(start, 3500);
      else {
        unread = 1;
        show(false);
      }
    };
    if (document.getElementById('intro')) onEnterApp(launch);
    else launch();
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isOpen) {
      unread = 0;
      syncNames();
    }
  });
  restore();
})();
