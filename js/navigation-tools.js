/* ---------- 電腦端快捷鍵（/ 搜尋，←/→ 切換卷次，Esc 清除搜尋） ---------- */
(function () {
  const desk = matchMedia('(hover:hover) and (pointer:fine) and (min-width:861px)');
  const sq = $('#sq');
  if (desk.matches) sq.placeholder = '搜尋檔案內容…（按 / 聚焦）';
  sq.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      sq.value = '';
      sq.dispatchEvent(new Event('input'));
      sq.blur();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (!desk.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing)
      return;
    if ($('#app').style.display !== 'block' || $('dialog[open]')) return;
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable=true],.shc'))
      return;
    if (e.key === '/') {
      e.preventDefault();
      const t = (cur === 'search' && $('#srfIn')) || sq;
      t.focus();
      t.select();
      return;
    }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const i = ROUTE.findIndex((r) => r[0] === cur);
    if (i < 0) return;
    const d = e.key === 'ArrowRight' ? 1 : -1;
    for (let j = i + d; j >= 0 && j < ROUTE.length; j += d) {
      const k = ROUTE[j][0];
      if (P[k].l <= clr) {
        go(k);
        return;
      }
    }
  });
})();

/* ---------- 電腦端右側本頁目錄（≥1400px）與側欄可視高度適配 ---------- */
(function () {
  const shell = $('#shell'),
    side = $('#side');
  const toc = document.createElement('aside');
  toc.id = 'toc';
  toc.setAttribute('aria-label', '本頁索引');
  shell.append(toc);
  const kb = document.createElement('p');
  kb.id = 'kb';
  kb.textContent = '/ 搜尋　← → 上一頁／下一頁';
  side.append(kb);
  let items = [],
    raf = 0;
  const label = (el) => {
    const s = el.tagName === 'DETAILS' ? el.querySelector(':scope > summary') : el;
    if (!s) return '';
    const c = s.cloneNode(true);
    c.querySelectorAll('.sum-code').forEach((x) => x.append(' '));
    c.querySelectorAll('.stamp,.priv-flag,.rec-seen,.rec-prog,.ex-tag,.tag,.tg').forEach((x) =>
      x.remove(),
    );
    const t = c.textContent.replace(/\s+/g, ' ').trim();
    return t.length > 24 ? t.slice(0, 23) + '…' : t;
  };
  function spy() {
    raf = 0;
    if (!items.length || !toc.getClientRects().length) return;
    let k = -1;
    items.forEach((it, i) => {
      if (it.el.getBoundingClientRect().top <= 140) k = i;
    });
    const H = document.documentElement.scrollHeight;
    if (H > innerHeight + 20 && innerHeight + scrollY >= H - 6) k = items.length - 1;
    items.forEach((it, i) => it.a.classList.toggle('cur', i === k));
    if (toc.scrollHeight > toc.clientHeight) {
      if (k < 0) toc.scrollTop = 0;
      else {
        const a = items[k].a,
          t = a.offsetTop,
          h = a.offsetHeight;
        if (t < toc.scrollTop + 36) toc.scrollTop = Math.max(0, t - 36);
        else if (t + h > toc.scrollTop + toc.clientHeight - 24)
          toc.scrollTop = t + h - toc.clientHeight + 24;
      }
    }
  }
  addEventListener(
    'scroll',
    () => {
      if (!raf && items.length) raf = requestAnimationFrame(spy);
    },
    { passive: true },
  );
  // Matches the table of contents layout in responsive.css.
  const wide = matchMedia('(min-width: 1400px)');
  function build() {
    toc.textContent = '';
    items = [];
    if (!wide.matches) {
      shell.classList.remove('has-toc');
      return;
    }
    const els = $$('#main > h3:not([hidden]), #main > details:not([hidden])');
    if (els.length >= 3) {
      const h = document.createElement('span');
      h.textContent = '本頁索引';
      toc.append(h);
      els.forEach((el) => {
        const t = label(el);
        if (!t) return;
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = t;
        a.onclick = (e) => {
          e.preventDefault();
          SFX.uiTick();
          for (let n = el; n && n.id !== 'main'; n = n.parentElement)
            if (n.tagName === 'DETAILS') n.open = true;
          el.scrollIntoView({ behavior: motion.scroll(), block: 'start' });
        };
        toc.append(a);
        items.push({ el, a });
      });
    }
    shell.classList.toggle('has-toc', items.length >= 3);
    if (!raf) raf = requestAnimationFrame(spy);
  }
  onAfterGo(build);
  wide.addEventListener('change', build);
  document.addEventListener('toc:refresh', build);

  const desk = matchMedia('(min-width:861px)');
  let fitRaf = 0;
  function fit() {
    fitRaf = 0;
    let height = '';
    if (desk.matches) {
      const top = Math.max(10, shell.getBoundingClientRect().top);
      height = Math.max(160, innerHeight - top - 10) + 'px';
    } else if (side.classList.contains('open')) {
      const vh = window.visualViewport ? visualViewport.height : innerHeight,
        top = Math.max(0, side.getBoundingClientRect().top);
      height = Math.max(160, vh - top - 8) + 'px';
    }
    if (side.style.maxHeight !== height) side.style.maxHeight = height;
    if (wide.matches && toc.style.maxHeight !== height) toc.style.maxHeight = height;
  }
  const qFit = () => {
    if (!fitRaf) fitRaf = requestAnimationFrame(fit);
  };
  addEventListener('scroll', qFit, { passive: true });
  addEventListener('resize', qFit);
  new MutationObserver(qFit).observe(side, { attributes: true, attributeFilter: ['class'] });
  if (window.visualViewport) visualViewport.addEventListener('resize', qFit);
  onAfterGo(qFit);
  fit();
})();
