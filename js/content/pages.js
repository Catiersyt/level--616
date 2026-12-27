/* ---------- 頁面資料 ---------- */
const P = {
  home: generalPages.home,
  space: generalPages.space,
  rules: generalPages.rules,
  shade: researchPages.shade,
  base: generalPages.base,
  talk: {
    n: '非正式交流',
    l: 1,
    hid: 1,
    h: () =>
      `<h2>對 ${named ? 'Shade' : '白日之影'} 說話</h2><p style="color:var(--mut);font-size:.9rem">私人頻道。沒有歸檔編號，也不會交給 M.E.G.CN。</p><div id="chat"><p class="sh">${named ? 'Shade' : '白日之影'}：你把那些片段都看完了。</p><p class="sh">${named ? 'Shade' : '白日之影'}：門先留著。還有什麼想問的，可以直接說。</p></div><p class="sayrow"><input id="say" placeholder="說點什麼，按 Enter 或送出"><button id="sendb">送出</button></p>`,
    i: talk,
  },
  f1: researchPages.f1,
  f2: researchPages.f2,
  fc: confidentialPages.fc,
  hist: researchPages.hist,
  exp: explorationPages.exp,
  anom: generalPages.anom,
  appx: researchPages.appx,
  inc: confidentialPages.inc,
  unf: generalPages.unf,
  rec: { n: '通訊與錄音', l: 3, h: () => recHtml() },
};
