/* ---------- 內文交叉連結跳轉 ---------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-go],a[data-j]');
  if (!a) return;
  e.preventDefault();
  const scrollTarget = (el) => {
    if (!el) return;
    if (el.hidden) {
      const allBtn = $('#main .exp-bar [data-exf="all"]');
      if (allBtn) allBtn.click();
      else el.hidden = false;
    }
    for (let n = el; n && n.id != 'main'; n = n.parentElement)
      if (n.tagName == 'DETAILS') n.open = true;
    el.scrollIntoView({ behavior: motion.scroll(), block: 'start' });
  };
  if (a.dataset.go) {
    if (P[a.dataset.go] && P[a.dataset.go].l <= clr) SFX.uiTick();
    go(a.dataset.go);
    const r = a.dataset.rec;
    const jj =
      a.dataset.j ||
      (
        (a.textContent.trim().match(/^(EX-\d\d|I-0\d|S-0\d|FD-0\d|U-00\d)$/) || [])[1] || ''
      ).toLowerCase();
    if (jj && !r) scrollTarget(document.getElementById(jj));
    if (r && P[a.dataset.go].l <= clr)
      scrollTarget($$('#main [data-rid]').find((el) => el.dataset.rid === r));
  } else scrollTarget(document.getElementById(a.dataset.j));
});

/* ---------- 基礎頁面彩蛋與主題切換 ---------- */
function egg(id, msg) {
  toast(msg);
}
function shadowBlob() {
  const d = document.createElement('div');
  d.style.cssText =
    'position:fixed;z-index:60;width:54px;height:54px;border-radius:50%;filter:blur(7px);cursor:pointer;transition:opacity 1.2s;opacity:0;left:' +
    (8 + Math.random() * 80) +
    '%;top:' +
    (12 + Math.random() * 70) +
    '%;background:' +
    (isDk() ? 'rgba(255,255,255,.28)' : 'rgba(20,20,20,.6)');
  d.className = 'transient-shadow';
  document.body.append(d);
  requestAnimationFrame(() => (d.style.opacity = 1));
  d.onclick = () => {
    SFX.shadeChime();
    d.remove();
    egg('shadow2', '你找到我了。');
  };
  setTimeout(() => {
    d.style.opacity = 0;
    setTimeout(() => d.remove(), 1300);
  }, 4500);
}
function clockEgg(d) {
  if (d.dataset.c) return;
  d.dataset.c = 1;
  const sp = document.createElement('div');
  sp.className = 'note';
  sp.style.fontVariantNumeric = 'tabular-nums';
  d.append(sp);
  let n = 0;
  const iv = setInterval(() => {
    if (!d.isConnected) {
      clearInterval(iv);
      return;
    }
    n++;
    SFX.tick(n >= 7);
    sp.textContent = '計時器：-' + n + (n == 7 ? '　（它在數你停留了多久。）' : '');
    if (n >= 7) {
      clearInterval(iv);
      egg('clock', '計時器停在 -7。');
    }
  }, 700);
}
document.addEventListener('click', (e) => {
  const m = $('#main');
  if (!m || !m.contains(e.target)) return;
  const cell = e.target.closest('.meta div,.rt tr');
  if (cell && cur == 'shade') {
    const i = cell.querySelector('i,th');
    if (i && i.textContent == '暱稱') egg('nick', '它的名字，是有人替它取的。');
  }
  const sm = e.target.closest('summary');
  if (sm) {
    const t = sm.textContent.trim(),
      d = sm.parentElement;
    if (t.startsWith('I-03')) clockEgg(d);
    else if (t.startsWith('I-04')) egg('win', '窗內隊伍的動作與你一致。其中一人朝你看了一眼。');
  }
});
const sbDone = {};
addEventListener(
  'scroll',
  () => {
    if (sbDone[cur] || cur != 'exp') return;
    const h = document.documentElement;
    if (h.scrollTop + innerHeight >= h.scrollHeight - 60) {
      sbDone[cur] = 1;
      const p = document.createElement('p');
      p.className = 'it end';
      p.textContent = '他們有離開嗎？';
      $('#main').append(p);
    }
  },
  { passive: true },
);
let hc = 0;
const hitRedh = () => {
  if (++hc == 5) {
    hc = 0;
    openNotebook();
    delete $('#redh').dataset.knocks;
  } else {
    const label = $('#redh');
    label.dataset.knocks = hc;
    motion.play(label, [{ opacity: 0.45 }, { opacity: 1 }], { duration: 160 });
    SFX.redhStep(hc);
  }
};
$('#redh').onclick = hitRedh;
$('#redh').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    hitRedh();
  }
});
let tc = 0,
  tt = 0;
const WH = [
  '這邊。',
  '你為什麼來？',
  '有人不喜歡太亮的燈。我記得。',
  '還能繼續嗎？',
  '你回頭了。',
  '我會等。',
  '你又來了。',
  '你還記得出口在哪嗎？',
];
function whisper() {
  if (!isDk() || Math.random() > 0.25) return;
  $('#main').insertAdjacentHTML(
    'beforeend',
    '<p class="sh" style="opacity:.55;margin-top:40px;text-align:right">' +
      WH[(Math.random() * WH.length) | 0] +
      '</p>',
  );
}
$('#thm').onclick = () => {
  const r = document.documentElement,
    d = isDk();
  themePref = d ? 'light' : 'dark';
  r.dataset.theme = themePref;
  saveState();
  syncDarkClass();
  syncEyes();
  SFX.lightSwitch(!d);
  if (!d) obsMark('darkUsed', true);
  const n = Date.now();
  tc = n - tt < 3000 ? tc + 1 : 1;
  tt = n;
  if (!d) {
    toast('Shade：「有人不喜歡太亮的燈。我記得。」');
    whisper();
  } else toast('燈亮了。');
  if (tc >= 4) {
    tc = 0;
    obsMark('lampPlayed', true);
    SFX.flicker();
    toast('Shade：「你在玩電燈？」');
    motion.play(
      document.body,
      [{ opacity: 1 }, { opacity: 0.72 }, { opacity: 1 }, { opacity: 0.8 }, { opacity: 1 }],
      { duration: 900 },
    );
  }
};
function unlockTalk() {
  if (!found) {
    found = true;
    saveState();
    nav();
    SFX.unlockSecret();
    toast('Shade 向你開放了「非正式交流」頁。');
  }
}
onAfterGo(({ to }) => {
  if (to !== 'exp') return;
  const redaction = $('#rd');
  redaction.setAttribute('role', 'button');
  redaction.setAttribute('aria-label', '查看遮蔽內容');
  redaction.tabIndex = 0;
  redaction.addEventListener(
    'click',
    () => {
      redaction.removeAttribute('aria-label');
      redaction.removeAttribute('role');
      redaction.removeAttribute('tabindex');
    },
    { once: true },
  );
  redaction.onkeydown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      redaction.click();
    }
  };
});
