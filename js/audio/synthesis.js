/* 極簡程序化微音效（零外部音檔，點擊後延遲啟用 AudioContext） */
const SFX = (() => {
  let ctx = null,
    bus = null,
    rev = null,
    amb = null,
    pinkBuf = null,
    whiteBuf = null;
  const AC = window.AudioContext || window.webkitAudioContext;
  function makeIR(c) {
    const dur = 1.25,
      len = Math.floor(c.sampleRate * dur),
      buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const x = i / len;
        const env =
          Math.pow(1 - x, 2.6) * (i < c.sampleRate * 0.01 ? i / (c.sampleRate * 0.01) : 1);
        const w = Math.random() * 2 - 1;
        lp = lp * 0.65 + w * 0.35;
        d[i] = lp * env * 0.6;
      }
    }
    return buf;
  }
  function getCtx() {
    if (!sfxOn || sfxVol <= 0 || !AC) return null;
    try {
      if (!ctx) {
        ctx = new AC();
        const master = ctx.createGain();
        master.gain.value = SFX_VOLS[sfxVol] || 3.0;
        const warmth = ctx.createBiquadFilter();
        warmth.type = 'highshelf';
        warmth.frequency.value = 6500;
        warmth.gain.value = -1.6;
        master.connect(warmth);
        if (ctx.createDynamicsCompressor) {
          const comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -2.5;
          comp.knee.value = 4;
          comp.ratio.value = 16;
          comp.attack.value = 0.002;
          comp.release.value = 0.08;
          warmth.connect(comp);
          comp.connect(ctx.destination);
        } else warmth.connect(ctx.destination);
        bus = master;
        try {
          const cv = ctx.createConvolver(),
            rg = ctx.createGain();
          cv.buffer = makeIR(ctx);
          rg.gain.value = 0.38;
          cv.connect(rg);
          rg.connect(bus);
          rev = cv;
        } catch (_) {
          rev = null;
        }
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch (_) {
      return null;
    }
  }
  function setVolume(lv) {
    if (lv <= 0) {
      stopAmb(true);
      if (bus && ctx) bus.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      return;
    }
    if (bus && ctx) bus.gain.setTargetAtTime(SFX_VOLS[lv] || 3.0, ctx.currentTime, 0.02);
  }
  /* 全動態歸一化粉紅雜訊（峰值 ~0.92） */
  function getNoise(c) {
    if (pinkBuf && pinkBuf.sampleRate === c.sampleRate) return pinkBuf;
    const len = c.sampleRate * 2,
      buf = c.createBuffer(1, len, c.sampleRate),
      data = buf.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      mx = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      const v = b0 + b1 + b2 + w * 0.1848;
      data[i] = v;
      const av = Math.abs(v);
      if (av > mx) mx = av;
    }
    const sc = mx > 0 ? 0.92 / mx : 1;
    for (let i = 0; i < len; i++) data[i] *= sc;
    pinkBuf = buf;
    return buf;
  }
  /* 全動態白雜訊（峰值 ~0.92） */
  function getWhite(c) {
    if (whiteBuf && whiteBuf.sampleRate === c.sampleRate) return whiteBuf;
    const len = c.sampleRate * 2,
      buf = c.createBuffer(1, len, c.sampleRate),
      data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.92;
    whiteBuf = buf;
    return buf;
  }
  function send(c, node, wet = 0, pan = 0) {
    let tail = node;
    if (pan !== 0 && c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      tail.connect(p);
      tail = p;
    }
    tail.connect(bus);
    if (wet > 0 && rev) {
      const wg = c.createGain();
      wg.gain.value = wet;
      tail.connect(wg);
      wg.connect(rev);
    }
  }
  /* 錄音機機械按鍵（兩段式卡榫回彈） */
  function click() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(72, t + 0.028);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.032);
    o.connect(g);
    send(c, g, 0.08);
    o.start(t);
    o.stop(t + 0.036);
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getWhite(c);
    f.type = 'bandpass';
    f.frequency.value = 2600;
    f.Q.value = 1.4;
    ng.gain.setValueAtTime(0.11, t);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.018);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.06);
    n.start(t, Math.random() * 0.5, 0.022);
    const o2 = c.createOscillator(),
      g2 = c.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(520, t + 0.018);
    o2.frequency.exponentialRampToValueAtTime(190, t + 0.038);
    g2.gain.setValueAtTime(0.058, t + 0.018);
    g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.04);
    o2.connect(g2);
    send(c, g2, 0.06);
    o2.start(t + 0.018);
    o2.stop(t + 0.044);
  }
  /* 錄音機重鍵停止／進帶喀噠 */
  function tapeStop() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.032].forEach((d, idx) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(idx ? 150 : 260, t + d);
      o.frequency.exponentialRampToValueAtTime(idx ? 48 : 82, t + d + 0.048);
      g.gain.setValueAtTime(idx ? 0.145 : 0.1, t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.055);
      o.connect(g);
      send(c, g, 0.12);
      o.start(t + d);
      o.stop(t + d + 0.06);
    });
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getWhite(c);
    f.type = 'bandpass';
    f.frequency.value = 1650;
    f.Q.value = 1.3;
    ng.gain.setValueAtTime(0.11, t + 0.028);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.058);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.1);
    n.start(t + 0.028, Math.random() * 0.5, 0.036);
  }
  /* 微型錄音機起轉喀噠（I-02 空白紀錄器） */
  function tapeEngage() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(140, t + 0.025);
    g.gain.setValueAtTime(0.1, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.03);
    o.connect(g);
    send(c, g, 0.15);
    o.start(t);
    o.stop(t + 0.034);
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.value = 1800;
    f.Q.value = 1.5;
    ng.gain.setValueAtTime(0.001, t + 0.025);
    ng.gain.linearRampToValueAtTime(0.075, t + 0.055);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.2);
    n.start(t + 0.025, Math.random(), 0.24);
  }
  /* 磁帶失速降調（I-05/06 模仿崩解） */
  function tapeSlowDown() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [310, 128, 0.075],
      [465, 192, 0.042],
    ].forEach(([f0, f1, vol], idx) => {
      const o = c.createOscillator(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      o.type = idx ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + 0.92);
      f.type = 'lowpass';
      f.frequency.setValueAtTime(1200, t);
      f.frequency.exponentialRampToValueAtTime(320, t + 0.92);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.96);
      o.connect(f);
      f.connect(g);
      send(c, g, 0.55, idx ? 0.2 : -0.2);
      o.start(t);
      o.stop(t + 1.0);
    });
    const n = c.createBufferSource(),
      nf = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getNoise(c);
    n.loop = true;
    nf.type = 'bandpass';
    nf.frequency.setValueAtTime(1900, t);
    nf.frequency.exponentialRampToValueAtTime(420, t + 0.9);
    nf.Q.value = 2.0;
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.095, t + 0.09);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.92);
    n.connect(nf);
    nf.connect(ng);
    send(c, ng, 0.4);
    n.start(t);
    n.stop(t + 0.96);
  }
  /* 塑膠錄音筆撥轉擦過桌面（I-05/06 02:53） */
  function plasticSlide() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getWhite(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1450, t);
    f.frequency.linearRampToValueAtTime(2200, t + 0.16);
    f.Q.value = 2.2;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.088, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.19);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.22);
    n.start(t, Math.random(), 0.21);
    oneKnock(c, t + 0.15, 0.065);
  }
  /* 收藏頁筆記本輕觸（溫潤木質泛音＋紙面微擦） */
  function noteTap(pausing = false) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      base = pausing ? 330 : 293.66,
      end = pausing ? 246.94 : 392;
    [
      [base, end, 0.095],
      [base * 2, end * 2, 0.03],
    ].forEach(([f0, f1, vol], idx) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + 0.085);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + (idx ? 0.1 : 0.19));
      o.connect(g);
      send(c, g, 0.4);
      o.start(t);
      o.stop(t + 0.21);
    });
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.value = pausing ? 1350 : 1950;
    f.Q.value = 1.4;
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.09, t + 0.012);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.082);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.2);
    n.start(t, Math.random() * 0.5, 0.09);
  }
  /* 收藏頁／筆記本合頁聲（柔厚書封輕闔） */
  function noteClose() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1400, t);
    f.frequency.exponentialRampToValueAtTime(420, t + 0.1);
    f.Q.value = 0.9;
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.13, t + 0.016);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.13);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.24);
    n.start(t, Math.random() * 0.5, 0.14);
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(128, t + 0.035);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.17);
    g.gain.setValueAtTime(0.001, t + 0.035);
    g.gain.linearRampToValueAtTime(0.135, t + 0.048);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.19);
    o.connect(g);
    send(c, g, 0.28);
    o.start(t + 0.035);
    o.stop(t + 0.2);
  }
  /* 紙張翻頁（雙層真實纖維刷聲） */
  function page() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(980, t);
    f.frequency.exponentialRampToValueAtTime(2200, t + 0.11);
    f.Q.value = 0.9;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.028);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.15);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.2, (Math.random() - 0.5) * 0.25);
    n.start(t, Math.random(), 0.16);
    const n2 = c.createBufferSource(),
      f2 = c.createBiquadFilter(),
      g2 = c.createGain();
    n2.buffer = getWhite(c);
    f2.type = 'highpass';
    f2.frequency.value = 3200;
    g2.gain.setValueAtTime(0.001, t + 0.02);
    g2.gain.linearRampToValueAtTime(0.052, t + 0.055);
    g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.13);
    n2.connect(f2);
    f2.connect(g2);
    send(c, g2, 0.14);
    n2.start(t + 0.02, Math.random(), 0.12);
  }
  function pageFlipBurst() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    for (let k = 0; k < 6; k++) {
      const st = t + k * 0.072 + Math.random() * 0.012,
        n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getNoise(c);
      f.type = 'bandpass';
      f.frequency.setValueAtTime(950 + k * 120, st);
      f.frequency.linearRampToValueAtTime(2150, st + 0.07);
      f.Q.value = 1.0;
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.135, st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.085);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.26, (k - 2.5) * 0.14);
      n.start(st, Math.random(), 0.095);
    }
  }
  /* 抽出牛皮檔案夾（開啟探員人事卡） */
  function folderDraw() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(680, t);
    f.frequency.exponentialRampToValueAtTime(1450, t + 0.18);
    f.Q.value = 1.0;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.145, t + 0.045);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.24);
    n.start(t, Math.random(), 0.24);
    oneKnock(c, t + 0.17, 0.075);
  }
  /* 側欄分區切換微音效 */
  function navTab(zone) {
    if (zone === 'priv') return page();
    if (zone === 'doc') return fold(true);
    if (zone === 'conf' || zone === 'tape') {
      const c = getCtx();
      if (!c) return;
      const t = c.currentTime,
        o = c.createOscillator(),
        g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(zone === 'conf' ? 310 : 420, t);
      o.frequency.exponentialRampToValueAtTime(140, t + 0.03);
      g.gain.setValueAtTime(0.085, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.035);
      o.connect(g);
      send(c, g, 0.1);
      o.start(t);
      o.stop(t + 0.04);
      return;
    }
    uiTick();
  }
  /* 折疊檔案夾開合輕音 */
  function fold(open = true) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(open ? 1100 : 1650, t);
    f.frequency.exponentialRampToValueAtTime(open ? 1950 : 820, t + 0.072);
    f.Q.value = 1.1;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.115, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.082);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.14);
    n.start(t, Math.random(), 0.09);
  }
  /* 輕巧導覽／註釋微點 */
  function uiTick() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(520, t);
    o.frequency.exponentialRampToValueAtTime(340, t + 0.026);
    g.gain.setValueAtTime(0.068, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.03);
    o.connect(g);
    send(c, g, 0.12);
    o.start(t);
    o.stop(t + 0.034);
  }
  /* 訊息送出輕音 */
  function msgSend() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(392, t);
    o.frequency.exponentialRampToValueAtTime(523.25, t + 0.055);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.065, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.085);
    o.connect(g);
    send(c, g, 0.22);
    o.start(t);
    o.stop(t + 0.095);
  }
  /* 認證終端通電開啟聲 */
  function termOpen() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(240, t);
    o.frequency.exponentialRampToValueAtTime(520, t + 0.065);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.075, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.11);
    o.connect(g);
    send(c, g, 0.2);
    o.start(t);
    o.stop(t + 0.12);
    const o2 = c.createOscillator(),
      g2 = c.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(120, t);
    g2.gain.setValueAtTime(0.001, t);
    g2.gain.linearRampToValueAtTime(0.038, t + 0.03);
    g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
    o2.connect(g2);
    send(c, g2, 0.15);
    o2.start(t);
    o2.stop(t + 0.26);
  }
  /* 權限鎖拒止提示（點到未授權檔案） */
  function lockDeny() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [0, 280, 0.072],
      [0.08, 210, 0.085],
    ].forEach(([d, hz, vol]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(hz, t + d);
      o.frequency.exponentialRampToValueAtTime(hz * 0.75, t + d + 0.055);
      g.gain.setValueAtTime(vol, t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.068);
      o.connect(g);
      send(c, g, 0.2);
      o.start(t + d);
      o.stop(t + d + 0.075);
    });
  }
  /* 頁首 -616 連點 1~4 下漸強回饋 */
  function redhStep(step) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      k = Math.max(1, Math.min(4, step));
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(78 + k * 14, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.065 + k * 0.028, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.17);
    o.connect(g);
    send(c, g, 0.35);
    o.start(t);
    o.stop(t + 0.19);
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.value = 1200 + k * 260;
    f.Q.value = 1.2;
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.04 + k * 0.024, t + 0.018);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.09);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.25);
    n.start(t, Math.random(), 0.1);
  }
  /* EX-08 倒數偷跳一秒的詭異倒退滴答 */
  function clockBackTick() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(1180, t + 0.038);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.028);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.065);
    o.connect(g);
    send(c, g, 0.75);
    o.start(t);
    o.stop(t + 0.08);
  }
  /* 鋼筆／墨水筆尖劃紙（兩段細筆觸） */
  function pen() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [0, 0.058, 2100, 3100],
      [0.064, 0.045, 2600, 1900],
    ].forEach(([d, dur, f0, f1]) => {
      const n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.setValueAtTime(f0, t + d);
      f.frequency.linearRampToValueAtTime(f1, t + d + dur);
      f.Q.value = 2.4;
      g.gain.setValueAtTime(0.001, t + d);
      g.gain.linearRampToValueAtTime(0.095, t + d + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + dur);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.16);
      n.start(t + d, Math.random(), dur + 0.01);
    });
  }
  /* 重門推開／合攏（低頻氣流＋木質門扇沉響） */
  function door() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(260, t);
    f.frequency.exponentialRampToValueAtTime(540, t + 0.18);
    f.frequency.exponentialRampToValueAtTime(160, t + 0.44);
    f.Q.value = 1.1;
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.125, t + 0.08);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.46);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.45);
    n.start(t, Math.random(), 0.48);
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(120, t + 0.02);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.4);
    g.gain.setValueAtTime(0.001, t + 0.02);
    g.gain.linearRampToValueAtTime(0.15, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.44);
    o.connect(g);
    send(c, g, 0.42);
    o.start(t + 0.02);
    o.stop(t + 0.46);
  }
  /* 金屬門鎖彈開 */
  function latch() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [0, 620, 210, 0.105],
      [0.048, 940, 340, 0.12],
    ].forEach(([d, f0, f1, vol]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f0, t + d);
      o.frequency.exponentialRampToValueAtTime(f1, t + d + 0.036);
      g.gain.setValueAtTime(vol, t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.042);
      o.connect(g);
      send(c, g, 0.34);
      o.start(t + d);
      o.stop(t + d + 0.046);
    });
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getWhite(c);
    f.type = 'bandpass';
    f.frequency.value = 3100;
    f.Q.value = 2.0;
    ng.gain.setValueAtTime(0.105, t + 0.045);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.086);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.28);
    n.start(t + 0.045, Math.random(), 0.05);
  }
  /* 牆壁電燈開關（雙段清脆喀噠＋開燈微弱日光燈穩定器鳴響） */
  function lightSwitch(toDark) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [0, toDark ? 320 : 460, 0.115],
      [0.015, toDark ? 190 : 620, 0.085],
    ].forEach(([d, hz, vol]) => {
      const o = c.createOscillator(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(hz, t + d);
      o.frequency.exponentialRampToValueAtTime(hz * 0.35, t + d + 0.018);
      f.type = 'bandpass';
      f.frequency.value = toDark ? 1100 : 1800;
      f.Q.value = 1.1;
      g.gain.setValueAtTime(vol, t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.024);
      o.connect(f);
      f.connect(g);
      send(c, g, 0.15);
      o.start(t + d);
      o.stop(t + d + 0.028);
    });
    if (!toDark) {
      [120, 240].forEach((hz, idx) => {
        const hum = c.createOscillator(),
          hg = c.createGain();
        hum.type = 'sine';
        hum.frequency.setValueAtTime(hz, t + 0.03);
        hg.gain.setValueAtTime(0.0008, t + 0.03);
        hg.gain.linearRampToValueAtTime(idx ? 0.024 : 0.048, t + 0.09);
        hg.gain.exponentialRampToValueAtTime(0.0008, t + 0.38);
        hum.connect(hg);
        send(c, hg, 0.15);
        hum.start(t + 0.03);
        hum.stop(t + 0.4);
      });
    }
  }
  /* 日光燈管閃爍爆音 */
  function flicker() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.16, 0.31, 0.56, 0.7].forEach((d) => {
      const n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.value = 2400 + Math.random() * 900;
      f.Q.value = 1.8;
      g.gain.setValueAtTime(0.001, t + d);
      g.gain.linearRampToValueAtTime(0.11, t + d + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.078);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.24);
      n.start(t + d, Math.random() * 0.5, 0.088);
    });
  }
  /* 終端機打字聲 */
  function key() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      hz = 380 + Math.random() * 85;
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(hz * 0.45, t + 0.022);
    g.gain.setValueAtTime(0.072, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.026);
    o.connect(g);
    send(c, g, 0.05);
    o.start(t);
    o.stop(t + 0.03);
  }
  function keyBurst() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.08, 0.15, 0.25, 0.33, 0.46, 0.55].forEach((d) => {
      const n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.value = 1800 + Math.random() * 700;
      f.Q.value = 1.8;
      g.gain.setValueAtTime(0.11, t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.024);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.15);
      n.start(t + d, Math.random() * 0.5, 0.03);
    });
  }
  /* 權限通過 */
  function authOk() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [440, 554.37, 659.25].forEach((hz, idx) => {
      const o = c.createOscillator(),
        g = c.createGain(),
        st = t + idx * 0.075;
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.095, st + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.4);
      o.connect(g);
      send(c, g, 0.42);
      o.start(st);
      o.stop(st + 0.42);
    });
  }
  /* 權限無效 */
  function authDeny() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [0, 185],
      [0.11, 146],
    ].forEach(([d, hz]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(hz, t + d);
      o.frequency.exponentialRampToValueAtTime(hz * 0.82, t + d + 0.1);
      g.gain.setValueAtTime(0.105, t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.115);
      o.connect(g);
      send(c, g, 0.22);
      o.start(t + d);
      o.stop(t + d + 0.125);
    });
  }
  /* 隱藏檔案／康幕印章掀開 */
  function layerReveal() {
    const c = getCtx();
    if (!c) return;
    page();
    const t = c.currentTime + 0.055;
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(124, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.25);
    g.gain.setValueAtTime(0.155, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.29);
    o.connect(g);
    send(c, g, 0.45);
    o.start(t);
    o.stop(t + 0.31);
    const o2 = c.createOscillator(),
      g2 = c.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(311.13, t + 0.02);
    g2.gain.setValueAtTime(0.001, t + 0.02);
    g2.gain.linearRampToValueAtTime(0.048, t + 0.05);
    g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.5);
    o2.connect(g2);
    send(c, g2, 0.55);
    o2.start(t + 0.02);
    o2.stop(t + 0.52);
  }
  /* 解鎖隱藏互動／私人收藏和弦 */
  function unlockSecret() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [293.66, 369.99, 440, 587.33].forEach((hz, idx) => {
      const o = c.createOscillator(),
        g = c.createGain(),
        st = t + idx * 0.11;
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.082, st + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.98);
      o.connect(g);
      send(c, g, 0.68, (idx - 1.5) * 0.22);
      o.start(st);
      o.stop(st + 1.02);
    });
  }
  /* 真實木門敲門聲 */
  function oneKnock(c, t, vol = 0.155, pan = 0) {
    const jitter = 0.94 + Math.random() * 0.12;
    [
      [152 * jitter, 62, 0.072, vol],
      [315 * jitter, 165, 0.045, vol * 0.48],
    ].forEach(([f0, f1, dur, v]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.015);
      o.connect(g);
      send(c, g, 0.42, pan);
      o.start(t);
      o.stop(t + dur + 0.02);
    });
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.value = 680 * jitter;
    f.Q.value = 2.0;
    ng.gain.setValueAtTime(vol * 0.75, t);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.042);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.38, pan);
    n.start(t, Math.random() * 0.4, 0.048);
  }
  function knock(mode = 'even') {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const offs =
      mode === 'rhythm'
        ? [0, 0.21, 0.61]
        : mode === 'single'
          ? [0]
          : mode === 'tap'
            ? [0, 0.15]
            : mode === 'uneven'
              ? [0, 0.17, 0.59]
              : [0, 0.36, 0.72];
    const base = mode === 'tap' ? 0.1 : 0.155;
    const pan = mode === 'uneven' ? 0.45 : 0;
    offs.forEach((d, idx) =>
      oneKnock(c, t + d, mode === 'rhythm' && idx === 2 ? 0.175 : base, pan),
    );
  }
  /* 對講機開機提示 */
  function radioStart() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getWhite(c);
    f.type = 'bandpass';
    f.frequency.value = 2200;
    f.Q.value = 1.8;
    ng.gain.setValueAtTime(0.08, t);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.09);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.1);
    n.start(t, Math.random(), 0.1);
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1040, t + 0.02);
    o.frequency.setValueAtTime(1320, t + 0.055);
    g.gain.setValueAtTime(0.068, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.1);
    o.connect(g);
    send(c, g, 0.12);
    o.start(t + 0.02);
    o.stop(t + 0.11);
  }
  function staticBurst(dur = 1.2, vol = 0.05) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getNoise(c);
    n.loop = true;
    f.type = 'bandpass';
    f.frequency.value = 2100;
    f.Q.value = 1.6;
    const v = vol * 1.8;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.06);
    g.gain.setValueAtTime(v, t + Math.max(0.1, dur - 0.14));
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.18);
    n.start(t);
    n.stop(t + dur + 0.03);
  }
  function signalCut() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1640, t);
    o.frequency.exponentialRampToValueAtTime(840, t + 0.28);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.068, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.32);
    o.connect(g);
    send(c, g, 0.24);
    o.start(t);
    o.stop(t + 0.34);
    staticBurst(0.36, 0.048);
  }
  function feedback(dur = 0.7) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1380, t);
    o.frequency.linearRampToValueAtTime(1560, t + dur * 0.6);
    o.frequency.exponentialRampToValueAtTime(1140, t + dur);
    g.gain.setValueAtTime(0.0008, t);
    g.gain.linearRampToValueAtTime(0.034, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g);
    send(c, g, 0.32);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  function tapeRewind() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getNoise(c);
    n.loop = true;
    f.type = 'bandpass';
    f.frequency.setValueAtTime(850, t);
    f.frequency.exponentialRampToValueAtTime(3100, t + 0.3);
    f.frequency.exponentialRampToValueAtTime(980, t + 0.62);
    f.Q.value = 2.6;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.13, t + 0.07);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.65);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.2);
    n.start(t);
    n.stop(t + 0.68);
  }
  /* REC-03 四面成聲包圍壓場 */
  function surroundPressure() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [55, -0.6, 0.09],
      [56.5, 0.6, 0.09],
      [110, 0, 0.045],
    ].forEach(([hz, pan, vol]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.6);
      o.connect(g);
      send(c, g, 0.7, pan);
      o.start(t);
      o.stop(t + 1.65);
    });
  }
  /* REC-03 拎起立鐮金屬柄 */
  function metalLift() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    oneKnock(c, t, 0.075);
    [
      [580, 0.045, 0.42],
      [1120, 0.028, 0.3],
    ].forEach(([hz, vol, dur]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t + 0.02);
      o.frequency.exponentialRampToValueAtTime(hz * 1.04, t + 0.02 + dur);
      g.gain.setValueAtTime(0.001, t + 0.02);
      g.gain.linearRampToValueAtTime(vol, t + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.02 + dur);
      o.connect(g);
      send(c, g, 0.55);
      o.start(t + 0.02);
      o.stop(t + 0.04 + dur);
    });
  }
  /* REC-03 真空前一瞬氣壓抽空急煞 */
  function vacuumCut() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1600, t);
    f.frequency.exponentialRampToValueAtTime(90, t + 0.13);
    f.Q.value = 1.8;
    g.gain.setValueAtTime(0.01, t);
    g.gain.exponentialRampToValueAtTime(0.17, t + 0.12);
    g.gain.setValueAtTime(0.0001, t + 0.135);
    n.connect(f);
    f.connect(g);
    send(c, g, 0);
    n.start(t, Math.random(), 0.14);
    const o = c.createOscillator(),
      og = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(34, t + 0.13);
    og.gain.setValueAtTime(0.02, t);
    og.gain.linearRampToValueAtTime(0.14, t + 0.115);
    og.gain.setValueAtTime(0.0001, t + 0.135);
    o.connect(og);
    send(c, og, 0);
    o.start(t);
    o.stop(t + 0.14);
  }
  /* REC-06 低頻振幅上升壓迫脈動 */
  function lowPulse() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [46, 0.13],
      [92, 0.06],
    ].forEach(([hz, vol]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t);
      o.frequency.linearRampToValueAtTime(hz * 1.12, t + 0.95);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.15);
      o.connect(g);
      send(c, g, 0.55);
      o.start(t);
      o.stop(t + 1.2);
    });
  }
  /* REC-06 鐮刀格擋鐵器清脆刮擦碰撞 */
  function bladeClash() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.28].forEach((d, idx) => {
      const st = t + d,
        pan = idx ? 0.35 : -0.35;
      [
        [1480, 0.068, 0.55],
        [2340, 0.048, 0.42],
        [3690, 0.028, 0.26],
      ].forEach(([hz, vol, dur]) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(hz * (idx ? 1.08 : 1), st);
        o.frequency.exponentialRampToValueAtTime(hz * 0.96, st + dur);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(vol, st + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0008, st + dur);
        o.connect(g);
        send(c, g, 0.65, pan);
        o.start(st);
        o.stop(st + dur + 0.03);
      });
      const n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        ng = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.setValueAtTime(3400, st);
      f.frequency.exponentialRampToValueAtTime(5800, st + 0.11);
      f.Q.value = 2.0;
      ng.gain.setValueAtTime(0.11, st);
      ng.gain.exponentialRampToValueAtTime(0.0008, st + 0.13);
      n.connect(f);
      f.connect(ng);
      send(c, ng, 0.45, pan);
      n.start(st, Math.random(), 0.15);
    });
  }
  /* C-06 暗影尖刺猛然穿出 */
  function shadowPierce() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    heavyThud();
    [-0.65, 0.65, 0].forEach((pan, idx) => {
      const st = t + idx * 0.07,
        n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.setValueAtTime(650 + idx * 300, st);
      f.frequency.exponentialRampToValueAtTime(3800, st + 0.22);
      f.Q.value = 2.4;
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.125, st + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.34);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.62, pan);
      n.start(st, Math.random(), 0.36);
    });
  }
  /* 老收音機調頻卡住般的乾咳 */
  function coughPop(pan = 0) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1060, t);
    f.frequency.exponentialRampToValueAtTime(420, t + 0.12);
    f.Q.value = 2.8;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.016);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.14);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.3, pan);
    n.start(t, Math.random() * 0.5, 0.15);
    const o = c.createOscillator(),
      og = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(240, t);
    o.frequency.exponentialRampToValueAtTime(118, t + 0.08);
    og.gain.setValueAtTime(0.062, t);
    og.gain.exponentialRampToValueAtTime(0.0008, t + 0.09);
    o.connect(og);
    send(c, og, 0.26, pan);
    o.start(t);
    o.stop(t + 0.1);
  }
  /* 極近的輕吸氣／壓抑抽氣 */
  function softBreath(pan = 0) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [1150, 0.072],
      [2350, 0.042],
    ].forEach(([hz, vol]) => {
      const n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getNoise(c);
      f.type = 'bandpass';
      f.frequency.setValueAtTime(hz * 0.85, t);
      f.frequency.linearRampToValueAtTime(hz * 1.12, t + 0.24);
      f.Q.value = 2.6;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.11);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.32);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.22, pan);
      n.start(t, Math.random(), 0.34);
    });
  }
  /* 因果之地遊樂園：懷舊失諧八音盒旋轉木馬華爾滋 */
  function carousel() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const phrase = [
      [659.25, 0, 0.38],
      [587.33, 0.36, 0.38],
      [493.88, 0.72, 0.44],
      [523.25, 1.14, 0.42],
      [440.0, 1.52, 0.42],
      [392.0, 1.92, 0.65],
    ];
    phrase.forEach(([hz, off, dur], idx) => {
      const det = idx === 2 ? 0.991 : idx === 5 ? 0.994 : 1;
      const st = t + off;
      [
        [hz * det, 0.085, dur],
        [hz * det * 2, 0.032, dur * 0.65],
        [hz * det * 3.01, 0.015, dur * 0.38],
      ].forEach(([f, vol, d]) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(vol, st + 0.016);
        g.gain.exponentialRampToValueAtTime(0.0008, st + d);
        o.connect(g);
        send(c, g, 0.75, idx % 2 ? -0.2 : 0.2);
        o.start(st);
        o.stop(st + d + 0.04);
      });
    });
  }
  /* 立鐮落地：真實非諧波金屬模態共鳴 */
  function metalClang() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [412, 0.1, 1.5],
      [684, 0.078, 1.25],
      [1042, 0.055, 0.95],
      [1618, 0.038, 0.68],
      [2390, 0.024, 0.42],
    ].forEach(([hz, vol, dur]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t);
      o.frequency.exponentialRampToValueAtTime(hz * 0.985, t + dur);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g);
      send(c, g, 0.7);
      o.start(t);
      o.stop(t + dur + 0.04);
    });
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getWhite(c);
    f.type = 'highpass';
    f.frequency.value = 2600;
    ng.gain.setValueAtTime(0.11, t);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.05);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.45);
    n.start(t, Math.random(), 0.06);
  }
  function heavyThud() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(98, t);
    o.frequency.exponentialRampToValueAtTime(32, t + 0.28);
    g.gain.setValueAtTime(0.175, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.34);
    o.connect(g);
    send(c, g, 0.5);
    o.start(t);
    o.stop(t + 0.36);
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getNoise(c);
    f.type = 'lowpass';
    f.frequency.value = 420;
    ng.gain.setValueAtTime(0.135, t);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.44);
    n.start(t, Math.random() * 0.4, 0.24);
  }
  /* 碎石剝落與瓦礫滾落 */
  function rubble() {
    const c = getCtx();
    if (!c) return;
    heavyThud();
    const t = c.currentTime;
    for (let k = 0; k < 6; k++) {
      const st = t + 0.08 + k * 0.085 + Math.random() * 0.04;
      const n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getNoise(c);
      f.type = 'bandpass';
      f.frequency.value = 520 + Math.random() * 950;
      f.Q.value = 1.6;
      g.gain.setValueAtTime(0.1 * (1 - k * 0.1), st);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.095);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.45, (Math.random() - 0.5) * 0.8);
      n.start(st, Math.random(), 0.11);
    }
  }
  /* 玻璃／磁磚碎裂 */
  function glassBreak() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.04, 0.09, 0.15, 0.22].forEach((d, idx) => {
      const o = c.createOscillator(),
        g = c.createGain(),
        hz = 2400 + Math.random() * 2600;
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t + d);
      g.gain.setValueAtTime(0.048 * (1 - idx * 0.12), t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.13);
      o.connect(g);
      send(c, g, 0.55, (Math.random() - 0.5) * 0.7);
      o.start(t + d);
      o.stop(t + d + 0.15);
    });
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getWhite(c);
    f.type = 'highpass';
    f.frequency.value = 3600;
    ng.gain.setValueAtTime(0.115, t);
    ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.19);
    n.connect(f);
    f.connect(ng);
    send(c, ng, 0.45);
    n.start(t, Math.random(), 0.21);
  }
  function mechHum() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(58, t);
    o.frequency.linearRampToValueAtTime(86, t + 0.48);
    f.type = 'lowpass';
    f.frequency.value = 280;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.115, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.62);
    o.connect(f);
    f.connect(g);
    send(c, g, 0.38);
    o.start(t);
    o.stop(t + 0.66);
    [0, 0.11, 0.23, 0.36].forEach((d) => oneKnock(c, t + d, 0.085));
  }
  function powerDown() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [220, 40, 0.115],
      [110, 28, 0.085],
    ].forEach(([f0, f1, vol]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + 0.76);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.82);
      o.connect(g);
      send(c, g, 0.48);
      o.start(t);
      o.stop(t + 0.86);
    });
  }
  /* 硬幣落地滾動 */
  function coinDrop() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [0, 2240, 0.085],
      [0.11, 2780, 0.068],
      [0.2, 2480, 0.055],
      [0.27, 2910, 0.042],
      [0.33, 2620, 0.028],
    ].forEach(([d, hz, vol]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t + d);
      g.gain.setValueAtTime(vol, t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.19);
      o.connect(g);
      send(c, g, 0.5);
      o.start(t + d);
      o.stop(t + d + 0.21);
    });
  }
  function beep(hz = 1180) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(hz, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.092, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.105);
    o.connect(g);
    send(c, g, 0.24);
    o.start(t);
    o.stop(t + 0.125);
  }
  /* 玻璃門鈴 */
  function doorBell() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [987.77, 783.99].forEach((hz, idx) => {
      const st = t + idx * 0.17;
      [
        [hz, 0.095, 0.55],
        [hz * 2, 0.028, 0.3],
      ].forEach(([f, vol, dur]) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(vol, st + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0008, st + dur);
        o.connect(g);
        send(c, g, 0.6);
        o.start(st);
        o.stop(st + dur + 0.03);
      });
    });
  }
  /* 玻璃杯輕磕木桌 */
  function glassClink() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    oneKnock(c, t, 0.09);
    [
      [1560, 0.085, 0.3],
      [2890, 0.048, 0.19],
      [4420, 0.022, 0.12],
    ].forEach(([hz, vol, dur]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g);
      send(c, g, 0.45);
      o.start(t);
      o.stop(t + dur + 0.02);
    });
  }
  /* 碗盤輕碰（C-02 聚餐） */
  function dishClink() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.22].forEach((d, idx) => {
      const st = t + d;
      [
        [2180 * (idx ? 1.1 : 1), 0.06, 0.22],
        [3640 * (idx ? 0.95 : 1), 0.032, 0.14],
      ].forEach(([hz, vol, dur]) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(vol, st);
        g.gain.exponentialRampToValueAtTime(0.0008, st + dur);
        o.connect(g);
        send(c, g, 0.55, idx ? 0.25 : -0.25);
        o.start(st);
        o.stop(st + dur + 0.02);
      });
    });
  }
  /* 湯鍋咕嘟冒泡（C-02 靜下來的熱氣） */
  function soupSimmer() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.19, 0.44, 0.63, 0.91].forEach((d, idx) => {
      const st = t + d,
        base = 260 + Math.random() * 180;
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(base, st);
      o.frequency.exponentialRampToValueAtTime(base * 1.65, st + 0.055);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.058, st + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.072);
      o.connect(g);
      send(c, g, 0.38, idx % 2 ? -0.2 : 0.2);
      o.start(st);
      o.stop(st + 0.085);
    });
  }
  /* 馬克杯磕歪放回桌面（C-03 發燒） */
  function mugSet() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.09].forEach((d, idx) => {
      const st = t + d;
      oneKnock(c, st, idx ? 0.075 : 0.1);
      [
        [920, 0.055, 0.15],
        [1840, 0.028, 0.1],
      ].forEach(([hz, vol, dur]) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(vol * (idx ? 0.7 : 1), st);
        g.gain.exponentialRampToValueAtTime(0.0008, st + dur);
        o.connect(g);
        send(c, g, 0.35);
        o.start(st);
        o.stop(st + dur + 0.02);
      });
    });
  }
  /* 咬碎餅乾（C-04） */
  function crunch() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.14, 0.25].forEach((d, idx) => {
      const st = t + d,
        n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.value = 2100 + idx * 450;
      f.Q.value = 1.2;
      g.gain.setValueAtTime(0.115 * (1 - idx * 0.18), st);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.068);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.18);
      n.start(st, Math.random(), 0.075);
    });
  }
  /* 鋁箔紙邊緣細微劈啪聲（C-04） */
  function foilCrackle() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.09, 0.17, 0.29, 0.41, 0.52].forEach((d) => {
      const st = t + d + Math.random() * 0.02,
        n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.value = 4800 + Math.random() * 2200;
      f.Q.value = 2.4;
      g.gain.setValueAtTime(0.095, st);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.036);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.2, (Math.random() - 0.5) * 0.4);
      n.start(st, Math.random(), 0.042);
    });
  }
  /* 塑膠袋窸窣（P-05 貓） */
  function plasticRustle() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.11, 0.23, 0.34].forEach((d) => {
      const st = t + d,
        n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.value = 3800 + Math.random() * 1800;
      f.Q.value = 1.5;
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.09, st + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.11);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.18, (Math.random() - 0.5) * 0.3);
      n.start(st, Math.random(), 0.12);
    });
  }
  /* 小貓細碎抓撓紙箱（P-05 01:40） */
  function catScratch() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.12, 0.25, 0.42].forEach((d) => {
      const st = t + d,
        n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.setValueAtTime(1600, st);
      f.frequency.exponentialRampToValueAtTime(3200, st + 0.06);
      f.Q.value = 2.4;
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.082, st + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.072);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.22);
      n.start(st, Math.random(), 0.08);
    });
  }
  /* 牆內管線低悶水流聲（P-01 05:27） */
  function pipeWater() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getNoise(c);
    n.loop = true;
    f.type = 'bandpass';
    f.frequency.setValueAtTime(240, t);
    f.frequency.linearRampToValueAtTime(440, t + 0.45);
    f.frequency.linearRampToValueAtTime(200, t + 1.1);
    f.Q.value = 2.2;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.115, t + 0.28);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 1.15);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.55, -0.35);
    n.start(t);
    n.stop(t + 1.2);
  }
  /* 遠處通風扇慢晃一圈（P-01 06:18） */
  function ventWhoosh() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getNoise(c);
    n.loop = true;
    f.type = 'bandpass';
    f.frequency.setValueAtTime(180, t);
    f.frequency.exponentialRampToValueAtTime(360, t + 0.38);
    f.frequency.exponentialRampToValueAtTime(150, t + 0.85);
    f.Q.value = 1.6;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.105, t + 0.32);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.9);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.58, 0.3);
    n.start(t);
    n.stop(t + 0.94);
  }
  /* 擰開／旋回瓶蓋（I-05/04） */
  function capTwist(open = true) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getWhite(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(open ? 1400 : 1800, t);
    f.frequency.linearRampToValueAtTime(open ? 2200 : 1200, t + 0.12);
    f.Q.value = 3.0;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.085, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.13);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.22);
    n.start(t, Math.random(), 0.14);
    const o = c.createOscillator(),
      og = c.createGain(),
      pt = t + 0.1;
    o.type = 'sine';
    o.frequency.setValueAtTime(open ? 460 : 290, pt);
    o.frequency.exponentialRampToValueAtTime(open ? 880 : 160, pt + 0.032);
    og.gain.setValueAtTime(0.08, pt);
    og.gain.exponentialRampToValueAtTime(0.0008, pt + 0.04);
    o.connect(og);
    send(c, og, 0.28);
    o.start(pt);
    o.stop(pt + 0.045);
  }
  /* 鑰匙串擱上木椅 */
  function keysJingle() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    oneKnock(c, t + 0.02, 0.085);
    [0, 0.035, 0.072, 0.115, 0.16].forEach((d, idx) => {
      const o = c.createOscillator(),
        g = c.createGain(),
        hz = 2900 + idx * 410 + Math.random() * 380;
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t + d);
      g.gain.setValueAtTime(0.052 * (1 - idx * 0.14), t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.15);
      o.connect(g);
      send(c, g, 0.5, (Math.random() - 0.5) * 0.3);
      o.start(t + d);
      o.stop(t + d + 0.17);
    });
  }
  /* 膠帶捲砸檯面滾落彈跳 */
  function dropBounce() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [0, 0.155, 175],
      [0.21, 0.11, 205],
      [0.35, 0.078, 235],
      [0.45, 0.048, 260],
    ].forEach(([d, vol, hz]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(hz, t + d);
      o.frequency.exponentialRampToValueAtTime(68, t + d + 0.058);
      g.gain.setValueAtTime(vol, t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.07);
      o.connect(g);
      send(c, g, 0.42);
      o.start(t + d);
      o.stop(t + d + 0.082);
    });
  }
  /* 鋁箔紙罐頭滋滋加熱 */
  function sizzle() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getWhite(c);
    n.loop = true;
    f.type = 'bandpass';
    f.frequency.value = 4400;
    f.Q.value = 0.75;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.115, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.98);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.24);
    n.start(t);
    n.stop(t + 1.02);
  }
  /* 柔和自然小貓叫 */
  function meow() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [580, 820, 510, 0.095],
      [1160, 1640, 1020, 0.042],
    ].forEach(([f0, f1, f2, vol]) => {
      const o = c.createOscillator(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + 0.13);
      o.frequency.exponentialRampToValueAtTime(f2, t + 0.36);
      f.type = 'bandpass';
      f.frequency.setValueAtTime(1250, t);
      f.Q.value = 1.3;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.075);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.4);
      o.connect(f);
      f.connect(g);
      send(c, g, 0.42);
      o.start(t);
      o.stop(t + 0.44);
    });
  }
  /* 掛鐘／計時器機械滴答 */
  function tick(low = false) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(low ? 720 : 980, t);
    o.frequency.exponentialRampToValueAtTime(low ? 240 : 340, t + 0.016);
    g.gain.setValueAtTime(0.095, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.024);
    o.connect(g);
    send(c, g, 0.32);
    o.start(t);
    o.stop(t + 0.028);
  }
  /* 空間水滴迴音 */
  function drip() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    const base = 560 + Math.random() * 280,
      pan = (Math.random() - 0.5) * 0.75;
    o.type = 'sine';
    o.frequency.setValueAtTime(base, t);
    o.frequency.exponentialRampToValueAtTime(base * 2.1, t + 0.07);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.085, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.12);
    o.connect(g);
    send(c, g, 0.68, pan);
    o.start(t);
    o.stop(t + 0.14);
  }
  /* 腳步聲 */
  function footsteps(count = 3, wet = false) {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    for (let k = 0; k < count; k++) {
      const st = t + k * 0.34 + Math.random() * 0.03,
        pan = k % 2 ? -0.15 : 0.15;
      oneKnock(c, st, 0.098 * (1 - k * 0.1), pan);
      if (wet) {
        const n = c.createBufferSource(),
          f = c.createBiquadFilter(),
          g = c.createGain();
        n.buffer = getWhite(c);
        f.type = 'bandpass';
        f.frequency.setValueAtTime(1600, st);
        f.frequency.exponentialRampToValueAtTime(700, st + 0.16);
        f.Q.value = 1.1;
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.095, st + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, st + 0.18);
        n.connect(f);
        f.connect(g);
        send(c, g, 0.5, pan);
        n.start(st, Math.random(), 0.19);
      }
    }
  }
  /* 拉鍊聲 */
  function zipper() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    for (let k = 0; k < 9; k++) {
      const st = t + k * 0.024,
        n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.value = 2600 + k * 150;
      f.Q.value = 2.4;
      g.gain.setValueAtTime(0.085, st);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.022);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.15);
      n.start(st, Math.random(), 0.028);
    }
  }
  /* 椅子挪動／木椅輕響 */
  function chairScrape() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(165, t);
    o.frequency.linearRampToValueAtTime(128, t + 0.26);
    f.type = 'bandpass';
    f.frequency.value = 380;
    f.Q.value = 3.8;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.095, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.29);
    o.connect(f);
    f.connect(g);
    send(c, g, 0.42);
    o.start(t);
    o.stop(t + 0.31);
  }
  /* 兩聲拍手 */
  function clap() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.24].forEach((d) => {
      const n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.value = 1250;
      f.Q.value = 1.0;
      g.gain.setValueAtTime(0.15, t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.095);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.6);
      n.start(t + d, Math.random(), 0.11);
    });
  }
  /* 百葉簾拉下 */
  function blinds() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    for (let k = 0; k < 8; k++) {
      const st = t + k * 0.045,
        n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.value = 1900 + Math.random() * 600;
      f.Q.value = 2.0;
      g.gain.setValueAtTime(0.098 * (1 - k * 0.07), st);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.044);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.32);
      n.start(st, Math.random(), 0.052);
    }
  }
  /* 濕潤眨眼聲（I-05/02） */
  function wetBlink() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(340, t);
    o.frequency.exponentialRampToValueAtTime(1020, t + 0.038);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.095, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.058);
    o.connect(g);
    send(c, g, 0.12);
    o.start(t);
    o.stop(t + 0.066);
  }
  /* 揉紙／撕開包裝／扯膠帶 */
  function paperCrumple() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.09, 0.17].forEach((d) => {
      const n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getWhite(c);
      f.type = 'bandpass';
      f.frequency.value = 2400 + Math.random() * 1100;
      f.Q.value = 1.3;
      g.gain.setValueAtTime(0.001, t + d);
      g.gain.linearRampToValueAtTime(0.105, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.095);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.18);
      n.start(t + d, Math.random(), 0.11);
    });
  }
  function packetTear() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getWhite(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(3200, t);
    f.frequency.linearRampToValueAtTime(4900, t + 0.16);
    f.Q.value = 1.5;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.115, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.19);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.15);
    n.start(t, Math.random(), 0.21);
  }
  function tapeTear() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getWhite(c);
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1900, t);
    f.frequency.exponentialRampToValueAtTime(3600, t + 0.24);
    f.Q.value = 2.0;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.27);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.2);
    n.start(t, Math.random(), 0.29);
  }
  /* Shade 專屬回應音 */
  function shadeChime() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [329.63, 293.66, 0.078, 0.36],
      [659.25, 587.33, 0.026, 0.24],
    ].forEach(([f0, f1, vol, dur]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.032);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.04);
      o.connect(g);
      send(c, g, 0.55);
      o.start(t);
      o.stop(t + dur + 0.06);
    });
  }
  function corridorShift() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [128, 68, 0.12],
      [192, 102, 0.048],
    ].forEach(([f0, f1, vol]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + 0.56);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.1);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.62);
      o.connect(g);
      send(c, g, 0.6);
      o.start(t);
      o.stop(t + 0.66);
    });
  }
  function shadowWhoosh() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    n.buffer = getNoise(c);
    n.loop = true;
    f.type = 'bandpass';
    f.frequency.setValueAtTime(190, t);
    f.frequency.exponentialRampToValueAtTime(520, t + 0.28);
    f.frequency.exponentialRampToValueAtTime(140, t + 0.76);
    f.Q.value = 1.4;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.145, t + 0.22);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.82);
    n.connect(f);
    f.connect(g);
    send(c, g, 0.58, (Math.random() - 0.5) * 0.6);
    n.start(t);
    n.stop(t + 0.86);
  }
  function gazePing() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [1046.5, 880, 0.062],
      [1567.98, 1318.5, 0.026],
    ].forEach(([f0, f1, vol]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + 0.52);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.58);
      o.connect(g);
      send(c, g, 0.62);
      o.start(t);
      o.stop(t + 0.62);
    });
  }
  function dataScan() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [0, 0.085, 0.16, 0.26, 0.34, 0.42].forEach((d, idx) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(620 + idx * 115, t + d);
      g.gain.setValueAtTime(0.072, t + d);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.058);
      o.connect(g);
      send(c, g, 0.28, (idx - 2.5) * 0.2);
      o.start(t + d);
      o.stop(t + d + 0.068);
    });
  }
  function echoWhisp() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [-0.75, 0.75, 0].forEach((pan, idx) => {
      const st = t + idx * 0.13,
        n = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      n.buffer = getNoise(c);
      f.type = 'bandpass';
      f.frequency.value = 1250 + idx * 210;
      f.Q.value = 2.6;
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.115, st + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.38);
      n.connect(f);
      f.connect(g);
      send(c, g, 0.65, pan);
      n.start(st, Math.random() * 0.5, 0.42);
    });
  }
  function soulPull() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [164.81, 170.5, 246.94].forEach((hz, idx) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t);
      o.frequency.linearRampToValueAtTime(hz * 0.93, t + 0.95);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx === 2 ? 0.045 : 0.085, t + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.02);
      o.connect(g);
      send(c, g, 0.68, idx === 0 ? -0.35 : idx === 1 ? 0.35 : 0);
      o.start(t);
      o.stop(t + 1.06);
    });
  }
  function heartbeat() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [
      [0, 0.17, 68],
      [0.24, 0.13, 58],
    ].forEach(([d, vol, hz]) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t + d);
      o.frequency.exponentialRampToValueAtTime(32, t + d + 0.18);
      g.gain.setValueAtTime(0.001, t + d);
      g.gain.linearRampToValueAtTime(vol, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.21);
      o.connect(g);
      send(c, g, 0.42);
      o.start(t + d);
      o.stop(t + d + 0.23);
    });
  }
  /* ---------- 動態環境底音（支援即時雨勢起伏、電流緊繃與悶水濾波） ---------- */
  function stopAmb(instant = false) {
    if (!amb) return;
    const a = amb;
    amb = null;
    try {
      a.stop(instant);
    } catch (_) {}
  }
  const swellRain = () => {
    if (amb && amb.swell) amb.swell();
  };
  const softenRain = () => {
    if (amb && amb.soften) amb.soften();
  };
  const setHumTension = (on) => {
    if (amb && amb.setTension) amb.setTension(!!on);
  };
  const muffleAmb = (on) => {
    if (amb && amb.muffle) amb.muffle(!!on);
  };

  function startRain() {
    stopAmb();
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      src = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    src.buffer = getNoise(c);
    src.loop = true;
    f.type = 'lowpass';
    f.frequency.value = 1080;
    g.gain.setValueAtTime(0.0008, t);
    g.gain.linearRampToValueAtTime(0.075, t + 0.9);
    src.connect(f);
    f.connect(g);
    send(c, g, 0.3);
    src.start(t);
    let dead = false,
      tm = 0,
      swelled = false,
      swTm = 0;
    const pat = () => {
      if (dead || !sfxOn) return;
      if (document.hidden) {
        tm = setTimeout(pat, 600);
        return;
      }
      const now = c.currentTime,
        n = c.createBufferSource(),
        pf = c.createBiquadFilter(),
        pg = c.createGain();
      n.buffer = getWhite(c);
      pf.type = 'bandpass';
      pf.frequency.value = 1600 + Math.random() * 1400;
      pf.Q.value = 1.8;
      pg.gain.setValueAtTime((swelled ? 0.048 : 0.03) + Math.random() * 0.02, now);
      pg.gain.exponentialRampToValueAtTime(0.0008, now + 0.042);
      n.connect(pf);
      pf.connect(pg);
      send(c, pg, 0.35, (Math.random() - 0.5) * 0.9);
      n.start(now, Math.random(), 0.048);
      tm = setTimeout(pat, (swelled ? 90 : 200) + Math.random() * (swelled ? 180 : 480));
    };
    tm = setTimeout(pat, 450);
    amb = {
      swell() {
        if (dead) return;
        swelled = true;
        clearTimeout(swTm);
        const now = c.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(0.01, g.gain.value), now);
        g.gain.linearRampToValueAtTime(0.135, now + 1.3);
        f.frequency.cancelScheduledValues(now);
        f.frequency.setValueAtTime(f.frequency.value, now);
        f.frequency.linearRampToValueAtTime(1950, now + 1.3);
        swTm = setTimeout(() => {
          if (dead) return;
          swelled = false;
          const n2 = c.currentTime;
          g.gain.cancelScheduledValues(n2);
          g.gain.setValueAtTime(g.gain.value, n2);
          g.gain.linearRampToValueAtTime(0.075, n2 + 2.2);
          f.frequency.cancelScheduledValues(n2);
          f.frequency.setValueAtTime(f.frequency.value, n2);
          f.frequency.linearRampToValueAtTime(1080, n2 + 2.2);
        }, 3600);
      },
      soften() {
        if (dead) return;
        const now = c.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(0.01, g.gain.value), now);
        g.gain.linearRampToValueAtTime(0.045, now + 1.2);
        f.frequency.cancelScheduledValues(now);
        f.frequency.setValueAtTime(f.frequency.value, now);
        f.frequency.linearRampToValueAtTime(760, now + 1.2);
      },
      stop(instant) {
        dead = true;
        clearTimeout(tm);
        clearTimeout(swTm);
        const now = c.currentTime;
        g.gain.cancelScheduledValues(now);
        if (instant) {
          g.gain.setValueAtTime(0.0001, now);
          src.stop(now + 0.02);
        } else {
          g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
          src.stop(now + 0.6);
        }
      },
    };
  }
  function startDrip() {
    stopAmb();
    if (!getCtx()) return;
    let dead = false,
      tm = 0;
    const loop = () => {
      if (dead || !sfxOn) return;
      if (!document.hidden) drip();
      tm = setTimeout(loop, 1400 + Math.random() * 1400);
    };
    tm = setTimeout(loop, 500);
    amb = {
      stop() {
        dead = true;
        clearTimeout(tm);
      },
    };
  }
  function startClock() {
    stopAmb();
    if (!getCtx()) return;
    let alt = false;
    const iv = setInterval(() => {
      if (!sfxOn || document.hidden) return;
      tick((alt = !alt));
    }, 1000);
    amb = {
      stop() {
        clearInterval(iv);
      },
    };
  }
  function startErraticClock() {
    stopAmb();
    if (!getCtx()) return;
    let dead = false,
      alt = false,
      tm = 0;
    const loop = () => {
      if (dead || !sfxOn) return;
      if (!document.hidden) tick((alt = !alt));
      tm = setTimeout(loop, 620 + Math.random() * 780);
    };
    tm = setTimeout(loop, 300);
    amb = {
      stop() {
        dead = true;
        clearTimeout(tm);
      },
    };
  }
  function startHum(mode = 'lamp') {
    stopAmb();
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime,
      nodes = [];
    const g = c.createGain(),
      lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    const baseVol =
      mode === 'tense'
        ? 0.065
        : mode === 'static'
          ? 0.052
          : mode === 'quietStatic'
            ? 0.026
            : mode === 'warm'
              ? 0.055
              : 0.042;
    g.gain.setValueAtTime(0.0008, t);
    g.gain.linearRampToValueAtTime(baseVol, t + 0.8);
    g.connect(lp);
    send(c, lp, 0.22);
    let whine = null,
      wg = null;
    if (mode === 'lamp' || mode === 'fridge' || mode === 'tense') {
      const freqs = mode === 'fridge' ? [60, 120] : mode === 'tense' ? [48, 72] : [120, 240];
      freqs.forEach((hz, idx) => {
        const o = c.createOscillator(),
          og = c.createGain();
        o.type = 'sine';
        o.frequency.value = hz;
        og.gain.value = idx ? 0.35 : 0.65;
        o.connect(og);
        og.connect(g);
        o.start(t);
        nodes.push(o);
      });
    }
    if (mode === 'lamp') {
      whine = c.createOscillator();
      wg = c.createGain();
      whine.type = 'sine';
      whine.frequency.value = 1680;
      wg.gain.value = 0.0001;
      whine.connect(wg);
      wg.connect(g);
      whine.start(t);
      nodes.push(whine);
    }
    const n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      ng = c.createGain();
    n.buffer = getNoise(c);
    n.loop = true;
    f.type = mode === 'static' || mode === 'quietStatic' ? 'bandpass' : 'lowpass';
    f.frequency.value =
      mode === 'static' || mode === 'quietStatic'
        ? 1400
        : mode === 'fan'
          ? 460
          : mode === 'warm'
            ? 340
            : 280;
    ng.gain.value =
      mode === 'fan' || mode === 'warm' || mode === 'static' || mode === 'quietStatic'
        ? 0.92
        : 0.35;
    n.connect(f);
    f.connect(ng);
    ng.connect(g);
    n.start(t);
    nodes.push(n);
    amb = {
      setTension(high) {
        const now = c.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(0.005, g.gain.value), now);
        g.gain.linearRampToValueAtTime(high ? baseVol * 1.65 : baseVol, now + 0.65);
        if (wg) {
          wg.gain.cancelScheduledValues(now);
          wg.gain.setValueAtTime(Math.max(0.0001, wg.gain.value), now);
          wg.gain.linearRampToValueAtTime(high ? 0.24 : 0.0001, now + 0.7);
        }
      },
      muffle(on) {
        const now = c.currentTime;
        lp.frequency.cancelScheduledValues(now);
        lp.frequency.setValueAtTime(lp.frequency.value, now);
        lp.frequency.exponentialRampToValueAtTime(on ? 145 : 2600, now + 1.1);
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(0.005, g.gain.value), now);
        g.gain.linearRampToValueAtTime(on ? baseVol * 1.35 : baseVol, now + 1.1);
      },
      stop(instant) {
        const now = c.currentTime;
        g.gain.cancelScheduledValues(now);
        if (instant) {
          g.gain.setValueAtTime(0.0001, now);
          nodes.forEach((x) => {
            try {
              x.stop(now + 0.02);
            } catch (_) {}
          });
        } else {
          g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
          nodes.forEach((x) => {
            try {
              x.stop(now + 0.55);
            } catch (_) {}
          });
        }
      },
    };
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) {
      if (ctx.state === 'running') ctx.suspend().catch(() => {});
    } else if (sfxOn && sfxVol > 0) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    }
  });
  return {
    setVolume,
    click,
    tapeStop,
    tapeEngage,
    tapeSlowDown,
    plasticSlide,
    noteTap,
    noteClose,
    page,
    pageFlipBurst,
    folderDraw,
    navTab,
    fold,
    uiTick,
    msgSend,
    termOpen,
    lockDeny,
    redhStep,
    clockBackTick,
    pen,
    door,
    latch,
    lightSwitch,
    flicker,
    key,
    keyBurst,
    authOk,
    authDeny,
    layerReveal,
    unlockSecret,
    knock,
    radioStart,
    staticBurst,
    signalCut,
    feedback,
    tapeRewind,
    surroundPressure,
    metalLift,
    vacuumCut,
    lowPulse,
    bladeClash,
    shadowPierce,
    coughPop,
    softBreath,
    carousel,
    metalClang,
    heavyThud,
    rubble,
    glassBreak,
    mechHum,
    powerDown,
    coinDrop,
    beep,
    doorBell,
    glassClink,
    dishClink,
    soupSimmer,
    mugSet,
    crunch,
    foilCrackle,
    plasticRustle,
    catScratch,
    pipeWater,
    ventWhoosh,
    capTwist,
    keysJingle,
    dropBounce,
    sizzle,
    meow,
    tick,
    drip,
    footsteps,
    zipper,
    chairScrape,
    clap,
    blinds,
    wetBlink,
    paperCrumple,
    packetTear,
    tapeTear,
    shadeChime,
    corridorShift,
    shadowWhoosh,
    gazePing,
    dataScan,
    echoWhisp,
    soulPull,
    heartbeat,
    startRain,
    startDrip,
    startClock,
    startErraticClock,
    startHum,
    swellRain,
    softenRain,
    setHumTension,
    muffleAmb,
    stopAmb,
  };
})();
