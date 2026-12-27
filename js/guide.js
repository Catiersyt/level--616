/* First-visit assistance is separate from story progress and authentication. */
(() => {
  const KEY = 'level616-guide-v1';
  const fresh = { done: false, step: 0, opened: [], last: '', y: 0 };
  let state;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    state = {
      done: raw.done === true,
      step: Number.isInteger(raw.step) ? Math.max(0, Math.min(2, raw.step)) : 0,
      opened: Array.isArray(raw.opened) ? raw.opened.filter((id) => typeof id === 'string') : [],
      last: typeof raw.last === 'string' ? raw.last : '',
      y: Number.isFinite(raw.y) ? Math.max(0, raw.y) : 0,
    };
  } catch (_) {
    state = { ...fresh, opened: [] };
  }
  const accessible = (id) =>
    P[id] &&
    id !== 'search' &&
    P[id].l <= clr &&
    (id !== 'coll' || EGG.coll) &&
    (id !== 'talk' || found);
  const resume = accessible(state.last) ? { id: state.last, y: state.y } : null;
  let awaitingResume = !!resume;
  let entered = false;
  let guide;
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (_) {}
  };
  const steps = [
    ['第一次閱覽', '這裡的檔案可以自由翻閱，也藏著可以操作的線索。先從目錄挑一份感興趣的紀錄。'],
    [
      '辨認線索',
      '帶底線的索引可以跳轉，檔案標題可以展開。部分物件也會回應觸碰，聲音關閉時仍可探索。',
    ],
    [
      '需要一點方向？',
      '鎖住的檔案需要確認身分。認證視窗裡的「提示」可以逐層查看，想自己找時也能先略過。',
    ],
  ];
  function stage() {
    if (found) return '私人頻道已開放，仍可回頭探索其他檔案。';
    if (EGG.coll) {
      const collection = COLL_IDS.filter((id) => EGG.collSeen.includes(id)).length;
      const anomalies = I05_IDS.filter((id) => EGG.heard.includes(id)).length;
      return `收藏已開放 · 已讀取 ${collection}/${COLL_IDS.length} · I-05 ${anomalies}/${I05_IDS.length}`;
    }
    if (clr >= 3) {
      if (EGG.gotKey) return '角落的對話留下了下一道入口，忘記時可以再問一次。';
      if (EGG.trig) return '有人想和你說話。留意畫面角落的對話。';
      const count = EGG_ORD.filter((id) => EGG.heard.includes(id)).length;
      return `通訊與錄音已開放 · REC 與 P 系列已讀取 ${count}/${EGG_ORD.length}`;
    }
    return clr === 2
      ? '研究資料已開放，可繼續比對檔案中的稱呼。'
      : '一般資料可自由閱覽，鎖定檔案也留有認證線索。';
  }
  function markNav() {
    $$('#nav button').forEach((button) => {
      const id = button.dataset.page;
      if (!id || button.dataset.guideOpened || !accessible(id) || !state.opened.includes(id))
        return;
      button.dataset.guideOpened = 'true';
      button.title = '已開啟 · ' + P[id].n;
      if (!button.querySelector('.guide-opened')) {
        const badge = document.createElement('i');
        badge.className = 'guide-opened';
        badge.textContent = '✓';
        badge.setAttribute('aria-hidden', 'true');
        button.append(badge);
      }
    });
  }
  function render() {
    if (!guide) return;
    guide.dataset.done = String(state.done);
    const progress = guide.querySelector('[data-guide-stage]');
    const text = stage();
    if (progress.textContent !== text) progress.textContent = text;
    const body = guide.querySelector('[data-guide-lesson]');
    body.hidden = state.done;
    guide.querySelector('[data-guide-replay]').hidden = !state.done;
    if (!state.done) {
      const [title, text] = steps[state.step];
      body.querySelector('h3').textContent = title;
      body.querySelector('p').textContent = text;
      body.querySelector('[data-guide-count]').textContent = `${state.step + 1} / ${steps.length}`;
      body.querySelector('[data-guide-next]').textContent = state.step === 2 ? '知道了' : '繼續';
    }
    const back = guide.querySelector('[data-guide-resume]');
    back.hidden = !resume || !accessible(resume.id);
    if (!back.hidden) back.textContent = '繼續上次 · ' + P[resume.id].n;
    markNav();
  }
  function remember(y) {
    if (!entered || awaitingResume || !accessible(cur)) return;
    if (!state.opened.includes(cur)) state.opened.push(cur);
    state.last = cur;
    state.y = typeof y === 'number' ? y : scrollY;
    save();
  }
  function mount() {
    if (entered) return;
    entered = true;
    guide = document.createElement('section');
    guide.id = 'guide';
    guide.setAttribute('aria-label', '閱覽指引');
    guide.innerHTML =
      '<div class="guide-head"><span>閱覽指引</span><button type="button" data-guide-open>開啟指引</button><button type="button" data-guide-replay hidden>重看指引</button></div><p data-guide-stage></p><div data-guide-lesson><div class="guide-lesson-head"><h3></h3><span data-guide-count></span></div><p></p><div class="guide-actions"><button type="button" data-guide-skip>先自行探索</button><button type="button" data-guide-next>繼續</button></div></div><button type="button" data-guide-resume hidden></button><button type="button" data-guide-help>開啟認證與提示</button>';
    $('#side').insertBefore(guide, $('#nav'));
    guide.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-guide-open')) setMenu(true);
      else if (button.hasAttribute('data-guide-next')) {
        if (state.step === steps.length - 1) state.done = true;
        else state.step++;
      } else if (button.hasAttribute('data-guide-skip')) state.done = true;
      else if (button.hasAttribute('data-guide-replay')) {
        state.done = false;
        state.step = 0;
      } else if (button.hasAttribute('data-guide-help')) {
        openAuth();
      } else if (button.hasAttribute('data-guide-resume') && resume && accessible(resume.id)) {
        go(resume.id);
        scrollTo({ top: resume.y, behavior: 'instant' });
        remember();
      }
      save();
      render();
    });
    remember();
    render();
  }
  onEnterApp(mount);
  onBeforeGo(({ to }) => {
    // A blocked page or a transient search should keep the last reading position.
    if (!accessible(to)) remember();
  });

  onAfterGo(({ to, allowed }) => {
    if (!entered) return;
    if (allowed && accessible(to)) awaitingResume = false;
    remember(0);
    markNav();
  });
  document.addEventListener('nav:updated', render);
  document.addEventListener('rec:ended', render);
  document.addEventListener('egg:unlocked', render);
  document.addEventListener('egg:key', render);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) remember();
    else render();
  });
  addEventListener('pagehide', remember);
})();
