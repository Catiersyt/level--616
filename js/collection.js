function collHtml() {
  for (const k in RS) delete RS[k];
  curP = -1;
  const ids = COLL_IDS,
    SC = {
      'C-05': '同樣的人類幾十年前這麼小。',
      'C-04': '很有創意。',
      'C-03': '體溫三十九為異常。',
      'C-02': '酒精是有趣的東西。',
      'C-06': '我來了。',
    },
    nn = (k) => String(k + 1).padStart(2, '0');
  return (
    `<div class="coll"><h2>Shade 的收藏</h2>
<p class="hush"><span class="it">這裡是我放東西的地方。沒有編號規則。</span></p>
<p class="hush">我用自己的方式，把這些片段留了下來。</p>
<div class="bk" data-ids="${ids.join(',')}"><nav class="bk-l" aria-label="收藏目次"><div class="bk-eye">目　次</div><ol class="bk-idx">` +
    ids
      .map(
        (id, n) =>
          `<li><button type="button" data-k="${id}" class="${EGG.collSeen.includes(id) ? 'seen' : ''}"><span class="cn">${nn(n)}</span><span class="ct">${REC[REC.findIndex((r) => r[0] == id)][1]}</span></button></li>`,
      )
      .join('') +
    `</ol></nav><div class="bk-r">` +
    ids
      .map((id, n) => {
        const i = REC.findIndex((r) => r[0] == id),
          r = REC[i];
        return `<article class="bk-pg" data-k="${id}"${n ? ' hidden' : ''}><header class="bk-hd"><span class="cn">${nn(n)}</span><h3>${r[1]}</h3></header>${SC[id] ? `<p class="bk-note"><span>${SC[id]}</span></p>` : ''}<div class="lgd">${r[2]}</div><div class="bk-ctl"><button data-p="${i}">▶ 開始</button> <button data-f="${i}">展示片段</button> <button data-x>■ 停止</button></div><div class="lg" id="lg${i}"></div><footer class="bk-ft"><button type="button" data-bk="-1"${n == 0 ? ' disabled' : ''}>‹ 上一篇</button><span>${nn(n)} / ${nn(ids.length - 1)}</span><button type="button" data-bk="1"${n == ids.length - 1 ? ' disabled' : ''}>下一篇 ›</button></footer></article>`;
      })
      .join('') +
    `</div></div></div>`
  );
}
function collInit() {
  const b = $('#main .bk');
  if (!b) return;
  const ids = b.dataset.ids.split(',');
  let activeId = ids[0];
  const sel = (k, byUser) => {
    if (byUser && k === activeId) return;
    if (curP >= 0) {
      pauseRecording();
    }
    if (byUser && k !== activeId) SFX.page();
    activeId = k;
    b.querySelectorAll('.bk-pg').forEach((p) => (p.hidden = p.dataset.k != k));
    b.querySelectorAll('.bk-idx button').forEach((x) => {
      const on = x.dataset.k == k;
      x.classList.toggle('on', on);
      on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current');
    });
    const page = b.querySelector('.bk-pg:not([hidden])');
    if (byUser && page) {
      motion.play(
        page,
        [
          { opacity: 0, transform: 'translateX(9px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 280 },
      );
      if (matchMedia('(max-width:860px)').matches)
        page.scrollIntoView({ block: 'start', behavior: motion.scroll() });
      const old = document.activeElement;
      if (old && old.closest('.bk-pg[hidden]'))
        page.querySelector('[data-bk]:not([disabled])')?.focus({ preventScroll: true });
    }
  };
  b.addEventListener('click', (e) => {
    const x = e.target.closest('.bk-idx button[data-k], .bk-ft button[data-bk]');
    if (!x || x.disabled) return;
    if (x.dataset.bk) {
      const n = ids.indexOf(activeId) + +x.dataset.bk;
      if (ids[n]) sel(ids[n], true);
    } else sel(x.dataset.k, true);
  });
  sel(activeId, false);
}
P.coll = { n: 'Shade 的收藏', l: 1, h: collHtml, i: collInit };
