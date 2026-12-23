// 45층 시체골렘 이펙트 (sim/corpse.js 의 'cg…' 사건 · w.k2Objs 의 cg 물건) — 다른 보스 그림을 돌려쓰지 않는다 (2026-12-22 사용자)
// 재료: 썩은 살 · 고름 · 피 · 뼈 · 묘지 흙 · 파리 · 구더기. 모양은 도트(디더 덩이 · 굵은 도트 줄 · 작은 비트맵)로만
import { hexA } from './color.js';
import { ditherShape } from './dither.js';
import { sfx } from '../audio.js';

const R = Math.round, TAU = Math.PI * 2;
const FL = ['#24100c', '#6e342a', '#a8604e', '#d49a84']; // 썩은 살
const ROT = ['#1e2a10', '#4e6a22', '#86a83c', '#c4dc78']; // 고름 · 독
const BLD = ['#3a0606', '#7a1010', '#b42020'];            // 피
const BON = ['#3a3426', '#b8ac8c', '#ece2c6'];            // 뼈
const DRT = ['#22180e', '#4e3a22', '#7e6440', '#a88e64']; // 묘지 흙
const hs = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const px = (g, x, y, c, a = 1, s = 1) => { g.fillStyle = a >= 1 ? c : hexA(c, a); g.fillRect(R(x), R(y), s, s); };
// 울퉁불퉁한 덩이 (sy: 납작하게)
const blob = (x, y, r, sd, sy = 0.6, n = 12) => (k) => { const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = r * k * (0.72 + hs(i, sd) * 0.5); o.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy]); } return o; };
// 굵은 도트 줄 (끝으로 가늘게: w0 → w1)
function thick(g, pts, w0, w1, col, a = 1) {
  for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1)));
    for (let j = 0; j < m; j++) { const u = (i + j / m) / Math.max(1, pts.length - 1), wd = Math.max(1, R(w0 + (w1 - w0) * u)); g.fillStyle = hexA(col, a); g.fillRect(R(x1 + (x2 - x1) * j / m - wd / 2), R(y1 + (y2 - y1) * j / m - wd / 2), wd, wd); } }
}
// 작은 비트맵 (돌려 찍기: 칸마다 자리만 돌린다 · 도트 그대로)
function bmp(g, rows, x, y, rot, P, a = 1, s = 1) {
  const W = rows[0].length, H = rows.length, c = Math.cos(rot), sn = Math.sin(rot);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ch = rows[j][i]; if (ch === '.') continue; const u = (i - W / 2 + 0.5) * s, v = (j - H / 2 + 0.5) * s;
    g.fillStyle = hexA(P[ch] || '#ff00ff', a); g.fillRect(R(x + u * c - v * sn - s / 2), R(y + u * sn + v * c - s / 2), s, s); }
}
const CORPSE = ['..oo......', '.ohho.oo..', '.ohhoommo.', '..oommmmmo', '.oommmmmo.', 'oomo.omo..', 'o.o..o.o..']; // 던지는 시체 (머리 · 몸 · 팔다리)
const MEAT = ['..ooo...', '.ommmo..', 'ommlmmo.', 'ommmmmbb', '.ommmob.', '..ooo...'];
const CHUNK = ['..ooo..', '.ommlo.', 'ommhlmo', 'ommmlmo', 'obmmmo.', '.obbo..', '..oo...']; // 살점 덩이 (뼈 조각이 박힌)
const HEAD = ['..oooo..', '.ommmmo.', 'omemmemo', 'ommmmmmo', '.omttmo.', '..oooo..'];
const HAND = ['o.o.o', 'mmmmm', '.mmm.'];
const PFL = { o: FL[0], m: FL[1], l: FL[2], h: FL[3], b: BON[2], e: '#e8f060', t: BON[1] };

export const CorpseFxMethods = {
  cgP(o) { (this.cgfx ||= []).push({ ...o, t: o.max ?? 0.5, max: o.max ?? 0.5 }); },
  // 튀는 조각 (살 · 피 · 흙 · 뼈) — 땅에 떨어지면 피는 작은 자국을 남긴다
  cgBits(x, y, n, sp, up, P, z = 4, drop = false) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.7);
      this.cgP({ k: 'bit', x, y, z: z + Math.random() * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * (0.5 + Math.random() * 0.8), max: 0.6 + Math.random() * 0.5, col: P[1 + (Math.random() * (P.length - 1) | 0)], dk: P[0], s: Math.random() < 0.35 ? 2 : 1, drop }); }
  },
  cgDust(x, y, n, r, P = DRT) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.random() * r; this.cgP({ k: 'dust', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.6, vx: Math.cos(a) * 14, vy: -6 - Math.random() * 10, r: 3 + Math.random() * 4, max: 0.5 + Math.random() * 0.4, col: P[2], seed: (Math.random() * 99) | 0 }); } },
  cgDecal(x, y, r, P, life = 2.5, sy = 0.55) { this.cgP({ k: 'decal', x, y, r, P, max: life, seed: (Math.random() * 99) | 0, sy }); },
  cgCracks(x, y, n, len, life = 1.2, a0 = 0, span = TAU) {
    for (let i = 0; i < n; i++) { const a = a0 + (span < TAU ? (i / Math.max(1, n - 1) - 0.5) * span : (i / n) * TAU + Math.random() * 0.5), pts = [[x, y]]; let X = x, Y = y;
      for (let d = 4; d <= len * (0.6 + Math.random() * 0.5); d += 4) { const b = a + (Math.random() - 0.5) * 0.9; X += Math.cos(b) * 4; Y += Math.sin(b) * 4 * 0.6; pts.push([X, Y]); }
      this.cgP({ k: 'crack', pts, max: life }); }
  },
  corpseEvent(w, ev) {
    switch (ev.t) {
      case 'cgHook': this.cgP({ k: 'hook', x: ev.x, y: ev.y, ang: ev.ang, r: ev.r, max: 0.24, dir: ev.dir });
        for (let i = 0; i < 7; i++) { const a = ev.ang + (Math.random() - 0.5) * 1.4; this.cgP({ k: 'bit', x: ev.x + Math.cos(a) * ev.r * 0.7, y: ev.y + Math.sin(a) * ev.r * 0.4, z: 10, vx: Math.cos(a + ev.dir * 1.2) * 70, vy: Math.sin(a) * 30, vz: 40, max: 0.6, col: i % 2 ? BLD[2] : FL[2], dk: BLD[0], s: 1, drop: true }); }
        sfx('heavySwing', { vol: 0.8, rate: 0.7 }); return true;
      case 'cgUpper': this.cgP({ k: 'upper', x: ev.x, y: ev.y, max: 0.35, seed: (Math.random() * 99) | 0 }); this.cgBits(ev.x, ev.y, 14, 40, 150, DRT, 0); this.cgCracks(ev.x, ev.y, 4, 16, 0.9, ev.ang, 1.4);
        sfx('hitHeavy', { vol: 0.9, rate: 0.8 }); return true;
      case 'cgSlamTele': this.cgP({ k: 'slamTele', x: ev.x, y: ev.y, r: ev.r, gaps: ev.gaps, gw: ev.gw, max: ev.dur }); return true;
      case 'cgSlam': this.cgCracks(ev.x, ev.y, 9, 34, 1.6); this.cgBits(ev.x, ev.y, 22, 80, 110, DRT, 0); this.cgDust(ev.x, ev.y, 10, 26); this.cgDecal(ev.x, ev.y, 22, ['#1a120a', '#2a1e12'], 2.2);
        sfx('hitHeavy', { vol: 1, rate: 0.55 }); sfx('crack', { vol: 0.6, rate: 0.8 }); return true;
      case 'cgTrail': this.cgDust(ev.x, ev.y + 2, 1, 6); if (Math.random() < 0.3) this.cgDecal(ev.x + (Math.random() - 0.5) * 8, ev.y + 3, 3 + Math.random() * 2, ['#3a0808', BLD[1]], 2); return true;
      case 'cgWall': this.cgBits(ev.x, ev.y, ev.small ? 8 : 18, 70, 90, FL, 8, true); this.cgBits(ev.x, ev.y, ev.small ? 6 : 14, 60, 80, DRT, 8); this.cgCracks(ev.x, ev.y + 6, ev.small ? 3 : 6, 22, 1.4, ev.ang, 2.2);
        this.cgP({ k: 'splat', x: ev.x, y: ev.y, ang: ev.ang, max: 0.5, seed: (Math.random() * 99) | 0 }); sfx('hitHeavy', { vol: 1, rate: 0.6 }); sfx('crack', { vol: 0.7 }); return true;
      case 'cgSplat': this.cgBits(ev.x, ev.y, 18, 90, 90, ROT, 2, true); this.cgBits(ev.x, ev.y, 5, 60, 110, BON, 2); this.cgP({ k: 'gush', x: ev.x, y: ev.y, r: ev.r, max: 0.4, seed: (Math.random() * 99) | 0 });
        sfx('hitHeavy', { vol: 0.8, rate: 0.7 }); sfx('reaction', { vol: 0.4, rate: 0.6 }); return true;
      case 'cgMeatHit': this.cgDecal(ev.x, ev.y, ev.r * 0.85, BLD, 2.8); this.cgBits(ev.x, ev.y, 14, 70, 100, BLD, 2, true); this.cgBits(ev.x, ev.y, 6, 50, 80, FL, 2);
        sfx('hitHeavy', { vol: 0.7, rate: 0.9 }); return true;
      case 'cgHeave': { const e = w.enemies.find((z) => z.id === ev.id); if (!e) return true; this.cgP({ k: 'drool', id: ev.id, max: ev.dur, belly: ev.belly }); sfx('reaction', { vol: 0.4, rate: 0.5 }); return true; }
      case 'cgGas': for (let i = 0; i < 2; i++) { const a = ev.ang + (Math.random() - 0.5) * ev.arc * 0.9, L = ev.len * (0.45 + Math.random() * 0.55), z = (ev.gy - ev.y) / 0.4, tx = Math.cos(a) * L, ty = Math.sin(a) * L * 0.8; // 입에서 나와 땅의 부채꼴로 내려앉는다 (z: 입 높이)
          this.cgP({ k: 'gas', x: ev.x, y: ev.gy, z, vx: tx / 0.33, vy: ty / 0.33, r: 3, grow: 20 + Math.random() * 10, max: 0.75, drag: 2.6, seed: (Math.random() * 99) | 0 }); }
        if (Math.random() < 0.35) this.cgP({ k: 'fly', x: ev.x, y: ev.y, vx: Math.cos(ev.ang) * 60, vy: Math.sin(ev.ang) * 30, max: 0.9, seed: (Math.random() * 99) | 0 });
        if (Math.random() < 0.1) sfx('dash', { vol: 0.3, rate: 0.45 }); return true;
      case 'cgBoneTele': this.cgP({ k: 'boneTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: (Math.random() * 99) | 0 }); return true;
      case 'cgBone': this.cgP({ k: 'bone', x: ev.x, y: ev.y, a: ev.a, max: 0.85, seed: (Math.random() * 99) | 0, h: 18 + Math.random() * 8 }); this.cgBits(ev.x, ev.y, 5, 40, 70, DRT, 0);
        if (ev.i % 2 === 0) sfx('crack', { vol: 0.5, rate: 1.2 + Math.random() * 0.4 }); return true;
      case 'cgFist': this.cgDust(ev.x, ev.y, 6, 10); this.cgCracks(ev.x, ev.y, 4, 12, 0.8); sfx('hitHeavy', { vol: 0.6, rate: 0.9 }); return true;
      case 'cgArm': (this.cgArm ||= {})[ev.id] = { ...ev, t: 0.05 }; return true;
      case 'cgGrave': this.cgP({ k: 'grave', x: ev.x, y: ev.y, max: ev.dur, seed: (Math.random() * 99) | 0 }); sfx('crack', { vol: 0.35, rate: 0.6 }); return true;
      case 'cgRise': this.cgBits(ev.x, ev.y, 16, 50, 110, DRT, 0); this.cgDust(ev.x, ev.y, 6, 12); sfx('hitHeavy', { vol: 0.6, rate: 0.7 }); return true;
      case 'cgReach': this.cgP({ k: 'rope', id: ev.id, mid: ev.mid, max: ev.dur + 0.15 }); return true;
      case 'cgEat': this.cgBits(ev.x, ev.y, 22, 70, 100, BLD, 6, true); this.cgBits(ev.x, ev.y, 8, 50, 90, BON, 6); this.cgP({ k: 'heal', id: ev.id, max: 1.2, seed: (Math.random() * 99) | 0 });
        sfx('hitHeavy', { vol: 0.8, rate: 1.1 }); sfx('hitArmor', { vol: 0.7, rate: 0.5 }); return true;
      case 'cgEatCut': this.cgP({ k: 'snap', x: ev.x, y: ev.y - 20, max: 0.4 }); this.cgBits(ev.x, ev.y - 20, 8, 50, 50, FL, 4, true); for (const f of this.cgfx || []) if (f.k === 'rope') f.t = 0; return true;
      case 'cgStompTele': this.cgP({ k: 'annTele', x: ev.x, y: ev.y, r0: ev.r0, r: ev.r, max: ev.dur }); return true;
      case 'cgStomp': { const n = R(10 + ev.i * 6); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + Math.random() * 0.3, d = ev.r0 + (ev.r - ev.r0) * (0.3 + Math.random() * 0.6);
          this.cgP({ k: 'dust', x: ev.x + Math.cos(a) * d, y: ev.y + Math.sin(a) * d * 0.6, vx: Math.cos(a) * 26, vy: Math.sin(a) * 10 - 8, r: 4 + Math.random() * 3, max: 0.6, col: DRT[2], seed: i });
          if (i % 2 === 0) this.cgP({ k: 'bit', x: ev.x + Math.cos(a) * d, y: ev.y + Math.sin(a) * d * 0.6, z: 0, vx: Math.cos(a) * 20, vy: 0, vz: 70 + Math.random() * 50, max: 0.6, col: DRT[3], dk: DRT[0], s: 2 }); }
        this.cgP({ k: 'annWall', x: ev.x, y: ev.y, r: ev.r, max: 0.5, seed: (Math.random() * 99) | 0 }); this.cgP({ k: 'annCrack', x: ev.x, y: ev.y, r0: ev.r0, r: ev.r, max: 1.3, seed: (Math.random() * 99) | 0 }); sfx('hitHeavy', { vol: 0.7 + ev.i * 0.15, rate: 0.75 - ev.i * 0.1 }); return true; }
      case 'cgFoot': return true;
      case 'cgSwell': this.cgP({ k: 'swell', id: ev.id, max: ev.dur, seed: (Math.random() * 99) | 0 }); sfx('reaction', { vol: 0.5, rate: 0.4 }); return true;
      case 'cgBurst': this.cgBits(ev.x, ev.y, 46, 150, 140, BLD, 14, true); this.cgBits(ev.x, ev.y, 22, 120, 120, FL, 14, true); this.cgBits(ev.x, ev.y, 10, 100, 130, BON, 14);
        this.cgP({ k: 'mist', x: ev.x, y: ev.y, r: ev.r, max: 0.6, seed: (Math.random() * 99) | 0 }); this.cgDecal(ev.x, ev.y + 18, ev.r * 0.8, BLD, 3.5);
        sfx('hitHeavy', { vol: 1, rate: 0.5 }); sfx('reaction', { vol: 0.8, rate: 0.5 }); return true;
      case 'cgEvolve': this.cgBits(ev.x, ev.y - 14, 30, 110, 120, FL, 18, true); this.cgBits(ev.x, ev.y - 14, 26, 120, 130, BLD, 18, true); this.cgBits(ev.x, ev.y - 10, 8, 80, 140, BON, 14); // 단계: 썩은 살이 찢어지며 피 · 살점 · 뼈가 튄다 (불 없이)
        this.cgP({ k: 'mist', x: ev.x, y: ev.y, r: 46, max: 0.5, seed: (Math.random() * 99) | 0 }); this.cgDecal(ev.x, ev.y + 4, 26, ROT, 9, 0.5); this.cgCracks(ev.x, ev.y, 8, 30, 1.4);
        sfx('hitHeavy', { vol: 0.9, rate: 0.55 }); sfx('crack', { vol: 0.7, rate: 0.6 }); return true;
      case 'cgCurl': this.cgP({ k: 'curl', id: ev.id, max: ev.dur }); return true;
      case 'cgSmear': this.cgP({ k: 'smear', x: ev.x, y: ev.y, ang: ev.ang, max: 2.4, seed: (Math.random() * 99) | 0 }); return true;
      case 'cgDaze': this.cgP({ k: 'fly', x: ev.x, y: ev.y, vx: 0, vy: 0, orbit: true, max: 1.2, seed: (Math.random() * 99) | 0 }); return true;
      case 'cgDown': this.cgBits(ev.x, ev.y - 10, 20, 90, 90, FL, 10, true); this.cgDust(ev.x, ev.y, 14, 30); this.cgDecal(ev.x, ev.y + 4, 30, ROT, 60, 0.45); sfx('hitHeavy', { vol: 1, rate: 0.45 }); return true;
      case 'cgDoorRot': this.cgP({ k: 'doorRot', x: ev.x, y: ev.y, max: 1.8, seed: (Math.random() * 99) | 0 }); sfx('crack', { vol: 0.6, rate: 0.5 }); sfx('reaction', { vol: 0.5, rate: 0.4 }); return true;
      case 'cgRiseBoss': this.cgBits(ev.x, ev.y, 30, 90, 140, DRT, 0); this.cgBits(ev.x, ev.y, 12, 70, 120, BON, 0); this.cgCracks(ev.x, ev.y, 10, 40, 2); this.cgDust(ev.x, ev.y, 16, 34); sfx('hitHeavy', { vol: 1, rate: 0.4 }); return true;
      case 'cgBind': this.cgP({ k: 'bind', x: ev.x, y: ev.y, max: ev.dur + 0.2, seed: (Math.random() * 99) | 0 }); this.cgBits(ev.x, ev.y, 12, 40, 70, DRT, 0); sfx('crack', { vol: 0.6, rate: 0.7 }); return true;
      case 'cgHeadWind': this.cgP({ k: 'headWind', x: ev.x, y: ev.y, ang: ev.ang, max: ev.dur }); return true;
      case 'cgHead': this.cgP({ k: 'head', x: ev.x, y: ev.y, ang: ev.ang, len: ev.len, max: 0.32 }); sfx('heavySwing', { vol: 1, rate: 0.6 }); return true;
    }
    return false;
  },
  hp_cgChunk(pr) { const g = this.g, a = Math.atan2(pr.vy, pr.vx); bmp(g, CHUNK, pr.x, pr.y, (pr.spin = (pr.spin || pr.seed || 0) + 0.3), PFL, 1, 1);
    if (Math.random() < 0.5) this.cgP({ k: 'bit', x: pr.x, y: pr.y + 12, z: 12, vx: -Math.cos(a) * 10, vy: 0, vz: 0, max: 0.4, col: BLD[1], dk: BLD[0], s: 1, drop: true }); },

  drawCorpseFx(w, dt, ground) {
    const g = this.g;
    // 시뮬레이션이 들고 있는 물건
    for (const o of this._one ? [] : w.k2Objs || []) {
      if (o.kind === 'cgWave') { const n = R(o.r * 1.6), inGap = (a) => o.gaps.some((q) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q))) < o.gw / 2);
        if (ground) { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; if (inGap(a)) continue; // 뒤로 찢긴 고랑 (지나간 자리)
            for (let d = 6; d < o.r - 4; d += 7) { if (hs(i, R(d)) < 0.55) continue; px(g, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * 0.6, '#0e0a06', 0.55 * (d / o.r), 1); } }
          continue; }
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU; if (inGap(a)) continue; // 솟구친 흙 벽: 두 겹 덩이 · 앞은 밝고 아래는 그늘
          for (let row = 0; row < 2; row++) { const rr = o.r - row * 5 + (hs(i, row + 7) - 0.5) * 4, x = o.x + Math.cos(a) * rr, y = o.y + Math.sin(a) * rr * 0.6, h = R((3 + hs(i, row) * 5) * (row ? 0.6 : 1)), s2 = 2 + R(hs(i, row + 3) * 2);
            px(g, x - 1, y - h, DRT[0], 1, s2 + 1); px(g, x, y - h, row ? DRT[1] : DRT[2], 1, s2); px(g, x, y - h - 1, DRT[3], 1, Math.max(1, s2 - 1)); for (let z = 1; z < h; z += 2) px(g, x, y - z, DRT[1], 0.9, 2); } }
        for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; if (inGap(a)) continue; const x = o.x + Math.cos(a) * o.r, y = o.y + Math.sin(a) * o.r * 0.6; this.cgP({ k: 'bit', x, y, z: 4, vx: Math.cos(a) * 40, vy: Math.sin(a) * 14, vz: 70 + Math.random() * 50, max: 0.45, col: DRT[3], dk: DRT[0], s: 2 }); if (i === 0) this.cgP({ k: 'dust', x, y: y - 2, vx: Math.cos(a) * 20, vy: -8, r: 4, max: 0.5, col: DRT[2], seed: (Math.random() * 99) | 0 }); } }
      else if (o.kind === 'cgPool' && ground) { const fade = Math.min(1, o.t / 0.8, o.el / 0.3);
        ditherShape(g, blob(o.x, o.y, o.r * 0.95, o.seed, 0.55, 14), ROT[1], 0.75 * fade, 1.25);
        ditherShape(g, blob(o.x - 3, o.y - 1, o.r * 0.55, o.seed + 5, 0.5, 10), ROT[2], 0.7 * fade, 1.3);
        for (let i = 0; i < 4; i++) { const ph = (w.t * 0.9 + hs(i, o.seed)) % 1, a = hs(i, o.seed + 1) * TAU, d = hs(i, o.seed + 2) * o.r * 0.7, x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d * 0.5; // 거품이 부풀었다 터진다
          if (ph < 0.75) { const s = ph < 0.5 ? 1 : 2; px(g, x, y - s, ROT[3], fade, s); px(g, x + s, y - s, ROT[0], fade * 0.6); } else px(g, x - 1, y - 2, ROT[3], fade * (1 - ph) * 3); } }
      else if (o.kind === 'cgCorpse' && !ground) { this.shadow?.(o.x, o.y + 2, 6 + (1 - o.z / 70) * 4); bmp(g, CORPSE, o.x, o.y - o.z, o.spin, PFL, 1, 1);
        if (Math.random() < 0.4) this.cgP({ k: 'bit', x: o.x, y: o.y, z: o.z, vx: 0, vy: 0, vz: 0, max: 0.5, col: ROT[2], dk: ROT[0], s: 1, drop: true }); }
      else if (o.kind === 'cgCorpse' && ground) { /* 그림자는 위에서 */ }
      else if (o.kind === 'cgMeat') { const u = 1 - o.t / o.max, z = (1 - u * u) * 150;
        if (ground) { this.shadow?.(o.x, o.y, 3 + u * 9); continue; }
        bmp(g, MEAT, o.x, o.y - z, u * 5 + o.seed, PFL, 1, 2); px(g, o.x + 2, o.y - z - 14, BLD[1], 0.8, 1); }
      else if (o.kind === 'cgMaggot' && ground) { const fade = Math.min(1, o.t / 0.6, o.el / 0.4);
        ditherShape(g, blob(o.x, o.y, 19, o.seed, 0.5, 10), '#1a120c', 0.45 * fade, 1.3);
        for (let i = 0; i < 40; i++) { const a = hs(i, o.seed) * TAU + w.t * (0.6 + hs(i, 4)), d = 3 + hs(i, o.seed + 1) * 17, x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d * 0.5, wig = (R(w.t * 14 + i) & 1);
          const dx = Math.cos(a + Math.PI / 2) >= 0 ? 1 : -1; px(g, x, y, '#efe6c8', fade); px(g, x + dx, y - wig, '#d8cca8', fade); px(g, x + dx * 2, y, '#b0a284', fade); if (i % 5 === 0) px(g, x, y - 1, '#3a2a1a', fade); } }
    }
    // 뻗는 팔 (한 틱마다 새로 받는다)
    if (!ground && !this._one && this.cgArm) for (const id in this.cgArm) { const A = this.cgArm[id]; if ((A.t -= dt) < 0) { delete this.cgArm[id]; continue; }
      const ca = Math.cos(A.ang), sa = Math.sin(A.ang), n = Math.max(2, R(A.len / 5)), pts = [];
      for (let i = 0; i <= n; i++) { const d = (i / n) * A.len, sw = Math.sin(i * 0.9 + w.t * 20) * Math.min(1, i / 3) * 1.5; pts.push([A.x + ca * d - sa * sw, A.y + sa * d + ca * sw]); }
      thick(g, pts, 6, 4, FL[0]); thick(g, pts, 4, 3, FL[1]); thick(g, pts.map(([x, y]) => [x, y - 1]), 1.5, 1, FL[2]);
      for (let i = 2; i < pts.length - 1; i += 3) { const [x, y] = pts[i]; px(g, x - 1, y - 1, FL[0]); px(g, x + 1, y + 1, FL[0]); px(g, x, y, BON[2]); } // 꿰맨 자국
      const [hx, hy] = pts[pts.length - 1]; bmp(g, HAND, hx + ca * 2, hy + sa * 2, A.ang + Math.PI / 2, { o: BON[2], m: FL[1] }, 1, 2); }
    const L = this.cgfx; if (!L?.length) return;
    const GR = new Set(['slamTele', 'crack', 'decal', 'boneTele', 'grave', 'annTele', 'annCrack', 'smear', 'gush', 'bind']);
    for (const f of this._one ? [this._one] : L) { if (!this._one && !ground && f.dz) continue;
      const isG = GR.has(f.k) || f.k === 'dust' && false; if (isG !== !!ground) continue;
      f.t -= dt; const k = Math.max(0, f.t / f.max), u = 1 - k;
      switch (f.k) {
        case 'bit': { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vz -= 260 * dt;
          if (f.z <= 0) { f.z = 0; f.vx *= 0.5; f.vy *= 0.5; f.vz = 0; if (f.drop && !f.landed) { f.landed = true; if (Math.random() < 0.6) this.cgDecal(f.x, f.y, 1.5 + Math.random() * 1.5, [f.dk, f.col], 2, 0.6); } }
          const x = f.x, y = f.y - f.z; px(g, x, y + 1, f.dk, Math.min(1, k * 3), f.s); px(g, x, y, f.col, Math.min(1, k * 3), f.s); break; }
        case 'dust': { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; const r = f.r * (0.6 + u * 0.8); ditherShape(g, blob(f.x, f.y, r, f.seed, 0.7, 8), f.col, 0.5 * k, 1.5); break; }
        case 'decal': { const a = Math.min(1, k * 4, u * 12), gr = Math.min(1, u * 8), r = f.r * gr; // 튄 자국: 가운데 덩이 + 사방으로 뻗은 줄기 + 떨어진 방울
          ditherShape(g, blob(f.x, f.y, r * 0.7, f.seed, f.sy, 9), f.P[0], 0.9 * a, 1.2);
          if (f.r > 4) { const n = 5 + (f.seed % 4); for (let i = 0; i < n; i++) { const an = hs(i, f.seed) * TAU, L = r * (0.8 + hs(i, f.seed + 1) * 0.7), w0 = Math.max(1, r * 0.22);
              thick(g, [[f.x, f.y], [f.x + Math.cos(an) * L * 0.6, f.y + Math.sin(an) * L * 0.6 * f.sy], [f.x + Math.cos(an) * L, f.y + Math.sin(an) * L * f.sy]], w0, 1, f.P[0], 0.9 * a);
              px(g, f.x + Math.cos(an) * (L + 3), f.y + Math.sin(an) * (L + 3) * f.sy, f.P[0], 0.9 * a, 2); }
            ditherShape(g, blob(f.x - 1, f.y - 1, r * 0.4, f.seed + 3, f.sy, 8), f.P[1], 0.85 * a, 1.2); px(g, f.x - r * 0.2, f.y - r * 0.15, f.P[2] || f.P[1], 0.7 * a, 1); }
          break; }
        case 'crack': { const n = Math.max(2, R(f.pts.length * Math.min(1, u * 6))), a = Math.min(1, k * 2.5);
          for (let i = 0; i < n - 1; i++) { const [x1, y1] = f.pts[i], wd = i < 2 ? 2 : 1; g.fillStyle = hexA('#0c0806', a); g.fillRect(R(x1), R(y1), wd, wd); const [x2, y2] = f.pts[i + 1]; g.fillRect(R((x1 + x2) / 2), R((y1 + y2) / 2), 1, 1); if (i % 2) px(g, x1 + 1, y1 + 1, DRT[2], a * 0.6); } break; }
        case 'hook': { const sw = Math.min(1, u * 2.2), a0 = f.ang - 0.8 * f.dir, a1 = a0 + 1.6 * f.dir * sw, cr = (a, rr) => [f.x + Math.cos(a) * f.r * rr, f.y + 6 + Math.sin(a) * f.r * 0.62 * rr]; // 썩은 팔이 쓸고 간 자리: 두꺼운 살빛 초승달 (끝이 짙고 꼬리는 녹는다) + 피 줄
          const arcPts = (s, rin) => { const o = []; for (let i = 0; i <= 12; i++) { const v = i / 12, a = a0 + (a1 - a0) * v; o.push(cr(a, 1 + (s - 1) * 0.15)); } for (let i = 12; i >= 0; i--) { const v = i / 12, a = a0 + (a1 - a0) * v; o.push(cr(a, rin + (1 - rin) * (1 - v) * 0.7)); } return o; };
          ditherShape(g, (s) => arcPts(s, 0.42), FL[1], 0.95 * k, 1.35); ditherShape(g, (s) => arcPts(s, 0.7), FL[3], 0.85 * k, 1.15);
          for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12, [x, y] = cr(a, 1.02); px(g, x, y, i > 8 ? FL[0] : BLD[1], k, i > 8 ? 2 : 1); }
          for (let i = 1; i <= 12; i += 3) { const a = a0 + (a1 - a0) * i / 12, [x, y] = cr(a, 0.62); px(g, x, y, BLD[2], k, 2); } break; }
        case 'upper': { const sw = Math.min(1, u * 2.5), H = 46, cx = f.x, by = f.y; // 땅을 긁고 하늘로 솟는 초승달 (아래에서 위로 그려진다)
          const pts = (s, th) => { const o = []; for (let i = 0; i <= 10; i++) { const v = i / 10 * sw; o.push([cx + Math.sin(v * Math.PI) * 14 * (1 + (s - 1) * 0.3), by - v * H]); } for (let i = 10; i >= 0; i--) { const v = i / 10 * sw; o.push([cx + Math.sin(v * Math.PI) * 14 * th, by - v * H]); } return o; };
          ditherShape(g, (s) => pts(s, 0.15), FL[1], 0.9 * k, 1.4); ditherShape(g, (s) => pts(s, 0.6), FL[3], 0.8 * k, 1.15);
          for (let i = 0; i < 5; i++) { const x = cx + (hs(i, f.seed) - 0.5) * 16, h = 6 + u * 30 * hs(i, 2); for (let y = 0; y < h; y += 2) px(g, x, by - y, DRT[3], k * (1 - y / h) * 0.9, 1); } break; }
        case 'slamTele': { const inGap = (a) => f.gaps.some((q) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q))) < f.gw / 2), fl = R(u * 24); // 원 안 땅이 붉게 떨린다 · 빈 틈 쐐기는 초록 테
          for (let i = 0; i < 260; i++) { const a = hs(i, 1) * TAU, d = Math.sqrt(hs(i, 2)) * f.r; if (inGap(a)) continue; if ((i + fl) % 3 === 0) continue; const x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d * 0.6;
            px(g, x, y + ((i + fl) & 1), i % 5 ? '#c8281c' : '#ff6a3a', (0.4 + 0.5 * Math.min(1, u * 2)) * (0.6 + 0.4 * d / f.r), i % 7 ? 1 : 2); }
          const n = R(f.r * 1.4); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; if (inGap(a)) continue; px(g, f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r * 0.6, '#ff3a2a', 0.85, (i % 3) ? 1 : 2); }
          for (const q of f.gaps) for (const sd of [-1, 1]) { const a = q + sd * f.gw / 2; for (let d = 10; d <= f.r; d += 3) px(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6, '#9cff6a', 0.9, d % 6 < 3 ? 2 : 1); }
          break; }
        case 'gush': { const r = f.r * (0.4 + u * 0.9); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + hs(i, f.seed), d = r * (0.8 + hs(i, 2) * 0.4); thick(g, [[f.x + Math.cos(a) * d * 0.5, f.y + Math.sin(a) * d * 0.3], [f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6]], 2, 1, i % 3 ? ROT[2] : ROT[3], k); } break; }
        case 'splat': { for (let i = 0; i < 10; i++) { const a = f.ang + Math.PI + (hs(i, f.seed) - 0.5) * 2.4, d = 6 + u * 22 * hs(i, 3); px(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.7 - 4, i % 2 ? BLD[2] : FL[2], k, 2); } break; }
        case 'drool': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } if (Math.random() < 0.5) this.cgP({ k: 'bit', x: e.x + e.dir * (f.belly ? 2 : 9) + (Math.random() - 0.5) * 8, y: e.y, z: f.belly ? 14 : 24, vx: 0, vy: 0, vz: -10, max: 0.6, col: f.belly ? '#efe6c8' : ROT[2], dk: ROT[0], s: 1, drop: true }); break; }
        case 'gas': { f.vx *= 1 - Math.min(1, f.drag * dt); f.vy *= 1 - Math.min(1, f.drag * dt); f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(4, f.z * (1 - Math.min(1, dt * 7))); const r = f.r + f.grow * u;
          ditherShape(g, blob(f.x, f.y - f.z * 0.4, r, f.seed, 0.7, 9), u < 0.4 ? ROT[2] : '#6a6a3a', 0.45 * k, 1.5); ditherShape(g, blob(f.x - r * 0.2, f.y - f.z * 0.4 - r * 0.2, r * 0.45, f.seed + 2, 0.7, 7), ROT[3], 0.35 * k, 1.3); break; }
        case 'fly': { if (f.orbit) { const e = w.enemies.find((z) => Math.hypot(z.x - f.x, z.y - f.y + 40) < 30); for (let i = 0; i < 3; i++) { const a = w.t * 7 + i * 2.1 + f.seed; px(g, f.x + Math.cos(a) * 9, f.y + Math.sin(a) * 3, '#0e0c0a', k); } if (e) { f.x = e.x; f.y = e.y - 40; } break; }
          f.x += f.vx * dt + Math.sin(w.t * 40 + f.seed) * 0.8; f.y += f.vy * dt + Math.cos(w.t * 33 + f.seed) * 0.8; px(g, f.x, f.y - 14, '#0e0c0a', k); if ((R(w.t * 30) & 1)) px(g, f.x - 1, f.y - 15, '#8a8a90', k * 0.7); break; }
        case 'boneTele': { const pulse = (R(u * 12) & 1); for (let i = 0; i < 6; i++) { const a = hs(i, f.seed) * TAU, d = f.r * (0.4 + hs(i, 2) * 0.6); px(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6, '#ff4a2a', 0.5 + pulse * 0.3); }
          px(g, f.x - 1, f.y - 1, '#120a06', 0.9, 3); if (u > 0.6) px(g, f.x, f.y - 2, BON[2], 1, 1); break; }
        case 'bone': { const rise = Math.min(1, (f.max - f.t) / 0.08), sink = f.t < 0.2 ? f.t / 0.2 : 1, h = f.h * rise * sink, side = f.seed % 2 ? 1 : -1; if (h < 2) break; // 땅을 깨고 나온 굵은 휜 뼈 · 마디 · 곁가지 · 흙더미
          ditherShape(g, blob(f.x, f.y + 1, 7, f.seed, 0.45, 9), DRT[1], 0.95, 1.2); px(g, f.x - 4, f.y - 1, DRT[3], 1, 2); px(g, f.x + 3, f.y, DRT[2], 1, 2);
          const pts = []; for (let i = 0; i <= 6; i++) { const v = i / 6; pts.push([f.x + side * Math.sin(v * 1.8) * 5 * v, f.y - h * v]); }
          thick(g, pts, 7, 4, BON[0]); thick(g, pts, 5, 2.5, BON[1]); thick(g, pts.map(([x, y]) => [x - side, y]), 2, 1, BON[2]);
          const [mx, my] = pts[3]; thick(g, [[mx, my], [mx - side * 5, my - 4], [mx - side * 6, my - 7]], 3, 1, BON[1]); px(g, mx - side * 6, my - 8, BON[2], 1, 1); // 곁가지
          const [tx, ty] = pts[6]; px(g, tx - 3, ty - 3, BON[0], 1, 6); px(g, tx - 2, ty - 3, BON[1], 1, 4); px(g, tx - 2, ty - 3, BON[2], 1, 2); px(g, tx + side * 2, ty - 1, BON[0], 1, 2); // 끝 마디
          break; }
        case 'grave': { const s = Math.min(1, u * 1.3), hh = R(s * 5); // 흙 무덤이 부풀고 갈라지며 손이 나온다
          ditherShape(g, blob(f.x, f.y, 6 + s * 6, f.seed, 0.45, 10), DRT[1], 0.95, 1.3); ditherShape(g, blob(f.x, f.y - hh * 0.5, 4 + s * 4, f.seed + 1, 0.45, 9), DRT[2], 0.9, 1.2);
          for (let i = 0; i < 3; i++) { const a = hs(i, f.seed) * TAU; thick(g, [[f.x, f.y - hh * 0.4], [f.x + Math.cos(a) * 8 * s, f.y + Math.sin(a) * 4 * s]], 1, 1, '#0c0806', s); }
          if (u > 0.6) { const ux = (u - 0.6) / 0.4; bmp(g, HAND, f.x + 2, f.y - 3 - ux * 6, -0.3, { o: BON[2], m: '#6a7a58' }, 1, 1); px(g, f.x + 2, f.y - 2 - ux * 3, '#6a7a58', 1, 2); }
          if (Math.random() < 0.2) this.cgP({ k: 'bit', x: f.x, y: f.y, z: hh, vx: (Math.random() - 0.5) * 30, vy: 0, vz: 50, max: 0.4, col: DRT[3], dk: DRT[0], s: 1 }); break; }
        case 'rope': { const e = w.enemies.find((z) => z.id === f.id), m = w.enemies.find((z) => z.id === f.mid); if (!e || !m || m.dead) { f.t = Math.min(f.t, 0); break; }
          const x1 = e.x + e.dir * 8, y1 = e.y - 24, x2 = m.x, y2 = m.y - 8, pts = []; for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push([x1 + (x2 - x1) * v, y1 + (y2 - y1) * v + Math.sin(v * Math.PI) * 10 + Math.sin(v * 9 + w.t * 18) * 1.5]); }
          thick(g, pts, 4, 3, FL[0]); thick(g, pts, 2.5, 2, FL[2]); for (let i = 1; i < 10; i += 3) px(g, pts[i][0], pts[i][1] - 1, FL[3]); break; }
        case 'snap': { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; thick(g, [[f.x + Math.cos(a) * 3, f.y + Math.sin(a) * 2], [f.x + Math.cos(a) * (6 + u * 14), f.y + Math.sin(a) * (4 + u * 8)]], 2, 1, FL[2], k); } break; }
        case 'heal': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } for (let i = 0; i < 8; i++) { const ph = (u * 1.4 + hs(i, f.seed)) % 1, x = e.x + (hs(i, f.seed + 1) - 0.5) * 34, y = e.y - 6 - ph * 40; // 살이 다시 붙는다: 고름빛 실이 위로
          px(g, x, y, ROT[3], k * (1 - ph)); px(g, x, y + 1, ROT[2], k * (1 - ph)); px(g, x, y + 2, ROT[1], k * (1 - ph) * 0.6); } break; }
        case 'annTele': { const n = R(f.r * TAU / 9), al = Math.min(1, u * 4), hot = u > 0.7; // 들썩이는 땅: 붉게 달아오른 흙 이빨이 바깥 둘레를 따라 선다
          ditherShape(g, blob(f.x, f.y, f.r * 0.84, 3, 0.6, 22), '#8a1c14', al * (0.22 + u * 0.3), 1.04);
          for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = f.x + Math.cos(a) * f.r, y = f.y + Math.sin(a) * f.r * 0.6, h = 3 + (i % 3) + (hot ? R(w.t * 30 + i) & 1 : 0); g.fillStyle = hexA('#1c0a08', al); g.fillRect(R(x) - 3, R(y) - h, 6, h + 1); g.fillStyle = hexA(hot ? '#ffb08a' : '#ff4a30', al); g.fillRect(R(x) - 2, R(y) - h + 1, 4, h - 1); } break; }
        case 'annWall': { const n = R(f.r * TAU / 11), h0 = Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.12)); // 발 구른 자리 둘레로 흙이 이빨처럼 솟았다 꺼진다 (뒤엣것부터)
          for (const i of Array.from({ length: n }, (_, q) => q).sort((p, q) => Math.sin(p / n * TAU) - Math.sin(q / n * TAU))) { const a = i / n * TAU, x = f.x + Math.cos(a) * (f.r - 5), y = f.y + Math.sin(a) * (f.r - 5) * 0.6, h = (12 + hs(i, f.seed) * 12) * h0, wd = 6 + hs(i, f.seed + 1) * 3, lx = Math.cos(a) * 5; for (const [q, c] of [[1, DRT[0]], [0.72, DRT[2]], [0.4, DRT[3]]]) ditherShape(g, () => [[x - wd * q, y + 2 * q], [x - wd * 0.6 * q + lx * 0.4, y - h * 0.6 * q], [x + lx, y - h * q], [x + wd * 0.7 * q + lx * 0.4, y - h * 0.45 * q], [x + wd * q, y + 2 * q]], c, Math.min(1, k * 4), 1); } break; }
        case 'annCrack': { const a = Math.min(1, k * 2.5), n = R(f.r * 0.9); // 원 둘레를 따라 갈라진 가는 틈 (군데군데 끊기고 흙이 들린다)
          for (let i = 0; i < n; i++) { if (hs(R(i / 4), f.seed) < 0.3) continue; const an = (i / n) * TAU, jr = f.r - 2 + (hs(i, f.seed) - 0.5) * 3, x = f.x + Math.cos(an) * jr, y = f.y + Math.sin(an) * jr * 0.6;
            px(g, x, y, '#0e0a06', a * 0.9); if (i % 3 === 0) px(g, x, y - 1, DRT[3], a * 0.6); }
          for (let i = 0; i < 6; i++) { const an = hs(i, f.seed + 2) * TAU, pts = []; for (let j = 0; j <= 3; j++) { const d = f.r - 2 - j * 3, b = an + (hs(i * 4 + j, f.seed) - 0.5) * 0.12; pts.push([f.x + Math.cos(b) * d, f.y + Math.sin(b) * d * 0.6]); } thick(g, pts, 1, 1, '#0e0a06', a * 0.8); }
          break; }
        case 'swell': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } const n = R(3 + u * 9); // 고름 주머니가 부풀며 깜박인다
          for (let i = 0; i < n; i++) { const x = e.x + (hs(i, f.seed) - 0.5) * 34, y = e.y - 8 - hs(i, f.seed + 1) * 30, s = 1 + R(u * 2 * hs(i, 3)), on = (R(w.t * (8 + u * 14)) + i) & 1;
            px(g, x - 1, y - 1, ROT[0], 1, s + 2); px(g, x, y, on ? ROT[3] : ROT[2], 1, s); } break; }
        case 'mist': { const n = 14, r = f.r * (0.3 + u * 1.0); // 터진 피 줄기: 가운데서 사방으로 찢어져 뻗는 굵은 방울 줄 (끝으로 갈수록 가늘고 끊긴다)
          for (let i = 0; i < n; i++) { const an = (i / n) * TAU + hs(i, f.seed) * 0.4, L = r * (0.7 + hs(i, f.seed + 1) * 0.6);
            for (let d = L * 0.25; d < L; d += 2) { const v = d / L, x = f.x + Math.cos(an) * d, y = f.y - 10 + Math.sin(an) * d * 0.6 - Math.sin(v * Math.PI) * 6 * (1 - u);
              if (hs(i * 31 + R(d), f.seed) < v * 0.55) continue; px(g, x, y, v < 0.5 ? BLD[2] : BLD[1], k, v < 0.4 ? 3 : v < 0.75 ? 2 : 1); } }
          break; }
        case 'curl': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } if (Math.random() < 0.6) { const a = Math.random() * TAU; this.cgP({ k: 'dust', x: e.x + Math.cos(a) * 22, y: e.y + Math.sin(a) * 10, vx: -Math.cos(a) * 30, vy: -Math.sin(a) * 12, r: 3, max: 0.35, col: DRT[2], seed: (Math.random() * 99) | 0 }); } break; }
        case 'smear': { const a = Math.min(1, k * 2), ca = Math.cos(f.ang), sa = Math.sin(f.ang); for (let i = -5; i <= 5; i++) { if (hs(i + 9, f.seed) < 0.3) continue; px(g, f.x + ca * i - sa * 4, f.y + sa * i * 0.6 + ca * 2, i % 3 ? '#3a1a10' : ROT[1], a * 0.8, 1); px(g, f.x + ca * i + sa * 4, f.y + sa * i * 0.6 - ca * 2, '#3a1a10', a * 0.7, 1); } break; }
        case 'doorRot': { const s = Math.min(1, u * 1.15), x = R(f.x), y = R(f.y), sink = R(s * s * 40), rot = Math.min(1, u * 2); // 문이 썩어 땅속으로
          g.save(); g.beginPath(); g.rect(x - 30, y - 60, 60, 66); g.clip();
          const top = y - 32 + sink; g.fillStyle = '#0d0b10'; g.fillRect(x - 16, top, 32, 38); g.fillStyle = '#5a5464'; g.fillRect(x - 15, top + 1, 30, 37); g.fillStyle = '#100c18'; g.fillRect(x - 10, top + 7, 20, 31);
          for (let i = 0; i < 70 * rot; i++) { const qx = x - 15 + hs(i, f.seed) * 30, qy = top + 1 + hs(i, f.seed + 1) * 37; px(g, qx, qy, i % 4 ? ROT[1] : FL[1], 0.9, i % 3 ? 1 : 2); }
          for (let i = 0; i < 5; i++) { const qx = x - 13 + i * 6, dl = R(hs(i, f.seed) * 10 * rot); for (let j = 0; j < dl; j++) px(g, qx, top + 38 + j - sink * 0, ROT[2], 0.8); }
          g.restore(); ditherShape(g, blob(x, y + 4, 22, f.seed, 0.35, 14), '#120a06', 0.8 * Math.min(1, u * 3), 1.3);
          if (Math.random() < 0.6) this.cgP({ k: 'bit', x: x + (Math.random() - 0.5) * 30, y: y + 4, z: 0, vx: (Math.random() - 0.5) * 40, vy: 0, vz: 60, max: 0.5, col: ROT[2], dk: ROT[0], s: 1 });
          if (Math.random() < 0.25) this.cgP({ k: 'fly', x: x + (Math.random() - 0.5) * 24, y: y - 10, vx: (Math.random() - 0.5) * 30, vy: -10, max: 1, seed: (Math.random() * 99) | 0 }); break; }
        case 'bind': { const p = w.player, s = Math.min(1, u * 4), loose = f.t < 0.25 ? f.t / 0.25 : 1; // 썩은 살 덩굴이 땅에서 감아 올라온다
          for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + hs(i, f.seed), x0 = p.x + Math.cos(a) * 16, y0 = p.y + Math.sin(a) * 8, pts = [];
            for (let j = 0; j <= 7; j++) { const v = j / 7 * s * loose, an = a + Math.PI + v * 2.2; pts.push([x0 + (p.x - x0) * v + Math.cos(an) * 5 * v, y0 + (p.y - 8 - y0) * v - Math.sin(v * 3) * 6]); }
            thick(g, pts, 4, 2, FL[0]); thick(g, pts, 2.5, 1, i % 2 ? FL[2] : ROT[2]); }
          break; }
        case 'headWind': { const x = f.x - Math.cos(f.ang) * u * 10, y = f.y - 14 - u * 8; bmp(g, HEAD, x, y, Math.sin(w.t * 30) * 0.08, PFL, 1, 3); break; }
        case 'head': { const s = Math.min(1, u * 1.6), x = f.x + Math.cos(f.ang) * f.len * s, y = f.y + Math.sin(f.ang) * f.len * s - 14;
          for (let i = 1; i < 6; i++) { const v = s - i * 0.05; if (v < 0) break; px(g, f.x + Math.cos(f.ang) * f.len * v, f.y + Math.sin(f.ang) * f.len * v - 14, i % 2 ? ROT[2] : FL[2], k * (1 - i / 6), 2); }
          bmp(g, HEAD, x, y, u * 6, PFL, k, 3); if (u > 0.6 && !f.boomed) { f.boomed = true; this.cgBits(x, y + 14, 16, 70, 90, FL, 10, true); } break; }
      }
    }
    if (!this._one) this.cgfx = L.filter((f) => f.t > 0);
  },
};
