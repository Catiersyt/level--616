/* ---------- 互動層：停留觀察、能力互動、設定彩蛋、暗色微光、手寫整理、註釋 ---------- */
const LORE = [
  [
    '白日之影',
    '房間沒有光源，也沒有影子。唯一的影子，就是它。據說這是最早一批探索者替它取名的理由。（未證實）',
    1,
  ],
  ['盲區', '最早的口述裡，這裡叫「考場」。有人說在牆上看過代表自己的號碼。', 1],
  [
    '紀錄器',
    '有探索者把紀錄器帶出了房間。它在走廊上自己錄了十秒：內容是腳步聲，數起來有兩個人。',
    1,
    'anom',
  ],
  ['負數', '早期的計時器是往下數的。改成往上數，是出口變多以後的事。', 1, 'anom'],
  [
    '玻璃窗',
    '有人隔著窗，對裡面的自己揮手。窗內的人沒有回應，但他身後的椅子，轉了過來。',
    1,
    'anom',
  ],
  ['門框', '看得見門框的人都說，框內側的牆紙花紋，是自己小時候住過的家。', 1, 'anom'],
  [
    '門鎖',
    '鑰匙的齒紋，每個人數出來的數目都不同。離開房間後，沒有人記得它是怎麼到手的。',
    1,
    'anom',
  ],
  ['七項', '「七」是探索者們摸索數出來的。', 1],
  ['Level 995', '因果之地遊樂園的旋轉木馬音樂，只在有人被送去的時候響起。', 1],
  ['實驗中止', '中止的瞬間，所有人都聽見同一個很小的聲音，像有人把筆放下。', 1],
  ['白色立方體', '牆面的白色，每個人看見的色溫都不同。它似乎在配合進入者。', 1],
  ['沒有腳印', '重複開門的人說，那些房間的地板，其實有過腳印，是被擦掉的，不是本來就沒有。', 1],
  ['還能繼續嗎', '最早的時候，它的語氣不像問話。', 2],
  ['長柄', '鐮刃上細小的缺口，多半是替人擋下不該硬接的東西時留下的。', 2],
  [
    '原始姓名',
    '姓名被取走時，他只覺得後背一陣發燙。直到過了幾天有人喊他，他才意識到自己已經想不起那個音節。',
    3,
  ],
];
const TD = {
  home: [['乾淨', '（擦過，兩次）']],
  rules: [['通常不存在明確正解', '（人類通常先看左邊）']],
  shade: [['一般流浪者', '來訪的人', 1]],
  base: [['物資點可能在無預警下遭隔離', '（拿走的東西，放在別處了）']],
  exp: [['約六分鐘後右側出現門', '（為什麼是六）']],
  f2: [['未補充細節', '（是藏起來的意思？）']],
  inc: [['所有實驗暫停，房間停止崩解', '（捧著了，不會掉）']],
};
let seenSh = false;
try {
  seenSh = localStorage.getItem('lv616_seenSh') === '1';
} catch (_) {}
function tidy(id) {
  if (!seenSh || !P[id] || P[id].l > clr || (!TD[id] && P[id].l < 3)) return;
  const root = $('#main');
  if (!root || root.querySelector('.it.td')) return;
  const EX =
    'summary,h1,h2,h3,h4,a,button,.q,.meta,.fx,.it,.tools,.rel,.nm,.keep,[data-k],#lore,.stamp,.red';
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
    ns = [];
  while (w.nextNode()) ns.push(w.currentNode);
  const put = (a, b, rep) => {
    for (const n of ns) {
      if (!n.isConnected) continue;
      const i = n.nodeValue.indexOf(a);
      if (i < 0 || !n.parentElement || n.parentElement.closest(EX)) continue;
      const mid = n.splitText(i),
        aft = mid.splitText(a.length),
        sp = document.createElement('span');
      sp.className = 'it td';
      sp.textContent = b;
      if (rep) {
        sp.title = '原文：' + a;
        mid.replaceWith(sp);
      } else mid.after(sp);
      ns.splice(ns.indexOf(n) + 1, 0, aft);
      return true;
    }
    return false;
  };
  for (const [a, b, r] of TD[id] || []) put(a, b, r);
  if (P[id].l >= 3 && !root.querySelector('p.it.end')) {
    const e = document.createElement('p');
    e.className = 'it end';
    e.textContent = '放好了。';
    root.append(e);
  }
}
function glowTag() {
  syncDarkClass();
  $$('#main .gl').forEach((e) => {
    if (e.classList.contains('lw')) {
      e.replaceWith(document.createTextNode(e.textContent));
    } else e.classList.remove('gl');
  });
  const m = $('#main');
  if (!m || !P[cur] || P[cur].l > clr || ['rec', 'talk', 'coll', 'search'].includes(cur)) return;
  if (cur == 'shade') {
    $$('.meta div,.rt tr', m).forEach((c) => {
      const i = c.querySelector('i,th');
      if (i && i.textContent == '暱稱') c.classList.add('gl');
    });
    $$('tr[data-fx] b', m).forEach((b) => b.classList.add('gl'));
  }
  $$('summary', m).forEach((sm) => {
    const t = sm.textContent.trim();
    if (t.startsWith('I-03') || t.startsWith('I-04')) sm.classList.add('gl');
  });
  const SKIP = 'a,summary,h1,h2,h3,h4,button,.q,.it,.tools,.nm,.keep,[data-k],.gl,#lore,.fx';
  const w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT),
    nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  const cand = {};
  const terms = LORE.filter(([, , min, pg]) => clr >= min && (!pg || pg === cur));
  for (const n of nodes) {
    const p = n.parentElement;
    if (!p) continue;
    for (const [k] of terms) {
      let i = n.nodeValue.indexOf(k);
      if (i >= 0 && p.closest(SKIP)) break;
      while (i >= 0) {
        (cand[k] = cand[k] || []).push([n, i, k.length]);
        i = n.nodeValue.indexOf(k, i + 1);
      }
    }
  }
  const by = new Map();
  for (const k in cand) {
    const c = cand[k][(Math.random() * cand[k].length) | 0];
    if (!by.has(c[0])) by.set(c[0], []);
    by.get(c[0]).push(c);
  }
  for (const [n, list] of by) {
    list.sort((a, b) => b[1] - a[1]);
    let lim = Infinity;
    for (const [, i, len] of list) {
      if (i + len > lim) continue;
      lim = i;
      const a = n.splitText(i);
      a.splitText(len);
      const sp = document.createElement('span');
      sp.className = 'gl lw';
      sp.style.animationDelay = (-Math.random() * 5).toFixed(1) + 's';
      a.replaceWith(sp);
      sp.append(a);
    }
  }
}

(function () {
  const held = () =>
    !!$('dialog[open]') ||
    !!document.querySelector('input:focus,textarea:focus,[contenteditable=true]:focus');
  let last = Date.now(),
    idleN = 0;
  ['mousemove', 'keydown', 'scroll', 'touchstart', 'click'].forEach((x) =>
    addEventListener(
      x,
      () => {
        last = Date.now();
        idleN = 0;
      },
      { passive: true },
    ),
  );
  const IDLE = [
    '停下來了？你停住的時候，呼吸會比較輕。',
    '很久沒有動。牆也是。',
    '還能繼續嗎？這裡允許停止。',
  ];
  setInterval(() => {
    const app = $('#app');
    if (
      !app ||
      app.style.display != 'block' ||
      document.hidden ||
      held() ||
      cur == 'rec' ||
      cur == 'talk'
    )
      return;
    if (Date.now() - last > 75000) {
      SFX.shadeChime();
      toast(IDLE[idleN++ % IDLE.length]);
      last = Date.now();
    }
  }, 5000);
  const SQ = {
    出口: '出口在你右手邊。',
    你是誰: '我是這裡的。',
    還能繼續嗎: '不想的話，可以停下來。',
    救命: '我在。你可以先坐下。',
    門: '門沒有鎖。',
    杏仁水: '……背包深處，有人留了一瓶。',
    特工: '他今天沒有來，椅子有幫他留著。',
    探員: '他今天沒有來，椅子有幫他留著。',
    那位探員: '他今天沒有來，椅子有幫他留著。',
  };
  const checkSQ = (raw) => {
    const v = String(raw || '').trim();
    if (SQ[v]) {
      SFX.shadeChime();
      toast(SQ[v]);
    }
  };
  window._checkSQ = checkSQ;
  $('#sq').addEventListener('input', (e) => checkSQ(e.target.value));

  let effectGeneration = 0;
  const effectTimers = new Set();
  function later(callback, delay) {
    const timer = setTimeout(() => {
      effectTimers.delete(timer);
      callback();
    }, delay);
    effectTimers.add(timer);
  }
  onBeforeGo(() => {
    effectGeneration++;
    for (const timer of effectTimers) clearTimeout(timer);
    effectTimers.clear();
    $$('.transient-shadow,.transient-echo').forEach((el) => el.remove());
    document.body.classList.remove('dim');
    $('#main').classList.remove('pulse');
  });
  const echoFx = () => {
    ['……緊張？', '……你在嗎？', '……這邊。'].forEach((t, i) => {
      const e = document.createElement('div');
      e.textContent = t;
      e.style.cssText =
        'position:fixed;z-index:60;pointer-events:none;font-size:.9rem;color:var(--mut);opacity:0;transition:opacity .6s;left:' +
        (6 + Math.random() * 78) +
        '%;top:' +
        (10 + Math.random() * 75) +
        '%';
      e.classList.add('transient-echo');
      document.body.append(e);
      later(() => (e.style.opacity = 0.7), i * 260);
      later(
        () => {
          e.style.opacity = 0;
          later(() => e.remove(), 700);
        },
        1500 + i * 260,
      );
    });
  };
  const SHFX = {
    陰影顯現: () => {
      SFX.shadowWhoosh();
      shadowBlob();
      toast('某處的陰影動了一下。');
    },
    通訊干涉: (li) => {
      SFX.staticBurst(0.75, 0.045);
      motion.play(
        li,
        [{ opacity: 1 }, { opacity: 0.15 }, { opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }],
        { duration: 750 },
      );
      toast('（對講機雜音）……這邊。');
    },
    資訊接觸: (li) => {
      SFX.dataScan();
      li.classList.add('scan');
      later(() => li.classList.remove('scan'), 1500);
      toast('正在讀取：後室論壇。已讀取 ███ 則。');
    },
    聲音模仿: (li) => {
      SFX.echoWhisp();
      echoFx();
      toast('「你是不是有點緊張？」它學得很像你的語氣。');
    },
    空間干涉: (li) => {
      SFX.corridorShift();
      li.classList.add('stretch');
      later(() => li.classList.remove('stretch'), 1600);
      toast('走廊變長了。你還在原地。');
    },
    環境調整: () => {
      SFX.lightSwitch(true);
      document.body.classList.add('dim');
      later(() => document.body.classList.remove('dim'), 1800);
      toast('亮度被調低了一些。');
    },
    遠距察覺: (li) => {
      SFX.gazePing();
      li.classList.add('gz');
      later(() => li.classList.remove('gz'), 2600);
      toast('它看見了你此刻停留的這一行。');
    },
    共生維持: () => {
      SFX.heartbeat();
      const m = $('#main');
      m.classList.add('pulse');
      later(() => m.classList.remove('pulse'), 1800);
      toast('樓層與它，是同一個節奏。');
    },
    靈魂干涉: (li) => {
      SFX.soulPull();
      li.classList.add('ghost');
      later(() => li.classList.remove('ghost'), 1500);
      toast('身體跟自己，好像不太連得起來。');
    },
    形態變化: async () => {
      SFX.shadowWhoosh();
      const generation = ++effectGeneration;
      for (const s of [
        '無固定輪廓的黑色陰影……',
        '聚合成近似人形……',
        '輪廓不穩定，看不清五官……',
        '散開了。',
      ]) {
        if (generation !== effectGeneration) return;
        toast(s);
        await wait(950);
      }
    },
  };
  document.addEventListener('click', (e) => {
    if (cur != 'shade' || !$('#main').contains(e.target)) return;
    const li = e.target.closest('li,tr[data-fx]');
    if (!li) return;
    const b = li.querySelector('b'),
      f = b && SHFX[b.textContent.trim()];
    if (f) f(li);
  });
  onAfterGo(({ to, allowed }) => {
    if (to === 'shade' && allowed)
      $$('#main li,#main tr[data-fx]').forEach((li) => {
        const b = li.querySelector('b');
        if (b && SHFX[b.textContent.trim()]) {
          li.tabIndex = 0;
          li.setAttribute('role', 'button');
          li.setAttribute('aria-label', '互動能力：' + b.textContent.trim());
        }
      });
  });
  document.addEventListener('keydown', (e) => {
    if (cur !== 'shade' || (e.key !== 'Enter' && e.key !== ' ')) return;
    const li = e.target.closest('#main li[role="button"],#main tr[role="button"]');
    if (!li) return;
    e.preventDefault();
    const b = li.querySelector('b'),
      f = b && SHFX[b.textContent.trim()];
    if (f) f(li);
  });

  function loreShow(t) {
    SFX.shadeChime();
    let e = $('#lore');
    if (!e) {
      e = document.createElement('div');
      e.id = 'lore';
      e.onclick = () => e.classList.remove('on');
      e.classList.add('transient-echo');
      document.body.append(e);
    }
    if (hideShade(cur)) t = t.replace(/Shade/g, '白日之影');
    if (P[cur] && P[cur].l == 1 && !['talk', 'coll'].includes(cur))
      t = t.replace(/特工/g, '某探員');
    e.textContent = t;
    const sg = document.createElement('span');
    sg.className = 'it';
    sg.textContent = '——整理';
    e.append(sg);
    e.classList.add('on');
    clearTimeout(e._t);
    e._t = setTimeout(() => e.classList.remove('on'), 6500);
  }
  function caret(x, y) {
    let n, o;
    if (document.caretRangeFromPoint) {
      const r = document.caretRangeFromPoint(x, y);
      if (r) {
        n = r.startContainer;
        o = r.startOffset;
      }
    } else if (document.caretPositionFromPoint) {
      const p = document.caretPositionFromPoint(x, y);
      if (p) {
        n = p.offsetNode;
        o = p.offset;
      }
    }
    return n && n.nodeType == 3 ? [n, o] : null;
  }
  document.addEventListener('click', (e) => {
    const m = $('#main');
    if (
      !m ||
      cur === 'search' ||
      !m.contains(e.target) ||
      e.target.closest('summary,a,button,input,.fx,#lore')
    )
      return;
    if (String(getSelection()).length) return;
    const c = caret(e.clientX, e.clientY);
    if (!c) return;
    const [n, o] = c,
      v = n.nodeValue;
    for (const [k, t, min, pgid] of LORE) {
      if (clr < min || (pgid && pgid != cur)) continue;
      let i = v.indexOf(k);
      while (i >= 0) {
        if (o >= i - 1 && o <= i + k.length + 1) {
          loreShow(t);
          return;
        }
        i = v.indexOf(k, i + 1);
      }
    }
  });
  $('h1').addEventListener('click', (e) => {
    if (e.target.id != 'redh' && $('#app').style.display == 'block')
      loreShow('最早的口述裡，這裡叫「考場」。有人說在牆上看過代表自己的號碼。');
  });

  onBeforeGo(({ from, to }) => {
    if (from === 'shade' && to !== 'shade' && !seenSh) {
      seenSh = true;
      try {
        localStorage.setItem('lv616_seenSh', '1');
      } catch (_) {}
    }
  });
  try {
    console.log(
      '%c整理中……\n你翻到了牆的後面。那裡沒有東西。',
      'font-family:serif;font-size:14px;color:#a899e0',
    );
  } catch (_) {}

  /* 註釋彈出卡 */
  let card = null,
    src = null;
  const hide = () => {
    if (card) {
      card.remove();
      card = null;
      src = null;
    }
  };
  onBeforeGo(hide);
  document.addEventListener('click', (e) => {
    const f = e.target.closest('sup.fn');
    if (!f || !$('#main').contains(f)) {
      if (card && !e.target.closest('#fncard')) hide();
      return;
    }
    if (src === f) {
      SFX.uiTick();
      hide();
      return;
    }
    SFX.uiTick();
    hide();
    const n = parseInt(f.textContent.replace(/\D/g, ''), 10),
      bs = $$('#main .fnb');
    const box =
      bs.find((b) => f.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ||
      bs[bs.length - 1];
    if (!box) return;
    const li = box.querySelectorAll('ol>li')[n - 1];
    if (!li) return;
    card = document.createElement('div');
    card.id = 'fncard';
    card.innerHTML = '<b>註釋 ' + n + '</b>' + li.innerHTML;
    src = f;
    document.body.append(card);
    const r = f.getBoundingClientRect(),
      w = card.offsetWidth,
      x = Math.max(8, Math.min(innerWidth - w - 8, r.left + scrollX - w / 2 + r.width / 2));
    card.style.left = x + 'px';
    card.style.top = r.bottom + scrollY + 8 + 'px';
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
})();
