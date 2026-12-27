/* ---------- 停留觀察、麵包屑與跨頁返回歷史 ---------- */
(function () {
  const SK = 'lv616_seen_v1';
  let seen = {};
  try {
    seen = JSON.parse(localStorage.getItem(SK) || '{}') || {};
  } catch (_) {}
  const save = () => {
    try {
      localStorage.setItem(SK, JSON.stringify(seen));
    } catch (_) {}
  };
  let sw = [],
    swCool = 0,
    prev = null,
    dwell = 0,
    dwellMs = 0,
    dwellFired = false,
    timer = null;
  const say = (t, ms) =>
    setTimeout(() => {
      if (!document.hidden) toast(t);
    }, ms || 900);
  const limitFor = (n) => Math.round(Math.min(300, Math.max(50, (n / 6) * 1.6))) * 1000;
  function arm() {
    clearInterval(timer);
    dwellMs = 0;
    dwellFired = false;
    const m = $('#main'),
      n = m ? m.textContent.replace(/\s+/g, '').length : 0;
    dwell = limitFor(n);
    timer = setInterval(() => {
      const app = $('#app');
      if (!app || app.style.display !== 'block' || document.hidden || $('dialog[open]')) return;
      dwellMs += 1000;
      if (!dwellFired && dwellMs >= dwell) {
        dwellFired = true;
        toast('還沒看完嗎？');
      }
    }, 1000);
  }
  onEnterApp(() => {
    dwellMs = 0;
  });
  onAfterGo(({ to }) => {
    if (to && to !== prev) {
      if (to === 'unf' && !seen.unf) {
        seen.unf = 1;
        save();
        say('你找到這裡了。', 1100);
      }
      if (prev !== null) {
        const n = Date.now();
        sw.push(n);
        if (sw.length > 6) sw.shift();
        if (sw.length === 6 && (sw[5] - sw[0]) / 5 <= 5000 && n > swCool) {
          swCool = n + 60000;
          sw = [];
          say('你在找什麼？', 1300);
        }
      }
    }
    prev = to;
    arm();
  });

  /* 麵包屑 */
  onAfterGo(({ to }) => {
    const m = $('#main');
    if (!m || !P[to]) return;
    m.querySelectorAll('.crumb').forEach((e) => e.remove());
    if (to === 'home') return;
    const g = GR.find(([, ids]) => ids.includes(to)),
      gn = g ? g[0].slice(5) : to === 'search' ? '檢索' : '',
      lk = P[to].l > clr;
    const h =
      '<nav class="crumb" aria-label="目前位置"><a href="#" data-crumb="home">M.E.G.CN</a><i>/</i><span>' +
      gn +
      '</span><i>/</i><b>' +
      (lk ? LOCK_ICON : '') +
      P[to].n +
      '</b></nav>';
    m.insertAdjacentHTML('afterbegin', h);
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('[data-crumb]');
    if (a) {
      e.preventDefault();
      SFX.uiTick();
      go('home');
    }
  });

  /* 跳轉歷史返回膠囊 */
  const MAX = 20,
    stack = [];
  let flag = false,
    returning = false,
    pill = null;
  const snap = () => ({ id: cur, y: scrollY, o: $$('#main details').map((d) => d.open) });
  const ttl = (id) => (P[id] && P[id].n) || id;
  function ensure() {
    if (pill) return pill;
    pill = document.createElement('button');
    pill.id = 'bkpill';
    pill.type = 'button';
    pill.hidden = true;
    pill.onclick = () => {
      SFX.uiTick();
      try {
        if (history.state && history.state.lvBack != null) {
          history.back();
          return;
        }
      } catch (_) {}
      doBack();
    };
    document.body.append(pill);
    return pill;
  }
  function render() {
    const p = ensure();
    if (!stack.length) {
      p.hidden = true;
      return;
    }
    const s = stack[stack.length - 1];
    p.hidden = false;
    p.textContent = '';
    p.innerHTML =
      '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4 3 9l5 5"/><path d="M3 9h9a5 5 0 0 1 5 5v1"/></svg>';
    const l = document.createElement('span');
    l.className = 'bk-l';
    l.textContent = '返回';
    const n = document.createElement('span');
    n.className = 'bk-n';
    n.textContent = ttl(s.id);
    p.append(l, n);
    p.setAttribute('aria-label', '返回上一頁：' + ttl(s.id));
  }
  function doBack() {
    const s = stack.pop();
    if (!s) {
      render();
      return;
    }
    returning = true;
    try {
      go(s.id);
    } finally {
      returning = false;
    }
    const fix = () => {
      const ds = $$('#main details');
      if (ds.length === s.o.length)
        ds.forEach((d, i) => {
          if (d.open !== s.o[i]) d.open = s.o[i];
        });
      scrollTo({ top: s.y, behavior: 'instant' });
    };
    setTimeout(fix, 80);
    setTimeout(() => {
      if (Math.abs(scrollY - s.y) > 40) scrollTo({ top: s.y, behavior: 'instant' });
    }, 260);
    render();
  }
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest && e.target.closest('a[data-go]'),
        b = e.target.closest && e.target.closest('button[onclick*="go("]');
      const t = a
        ? a.dataset.go
        : b
          ? (b.getAttribute('onclick').match(/go\('(\w+)'\)/) || [])[1]
          : null;
      if (!t || t === cur || !P[t]) return;
      stack.push(snap());
      if (stack.length > MAX) stack.shift();
      flag = true;
      setTimeout(() => {
        flag = false;
      }, 0);
      try {
        history.pushState({ lvBack: stack.length }, '');
      } catch (_) {}
    },
    true,
  );
  onBeforeGo(() => {
    const link = flag;
    flag = false;
    if (!link && !returning) stack.length = 0;
  });
  onAfterGo(render);
  addEventListener('popstate', () => {
    if (stack.length) doBack();
  });
})();
