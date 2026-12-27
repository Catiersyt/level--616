/* Shared motion stays short and never delays a control's action. */
const motion = (() => {
  const active = new Map();
  const ease = 'cubic-bezier(.2,.7,.2,1)';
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
      duration: 220,
      easing: ease,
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
  const enter = (el, distance = 4, duration = 240) =>
    play(
      el,
      [
        { opacity: 0.65, transform: `translateY(${distance}px)` },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration },
    );

  document.documentElement.classList.add('motion-enabled');
  onBeforeGo(cancelAll);
  onAfterGo(() => {
    // The first render occurs behind the entrance. It should not spend frames there.
    if ($('#app').style.display !== 'block') return;
    // Animate the heading, not an entire multi-screen document surface.
    enter($('#main h2'));
    const selected = $('#nav .cur');
    play(selected, [{ opacity: 0.55 }, { opacity: 1 }], { duration: 160 });
  });
  onEnterApp(() => enter($('#main h2'), 5, 280));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAll();
  });
  reduceMotion.addEventListener?.('change', () => {
    if (reduceMotion.matches) cancelAll();
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('button');
    if (!button || button.disabled || button.closest('.shc,.coll') || button.hasAttribute('data-p'))
      return;
    // Opacity does not replace transforms used by the door and existing controls.
    play(button, [{ opacity: 0.68 }, { opacity: 1 }], { duration: 120 });
    if (button.matches('[data-exf]')) {
      const visible = $('#main details[data-ex]:not([hidden])');
      enter(visible, 3, 180);
    }
  });

  document.addEventListener(
    'toggle',
    (event) => {
      const details = event.target;
      if (details.tagName !== 'DETAILS' || !details.open || !details.closest('#main')) return;
      if (details.closest('.coll,.lg') || details.hasAttribute('data-rid')) return;
      // One animation per folder avoids one animation per paragraph in long documents.
      play(details, [{ opacity: 0.78 }, { opacity: 1 }], { duration: 180 });
    },
    true,
  );

  return Object.freeze({
    play,
    cancel,
    cancelAll,
    scroll: () => (reduceMotion.matches ? 'instant' : 'smooth'),
  });
})();
