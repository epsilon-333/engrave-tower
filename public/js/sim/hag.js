// 15층 늪 마녀 수장의 새 기술 여섯 (bogHag.ownKit = 'witch' · 2026-12-22 사용자: 스킬은 열다섯 개 이상 · 각기 다른 이펙트) — 먼저 있던 열은 sim/witch.js
//   가마솥(재료 개구리가 뛰어들 때마다 독이 튄다 · 개구리를 밟으면 막는다 · 끝에 끓어 넘친다) · 늪 악어(물결이 쫓아와 솟아 덥석 물고 잠긴다) · 저주 인형(인형에 바늘을 꽂으면 내 자리에 큰 바늘이 떨어진다 · 마지막에 한꺼번에 터진다)
//   빗자루(지팡이를 타고 날아가며 약병을 떨군다) · 독버섯 고리(돋아나 차례로 터진다 · 한쪽은 비어 있다) · 파리지옥(가까이 가면 덥석 · 2단계부터 씨를 뱉는다)
// 그림은 render/hagfx.js ('hg…' 사건 · k2Objs 의 hg 물건)
import { DT, GROUND_RY } from './world.js';
import { joinKit, k2ang } from './kit2.js';

export const HAG = {
  cauldron: { wind: 0.7, t: 5.2, frogs: [3, 4, 5], from: 104, hop: 26, ht: 0.38, rest: 0.22, step: 13, lobs: 3, r: 19, k: 0.8, end: 0.8, er: 54, ek: 1.4 },
  croc: { wind: 0.5, n: [1, 2, 3], chase: 1.25, spd: 112, lock: 0.42, out: 0.95, len: 62, w: 34, k: 1.5, push: 60 },
  doll: { wind: 0.7, n: [3, 4, 6], every: 0.5, tele: 0.62, r: 17, k: 1.0, end: 0.75, er: 30, ek: 0.9 },
  broom: { wind: 0.7, spd: 235, n: [1, 2, 3], every: 0.13, fall: 0.42, r: 20, k: 0.85, pool: 4, h: 30 },
  mush: { wind: 0.7, n: 10, gap: 2, R: 72, grow: 0.75, every: 0.1, r: 25, k: 0.95, inner: [0, 4, 5], iR: 33 },
  trap: { wind: 0.6, n: [2, 3, 4], t: 9, see: 50, open: 0.42, bite: 0.5, cd: 1.5, reach: 34, r: 19, k: 1.1, stun: 0.35, seed: 2.3, sk: 0.6 },
};
const C = HAG, PI2 = Math.PI * 2;
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const show = (w, mv, k, fps, loop) => { mv.show = k; mv.showAt = w.t; mv.showFps = fps; mv.showLoop = loop; };
const only = (w) => (q) => q === w.player;
// 포물선으로 떨어지는 독 (약병 · 넘친 독)
const lob = (w, e, fx, fy, x, y, t, r, k, o = {}) => w.k2Obj({ kind: 'hgLob', src: e, x, y, fx, fy, r, max: t, t, ...o, tick(_, q) { if (q.t <= DT * 1.01) { w.k2Circle(e, q.x, q.y, r, k, 'poison'); w.emit({ t: 'hgSplash', x: q.x, y: q.y, r, glass: q.pot }); if (o.pool) (w.ooze ||= []).push({ x: q.x, y: q.y, r: r * 0.8, t: o.pool, max: o.pool, tick: 0, atk: e.atk }); return false; } } });

const SK = {
  cauldron: { cd: 20, cd0: 3, when: () => 2,
    start(w, e, p, mv, ph) { const K = C.cauldron, s = w.k2Spot(e.x + (p.x - e.x) * 0.5, e.y + (p.y - e.y) * 0.5 - 10, 10) || e; mv.t = K.wind + 1.1; show(w, mv, 'stir', 9, [0, 8]);
      w.k2Later(e, 0.25, () => { const pot = w.k2Obj({ kind: 'hgCauldron', src: e, x: s.x, y: s.y, t: K.t + K.end + 0.5, boil: K.t, tick(_, o) { if (!o.dn && o.el > 0.4) { o.dn = true; w.emit({ t: 'hgThud', x: o.x, y: o.y, r: 24 }); w.emit({ t: 'shake', v: 5 }); } if (!o.w2 && o.el > K.t) { o.w2 = true; w.emit({ t: 'telegraphCircle', x: o.x, y: o.y, r: K.er, dur: K.end }); } if (o.w2 && !o.bang && o.el > K.t + K.end) { o.bang = true; w.k2Circle(e, o.x, o.y, K.er, K.ek, 'poison'); w.emit({ t: 'hgBoil', x: o.x, y: o.y, r: K.er }); w.emit({ t: 'shake', v: 9 }); return false; } } });
        const n = K.frogs[ph], a0 = w.rng.range(0, PI2); for (let i = 0; i < n; i++) w.k2Later(e, 0.5 + i * 0.35, () => { const a = a0 + i / n * PI2, q = w.k2Spot(s.x + Math.cos(a) * K.from, s.y + Math.sin(a) * K.from * 0.75, 6); if (!q) return; w.emit({ t: 'hgHopIn', x: q.x, y: q.y }); w.k2Obj({ kind: 'hgFrog', src: e, x: q.x, y: q.y, sx: q.x, sy: q.y, tx: q.x, ty: q.y, z: 0, u: 1, t: 12, i, tick(_, o) { if (pot.bang || pot.t <= 0) { o.t = Math.min(o.t, 0.15); return; } const pl = w.player; if (o.z < 9 && !o.in && pd(pl, o.x, o.y) < K.step) { w.emit({ t: 'hgSquash', x: o.x, y: o.y }); return false; } o.u += DT / K.ht;
          if (o.u < 1) { o.x = o.sx + (o.tx - o.sx) * o.u; o.y = o.sy + (o.ty - o.sy) * o.u; o.z = Math.sin(o.u * Math.PI) * (o.in ? 40 : 15) + (o.in ? o.u * 26 : 0); return; }
          if (o.in) { w.emit({ t: 'hgGulp', x: s.x, y: s.y }); pot.hot = pot.el; for (let j = 0; j < K.lobs + ph; j++) { const g = j ? { x: s.x + Math.cos(j * 2.4 + i) * w.rng.range(40, 90), y: s.y + Math.sin(j * 2.4 + i) * w.rng.range(28, 62) } : ahead(w, 0.5); lob(w, e, s.x, s.y - 30, g.x, g.y, 0.7 + j * 0.07, K.r, K.k); } return false; }
          o.z = 0; if (o.u < 1 + K.rest / K.ht) return; const d = pd(s, o.x, o.y), b = Math.atan2(s.y - o.y, s.x - o.x); o.dir = Math.cos(b) >= 0 ? 1 : -1; o.u = 0; o.sx = o.x; o.sy = o.y; if (d < 34) { o.in = true; o.tx = s.x; o.ty = s.y; } else { o.tx = o.x + Math.cos(b) * K.hop; o.ty = o.y + Math.sin(b) * K.hop; } w.emit({ t: 'hgHop', x: o.x, y: o.y }); } }); }); }); return K.wind; } },
  croc: { cd: 13, cd0: 2, when: (w, e, p, d) => d > 40 ? 2.2 : 1.2,
    start(w, e, p, mv, ph) { const K = C.croc, n = K.n[ph]; mv.t = K.wind + 0.6; w.emit({ t: 'witchCast', id: e.id, dur: K.wind }); for (let i = 0; i < n; i++) w.k2Later(e, K.wind + i * 0.85, () => { const a = w.rng.range(0, PI2), q = i ? w.k2Spot(p.x + Math.cos(a) * 95, p.y + Math.sin(a) * 65, 6) || e : e; w.k2Obj({ kind: 'hgCroc', src: e, x: q.x, y: q.y, t: K.chase + K.lock + K.out, st: 0, len: K.len, w: K.w, wk: 0, dir: 1, tick(_, o) { const pl = w.player;
        if (o.st === 0) { const side = o.side ??= (o.x <= pl.x ? 1 : -1), tx = pl.x - side * 26, ty = pl.y, d = Math.hypot(tx - o.x, ty - o.y), s = K.spd * (1 + ph * 0.12) * DT; if (d > 2) { o.x += (tx - o.x) / d * Math.min(d, s); o.y += (ty - o.y) / d * Math.min(d, s); } o.dir = side; if ((o.wk -= DT) <= 0) { o.wk = 0.09; w.emit({ t: 'hgWake', x: o.x, y: o.y }); } if (o.el >= K.chase) { o.st = 1; w.emit({ t: 'hgRumble', x: o.x + o.dir * 24, y: o.y }); } }
        else if (o.st === 1) { if (o.el >= K.chase + K.lock) { o.st = 2; o.at = o.el; w.emit({ t: 'hgBreach', x: o.x, y: o.y, d: o.dir }); w.emit({ t: 'shake', v: 8 }); } }
        else if (!o.hit && o.el - o.at > 0.2) { o.hit = true; w.emit({ t: 'hgSnap', x: o.x + o.dir * 46, y: o.y - 24 }); if (w.k2Seg(e, o.x - o.dir * 14, o.y, o.x + o.dir * K.len, o.y, K.w, K.k, 'bleed')) w.knockPlayer(o.x - o.dir * 30, o.y, K.push, { t: 0.25 }); }
        else if (!o.sunk && o.el - o.at > 0.72) { o.sunk = true; w.emit({ t: 'hgSink', x: o.x, y: o.y }); } } }); }); return K.wind; } },
  doll: { cd: 15, cd0: 3, when: () => 1.9,
    start(w, e, p, mv, ph) { const K = C.doll, n = K.n[ph], L = []; mv.t = K.wind + n * K.every + K.end + 0.3; w.k2Obj({ kind: 'hgDoll', src: e, id: e.id, x: e.x + e.dir * 27, y: e.y + 3, t: K.wind + n * K.every + K.end + 0.25, n: 0, tick(_, o) { if (e.mv !== mv) return false; o.x = e.x + e.dir * 27; o.y = e.y + 3; } , ref: (mv.D = {}) }); const D = w.k2Objs[w.k2Objs.length - 1];
      for (let i = 0; i < n; i++) w.k2Later(e, K.wind + i * K.every, () => { if (e.mv !== mv) return; show(w, mv, 'stab', 11); mv.showAt = w.t - 2 / 11; D.n = i + 1; D.jab = D.el; w.emit({ t: 'hgJab', x: D.x, y: D.y - 34 }); const q = i % 3 === 2 ? { x: w.player.x, y: w.player.y } : ahead(w, K.tele * 0.8), s = w.k2Spot(q.x, q.y, 3) || q; const N = w.k2Obj({ kind: 'hgNeedle', src: e, x: s.x, y: s.y, r: K.r, tele: K.tele, t: 12, tick(_, o) { if (!o.dn && o.el >= K.tele) { o.dn = true; w.k2Circle(e, o.x, o.y, K.r, K.k, 'bleed'); w.emit({ t: 'hgStick', x: o.x, y: o.y }); w.emit({ t: 'shake', v: 4 }); } if (o.pop && o.el >= o.pop) { w.k2Circle(e, o.x, o.y, K.er, K.ek, 'curse'); w.emit({ t: 'hgCurse', x: o.x, y: o.y, r: K.er }); return false; } if (e.mv !== mv && !o.pop) o.t = Math.min(o.t, 0.3); } }); L.push(N); });
      w.k2Later(e, K.wind + n * K.every + 0.12, () => { if (e.mv !== mv) return; w.emit({ t: 'hgTwist', x: D.x, y: D.y - 30 }); D.tw = true; L.forEach((o, i) => { o.pop = o.el + K.end + i * 0.05; w.emit({ t: 'telegraphCircle', x: o.x, y: o.y, r: K.er, dur: K.end + i * 0.05 }); }); }); mv.t += 0.2; return K.wind; } },
  broom: { cd: 17, cd0: 4, when: (w, e, p, d) => d < 70 ? 2.4 : 1.7, hide: 1,
    start(w, e, p, mv, ph) { mv.t = 9.5; mv.n = 0; mv.st = 0; mv.z = 0; w.emit({ t: 'witchCast', id: e.id, dur: C.broom.wind }); return C.broom.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.broom; if (el < K.wind) { e.jumpH = Math.max(0, (el / K.wind - 0.6) / 0.4) * K.h; return true; } const pl = w.player;
      if (!mv.on) { mv.on = true; show(w, mv, 'broom', 9, [2, 6]); mv.drop = 0; mv.go = true; }
      if (mv.go) { mv.go = false; const q = ahead(w, 0.4), a = Math.atan2(q.y - e.y, q.x - e.x), s = w.k2Spot(q.x + Math.cos(a) * 105, q.y + Math.sin(a) * 70, 10) || w.k2Spot(q.x + Math.cos(a) * 40, q.y + Math.sin(a) * 28, 10) || { x: q.x, y: q.y }; mv.sx = e.x; mv.sy = e.y; mv.tx = s.x; mv.ty = s.y; mv.u = 0; mv.D = Math.max(40, Math.hypot(s.x - e.x, s.y - e.y)); e.dir = s.x >= e.x ? 1 : -1; w.emit({ t: 'hgWhoosh', x: e.x, y: e.y }); }
      mv.u += K.spd * (1 + ph * 0.1) * DT / mv.D; const u = Math.min(1, mv.u), dn = mv.n + 1 >= K.n[ph]; e.x = mv.sx + (mv.tx - mv.sx) * u; e.y = mv.sy + (mv.ty - mv.sy) * u; e.jumpH = K.h * (dn ? Math.min(1, (1 - u) * 4) : 1) + Math.sin(w.t * 7) * 2; w.emit({ t: 'hgTrail', x: e.x - e.dir * 22, y: e.y - e.jumpH - 8 });
      if ((mv.drop -= DT) <= 0 && u < 0.95) { mv.drop = K.every; if (!w.wallAt?.(e.x, e.y)) lob(w, e, e.x, e.y - e.jumpH - 6, e.x + e.dir * 10, e.y + w.rng.range(-9, 9), K.fall, K.r, K.k, { pot: true, flat: true, pool: K.pool }); }
      if (u >= 1) { if (dn) { e.jumpH = 0; w.emit({ t: 'hgThud', x: e.x, y: e.y, r: 14 }); return false; } mv.n++; mv.go = true; } return true; } },
  mush: { cd: 14, cd0: 3, when: () => 1.9,
    start(w, e, p, mv, ph) { const K = C.mush; mv.t = K.wind + 0.5; w.emit({ t: 'witchCast', id: e.id, dur: K.wind, big: true }); w.k2Later(e, K.wind, () => { const pl = w.player, a0 = w.rng.range(0, PI2), cx = pl.x, cy = pl.y; const put = (x, y, at) => { if (w.wallAt?.(x, y)) return; w.k2Obj({ kind: 'hgMush', src: e, x, y, at, r: K.r, t: at + 0.05, tick(_, o) { if (o.el >= o.at) { w.k2Circle(e, x, y, K.r, K.k, 'poison'); w.emit({ t: 'hgSpore', x, y, r: K.r }); return false; } } }); };
      for (let i = 0; i < K.n - K.gap; i++) { const a = a0 + i / K.n * PI2; put(cx + Math.cos(a) * K.R, cy + Math.sin(a) * K.R * 0.75, K.grow + 0.35 + i * K.every); } const m = K.inner[ph]; for (let i = 0; i < m; i++) { const a = a0 + i / m * PI2; put(cx + Math.cos(a) * K.iR, cy + Math.sin(a) * K.iR * 0.75, K.grow + 0.45 + (K.n - K.gap) * K.every + i * 0.05); } put(cx, cy, K.grow + 0.5 + (K.n - K.gap) * K.every + m * 0.06); w.emit({ t: 'hgSprout', x: cx, y: cy }); }); return K.wind; } },
  trap: { cd: 18, cd0: 4, when: (w) => (w.k2Objs || []).some((o) => o.kind === 'hgTrap') ? 0 : 1.8,
    start(w, e, p, mv, ph) { const K = C.trap, n = K.n[ph], a0 = w.rng.range(0, PI2); mv.t = K.wind + 0.45; w.emit({ t: 'witchCast', id: e.id, dur: K.wind }); w.k2Later(e, K.wind, () => { for (let i = 0; i < n; i++) { const a = a0 + i / n * PI2, d = w.rng.range(56, 84), s = w.k2Spot(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.8, 8); if (!s) continue; w.emit({ t: 'hgThud', x: s.x, y: s.y, r: 12 }); w.k2Obj({ kind: 'hgTrap', src: e, x: s.x, y: s.y, t: K.t, st: 0, z: 0, cd: 0.7, sd: 1 + i * 0.6, dir: s.x < p.x ? 1 : -1, tick(_, o) { const pl = w.player; o.z += DT; o.cd -= DT; o.sd -= DT; if (o.t < 0.4) return;
        if (o.st === 0) { const d = pd(pl, o.x, o.y); if (Math.abs(pl.x - o.x) > 4) o.dir = pl.x > o.x ? 1 : -1; if (d < K.see && o.cd <= 0) { o.st = 1; o.z = 0; w.emit({ t: 'hgHiss', x: o.x, y: o.y }); } else if (ph && o.sd <= 0 && d < 200) { o.sd = K.seed; o.spit = o.el; const b = Math.atan2(pl.y - o.y + 0, pl.x - o.x); w.k2Shot(e, o.x + o.dir * 14, o.y - 8, b, 125, { k: K.sk, life: 1.7, rad: 5, status: 'poison', hand: 'hgSeed' }); w.emit({ t: 'hgSpit', x: o.x + o.dir * 14, y: o.y - 36 }); } }
        else if (o.st === 1 && o.z >= K.open) { o.st = 2; o.z = 0; w.emit({ t: 'hgSnap', x: o.x + o.dir * K.reach, y: o.y - 16 }); if (w.k2Circle(e, o.x + o.dir * K.reach, o.y, K.r, K.k, 'poison')) w.ccPlayer({ stun: K.stun }); }
        else if (o.st === 2 && o.z >= K.bite) { o.st = 0; o.z = 0; o.cd = K.cd; } } }); } }); return K.wind; } },
};
export const HAG_KIT = { gap: [0.55, 1.0], skills: SK };
export const joinHag = (old) => joinKit('witch', HAG_KIT, old, { share: 0.45, first: (w, e, p, d) => e.wk.closeT > 1 && e.wk.cd.wave <= 0 });
