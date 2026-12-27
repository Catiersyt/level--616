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
