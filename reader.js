/* ===== js/navigation.js ===== */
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

;

/* ===== js/search.js ===== */
/* ---------- 全站搜尋（無上限・漸進展開・分類篩選・主區完整檢索頁） ---------- */
const SR = { q: '', terms: [], items: [], limit: 8, cat: 'all', view: 'detail', prev: 'home' };
const escHtml = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m],
  );
const escReg = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const highlightPatterns = new WeakMap();
const hiText = (s, terms) => {
  if (!terms || !terms.length) return escHtml(s);
  let re = highlightPatterns.get(terms);
  if (!re) {
    const sorted = [...terms].sort((a, b) => b.length - a.length);
    re = new RegExp('(' + sorted.map(escReg).join('|') + ')', 'gi');
    highlightPatterns.set(terms, re);
  }
  return String(s)
    .split(re)
    .map((part, idx) => (idx % 2 ? '<mark>' + escHtml(part) + '</mark>' : escHtml(part)))
    .join('');
};
function findSearchPositions(low, terms) {
  const positions = [];
  for (const term of terms) {
    let index = low.indexOf(term);
    while (index >= 0) {
      positions.push([index, term.length]);
      index = low.indexOf(term, index + term.length);
    }
  }
  return positions.sort((a, b) => a[0] - b[0]);
}
function collectSnippets(text, terms, before, after, maxSnips, positions) {
  const allPos = positions || findSearchPositions(text.toLowerCase(), terms);
  const snips = [];
  let lastEnd = -999;
  for (const [pos, len] of allPos) {
    if (snips.length >= maxSnips) break;
    if (pos < lastEnd + 12) continue;
    const st = Math.max(0, pos - before),
      ed = Math.min(text.length, pos + len + after);
    snips.push((st > 0 ? '…' : '') + text.slice(st, ed).trim() + (ed < text.length ? '…' : ''));
    lastEnd = ed;
  }
  return { hits: allPos.length, snips };
}
// Cache only derived text. Results remain fresh objects for each synchronous search.
const pageSearchText = new Map();
const pageSearchGroups = new Map(
  GR.flatMap(([group, ids]) => ids.map((id) => [id, group.slice(5)])),
);
function pageText(key) {
  const body = tx(key),
    title = P[key].n;
  const cacheKey = key + '|' + clr + '|' + named;
  let cached = pageSearchText.get(cacheKey);
  if (!cached || cached.body !== body || cached.title !== title) {
    cached = {
      body,
      title,
      low: (title + ' ' + body).toLowerCase(),
      bodyLow: body.toLowerCase(),
      titleLow: title.toLowerCase(),
    };
    pageSearchText.set(cacheKey, cached);
  }
  return cached;
}
// The rendered names change at authentication, so include that flag in the key.
const recordingTextCache = new Map();
function recordingText(r, title) {
  const key = r[0] + '|' + named;
  if (!recordingTextCache.has(key)) {
    const body = (r[1] + ' ' + r[3])
      .replace(/Shade/g, named ? 'Shade' : '白日之影')
      .replace(/\n[a-z]\|/g, ' ')
      .replace(/^[a-z]\|/, '')
      .replace(/\s+/g, ' ')
      .trim();
    const low = (r[0] + ' ' + title + ' ' + body).toLowerCase();

    recordingTextCache.set(key, {
      body,
      low,
      bodyLow: body.toLowerCase(),
      titleLow: (r[0] + ' ' + title).toLowerCase(),
    });
  }
  return recordingTextCache.get(key);
}
function runSearch(rawQ) {
  const q = String(rawQ || '').trim();
  const terms = [...new Set(q.toLowerCase().split(/\s+/).filter(Boolean))];
  const ready = q.length >= 2 || (q.length === 1 && /[\u3400-\u9fff]/.test(q));
  if (!ready || !terms.length) return { q, terms: [], items: [], ready: false };
  const items = [];
  let order = 0;
  for (const k in P) {
    if (['talk', 'rec', 'coll', 'search'].includes(k) || P[k].l > clr) continue;
    const { title, body, low, bodyLow, titleLow } = pageText(k);
    if (!terms.every((tm) => low.includes(tm))) continue;
    const tMatch = terms.some((tm) => titleLow.includes(tm));
    const positions = findSearchPositions(bodyLow, terms);
    const { hits, snips } = collectSnippets(body, terms, 22, 44, 8, positions);
    const shortSn =
      collectSnippets(body, terms, 10, 28, 1, positions).snips[0] || body.slice(0, 40) + '…';
    items.push({
      kind: 'doc',
      key: k,
      target: k,
      title,
      sub: pageSearchGroups.get(k) || '檔案',
      hits: Math.max(1, hits),
      tMatch,
      ord: order++,
      snips: snips.length ? snips : [body.slice(0, 56) + '…'],
      shortSn,
    });
  }
  REC.forEach((r, j) => {
    if (r[0].startsWith('__')) return;
    const isColl = r[0].startsWith('C-');
    if (isColl && !EGG.coll) return;
    if (!isColl && clr < 3) return;
    const title = isColl ? '收藏：' + r[1] : '紀錄 ' + r[0] + '：' + r[1];
    const { body, low, bodyLow, titleLow } = recordingText(r, title);
    if (!terms.every((tm) => low.includes(tm))) return;
    const tMatch = terms.some((tm) => titleLow.includes(tm));
    const positions = findSearchPositions(bodyLow, terms);
    const { hits, snips } = collectSnippets(body, terms, 22, 44, 8, positions);
    const shortSn =
      collectSnippets(body, terms, 10, 28, 1, positions).snips[0] || body.slice(0, 40) + '…';
    const sub = isColl
      ? (named ? 'Shade' : '白日之影') + ' 的收藏'
      : r[0].startsWith('I-05')
        ? 'I-05 異常'
        : r[0].startsWith('P-')
          ? '私人留存'
          : '官方錄音';
    items.push({
      kind: isColl ? 'coll' : 'rec',
      key: (isColl ? 'coll#' : 'rec#') + j,
      target: isColl ? 'coll' : 'rec',
      rid: r[0],
      title,
      sub,
      hits: Math.max(1, hits),
      tMatch,
      ord: order++,
      snips: snips.length ? snips : [body.slice(0, 56) + '…'],
      shortSn,
    });
  });
  items.sort((a, b) => b.tMatch - a.tMatch || b.hits - a.hits || a.ord - b.ord);
  return { q, terms, items, ready: true };
}
let searchJumpFrame = 0;
const searchFlashTimers = new Map();
onBeforeGo(() => {
  cancelAnimationFrame(searchJumpFrame);
  searchJumpFrame = 0;
  for (const [el, timer] of searchFlashTimers) {
    clearTimeout(timer);
    el.classList.remove('sr-hit-flash');
  }
  searchFlashTimers.clear();
});
function afterSearchJump(fn) {
  cancelAnimationFrame(searchJumpFrame);
  const page = cur,
    root = $('#main').firstElementChild;
  searchJumpFrame = requestAnimationFrame(() => {
    searchJumpFrame = 0;
    if (cur === page && $('#main').firstElementChild === root) fn();
  });
}
function flashEl(el) {
  if (!el) return;
  clearTimeout(searchFlashTimers.get(el));
  el.classList.add('sr-hit-flash');
  searchFlashTimers.set(
    el,
    setTimeout(() => {
      el.classList.remove('sr-hit-flash');
      searchFlashTimers.delete(el);
    }, 1900),
  );
}
function openSearchResult(item, terms, fromFull) {
  if (!item) return;
  if (!fromFull) {
    $('#sr').innerHTML = '';
    $('#sq').value = '';
  }
  SFX.uiTick();
  if (item.kind === 'coll') {
    go('coll');
    afterSearchJump(() => {
      const btn = document.querySelector(`#main .bk-idx button[data-k="${item.rid}"]`);
      if (btn) {
        btn.click();
        flashEl(btn);
      }
      const pg = document.querySelector(`#main .bk-pg[data-k="${item.rid}"]`);
      if (pg) {
        if (matchMedia('(max-width:860px)').matches)
          pg.scrollIntoView({ behavior: motion.scroll(), block: 'start' });
        flashEl(pg);
      }
    });
    return;
  }
  if (item.kind === 'rec') {
    go('rec');
    afterSearchJump(() => {
      const d = $$('#main details[data-rid]').find((x) => x.dataset.rid === item.rid);
      if (d) {
        for (let nd = d; nd && nd.id !== 'main'; nd = nd.parentElement)
          if (nd.tagName === 'DETAILS') nd.open = true;
        d.scrollIntoView({ behavior: motion.scroll(), block: 'start' });
        flashEl(d);
      }
    });
    return;
  }
  go(item.key);
  if (terms && terms.length) {
    afterSearchJump(() => {
      const m = $('#main');
      if (!m) return;
      const cands = $$('p,tr,li,h3,h4,.card,summary,details', m).filter(
        (el) => !el.closest('.nxt,.rel,.crumb,.tools'),
      );
      const matchEl = (fn) =>
        cands.find((el) => {
          const t = el.textContent.toLowerCase();
          return fn((tm) => t.includes(tm));
        });
      const hit = matchEl((fn) => terms.every(fn)) || matchEl((fn) => terms.some(fn));
      if (hit) {
        const exD = hit.closest('details[data-ex]');
        if (exD && exD.hidden) {
          const ab = $('#main .exp-bar [data-exf="all"]');
          if (ab) ab.click();
        }
        for (let nd = hit; nd && nd.id !== 'main'; nd = nd.parentElement)
          if (nd.tagName === 'DETAILS') nd.open = true;
        const box = hit.tagName === 'SUMMARY' ? hit.parentElement : hit;
        box.scrollIntoView({ behavior: motion.scroll(), block: 'center' });
        flashEl(box);
      }
    });
  }
}
function srFilterList(items, cat) {
  return cat === 'all' ? items : items.filter((x) => x.kind === cat);
}
function srCatMeta(items) {
  const c = { doc: 0, rec: 0, coll: 0 };
  items.forEach((x) => (c[x.kind] = (c[x.kind] || 0) + 1));
  return [
    ['all', '全部', items.length],
    ['doc', '檔案', c.doc],
    ['rec', '錄音', c.rec],
    ['coll', '收藏', c.coll],
  ].filter(([, , n], i) => i === 0 || n > 0);
}
function renderSidebarSr() {
  const box = $('#sr');
  if (!box) return;
  box.innerHTML = '';
  if (!SR.q) {
    return;
  }
  if (!SR.items.length) {
    box.innerHTML = '<small style="color:var(--mut)">沒有符合的內容（或權限不足）。</small>';
    return;
  }
  const cats = srCatMeta(SR.items);
  if (!cats.some(([k]) => k === SR.cat)) SR.cat = 'all';
  const list = srFilterList(SR.items, SR.cat);
  const totalHits = SR.items.reduce((s, x) => s + x.hits, 0);

  const hd = document.createElement('div');
  hd.className = 'sr-hd';
  hd.innerHTML = `<span>共 ${SR.items.length} 筆（${totalHits} 處）</span><button type="button" data-sr-full>主區檢視 ↗</button>`;
  hd.querySelector('[data-sr-full]').onclick = () => {
    SFX.uiTick();
    if (cur !== 'search') SR.prev = cur;
    go('search');
  };
  box.append(hd);

  if (cats.length > 2) {
    const tabs = document.createElement('div');
    tabs.className = 'sr-tabs';
    cats.forEach(([ck, lbl, cnt]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = SR.cat === ck ? 'on' : '';
      b.textContent = lbl + ' ' + cnt;
      b.onclick = () => {
        SFX.uiTick();
        SR.cat = ck;
        SR.limit = 8;
        renderSidebarSr();
      };
      tabs.append(b);
    });
    box.append(tabs);
  }

  const wrap = document.createElement('div');
  wrap.className = 'sr-list' + (SR.limit > 8 ? ' exp' : '');
  list.slice(0, SR.limit).forEach((it) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sr-item';
    const sn = it.shortSn || it.snips[0] || '';
    b.innerHTML =
      '<span class="sr-top"><span class="sr-t">' +
      hiText(it.title, SR.terms) +
      '</span><span class="sr-cnt">' +
      it.hits +
      '處</span></span><span class="sr-sn">' +
      hiText(sn, SR.terms) +
      '</span>';
    b.onclick = () => openSearchResult(it, SR.terms, false);
    wrap.append(b);
  });
  box.append(wrap);

  if (list.length > 8) {
    const mr = document.createElement('div');
    mr.className = 'sr-more';
    if (SR.limit < list.length) {
      const left = list.length - SR.limit,
        step = Math.min(10, left);
      const b1 = document.createElement('button');
      b1.type = 'button';
      b1.textContent = '顯示更多 (+' + step + ')';
      b1.onclick = () => {
        SFX.uiTick();
        SR.limit += 10;
        renderSidebarSr();
      };
      mr.append(b1);
      if (left > step) {
        const b2 = document.createElement('button');
        b2.type = 'button';
        b2.textContent = '展開全部 (' + list.length + ')';
        b2.onclick = () => {
          SFX.uiTick();
          SR.limit = list.length;
          renderSidebarSr();
        };
        mr.append(b2);
      }
    } else {
      const b3 = document.createElement('button');
      b3.type = 'button';
      b3.textContent = '收合回前 8 筆';
      b3.onclick = () => {
        SFX.uiTick();
        SR.limit = 8;
        renderSidebarSr();
      };
      mr.append(b3);
    }
    box.append(mr);
  }
}
function updateSearch(val, syncInput) {
  if (syncInput) $('#sq').value = val;
  const srfIn = $('#srfIn');
  if (!syncInput && srfIn && srfIn.value !== val) srfIn.value = val;
  const res = runSearch(val);
  SR.q = res.ready ? res.q : '';
  SR.terms = res.terms;
  SR.items = res.items;
  SR.limit = 8;
  if (cur === 'search') {
    $('#sr').innerHTML = '';
    renderFullSearch(res);
  } else renderSidebarSr();
}
$('#sq').oninput = (e) => {
  if (!e.isComposing) updateSearch(e.target.value, false);
};
$('#sq').addEventListener('compositionend', (e) => updateSearch(e.target.value, false));
// Keep native button semantics while allowing a keyboard-only path through results.
$('#sr').addEventListener('keydown', (e) => {
  if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
  const buttons = [...$('#sr').querySelectorAll('.sr-item')];
  const index = buttons.indexOf(e.target);
  if (e.key === 'Escape' || (e.key === 'ArrowUp' && index === 0)) {
    e.preventDefault();
    e.stopPropagation();
    $('#sq').focus();
  } else if (index >= 0 && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault();
    e.stopPropagation();
    buttons[
      Math.max(0, Math.min(buttons.length - 1, index + (e.key === 'ArrowDown' ? 1 : -1)))
    ].focus();
  }
});
$('#sq').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' && !e.isComposing) {
    const first = $('#sr .sr-item');
    if (first) {
      e.preventDefault();
      first.focus();
    }
    return;
  }
  if (e.key === 'Enter' && !e.isComposing) {
    const res = runSearch($('#sq').value);
    if (res.ready) {
      e.preventDefault();
      SR.q = res.q;
      SR.terms = res.terms;
      SR.items = res.items;
      if (cur !== 'search') SR.prev = cur;
      SFX.uiTick();
      go('search');
    }
  }
});

function renderFullSearch(res = runSearch(SR.q)) {
  const root = $('#srfRoot');
  if (!root) return;
  SR.terms = res.terms;
  SR.items = res.items;
  const backName = (P[SR.prev] && P[SR.prev].n) || '樓層概述';
  if (!res.ready) {
    const ex = clr >= 3 ? '特工 鐮刀' : clr >= 2 ? '探員 實驗' : '空間 門';
    root.innerHTML =
      '<p class="note">請輸入至少兩個字（或一個中文字）進行全站檢索；可空白分隔多個關鍵字，例如：<code>' +
      ex +
      '</code>。</p>';
    return;
  }
  if (!SR.items.length) {
    root.innerHTML =
      '<p class="note">在目前權限（L' +
      clr +
      '）範圍內，找不到符合「<b>' +
      escHtml(SR.q) +
      '</b>」的紀錄。</p>';
    return;
  }
  const cats = srCatMeta(SR.items);
  if (!cats.some(([k]) => k === SR.cat)) SR.cat = 'all';
  const list = srFilterList(SR.items, SR.cat);
  const totalHits = list.reduce((s, x) => s + x.hits, 0);

  let html =
    '<div class="srf-meta"><span>關鍵字「<b>' +
    escHtml(SR.q) +
    '</b>」・顯示 <b>' +
    list.length +
    '</b> 筆檔案（共 <b>' +
    totalHits +
    '</b> 處命中）</span><span class="srf-view"><button type="button" data-sr-view="detail"' +
    (SR.view === 'detail' ? ' class="on"' : '') +
    '>詳覽卡片</button><button type="button" data-sr-view="compact"' +
    (SR.view === 'compact' ? ' class="on"' : '') +
    '>精簡索引</button></span></div>';

  if (cats.length > 2) {
    html +=
      '<div class="srf-tabs">' +
      cats
        .map(
          ([ck, lbl, cnt]) =>
            '<button type="button" data-sr-cat="' +
            ck +
            '"' +
            (SR.cat === ck ? ' class="on"' : '') +
            '>' +
            lbl +
            '（' +
            cnt +
            '）</button>',
        )
        .join('') +
      '</div>';
  }

  const groups = [
    ['doc', '檔案資料'],
    ['rec', '通訊與錄音'],
    ['coll', (named ? 'Shade' : '白日之影') + ' 的收藏'],
  ];
  groups.forEach(([gk, gTitle]) => {
    const sub = list.filter((x) => x.kind === gk);
    if (!sub.length) return;
    html += '<h3 class="srf-sec">' + gTitle + '（' + sub.length + '）</h3>';
    if (SR.view === 'compact') {
      html +=
        '<ul class="srf-compact">' +
        sub
          .map((it) => {
            const idx = SR.items.indexOf(it);
            return (
              '<li><a href="#" data-go="' +
              it.target +
              '" data-sri="' +
              idx +
              '"><span class="srf-tag">' +
              escHtml(it.sub) +
              '</span><span class="srf-ct">' +
              hiText(it.title, SR.terms) +
              '</span><span class="srf-hits">' +
              it.hits +
              ' 處</span><span class="srf-cs">' +
              hiText(it.snips[0] || '', SR.terms) +
              '</span></a></li>'
            );
          })
          .join('') +
        '</ul>';
    } else {
      html += sub
        .map((it) => {
          const idx = SR.items.indexOf(it);
          const headSn = it.snips
            .slice(0, 2)
            .map((s) => '<p class="srf-sn">' + hiText(s, SR.terms) + '</p>')
            .join('');
          const restSn = it.snips.slice(2);
          const extra = restSn.length
            ? '<div class="srf-extra" hidden>' +
              restSn.map((s) => '<p class="srf-sn">' + hiText(s, SR.terms) + '</p>').join('') +
              '</div><button type="button" class="srf-xbtn" data-sr-exp>▸ 展開其餘 ' +
              restSn.length +
              ' 處片段' +
              (it.hits > it.snips.length ? '（共 ' + it.hits + ' 處命中）' : '') +
              '</button>'
            : '';
          return (
            '<article class="srf-card" data-kind="' +
            it.kind +
            '"><a href="#" class="srf-link" data-go="' +
            it.target +
            '" data-sri="' +
            idx +
            '"><div class="srf-head"><span class="srf-title">' +
            hiText(it.title, SR.terms) +
            '</span><span class="srf-tag">' +
            escHtml(it.sub) +
            '</span><span class="srf-hits">' +
            it.hits +
            ' 處命中</span></div>' +
            headSn +
            '</a>' +
            extra +
            '</article>'
          );
        })
        .join('');
    }
  });
  root.innerHTML = html;
}

P.search = {
  n: '全站檢索',
  l: 1,
  h: () => {
    const bkName = (P[SR.prev] && P[SR.prev].n) || '樓層概述';
    const ex = clr >= 3 ? '特工 鐮刀' : clr >= 2 ? '探員 實驗' : '空間 門';
    return (
      '<h2>全站檔案檢索</h2><div class="srf-bar"><input id="srfIn" type="search" inputmode="search" autocomplete="off" value="' +
      escHtml(SR.q) +
      '" placeholder="輸入關鍵字（可空白分隔多詞，如：' +
      ex +
      '）" aria-label="全站檢索關鍵字"><button type="button" id="srfGo">檢索</button><button type="button" id="srfBk">‹ 返回' +
      escHtml(bkName) +
      '</button></div><div class="srf" id="srfRoot"></div>'
    );
  },
  i: () => {
    const inp = $('#srfIn'),
      btn = $('#srfGo'),
      bk = $('#srfBk');
    const fire = () => {
      const v = inp.value;
      updateSearch(v, true);
      if (window._checkSQ) window._checkSQ(v);
    };
    inp.oninput = (e) => {
      if (!e.isComposing) fire();
    };
    inp.addEventListener('compositionend', fire);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        fire();
      } else if (e.key === 'Escape') {
        inp.value = '';
        fire();
      }
    });
    btn.onclick = () => {
      SFX.uiTick();
      fire();
    };
    bk.onclick = () => {
      SFX.uiTick();
      go(SR.prev && P[SR.prev] && SR.prev !== 'search' ? SR.prev : 'home');
    };
    $('#sr').innerHTML = '';
    renderFullSearch();
  },
};

$('#main').addEventListener('click', (e) => {
  if (cur !== 'search') return;
  const link = e.target.closest('a[data-sri]');
  if (link) {
    e.preventDefault();
    e.stopPropagation();
    const it = SR.items[Number(link.dataset.sri)];
    if (it) openSearchResult(it, SR.terms, true);
    return;
  }
  const catBtn = e.target.closest('button[data-sr-cat]');
  if (catBtn) {
    SFX.uiTick();
    SR.cat = catBtn.dataset.srCat;
    renderFullSearch();
    return;
  }
  const viewBtn = e.target.closest('button[data-sr-view]');
  if (viewBtn) {
    SFX.uiTick();
    SR.view = viewBtn.dataset.srView;
    renderFullSearch();
    return;
  }
  const expBtn = e.target.closest('button[data-sr-exp]');
  if (expBtn) {
    const ex = expBtn.previousElementSibling;
    if (ex && ex.classList.contains('srf-extra')) {
      const opening = ex.hidden;
      ex.hidden = !opening;
      SFX.fold(opening);
      if (!expBtn.dataset.origLabel) expBtn.dataset.origLabel = expBtn.textContent;
      expBtn.textContent = opening ? '▾ 收合其餘片段' : expBtn.dataset.origLabel;
    }
  }
});

;

/* ===== js/reading.js ===== */
/* ---------- 閱讀進度條與回到頂端 ---------- */
document.body.insertAdjacentHTML('beforeend','<button id="up" aria-label="回到頂端">↑</button>');
(() => {
  const progress = $('#pg');
  const up = $('#up');
  let frame = 0;
  function update() {
    frame = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / max)) + ')';
    up.classList.toggle('on', scrollY > 600);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  onAfterGo(schedule);
  if (window.ResizeObserver) new ResizeObserver(schedule).observe($('#main'));
  up.onclick = () => {
    up.blur();
    if (scrollY <= 0) return;
    SFX.uiTick();
    scrollTo({ top: 0, behavior: motion.scroll() });
  };
})();

;
