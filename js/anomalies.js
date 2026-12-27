/* ---------- 盲點微變（視線離開／再次開啟後的介面異常） ---------- */
(function () {
  let rulesVisit = 0,
    ex08Opens = 0,
    i02Seen = false,
    io = null;
  const clearIO = () => {
    if (io) {
      io.disconnect();
      io = null;
    }
  };
  onBeforeGo(clearIO);
  onAfterGo(({ to, allowed }) => {
    clearIO();
    if (!allowed) return;
    const m = $('#main');
    if (!m) return;

    /* U-001：房間規則頁末端多出一行字，再次開啟時已不在原位 */
    if (to === 'rules') {
      rulesVisit++;
      const p = document.createElement('p');
      p.className = 'it u001-drift';
      p.textContent = '他們把規則寫得很整齊。';
      const nxtEl = m.querySelector('.nxt,.rel');
      const readH = $('#rules-reading');
      const abortH = $('#rules-abort');
      if (rulesVisit % 3 === 1) {
        nxtEl ? nxtEl.before(p) : m.append(p);
      } else if (rulesVisit % 3 === 2 && readH) {
        readH.before(p);
      } else if (rulesVisit % 3 === 0 && abortH) {
        abortH.before(p);
      }
      if (p.isConnected && 'IntersectionObserver' in window) {
        let seen = false,
          shifted = false;
        io = new IntersectionObserver(
          (es) => {
            for (const e of es) {
              if (e.isIntersecting) seen = true;
              else if (seen && !shifted) {
                shifted = true;
                const target = readH || abortH;
                if (target && target.isConnected) {
                  target.after(p);
                  SFX.pen();
                }
                clearIO();
              }
            }
          },
          { threshold: 0.2 },
        );
        io.observe(p);
      }
    }

    /* EX-08：視線離開再回看，或收合後重開時，時間與截圖細節微微錯位 */
    if (to === 'exp') {
      const ex = $('#ex-08');
      if (ex) {
        let shifted = false,
          inView = false,
          seenOpen = false,
          leftAfterSeen = false;
        const applyShift = () => {
          if (shifted) return;
          shifted = true;
          SFX.clockBackTick();
          const w = document.createTreeWalker(ex, NodeFilter.SHOW_TEXT);
          let nd;
          while ((nd = w.nextNode())) {
            if (nd.nodeValue.includes('72:00:00')) {
              nd.nodeValue = nd.nodeValue.replace('72:00:00', '71:59:59');
              break;
            }
          }
          if (!ex.querySelector('.u08-echo')) {
            const s = document.createElement('p');
            s.className = 'note u08-echo';
            s.innerHTML =
              '〔檢視紀錄比對異常：此檔案先前快取顯示之倒數讀數與現行版本相差一秒。<span class="it">（第一小時就在了。）</span>〕';
            ex.append(s);
          }
        };
        ex.addEventListener('toggle', () => {
          if (!ex.open) return;
          const r = ex.getBoundingClientRect();
          if (inView || (r.bottom > 0 && r.top < innerHeight)) seenOpen = true;
          if (++ex08Opens >= 2) applyShift();
        });
        if ('IntersectionObserver' in window) {
          io = new IntersectionObserver(
            (es) => {
              for (const e of es) {
                inView = e.isIntersecting;
                if (e.isIntersecting) {
                  if (leftAfterSeen && ex.open) {
                    applyShift();
                    clearIO();
                  } else if (ex.open) seenOpen = true;
                } else if (seenOpen) {
                  leftAfterSeen = true;
                }
              }
            },
            { threshold: 0.15 },
          );
          io.observe(ex);
        }
      }
    }

    /* U-003：I-02 空白紀錄器初次展開時殘留一句話，收合重開即恢復空白 */
    if (to === 'anom') {
      const i02 = $('#i-02');
      if (i02 && !i02Seen) {
        let added = null;
        i02.addEventListener('toggle', () => {
          if (i02.open && !i02Seen && !added) {
            added = document.createElement('span');
            added.className = 'it';
            added.style.cssText = 'display:block;margin-top:.45em;opacity:.76';
            added.textContent = '「我也想錄下來。」';
            i02.append(added);
            SFX.tapeEngage();
          } else if (!i02.open && added) {
            added.remove();
            added = null;
            i02Seen = true;
          }
        });
      }
    }
  });
})();
