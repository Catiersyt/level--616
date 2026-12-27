/* ===== 筆記本第一頁：同一個稱呼被反覆寫下（共二十四次，兩次劃掉，最後一個只寫了一半）===== */
function openNotebook() {
  let d = document.getElementById('nbk');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'nbk';
    d.setAttribute('aria-label', '筆記本第一頁');
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const R = [
      [0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0],
      [1, 1, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0],
      [0, 0],
    ];
    const thoughts = [
      ['他們叫他特工。', '我也記下了這兩個字。'],
      ['筆畫不多。', '橫豎老是對不齊。'],
      ['今天來過。', '出門前又回頭看了一眼門框。'],
      ['坐了七分鐘。', '比上次短三分鐘。'],
      ['今天身上沒有血味。', '地毯不用重擦。'],
      ['他說外面有事。', '我沒問是什麼事。'],
      ['去了別的樓層。', '右手邊的門沒鎖。'],
      ['他又繞路經過。', '這次不是我叫的。'],
      ['他笑起來的時候，燈管聲都被蓋掉了。', '聲音很大。'],
      ['他沒翻過這一頁。', '也好。'],
      ['寫錯了。這不是他原本的名字。', '但紙上只寫得出這兩個字。'],
      ['寫太歪了。', '算了，太整齊他反而覺得怪。'],
      ['門這次沒藏。', '他出門走得比上次快。'],
      ['今天沒來。', '這裡沒有日期，只好空著。'],
      ['外面很安靜。', '多半又在別層帶人找路。'],
      ['靠著椅背睡著了。', '呼吸慢下來之後，我把燈調暗了一點。'],
      ['他記得我。', '不用每次見面都確認。'],
      ['鞋跟敲地的節奏很好認。', '隔兩間房就聽得出來。'],
      ['特工。', '不是原本那幾個音，但叫了會回頭。'],
      ['又寫了一遍。', '寫滿一頁比較好記。'],
      ['沒問他下次什麼時候來。', '問了他會笑著岔開。'],
      ['門還留著。', '右邊那扇，推開就行。'],
      ['看他走進走廊盡頭。', '這次沒有把走廊拉長。'],
    ];
    let n = 0,
      h = '';
    R.forEach((row, ri) => {
      h += '<div class="nr">';
      row.forEach((f) => {
        const idx = n++,
          rot = (rnd() * 5 - 2.5).toFixed(2),
          sc = (0.94 + rnd() * 0.3).toFixed(2),
          dx = (rnd() * 10 - 5).toFixed(1),
          dy = (rnd() * 3 - 1.5).toFixed(1),
          o = (0.96 - idx * 0.024).toFixed(2);
        h +=
          '<button type="button" class="nw' +
          (f ? ' x' : '') +
          '" aria-label="查看這處字跡的心聲" data-thought="' +
          idx +
          '" style="--r:' +
          rot +
          'deg;--s:' +
          sc +
          ';--dx:' +
          dx +
          'px;--dy:' +
          dy +
          'px;--o:' +
          o +
          ';--d:' +
          (idx * 0.07).toFixed(2) +
          's">特工</button>';
      });
      h += '</div>';
    });
    h +=
      '<div class="nr"><button type="button" class="nw part" aria-label="查看未寫完字跡的心聲" data-thought="partial" style="--r:-3deg;--s:1;--dx:2px;--dy:0px;--o:.38;--d:' +
      (n * 0.07 + 0.1).toFixed(2) +
      's">特<i></i></button></div>';
    d.innerHTML =
      '<div class="nb-pg"><button type="button" class="nb-x" aria-label="合上">合上</button><div class="nb-rows">' +
      h +
      '</div><p class="nb-thought" aria-live="polite"></p><span class="nb-no">1</span></div>';
    const thoughtBox = d.querySelector('.nb-thought'),
      steps = {};
    d._reset = () => {
      thoughtBox.textContent = '';
      Object.keys(steps).forEach((k) => delete steps[k]);
    };
    d.querySelectorAll('.nw').forEach((b) =>
      b.addEventListener('click', () => {
        SFX.pen();
        if (b.dataset.thought === 'partial') {
          thoughtBox.textContent = '特……\n（墨跡停在這裡。門外傳來了腳步聲。）';
          return;
        }
        const idx = Number(b.dataset.thought),
          pair = thoughts[idx];
        steps[idx] = (steps[idx] || 0) % pair.length;
        thoughtBox.textContent = pair[steps[idx]++];
      }),
    );
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('.nb-x')) {
        SFX.noteClose();
        d.close();
      }
    });
    document.body.append(d);
  }
  obsMark('openedNbk', true);
  SFX.page();
  if (d._reset) d._reset();
  d.showModal();
  d.querySelector('.nb-pg').scrollTop = 0;
}
