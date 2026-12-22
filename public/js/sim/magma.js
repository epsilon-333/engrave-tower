// 25층 용암 거북의 새 기술 다섯 (lavaTurtle.ownKit = 'turtle' · 2026-12-22 사용자: 스킬은 열다섯 개 이상 · 각기 다른 이펙트) — 먼저 있던 것은 sim/turtle.js
//   용암 지렁이(땅에서 솟아 내 자리로 뛰어들었다 다시 파고든다) · 새끼 거북 행진(옆에서 줄지어 달려온다 · 빈 줄 사이로) · 열기 폭풍(흑요석 기둥 뒤에 숨어야 한다)
//   용암 분수(거북에게서 나선으로 퍼지며 차례로 솟는다) · 흑요석 칼(등을 퉁겨 뿌리면 땅에 박히고 · 곧 등딱지로 되돌아온다)
// 그림은 render/magmafx.js ('mt…' 사건 · k2Objs 의 mt 물건)
import { DT, GROUND_RY } from './world.js';
import { joinKit } from './kit2.js';

export const MAGMA = {
  wyrm: { wind: 0.7, n: [2, 3, 4], leap: 1.05, rest: 0.3, r: 27, r0: 18, k: 1.89, k0: 1.08, h: 64, from: 92 },
  march: { wind: 0.7, n: [1, 2, 3], every: 1.25, lanes: 8, sp: 23, gap: 2, spd: 112, from: 185, len: 380, r: 16, k: 1.22 },
  heat: { wind: 1.7, pulses: 3, every: 0.5, cov: [3, 3, 2], d: 74, r: 14, range: 300, k: 1.08 },
  spout: { wind: 0.6, arms: [2, 3, 4], n: 9, step: 0.13, tele: 0.55, r: 18, k: 1.49, d0: 34, dd: 20, tw: 0.42 },
  blade: { wind: 0.6, n: [5, 7, 9], fly: 0.6, hold: 0.75, back: 330, r: 13, k: 1.22, bk: 1.35, rad: 9 },
};
const C = MAGMA, PI2 = Math.PI * 2;
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const show = (w, mv, k, fps, loop) => { mv.show = k; mv.showAt = w.t; mv.showFps = fps; mv.showLoop = loop; };
// 기둥이 거북과 q 사이를 가려 주나
export const heatSafe = (w, e, q) => (w.k2Objs || []).some((o) => { if (o.kind !== 'mtCover' || o.src !== e || o.gone) return false; const dx = q.x - e.x, dy = (q.y - e.y) / GROUND_RY, L = Math.hypot(dx, dy) || 1, ox = o.x - e.x, oy = (o.y - e.y) / GROUND_RY, u = (ox * dx + oy * dy) / L; return u > 8 && u < L + 4 && Math.abs(ox * dy - oy * dx) / L < o.r + 4; });

const SK = {
  wyrm: { cd: 14, cd0: 3, when: () => 2,
    start(w, e, p, mv, ph) { const K = C.wyrm, n = K.n[ph]; mv.t = K.wind + 0.8; const pl = w.player, a0 = w.rng.range(0, PI2), s0 = w.k2Spot(pl.x + Math.cos(a0) * K.from, pl.y + Math.sin(a0) * K.from * 0.7, 8) || { x: e.x, y: e.y };
      w.emit({ t: 'mtRumble', x: s0.x, y: s0.y, dur: K.wind });
      const O = w.k2Obj({ kind: 'mtWyrm', src: e, x: s0.x, y: s0.y, st: 0, z: K.wind, i: 0, h: K.h, leap: K.leap, t: K.wind + n * (K.leap + K.rest) + 1.4, tick(_, o) { o.z -= DT;
        if (o.st === 0 && o.z <= 0) { if (o.i >= n) return false; o.i++; o.st = 1; o.u = 0; o.sx = o.x; o.sy = o.y; const q = ahead(w, K.leap * 0.55), s = w.k2Spot(q.x, q.y, 5) || { x: w.player.x, y: w.player.y }; let tx = s.x; if (Math.abs(tx - o.sx) < 34) tx = o.sx + (tx >= o.sx ? 34 : -34); o.tx = tx; o.ty = s.y; w.k2Circle(e, o.x, o.y, K.r0, K.k0, 'burn'); w.emit({ t: 'mtBreach', x: o.x, y: o.y, r: K.r0 }); w.emit({ t: 'telegraphCircle', x: o.tx, y: o.ty, r: K.r, dur: K.leap }); w.emit({ t: 'shake', v: 6 }); return; }
        if (o.st === 1) { o.u += DT / K.leap; if (!o.hit && o.u >= 1) { o.hit = true; w.k2Circle(e, o.tx, o.ty, K.r, K.k, 'burn'); w.emit({ t: 'mtDive', x: o.tx, y: o.ty, r: K.r }); w.emit({ t: 'shake', v: 8 }); } if (o.u >= 1.55) { o.hit = false; o.st = 0; o.z = K.rest; const a = w.rng.range(0, PI2), pl2 = w.player, s = w.k2Spot(pl2.x + Math.cos(a) * K.from, pl2.y + Math.sin(a) * K.from * 0.7, 8) || { x: o.tx, y: o.ty }; o.x = s.x; o.y = s.y; o.u = 0; if (o.i < n) w.emit({ t: 'mtRumble', x: o.x, y: o.y, dur: K.rest }); } } } }); O.t += n * K.leap * 0.55; return K.wind; } },
  march: { cd: 16, cd0: 4, when: () => 1.9,
    start(w, e, p, mv, ph) { const K = C.march, n = K.n[ph]; mv.t = K.wind + 0.9; w.k2Later(e, K.wind * 0.6, () => w.emit({ t: 'mtCall', x: e.x, y: e.y })); let side = e.x < p.x ? -1 : 1; for (let j = 0; j < n; j++) { const sd = j % 2 ? -side : side; w.k2Later(e, K.wind + j * K.every, () => { const pl = w.player, y0 = pl.y, g = w.rng.int(1, K.lanes - K.gap - 1), x0 = pl.x + sd * K.from; for (let i = 0; i < K.lanes; i++) { if (i >= g && i < g + K.gap) continue; const y = y0 + (i - (K.lanes - 1) / 2) * K.sp, off = ((i * 7) % 5) * 7; w.k2Obj({ kind: 'mtBaby', src: e, x: x0 + sd * off, y, dir: -sd, i, spd: K.spd, t: K.len / K.spd, tick(_, o) { o.x += o.dir * K.spd * DT; o.y = y + Math.sin(o.el * 7 + i) * 2; o.on = !w.wallAt?.(o.x, o.y); if (o.on && o.t > 0.2 && w.k2Circle(e, o.x, o.y, K.r, K.k, 'burn')) { w.emit({ t: 'mtPop', x: o.x, y: o.y }); return false; } } }); } w.emit({ t: 'mtTramp', x: x0, y: y0 }); }); } return K.wind; } },
  heat: { cd: 22, cd0: 6, when: (w, e, p, d) => d < 200 ? 1.9 : 0.8,
    start(w, e, p, mv, ph) { const K = C.heat, n = K.cov[ph], b = Math.atan2(p.y - e.y, p.x - e.x); mv.t = K.wind + K.pulses * K.every + 0.4; show(w, mv, 'shellIn', 7); e.takeK = 0.7; let c = 0; for (let i = 0; i < 9 && c < n; i++) { const a = b + (i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.62 : 0.32), q = w.k2Spot(e.x + Math.cos(a) * K.d, e.y + Math.sin(a) * K.d * 0.8, 10); if (!q || (w.k2Objs || []).some((o) => o.kind === 'mtCover' && !o.gone && Math.hypot(o.x - q.x, o.y - q.y) < 34)) continue; c++; w.emit({ t: 'mtCrag', x: q.x, y: q.y }); w.k2Obj({ kind: 'mtCover', src: e, x: q.x, y: q.y, r: K.r, hot: K.wind, t: K.wind + K.pulses * K.every + 0.9, tick(_, o) { if (!o.gone && (e.mv !== mv || o.t < 0.8)) { o.gone = true; o.t = Math.min(o.t, 0.8); w.emit({ t: 'mtCrumble', x: o.x, y: o.y }); } } }); }
      w.k2Obj({ kind: 'mtHeat', src: e, x: e.x, y: e.y, wind: K.wind, t: K.wind + K.pulses * K.every + 0.2, tick() { if (e.mv !== mv) return false; } });
      for (let i = 0; i < K.pulses; i++) w.k2Later(e, K.wind + i * K.every, () => { if (e.mv !== mv) return; w.emit({ t: 'mtWave', x: e.x, y: e.y, r: K.range, cov: (w.k2Objs || []).filter((o) => o.kind === 'mtCover' && !o.gone).map((o) => [o.x, o.y]) }); w.emit({ t: 'shake', v: 7 }); w.k2Hit(e, (q) => Math.hypot(q.x - e.x, (q.y - e.y) / GROUND_RY) < K.range && !heatSafe(w, e, q), K.k, e.x, e.y, 'burn'); }); return K.wind; } },
  spout: { cd: 12, cd0: 3, when: (w, e, p, d) => d < 210 ? 2 : 0.6,
    start(w, e, p, mv, ph) { const K = C.spout, A = K.arms[ph], a0 = Math.atan2((p.y - e.y) / 0.75, p.x - e.x) - 0.5, sg = w.rng.chance(0.5) ? 1 : -1; mv.t = K.wind + 0.9; for (let j = 0; j < K.n; j++) for (let k = 0; k < A; k++) w.k2Later(e, K.wind + j * K.step, () => { const a = k ? a0 + k / A * PI2 + sg * j * K.tw : Math.atan2((w.player.y - e.y) / 0.75, w.player.x - e.x), /* 한 갈래는 나를 쫓아온다 */ d = K.d0 + j * K.dd, x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d * 0.75; if (w.wallAt?.(x, y)) return; w.k2Obj({ kind: 'mtSpout', src: e, x, y, r: K.r, tele: K.tele, t: K.tele + 0.62, tick(_, o) { if (!o.up && o.el >= K.tele) { o.up = true; w.k2Circle(e, x, y, K.r, K.k, 'burn'); w.emit({ t: 'mtSpurt', x, y, r: K.r, q: j }); } } }); }); w.k2Later(e, K.wind, () => { w.emit({ t: 'mtBreach', x: e.x + e.dir * 18, y: e.y + 4, r: 16 }); w.emit({ t: 'shake', v: 5 }); }); return K.wind; } },
  blade: { cd: 11, cd0: 2, when: () => 2,
    start(w, e, p, mv, ph) { const K = C.blade, n = K.n[ph]; mv.t = K.wind + K.fly + K.hold + 0.75; w.k2Later(e, K.wind, () => { const q = ahead(w, 0.35), tx = e.x - e.dir * 6, ty = e.y - 34, a0 = w.rng.range(0, PI2); w.emit({ t: 'mtFling', x: tx, y: ty }); for (let i = 0; i < n; i++) { const a = a0 + i * 2.4, d = i ? 14 + Math.sqrt(i / n) * 62 : 0, s = w.k2Spot(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 0.75, 3); if (!s) continue; const f = K.fly + i * 0.03; w.k2Obj({ kind: 'mtBlade', src: e, x: tx, y: ty, sx: tx, sy: ty, tx: s.x, ty: s.y, f, st: 0, a: 0, r: K.r, t: 4, tick(_, o) {
      if (o.st === 0) { const u = Math.min(1, o.el / f); o.u = u; if (u >= 1) { o.st = 1; o.at = o.el; o.x = s.x; o.y = s.y; w.k2Circle(e, s.x, s.y, K.r, K.k, 'bleed'); w.emit({ t: 'mtStab', x: s.x, y: s.y }); } return; }
      if (o.st === 1) { if (e.mv !== mv && e.dead) return false; const v = Math.atan2(e.y - 6 - s.y, e.x - s.x); o.ba = v; if (o.el - o.at >= K.hold - i * 0.015) { o.st = 2; o.a = v; o.hit = false; w.emit({ t: 'mtPull', x: s.x, y: s.y }); } return; }
      const v = Math.atan2(e.y - 6 - o.y, e.x - o.x), D = Math.hypot(e.x - o.x, e.y - 6 - o.y); o.a = v; if (D < 14) { w.emit({ t: 'mtClink', x: o.x, y: o.y }); return false; } o.x += Math.cos(v) * K.back * DT; o.y += Math.sin(v) * K.back * DT; if (!o.hit) o.hit = w.k2Circle(e, o.x, o.y, K.rad, K.bk, 'bleed'); } }); } }); return K.wind; } },
};
export const MAGMA_KIT = { gap: [0.45, 0.8], skills: SK };
export const joinMagma = (old) => joinKit('turtle', MAGMA_KIT, old, { share: 0.36, first: (w, e) => e.tk?.meleeT > 2 && e.tk.cd.erupt <= 0 });
