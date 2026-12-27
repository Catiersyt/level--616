/* ---------- 內容輔助與自動連結 ---------- */
const iv = (t) =>
  t
    .split('\n')
    .filter(Boolean)
    .map((l) => dlg(l[0] == '研' ? '研究員' : '特工', l.slice(2)))
    .join('');
const LOCK_ICON =
  '<svg class="lock-mark" viewBox="0 0 18 20" aria-hidden="true" focusable="false"><path d="M4.5 8V5.8a4.5 4.5 0 0 1 9 0V8" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><rect x="2.5" y="8" width="13" height="10" rx="1.4" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.25"/><circle cx="9" cy="12" r="1.05" fill="currentColor"/><path d="M9 13v2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>';
const L = (k, t, r) => {
  const c = P[k].l > clr;
  return `<a href="#" class="lk${c ? ' lc' : ''}" data-go="${k}"${r ? ` data-rec="${r}"` : ''}${c ? ' title="需要更高權限"' : ''}>${c ? LOCK_ICON : ''}${t}</a>`;
};
const LJ = (k, t, j) => {
  const c = P[k].l > clr;
  return `<a href="#" class="lk${c ? ' lc' : ''}" data-go="${k}" data-j="${j}"${c ? ' title="需要更高權限"' : ''}>${c ? LOCK_ICON : ''}${t}</a>`;
};
const REL = {
  home: ['space', 'rules', 'base', 'hist', 'shade', 'exp'],
  space: ['home', 'rules', 'anom', 'base'],
  rules: ['home', 'space', 'anom', 'appx', 'shade'],
  shade: ['home', 'hist', 'rules', 'inc', 'fc', 'f2', 'rec'],
  base: ['home', 'rules', 'inc', 'rec'],
  talk: ['shade', 'f2'],
  f1: ['hist', 'shade', 'fc', 'f2', 'appx'],
  appx: ['shade', 'rules', 'fc', 'inc', 'rec'],
  f2: ['shade', 'fc', 'f1', 'rec'],
  fc: ['f2', 'inc', 'shade', 'rec', 'appx'],
  hist: ['home', 'f1', 'shade', 'exp'],
  anom: ['rules', 'space', 'rec', 'exp'],
  exp: ['home', 'rules', 'anom', 'hist', 'f1'],
  inc: ['shade', 'fc', 'rec', 'base'],
  rec: ['shade', 'fc', 'f2', 'inc', 'anom'],
};
const ROUTE = [
  ['home', '生存'],
  ['rules', '生存'],
  ['space', '生存'],
  ['base', '生存'],
  ['exp', '案例'],
  ['anom', '案例'],
  ['shade', '背景'],
  ['hist', '背景'],
  ['f1', '背景'],
  ['f2', '背景'],
  ['appx', '背景'],
  ['fc', '機密'],
  ['inc', '機密'],
  ['rec', '機密'],
];
function nxt(k) {
  const i = ROUTE.findIndex((r) => r[0] == k);
  if (i < 0) return '';
  const a = ROUTE[i - 1],
    b = ROUTE[i + 1],
    ch = (r, t) => {
      const c = P[r[0]].l > clr;
      return `<a href="#" class="chip${c ? ' lc' : ''}" data-go="${r[0]}">${t} ${c ? LOCK_ICON : ''}${P[r[0]].n}</a>`;
    };
  return `<div class="nxt"><span>卷次 ${i + 1}/${ROUTE.length}・${ROUTE[i][1]}</span>${a ? ch(a, '‹') : ''}${b ? ch(b, '›') : ''}</div>`;
}
function rel(k) {
  const a = (REL[k] || []).filter((x) => P[x] && !(P[x].hid && !found));
  return a.length
    ? '<div class="rel"><span>交叉索引</span>' +
        a
          .map((x) => {
            const c = P[x].l > clr;
            return `<a href="#" class="chip${c ? ' lc' : ''}" data-go="${x}">${c ? LOCK_ICON : ''}${P[x].n}</a>`;
          })
          .join('') +
        '</div>'
    : '';
}
const KW = [
  ['白日之影', 'shade'],
  ['Level 995', 'base'],
  ['TG-P-12', 'rec', '06'],
  ['TG-P-07', 'rec', '04'],
  ['實驗中止', 'rules'],
  ['中止機制', 'rules'],
  ['中止協議', 'rules'],
  ['房間規則', 'rules'],
  ['空間結構', 'space'],
  ['樓層歷史', 'hist'],
  ['探索紀錄', 'exp'],
  ['契約與人員紀錄', 'fc'],
  ['訪談紀錄', 'f2'],
  ['根基事件', 'inc'],
  ['樓層根基', 'inc'],
  ['通訊紀錄', 'rec'],
  ['特殊物品', 'anom'],
  ['特殊狀態', 'anom'],
  ['早期危險評估', 'f1'],
  ['契約', 'fc'],
];
function linkify() {
  if (!P[cur] || ['talk', 'rec', 'shade', 'coll', 'search'].includes(cur)) return;
  const root = $('#main'),
    seen = new Set();
  root
    .querySelectorAll('a[data-go]:not(.chip)')
    .forEach((a) => seen.add(a.dataset.go + (a.dataset.rec || '')));
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
    ns = [];
  while (w.nextNode()) ns.push(w.currentNode);
  for (let i = 0; i < ns.length; i++) {
    const n = ns[i],
      p = n.parentElement;
    if (!p || n.nodeValue.length < 2) continue;
    let b = null;
    for (const [t, k, r] of KW) {
      if (k == cur) continue;
      const key = k + (r || '');
      if (seen.has(key)) continue;
      const ix = n.nodeValue.indexOf(t);
      if (ix >= 0 && (!b || ix < b.ix)) b = { ix, t, k, r, key };
    }
    if (
      !b ||
      p.closest('a,summary,h1,h2,h3,h4,button,.q,[data-k],.stamp,.chip,.tools,.rel,.nm,.keep,.red')
    )
      continue;
    seen.add(b.key);
    const mid = n.splitText(b.ix),
      after = mid.splitText(b.t.length),
      a = document.createElement('a');
    a.href = '#';
    a.className = 'lk' + (P[b.k].l > clr ? ' lc' : '');
    a.dataset.go = b.k;
    if (b.r) a.dataset.rec = b.r;
    if (P[b.k].l > clr) {
      a.title = '需要更高權限';
      a.innerHTML = LOCK_ICON;
      a.append(document.createTextNode(b.t));
    } else a.textContent = b.t;
    mid.replaceWith(a);
    ns.splice(i + 1, 0, after);
  }
}
function linkIds() {
  if (!P[cur] || ['talk', 'rec', 'coll', 'search'].includes(cur)) return;
  const root = $('#main');
  if (!root) return;
  const SK =
    'a,summary,h1,h2,h3,h4,button,.q,.meta,.chip,.tools,.rel,.nm,.keep,.red,.it,[data-k],.stamp';
  const RE =
    /(I-05\/\d\d|REC-(?:██-)?\d\d|PRV-(?:██-)?\d\d|TG-AUD-003|SEC-A0[13]|INT-L-616-04|附錄 [ABDE]|EX-\d\d|I-0\d(?!\d)|S-0\d(?!\d)|FD-0\d|U-00\d|通訊紀錄 (?:P-)?\d\d)/;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
    ns = [];
  while (w.nextNode()) ns.push(w.currentNode);
  ns.forEach((n) => {
    if (!n.isConnected || !RE.test(n.nodeValue)) return;
    const p = n.parentElement;
    if (!p || p.closest(SK)) return;
    let node = n,
      m;
    while (node && (m = RE.exec(node.nodeValue))) {
      const t = m[1];
      let k, r, j;
      if (/^REC-/.test(t)) {
        k = 'rec';
        r = t.slice(-2);
      } else if (/^PRV-/.test(t)) {
        k = 'rec';
        r = 'P-' + t.slice(-2);
      } else if (t === 'TG-AUD-003' || t === 'SEC-A03') {
        k = 'rec';
        r = 'P-01';
      } else if (t === 'SEC-A01') {
        k = 'rec';
        r = '01';
      } else if (/^I-05\//.test(t)) {
        k = 'rec';
        r = t;
      } else if (t === '附錄 D' || t === 'INT-L-616-04') {
        k = 'fc';
        j = 'fc-appd';
      } else if (t === '附錄 E') {
        k = 'fc';
        j = 'fc-appe';
      } else if (t === '附錄 A') {
        k = 'appx';
        j = 'apx-a';
      } else if (t === '附錄 B') {
        k = 'appx';
        j = 'apx-b';
      } else if (t.startsWith('EX')) ((k = 'exp'), (j = t.toLowerCase()));
      else if (t.startsWith('I-') || t.startsWith('S-')) ((k = 'anom'), (j = t.toLowerCase()));
      else if (t.startsWith('FD')) ((k = 'space'), (j = t.toLowerCase()));
      else if (t.startsWith('U-')) ((k = 'unf'), (j = t.toLowerCase()));
      else {
        k = 'rec';
        r = t.replace(/^通訊紀錄\s*/, '');
      }
      const mid = node.splitText(m.index),
        after = mid.splitText(t.length),
        a = document.createElement('a');
      a.href = '#';
      a.className = 'lk' + (P[k].l > clr ? ' lc' : '');
      a.dataset.go = k;
      if (r) a.dataset.rec = r;
      if (j) a.dataset.j = j;
      if (P[k].l > clr) {
        a.title = '需要更高權限';
        a.innerHTML = LOCK_ICON;
        a.append(document.createTextNode(t));
      } else a.textContent = t;
      mid.replaceWith(a);
      node = after;
    }
  });
}
const dlg = (a, b) => `<p class="q"><b>${a}</b>：${b}</p>`;
