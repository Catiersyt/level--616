const al = $('#alog');
let authTok = 0;
const openAuth = () => {
  authTok++;
  al.textContent = '';
  al.classList.remove('sh-hint');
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
    SFX.authDeny();
    return type(['> 代碼無效。', '> 有人注視著這次嘗試。'], myTok);
  }
  if (lv <= clr) return type(['> 已具有同等或更高權限。'], myTok);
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
