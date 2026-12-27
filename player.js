/* ===== js/audio/player.js ===== */
const recordingIndex = new Map(REC.map(([id], i) => [id, i]));
let tok = 0,
  recSpd = 1;
const REC_SPDS = [1, 1.5, 2];
const RS = {};
let curP = -1,
  recordingFrame = 0;
let i05Order = [...I05_IDS];
const lastAnomaly = I05_IDS[I05_IDS.length - 1];
const recordingGroups = { off: OFFICIAL_IDS, prv: PRIVATE_IDS, i05: I05_IDS };
function recordingProgress(ids) {
  return '· 已讀取 ' + ids.filter((id) => EGG.heard.includes(id)).length + '/' + ids.length;
}
function recHtml() {
  for (const k in RS) delete RS[k];
  curP = -1;
  let stampIndex = 0;
  const makeStamp = (label, cls = '') => {
    const angle = (((stampIndex++ * 17) % 41) - 20) * 0.2;
    return `<span class="stamp ${cls}" style="transform:rotate(${angle}deg)">${label}</span>`;
  };
  const stp = (r) => {
    if (PRIVATE_IDS.includes(r[0])) return '';
    const t = [makeStamp('正式存檔', 's2'), makeStamp('已核閱', 's3')];
    if (/降噪/.test(r[2])) t.push(makeStamp('已降噪', 's2'));
    if (/部分損毀|殘缺/.test(r[2])) t.push(makeStamp('訊號殘缺'));
    return '<div class="stamps">' + t.join('') + '</div>';
  };
  const one = (r, i) =>
    `<details data-rid="${r[0]}" ${r[0] == '01' ? 'open' : ''}><summary>紀錄 ${r[0]}：${r[1]} ${PRIVATE_IDS.includes(r[0]) ? '<span class="priv-flag">私人留存</span>' : ''}${EGG.heard.includes(r[0]) ? '<span class="rec-seen">· 已讀取</span>' : ''}</summary><div class="lgd" style="color:var(--mut)">${r[2]}</div>${stp(r)}<button data-p="${i}">▶ 播放</button> <button data-f="${i}">展示紀錄</button> <button data-x>■ 停止</button><div class="lg" id="lg${i}"></div></details>`;
  return (
    '<h2>通訊與私人留存紀錄</h2><p class="lgd" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px"><span><span class="a">■ 特工</span>　<span class="s">■ Shade</span>　<span style="color:var(--mut)">■ 旁白／其他</span></span><button type="button" data-spd style="margin-left:auto">速度：' +
    recSpd +
    'x</button></p><p class="priv-note">「私人留存」未入 M.E.G.CN 正式檔案。編號各自獨立：共 20 則（已重新編號）：官方檔 REC-01–06，私人檔 P-01–08，異常檔 I-05/01–06。</p>' +
    [
      ['官方檔案（REC 系列・M.E.G.CN 正式收錄）', OFFICIAL_IDS, 'off'],
      ['私人留存（P 系列・探員個人保存，未納入正式檔案）', PRIVATE_IDS, 'prv'],
      ['時間不明（I-05 行為矯正錄音）', i05Order, 'i05'],
    ]
      .map(([g, ids, gk], gi) => {
        const pg = `<span class="rec-prog" data-rpg="${gk}">${recordingProgress(ids)}</span>`;
        return `<details class="rg" ${gi == 0 ? 'open' : ''}><summary><b>${g}</b>（${ids.length}）${pg}</summary>${ids
          .map((id) => {
            const i = recordingIndex.get(id);
            return one(REC[i], i);
          })
          .join('')}</details>`;
      })
      .join('')
  );
}
function line(el, s) {
  const [k, ...t] = s.split('|'),
    d = document.createElement('div');
  d.className = 'ln ' + (k == 'u' ? 's' : k == 'i' ? 'i it' : k == 'b' ? 'a' : k);
  if (k == 'a' || k == 's' || k == 'u' || k == 'b')
    d.innerHTML =
      '<b>' +
      (k == 'a' ? '特工' : k == 'b' ? '男孩' : k == 'u' ? '白日之影' : 'Shade') +
      '：</b><span></span>';
  else d.innerHTML = '<span></span>';
  el.append(d);
  return d.lastChild;
}
function lab() {
  $$('#main [data-p]').forEach((b) => {
    const i = +b.dataset.p;
    b.setAttribute('aria-pressed', String(curP === i));
    const box = $('#lg' + i);
    if (box) {
      box.classList.toggle('is-playing', curP === i);
      box.classList.toggle('is-paused', curP !== i && !!RS[i]);
      box.setAttribute('aria-live', 'off');
    }
    b.textContent =
      curP === i ? '❚❚ 暫停' : RS[i] ? '▶ 繼續' : b.closest('.coll') ? '▶ 開始' : '▶ 播放';
  });
}
const clearVac = () => $$('#main .lg.fx-vacuum').forEach((e) => e.classList.remove('fx-vacuum'));
function pauseRecording() {
  tok++;
  curP = -1;
  cancelAnimationFrame(recordingFrame);
  recordingFrame = 0;
  SFX.stopAmb();
  clearVac();
  lab();
}
onBeforeGo(pauseRecording);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && curP >= 0) pauseRecording();
});
async function play(i, full, resume) {
  cancelAnimationFrame(recordingFrame);
  recordingFrame = 0;
  const m = ++tok,
    el = $('#lg' + i);
  if (!el) return;
  const rid = REC[i][0],
    soft = !!el.closest('.coll');
  const sw = (ms) => wait(Math.max(10, Math.round(ms / recSpd)));
  el.classList.toggle('inst', !!full);
  clearVac();
  SFX.stopAmb();
  const A = REC[i][3].split('\n');
  let st = RS[i];
  if (!resume || !st || full) {
    el.innerHTML = '';
    st = RS[i] = { l: 0, c: 0, sp: null };
  }
  const stopMap = {
    '01': '00:34',
    '02': '01:25',
    '06': '05:19',
    'P-01': '06:46',
    'I-05/04': '00:54',
    'I-05/06': '04:02',
    'C-06': '頭頂傳來電流雜音',
  };
  const ambDead =
    resume && stopMap[rid] && A.slice(0, st.l).some((x) => x.slice(2).startsWith(stopMap[rid]));
  if (!full && !ambDead) {
    if (rid === 'P-06' || rid === 'C-05') SFX.startRain();
    else if (rid === 'C-04') SFX.startDrip();
    else if (rid === 'P-03') SFX.startClock();
    else if (rid === 'I-05/04') SFX.startErraticClock();
    else if (rid === '02' || rid === 'P-04') SFX.startHum('lamp');
    else if (rid === '05' || rid === '01') SFX.startHum('fridge');
    else if (rid === '06' || rid === 'I-05/06') SFX.startHum('static');
    else if (rid === 'P-01') SFX.startHum('quietStatic');
    else if (rid === 'C-03') SFX.startHum('fan');
    else if (rid === 'C-02') SFX.startHum('warm');
    else if (rid === 'C-06') SFX.startHum('tense');
  }
  const cueSfx = (raw) => {
    if (rid === '01') {
      if (raw.startsWith('00:00')) SFX.coinDrop();
      else if (raw.startsWith('00:07')) SFX.dropBounce();
      else if (raw.startsWith('00:34')) SFX.stopAmb();
      else if (raw.startsWith('00:47')) SFX.signalCut();
    } else if (rid === '02') {
      if (raw.startsWith('00:00')) SFX.knock('tap');
      else if (raw.startsWith('00:09')) SFX.door();
      else if (raw.startsWith('00:18') || raw.startsWith('01:02')) SFX.chairScrape();
      else if (raw.startsWith('00:32')) SFX.setHumTension(true);
      else if (raw.startsWith('01:14')) SFX.setHumTension(false);
      else if (raw.startsWith('01:25')) {
        SFX.stopAmb();
        SFX.latch();
      }
    } else if (rid === '03') {
      if (raw.startsWith('00:00')) SFX.radioStart();
      else if (raw.startsWith('00:18')) SFX.surroundPressure();
      else if (raw.startsWith('00:40')) SFX.staticBurst(1.8, 0.04);
      else if (raw.startsWith('00:55')) SFX.metalClang();
      else if (raw.startsWith('01:09')) SFX.metalLift();
      else if (raw.startsWith('01:16')) SFX.heavyThud();
      else if (raw.startsWith('01:30')) {
        SFX.vacuumCut();
        SFX.stopAmb(true);
        el.classList.add('fx-vacuum');
      }
    } else if (rid === '04') {
      if (raw.startsWith('00:00')) SFX.rubble();
      else if (raw.startsWith('00:38')) SFX.latch();
      else if (raw.startsWith('01:25')) SFX.knock('single');
      else if (raw.startsWith('03:40')) SFX.coughPop();
    } else if (rid === '05') {
      if (raw.startsWith('00:00')) SFX.beep();
      else if (raw.startsWith('00:11')) SFX.staticBurst(0.35, 0.035);
      else if (raw.startsWith('00:52')) SFX.zipper();
      else if (raw.startsWith('01:48')) SFX.latch();
    } else if (rid === '06') {
      if (raw.startsWith('00:00')) SFX.radioStart();
      else if (raw.startsWith('00:19')) SFX.staticBurst(1.1, 0.035);
      else if (raw.startsWith('00:31')) SFX.lowPulse();
      else if (raw.startsWith('01:24') || raw.startsWith('02:42')) SFX.glassBreak();
      else if (raw.startsWith('03:02') || raw.startsWith('05:05')) SFX.rubble();
      else if (raw.startsWith('03:30') || raw.startsWith('04:05')) SFX.bladeClash();
      else if (raw.startsWith('03:51')) SFX.carousel();
      else if (raw.startsWith('05:19')) {
        SFX.stopAmb();
        SFX.powerDown();
      } else if (raw.startsWith('06:48')) SFX.door();
      else if (raw.startsWith('07:51')) SFX.staticBurst(0.9, 0.032);
    } else if (rid === 'P-01') {
      if (raw.startsWith('00:00')) SFX.knock('tap');
      else if (raw.startsWith('00:13')) SFX.flicker();
      else if (raw.startsWith('00:48')) SFX.zipper();
      else if (raw.startsWith('03:01')) SFX.footsteps(3, false);
      else if (raw.startsWith('04:51')) SFX.staticBurst(0.5, 0.025);
      else if (raw.startsWith('05:27')) SFX.pipeWater();
      else if (raw.startsWith('06:18')) SFX.ventWhoosh();
      else if (raw.startsWith('06:46')) {
        SFX.stopAmb(true);
        SFX.softBreath();
      }
    } else if (rid === 'P-02') {
      if (raw.startsWith('00:00')) SFX.footsteps(4, false);
      else if (raw.startsWith('00:10')) SFX.knock('tap');
      else if (raw.startsWith('01:14')) SFX.powerDown();
      else if (raw.startsWith('01:39')) SFX.latch();
      else if (raw.startsWith('01:54')) SFX.door();
    } else if (rid === 'P-03') {
      if (raw.startsWith('00:00')) SFX.radioStart();
      else if (raw.startsWith('00:08')) SFX.door();
      else if (raw.startsWith('00:24')) SFX.paperCrumple();
      else if (raw.startsWith('00:50')) SFX.latch();
      else if (raw.startsWith('01:28')) SFX.door();
    } else if (rid === 'P-04') {
      if (raw.startsWith('00:00')) SFX.packetTear();
      else if (raw.startsWith('00:11')) {
        SFX.flicker();
        SFX.setHumTension(true);
      } else if (raw.startsWith('00:38')) SFX.feedback(0.7);
      else if (raw.startsWith('01:12')) SFX.feedback(0.95);
      else if (raw.startsWith('01:16')) SFX.click();
      else if (raw.startsWith('02:34')) {
        SFX.click();
        SFX.setHumTension(false);
      }
    } else if (rid === 'P-05') {
      if (raw.startsWith('00:00')) SFX.beep(880);
      else if (raw.startsWith('00:17') || raw.startsWith('01:02')) SFX.meow();
      else if (raw.startsWith('00:31')) SFX.plasticRustle();
      else if (raw.startsWith('00:49')) SFX.keysJingle();
      else if (raw.startsWith('01:31')) SFX.footsteps(2, false);
      else if (raw.startsWith('01:40')) SFX.catScratch();
    } else if (rid === 'P-06') {
      if (raw.startsWith('00:00')) {
        SFX.radioStart();
        setTimeout(() => {
          if (m === tok && !document.hidden) SFX.door();
        }, 160);
      } else if (raw.startsWith('00:42')) SFX.heavyThud();
      else if (raw.startsWith('01:30')) {
        SFX.softenRain();
        SFX.chairScrape();
      }
    } else if (rid === 'P-07') {
      if (raw.startsWith('00:00')) SFX.pen();
      else if (raw.startsWith('00:48') || raw.startsWith('01:35')) SFX.page();
      else if (raw.startsWith('02:36')) SFX.pageFlipBurst();
      else if (raw.startsWith('02:51')) SFX.chairScrape();
    } else if (rid === 'P-08') {
      if (raw.startsWith('00:00')) SFX.door();
      else if (raw.startsWith('00:09') || raw.startsWith('01:28')) SFX.knock('single');
      else if (raw.startsWith('00:31')) SFX.footsteps(3);
      else if (raw.startsWith('00:56')) SFX.chairScrape();
      else if (raw.startsWith('01:10')) SFX.corridorShift();
      else if (raw.startsWith('01:44')) SFX.door();
    } else if (rid === 'I-05/01') {
      if (raw.startsWith('00:00')) SFX.heavyThud();
      else if (raw.startsWith('01:12')) SFX.knock('uneven');
      else if (raw === '……咳。') SFX.coughPop();
      else if (raw.startsWith('02:16')) SFX.coughPop(-0.65);
    } else if (rid === 'I-05/02') {
      if (raw.startsWith('00:09')) SFX.echoWhisp();
      else if (raw.startsWith('00:25')) SFX.gazePing();
      else if (raw.startsWith('00:56')) SFX.coinDrop();
    } else if (rid === 'I-05/03') {
      if (raw.startsWith('00:00')) SFX.knock('even');
      else if (raw.startsWith('00:07')) SFX.tapeStop();
      else if (raw.startsWith('01:15')) SFX.knock('tap');
      else if (raw.startsWith('01:58')) SFX.tapeRewind();
      else if (raw.startsWith('02:19')) SFX.knock('single');
    } else if (rid === 'I-05/04') {
      if (raw.startsWith('00:00')) SFX.capTwist(true);
      else if (raw.startsWith('00:54')) {
        SFX.stopAmb(true);
        SFX.tapeRewind();
      } else if (raw.startsWith('01:44')) SFX.tick(true);
      else if (raw.startsWith('02:36')) SFX.capTwist(false);
    } else if (rid === 'I-05/05') {
      if (raw.startsWith('00:11')) SFX.staticBurst(0.5, 0.03);
      else if (raw.startsWith('00:35')) SFX.clap();
      else if (raw === '……咳。') SFX.coughPop(-0.45);
      else if (raw.startsWith('02:54')) SFX.softBreath();
    } else if (rid === '__U006__') {
      if (raw.startsWith('00:01')) SFX.coughPop();
      else if (raw.startsWith('00:02')) SFX.softBreath();
    } else if (rid === 'C-02') {
      if (raw.startsWith('畫面沒有焦點')) SFX.dishClink();
      else if (raw.startsWith('玻璃杯底磕上桌面') || raw.startsWith('他順手把玻璃杯往一旁推開了些'))
        SFX.glassClink();
      else if (raw.startsWith('木椅在地上刮出一小段輕響')) SFX.chairScrape();
      else if (raw.startsWith('桌上熱鬧的雜音不知不覺沉了下去')) SFX.soupSimmer();
    } else if (rid === 'C-03') {
      if (raw.startsWith('一聲硬悶在袖口裡的咳嗽')) SFX.keyBurst();
      else if (raw.startsWith('一連串止不住的乾咳')) SFX.mugSet();
      else if (raw.startsWith('幾聲沒力氣的乾笑') || raw.startsWith('椅輪在地磚上滑開一小段'))
        SFX.chairScrape();
      else if (raw.startsWith('滑鼠點擊了兩下') || raw.startsWith('滑鼠按下一聲清脆的存檔鍵'))
        SFX.click();
    } else if (rid === 'C-04') {
      if (raw.startsWith('一陣拉鍊聲與翻找聲')) SFX.zipper();
      else if (raw.startsWith('餅乾被咬碎的聲音')) SFX.crunch();
      else if (raw.startsWith('接著是一陣鋁箔紙邊緣細微的劈啪聲')) SFX.foilCrackle();
      else if (raw.startsWith('罐頭滑動聲')) SFX.sizzle();
    } else if (rid === 'C-05') {
      if (raw.startsWith('紙頁嘩啦翻過一頁') || raw.startsWith('幾聲沒憋住的輕笑')) SFX.page();
      else if (raw.startsWith('木椅挪動了一下')) SFX.chairScrape();
      else if (raw.startsWith('窗外的雨忽然下急了一陣')) SFX.swellRain();
    } else if (rid === 'C-06') {
      if (raw.startsWith('牆面持續傳來碎裂聲')) SFX.rubble();
      else if (raw.startsWith('周圍的聲音逐漸遠去')) SFX.muffleAmb(true);
      else if (raw.startsWith('頭頂傳來電流雜音')) {
        SFX.stopAmb();
        SFX.powerDown();
      } else if (raw.startsWith('牆面上的陰影開始變形')) SFX.shadowWhoosh();
      else if (raw.startsWith('手腳開始發冷')) SFX.heartbeat();
      else if (raw.startsWith('黑影從他身後一根根刺出來')) SFX.shadowPierce();
    }
  };
  if (rid === '__U006__') obsMark('heardU006', true);
  curP = full ? -1 : i;
  lab();
  let fol = true;
  el.onscroll = () => {
    fol = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };
  el.scrollIntoView({ block: 'nearest' });
  const fl = () => {
    if (!fol || recordingFrame) return;
    recordingFrame = requestAnimationFrame(() => {
      recordingFrame = 0;
      if (m === tok && fol && el.isConnected) el.scrollTop = el.scrollHeight;
    });
  };
  for (; st.l < A.length; st.l++, st.c = 0, st.sp = null) {
    if (m != tok) return;
    el.style.setProperty('--rec-progress', (st.l / A.length) * 100 + '%');
    const s = A[st.l],
      k = s[0],
      raw = s.slice(2);
    if (!st.sp) {
      if (rid === 'P-01' && !full && s.includes('那就 Shade 吧') && !play._nt) {
        play._nt = 1;
        toast('它第一次有了名字。');
      }
      st.sp = line(el, s);
      if (rid === 'I-05/02' && raw.startsWith('覆蓋整個空間'))
        st.sp.parentNode.classList.add('fx-surround');
      if (rid === 'I-05/02' && raw === '這裡？') st.sp.parentNode.classList.add('fx-pinpoint');
      if (full && rid === 'I-05/06' && raw.includes('能有你這樣的搭檔，真是我的——'))
        st.sp.parentNode.classList.add('fx-slip-done');
    }
    const sp = st.sp,
      x = k == 'n' ? '（' + raw + '）' : k == 'i' ? '↳ ' + raw : raw;
    if (full) {
      sp.textContent = x;
      continue;
    }
    const glitch = k == 'n' && /【(?:訊號|音軌|聲道)異常/.test(raw);
    const hush = k == 'n' && /靜默|空白|沉默|停頓|無人應答|無回應|真空/.test(raw);
    if (soft && st.c == 0) sp.parentNode.style.display = 'none';
    if (st.c == 0) {
      fl();
      if (!soft) cueSfx(raw);
      const pre = glitch
        ? 380
        : k == 'i'
          ? 1100
          : k == 'n'
            ? 900
            : k == 's' || k == 'u'
              ? 780
              : 560;
      await sw(pre);
      if (m != tok) return;
    }
    if (soft) {
      if (st.c < x.length) {
        cueSfx(raw);
        sp.parentNode.style.display = '';
        sp.textContent = x;
        st.c = x.length;
        fl();
        const hold = Math.min(2600, 450 + x.length * 48) + (k == 'i' ? 450 : hush ? 500 : 0);
        await sw(hold);
        if (m != tok) return;
      }
      continue;
    }
    const base = glitch
      ? 18
      : k == 'i'
        ? 65
        : k == 's' || k == 'u'
          ? 58
          : k == 'b'
            ? 46
            : k == 'a'
              ? raw.startsWith('……') || raw.startsWith('——')
                ? 52
                : 38
              : 30;
    while (st.c < x.length) {
      if (!sp.firstChild) sp.append(document.createTextNode(x.slice(0, st.c)));
      sp.firstChild.appendData(x[st.c++]);
      fl();
      const ch = x[st.c - 1],
        nx = x[st.c];
      let d = base;
      if (!glitch) {
        if (ch === '…' || ch === '—') d += nx === ch ? 25 : 250;
        else if ('。？！?!'.includes(ch)) d += 190;
        else if ('，、；,;'.includes(ch)) d += 90;
      }
      await sw(d);
      // A pause during the last character must also cancel the following cue.
      if (m !== tok) return;
    }
    /* I-05/06 模仿崩解：特工聲線滑落成 Shade */
    if (rid === 'I-05/06' && raw.includes('能有你這樣的搭檔，真是我的——')) {
      SFX.tapeSlowDown();
      sp.parentNode.classList.add('fx-slip');
      await sw(1150);
      if (m != tok) return;
    }
    /* REC-03 原名三秒真空靜止 */
    if (rid === '03' && raw.startsWith('01:30')) {
      await wait(reduceMotion.matches ? 300 : 2200);
      if (m != tok) return;
      el.classList.remove('fx-vacuum');
    }
    if (hush) {
      await sw(680);
      if (m != tok) return;
    }
  }
  if (m != tok && !full) return;
  SFX.stopAmb();
  el.classList.remove('fx-vacuum');
  el.style.setProperty('--rec-progress', '100%');
  RS[i] = null;
  if (curP === i) curP = -1;
  lab();
  if (full) el.scrollTop = 0;
  else fl();
  document.dispatchEvent(new CustomEvent('rec:ended', { detail: { id: rid, index: i } }));
}
/* U-006 隱藏閉環 + I-05 播放結束後靜默重排（不影響當前開啟項與 I-05/06） */
document.addEventListener('rec:ended', (e) => {
  if (!e.detail || cur !== 'rec') return;
  const rid = e.detail.id;
  const gs = $$('#main details.rg'),
    g = gs[gs.length - 1];
  if (!g) return;
  if (rid === lastAnomaly) {
    if (g.querySelector('[data-u006]')) return;
    const idx = recordingIndex.get('__U006__');
    if (idx === undefined) return;
    const r = REC[idx],
      d = document.createElement('details');
    d.dataset.u006 = '1';
    d.style.animation = 'htlIn .5s ease-out';
    d.innerHTML = `<summary>紀錄 ——：未命名 <span class="priv-flag">未編號・00:04</span></summary><div class="lgd" style="color:var(--mut)">${r[2]}</div><button data-p="${idx}">▶ 播放</button> <button data-f="${idx}">展示紀錄</button> <button data-x>■ 停止</button><div class="lg" id="lg${idx}"></div>`;
    g.append(d);
    return;
  }
  if (I05_IDS.includes(rid)) {
    const cands = [...g.querySelectorAll(':scope > details[data-rid]')].filter(
      (d) => d.dataset.rid !== rid && d.dataset.rid !== lastAnomaly && !d.open,
    );
    if (cands.length >= 2) {
      const a = cands[(Math.random() * cands.length) | 0];
      const rest = cands.filter((x) => x !== a);
      const b = rest[(Math.random() * rest.length) | 0];
      const ph = document.createElement('span');
      a.before(ph);
      b.before(a);
      ph.replaceWith(b);
      i05Order = [...g.querySelectorAll(':scope > details[data-rid]')].map((d) => d.dataset.rid);
    }
  }
});
$('#main').addEventListener('click', (e) => {
  if (cur !== 'rec' && cur !== 'coll') return;
  const t = e.target.closest('button');
  if (!t) return;
  const isColl = cur === 'coll';
  if (t.dataset.spd != null) {
    SFX.click();
    recSpd = REC_SPDS[(REC_SPDS.indexOf(recSpd) + 1) % REC_SPDS.length];
    t.textContent = '速度：' + recSpd + 'x';
    return;
  }
  if (t.dataset.p != null) {
    const i = +t.dataset.p,
      pausing = curP === i;
    isColl ? SFX.noteTap(pausing) : SFX.click();
    if (pausing) {
      pauseRecording();
    } else play(i, 0, !!RS[i]);
  } else if (t.dataset.f != null) {
    isColl ? SFX.page() : SFX.click();
    play(+t.dataset.f, 1);
  } else if (t.dataset.x != null) {
    isColl ? SFX.noteClose() : SFX.tapeStop();
    pauseRecording();
    const box = t.closest('details,.bk-pg'),
      p = box && box.querySelector('[data-p]');
    if (p) {
      const idx = +p.dataset.p;
      RS[idx] = null;
      const lg = $('#lg' + idx);
      if (lg) {
        lg.innerHTML = '';
        lg.style.removeProperty('--rec-progress');
      }
    }
    lab();
  }
});

;

/* ===== js/collection.js ===== */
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

;
