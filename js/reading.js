/* ---------- 閱讀進度條與回到頂端 ---------- */
document.body.insertAdjacentHTML('beforeend', '<button id="up" aria-label="回到頂端">↑</button>');
addEventListener(
  'scroll',
  () => {
    const h = document.documentElement;
    $('#pg').style.width = (scrollY / Math.max(1, h.scrollHeight - innerHeight)) * 100 + '%';
    $('#up').classList.toggle('on', scrollY > 600);
  },
  { passive: true },
);
$('#up').onclick = function () {
  this.blur();
  const y0 = scrollY;
  if (y0 <= 0) return;
  SFX.uiTick();
  if (reduceMotion.matches) {
    scrollTo(0, 0);
    return;
  }
  const T = Math.min(520, 260 + y0 / 12),
    t0 = performance.now();
  let stop = false;
  const halt = () => {
    stop = true;
  };
  ['wheel', 'touchstart', 'keydown'].forEach((k) =>
    addEventListener(k, halt, { once: true, passive: true }),
  );
  (function step(t) {
    if (stop) return;
    const p = Math.min(1, (t - t0) / T),
      e = 1 - Math.pow(1 - p, 3);
    scrollTo({ top: Math.round(y0 * (1 - e)), behavior: 'instant' });
    if (p < 1) requestAnimationFrame(step);
  })(t0);
};
