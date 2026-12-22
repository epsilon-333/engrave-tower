// 10층 이끼 골렘의 새 기술 다섯 (mossLord.ownKit = 'golem' · 2026-12-22 사용자: 스킬은 열다섯 개 이상 · 각기 다른 이펙트) — 먼저 있던 열하나는 sim/golem.js
//   거대한 돌손(내 양옆 땅에서 솟아 맞부딪친다 · 위아래로 빠진다) · 돌창(등 뒤에 띄워 차례로 던진다 · 박히면 한 박자 뒤 터진다) · 바위 물결(빈 틈으로 지난다)
//   꽃밭(봉오리를 밟아 뭉개야 한다 · 다 피면 터지고 골렘이 회복한다) · 돌얼굴(땅에서 솟은 석상이 입을 벌려 돌을 뱉는다)
// 그림은 render/mossfx.js ('mg…' 사건 · k2Objs 의 mg 물건)
import { DT, GROUND_RY } from './world.js';
import { joinKit } from './kit2.js';

export const MOSS = {
  clap: { wind: 0.75, n: [1, 2, 3], every: 0.95, up: 0.45, hold: 0.42, shut: 0.12, gap: 66, w: 32, h: 26, k: 1.1, stun: 0.4 },
  spear: { wind: 0.8, n: [3, 4, 5], every: 0.36, spd: 330, len: 230, rad: 9, k: 0.8, fuse: 0.75, r: 30, ek: 0.7 },
  ripple: { wind: 0.7, n: [1, 2, 2], every: 0.8, spd: 118, len: 260, col: 9, sp: 26, gap: 3, k: 0.9, push: 34 },
  bloom: { wind: 0.8, n: [6, 8, 10], open: 3.2, step: 12, r: 30, k: 0.9, heal: 0.012 },
  faces: { wind: 0.8, n: [2, 3, 4], t: 6.6, every: 1.9, open: 0.55, shots: [2, 3, 3], spd: 135, k: 0.55, d: 108 },
};
const C = MOSS, PI2 = Math.PI * 2;
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const boom = (w, e, x, y, r, k) => { w.k2Circle(e, x, y, r, k); w.emit({ t: 'mgBurst', x, y, r }); };

const SK = {
  clap: { cd: 12, cd0: 2, when: () => 2,
    start(w, e, p, mv, ph) { const K = C.clap, n = K.n[ph]; mv.t = K.wind + 0.6; for (let i = 0; i < n; i++) w.k2Later(e, K.wind * 0.5 + i * K.every, () => { const q = ahead(w, i ? 0.35 : 0.15), s = w.k2Spot(q.x, q.y, 4) || q; w.emit({ t: 'mgQuake', x: s.x - K.gap, y: s.y }); w.emit({ t: 'mgQuake', x: s.x + K.gap, y: s.y });
      w.k2Obj({ kind: 'mgHands', src: e, x: s.x, y: s.y, gap: K.gap, w: K.w, h: K.h, up: K.up, shut: K.up + K.hold + K.shut, hold: K.up + K.hold, t: K.up + K.hold + K.shut + 0.75, tick(_, o) { if (!o.hit && o.el >= o.shut) { o.hit = true; if (w.k2Hit(e, (b) => Math.abs(b.x - s.x) < K.w + (b.r || 5) && Math.abs(b.y - s.y) < K.h / 2 + (b.r || 5) * 0.6, K.k, s.x, s.y)) w.ccPlayer({ stun: K.stun }); w.emit({ t: 'mgClap', x: s.x, y: s.y }); w.emit({ t: 'shake', v: 10 }); } } }); }); return K.wind; } },
  spear: { cd: 10, cd0: 2, when: (w, e, p, d) => d > 60 ? 2.2 : 0.8,
    start(w, e, p, mv, ph) { const K = C.spear, n = K.n[ph]; mv.t = K.wind + n * K.every + 0.3; for (let i = 0; i < n; i++) { const go = K.wind + i * K.every; w.k2Obj({ kind: 'mgSpear', src: e, i, n, x: e.x, y: e.y, z: 0, a: 0, st: 0, t: go + 3, tick(_, o) {
      if (o.st === 0) { if (e.mv !== mv) return false; const s = i - (n - 1) / 2; o.x = e.x + s * 27; o.y = e.y - 1; o.z = 62 - Math.abs(s) * 13 + Math.sin(w.t * 5 + i) * 2; const q = ahead(w, 0.35); o.a = Math.atan2(q.y - o.y + o.z, q.x - o.x); if (o.el >= go) { o.st = 1; o.sx = o.x; o.sy = o.y; o.sz = o.z; const b = Math.atan2(q.y - e.y, q.x - o.x), L = Math.max(30, Math.min(w.rayLen(o.x, o.y, b, K.len), Math.hypot(q.x - o.x, q.y - o.y) + 14)); o.tx = o.x + Math.cos(b) * L; o.ty = o.y + Math.sin(b) * L; o.u = 0; o.L = L; w.emit({ t: 'mgThrow', x: o.x, y: o.y - o.z }); } return; }
      if (o.st === 1) { o.u = Math.min(1, o.u + K.spd * DT / o.L); o.x = o.sx + (o.tx - o.sx) * o.u; o.y = o.sy + (o.ty - o.sy) * o.u; o.z = o.sz * (1 - o.u); o.a = Math.atan2(o.ty - o.sy + o.sz, o.tx - o.sx); if (!o.hit && o.z < 30) o.hit = w.k2Circle(e, o.x, o.y, K.rad, K.k); if (o.u >= 1) { o.st = 2; o.at = o.el; o.t = K.fuse + 0.05; w.emit({ t: 'mgStick', x: o.x, y: o.y }); w.emit({ t: 'telegraphCircle', x: o.x, y: o.y, r: K.r, dur: K.fuse }); } return; }
      if (o.el - o.at >= K.fuse) { boom(w, e, o.x, o.y, K.r, K.ek); return false; } } }); } return K.wind; } },
  ripple: { cd: 11, cd0: 3, when: (w, e, p, d) => d > 50 ? 2.1 : 1,
    start(w, e, p, mv, ph) { const K = C.ripple, n = K.n[ph]; mv.t = K.wind + 0.55 + (n - 1) * K.every; for (let j = 0; j < n; j++) w.k2Later(e, K.wind + j * K.every, () => { const pl = w.player, a = Math.atan2(pl.y - e.y, pl.x - e.x), g0 = w.rng.int(1, K.col - K.gap - 1), ca = Math.cos(a), sa = Math.sin(a), hit = new Set(); w.emit({ t: 'mgSlam', x: e.x + ca * 22, y: e.y + sa * 14 }); w.emit({ t: 'shake', v: 6 });
      w.k2Obj({ kind: 'mgRipple', src: e, x: e.x, y: e.y, d: 26, nx: 0, t: K.len / K.spd + 0.1, tick(_, o) { o.d += K.spd * DT; for (let i = 0; i < K.col; i++) if (i < g0 || i >= g0 + K.gap) { const s = (i - (K.col - 1) / 2) * K.sp, x = e0.x + ca * o.d - sa * s, y = e0.y + sa * o.d + ca * s; if (o.d >= o.nx && !w.wallAt?.(x, y)) w.emit({ t: 'mgRise', x, y, i: (i * 3 + Math.round(o.d)) & 3 }); }
        if (o.d >= o.nx) { o.nx = o.d + 17; w.emit({ t: 'mgRoll', x: e0.x + ca * o.d, y: e0.y + sa * o.d }); } w.k2Hit(e, (b) => { if (hit.has(b)) return false; const dx = b.x - e0.x, dy = b.y - e0.y, u = dx * ca + dy * sa, s = -dx * sa + dy * ca, i = Math.round(s / K.sp + (K.col - 1) / 2); if (Math.abs(u - o.d) > 11 || i < 0 || i >= K.col || (i >= g0 && i < g0 + K.gap)) return false; hit.add(b); if (b === w.player) w.knockPlayer(b.x - ca * 20, b.y - sa * 20, K.push, { t: 0.2 }); return true; }, K.k, e0.x, e0.y); } }); const e0 = { x: e.x, y: e.y }; }); return K.wind; } },
  bloom: { cd: 19, cd0: 5, when: (w, e) => e.hp < e.maxHp * 0.95 ? 2 : 0.8,
    start(w, e, p, mv, ph) { const K = C.bloom, n = K.n[ph], a0 = w.rng.range(0, PI2); mv.t = K.wind + 0.8; w.k2Later(e, K.wind, () => { w.emit({ t: 'mgSeed', x: e.x, y: e.y }); for (let i = 0; i < n; i++) { const a = a0 + i * 2.4, d = 14 + Math.sqrt((i + 0.4) / n) * 94, s = w.k2Spot(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.72, 5); if (!s) continue; const at = K.open + i * 0.12; w.k2Obj({ kind: 'mgBloom', src: e, x: s.x, y: s.y, at, r: K.r, t: at + 0.5, i, tick(_, o) { if (o.dead) return; if (o.el > 0.3 && o.el < at && pd(w.player, o.x, o.y) < K.step) { o.dead = true; o.t = 0.7; w.emit({ t: 'mgTrample', x: o.x, y: o.y }); return; } if (o.el >= at) { w.k2Circle(e, o.x, o.y, K.r, K.k); w.emit({ t: 'mgPetals', x: o.x, y: o.y, r: K.r }); e.hp = Math.min(e.maxHp, e.hp + e.maxHp * K.heal); w.emit({ t: 'mgSap', x: o.x, y: o.y, id: e.id, tx: e.x, ty: e.y - 24 }); return false; } } }); } }); return K.wind; } },
  faces: { cd: 21, cd0: 4, when: (w) => (w.k2Objs || []).some((o) => o.kind === 'mgFace') ? 0 : 1.8,
    start(w, e, p, mv, ph) { const K = C.faces, n = K.n[ph]; mv.t = K.wind + 0.8; w.k2Later(e, K.wind, () => { for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, row = i >> 1, s = w.k2Spot(p.x + side * (K.d + row * 16), p.y + (n < 3 ? 0 : row ? 58 : -34), 12); if (!s) continue; w.emit({ t: 'mgQuake', x: s.x, y: s.y }); w.emit({ t: 'shake', v: 4 }); w.k2Obj({ kind: 'mgFace', src: e, x: s.x, y: s.y, dir: s.x < p.x ? 1 : -1, t: K.t, next: 0.9 + i * 0.5, op: 0, tick(_, o) { const pl = w.player; if (o.t < 0.5) { o.op = 0; return; } const q = o.next - o.el; if (o.op !== 2 && q < K.open) { if (!o.op) { o.op = 1; if (Math.abs(pl.x - o.x) > 6) o.dir = pl.x > o.x ? 1 : -1; w.emit({ t: 'mgGape', x: o.x, y: o.y }); } }
        if (q <= 0 && o.op === 1) { o.op = 2; const m = K.shots[ph], b = Math.atan2(pl.y - o.y, pl.x - (o.x + o.dir * 18)); for (let j = 0; j < m; j++) w.k2Shot(e, o.x + o.dir * 18, o.y - 4, b + (j - (m - 1) / 2) * 0.3, K.spd, { k: K.k, life: 1.9, rad: 6, hand: 'mgStone', j }); w.emit({ t: 'mgSpit', x: o.x + o.dir * 20, y: o.y - 24 }); } if (o.op === 2 && q < -0.35) { o.op = 0; o.next = o.el + K.every; } } }); } }); return K.wind; } },
};
export const MOSS_KIT = { gap: [0.9, 1.6], skills: SK };
export const joinMoss = (old) => joinKit('golem', MOSS_KIT, old, { share: 0.42, first: (w, e) => !!e.gk?.next || e.gk?.stuckT > 1.2 || (e.gk?.meleeT > 2 && (e.gk.cd.butt <= 0 || e.gk.cd.shell <= 0)) });
