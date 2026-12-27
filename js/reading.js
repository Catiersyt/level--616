/* ---------- 閱讀進度條與回到頂端 ---------- */
document.body.insertAdjacentHTML('beforeend','<button id="up" aria-label="回到頂端">↑</button>');
(() => {
  const progress = $('#pg');
  const up = $('#up');
  let frame = 0;
  function update() {
    frame = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / max)) + ')';
    up.classList.toggle('on', scrollY > 600);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  onAfterGo(schedule);
  if (window.ResizeObserver) new ResizeObserver(schedule).observe($('#main'));
  up.onclick = () => {
    up.blur();
    if (scrollY <= 0) return;
    SFX.uiTick();
    scrollTo({ top: 0, behavior: motion.scroll() });
  };
})();
