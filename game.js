/* ===== js/progress.js ===== */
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
      chip.setAttribute('aria-label', who() + '，開啟對話');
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
    const position = (x, y) => {
      // Read both dimensions before writing either coordinate.
      const maxX = Math.max(0, innerWidth - panel.offsetWidth),
        maxY = Math.max(0, innerHeight - panel.offsetHeight);
      panel.style.left = Math.min(Math.max(0, x), maxX) + 'px';
      panel.style.top = Math.min(Math.max(0, y), maxY) + 'px';
    };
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
        if (ev.pointerId === e.pointerId) position(ev.clientX - dx, ev.clientY - dy);
      };
      const up = (ev) => {
        if (ev.pointerId !== e.pointerId) return;
        if (ev.type === 'pointerup') mv(ev);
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
      if (panel.style.top) position(parseFloat(panel.style.left), parseFloat(panel.style.top));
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
    // The first show() scrolls to the end after the panel becomes visible.
    for (const [k, t] of EGG.log) logEl.append(messageNode(k, t));
    document.body.append(panel, chip);
  }
  function messageNode(k, t) {
    const d = document.createElement('div');
    d.className = k;
    d.textContent = t;
    return d;
  }
  function draw(k, t) {
    const near = logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 60,
      d = messageNode(k, t);
    logEl.append(d);
    if (near || k == 'v') logEl.scrollTop = logEl.scrollHeight;
    return d;
  }
  function push(k, t) {
    draw(k, t);
    EGG.log.push([k, t]);
    if (EGG.log.length > 60) EGG.log.shift();
    eggSave();
  }
  function show(v) {
    syncNames();
    isOpen = v;
    panel.hidden = !v;
    chip.hidden = v || !active();
    if (v) {
      logEl.scrollTop = logEl.scrollHeight;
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
      else show(false);
    };
    if (document.getElementById('intro')) onEnterApp(launch);
    else launch();
  }
  restore();
})();

;

/* ===== js/navigation-tools.js ===== */
/* ---------- 電腦端快捷鍵（/ 搜尋，←/→ 切換卷次，Esc 清除搜尋） ---------- */
(function () {
  const desk = matchMedia('(hover:hover) and (pointer:fine) and (min-width:861px)');
  const sq = $('#sq');
  if (desk.matches) sq.placeholder = '搜尋檔案內容…（按 / 聚焦）';
  sq.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      sq.value = '';
      sq.dispatchEvent(new Event('input'));
      sq.blur();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (!desk.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing)
      return;
    if ($('#app').style.display !== 'block' || $('dialog[open]')) return;
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable=true],.shc'))
      return;
    if (e.key === '/') {
      e.preventDefault();
      const t = (cur === 'search' && $('#srfIn')) || sq;
      t.focus();
      t.select();
      return;
    }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const i = ROUTE.findIndex((r) => r[0] === cur);
    if (i < 0) return;
    const d = e.key === 'ArrowRight' ? 1 : -1;
    for (let j = i + d; j >= 0 && j < ROUTE.length; j += d) {
      const k = ROUTE[j][0];
      if (P[k].l <= clr) {
        go(k);
        return;
      }
    }
  });
})();

/* ---------- 電腦端右側本頁目錄（≥1400px）與側欄可視高度適配 ---------- */
(function () {
  const shell = $('#shell'),
    side = $('#side');
  const toc = document.createElement('aside');
  toc.id = 'toc';
  toc.setAttribute('aria-label', '本頁索引');
  shell.append(toc);
  const kb = document.createElement('p');
  kb.id = 'kb';
  kb.textContent = '/ 搜尋　← → 上一頁／下一頁';
  side.append(kb);
  let items = [],
    raf = 0;
  const label = (el) => {
    const s = el.tagName === 'DETAILS' ? el.querySelector(':scope > summary') : el;
    if (!s) return '';
    const c = s.cloneNode(true);
    c.querySelectorAll('.sum-code').forEach((x) => x.append(' '));
    c.querySelectorAll('.stamp,.priv-flag,.rec-seen,.rec-prog,.ex-tag,.tag,.tg').forEach((x) =>
      x.remove(),
    );
    const t = c.textContent.replace(/\s+/g, ' ').trim();
    return t.length > 24 ? t.slice(0, 23) + '…' : t;
  };
  function spy() {
    raf = 0;
    if (!items.length || !toc.getClientRects().length) return;
    let k = -1;
    items.forEach((it, i) => {
      if (it.el.getBoundingClientRect().top <= 140) k = i;
    });
    const H = document.documentElement.scrollHeight;
    if (H > innerHeight + 20 && innerHeight + scrollY >= H - 6) k = items.length - 1;
    items.forEach((it, i) => it.a.classList.toggle('cur', i === k));
    if (toc.scrollHeight > toc.clientHeight) {
      if (k < 0) toc.scrollTop = 0;
      else {
        const a = items[k].a,
          t = a.offsetTop,
          h = a.offsetHeight;
        if (t < toc.scrollTop + 36) toc.scrollTop = Math.max(0, t - 36);
        else if (t + h > toc.scrollTop + toc.clientHeight - 24)
          toc.scrollTop = t + h - toc.clientHeight + 24;
      }
    }
  }
  addEventListener(
    'scroll',
    () => {
      if (!raf && items.length) raf = requestAnimationFrame(spy);
    },
    { passive: true },
  );
  // Matches the table of contents layout in responsive.css.
  const wide = matchMedia('(min-width: 1400px)');
  function build() {
    toc.textContent = '';
    items = [];
    if (!wide.matches) {
      shell.classList.remove('has-toc');
      return;
    }
    const els = $$('#main > h3:not([hidden]), #main > details:not([hidden])');
    if (els.length >= 3) {
      const h = document.createElement('span');
      h.textContent = '本頁索引';
      toc.append(h);
      els.forEach((el) => {
        const t = label(el);
        if (!t) return;
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = t;
        a.onclick = (e) => {
          e.preventDefault();
          SFX.uiTick();
          for (let n = el; n && n.id !== 'main'; n = n.parentElement)
            if (n.tagName === 'DETAILS') n.open = true;
          el.scrollIntoView({ behavior: motion.scroll(), block: 'start' });
        };
        toc.append(a);
        items.push({ el, a });
      });
    }
    shell.classList.toggle('has-toc', items.length >= 3);
    if (!raf) raf = requestAnimationFrame(spy);
  }
  onAfterGo(build);
  wide.addEventListener('change', build);
  document.addEventListener('toc:refresh', build);

  const desk = matchMedia('(min-width:861px)');
  let fitRaf = 0;
  function fit() {
    fitRaf = 0;
    let height = '';
    if (desk.matches) {
      const top = Math.max(10, shell.getBoundingClientRect().top);
      height = Math.max(160, innerHeight - top - 10) + 'px';
    } else if (side.classList.contains('open')) {
      const vh = window.visualViewport ? visualViewport.height : innerHeight,
        top = Math.max(0, side.getBoundingClientRect().top);
      height = Math.max(160, vh - top - 8) + 'px';
    }
    if (side.style.maxHeight !== height) side.style.maxHeight = height;
    if (wide.matches && toc.style.maxHeight !== height) toc.style.maxHeight = height;
  }
  const qFit = () => {
    if (!fitRaf) fitRaf = requestAnimationFrame(fit);
  };
  addEventListener('scroll', qFit, { passive: true });
  addEventListener('resize', qFit);
  new MutationObserver(qFit).observe(side, { attributes: true, attributeFilter: ['class'] });
  if (window.visualViewport) visualViewport.addEventListener('resize', qFit);
  onAfterGo(qFit);
  fit();
})();

;

/* ===== js/profile.js ===== */
/* ---------- 探員個人資料表（人事登錄卡・三連擊隱藏層） ---------- */
(function () {
  const rd = (w) => '<span class="rd" style="width:' + w + 'em" aria-label="已遮蔽"></span>';
  const F1 = [
    ['姓名', '□□□'],
    ['行動代號', '特工'],
    ['性別', '男'],
    ['年齡', '27'],
  ];
  const F2 = [
    ['出生年月日', rd(6.5)],
    ['到職年月日', rd(6.5)],
    ['聯絡電話', rd(7.5)],
    ['血型', 'O 型'],
    ['身高', '183 公分'],
    ['體重', '78 公斤'],
    ['婚姻狀態', '未婚'],
    ['所屬部門', 'LAY'],
    [
      '職務',
      '部隊代號「回收站」的一員<small class="sub">該部隊主要負責對流浪者與友善實體進行搜救和保護</small>',
    ],
    ['隸屬組織', 'M.E.G.CN'],
    ['目前狀態', '在職'],
  ];
  const row = ([k, v]) =>
    '<dt>' +
    k +
    '</dt><dd>' +
    (v === 'LAY'
      ? '<span class="lay" role="button" tabindex="0" aria-pressed="false"><span class="l0">「軍犬」｜快速反應部隊</span><span class="l1">康幕委員會<small>成員身分不對外公開</small></span></span>'
      : v) +
    '</dd>';
  let dlg,
    ck = 0,
    tm;
  function hit() {
    const l = dlg.querySelector('.lay');
    if (l.classList.contains('on')) {
      tg();
      return;
    }
    clearTimeout(tm);
    if (++ck >= 3) {
      ck = 0;
      tg();
    } else tm = setTimeout(() => (ck = 0), 1200);
  }
  function tg(off) {
    const l = dlg.querySelector('.lay'),
      on = off ? false : !l.classList.contains('on');
    if (on) {
      obsMark('sawCalm', true);
      SFX.layerReveal();
    } else if (!off) SFX.page();
    l.classList.toggle('on', on);
    l.classList.toggle('wipe', !off);
    l.setAttribute('aria-pressed', on);
    dlg.classList.toggle('deep', on);
    dlg.querySelector('#pfL').textContent =
      '閱覽範圍　' + (on ? '「引薦者」限定' : 'M.E.G.CN 內部');
  }
  function mk() {
    dlg = document.createElement('dialog');
    dlg.id = 'prof';
    dlg.setAttribute('aria-label', '探員個人資料表');
    dlg.tabIndex = -1;
    dlg.innerHTML =
      '<div class="pf-h"><span>M.E.G.CN　人事登錄表</span><span id="pfL">閱覽範圍　M.E.G.CN 內部</span></div><div class="pf-b"><div class="pf-top"><div class="pf-ph">照片<br>已隱去</div><dl class="pf">' +
      F1.map(row).join('') +
      '</dl></div><dl class="pf">' +
      F2.map(row).join('') +
      '</dl></div><div class="pf-st">The Calm Committee</div><div class="pf-f"><span>部分欄位依規定已遮蔽</span><button id="pfX">關閉</button></div>';
    document.body.append(dlg);
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.id === 'pfX') dlg.close();
      else if (e.target.closest('.lay')) hit();
    });
    dlg.addEventListener('keydown', (e) => {
      if (e.target.closest && e.target.closest('.lay') && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        hit();
      }
    });
    dlg.addEventListener('close', () => {
      ck = 0;
      tg(true);
    });
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('[data-prof]')) {
      if (!dlg) mk();
      SFX.folderDraw();
      dlg.showModal();
      dlg.focus();
    }
  });
})();

;

/* ===== js/history.js ===== */
/* ---------- 停留觀察、麵包屑與跨頁返回歷史 ---------- */
(function () {
  const SK = 'lv616_seen_v1';
  let seen = {};
  try {
    seen = JSON.parse(localStorage.getItem(SK) || '{}') || {};
  } catch (_) {}
  const save = () => {
    try {
      localStorage.setItem(SK, JSON.stringify(seen));
    } catch (_) {}
  };
  let sw = [],
    swCool = 0,
    prev = null,
    dwell = 0,
    dwellMs = 0,
    dwellFired = false,
    timer = null;
  let pendingRemark;
  onBeforeGo(() => clearTimeout(pendingRemark));
  const say = (t, ms) =>
    (pendingRemark = setTimeout(() => {
      if (!document.hidden) toast(t);
    }, ms || 900));
  const limitFor = (n) => Math.round(Math.min(300, Math.max(50, (n / 6) * 1.6))) * 1000;
  function arm() {
    clearInterval(timer);
    dwellMs = 0;
    dwellFired = false;
    const m = $('#main'),
      n = m ? m.textContent.replace(/\s+/g, '').length : 0;
    dwell = limitFor(n);
    timer = setInterval(() => {
      const app = $('#app');
      if (!app || app.style.display !== 'block' || document.hidden || $('dialog[open]')) return;
      dwellMs += 1000;
      if (!dwellFired && dwellMs >= dwell) {
        dwellFired = true;
        toast('還沒看完嗎？');
      }
    }, 1000);
  }
  onEnterApp(() => {
    dwellMs = 0;
  });
  onAfterGo(({ to }) => {
    if (to && to !== prev) {
      if (to === 'unf' && !seen.unf) {
        seen.unf = 1;
        save();
        say('你找到這裡了。', 1100);
      }
      if (prev !== null) {
        const n = Date.now();
        sw.push(n);
        if (sw.length > 6) sw.shift();
        if (sw.length === 6 && (sw[5] - sw[0]) / 5 <= 5000 && n > swCool) {
          swCool = n + 60000;
          sw = [];
          say('你在找什麼？', 1300);
        }
      }
    }
    prev = to;
    arm();
  });

  /* 麵包屑 */
  onAfterGo(({ to }) => {
    const m = $('#main');
    if (!m || !P[to]) return;
    m.querySelectorAll('.crumb').forEach((e) => e.remove());
    if (to === 'home') return;
    const g = GR.find(([, ids]) => ids.includes(to)),
      gn = g ? g[0].slice(5) : to === 'search' ? '檢索' : '',
      lk = P[to].l > clr;
    const h =
      '<nav class="crumb" aria-label="目前位置"><a href="#" data-crumb="home">M.E.G.CN</a><i>/</i><span>' +
      gn +
      '</span><i>/</i><b>' +
      (lk ? LOCK_ICON : '') +
      P[to].n +
      '</b></nav>';
    m.insertAdjacentHTML('afterbegin', h);
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('[data-crumb]');
    if (a) {
      e.preventDefault();
      SFX.uiTick();
      go('home');
    }
  });

  /* 跳轉歷史返回膠囊 */
  const MAX = 20,
    stack = [];
  let flag = false,
    returning = false,
    pill = null;
  const snap = () => ({ id: cur, y: scrollY, o: $$('#main details').map((d) => d.open) });
  const ttl = (id) => (P[id] && P[id].n) || id;
  function ensure() {
    if (pill) return pill;
    pill = document.createElement('button');
    pill.id = 'bkpill';
    pill.type = 'button';
    pill.hidden = true;
    pill.onclick = () => {
      SFX.uiTick();
      try {
        if (history.state && history.state.lvBack != null) {
          history.back();
          return;
        }
      } catch (_) {}
      doBack();
    };
    document.body.append(pill);
    return pill;
  }
  function render() {
    const p = ensure();
    if (!stack.length) {
      p.hidden = true;
      return;
    }
    const s = stack[stack.length - 1];
    p.hidden = false;
    p.textContent = '';
    p.innerHTML =
      '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4 3 9l5 5"/><path d="M3 9h9a5 5 0 0 1 5 5v1"/></svg>';
    const l = document.createElement('span');
    l.className = 'bk-l';
    l.textContent = '返回';
    const n = document.createElement('span');
    n.className = 'bk-n';
    n.textContent = ttl(s.id);
    p.append(l, n);
    p.setAttribute('aria-label', '返回上一頁：' + ttl(s.id));
  }
  function doBack() {
    const s = stack.pop();
    if (!s) {
      render();
      return;
    }
    returning = true;
    try {
      go(s.id);
    } finally {
      returning = false;
    }
    const fix = () => {
      const ds = $$('#main details');
      if (ds.length === s.o.length)
        ds.forEach((d, i) => {
          if (d.open !== s.o[i]) d.open = s.o[i];
        });
      scrollTo({ top: s.y, behavior: 'instant' });
    };
    fix();

    render();
  }
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest && e.target.closest('a[data-go]'),
        b = e.target.closest && e.target.closest('button[onclick*="go("]');
      const t = a
        ? a.dataset.go
        : b
          ? (b.getAttribute('onclick').match(/go\('(\w+)'\)/) || [])[1]
          : null;
      if (!t || t === cur || !P[t]) return;
      stack.push(snap());
      if (stack.length > MAX) stack.shift();
      flag = true;
      setTimeout(() => {
        flag = false;
      }, 0);
      try {
        history.pushState({ lvBack: stack.length }, '');
      } catch (_) {}
    },
    true,
  );
  onBeforeGo(() => {
    const link = flag;
    flag = false;
    if (!link && !returning) stack.length = 0;
  });
  onAfterGo(render);
  addEventListener('popstate', () => {
    if (stack.length) doBack();
  });
})();

;

/* ===== js/notebook.js ===== */
/* ===== 筆記本第一頁：同一個稱呼被反覆寫下（共二十四次，兩次劃掉，最後一個只寫了一半）===== */
function openNotebook() {
  let d = document.getElementById('nbk');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'nbk';
    d.setAttribute('aria-label', '筆記本第一頁');
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const R = [
      [0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0],
      [1, 1, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0],
      [0, 0],
    ];
    const thoughts = [
      ['他們叫他特工。', '我也記下了這兩個字。'],
      ['筆畫不多。', '橫豎老是對不齊。'],
      ['今天來過。', '出門前又回頭看了一眼門框。'],
      ['坐了七分鐘。', '比上次短三分鐘。'],
      ['今天身上沒有血味。', '地毯不用重擦。'],
      ['他說外面有事。', '我沒問是什麼事。'],
      ['去了別的樓層。', '右手邊的門沒鎖。'],
      ['他又繞路經過。', '這次不是我叫的。'],
      ['他笑起來的時候，燈管聲都被蓋掉了。', '聲音很大。'],
      ['他沒翻過這一頁。', '也好。'],
      ['寫錯了。這不是他原本的名字。', '但紙上只寫得出這兩個字。'],
      ['寫太歪了。', '算了，太整齊他反而覺得怪。'],
      ['門這次沒藏。', '他出門走得比上次快。'],
      ['今天沒來。', '這裡沒有日期，只好空著。'],
      ['外面很安靜。', '多半又在別層帶人找路。'],
      ['靠著椅背睡著了。', '呼吸慢下來之後，我把燈調暗了一點。'],
      ['他記得我。', '不用每次見面都確認。'],
      ['鞋跟敲地的節奏很好認。', '隔兩間房就聽得出來。'],
      ['特工。', '不是原本那幾個音，但叫了會回頭。'],
      ['又寫了一遍。', '寫滿一頁比較好記。'],
      ['沒問他下次什麼時候來。', '問了他會笑著岔開。'],
      ['門還留著。', '右邊那扇，推開就行。'],
      ['看他走進走廊盡頭。', '這次沒有把走廊拉長。'],
    ];
    let n = 0,
      h = '';
    R.forEach((row, ri) => {
      h += '<div class="nr">';
      row.forEach((f) => {
        const idx = n++,
          rot = (rnd() * 5 - 2.5).toFixed(2),
          sc = (0.94 + rnd() * 0.3).toFixed(2),
          dx = (rnd() * 10 - 5).toFixed(1),
          dy = (rnd() * 3 - 1.5).toFixed(1),
          o = (0.96 - idx * 0.024).toFixed(2);
        h +=
          '<button type="button" class="nw' +
          (f ? ' x' : '') +
          '" aria-label="查看這處字跡的心聲" data-thought="' +
          idx +
          '" style="--r:' +
          rot +
          'deg;--s:' +
          sc +
          ';--dx:' +
          dx +
          'px;--dy:' +
          dy +
          'px;--o:' +
          o +
          ';--d:' +
          (idx * 0.07).toFixed(2) +
          's">特工</button>';
      });
      h += '</div>';
    });
    h +=
      '<div class="nr"><button type="button" class="nw part" aria-label="查看未寫完字跡的心聲" data-thought="partial" style="--r:-3deg;--s:1;--dx:2px;--dy:0px;--o:.38;--d:' +
      (n * 0.07 + 0.1).toFixed(2) +
      's">特<i></i></button></div>';
    d.innerHTML =
      '<div class="nb-pg"><button type="button" class="nb-x" aria-label="合上">合上</button><div class="nb-rows">' +
      h +
      '</div><p class="nb-thought" aria-live="polite"></p><span class="nb-no">1</span></div>';
    const thoughtBox = d.querySelector('.nb-thought'),
      steps = {};
    d._reset = () => {
      thoughtBox.textContent = '';
      Object.keys(steps).forEach((k) => delete steps[k]);
    };
    d.querySelectorAll('.nw').forEach((b) =>
      b.addEventListener('click', () => {
        SFX.pen();
        if (b.dataset.thought === 'partial') {
          thoughtBox.textContent = '特……\n（墨跡停在這裡。門外傳來了腳步聲。）';
          return;
        }
        const idx = Number(b.dataset.thought),
          pair = thoughts[idx];
        steps[idx] = (steps[idx] || 0) % pair.length;
        thoughtBox.textContent = pair[steps[idx]++];
      }),
    );
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('.nb-x')) {
        SFX.noteClose();
        d.close();
      }
    });
    document.body.append(d);
  }
  obsMark('openedNbk', true);
  SFX.page();
  if (d._reset) d._reset();
  d.showModal();
  d.querySelector('.nb-pg').scrollTop = 0;
}

;

/* ===== js/anomalies.js ===== */
/* ---------- 盲點微變（視線離開／再次開啟後的介面異常） ---------- */
(function () {
  let rulesVisit = 0,
    ex08Opens = 0,
    i02Seen = false,
    io = null;
  const clearIO = () => {
    if (io) {
      io.disconnect();
      io = null;
    }
  };
  onBeforeGo(clearIO);
  onAfterGo(({ to, allowed }) => {
    clearIO();
    if (!allowed) return;
    const m = $('#main');
    if (!m) return;

    /* U-001：房間規則頁末端多出一行字，再次開啟時已不在原位 */
    if (to === 'rules') {
      rulesVisit++;
      const p = document.createElement('p');
      p.className = 'it u001-drift';
      p.textContent = '他們把規則寫得很整齊。';
      const nxtEl = m.querySelector('.nxt,.rel');
      const readH = $('#rules-reading');
      const abortH = $('#rules-abort');
      if (rulesVisit % 3 === 1) {
        nxtEl ? nxtEl.before(p) : m.append(p);
      } else if (rulesVisit % 3 === 2 && readH) {
        readH.before(p);
      } else if (rulesVisit % 3 === 0 && abortH) {
        abortH.before(p);
      }
      if (p.isConnected && 'IntersectionObserver' in window) {
        let seen = false,
          shifted = false;
        io = new IntersectionObserver(
          (es) => {
            for (const e of es) {
              if (e.isIntersecting) seen = true;
              else if (seen && !shifted) {
                shifted = true;
                const target = readH || abortH;
                if (target && target.isConnected) {
                  target.after(p);
                  SFX.pen();
                }
                clearIO();
              }
            }
          },
          { threshold: 0.2 },
        );
        io.observe(p);
      }
    }

    /* EX-08：視線離開再回看，或收合後重開時，時間與截圖細節微微錯位 */
    if (to === 'exp') {
      const ex = $('#ex-08');
      if (ex) {
        let shifted = false,
          inView = false,
          seenOpen = false,
          leftAfterSeen = false;
        const applyShift = () => {
          if (shifted) return;
          shifted = true;
          SFX.clockBackTick();
          const w = document.createTreeWalker(ex, NodeFilter.SHOW_TEXT);
          let nd;
          while ((nd = w.nextNode())) {
            if (nd.nodeValue.includes('72:00:00')) {
              nd.nodeValue = nd.nodeValue.replace('72:00:00', '71:59:59');
              break;
            }
          }
          if (!ex.querySelector('.u08-echo')) {
            const s = document.createElement('p');
            s.className = 'note u08-echo';
            s.innerHTML =
              '〔檢視紀錄比對異常：此檔案先前快取顯示之倒數讀數與現行版本相差一秒。<span class="it">（第一小時就在了。）</span>〕';
            ex.append(s);
          }
        };
        ex.addEventListener('toggle', () => {
          if (!ex.open) return;
          const r = ex.getBoundingClientRect();
          if (inView || (r.bottom > 0 && r.top < innerHeight)) seenOpen = true;
          if (++ex08Opens >= 2) applyShift();
        });
        if ('IntersectionObserver' in window) {
          io = new IntersectionObserver(
            (es) => {
              for (const e of es) {
                inView = e.isIntersecting;
                if (e.isIntersecting) {
                  if (leftAfterSeen && ex.open) {
                    applyShift();
                    clearIO();
                  } else if (ex.open) seenOpen = true;
                } else if (seenOpen) {
                  leftAfterSeen = true;
                }
              }
            },
            { threshold: 0.15 },
          );
          io.observe(ex);
        }
      }
    }

    /* U-003：I-02 空白紀錄器初次展開時殘留一句話，收合重開即恢復空白 */
    if (to === 'anom') {
      const i02 = $('#i-02');
      if (i02 && !i02Seen) {
        let added = null;
        i02.addEventListener('toggle', () => {
          if (i02.open && !i02Seen && !added) {
            added = document.createElement('span');
            added.className = 'it';
            added.style.cssText = 'display:block;margin-top:.45em;opacity:.76';
            added.textContent = '「我也想錄下來。」';
            i02.append(added);
            SFX.tapeEngage();
          } else if (!i02.open && added) {
            added.remove();
            added = null;
            i02Seen = true;
          }
        });
      }
    }
  });
})();

;

/* ===== js/main.js ===== */
/* ---------- 全部模組註冊完畢後再進行初始渲染 ---------- */
syncDarkClass();
syncEyes();
go('home');
window.__lv616Ready = true;

;
