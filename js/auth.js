const al = $('#alog');
let authTok = 0;
// Help is optional and only reads puzzle state. Keep it separate from authentication logs.
const authHints = (() => {
  const button = document.createElement('button');
  button.id = 'hintBtn';
  button.type = 'button';
  button.textContent = '提示';
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', 'authHints');
  $('#auth .au-act').prepend(button);
  const panel = document.createElement('section');
  panel.id = 'authHints';
  panel.hidden = true;
  panel.setAttribute('aria-label', '分層提示');
  const heading = document.createElement('p');
  heading.className = 'hint-heading';
  heading.textContent = '終端附註・依序查看，隨時可以停下。';
  const list = document.createElement('ol');
  list.setAttribute('aria-live', 'polite');
  panel.append(heading, list);
  $('#alog').after(panel);
  const notice = document.createElement('p');
  notice.className = 'hint-notice';
  notice.setAttribute('role', 'status');
  notice.hidden = true;
  notice.textContent = '需要線索時，可以查看提示。';
  panel.after(notice);
  let context = '',
    depth = 0,
    failures = 0;

  function hints() {
    const requested = P[cur] && P[cur].l > clr ? P[cur].l : 0;
    if (requested === 3 || (!requested && clr === 2))
      return [
        '三級認證與實體的稱呼有關。',
        '回到「實體觀測檔案」，找找正式稱呼以外的名字。',
        '找出探員替實體取的英文暱稱，再回到這裡輸入。',
      ];
    if (clr < 2)
      return [
        '識別詞藏在可以閱讀的檔案裡。留意被重複提起的稱呼。',
        '「未歸檔資料」的 U-007 提到頁首編號，也提到一本筆記本。',
        '試著連續點按頁首的「-616」五次，再讀筆記本第一頁反覆出現的詞。',
      ];
    if (!EGG.coll) {
      if (!EGG.trig) {
        const n = EGG_ORD.filter((id) => EGG.heard.includes(id)).length;
        return [
          '還有一段交流，需要先讀完現有的普通錄音。',
          '檢查「通訊與錄音」的官方檔案和私人留存，目前已讀取 ' + n + '/' + EGG_ORD.length + '。',
          '補完尚未讀取的 REC 與 P 系列。播放或「展示紀錄」都能完成讀取，之後留意角落的新訊息。',
        ];
      }
      if (!EGG.gotKey)
        return [
          '角落的交流正在等你回應，答案在已讀過的錄音中。',
          '有一段休整區的私人錄音，記下了一隻小動物。',
          '回到角落的對話，提起那隻動物，再依對方的回應繼續交談。',
        ];
      return [
        '對方已經給過你另一個入口的線索。',
        '展開角落的對話，回看關於密鑰的訊息。',
        '若忘了內容，可以在對話中詢問密鑰，再把得到的暗號輸入這個認證欄。',
      ];
    }
    if (!found) {
      const coll = COLL_IDS.filter((id) => EGG.collSeen.includes(id)).length;
      const anomaly = I05_IDS.filter((id) => EGG.heard.includes(id)).length;
      return [
        '私人收藏開放後，還有一些片段值得讀完。',
        '收藏已讀取 ' +
          coll +
          '/' +
          COLL_IDS.length +
          '，I-05 已讀取 ' +
          anomaly +
          '/' +
          I05_IDS.length +
          '。',
        '逐一查看未讀收藏和 I-05 錄音。完成後，目錄會出現可繼續交流的地方。',
      ];
    }
    return [
      '目前主要入口都已開啟，剩下的是自由探索。',
      '可以回訪人事登錄卡、筆記本，或查看最後一段 I-05 後留下的內容。',
      '試著操作人事卡的所屬欄位，或在這裡輸入檔案裡出現過的詞。',
    ];
  }
  function reset() {
    context = '';
    depth = 0;
    panel.hidden = true;
    list.replaceChildren();
    button.textContent = '提示';
    button.setAttribute('aria-expanded', 'false');
  }
  function show() {
    // Guidance must not interrupt a pending verification or its success transition.
    const lines = hints();
    const next = JSON.stringify(lines);
    if (next !== context) {
      context = next;
      depth = 0;
      list.replaceChildren();
    }
    if (depth === lines.length) {
      reset();
      return;
    }
    if (depth < lines.length) {
      const item = document.createElement('li');
      item.textContent = lines[depth++];
      list.append(item);
    }
    panel.hidden = false;
    button.classList.remove('hint-available');
    notice.hidden = true;
    button.textContent = depth < lines.length ? '下一層提示（' + depth + '/3）' : '收合提示';
    button.setAttribute('aria-expanded', 'true');
  }
  button.onclick = show;
  return {
    show,
    reset,
    failed() {
      if (++failures >= 3) {
        button.classList.add('hint-available');
        notice.hidden = false;
      }
    },
    passed() {
      failures = 0;
      button.classList.remove('hint-available');
      notice.hidden = true;
      reset();
    },
  };
})();
const openAuth = () => {
  authTok++;
  al.textContent = '';
  al.classList.remove('sh-hint');
  authHints.reset();
  SFX.termOpen();
  $('#auth').showModal();
};
$('#authbtn').onclick = openAuth;
$('#cl').onclick = () => {
  authTok++;
  $('#auth').close();
};
$('#auth').addEventListener('close', () => {
  authTok++;
});
async function type(lines, myTok) {
  for (const l of lines) {
    if (myTok !== authTok) return;
    SFX.key();
    al.textContent += l + '\n';
    await wait(450);
  }
}
$('#ok').onclick = async () => {
  const myTok = ++authTok,
    v = $('#code').value.trim();
  $('#code').value = '';
  al.textContent = '';
  al.classList.remove('sh-hint');
  const u = v.toLowerCase();
  await type(['> 驗證中…'], myTok);
  if (myTok !== authTok) return;
  if (u == 'hint') {
    al.textContent = '';
    al.classList.add('sh-hint');
    SFX.shadeChime();
    const sc = P[cur] && P[cur].l > clr ? P[cur].l : 'next';
    return type([getHintText(sc)], myTok);
  }
  if (v == '還能繼續嗎') {
    al.textContent = '';
    al.classList.add('sh-hint');
    SFX.shadeChime();
    return type(['沒有人回答。', '今天先不要了。'], myTok);
  }
  const kk = u.replace(/[\s.．。]/g, '');
  const key = Object.hasOwn(AL, kk) ? AL[kk] : kk;
  const cc = Object.hasOwn(C, key) ? C[key] : null;
  if (cc) {
    al.textContent = '';
    al.classList.add('sh-hint');
    SFX.shadeChime();
    return type(
      cc.map((s) => s.replace(/^>\s*/, '')),
      myTok,
    );
  }
  if (eggNorm(v) === EGG_SECRET && EGG.gotKey) {
    if (EGG.coll) return type(['> 門已經開著了。'], myTok);
    authHints.passed();
    EGG.coll = true;
    eggSave();
    nav();
    document.dispatchEvent(new CustomEvent('egg:unlocked'));
    await type(
      [
        '> 比對中……',
        '> 該密鑰未收錄於 M.E.G.CN 的現行資料庫。',
        '> 現行權限表未列出此入口。',
        '> 第三層・私人。',
        '> （有人讓開了一步。）',
      ],
      myTok,
    );
    if (myTok !== authTok) return;
    SFX.unlockSecret();
    setTimeout(() => {
      if (myTok !== authTok) return;
      $('#auth').close();
      go('coll');
    }, 900);
    return;
  }
  const lv = v == '特工' ? 2 : u == 'shade' ? 3 : 0;
  if (!lv) {
    authHints.failed();
    SFX.authDeny();
    return type(['> 代碼無效。', '> 有人注視著這次嘗試。'], myTok);
  }
  if (lv <= clr) return type(['> 已具有同等或更高權限。'], myTok);
  authHints.passed();
  clr = lv;
  if (lv == 3) named = true;
  saveState();
  go(cur);
  SFX.authOk();
  await type(['> 認證成功。', '> 權限變更：L' + lv + '.', '> 目錄已更新。'], myTok);
  if (myTok !== authTok) return;
  setTimeout(() => {
    if (myTok !== authTok) return;
    $('#auth').close();
  }, 700);
};
$('#code').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing) $('#ok').click();
});
