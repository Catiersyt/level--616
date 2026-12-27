const isDk = () =>
  document.documentElement.dataset.theme === 'dark' ||
  (!document.documentElement.dataset.theme && darkMedia.matches);
const syncDarkClass = () => document.documentElement.classList.toggle('dk', isDk());
const hideShade = (k) =>
  typeof P !== 'undefined' && !!P[k] && ((P[k].l == 1 && !['talk', 'coll'].includes(k)) || !named);
const toast = (t) => {
  if (hideShade(cur)) t = t.replace(/Shade/g, '白日之影');
  if (
    typeof P !== 'undefined' &&
    P[cur] &&
    P[cur].l == 1 &&
    !['talk', 'coll'].includes(cur) &&
    !t.startsWith('筆記本')
  )
    t = t.replace(/特工/g, '某探員');
  const e = $('#toast');
  e.textContent = t;
  e.classList.add('on');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => e.classList.remove('on'), 2800);
};

/* ---------- 頁面切換鉤子 ---------- */
const hooks = { beforeGo: [], afterGo: [], onEnterApp: [] };
const onBeforeGo = (fn) => hooks.beforeGo.push(fn);
const onAfterGo = (fn) => hooks.afterGo.push(fn);
const onEnterApp = (fn) => hooks.onEnterApp.push(fn);
const runHooks = (list, payload) => {
  for (const fn of list) {
    try {
      fn(payload);
    } catch (_) {}
  }
};

/* ---------- 暗色主題注視效果 ---------- */
const eyeCanvas = document.createElement('canvas');
eyeCanvas.id = 'dark-eyes';
eyeCanvas.style.cssText =
  'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40;display:none';
document.body.appendChild(eyeCanvas);
const eyeCtx = eyeCanvas.getContext('2d');
let eyeW = 0,
  eyeH = 0,
  eyeWake = 0,
  eyes = [],
  eyeMouse = { x: innerWidth / 2, y: innerHeight / 2 },
  eyeRaf = 0,
  eyeAccent = '#8c83a8';
// A still cursor only needs a new frame for a blink.
function queueEyes() {
  clearTimeout(eyeWake);
  eyeWake = 0;
  if (!eyeRaf && !reduceMotion.matches && !document.hidden && isDk() && !eyesOff())
    eyeRaf = requestAnimationFrame(drawDarkEyes);
}
function trackEyes(e) {
  eyeMouse.x = e.clientX;
  eyeMouse.y = e.clientY;
  queueEyes();
}
addEventListener('pointermove', trackEyes, { passive: true });
addEventListener('pointerdown', trackEyes, { passive: true });
function resizeEyes() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  eyeW = innerWidth;
  eyeH = innerHeight;
  eyeCanvas.width = Math.round(eyeW * dpr);
  eyeCanvas.height = Math.round(eyeH * dpr);
  eyeCanvas.style.width = eyeW + 'px';
  eyeCanvas.style.height = eyeH + 'px';
  eyeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  eyes = Array.from(
    { length: Math.max(7, Math.min(16, Math.round((eyeW * eyeH) / 180000))) },
    () => ({
      x: Math.random() * eyeW,
      y: Math.random() * eyeH,
      scale: 0.75 + Math.random() * 0.65,
      blinkAt: Math.random() * 500,
    }),
  );
}
const eyesOff = () => !!document.getElementById('intro');
function refreshEyeAccent() {
  eyeAccent =
    getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#8c83a8';
}
function paintStaticEyes() {
  eyeCtx.clearRect(0, 0, eyeW, eyeH);
  eyeCanvas.style.display = 'block';
  eyeCtx.strokeStyle = eyeAccent;
  eyeCtx.globalAlpha = 0.3;
  eyeCtx.lineWidth = 1.2;
  eyes.forEach((e) => {
    eyeCtx.beginPath();
    eyeCtx.ellipse(e.x, e.y, 25 * e.scale, 11 * e.scale, 0, 0, Math.PI * 2);
    eyeCtx.stroke();
  });
  eyeCtx.globalAlpha = 1;
}
function drawDarkEyes(now) {
  eyeRaf = 0;
  if (!isDk() || document.hidden || eyesOff()) {
    eyeCanvas.style.display = 'none';
    eyeCtx.clearRect(0, 0, eyeW, eyeH);
    return;
  }
  const eyeTimer = now * .06;
  let wakeIn = 430;
  eyeCanvas.style.display = 'block';
  eyeCtx.clearRect(0, 0, eyeW, eyeH);

  eyes.forEach((e, i) => {
    const phase = (eyeTimer + e.blinkAt + i * 47) % 430;
    // Keep automatic blinks near 30 fps even on high-refresh displays.
    wakeIn = Math.min(wakeIn, phase < 9 ? 2 : 430 - phase);
    const blink = phase < 9 ? Math.max(0.08, Math.abs(phase - 4) / 4) : 1;
    const w = 25 * e.scale,
      h = 11 * e.scale * blink;
    eyeCtx.globalAlpha = 0.3;
    eyeCtx.strokeStyle = eyeAccent;
    eyeCtx.lineWidth = 1.2;
    eyeCtx.beginPath();
    eyeCtx.ellipse(e.x, e.y, w, h, 0, 0, Math.PI * 2);
    eyeCtx.stroke();
    if (blink > 0.45) {
      const dx = eyeMouse.x - e.x,
        dy = eyeMouse.y - e.y,
        dist = Math.hypot(dx, dy) || 1,
        shift = Math.min(7 * e.scale, dist * 0.055),
        px = e.x + (dx / dist) * shift,
        py = e.y + (dy / dist) * shift;
      eyeCtx.globalAlpha = 0.24;
      eyeCtx.fillStyle = eyeAccent;
      eyeCtx.beginPath();
      eyeCtx.ellipse(px, py, 4.5 * e.scale, 4.5 * e.scale, 0, 0, Math.PI * 2);
      eyeCtx.fill();
    }
  });
  eyeCtx.globalAlpha = 1;
  if (wakeIn <= 1) queueEyes();
  else eyeWake = setTimeout(queueEyes, wakeIn / .06);
}
function syncEyes() {
  clearTimeout(eyeWake);
  eyeWake = 0;
  if (eyeRaf) {
    cancelAnimationFrame(eyeRaf);
    eyeRaf = 0;
  }
  eyeCtx.clearRect(0, 0, eyeW, eyeH);
  if (!isDk() || document.hidden || eyesOff()) {
    eyeCanvas.style.display = 'none';
    return;
  }
  if (eyeW !== innerWidth || eyeH !== innerHeight) resizeEyes();
  refreshEyeAccent();
  if (reduceMotion.matches) {
    paintStaticEyes();
    return;
  }
  eyeRaf = requestAnimationFrame(drawDarkEyes);
}
addEventListener('resize', syncEyes);
document.addEventListener('visibilitychange', syncEyes);
reduceMotion.addEventListener?.('change', syncEyes);
darkMedia.addEventListener?.('change', () => {
  syncDarkClass();
  if (themePref === 'system') syncEyes();
});
onEnterApp(syncEyes);

/* ---------- 開場門扉 ---------- */
let clk = 0,
  introDone = false;
const door = $('#door'),
  intro = $('#intro');
const revealDoor = () => {
  door.classList.add('on');
  door.disabled = false;
};
const enterApp = (fromDoor = false) => {
  if (introDone) return;
  introDone = true;
  if (OBS.waitedDoor === null) obsMark('waitedDoor', !!fromDoor);
  if (fromDoor) SFX.door();
  clearTimeout(doorTimer);
  door.classList.add('on', 'open');
  door.disabled = true;
  $('#introSkip').disabled = true;
  const finish = () => {
    intro.remove();
    $('#app').style.display = 'block';
    runHooks(hooks.onEnterApp);
  };
  if (!fromDoor || reduceMotion.matches) return finish();
  setTimeout(() => {
    $('#app').style.display = 'block';
    intro.style.pointerEvents = 'none';
    intro.style.opacity = 0;
    setTimeout(finish, 360);
  }, 320);
};
const doorTimer = setTimeout(revealDoor, reduceMotion.matches ? 0 : 1800);
intro.addEventListener('click', (e) => {
  if (e.target !== door && e.target.id !== 'introSkip' && ++clk >= 3) revealDoor();
});
door.onclick = () => enterApp(true);
$('#introSkip').onclick = () => enterApp(false);

const syncSfxBtn = () => {
  const b = $('#sfxbtn');
  if (!b) return;
  b.textContent = SFX_LBLS[sfxVol];
  b.classList.toggle('off', sfxVol === 0);
  b.setAttribute('aria-pressed', String(sfxVol > 0));
};
syncSfxBtn();
$('#sfxbtn').onclick = () => {
  sfxVol = (sfxVol + 3) % 4;
  sfxOn = sfxVol > 0;
  saveState();
  syncSfxBtn();
  SFX.setVolume(sfxVol);
  if (sfxOn) SFX.click();
  toast(
    sfxVol === 0 ? '微音效已靜音。' : '音量已切換為：' + SFX_LBLS[sfxVol].replace('音效：', ''),
  );
};
