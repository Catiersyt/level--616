/* Shared motion stays short and never delays a control's action. */
const motion = (() => {
  const active = new Map();
  const cancel = (el) => {
    const animation = active.get(el);
    if (animation) {
      active.delete(el);
      animation.cancel();
    }
  };
  const cancelAll = () => {
    for (const el of active.keys()) cancel(el);
  };
  const play = (el, keyframes, options = {}) => {
    if (!el) return null;
    cancel(el);
    if (reduceMotion.matches || document.hidden || !el.isConnected || !el.animate) return null;
    const animation = el.animate(keyframes, {
      ...options,
      fill: 'none',
    });
    active.set(el, animation);
    const release = () => {
      if (active.get(el) === animation) active.delete(el);
    };
    animation.addEventListener('finish', release, { once: true });
    animation.addEventListener('cancel', release, { once: true });
    return animation;
  };
  onBeforeGo(cancelAll);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAll();
  });
  reduceMotion.addEventListener?.('change', () => {
    if (reduceMotion.matches) cancelAll();
  });

  return Object.freeze({
    play,
    scroll: () => (reduceMotion.matches ? 'instant' : 'smooth'),
  });
})();
