/* ---------- 導覽與權限稱呼置換 ---------- */
const GR = [
  ['01 · 正式資料', ['home', 'rules', 'space', 'base', 'anom', 'exp']],
  ['02 · 研究資料', ['shade', 'hist', 'f1', 'f2', 'appx']],
  ['03 · 機密檔案', ['fc', 'inc']],
  ['04 · 通訊與音訊', ['rec']],
  ['05 · 非正式資料', ['unf']],
  ['06 · 私人', ['coll', 'talk']],
];
const GZ = { '03': 'conf', '04': 'tape', '06': 'priv' },
  GZS = { '01': '一般', '03': '限閱', '05': '非正式', '06': '私人' };
const ZONE = {
  shade: 'doc',
  hist: 'doc',
  f1: 'doc',
  f2: 'doc',
  appx: 'doc',
  fc: 'conf',
  inc: 'conf',
  rec: 'tape',
  coll: 'priv',
  talk: 'priv',
};
const AN = (k) => (P[k].l == 1 && k != 'talk') || ['f1', 'appx', 'inc'].includes(k);
const need = () => P[cur] && cur != 'coll' && cur != 'search' && (hideShade(cur) || AN(cur));
const cv = (t, k) => {
  if (AN(k) && clr < 2) t = t.replace(/我們的特工/g, '我們的探員').replace(/特工/g, '某探員');
  if (P[k].l == 1 && clr < 3)
    t = t.replace(/(?:M\.E\.G\.(?:CN)?\s*)?康幕委員會(?:（最高管理層）)?/g, 'M.E.G.CN');
  return t;
};
const entW = (r) => {
  const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT),
    L = [];
  while (w.nextNode()) L.push(w.currentNode);
  L.forEach((n) => {
    const p = n.parentElement;
    if (!p || p.closest('#lg0,[data-k],.nm,.keep')) return;
    const v = cv(n.nodeValue, cur),
      sh = hideShade(cur) && v.includes('Shade');
    if (!sh) {
      if (v !== n.nodeValue) n.nodeValue = v;
      return;
    }
    const f = document.createDocumentFragment();
    const pc = v.split('Shade'),
      CJ = '[\u3000-\u9fff，。、：；！？（）「」『』]';
    for (let q = 0; q < pc.length - 1; q++) {
      pc[q] = pc[q].replace(new RegExp('(' + CJ + ') $'), '$1');
      pc[q + 1] = pc[q + 1].replace(new RegExp('^ (' + CJ + ')'), '$1');
    }
    pc.forEach((t, i) => {
      if (i) {
        const e = document.createElement('span');
        e.className = 'ent';
        e.title = 'M.E.G.CN 對它的正式稱呼';
        e.textContent = '白日之影';
        f.append(e);
      }
      f.append(t);
    });
    n.replaceWith(f);
  });
};

let moBusy = false,
  moLinkQueued = 0;
onBeforeGo(() => {
  cancelAnimationFrame(moLinkQueued);
  moLinkQueued = 0;
});
const contentObserver = new MutationObserver((rs) => {
  // Streaming transcripts and search results never use automatic links or name masking.
  if (moBusy || ['rec', 'coll', 'search'].includes(cur)) return;
  moBusy = true;
  try {
    if (need())
      rs.forEach((r) => {
        const n = r.type == 'characterData' ? r.target.parentNode : r.target;
        if (n && n.nodeType == 1 && n.closest('#main') && !n.closest('.lg')) entW(n);
      });
    if (!moLinkQueued) {
      moLinkQueued = requestAnimationFrame(() => {
        moLinkQueued = 0;
        if (moBusy) return;
        moBusy = true;
        try {
          linkify();
          linkIds();
        } finally {
          moBusy = false;
        }
      });
    }
  } finally {
    moBusy = false;
  }
});
contentObserver.observe($('#main'), { childList: true, subtree: true, characterData: true });

/* ---------- 終端附註（於認證欄輸入 hint 時回傳對應單則附註） ---------- */
function getHintText(scope = 'next') {
  const heardOrd = EGG_ORD.filter((id) => EGG.heard.includes(id)).length;
  const collSeenN = COLL_IDS.filter((id) => EGG.collSeen.includes(id)).length;
  const i05SeenN = I05_IDS.filter((id) => EGG.heard.includes(id)).length;
  if (scope === 2 || (scope === 'next' && clr < 2))
    return '未歸檔資料的 U-007，還有左上角那個編號。筆記本第一頁，我寫滿了同一個詞。';
  if (scope === 3 && clr < 2)
    return '想直接跳過來也可以。實體觀測檔案最底下有寫，五個字母，影子的意思。';
  if (scope === 3 || (scope === 'next' && clr === 2))
    return '密碼是我留的。輸入他替我取的那個英文名字。';
  if (!EGG.coll) {
    if (!EGG.trig)
      return (
        'REC 跟 P 系列還沒聽完（' +
        heardOrd +
        '/' +
        EGG_ORD.length +
        '）。都聽完之後，先別關掉，等幾秒。'
      );
    if (!EGG.gotKey) return '裡面混了一段休整區的錄音，跟這裡沒關係。在角落跟我提那隻動物。';
    return '暗號在角落的對話裡。他在紙箱旁邊說的那四個字，打在這裡。';
  }
  if (!found)
    return (
      '筆記本裡的片段（' +
      collSeenN +
      '/' +
      COLL_IDS.length +
      '）跟 I-05（' +
      i05SeenN +
      '/' +
      I05_IDS.length +
      '）還沒看完。都看完之後，目錄會多出最後一頁。'
    );
  return '門都開著了。剩下的自己去找。關燈、多點幾下人事表的所屬部門、聽完 I-05 第六段，或者在這裡打檔案裡出現過的詞。';
}

function renderDenyHtml(p) {
  const note =
    p.l == 2
      ? `<div class="dn-n"><b>【權限管理附註】</b><p>部分舊式認證系統仍保留以代號作為識別依據的機制。<br>該機制不接受個人姓名、編號或所屬部門名稱。<br>備註：此項設定不適用於一般人員帳號。</p></div>`
      : p.l == 3
        ? `<div class="dn-n"><b>【權限管理附註】</b><p>認證紀錄顯示，三級閱覽的認證詞曾在歸檔後被人為改設，不是系統配發。更動者推測為一名前線探員，新設的詞彙是對實體的暱稱（組織內部仍沿用『白日之影』作為正式稱呼）。資安組曾提報違規覆寫，但案件當日即由上層以「維持現行設定、無需追查」結案，核准欄未見部門編號。</p></div>`
        : '';
  return `<div class="card warn deny${p.l >= 3 ? ' hi' : ''}"><div class="dn-h"><span>ACCESS RESTRICTED</span><span>閱覽範圍外</span></div><h2>尚未開放閱覽</h2><dl class="dn-m"><div><dt>檔案</dt><dd>${p.n}</dd></div><div><dt>所需權限</dt><dd>${p.l} 級</dd></div><div><dt>目前權限</dt><dd>${clr} 級</dd></div></dl><p class="dn-p">目前權限未涵蓋此項目。</p><button id="ga">確認身分</button>${note}</div>`;
}

function go(id) {
  if (id === 'coll' && !EGG.coll) id = 'home';
  if (id === 'talk' && !found) id = 'home';
  const prevId = cur,
    p = P[id];
  if (!p) return;
  runHooks(hooks.beforeGo, { from: prevId, to: id });
  scrollTo({ top: 0, behavior: 'instant' });
  cur = id;
  const main = $('#main'),
    allowed = p.l <= clr;
  moBusy = true;
  try {
    if (!allowed) {
      main.innerHTML = renderDenyHtml(p);
      SFX.lockDeny();
      $('#ga').onclick = openAuth;
    } else {
      main.innerHTML = p.h() + nxt(id) + rel(id);
      p.i && p.i();
      if (need()) entW(main);
      linkify();
      linkIds();
      tidy(id);
      glowTag();
    }
    nav();
    post();
    whisper();
    const sh = $('#shell');
    if (sh) sh.dataset.zone = (allowed && ZONE[id]) || '';
  } finally {
    moBusy = false;
  }
  runHooks(hooks.afterGo, { from: prevId, to: id, allowed });
  // The page was synchronously linked and masked. Only observe subsequent updates.
  contentObserver.takeRecords();
}

let navKey;
function nav() {
  const key = [clr, EGG.coll, found].join('/');
  if (key !== navKey) {
    rebuildNav($('#nav'));
    navKey = key;
    document.dispatchEvent(new Event('nav:updated'));
  }
  for (const button of $$('#nav button')) {
    const current = button.dataset.page === cur;
    button.classList.toggle('cur', current);
    if (current) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  $('#badge').textContent = '權限 ' + clr + ' 級';
  $('#mt').textContent = '☰ 目錄：' + P[cur].n;
}
function rebuildNav(N) {
  N.innerHTML = '';
  GR.forEach(([g, ids]) => {
    const bs = ids.filter((k) => P[k] && (k != 'coll' || EGG.coll) && !(P[k].hid && !found));
    if (!bs.length) return;
    const d = document.createElement('div'),
      gk = g.slice(0, 2);
    d.className = 'grp ' + (GZ[gk] || '');
    if (GZS[gk]) {
      const z = document.createElement('div');
      z.className = 'zsep';
      z.textContent = GZS[gk];
      N.append(z);
    }
    d.innerHTML = '<span><i>' + gk + '</i>' + g.slice(5) + '</span>';
    bs.forEach((k) => {
      const p = P[k],
        b = document.createElement('button');
      b.dataset.page = k;
      b.className =
        (k == cur ? 'cur ' : '') + (p.l > clr ? 'lock' : '') + (k == 'coll' ? ' eg' : '');
      if (p.l > clr) {
        b.dataset.lv = 'L' + p.l;
        const mark = document.createElement('span');
        mark.innerHTML = LOCK_ICON;
        b.append(mark.firstElementChild);
      }
      b.append(document.createTextNode(p.n));
      b.onclick = () => {
        if (k !== cur && p.l <= clr) SFX.navTab(ZONE[k] || '');
        go(k);
      };
      d.append(b);
    });
    N.append(d);
  });
}

const IDX = {};
const tx = (k) =>
  IDX[k + clr + named] ||
  (IDX[k + clr + named] = (() => {
    const d = document.createElement('div');
    d.innerHTML = P[k].h();
    return d.textContent
      .replace(/\s+/g, ' ')
      .replace(/Shade/g, hideShade(k) ? '白日之影' : 'Shade')
      .replace(/我們的特工/g, AN(k) && clr < 2 ? '我們的探員' : '我們的特工')
      .replace(/特工/g, AN(k) && clr < 2 ? '某探員' : '特工')
      .replace(/(?:M\.E\.G\.(?:CN)?\s*)?康幕委員會(?:（最高管理層）)?/g, (m) =>
        P[k].l == 1 && clr < 3 ? 'M.E.G.CN' : m,
      );
  })());

function post() {
  $$('#main .nm').forEach((e) => (e.textContent = clr >= 2 ? '特工' : '██'));
  setMenu(false);
  $$('#main .q').forEach((q) => {
    const t = q.firstChild.textContent;
    q.classList.add(t == '特工' ? 'qa' : /^(Shade|未知)/.test(t) ? 'qs' : 'qo');
  });
  const m = $('#main'),
    n = m.querySelectorAll('details').length,
    h2 = m.querySelector('h2') || m.firstElementChild;
  if (n >= 3 && cur != 'rec' && cur != 'coll' && cur != 'search' && cur != 'exp' && h2)
    h2.insertAdjacentHTML(
      'afterend',
      '<p class="tools"><button data-all="1">展開全部</button><button data-all="0">收合全部</button></p>',
    );
}
$('#main').addEventListener('click', (e) => {
  const t = e.target;
  if (t.dataset.all != null) {
    SFX.fold(t.dataset.all == '1');
    $$('#main details').forEach((d) => (d.open = t.dataset.all == '1'));
    return;
  }
  const sm = t.closest('summary');
  if (sm && sm.parentElement && sm.parentElement.tagName === 'DETAILS')
    SFX.fold(!sm.parentElement.open);
});
function setMenu(open) {
  $('#side').classList.toggle('open', open);
  $('#mt').setAttribute('aria-expanded', String(open));
}
$('#mt').onclick = () => setMenu(!$('#side').classList.contains('open'));
$('#side').addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !$('#side').classList.contains('open') || event.target.id === 'sq')
    return;
  setMenu(false);
  $('#mt').focus({ preventScroll: true });
});
