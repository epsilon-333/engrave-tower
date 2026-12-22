// 55층 폭풍 새 이펙트 (sim/storm.js 의 'sb…' 사건 · w.k2Objs 의 sb 물건) — 다른 보스 그림을 돌려쓰지 않는다 (2026-12-22 사용자)
// 재료: 깃털 · 바람 결(끝이 말린 짧은 줄) · 갈래 번개 · 비구름 그림자. 모양은 도트(비트맵 · 꺾인 줄 · 디더 덩이)로만
import { hexA } from './color.js';
import { ditherShape } from './dither.js';
import { sfx } from '../audio.js';

const R = Math.round, TAU = Math.PI * 2;
const SKY = ['#1a3048', '#4a7aa8', '#9fd0f0', '#f0fbff'];  // 바람 · 구름
const FTH = ['#22303e', '#5a6e84', '#a8bccc', '#e8f0f6'];  // 깃털
const VLT = ['#6a4a10', '#e0a020', '#ffe46a', '#ffffff'];  // 번개
const hs = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const px = (g, x, y, c, a = 1, s = 1) => { g.fillStyle = a >= 1 ? c : hexA(c, a); g.fillRect(R(x), R(y), s, s); };
const blob = (x, y, r, sd, sy = 0.55, n = 12) => (k) => { const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = r * k * (0.75 + hs(i, sd) * 0.45); o.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy]); } return o; };
function bmp(g, rows, x, y, rot, P, a = 1, s = 1) {
  const W = rows[0].length, H = rows.length, c = Math.cos(rot), sn = Math.sin(rot);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ch = rows[j][i]; if (ch === '.') continue; const u = (i - W / 2 + 0.5) * s, v = (j - H / 2 + 0.5) * s;
    g.fillStyle = hexA(P[ch] || '#ff00ff', a); g.fillRect(R(x + u * c - v * sn - s / 2), R(y + u * sn + v * c - s / 2), s, s); }
}
const FEATHER = ['..ooo....', '.ollloo..', 'qqqqqqqqh', '.ollloo..', '..ooo....']; // 깃대 · 깃털 (오른쪽이 뿌리)
const PF = { o: FTH[1], l: FTH[2], q: FTH[3], h: FTH[0] };
const ORB = ['.yyy.', 'yWWWy', 'yWwWy', 'yWWWy', '.yyy.'];
const PO = { y: VLT[1], W: VLT[2], w: '#ffffff' };
// 바람 결: 한쪽으로 흐르다 끝이 동그랗게 말린다 (a 방향 · 길이 L)
function curl(g, x, y, a, L, P, alpha, cw = 1, sz = 1) {
  const n = R(L / 2); let cx = x, cy = y, b = a;
  for (let i = 0; i < n; i++) { const v = i / n; if (v > 0.65) b += 0.42 * cw; cx += Math.cos(b) * 2; cy += Math.sin(b) * 1.3; px(g, cx, cy, v > 0.65 ? P[3] : P[2], alpha * (0.35 + v * 0.65), sz); if (sz > 1 && i % 3 === 0) px(g, cx, cy + sz, P[1], alpha * 0.5); }
}
// 갈래 번개: 꺾인 줄 + 잔가지 · 흰 알맹이에 노란 테
function zig(g, x1, y1, x2, y2, seed, alpha = 1, branch = true) {
  const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(3, R(L / 7)), nx = -(y2 - y1) / (L || 1), ny = (x2 - x1) / (L || 1); let px0 = x1, py0 = y1;
  for (let i = 1; i <= n; i++) { const v = i / n, j = i === n ? 0 : (hs(i, seed) - 0.5) * Math.min(12, 4 + L * 0.05), x = x1 + (x2 - x1) * v + nx * j, y = y1 + (y2 - y1) * v + ny * j;
    const m = Math.max(1, R(Math.hypot(x - px0, y - py0))); for (let k = 0; k <= m; k++) { const u = k / m, qx = px0 + (x - px0) * u, qy = py0 + (y - py0) * u; px(g, qx - 1, qy, VLT[1], alpha * 0.8); px(g, qx + 1, qy, VLT[1], alpha * 0.8); px(g, qx, qy, VLT[3], alpha); }
    if (branch && i < n && hs(i, seed + 3) < 0.35) { const ba = Math.atan2(y2 - y1, x2 - x1) + (hs(i, seed + 5) < 0.5 ? -0.9 : 0.9); for (let k = 1; k < 6; k++) px(g, x + Math.cos(ba) * k * 1.6 + (k & 1), y + Math.sin(ba) * k * 1.6, k < 3 ? VLT[2] : VLT[1], alpha * (1 - k / 7)); }
    px0 = x; py0 = y; }
}

export const StormFxMethods = {
  sbP(o) { (this.sbfx ||= []).push({ ...o, t: o.max ?? 0.5, max: o.max ?? 0.5 }); },
  sbFeathers(x, y, n, sp, up = 30) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.7); this.sbP({ k: 'fth', x, y, z: 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * Math.random(), rot: Math.random() * 6, spin: (Math.random() - 0.5) * 8, max: 0.8 + Math.random() * 0.6 }); } },
  sbSparks(x, y, n, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random() * 0.6); this.sbP({ k: 'spk', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, max: 0.2 + Math.random() * 0.25 }); } },
  stormEvent(w, ev) {
    const S = () => (Math.random() * 99) | 0;
    switch (ev.t) {
      case 'sbCrouch': this.sbP({ k: 'gather', id: ev.id, max: ev.dur }); sfx('heavySwing', { vol: 0.4, rate: 0.6 }); return true;
      case 'sbTrail': this.sbP({ k: 'trail', x: ev.x, y: ev.y, a: ev.a, max: 0.35, seed: S() }); if (Math.random() < 0.3) this.sbFeathers(ev.x, ev.y - 14, 1, 20, 10); return true;
      case 'sbDashEnd': this.sbFeathers(ev.x, ev.y - 14, 6, 60); this.sbP({ k: 'puff', x: ev.x, y: ev.y, a: ev.a, max: 0.4, seed: S() }); sfx('hit', { vol: 0.4, rate: 0.7 }); return true;
      case 'sbWing': this.sbP({ k: 'wing', id: ev.id, max: ev.dur, big: ev.big, up: ev.up }); return true;
      case 'sbFlap': this.sbFeathers(ev.x, ev.y, 5, 50); this.sbP({ k: 'flap', x: ev.x, y: ev.y, a: ev.a, max: 0.35 }); sfx('heavySwing', { vol: 0.6, rate: 1.3 }); return true;
      case 'sbRainTele': this.sbP({ k: 'rainTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: ev.seed }); return true;
      case 'sbRainHit': this.sbP({ k: 'stuck', x: ev.x, y: ev.y, max: 2.2, rot: -1.2 + hs(ev.seed, 9) * 0.6, seed: ev.seed }); this.sbFeathers(ev.x, ev.y, 2, 30, 20); if (ev.seed % 3 === 0) sfx('hit', { vol: 0.3, rate: 1.4 }); return true;
      case 'sbGustTele': this.sbP({ k: 'gustTele', x: ev.x, y: ev.y, ang: ev.ang, arc: ev.arc, r: ev.r, max: ev.dur, seed: S() }); return true;
      case 'sbGust': this.sbP({ k: 'gust', x: ev.x, y: ev.y, ang: ev.ang, arc: ev.arc, r: ev.r, max: 0.55, seed: S() }); this.sbFeathers(ev.x + Math.cos(ev.ang) * 20, ev.y, 8, 120, 20); sfx('heavySwing', { vol: 0.8, rate: 0.7 }); return true;
      case 'sbCall': this.sbP({ k: 'call', id: ev.id, max: ev.dur, seed: S() }); sfx('reaction', { vol: 0.5, rate: 1.4 }); return true;
      case 'sbBoltTele': this.sbP({ k: 'boltTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: S() }); return true;
      case 'sbBolt': this.sbP({ k: 'bolt', x: ev.x, y: ev.y, r: ev.r, max: 0.35, seed: S() }); this.sbP({ k: 'scorch', x: ev.x, y: ev.y, r: ev.r * 0.6, max: 2.5, seed: S() }); this.sbSparks(ev.x, ev.y, 14, 90); sfx('hitHeavy', { vol: 0.7, rate: 1.3 }); return true;
      case 'sbDiveTele': this.sbP({ k: 'diveTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: S() }); return true;
      case 'sbLift': this.sbFeathers(ev.x, ev.y - 6, 8, 50, 60); this.sbP({ k: 'dust', x: ev.x, y: ev.y, max: 0.5, seed: S() }); sfx('heavySwing', { vol: 0.6, rate: 0.8 }); return true;
      case 'sbDiveLand': this.sbFeathers(ev.x, ev.y, 14, 110, 50); this.sbP({ k: 'land', x: ev.x, y: ev.y, r: ev.r, max: 0.5, seed: S() }); sfx('hitHeavy', { vol: 0.9, rate: 0.8 }); return true;
      case 'sbVanish': this.sbFeathers(ev.x, ev.y - 14, 20, 90, 40); this.sbP({ k: 'puff', x: ev.x, y: ev.y, a: -Math.PI / 2, max: 0.6, seed: S() }); sfx('echo', { vol: 0.6, rate: 1.4 }); return true;
      case 'sbAppear': this.sbP({ k: 'converge', x: ev.x, y: ev.y - 14, max: 0.5 }); sfx('heavySwing', { vol: 0.6, rate: 0.5 }); return true;
      case 'sbTrapThrow': this.sbP({ k: 'throw', x: ev.x, y: ev.y, tx: ev.tx, ty: ev.ty, max: ev.dur }); return true;
      case 'sbTrapSnap': this.sbP({ k: 'snap', x: ev.x, y: ev.y, max: 0.4, seed: S() }); this.sbSparks(ev.x, ev.y, 12, 70); sfx('hitHeavy', { vol: 0.6, rate: 1.5 }); return true;
      case 'sbRingTele': this.sbP({ k: 'ringTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: S() }); return true;
      case 'sbScreechTele': this.sbP({ k: 'crackle', id: ev.id, r: ev.r, max: ev.dur, seed: S() }); return true;
      case 'sbScreech': this.sbP({ k: 'screech', x: ev.x, y: ev.y - 16, r: ev.r, max: 0.5, seed: S() }); this.sbSparks(ev.x, ev.y - 16, 16, 110); sfx('reaction', { vol: 0.9, rate: 0.6 }); return true;
      case 'sbChainTele': this.sbP({ k: 'chainTele', pts: ev.pts, max: ev.dur, seed: S() }); sfx('reaction', { vol: 0.4, rate: 1.7 }); return true;
      case 'sbEyeTele': this.sbP({ k: 'eyeTele', x: ev.x, y: ev.y, r0: ev.r0, r1: ev.r1, max: ev.dur, seed: S() }); sfx('lore', { vol: 0.8, rate: 0.8 }); return true;
      case 'sbEvolve': this.sbFeathers(ev.x, ev.y - 16, 30, 130, 60); this.sbSparks(ev.x, ev.y - 20, 30, 140); this.sbP({ k: 'screech', x: ev.x, y: ev.y - 16, r: 90, max: 0.7, seed: S() }); sfx('reaction', { vol: 1, rate: 0.5 }); return true;
    }
    return false;
  },
  hp_sbFeather(pr) { const a = Math.atan2(pr.vy, pr.vx); for (let i = 1; i < 4; i++) px(this.g, pr.x - Math.cos(a) * (6 + i * 3), pr.y - Math.sin(a) * (6 + i * 3), SKY[2], 0.6 - i * 0.15); bmp(this.g, FEATHER, pr.x, pr.y, a + Math.PI, PF, 1, 1); },

  drawStormFx(w, dt, ground) {
    const g = this.g;
    for (const o of w.k2Objs || []) {
      if (o.kind === 'sbTwister') { const fade = Math.min(1, o.t / 0.5, o.el / 0.3); // 회오리: 땅에 먼지 · 위로 갈수록 넓게 도는 바람 결 · 감긴 깃털
        if (ground) { ditherShape(g, blob(o.x, o.y, 14, o.seed, 0.45, 10), SKY[0], 0.35 * fade, 1.25); continue; }
        for (let j = 0; j < 22; j++) { const h = j * 2, rr = 3 + j * j * 0.045 + j * 0.35, sway = Math.sin(w.t * 4 + j * 0.25 + o.seed) * j * 0.18, cx = o.x + sway, a0 = w.t * 10 - j * 0.4 + o.seed; // 깔때기: 층마다 감기는 띠 (뒤는 어둡게 · 앞은 밝게)
          for (let s2 = 0; s2 < 10; s2++) { const b = a0 + s2 * 0.63, front = Math.sin(b) > 0, band = (s2 + j) % 5 < 2; if (!front && !band) continue;
            px(g, cx + Math.cos(b) * rr, o.y - h + Math.sin(b) * rr * 0.28, front ? (band ? SKY[3] : FTH[2]) : FTH[1], fade * (front ? 0.95 : 0.6), j > 15 && front ? 2 : 1); } }
        for (let i = 0; i < 6; i++) { const a = w.t * 8 + i * 1.05, d = 6 + (i & 1) * 4; px(g, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * 0.3, FTH[0], fade * 0.8, 2); } // 밑동에 튀는 흙
        for (let i = 0; i < 2; i++) { const a = w.t * 6 + i * 3.1 + o.seed, h = 8 + ((w.t * 30 + i * 17) % 34); bmp(g, FEATHER, o.x + Math.cos(a) * (4 + h * 0.4), o.y - h, a, PF, fade * 0.9, 1); } }
      else if (o.kind === 'sbTrap' && ground) { const fade = Math.min(1, o.t / 0.5), lit = (R(w.t * 14) + o.seed) % 5 === 0; // 땅에 박힌 깃털 · 깃끝에서 번개가 튄다
        bmp(g, FEATHER, o.x, o.y - 6, -1.25, PF, fade, 2); for (let d = -3; d <= 3; d++) px(g, o.x + d, o.y + 1, SKY[0], fade * 0.6);
        if (lit) zig(g, o.x + 3, o.y - 14, o.x + 2 + (hs(R(w.t * 14), o.seed) - 0.5) * 18, o.y - 2 + hs(R(w.t * 14), o.seed + 1) * 6, R(w.t * 14), fade, false); else px(g, o.x + 2, o.y - 14, VLT[2], fade * (0.5 + 0.5 * Math.sin(w.t * 20))); }
      else if (o.kind === 'sbRing' && !ground) { const k = 1 - o.el / o.max, n = R(10 + o.r * 0.25); // 퍼지는 바람 고리: 바깥으로 말리는 결 여럿 · 깃털이 실려 간다
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU + o.el * 2; curl(g, o.x + Math.cos(a) * o.r, o.y + Math.sin(a) * o.r * 0.6, a + Math.PI / 2, 16, SKY, Math.min(1, k * 1.6), 1, 2); curl(g, o.x + Math.cos(a + 0.15) * (o.r - 7), o.y + Math.sin(a + 0.15) * (o.r - 7) * 0.6, a + Math.PI / 2, 10, SKY, Math.min(1, k * 1.2), -1); if (i % 4 === 0) bmp(g, FEATHER, o.x + Math.cos(a) * (o.r - 4), o.y + Math.sin(a) * (o.r - 4) * 0.6 - 6, a + Math.PI, PF, k, 1); } }
      else if (o.kind === 'sbChain' && !ground) { const fade = Math.min(1, o.t / 0.3); for (let i = 0; i < 3; i++) { const a = o.pts[i], b = o.pts[(i + 1) % 3]; zig(g, a.x, a.y - 8, b.x, b.y - 8, R(w.t * 18) + i * 7, fade); }
        for (const q of o.pts) { bmp(g, ORB, q.x, q.y - 8 + Math.sin(w.t * 8 + q.x) , 0, PO, fade, 1); px(g, q.x - 2, q.y, SKY[0], fade * 0.6, 5); } }
      else if (o.kind === 'sbEye') { const fade = Math.min(1, o.t / 0.6, o.el / 0.4); // 폭풍의 눈: 띠 안을 바람 결과 빗줄기가 감아 돈다 · 가운데는 비어 있다
        if (ground) { for (let i = 0; i < 220; i++) { const a = hs(i, 3) * TAU + o.el * 1.6, d = 46 + hs(i, 4) * 119; px(g, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * 0.6, SKY[0], fade * 0.4, 2); } continue; } // 띠 아래 비구름 그림자
        const r0 = 46, r1 = 165; for (let i = 0; i < 120; i++) { const a = hs(i, 1) * TAU + o.el * (2.4 - hs(i, 2)), d = r0 + 8 + hs(i, 2) * (r1 - r0 - 12); curl(g, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * 0.6, a + Math.PI / 2, 10 + hs(i, 5) * 10, SKY, fade, -1, i % 3 ? 1 : 2); }
        for (let i = 0; i < 100; i++) { const a = hs(i, 7) * TAU + o.el * 2, d = r0 + hs(i, 8) * (r1 - r0), y0 = o.y + Math.sin(a) * d * 0.6, fall = (w.t * 160 + hs(i, 9) * 40) % 40; px(g, o.x + Math.cos(a) * d - fall * 0.3, y0 - 40 + fall, SKY[2], fade * 0.7, 1); px(g, o.x + Math.cos(a) * d - fall * 0.3 - 1, y0 - 42 + fall, SKY[1], fade * 0.5, 1); }
        if (R(w.t * 4) % 3 === 0 && Math.random() < 0.08) { const a = Math.random() * TAU, d = r0 + Math.random() * (r1 - r0); this.sbP({ k: 'bolt', x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d * 0.6, r: 12, max: 0.2, seed: (Math.random() * 99) | 0 }); } }
    }
    const L = this.sbfx; if (!L?.length) return;
    const GR = new Set(['rainTele', 'stuck', 'gustTele', 'boltTele', 'scorch', 'diveTele', 'dust', 'ringTele', 'chainTele', 'eyeTele', 'land']);
    for (const f of L) {
      if (GR.has(f.k) !== !!ground) continue;
      f.t -= dt; const k = Math.max(0, f.t / f.max), u = 1 - k;
      switch (f.k) {
        case 'fth': { f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(0, f.z + f.vz * dt); f.vz -= 40 * dt; f.vx *= 0.95; f.vy *= 0.95; f.rot += f.spin * dt * (f.z > 0 ? 1 : 0.1); bmp(g, FEATHER, f.x + Math.sin(w.t * 5 + f.rot) * 2, f.y - f.z, f.rot, PF, Math.min(1, k * 3), 1); break; }
        case 'spk': { f.x += f.vx * dt; f.y += f.vy * dt; px(g, f.x, f.y, k > 0.5 ? VLT[3] : VLT[2], Math.min(1, k * 3)); px(g, f.x - f.vx * 0.012, f.y - f.vy * 0.012, VLT[1], k); break; }
        case 'gather': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + w.t * 3, d = 12 + 26 * k; curl(g, e.x + Math.cos(a) * d, e.y - 14 + Math.sin(a) * d * 0.6, a + Math.PI * 0.8, 10, SKY, 0.4 + u * 0.6, 1); } break; }
        case 'trail': { const n = 3; for (let i = 0; i < n; i++) { const off = (i - 1) * 7, nx = -Math.sin(f.a), ny = Math.cos(f.a); curl(g, f.x - Math.cos(f.a) * (10 + u * 18) + nx * off, f.y - 12 - Math.sin(f.a) * (10 + u * 18) + ny * off * 0.6, f.a + Math.PI, 12, SKY, k * 0.9, i & 1 ? 1 : -1); } break; }
        case 'puff': { for (let i = 0; i < 8; i++) { const a = f.a + (i / 8 - 0.5) * 2.6, d = 6 + u * 26; curl(g, f.x + Math.cos(a) * d, f.y - 12 + Math.sin(a) * d * 0.6, a, 8, SKY, k, i & 1 ? 1 : -1); } break; }
        case 'wing': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } const n = f.big ? 8 : 5; // 날개를 펼칠 때 깃 끝에서 바람이 인다
          for (let i = 0; i < n; i++) { const s = i & 1 ? 1 : -1, a = (f.up ? -Math.PI / 2 : 0) + s * (0.6 + (i >> 1) * 0.35) + Math.sin(w.t * 14) * 0.2, d = 18 + (i >> 1) * 4; curl(g, e.x + Math.cos(a) * d * s, e.y - 20 + Math.sin(a) * d * 0.5, a + (s > 0 ? 0 : Math.PI), 8, SKY, 0.5 + 0.5 * u, s); } break; }
        case 'flap': { for (let i = 0; i < 7; i++) { const a = f.a + (i / 6 - 0.5) * 1.2, d = 10 + u * 34; curl(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6, a, 10, SKY, k, i & 1 ? 1 : -1); } break; }
        case 'rainTele': { const fallAt = Math.max(0, (u - 0.55) / 0.45), sh = 0.3 + u * 0.7; // 그림자가 짙어지고 → 깃털이 하늘에서 꽂힌다
          ditherShape(g, blob(f.x, f.y, f.r * sh, f.seed, 0.5, 9), SKY[0], 0.55 * sh, 1.25);
          if (fallAt > 0) bmp(g, FEATHER, f.x + 6 * (1 - fallAt), f.y - 70 * (1 - fallAt), -1.2, PF, 1, 1);
          for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; px(g, f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r * 0.5, i & 1 ? SKY[2] : FTH[3], 0.7 * u); } break; }
        case 'stuck': { const a = Math.min(1, k * 3); bmp(g, FEATHER, f.x + 2, f.y - 4, f.rot, PF, a, 1); px(g, f.x - 2, f.y + 1, FTH[0], a * 0.6, 4); break; }
        case 'gustTele': { const a = Math.min(1, u * 2.5); for (let i = 0; i < 9; i++) { const an = f.ang + (i / 8 - 0.5) * f.arc, d = f.r * (0.3 + ((u * 1.5 + i * 0.13) % 1) * 0.7); // 부채꼴 안에 바람이 앞쪽으로 흐르는 결
            curl(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, an, 8, SKY, a * 0.8, i & 1 ? 1 : -1); }
          for (const s of [-1, 1]) { const an = f.ang + s * f.arc / 2; for (let d = 10; d < f.r; d += 6) px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, SKY[2], a * 0.7); } break; }
        case 'gust': { for (let i = 0; i < 14; i++) { const an = f.ang + (hs(i, f.seed) - 0.5) * f.arc, d = 14 + u * f.r * (0.6 + hs(i, f.seed + 1) * 0.4); curl(g, f.x + Math.cos(an) * d, f.y - 10 + Math.sin(an) * d * 0.6, an, 14, SKY, k, i & 1 ? 1 : -1); } break; }
        case 'call': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } if (R(w.t * 30) % 2) zig(g, e.x + (hs(R(w.t * 30), f.seed) - 0.5) * 30, e.y - 58, e.x, e.y - 34, R(w.t * 30), 0.9, false); break; } // 머리 위로 번개가 내려와 모인다
        case 'boltTele': { const a = Math.min(1, u * 2.2); ditherShape(g, blob(f.x, f.y, f.r * (0.4 + u * 0.6), f.seed, 0.5, 10), VLT[0], 0.45 * a, 1.25); // 땅에 정전기 · 점점 짙은 그림자
          for (let i = 0; i < 5; i++) { const an = hs(i, f.seed) * TAU + w.t * 3, d = f.r * (0.4 + hs(i, f.seed + 1) * 0.6); if ((R(w.t * 20) + i) % 3 === 0) px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.5, VLT[2], a, 1); }
          for (let i = 0; i < 16; i++) { const an = (i / 16) * TAU; if ((i + R(u * 10)) % 2) continue; px(g, f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.5, VLT[2], a * 0.9); } break; }
        case 'bolt': { const a = k > 0.5 ? 1 : k * 2; zig(g, f.x + (hs(1, f.seed) - 0.5) * 20, f.y - 120, f.x, f.y, f.seed, a); zig(g, f.x + (hs(2, f.seed) - 0.5) * 30, f.y - 110, f.x + 2, f.y - 4, f.seed + 9, a * 0.6, false);
          for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU; for (let d = 2; d < f.r * (0.5 + u); d += 3) if (hs(i * 9 + d, f.seed) < 0.6) px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.5, d < 8 ? VLT[3] : VLT[2], a); } break; }
        case 'scorch': { const a = Math.min(1, k * 3); ditherShape(g, blob(f.x, f.y, f.r, f.seed, 0.5, 9), '#141418', 0.5 * a, 1.25); for (let i = 0; i < 5; i++) { const an = hs(i, f.seed) * TAU; let x = f.x, y = f.y; for (let s = 0; s < 4; s++) { x += Math.cos(an + (hs(s, i) - 0.5)) * 2; y += Math.sin(an) * 1.2; px(g, x, y, '#2a2a30', a); } } break; }
        case 'diveTele': { const a = Math.min(1, u * 2), sh = 0.25 + u * 0.75; ditherShape(g, blob(f.x, f.y, f.r * sh, f.seed, 0.5, 12), SKY[0], 0.6 * a, 1.3); // 내려꽂힐 자리: 새 그림자가 커진다 · 둘레로 바람이 빨려 든다
          for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU - w.t * 2; curl(g, f.x + Math.cos(an) * (f.r + 10 - u * 10), f.y + Math.sin(an) * (f.r + 10 - u * 10) * 0.5, an + Math.PI, 8, SKY, a * 0.8, 1); } break; }
        case 'dust': { for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU, d = 6 + u * 22; curl(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.5, an, 6, SKY, k * 0.8, 1); } break; }
        case 'land': { const r = f.r * (0.5 + u * 0.8); ditherShape(g, blob(f.x, f.y, f.r * 0.8, f.seed, 0.5, 12), SKY[0], 0.4 * k, 1.25); for (let i = 0; i < 14; i++) { const an = (i / 14) * TAU; curl(g, f.x + Math.cos(an) * r, f.y + Math.sin(an) * r * 0.5, an, 12, SKY, k, i & 1 ? 1 : -1); } break; }
        case 'converge': { for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU, d = 34 * k + 4; bmp(g, FEATHER, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, an, PF, 0.4 + 0.6 * u, 1); } break; }
        case 'throw': { const x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u - Math.sin(u * Math.PI) * 26; bmp(g, FEATHER, x, y, Math.atan2(f.ty - f.y, f.tx - f.x) + Math.PI + u * 6, PF, 1, 1); px(g, x, y, VLT[2], 0.8); break; }
        case 'snap': { for (let i = 0; i < 5; i++) { const an = (i / 5) * TAU + f.seed; zig(g, f.x, f.y - 6, f.x + Math.cos(an) * 22, f.y - 6 + Math.sin(an) * 14, f.seed + i, k, false); } break; }
        case 'ringTele': { const a = Math.min(1, u * 2.5); for (let i = 0; i < 20; i++) { const an = (i / 20) * TAU + w.t; curl(g, f.x + Math.cos(an) * f.r * (0.3 + 0.7 * u), f.y + Math.sin(an) * f.r * (0.3 + 0.7 * u) * 0.6, an + Math.PI / 2, 6, SKY, a * 0.55, 1); } break; }
        case 'crackle': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } for (let i = 0; i < 3; i++) if ((R(w.t * 25) + i) % 2) { const an = hs(R(w.t * 25) + i, f.seed) * TAU; zig(g, e.x, e.y - 20, e.x + Math.cos(an) * (12 + u * 18), e.y - 20 + Math.sin(an) * (8 + u * 10), R(w.t * 25) + i, 0.9, false); }
          for (let i = 0; i < 24; i++) { const an = (i / 24) * TAU; if ((i + R(u * 10)) % 3) continue; px(g, e.x + Math.cos(an) * f.r, e.y + Math.sin(an) * f.r * 0.6, VLT[2], 0.6 * u); } break; }
        case 'screech': { for (let ring = 0; ring < 3; ring++) { const r = f.r * Math.min(1, u * 1.6 - ring * 0.18); if (r <= 0) continue; // 울음: 끊긴 소리 물결 세 겹 · 물결마다 톱니
            for (let i = 0; i < 36; i++) { if ((i + ring) % 4 === 0) continue; const an = (i / 36) * TAU, jag = i & 1 ? 3 : -3, x = f.x + Math.cos(an) * (r + jag), y = f.y + Math.sin(an) * (r + jag) * 0.6; px(g, x - 1, y - 1, VLT[1], Math.min(1, k * 1.5) * (1 - ring * 0.25), 3); px(g, x, y, ring ? VLT[2] : VLT[3], Math.min(1, k * 1.5), 2); } } break; }
        case 'chainTele': { const a = Math.min(1, u * 2); f.pts.forEach((q, i) => { const drop = Math.max(0, 1 - u * 1.6); bmp(g, ORB, q.x, q.y - 8 - drop * 60, 0, PO, a, 1); if (u > 0.6) { const b = f.pts[(i + 1) % 3]; for (let s = 0; s <= 20; s++) { if ((s + R(w.t * 20)) % 3) continue; px(g, q.x + (b.x - q.x) * s / 20, q.y + (b.y - q.y) * s / 20, VLT[1], a * 0.8); } } }); break; }
        case 'eyeTele': { const a = Math.min(1, u * 1.8); for (let i = 0; i < 30; i++) { const an = (i / 30) * TAU + u * 3, d = f.r1 * (1.4 - u * 0.4); curl(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, an + Math.PI / 2 + 0.6, 12, SKY, a * 0.7, -1); } // 바깥에서 감겨 든다
          for (const r of [f.r0, f.r1]) for (let i = 0; i < 48; i++) { if ((i + R(u * 12)) % 2) continue; const an = (i / 48) * TAU; px(g, f.x + Math.cos(an) * r, f.y + Math.sin(an) * r * 0.6, VLT[2], a * 0.8); } break; }
      }
    }
    if (ground) this.sbfx = L.filter((f) => f.t > 0);
  },
};
