// 70층 공장관리자 이펙트 (sim/factory.js 의 'fm…' 사건 · w.k2Objs 의 fm 물건) — 다른 보스 그림을 돌려쓰지 않는다 (2026-12-22 사용자)
// 재료: 꺾인 회로 전기(직각으로 꺾이는 보라 번개) · 주사선 레이저 · 쇠 가시 · 무지갯빛 기름 · 불혀 · 드론 · 로켓 주먹 · 미사일 · 압착기 · 셔터 철판
import { hexA } from './color.js';
import { ditherShape } from './dither.js';
import { sfx } from '../audio.js';

const R = Math.round, TAU = Math.PI * 2;
const VLT = ['#2a1440', '#6a3aa8', '#b07af0', '#f0e0ff'];   // 전기
const RED = ['#4a0a0a', '#c02020', '#ff5a40', '#ffe0c0'];   // 레이저
const MET = ['#1c1c24', '#4a4a58', '#8a8a9c', '#d8d8e4'];   // 쇠
const FIR = ['#5a1a08', '#d04a10', '#ffa020', '#fff0a0'];   // 불
const HAZ = ['#e8b820', '#1c1c24'];                        // 노랑 검정 줄
const hs = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const px = (g, x, y, c, a = 1, s = 1) => { g.fillStyle = a >= 1 ? c : hexA(c, a); g.fillRect(R(x), R(y), s, s); };
const blob = (x, y, r, sd, sy = 0.55, n = 12) => (k) => { const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = r * k * (0.75 + hs(i, sd) * 0.45); o.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy]); } return o; };
function bmp(g, rows, x, y, P, a = 1, s = 1, flip = 1) {
  const W = rows[0].length, H = rows.length;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ch = rows[j][i]; if (ch === '.') continue; g.fillStyle = hexA(P[ch] || '#ff00ff', a); g.fillRect(R(x + (i - W / 2) * s * flip - (flip < 0 ? s : 0)), R(y + (j - H / 2) * s), s, s); }
}
// 회로 전기: 가로 · 세로로만 꺾이며 나아간다 (폭풍 새의 갈래 번개와 다르게)
function circuit(g, x1, y1, x2, y2, sd, a = 1, thick = 1) {
  let x = x1, y = y1, i = 0; const n = Math.max(3, R(Math.hypot(x2 - x1, y2 - y1) / 9));
  for (let s = 1; s <= n; s++) { const tx = x1 + (x2 - x1) * s / n + (s < n ? (hs(s, sd) - 0.5) * 10 : 0), ty = y1 + (y2 - y1) * s / n + (s < n ? (hs(s, sd + 1) - 0.5) * 10 : 0);
    const hFirst = hs(s, sd + 2) < 0.5, mx = hFirst ? tx : x, my = hFirst ? y : ty;
    for (const [ax, ay, bx, by] of [[x, y, mx, my], [mx, my, tx, ty]]) { const L = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (let k = 0; k <= L; k++) { const qx = ax + (bx - ax) * k / (L || 1), qy = ay + (by - ay) * k / (L || 1); px(g, qx - (thick > 1 ? 1 : 0), qy - (thick > 1 ? 1 : 0), VLT[1], a * 0.8, thick + 1); px(g, qx, qy, (i++ % 5) ? VLT[2] : VLT[3], a, thick); } }
    px(g, tx - 1, ty - 1, VLT[3], a, 2); x = tx; y = ty; }
}
const DRONE = ['..mmmmm..', 'mmMMMMMmm', '.mMrMrMm.', '..mMMMm..', '...m.m...'];
const PDR = { m: MET[1], M: MET[2], r: RED[2] };
const FIST = ['..kkkk.', '.kMMMMk', 'kMMmMMk', 'kMMMMMk', '.kMMMk.', '..kkk..'];
const PFI = { k: MET[0], M: MET[2], m: MET[3] };
const MISSILE = ['.r.', 'rMr', 'MMM', 'MMM', 'MmM', 'f.f'];
const PMI = { r: RED[1], M: MET[2], m: MET[3], f: FIR[2] };
const PYLON = ['..kvk..', '.kvVvk.', '.kMMMk.', '..kMk..', '..kMk..', '..kMk..', '.kMMMk.', 'kMMMMMk'];
const PPY = { k: MET[0], v: VLT[1], V: VLT[3], M: MET[2] };
const SPIKE = ['..k..', '.kMk.', '.kMk.', 'kMmMk'];
const PSP = { k: MET[0], M: MET[2], m: MET[3] };

export const FactoryFxMethods = {
  fmP(o) { (this.fmfx ||= []).push({ ...o, t: o.max ?? 0.5, max: o.max ?? 0.5 }); }, // t 는 남은 시간 (사건을 통째로 넘기면 사건 이름이 덮지 않게 뒤에)
  fmSparks(x, y, n, sp, cols = [FIR[3], FIR[2], '#ffffff']) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.7); this.fmP({ k: 'spark', x, y, z: 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: 60 + Math.random() * 60, c: cols[i % cols.length], max: 0.35 + Math.random() * 0.25 }); } },
  factoryEvent(w, ev) {
    const S = () => (Math.random() * 99) | 0;
    switch (ev.t) {
      case 'fmWindup': this.fmP({ k: 'steam', id: ev.id, max: ev.dur }); return true;
      case 'fmPanel': this.fmP({ k: 'panel', id: ev.id, max: ev.dur, seed: S() }); sfx('select', { vol: 0.5, rate: 0.6 }); return true;
      case 'fmSwing': this.fmP({ k: 'swing', x: ev.x, y: ev.y, ang: ev.ang, r: ev.r, big: ev.big, max: 0.18 }); this.fmSparks(ev.x + Math.cos(ev.ang) * ev.r * 0.8, ev.y + Math.sin(ev.ang) * ev.r * 0.5, ev.big ? 8 : 4, 90); sfx(ev.big ? 'hitHeavy' : 'hitArmor', { vol: 0.6, rate: 0.9 }); return true;
      case 'fmLaunch': this.fmSparks(ev.x, ev.y, 6, 70); this.fmP({ k: 'smoke', x: ev.x, y: ev.y, max: 0.6, seed: S() }); sfx('shoot', { vol: 0.8, rate: 0.6 }); return true;
      case 'fmClank': this.fmSparks(ev.x, ev.y, 7, 80); sfx('hitArmor', { vol: 0.7, rate: 1.1 }); return true;
      case 'fmZapTele': this.fmP({ k: 'zapTele', id: ev.id, r: ev.r, max: ev.dur, seed: S() }); sfx('windup', { vol: 0.6, rate: 1.3 }); return true;
      case 'fmZap': this.fmP({ k: 'zap', x: ev.x, y: ev.y, r: ev.r, max: 0.35, seed: S() }); sfx('reaction', { vol: 0.9, rate: 1.2 }); return true;
      case 'fmLaserTele': this.fmP({ k: 'laserTele', ...ev, max: ev.dur }); sfx('windup', { vol: 0.5, rate: 1.6 }); return true;
      case 'fmSpikeTele': this.fmP({ k: 'spikeTele', ...ev, max: ev.dur }); return true;
      case 'fmGridTele': this.fmP({ k: 'gridTele', ...ev, max: ev.dur }); return true;
      case 'fmSpinUp': this.fmP({ k: 'spinUp', id: ev.id, max: ev.dur }); sfx('windup', { vol: 0.7, rate: 0.8 }); return true;
      case 'fmSpin': if (Math.random() < 0.15) sfx('reaction', { vol: 0.25, rate: 1.8 }); for (const [x, y] of ev.beams) if (Math.random() < 0.5) this.fmSparks(x, y, 1, 50, [RED[3], RED[2]]); return true;
      case 'fmDroneUp': this.fmP({ k: 'smoke', x: ev.x, y: ev.y, max: 0.5, seed: S() }); sfx('select', { vol: 0.4, rate: 1.5 }); return true;
      case 'fmDroneShot': this.fmP({ k: 'flash', x: ev.x, y: ev.y, max: 0.1 }); if (Math.random() < 0.5) sfx('shoot', { vol: 0.3, rate: 1.7 }); return true;
      case 'fmOilThrow': this.fmP({ k: 'oilArc', ...ev, max: ev.dur, seed: S() }); return true;
      case 'fmSpark': this.fmSparks(ev.x, ev.y, 10, 110); sfx('reaction', { vol: 0.6, rate: 1.4 }); return true;
      case 'fmIgnite': this.fmSparks(ev.x, ev.y, 10, 60); sfx('hitHeavy', { vol: 0.5, rate: 1.4 }); return true;
      case 'fmPressTele': this.fmP({ k: 'pressTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: S() }); this.fmP({ k: 'slab', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, down: true }); return true;
      case 'fmPress': this.fmP({ k: 'press', x: ev.x, y: ev.y, r: ev.r, max: 0.5, seed: S() }); this.fmP({ k: 'slab', x: ev.x, y: ev.y, r: ev.r, max: 0.6 }); this.fmSparks(ev.x, ev.y, 10, 110, [MET[3], FIR[3], '#ffffff']); sfx('hitHeavy', { vol: 1, rate: 0.6 }); return true;
      case 'fmMissileUp': this.fmP({ k: 'missileUp', x: ev.x, y: ev.y, max: 0.5, seed: S() }); if (Math.random() < 0.5) sfx('shoot', { vol: 0.4, rate: 0.8 }); return true;
      case 'fmMissileTele': this.fmP({ k: 'missileTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: ev.seed }); return true;
      case 'fmBoom': this.fmP({ k: 'boom', x: ev.x, y: ev.y, r: ev.r, max: 0.45, seed: S() }); this.fmSparks(ev.x, ev.y, 8, 120); sfx('hitHeavy', { vol: 0.7, rate: 0.8 }); return true;
      case 'fmMagnetDrop': this.fmP({ k: 'magDrop', x: ev.x, y: ev.y, max: ev.dur }); return true;
      case 'fmMagnetPulse': this.fmP({ k: 'zap', x: ev.x, y: ev.y, r: ev.r, max: 0.3, seed: S() }); sfx('reaction', { vol: 0.5, rate: 1.5 }); return true;
      case 'fmShutterTele': this.fmP({ k: 'shutterTele', tiles: ev.tiles, tw: ev.tw, max: ev.dur }); sfx('windup', { vol: 0.7, rate: 0.5 }); return true;
      case 'fmShutter': for (const i of ev.tiles) if (Math.random() < 0.3) this.fmSparks((i % ev.tw) * 16 + 8, Math.floor(i / ev.tw) * 16 + 14, 2, 60, [MET[3], FIR[3]]); sfx('hitHeavy', { vol: 0.9, rate: 0.5 }); return true;
      case 'fmShutterUp': this.fmP({ k: 'shutterUp', tiles: ev.tiles, tw: ev.tw, max: 0.5 }); sfx('open', { vol: 0.5, rate: 0.7 }); return true;
      case 'fmOverTele': this.fmP({ k: 'overTele', id: ev.id, max: ev.dur }); sfx('windup', { vol: 1, rate: 0.6 }); return true;
      case 'fmStrikeTele': this.fmP({ k: 'strikeTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: S() }); return true;
      case 'fmStrike': this.fmP({ k: 'strike', x: ev.x, y: ev.y, r: ev.r, max: 0.3, seed: S() }); sfx('reaction', { vol: 0.5, rate: 1 }); return true;
      case 'fmBlast': this.fmP({ k: 'zap', x: ev.x, y: ev.y, r: ev.r, max: 0.5, seed: S() }); this.fmP({ k: 'zap', x: ev.x, y: ev.y, r: ev.r * 0.6, max: 0.4, seed: S() }); this.fmSparks(ev.x, ev.y, 20, 160, [VLT[3], VLT[2], '#ffffff']); sfx('hitHeavy', { vol: 1, rate: 0.5 }); return true;
      case 'fmEvolve': this.fmP({ k: 'zap', x: ev.x, y: ev.y, r: 70, max: 0.6, seed: S() }); this.fmSparks(ev.x, ev.y - 10, 24, 140, [VLT[3], FIR[3], '#ffffff']); sfx('levelup', { vol: 0.8, rate: 0.6 }); return true;
    }
    return false;
  },
  hp_fmBolt(pr) { const a = Math.atan2(pr.vy, pr.vx); for (let i = 0; i < 6; i++) px(this.g, pr.x - Math.cos(a) * i, pr.y - Math.sin(a) * i, i < 2 ? VLT[3] : VLT[2], 1 - i * 0.14, i < 2 ? 2 : 1); },

  drawFactoryFx(w, dt, ground) {
    const g = this.g;
    for (const o of w.k2Objs || []) {
      if (o.kind === 'fmFist' && !ground) { const hx = o.src.x + o.src.dir * 16, hy = o.src.y - 14, n = R(Math.hypot(o.x - hx, o.y - hy) / 4); // 사슬 · 주먹 · 꽁무니 불
        for (let i = 0; i < n; i++) { const v = i / n; px(g, hx + (o.x - hx) * v, hy + (o.y - hy) * v + Math.sin(v * 9) * 1, i % 2 ? MET[1] : MET[2], 1, 2); }
        if (!o.back) for (let i = 1; i < 4; i++) px(g, o.x - Math.cos(o.a) * (5 + i * 3), o.y - Math.sin(o.a) * (5 + i * 3), i < 2 ? FIR[3] : FIR[2], 1 - i * 0.25, 2);
        bmp(g, FIST, o.x, o.y, PFI, 1, 1, Math.cos(o.a) >= 0 ? 1 : -1); }
      else if (o.kind === 'fmLaser') { const k = o.el / o.max, fl = (R(w.t * 40) & 1) ? 1 : 0.7; // 레이저: 가운데 하얗게 · 붉은 테 · 주사선이 지나간다
        for (const l of o.lines) { const L = o.horiz ? o.rx : o.ry; for (let s = -L; s <= L; s++) { const x = o.horiz ? o.cx + s : o.cx + l, y = o.horiz ? o.cy + l : o.cy + s;
            if (ground) { px(g, x + (o.horiz ? 0 : -6), y + (o.horiz ? -6 : 0), RED[1], 0.25, o.horiz ? 1 : 12); continue; }
            for (let d = -5; d <= 5; d++) { const ad = Math.abs(d); px(g, x + (o.horiz ? 0 : d), y + (o.horiz ? d : 0) - 4, ad < 2 ? RED[3] : ad < 4 ? RED[2] : RED[1], fl * (ad < 4 ? 1 : 0.6)); }
            if ((R(s + w.t * 300) % 23) === 0) px(g, x - (o.horiz ? 0 : 6), y - 4 - (o.horiz ? 6 : 0), '#ffffff', 1, 2); } } }
      else if (o.kind === 'fmSpikes') { const u = o.el / o.max, h = u < 0.15 ? u / 0.15 : u > 0.8 ? (1 - u) / 0.2 : 1; // 쇠 가시 줄: 솟았다 들어간다
        const L = o.horiz ? o.rx : o.ry; for (let r = 0; r * o.st < 2 * (o.horiz ? o.ry : o.rx); r++) { if (r % 2 !== o.par) continue; const b0 = (o.horiz ? o.cy - o.ry : o.cx - o.rx) + r * o.st;
          for (let s = -L + 6; s < L; s += 9) for (let q = 4; q < o.st; q += 9) { const x = o.horiz ? o.cx + s + (r % 2) * 4 : b0 + q, y = o.horiz ? b0 + q : o.cy + s + (r % 2) * 4;
              if (ground) { px(g, x - 2, y, MET[0], 0.5, 5); continue; } if (h > 0.05) bmp(g, SPIKE, x, y - 2 * h, PSP, 1, 1); } } }
      else if (o.kind === 'fmGrid' && ground) { const fl = (R(w.t * 30) & 1); for (let gy = 0; gy * o.cs < 2 * o.ry; gy++) for (let gx = 0; gx * o.cs < 2 * o.rx; gx++) { if ((gx + gy) % 2 !== o.par) continue; const x0 = o.cx - o.rx + gx * o.cs, y0 = o.cy - o.ry + gy * o.cs; // 전기 칸: 칸마다 회로 번개가 기어다닌다
          for (let i = 0; i < 10; i++) px(g, x0 + hs(i + gx * 7, gy + R(w.t * 12)) * o.cs, y0 + hs(i + gy * 5, gx + R(w.t * 12)) * o.cs, VLT[fl ? 3 : 2], 0.9, 2);
          if ((gx * 3 + gy + R(w.t * 10)) % 3 === 0) circuit(g, x0 + 3, y0 + 3, x0 + o.cs - 3, y0 + o.cs - 3, gx * 9 + gy + R(w.t * 15), 0.9); } }
      else if (o.kind === 'fmDrone' && !ground) { const bob = Math.sin(w.t * 8 + o.seed) * 2, y = o.y - 14 + bob; // 드론: 날개가 돈다 · 아래 그림자
        bmp(g, DRONE, o.x, y, PDR, 1, 2); const sp = R(w.t * 30) & 1; for (const s2 of [-1, 1]) for (let i = -4; i <= 4; i++) px(g, o.x + s2 * 10 + (sp ? i : i * 0.4), y - 7, MET[3], 0.85); px(g, o.x - 5, o.y + 1, MET[0], 0.3, 10); }
      else if (o.kind === 'fmOil') { const lit = o.lit; // 기름 웅덩이: 무지갯빛 테 · 불이 붙으면 불혀
        if (ground) { ditherShape(g, blob(o.x, o.y, o.r, o.seed, 0.55, 12), '#14101c', 0.85, 1.2); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, rr = o.r * (0.8 + hs(i, o.seed) * 0.25); px(g, o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr * 0.55, ['#6a3aa8', '#2a8a8a', '#a8a83a'][(i + R(w.t * 3)) % 3], 0.8); }
          if (lit) ditherShape(g, blob(o.x, o.y, o.r * 0.9, o.seed + 3, 0.55, 10), FIR[1], 0.35, 1.15); continue; }
        if (lit) for (let i = 0; i < 14; i++) { const a = hs(i, o.seed) * TAU, d = hs(i, o.seed + 1) * o.r * 0.85, x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d * 0.55, t = (w.t * 2.5 + hs(i, 3)) % 1, h = 4 + hs(i, 4) * 8;
            for (let j = 0; j < h * (1 - t * 0.5); j++) px(g, x + Math.sin(j * 0.8 + w.t * 9 + i) * (1 - j / h), y - j, j < 2 ? FIR[1] : j < h * 0.5 ? FIR[2] : FIR[3], 1 - j / h * 0.6); } }
      else if (o.kind === 'fmMagnet') { if (ground) { for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU + w.t, t = (w.t * 1.5 + hs(i, 2)) % 1, d = 240 * (1 - t) * 0.5; px(g, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * 0.55, VLT[2], (1 - t) * 0.5); } continue; } // 자석 기둥 · 끌려오는 쇳가루
        bmp(g, PYLON, o.x, o.y - 8, PPY, 1, 2); if ((R(w.t * 6) % 3) === 0) circuit(g, o.x - 4, o.y - 22, o.x + 4 + Math.sin(w.t * 9) * 6, o.y - 30, R(w.t * 20), 0.9); }
    }
    if (!ground) for (const e of w.enemies) if (e.fmHot && !e.dead) for (let i = 0; i < 3; i++) { const s0 = R(w.t * 18) + i * 7; circuit(g, e.x + (hs(i, s0) - 0.5) * 30, e.y - 36 + hs(i + 3, s0) * 10, e.x + (hs(i + 5, s0) - 0.5) * 34, e.y - 2, s0, 1); } // 과부하: 몸 위로 직각 전기가 계속 튄다
    { const boss = w.enemies.find((e) => e.fmBeams && !e.dead); if (boss && !ground) for (const [x2, y2] of boss.fmBeams) { const x1 = boss.x, y1 = boss.y - 12, L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / (L || 1), ny = (x2 - x1) / (L || 1); // 도는 레이저: 굵은 줄 · 끝에 불꽃
        for (let s = 0; s < L; s++) { const v = s / L, x = x1 + (x2 - x1) * v, y = y1 + (y2 - y1) * v; for (let d = -4; d <= 4; d++) { const ad = Math.abs(d); px(g, x + nx * d, y + ny * d, ad < 2 ? RED[3] : ad < 3 ? RED[2] : RED[1], ad < 3 ? 1 : 0.6); } }
        for (let i = 0; i < 5; i++) px(g, x2 + (Math.random() - 0.5) * 8, y2 + (Math.random() - 0.5) * 6, RED[3], 1, 2); } }
    const L = this.fmfx; if (!L?.length) return;
    const GR = new Set(['laserTele', 'spikeTele', 'gridTele', 'pressTele', 'missileTele', 'strikeTele', 'shutterTele', 'oilArcG', 'press', 'zapTele']);
    for (const f of L) {
      if (GR.has(f.k) !== !!ground) continue;
      f.t -= dt; const k = Math.max(0, f.t / f.max), u = 1 - k;
      switch (f.k) {
        case 'spark': { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vz -= 260 * dt; if (f.z < 0) { f.z = 0; f.vz *= -0.4; f.vx *= 0.6; } px(g, f.x, f.y - f.z, f.c, Math.min(1, k * 2.5)); break; }
        case 'steam': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } for (let i = 0; i < 5; i++) { const t = (w.t * 2.2 + i / 5) % 1; px(g, e.x - e.dir * 8 + Math.sin(i * 3 + w.t * 4) * t * 6, e.y - 30 - t * 18, MET[3], (1 - t) * 0.7, t < 0.5 ? 2 : 1); } break; } // 등 굴뚝에서 김
        case 'panel': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } const x = e.x + e.dir * 14, y = e.y - 26; // 손목 단말을 두드린다: 작은 화면이 깜박
          for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) px(g, x + i - 3, y + j - 2, (i + j + R(w.t * 12)) % 3 ? VLT[1] : VLT[3], 0.95);
          for (let i = 0; i < 3; i++) { const t = (w.t * 2 + i / 3) % 1; px(g, x, y - 4 - t * 12, VLT[2], 1 - t); } break; }
        case 'swing': { for (let i = 0; i < 14; i++) { const v = i / 13, an = f.ang - 0.7 + 1.4 * v; for (let j = 0; j < (f.big ? 4 : 3); j++) px(g, f.x + Math.cos(an) * (f.r - j * 3), f.y + Math.sin(an) * (f.r - j * 3) * 0.6, j ? MET[2] : MET[3], k * (0.4 + v * 0.6), j ? 1 : 2); } break; } // 렌치가 그은 쇳빛 결
        case 'smoke': { for (let i = 0; i < 8; i++) { const a = hs(i, f.seed) * TAU, d = u * 12 * hs(i, f.seed + 1); px(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6 - u * 8, MET[1 + (i % 2)], k * 0.8, 2); } break; }
        case 'flash': { px(g, f.x - 2, f.y - 2, VLT[3], k, 4); break; }
        case 'zapTele': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } const n = 24; // 바닥에 회로 고리가 그려진다 → 번쩍
          for (let i = 0; i < n; i++) { if (i / n > u * 1.2) break; const a = (i / n) * TAU, a2 = ((i + 1) / n) * TAU; const x1 = e.x + Math.cos(a) * f.r, y1 = e.y + Math.sin(a) * f.r * 0.6, x2 = e.x + Math.cos(a2) * f.r, y2 = e.y + Math.sin(a2) * f.r * 0.6;
            for (let s = 0; s <= 6; s++) px(g, x1 + (x2 - x1) * s / 6, i % 2 ? y1 : y1 + (y2 - y1) * s / 6, VLT[2], 0.9); if (i % 3 === 0) px(g, x1 - 1, y1 - 1, VLT[3], 1, 3); } break; }
        case 'zap': { const n = 10; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + hs(i, f.seed); circuit(g, f.x, f.y - 8, f.x + Math.cos(a) * f.r * (0.6 + u * 0.4), f.y - 8 + Math.sin(a) * f.r * 0.6 * (0.6 + u * 0.4), f.seed + i + R(u * 6), k, i % 3 ? 1 : 2); } break; } // 사방으로 직각 번개
        case 'laserTele': { const a = Math.min(1, u * 2); for (const l of f.lines) { const Lh = f.horiz ? f.rx : f.ry; for (let s = -Lh; s <= Lh; s += 3) { if ((R(s / 3) + R(u * 12)) % 3 === 0) continue; const x = f.horiz ? f.cx + s : f.cx + l, y = f.horiz ? f.cy + l : f.cy + s; // 붉은 점선 · 양끝 발사구
              px(g, x - 1, y - 1, RED[2], a, 2); for (const e of [-6, 6]) px(g, x + (f.horiz ? 0 : e), y + (f.horiz ? e : 0), RED[1], a * 0.7); }
            for (const e of [-1, 1]) { const x = f.horiz ? f.cx + e * f.rx : f.cx + l, y = f.horiz ? f.cy + l : f.cy + e * f.ry; bmp(g, ['kMk', 'MrM', 'kMk'], x, y, { k: MET[0], M: MET[2], r: u > 0.7 && (R(w.t * 20) & 1) ? RED[3] : RED[1] }, 1, 2); } } break; }
        case 'spikeTele': { const a = Math.min(1, u * 2), Lh = f.horiz ? f.rx : f.ry; for (let r = 0; r * f.st < 2 * (f.horiz ? f.ry : f.rx); r++) { if (r % 2 !== f.par) continue; const b0 = (f.horiz ? f.cy - f.ry : f.cx - f.rx) + r * f.st; // 솟을 줄: 노랑 검정 경고 줄무늬 · 틈새가 들썩
            for (let s = -Lh; s < Lh; s += 2) { const stripe = (R((s + b0) / 4) % 2) ? HAZ[0] : HAZ[1]; for (const q of [1, f.st - 2]) px(g, f.horiz ? f.cx + s : b0 + q, f.horiz ? b0 + q : f.cy + s, stripe, a * 0.85, 2); }
            if (u > 0.5) for (let s = -Lh + 6; s < Lh; s += 9) for (let q = 4; q < f.st; q += 9) px(g, (f.horiz ? f.cx + s : b0 + q) - 1, (f.horiz ? b0 + q : f.cy + s) - ((R(w.t * 20) & 1) ? 1 : 0), MET[3], a, 2); } break; }
        case 'gridTele': { const a = Math.min(1, u * 2); for (let gy = 0; gy * f.cs < 2 * f.ry; gy++) for (let gx = 0; gx * f.cs < 2 * f.rx; gx++) { if ((gx + gy) % 2 !== f.par) continue; const x0 = f.cx - f.rx + gx * f.cs, y0 = f.cy - f.ry + gy * f.cs; // 칸 테두리가 보라로 달아오른다
            for (let s = 0; s < f.cs; s += 2) { const c = (R(s / 2) + R(u * 10)) % 3 ? VLT[1] : VLT[3]; px(g, x0 + s, y0 + 1, c, a); px(g, x0 + s, y0 + f.cs - 2, c, a); px(g, x0 + 1, y0 + s, c, a); px(g, x0 + f.cs - 2, y0 + s, c, a); } } break; }
        case 'spinUp': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + w.t * 6, d = 18 * k + 4; px(g, e.x + Math.cos(a) * d, e.y - 12 + Math.sin(a) * d * 0.6, RED[2 + (i % 2)], 1, 2); } break; } // 레이저 모으기: 붉은 점이 몸으로 감긴다
        case 'oilArc': { const v = Math.min(1, u), x = f.x1 + (f.x2 - f.x1) * v, y = f.y1 + (f.y2 - f.y1) * v - Math.sin(v * Math.PI) * 40; for (let i = 0; i < 3; i++) px(g, x - (f.x2 - f.x1) * 0.02 * i, y + i, i ? '#2a1a3a' : '#6a3aa8', 1, 3 - i); break; } // 기름통이 포물선으로
        case 'pressTele': { const a = Math.min(1, u * 1.6); ditherShape(g, blob(f.x, f.y, f.r * (0.5 + u * 0.5), f.seed, 0.5, 12), MET[0], 0.5 * a, 1.2); // 내려올 자리: 그림자 + 경고 줄
          for (let i = 0; i < 24; i++) { const an = (i / 24) * TAU; px(g, f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.5, i % 4 < 2 ? HAZ[0] : HAZ[1], a, 2); } break; }
        case 'press': { const h = u < 0.25 ? 0 : (u - 0.25) / 0.75 * 70, w2 = f.r * 1.4; // 압착기 판: 쿵 내려앉았다 올라간다 · 바닥에 금
          for (let i = 0; i < 10; i++) { const an = hs(i, f.seed) * TAU; let x = f.x, y = f.y; for (let s = 0; s < 8; s++) { x += Math.cos(an + (hs(s, i) - 0.5)) * 2; y += Math.sin(an + (hs(s, i) - 0.5)) * 1.2; px(g, x, y, MET[0], k); } }
          if (!ground) break; break; }
        case 'slab': { const h = f.down ? 90 * k * k : (u < 0.3 ? 0 : (u - 0.3) / 0.7 * 100), W = R(f.r * 1.5), y0 = f.y - 18 - h, a = f.down ? Math.min(1, u * 3) : k; // 압착기 판: 굵은 쇠판 · 아래 경고 줄 · 위로 기둥
          for (let j = 0; j < 14; j++) for (let i = -W; i <= W; i++) { const edge = Math.abs(i) > W - 2 || j === 0 || j === 13; px(g, f.x + i, y0 + j, j >= 11 ? ((R((i + 40) / 3) % 2) ? HAZ[0] : HAZ[1]) : edge ? MET[0] : j < 3 ? MET[3] : MET[2], a); }
          for (let j = 0; j < 60; j++) for (let i = -3; i <= 3; i++) px(g, f.x + i, y0 - j - 1, Math.abs(i) === 3 ? MET[0] : i < 0 ? MET[2] : MET[1], a); break; }
        case 'missileUp': { const y = f.y - u * 80; bmp(g, MISSILE, f.x + Math.sin(f.seed) * u * 10, y, PMI, k > 0.2 ? 1 : k * 5, 1); for (let i = 0; i < 4; i++) px(g, f.x + Math.sin(f.seed) * u * 10 - 1, y + 4 + i * 3, i < 2 ? FIR[3] : MET[2], 1 - i * 0.22, 2); break; } // 미사일이 등에서 하늘로
        case 'missileTele': { const a = Math.min(1, u * 2); ditherShape(g, blob(f.x, f.y, 6 * u + 2, f.seed, 0.5, 8), MET[0], 0.5 * a, 1.2); // 내려오는 미사일 그림자 · 조여드는 조준 고리 · 십자
          const rr = f.r * (1.25 - u * 0.25); for (let i = 0; i < 32; i++) { const an = (i / 32) * TAU + u; if ((i % 8) > 5) continue; px(g, f.x + Math.cos(an) * rr - 1, f.y + Math.sin(an) * rr * 0.55 - 1, RED[2], a, 2); }
          for (let s2 = -6; s2 <= 6; s2++) { if (Math.abs(s2) < 2) continue; px(g, f.x + s2, f.y, RED[3], a, 1); px(g, f.x, f.y + s2 * 0.6, RED[3], a, 1); } break; }
        case 'boom': { const r = f.r * (0.4 + u * 0.8); for (let i = 0; i < 22; i++) { const an = (i / 22) * TAU + hs(i, f.seed) * 0.3, d = r * (0.6 + hs(i, f.seed + 1) * 0.5); px(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6 - u * 6, [FIR[3], FIR[2], FIR[1], MET[1]][Math.min(3, R(u * 3 + hs(i, 2)))], k, 2); } break; } // 불꽃 덩이 → 검은 연기
        case 'magDrop': { const y = -60 * k; bmp(g, PYLON, f.x, f.y - 8 + y, PPY, 1, 2); break; }
        case 'shutterTele': { const a = Math.min(1, u * 2); for (const i of f.tiles) { const x0 = (i % f.tw) * 16, y0 = Math.floor(i / f.tw) * 16; for (let s = 0; s < 16; s += 2) px(g, x0 + s, y0 + 7, (R((x0 + y0 + s) / 4) % 2) ? HAZ[0] : HAZ[1], a, 2); } break; } // 내려올 줄: 노랑 검정 줄
        case 'shutterUp': { for (const i of f.tiles) { const x0 = (i % f.tw) * 16, y0 = Math.floor(i / f.tw) * 16 - u * 20; for (let s = 0; s < 16; s += 2) px(g, x0 + s, y0, MET[2], k, 2); } break; }
        case 'overTele': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } for (let i = 0; i < 4; i++) circuit(g, e.x + (hs(i, R(w.t * 10)) - 0.5) * 24, e.y - 34, e.x + (hs(i + 4, R(w.t * 10)) - 0.5) * 30, e.y - 2, R(w.t * 20) + i, 1); break; } // 몸에 전기가 휘감긴다
        case 'strikeTele': { const a = Math.min(1, u * 2); for (let i = 0; i < 28; i++) { const an = (i / 28) * TAU + u * 2; if ((i % 7) > 4) continue; px(g, f.x + Math.cos(an) * f.r - 1, f.y + Math.sin(an) * f.r * 0.55 - 1, i % 2 ? VLT[2] : VLT[3], a, 2); } for (let i = 0; i < 4; i++) px(g, f.x + (hs(i, f.seed) - 0.5) * f.r, f.y + (hs(i, f.seed + 1) - 0.5) * f.r * 0.5, VLT[3], a); break; }
        case 'strike': { circuit(g, f.x + (hs(1, f.seed) - 0.5) * 20, f.y - 120, f.x, f.y, f.seed, k, 2); for (let i = 0; i < 6; i++) { const an = (i / 6) * TAU; circuit(g, f.x, f.y, f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.55, f.seed + i, k * 0.8); } break; } // 하늘에서 직각 번개
      }
    }
    if (ground) this.fmfx = L.filter((f) => f.t > 0);
  },
};
