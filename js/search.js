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
    renderFullSearch();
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

function renderFullSearch() {
  const root = $('#srfRoot');
  if (!root) return;
  const res = runSearch(SR.q);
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
