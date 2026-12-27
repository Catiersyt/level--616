/* 別翻了，裡面沒藏東西。 */
const $ = (s) => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)');
const darkMedia = matchMedia('(prefers-color-scheme:dark)');

/* ---------- 狀態儲存 ---------- */
const EGG_KEY = 'lv616_egg_v1';
const OFFICIAL_IDS = ['01', '02', '03', '04', '05', '06'];
const PRIVATE_IDS = ['P-01', 'P-02', 'P-03', 'P-04', 'P-05', 'P-06', 'P-07', 'P-08'];
const EGG_ORD = [...OFFICIAL_IDS, ...PRIVATE_IDS];
const EGG_SECRET = '再看一眼';
const COLL_IDS = ['C-05', 'C-04', 'C-03', 'C-02', 'C-06'];
const I05_IDS = ['I-05/01', 'I-05/02', 'I-05/03', 'I-05/04', 'I-05/05', 'I-05/06'];
let EGG = (() => {
  const d = {
    heard: [],
    trig: false,
    stage: '',
    gotKey: false,
    coll: false,
    collSeen: [],
    log: [],
  };
  try {
    const v = JSON.parse(localStorage.getItem(EGG_KEY) || '{}');
    if (v && typeof v === 'object') {
      for (const k in d) if (k in v && typeof v[k] === typeof d[k]) d[k] = v[k];
    }
  } catch (_) {}
  return d;
})();
// Keep valid progress when a partial or malformed save is restored.
for (const field of ['heard', 'collSeen']) {
  EGG[field] = Array.isArray(EGG[field])
    ? [...new Set(EGG[field].filter((id) => typeof id === 'string'))]
    : [];
}
EGG.log = Array.isArray(EGG.log)
  ? EGG.log
      .filter(
        (row) => Array.isArray(row) && ['v', 's'].includes(row[0]) && typeof row[1] === 'string',
      )
      .slice(-60)
  : [];
const eggSave = () => {
  try {
    localStorage.setItem(EGG_KEY, JSON.stringify(EGG));
  } catch (_) {}
};
const eggNorm = (t) => String(t).replace(/[\s.．。…·、，,!！?？「」『』"'“”~～_\-—]/g, '');

const STORE_KEY = 'level616-ui-state-v2';
const readState = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch (_) {
    return {};
  }
};
const savedState = readState();
let themePref = ['dark', 'light'].includes(savedState.theme) ? savedState.theme : 'light';
const SFX_VOLS = [0, 1.5, 3.0, 4.8],
  SFX_LBLS = ['靜音', '音效：小', '音效：中', '音效：大'];
let sfxVol =
  savedState.sfxVol != null &&
  savedState.sfxVol !== '' &&
  [0, 1, 2, 3].includes(Number(savedState.sfxVol))
    ? Number(savedState.sfxVol)
    : savedState.sfx === false
      ? 0
      : 2;
let sfxOn = sfxVol > 0;
if (themePref === 'system') delete document.documentElement.dataset.theme;
else document.documentElement.dataset.theme = themePref;
const saveState = () => {
  try {
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify({ clr, found, named, theme: themePref, sfx: sfxOn, sfxVol }),
    );
  } catch (_) {}
};
let clr = [1, 2, 3].includes(Number(savedState.clr)) ? Number(savedState.clr) : 1,
  found = !!savedState.found,
  cur = 'home',
  named = !!savedState.named || Number(savedState.clr) === 3;

/* 跨頁行為記憶（Shade 的 C-03 遠距察覺） */
const OBS_KEY = 'lv616_obs_v1';
let OBS = (() => {
  const d = {
    waitedDoor: null,
    darkUsed: false,
    lampPlayed: false,
    openedNbk: false,
    sawCalm: false,
    heardU006: false,
  };
  try {
    const v = JSON.parse(localStorage.getItem(OBS_KEY) || '{}');
    if (v && typeof v === 'object') for (const k in d) if (k in v) d[k] = v[k];
  } catch (_) {}
  return d;
})();
const obsMark = (k, v = true) => {
  if (OBS[k] === v) return;
  OBS[k] = v;
  try {
    localStorage.setItem(OBS_KEY, JSON.stringify(OBS));
  } catch (_) {}
};
