// 효과음 (Kenney CC0) + 지역별 앰비언트 배경음 (WebAudio 합성)
const SFX = {
  swing: ['knifeSlice.ogg', 'knifeSlice2.ogg', 'drawKnife2.ogg'],
  heavySwing: ['chop.ogg'],
  shoot: ['drawKnife1.ogg'],
  hit: ['impactPunch_medium_000.ogg', 'impactPunch_medium_001.ogg', 'impactPunch_medium_002.ogg'],
  hitHeavy: ['impactPunch_heavy_000.ogg', 'impactPunch_heavy_001.ogg', 'impactPunch_heavy_002.ogg'],
  hitArmor: ['impactPlate_light_000.ogg', 'impactPlate_light_001.ogg'],
  death: ['impactSoft_heavy_000.ogg', 'impactSoft_heavy_001.ogg', 'impactSoft_heavy_002.ogg'],
  hurt: ['impactWood_heavy_000.ogg'],
  coin: ['handleCoins.ogg', 'handleCoins2.ogg'],
  echo: ['glass_001.ogg', 'glass_002.ogg', 'glass_003.ogg'],
  chest: ['doorOpen_1.ogg'],
  crack: ['impactMining_000.ogg', 'impactMining_001.ogg'],
  dash: ['cloth1.ogg', 'cloth2.ogg', 'cloth3.ogg'],
  step: ['footstep00.ogg', 'footstep01.ogg', 'footstep02.ogg', 'footstep03.ogg', 'footstep04.ogg'],
  reaction: ['impactBell_heavy_000.ogg'],
  freeze: ['impactGlass_medium_000.ogg'],
  windup: ['impactGeneric_light_000.ogg'],
  levelup: ['confirmation_002.ogg'],
  open: ['open_001.ogg'], close: ['close_001.ogg'], click: ['click_002.ogg'], error: ['error_004.ogg'],
  lore: ['bookOpen.ogg'], select: ['select_002.ogg'], drop: ['drop_002.ogg'],
};

let ctx = null, master = null, sfxGain = null, musicGain = null;
// 지금 나오는 소리의 크기 { rms, peak } (0~1) — 시험에서 곡이 조용하거나 찢어지지 않는지 본다
const buffers = new Map();
let vol = { sfx: 0.7, music: 0.35 };
try { Object.assign(vol, JSON.parse(localStorage.getItem('et-vol') || '{}')); } catch { /* 무시 */ }

export function getVolume() { return vol; }
export function setVolume(k, v) {
  vol[k] = v;
  try { localStorage.setItem('et-vol', JSON.stringify(vol)); } catch { /* 무시 */ }
  if (sfxGain) sfxGain.gain.value = vol.sfx;
  if (musicGain) musicGain.gain.value = vol.music;
}

// 브라우저 정책상 첫 입력 후에 시작
export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = new AudioContext();
  master = ctx.createGain(); master.connect(ctx.destination);
  sfxGain = ctx.createGain(); sfxGain.gain.value = vol.sfx; sfxGain.connect(master);
  musicGain = ctx.createGain(); musicGain.gain.value = vol.music; musicGain.connect(master);
  const files = new Set(Object.values(SFX).flat());
  for (const f of files) {
    fetch('assets/sfx/' + f).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).then((b) => buffers.set(f, b)).catch(() => {});
  }
  if (pendingMusic) startMusic(pendingMusic, pendingKind);
  // 탭이 숨으면 소리 시계를 멈춘다: 브라우저가 타이머를 늦춰 음악이 끊기고 엇박이 나던 것 (돌아오면 그 자리부터 이어서)
  document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend(); else ctx.resume(); });
}

// 합성 효과음: 시전(차오르는 소리) · 스킬(휘익) — 예전엔 창 열기 · 닫기 소리를 썼다
const SYNTH = {
  cast: (t, v, rate) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(320 * rate, t); o.frequency.exponentialRampToValueAtTime(980 * rate, t + 0.28); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * v, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.36); whoosh(t, 0.3, 0.05 * v, 3000, 7000); },
  skill: (t, v, rate) => { whoosh(t, 0.22, 0.22 * v, 600 * rate, 3200 * rate); const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(220 * rate, t); o.frequency.exponentialRampToValueAtTime(90 * rate, t + 0.18); g.gain.setValueAtTime(0.12 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.22); },
};
function whoosh(t, dur, vol, f0, f1) {
  const len = Math.ceil(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(sfxGain); src.start(t); src.stop(t + dur + 0.02);
}
const lastPlay = new Map();
export function sfx(name, { vol: v = 1, rate = 1, jitter = 0.08 } = {}) {
  if (ctx && SYNTH[name]) { const now = ctx.currentTime; if ((lastPlay.get(name) || 0) > now - 0.05) return; lastPlay.set(name, now); SYNTH[name](now, v, rate * (1 + (Math.random() * 2 - 1) * jitter)); return; }
  if (!ctx || !SFX[name]) return;
  const now = ctx.currentTime;
  if ((lastPlay.get(name) || 0) > now - 0.03) return; // 같은 소리 폭주 방지
  lastPlay.set(name, now);
  const list = SFX[name];
  const buf = buffers.get(list[Math.floor(Math.random() * list.length)]);
  if (!buf) return;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * jitter);
  const gn = ctx.createGain(); gn.gain.value = v;
  src.connect(gn); gn.connect(sfxGain);
  src.start();
}

// 짧은 음 하나 (리듬 낚시: 똑딱 · 맞힐 때마다 한 음씩 멜로디)
export function tone(freq, { dur = 0.16, type = 'triangle', vol = 0.22, when = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when, o = ctx.createOscillator(), gn = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  gn.gain.setValueAtTime(0.0001, t0); gn.gain.linearRampToValueAtTime(vol, t0 + 0.008); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(gn); gn.connect(sfxGain); o.start(t0); o.stop(t0 + dur + 0.03);
}

// ───── 배경음: 사용자 곡 두 개 (2026-12-11) ─────
// everyday = 타이틀 · 마을 · 들판 · 섬 · 왕도 / combat = 던전 · 탑 · 연습장 · 결투 · 보스
// startMusic(곡 이름, 'combat'|'everyday') — 둘째를 안 주면 boss_* 는 전투곡, 나머지는 일상곡. 같은 갈래면 끊지 않고 이어서
const TRACKS = { everyday: 'assets/music/everyday.mp3', combat: 'assets/music/dungeon_combat.mp3', boss: 'assets/music/boss.mp3', night: 'assets/music/night.mp3' };
let mood = null; // 'boss' = 보스전 · 'night' = 밤(일상곡 자리만) — setMusicMood
const MUSIC_VOL = 0.55;
const bufs = {}, loading = {};
let music = null, pendingMusic = null, pendingKind = null;
function loadTrack(k) {
  return (loading[k] ||= fetch(TRACKS[k]).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).then((b) => (bufs[k] = b)).catch(() => { loading[k] = null; return null; }));
}
export function startMusic(id, kind) {
  const base = kind || (String(id).startsWith('boss') ? 'combat' : 'everyday');
  const k = mood === 'boss' ? 'boss' : mood === 'night' && base === 'everyday' ? 'night' : base;
  if (music?.k === k) { music.base = base; return; } // 같은 갈래면 이어서
  pendingMusic = id; pendingKind = base;
  if (!ctx) return;
  stopMusic();
  const my = (music = { id, k, base, bus: ctx.createGain(), src: null });
  my.bus.gain.value = 0.0001; my.bus.connect(musicGain);
  loadTrack(k).then((b) => {
    if (music !== my || !b) return;
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(my.bus); s.start(); my.src = s;
    my.bus.gain.setTargetAtTime(MUSIC_VOL, ctx.currentTime, 0.4); // 부드럽게 들어온다
  });
  if (k === 'everyday') loadTrack('combat'); // 다음 곡은 미리 받아 둔다
}

export function setMusicMood(m) {
  if (m === mood) return;
  mood = m;
  if (music) startMusic(music.id, music.base);
}
export function stopMusic() {
  if (!music) return;
  const old = music; music = null;
  try { old.bus.gain.cancelScheduledValues(ctx.currentTime); old.bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3); } catch { /* 무시 */ }
  setTimeout(() => { try { old.src?.stop(); old.bus.disconnect(); } catch { /* 무시 */ } }, 1600);
}
