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
  // 전기 · 자기 (70층 뇌철 군주 · 2026-12-22)
  zap: (t, v, rate) => { whoosh(t, 0.28, 0.5 * v, 5200 * rate, 300 * rate); for (const [d, f] of [[0, 190], [0.03, 97]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 5 * rate, t + d); o.frequency.exponentialRampToValueAtTime(f * rate, t + d + 0.12); g.gain.setValueAtTime(0.16 * v, t + d); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.24); o.connect(g); g.connect(sfxGain); o.start(t + d); o.stop(t + d + 0.26); } },
  magnet: (t, v, rate) => hum(t, 70 * rate, 150 * rate, 0.55, 1.4 * v),
  // 바다 (80층 바다의 왕): 물결 · 첨벙 · 꾸르륵 · 꿀꺽 · 말발굽 · 안개 고동
  wave: (t, v, rate) => { whoosh(t, 1.3, 0.5 * v, 260 * rate, 1500 * rate); whoosh(t + 0.25, 1.1, 0.3 * v, 1800 * rate, 380 * rate); },
  splash: (t, v, rate) => { whoosh(t, 0.42, 0.55 * v, 2600 * rate, 500 * rate); whoosh(t + 0.05, 0.6, 0.25 * v, 5200 * rate, 1700 * rate); },
  gurgle: (t, v, rate) => { for (let i = 0; i < 6; i++) { const o = ctx.createOscillator(), g = ctx.createGain(), s = t + i * 0.09, f = (110 + (i % 3) * 45) * rate; o.type = 'sine'; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * 2.4, s + 0.08); g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.2 * v, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.1); o.connect(g); g.connect(sfxGain); o.start(s); o.stop(s + 0.12); } },
  gulp: (t, v, rate) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(300 * rate, t); o.frequency.exponentialRampToValueAtTime(52 * rate, t + 0.2); g.gain.setValueAtTime(0.5 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.3); whoosh(t, 0.12, 0.5 * v, 900 * rate, 200 * rate); },
  gallop: (t, v, rate) => { for (const [d, k] of [[0, 1], [0.07, 0.7], [0.14, 0.9]]) whoosh(t + d, 0.06, 0.5 * v * k, 420 * rate, 160 * rate); },
  foghorn: (t, v, rate) => { hum(t, 74 * rate, 70 * rate, 1.5, 1.2 * v); hum(t + 0.1, 111 * rate, 105 * rate, 1.4, 0.7 * v); },
  // 시체의 신음 (45층 시체골렘): 목이 떨리는 낮은 소리 + 새는 숨
  groan: (t, v, rate) => { const D = 0.95 / Math.max(0.6, rate), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); f.type = 'lowpass'; f.Q.value = 5; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(620 * rate, t + D * 0.3); f.frequency.exponentialRampToValueAtTime(180, t + D); l.frequency.value = 23; lg.gain.value = 9; l.connect(lg); for (const k of [1, 1.018, 0.5]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70 * rate * k, t); o.frequency.linearRampToValueAtTime(104 * rate * k, t + D * 0.25); o.frequency.exponentialRampToValueAtTime(46 * rate * k, t + D); lg.connect(o.frequency); o.connect(f); o.start(t); o.stop(t + D); } l.start(t); l.stop(t + D); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.34 * v, t + D * 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + D); f.connect(g); g.connect(sfxGain); whoosh(t, D * 0.8, 0.16 * v, 420 * rate, 900 * rate); },
  steam: (t, v, rate) => whoosh(t, 0.9, 0.35 * v, 4200 * rate, 1400 * rate),
  cast: (t, v, rate) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(320 * rate, t); o.frequency.exponentialRampToValueAtTime(980 * rate, t + 0.28); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * v, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.36); whoosh(t, 0.3, 0.05 * v, 3000, 7000); },
  skill: (t, v, rate) => { whoosh(t, 0.22, 0.22 * v, 600 * rate, 3200 * rate); const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(220 * rate, t); o.frequency.exponentialRampToValueAtTime(90 * rate, t + 0.18); g.gain.setValueAtTime(0.12 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.22); },
};
let NOISE = null; // 잡음은 한 번만 만들어 두고 자리를 바꿔 가며 쓴다 (소리마다 수만 칸을 새로 만들던 것 · 렉)
function whoosh(t, dur, vol, f0, f1) {
  if (!NOISE || NOISE.sampleRate !== ctx.sampleRate) { NOISE = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 3), ctx.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = NOISE; src.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(sfxGain); src.start(t, Math.random() * 2.5); src.stop(t + dur + 0.02);
}

// 의식 소리 (2026-12-15 사용자: 강화 · 합치기 · 속성 · 뽑기에 소리) — 합성이라 파일이 없다
function clang(t, f, v, dur = 0.7) { // 쇠 두드림: 어긋난 배음 여럿이 빨리 줄고 · 맨 앞은 딱 소리
  for (const [m, a] of [[1, 1], [2.76, 0.5], [5.4, 0.3], [8.9, 0.18]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22 * v * a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur / m ** 0.4); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + dur + 0.05); }
  whoosh(t, 0.05, 0.25 * v, 3000, 6000);
}
function note(t, f, v, dur = 0.35, type = 'triangle') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + dur + 0.05); }
function hum(t, f0, f1, dur, v) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); o2.frequency.setValueAtTime(f0 * 1.5, t); o2.frequency.exponentialRampToValueAtTime(f1 * 1.5, t + dur); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(400, t); lp.frequency.exponentialRampToValueAtTime(2400, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.08 * v, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05); o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(sfxGain); o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1); }
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const hz = (base, k) => base * 2 ** (PENTA[k % PENTA.length] / 12);
export function jingle(kind, { lv = 1, grade = 1, pitch = 1 } = {}) {
  if (!ctx) return; const t = ctx.currentTime + 0.02;
  switch (kind) {
    case 'forgeOk': // 망치 셋(점점 높게) → 맑게 울리는 오름 화음
      for (let i = 0; i < 3; i++) clang(t + i * 0.32, 520 + i * 90, 1 - i * 0.1);
      for (let i = 0; i < 4; i++) note(t + 1.0 + i * 0.07, hz(523, i * 2 + Math.min(4, lv >> 1)), 0.8, 0.6, 'sine');
      break;
    case 'forgeFail': // 망치 하나 → 둔하게 깨지는 소리 · 김 빠지는 소리
      clang(t, 380, 1); clang(t + 0.42, 180, 0.8, 0.4); whoosh(t + 0.5, 0.7, 0.12, 2200, 400);
      note(t + 0.5, 196, 0.6, 0.5, 'square'); note(t + 0.66, 147, 0.6, 0.7, 'square');
      break;
    case 'fuse': // 두 핵이 돌며 차오르는 웅웅 → 부딪는 순간 등급만큼 높은 화음 · 단계만큼 방울
      hum(t, 70, 260 * pitch, 1.1, 1); clang(t + 1.1, 900 * pitch, 0.7, 1.2);
      for (let i = 0; i < 3; i++) note(t + 1.12, hz(262 * pitch, i * 2 + grade), 0.7, 1.4, 'sine');
      for (let i = 0; i < lv; i++) note(t + 1.5 + i * 0.12, hz(1046, i + 2), 0.5, 0.25, 'sine');
      break;
    case 'elem': // 바람이 감아 오르고 → 성질 높이로 세 음
      whoosh(t, 1.0, 0.18, 300, 4000);
      for (let i = 0; i < 3; i++) note(t + 0.75 + i * 0.13, hz(392 * pitch, i * 3), 0.8, 0.8, i === 2 ? 'sine' : 'triangle');
      break;
    case 'obtain': // 동전 쏟는 소리 → 희귀도만큼 길어지는 반짝 음
      for (let i = 0; i < 3; i++) note(t + i * 0.05, 1800 + i * 200, 0.35, 0.08, 'square');
      for (let i = 0; i < 2 + grade; i++) note(t + 0.28 + i * 0.09, hz(659, i * (grade >= 3 ? 2 : 1)), 0.6, 0.45, 'sine');
      if (grade >= 3) clang(t + 0.28 + (2 + grade) * 0.09, 1200, 0.5, 1.2);
      break;
  }
}
const lastPlay = new Map();
export function sfx(name, { vol: v = 1, rate = 1, jitter = 0.08 } = {}) {
  name = { gem: 'levelup', whoosh: 'swing' }[name] || name;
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
