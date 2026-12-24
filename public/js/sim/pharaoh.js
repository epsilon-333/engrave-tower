// 90층 주인 파라오 (starReader.ownKit = 'pha' · 2026-12-24 다시 씀 · 사용자: 80층대 사막의 주인 · 미라 · 저주): 그림글자가 켜진 차례로 온다
//   한가운데에 느긋하게 떠서 손짓만 한다. 바닥 · 허공에 새긴 글자가 하나씩 켜지고 → 켜진 차례 그대로 무덤의 것이 온다 → 차례를 읽고 먼저 끝난 자리로 들어간다
//   도리깨 세 갈래(켜진 줄부터 · 다음엔 그 사이) · 그림글자(허공에 쓴 매 · 해 · 뱀 · 물결이 쓴 차례로 살아난다) · 오벨리스크(켜진 것부터 쓰러진다) · 피라미드(모서리로 금 → 옆구리가 안전)
//   라의 눈(글자가 나를 쫓아 길을 내고 · 빛이 그 길을 따라온다) · 태양의 저주(머리 위 해가 다 꺼지면 떨어진다) · 미라의 관(열리기 전에 부순다 · 저주로도 부서진다) · 관 가두기(등 뒤에서 붕대로 끌어당긴다)
//   금날개(밀어내고 깃을 차례로) · 2단계~ 태양의 배 · 3단계 가면의 시선(쬐면 금으로 굳는다 → 다 뿜으면 주저앉는다)
//   큰 부름 뒤에는 왕좌에 앉아 턱을 괸다 = 빈틈 (sim/flow.js FLOW.pha)
// 그림 tools/boss_pharaoh.py · fx_pharaoh.py · 이펙트 render/pharaohfx.js ('np…' 사건 · k2Objs 의 np 물건) · 방 render/tomb.js
import { DT } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const PHARAOH = {
  flail: { wind: 0.66, every: 0.13, back: 0.4, n: [2, 3, 4], sp: 0.4, from: 26, len: 166, w: 21, k: 1.2 },
  glyph: { wind: 0.36, write: 0.17, hold: 0.28, n: [4, 5, 6], every: [0.42, 0.38, 0.34], hawk: { spd: 285, k: 0.95 }, sun: { fly: 0.7, r: 33, k: 1.3 }, asp: { spd: [112, 120, 128], turn: 2.1, t: 2.7, k: 0.8 }, wave: { spd: 140, half: 38, t: 1.8, k: 0.9 } },
  obel: { wind: 0.56, n: [4, 5, 6], up: 0.3, hold: 0.46, fall: 0.18, every: [0.32, 0.28, 0.25], gap: 25, out: 62, len: 108, w: 23, k: 1.6, r: 13, rk: 0.8 },
  pyra: { wind: 0.56, n: [1, 2, 3], every: 0.68, fall: 0.78, r: 41, k: 1.9, wait: 0.22, run: 0.2, arm: 142, aw: 18, ak: 1.0 },
  ray: { wind: 0.62, t: [2.6, 3, 3.4], lead: 0.5, spd: [116, 124, 132], turn: 2.5, far: 104, r: 20, k: 0.95, burn: 2.1, bk: 0.5, free: 1.1 },
  curse: { wind: 0.42, t: 2.1, again: 1.2, drop: 0.4, r: 47, k: 1.9 },
  mummy: { wind: 0.66, n: [2, 3, 3], wait: 1.1, every: 0.45, far: 92, r: 15, k: 0.8, hits: 3, hp: 0.012 },
  coffin: { wind: 0.44, far: 50, up: 0.22, pull: 1.15, f: [60, 65, 70], r: 15, lock: 0.75, k: 0.5, bk: 1.1, out: 84 },
  wing: { wind: 0.46, lock: 0.12, r: 86, arc: 2.7, k: 0.9, to: 128, n: [7, 9, 11], spread: 2.3, every: 0.045, spd: 240, fk: 0.7 },
  boat: { wind: 0.8, t: 4.2, R: 250, every: 0.19, amp: 38, wave: 176, r: 29, fall: 0.62, k: 1.4, again: 1.5 },
  gaze: { wind: 0.9, t: 4.2, len: 250, arc: 0.6, turn: 0.95, full: 0.6, k: 1.7, stun: 0.9, daze: 3 },
};
const C = PHARAOH, G = 0.62, PI2 = Math.PI * 2; // G = GROUND_RY (서로 부르는 파일이라 처음에 읽지 못한다)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / G); // 땅에서 잰 거리
const gA = (a) => Math.atan2(Math.sin(a) / G, Math.cos(a)); // 화면의 각 → 땅의 각
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const shove = (w, dx, dy) => { const pl = w.player; if (!w.blocked(pl.x + dx, pl.y, pl.r || 5)) pl.x += dx; if (!w.blocked(pl.x, pl.y + dy, pl.r || 5)) pl.y += dy; };
const only = (w) => (q) => q === w.player;
const show = (w, mv, k, fps = 11, loop = null, from = 0) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; };
const face = (e, mv) => { e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; };
const free = (p) => !p.held && !p.flung && !p.down && !p.leap && !(p.airT > 0);
const shuffle = (w, L) => { for (let i = L.length - 1; i > 0; i--) { const j = w.rng.int(0, i); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const has = (w, k) => (w.k2Objs || []).some((o) => o.kind === k && o.t > 0);
const did = (e, k) => { (e.phaDid ||= {})[k] = true; };

/** 저주가 터지거나 때려 부순 관은 미라를 내놓지 못한다 */
const crack = (w, o) => { if (o.broke || o.out) return; o.broke = true; o.t = 0; w.emit({ t: 'npSarcBreak', x: o.x, y: o.y }); w.emit({ t: 'shake', v: 4 }); };

const SK = {
  // 도리깨: 바닥 글자가 한 줄씩 켜지고 → 세 갈래 구슬 줄이 켜진 차례로 내리친다 → 다음은 그 사이로 되짚어 (방금 끝난 줄로 들어간다)
  flail: { cd: 3.6, cd0: 0.3, when: (w, e, p) => (pd(p, e.x, e.y) < 174 ? 3 : 0),
    start(w, e, p, mv, ph) { mv.t = 30; mv.turn = true; mv.j = 0; mv.n = C.flail.n[ph]; mv.sg = w.rng.chance(0.5) ? 1 : -1; SK.flail.lay(w, e, mv, 0, C.flail.wind); return C.flail.wind; },
    lay(w, e, mv, el, T) { const K = C.flail, odd = mv.j % 2; if (!odd) { const q = ahead(w, T * 0.55); mv.ang = k2ang(e, q); mv.th = gA(mv.ang); face(e, mv); }
      mv.L = (odd ? [0.5, -0.5] : [-1, 0, 1]).map((v) => mv.th + v * K.sp * mv.sg); mv.i = 0; mv.g = 0; mv.at = el + T;
      mv.L.forEach((a, i) => w.k2Obj({ kind: 'npLane', src: e, x: e.x, y: e.y, a, r0: K.from, r1: K.len, lit: T * (0.12 + 0.5 * i / mv.L.length), hit: T + i * K.every, sd: mv.j * 3 + i, t: T + i * K.every + 0.42, tick: (_, o) => e.mv === mv || o.el > o.hit })); },
    tick(w, e, p, mv, el) { const K = C.flail, n = mv.L.length;
      while (mv.g < n && el >= mv.at + mv.g * K.every - 0.1) { const a = mv.L[mv.g++]; w.emit({ t: 'npSwing', id: e.id, x: e.x, y: e.y, tx: e.x + Math.cos(a) * K.len, ty: e.y + Math.sin(a) * K.len * G }); }
      while (mv.i < n && el >= mv.at + mv.i * K.every) { const a = mv.L[mv.i++], c = Math.cos(a), s = Math.sin(a) * G; if (w.k2Seg(e, e.x + c * 10, e.y + s * 10, e.x + c * K.len, e.y + s * K.len, K.w, K.k, null, { capK: 0.75 })) mv.won = true; w.emit({ t: 'npBeads', x: e.x, y: e.y, a, r0: K.from, r1: K.len }); w.emit({ t: 'shake', v: 4 }); }
      if (mv.i < n) return true; const end = mv.at + (n - 1) * K.every; if (mv.j + 1 >= mv.n) return el < end + 0.3;
      if (el < end + 0.05) return true; mv.j++; SK.flail.lay(w, e, mv, el, K.back); show(w, mv, 'flail', 3.2 / K.back, null, 0.8); return true; } },

  // 그림글자: 손가락으로 허공에 쓴 것이 쓴 차례로 살아난다 — 매는 곧장 · 해는 내 자리에 떨어지고 · 뱀은 기어 쫓고 · 물결은 넓게 밀려온다
  glyph: { cd: 5.2, cd0: 1, when: (w, e, p, d) => (d > 58 ? 2.5 : 1),
    start(w, e, p, mv, ph) { const n = C.glyph.n[ph], P = [['hawk', 'sun'], ['hawk', 'sun', 'asp'], ['hawk', 'sun', 'asp', 'wave']][ph], S = shuffle(w, [...P]); while (S.length < n) { const k = S.length % 2 ? 'hawk' : w.rng.chance(0.6) ? 'sun' : P[w.rng.int(0, P.length - 1)]; S.push(k); } mv.S = S.slice(0, n); mv.O = []; mv.ds = Math.cos(mv.ang) >= 0 ? 1 : -1; mv.n = n; mv.t = 30; mv.turn = true; mv.j = 0; return C.glyph.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.glyph; if (e.windT > 0) return true; const t0 = K.wind + mv.n * K.write + K.hold, ev = K.every[ph];
      while (mv.O.length < mv.n && el >= K.wind + mv.O.length * K.write) { const i = mv.O.length, u = i / (mv.n - 1) - 0.5, ox = u * (16 * mv.n + 10) * mv.ds, z = 82 - u * u * 120; mv.O.push(w.k2Obj({ kind: 'npSign', src: e, k: mv.S[i], i, ox, z, x: e.x + ox, y: e.y - 1, go: t0 + i * ev - (K.wind + i * K.write), t: 30, tick(_, o) { if (e.mv !== mv && !o.live) { o.t = Math.min(o.t, 0.2); return; } o.x = e.x + ox; o.y = e.y - 1; } })); w.emit({ t: 'npWrite', x: e.x + ox, y: e.y - z, i }); }
      if (!mv.on) { mv.on = true; show(w, mv, 'glyph', 4 / (mv.n * K.write), null, 2); } if (mv.O.length >= mv.n && !mv.held && el >= K.wind + mv.n * K.write) { mv.held = true; show(w, mv, 'glyph', 0.001, null, 5); }
      while (mv.j < mv.n && el >= t0 + mv.j * ev) { const o = mv.O[mv.j++]; o.live = true; o.t = 0; SK.glyph.live(w, e, o, ph); if (mv.j === 1) show(w, mv, 'glyph', 9, [6, 8]); mv.ang = k2ang(e, p); face(e, mv); }
      return el < t0 + (mv.n - 1) * ev + 0.28; },
    live(w, e, o, ph) { const K = C.glyph, pl = w.player, x = o.x, y = o.y; w.emit({ t: 'npLive', k: o.k, x, y: y - o.z });
      if (o.k === 'hawk') { const q = ahead(w, 0.3 * w.rng.range(0.4, 1)), a = Math.atan2(q.y - y, q.x - x); w.k2Shot(e, x, y, a, K.hawk.spd, { k: K.hawk.k, capK: 0.7, life: 1.5, rad: 6, z0: o.z, hand: 'npHawk', onEnd: (pr) => w.emit({ t: 'npShed', k: 'hawk', x: pr.x, y: pr.y }) }); return; }
      if (o.k === 'sun') { const q = ahead(w, 0.45), S = K.sun; w.k2Obj({ kind: 'npSun', src: e, x: q.x, y: q.y, x0: x, y0: y, z0: o.z, r: S.r, fly: S.fly, t: S.fly + 0.1, tick(_, z) { if (z.done || z.el < S.fly) return; z.done = true; w.k2Circle(e, z.x, z.y, S.r, S.k, 'burn', { capK: 0.85 }); w.emit({ t: 'npSunHit', x: z.x, y: z.y, r: S.r }); } }); return; }
      if (o.k === 'asp') { const A = K.asp; w.k2Obj({ kind: 'npAsp', src: e, x, y, z0: o.z, a: k2ang({ x, y }, pl), T: [[x, y]], cd: 0, sd: w.rng.range(0, 6), t: A.t + 0.4, tick(_, z) { const el = z.el || 0; if (el < 0.22) return; if (z.t > 0.4) { const da = wrap(k2ang(z, pl) - z.a); z.a += clamp(da, -A.turn * DT, A.turn * DT); const b = z.a + Math.sin(el * 7 + z.sd) * 0.55, nx = z.x + Math.cos(b) * A.spd[ph] * DT, ny = z.y + Math.sin(b) * A.spd[ph] * DT * 0.85; if (w.wallAt?.(nx, ny)) z.a += Math.PI * 0.7; else { z.x = nx; z.y = ny; } const L = z.T[z.T.length - 1]; if (Math.hypot(L[0] - z.x, L[1] - z.y) > 1.6) z.T.push([z.x, z.y]); if (z.T.length > 34) z.T.shift(); }
          z.cd -= DT; if (z.cd <= 0 && z.t > 0.35) for (let i = z.T.length - 1; i >= 0; i -= 4) if (pd(pl, z.T[i][0], z.T[i][1]) < (i > z.T.length - 6 ? 10 : 7)) { z.cd = 0.8; if (w.k2Hit(e, only(w), A.k, z.T[i][0], z.T[i][1], 'poison', { capK: 0.55 })) z.t = Math.min(z.t, 0.9); break; } } }); return; }
      const W = K.wave, a = k2ang({ x, y }, ahead(w, 0.2)); w.k2Obj({ kind: 'npWave', src: e, x, y, a, half: W.half, t: W.t, z0: o.z, tick(_, z) { const el = z.el || 0; if (el < 0.16) return; z.x += Math.cos(a) * W.spd * DT; z.y += Math.sin(a) * W.spd * DT; if (w.wallAt?.(z.x, z.y)) { z.t = Math.min(z.t, 0.18); return; } const dx = pl.x - z.x, dy = pl.y - z.y, f = dx * Math.cos(a) + dy * Math.sin(a), s = -dx * Math.sin(a) + dy * Math.cos(a); if (!z.hit && z.t > 0.18 && Math.abs(f) < 8 && Math.abs(s) < W.half + 3) { z.hit = true; if (w.k2Hit(e, only(w), W.k, z.x, z.y, null, { capK: 0.7 })) w.knockPlayer(pl.x - Math.cos(a) * 10, pl.y - Math.sin(a) * 10, 42); } } }); } },

  // 오벨리스크: 내 양옆에 줄지어 솟고 → 글자가 켜진 것부터 안쪽으로 쓰러진다 (이미 쓰러진 줄로 들어간다)
  obel: { cd: 7.6, cd0: 1.2, when: () => 2.2,
    start(w, e, p, mv) { mv.t = 30; mv.turn = true; return C.obel.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.obel, n = K.n[ph]; if (e.windT > 0) { mv.ang = k2ang(e, p); face(e, mv); return true; }
      if (!mv.on) { mv.on = true; const q = { x: p.x, y: p.y }, fl = w.rng.chance(0.5) ? 1 : 0, R = [...Array(n).keys()].map((j) => ({ j, y: q.y + (j - (n - 1) / 2) * K.gap, s: (j + fl) % 2 ? 1 : -1 })), near = [...R].sort((a, b) => Math.abs(a.y - q.y) - Math.abs(b.y - q.y)), O = [near[0], ...shuffle(w, near.slice(1))]; w.emit({ t: 'npStamp', x: e.x + e.dir * 12, y: e.y + 4 }); w.emit({ t: 'shake', v: 5 });
        O.forEach((r, i) => { let x = q.x + r.s * K.out, s = r.s; if (w.wallAt?.(x, r.y)) { x = q.x - r.s * K.out; s = -r.s; if (w.wallAt?.(x, r.y)) return; } const lit = K.up + 0.06 + i * K.every[ph], fa = lit + K.hold;
          w.k2Obj({ kind: 'npObe', src: e, x, y: r.y, dir: -s, i, up: K.up, lit, fa, ft: K.fall, len: K.len, w: K.w, t: fa + K.fall + 1.1, tick(_, o) { if (!o.rose && o.el >= K.up * 0.5) { o.rose = true; w.k2Circle(e, x, r.y, K.r, K.rk, null, { capK: 0.5 }); w.emit({ t: 'npRise', x, y: r.y, r: 13 }); } if (!o.lt && o.el >= lit) { o.lt = true; w.emit({ t: 'npLit', x, y: r.y, i }); } if (!o.done && o.el >= fa + K.fall) { o.done = true; w.k2Seg(e, x, r.y, x + o.dir * K.len, r.y, K.w, K.k); w.emit({ t: 'npObeHit', x, y: r.y, dir: o.dir, len: K.len }); w.emit({ t: 'shake', v: 7 }); } } }); }); }
      return el < K.wind + K.up + n * K.every[ph] + 0.1; } },

  // 피라미드: 네모난 그늘이 커지며 떨어지고 → 네 모서리로 글자가 켜진 대로 금이 달린다 (모서리 사이 옆구리에 선다)
  pyra: { cd: 8.2, cd0: 1.8, when: () => 2.1,
    start(w, e, p, mv, ph) { mv.t = 30; mv.turn = true; mv.i = 0; mv.n = C.pyra.n[ph]; mv.rt = w.rng.int(0, 1); return C.pyra.wind; },
    tick(w, e, p, mv, el) { const K = C.pyra; if (e.windT > 0) { mv.ang = k2ang(e, p); face(e, mv); return true; }
      while (mv.i < mv.n && el >= K.wind + mv.i * K.every) { const q = ahead(w, 0.42), rt = (mv.rt + mv.i) % 2, i = mv.i++; if (i) show(w, mv, 'pyra', 10, null, 1);
        const inn = (z) => { const X = Math.abs(z.x - q.x), Y = Math.abs(z.y - q.y) / G, r = K.r + (z.r || 5); return rt ? Math.max(X, Y) < r * 0.74 : X + Y < r * 1.06; };
        w.k2Obj({ kind: 'npPyr', src: e, x: q.x, y: q.y, r: K.r, rt, fall: K.fall, cut: K.fall + K.wait, run: K.run, arm: K.arm, t: K.fall + 1.55, tick(_, o) { const el = o.el || 0; if (!o.hit && el >= K.fall) { o.hit = true; w.k2Hit(e, inn, K.k, q.x, q.y); w.emit({ t: 'npPyrHit', x: q.x, y: q.y, r: K.r, rt }); w.emit({ t: 'shake', v: 11 }); }
          if (el < o.cut || el > o.cut + K.run + DT) return; if (!o.go) { o.go = true; w.emit({ t: 'npCrack', x: q.x, y: q.y, r: K.r, rt, len: K.arm }); w.emit({ t: 'shake', v: 6 }); } const d0 = o.d ?? K.r * 0.8, d1 = o.d = K.r * 0.8 + (K.arm - K.r * 0.8) * Math.min(1, (el - o.cut) / K.run); if (!o.bit) for (let j = 0; j < 4; j++) { const a = rt * Math.PI / 4 + j * Math.PI / 2, c = Math.cos(a), s = Math.sin(a) * G; if (w.k2Seg(e, q.x + c * d0, q.y + s * d0, q.x + c * d1, q.y + s * d1, K.aw, K.ak, 'burn', { capK: 0.65 })) { o.bit = true; break; } } } }); }
      return el < K.wind + (mv.n - 1) * K.every + 0.4; } },

  // 라의 눈: 글자가 나를 쫓아오며 길을 내고 → 하늘의 눈이 그 길을 그대로 태우며 따라온다 (켜진 길에서 나온다 · 녹은 모래가 잠깐 남는다)
  ray: { cd: 10, cd0: 2.4, when: () => 1.9,
    start(w, e, p, mv, ph) { const K = C.ray; mv.t = K.wind + K.free; for (let j = 0; j <= (ph > 1 ? 1 : 0); j++) { const a0 = k2ang(e, p) + (j ? Math.PI : w.rng.range(-0.8, 0.8)), s = { x: p.x + Math.cos(a0) * K.far, y: p.y + Math.sin(a0) * K.far * 0.8 }, q = w.k2Spot(s.x, s.y, 8) || { x: p.x, y: p.y };
        w.k2Obj({ kind: 'npRay', src: e, x: q.x, y: q.y, hx: q.x, hy: q.y, ha: k2ang(q, p) + (j ? -0.5 : 0.5), P: [[q.x, q.y, 0]], i: 0, j, wind: K.wind, T: K.wind + K.t[ph], cd: 0, bd: 0, burn: K.burn, t: K.wind + K.t[ph] + K.lead + K.burn, tick(_, o) { const el = o.el || 0, pl = w.player, end = o.T + K.lead;
          if (el > K.wind * 0.4 && el < o.T) { const da = wrap(k2ang({ x: o.hx, y: o.hy }, pl) - o.ha); o.ha += clamp(da, -K.turn * DT, K.turn * DT); const nx = o.hx + Math.cos(o.ha) * K.spd[ph] * DT, ny = o.hy + Math.sin(o.ha) * K.spd[ph] * DT * 0.86; if (w.wallAt?.(nx, ny)) o.ha += 2.2; else { o.hx = nx; o.hy = ny; } const L = o.P[o.P.length - 1]; if (Math.hypot(L[0] - o.hx, L[1] - o.hy) > 5) { o.P.push([o.hx, o.hy, el]); } }
          const bt = el - K.lead; o.on = el >= K.wind * 0.4 + K.lead && el < end; if (o.on) { while (o.i + 1 < o.P.length && o.P[o.i + 1][2] <= bt) o.i++; const A = o.P[o.i], B = o.P[o.i + 1] || A, u = B === A ? 0 : clamp((bt - A[2]) / Math.max(1e-3, B[2] - A[2]), 0, 1); o.x = A[0] + (B[0] - A[0]) * u; o.y = A[1] + (B[1] - A[1]) * u; if (!o.was) { o.was = true; w.emit({ t: 'npRayOn', x: o.x, y: o.y }); } }
          o.cd -= DT; o.bd -= DT; if (o.on && o.cd <= 0 && pd(pl, o.x, o.y) < K.r + 3) { o.cd = 0.45; w.k2Hit(e, only(w), K.k, o.x, o.y, 'burn', { capK: 0.6 }); }
          else if (o.bd <= 0 && !(pl.airT > 0)) for (let i = 0; i <= o.i; i++) { const q = o.P[i], v = el - K.lead - q[2]; if (v > 0.35 && v < K.burn * 0.8 && pd(pl, q[0], q[1]) < 9) { o.bd = 0.6; w.k2Hit(e, only(w), K.bk, pl.x, pl.y, 'burn', { capK: 0.3 }); break; } } } }); }
      return K.wind; },
    tick(w, e, p, mv) { if (e.windT <= 0 && !mv.on) { mv.on = true; show(w, mv, 'ray', 7, [4, 7]); } } },

  // 태양의 저주: 머리 위 해의 빛살이 하나씩 꺼지고 → 다 꺼지면 그 자리에 떨어진다 (곁의 관 · 미라도 함께 터진다 · 3단계는 연달아 둘)
  curse: { cd: 8.5, cd0: 1, when: (w) => (has(w, 'npCurse') ? 0 : 1.9),
    start(w, e, p, mv) { mv.t = C.curse.wind + 0.42; mv.turn = true; return C.curse.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; w.emit({ t: 'npMark', id: e.id, x: p.x, y: p.y }); SK.curse.put(w, e, C.curse.t, ph > 1 ? 1 : 0); },
    put(w, e, T, left) { const K = C.curse, p = w.player; w.k2Obj({ kind: 'npCurse', src: e, x: p.x, y: p.y, st: 'on', q: 0, T, drop: K.drop, r: K.r, t: T + K.drop + 0.2, tick(_, o) { const pl = w.player; o.q += DT; if (o.st === 'on') { o.x = pl.x; o.y = pl.y; if (o.q >= T) { o.st = 'drop'; o.q = 0; w.emit({ t: 'npLock', x: o.x, y: o.y, r: K.r }); } return; }
        if (o.q < K.drop) return; w.k2Circle(e, o.x, o.y, K.r, K.k, 'burn'); for (const z of w.k2Objs) if (z.kind === 'npSarc' && pd(z, o.x, o.y) < K.r + 16) crack(w, z); for (const m of w.enemies) if (m.summoner === e.id && !m.dead && pd(m, o.x, o.y) < K.r + 8) w.damageEnemy(m, m.maxHp, 'mag', { linked: true }); w.emit({ t: 'npCursePop', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 9 }); if (left > 0 && !e.dead) SK.curse.put(w, e, K.again, left - 1); return false; } }); } },

  // 미라의 관: 둘레에 관이 솟고 → 글자가 켜진 차례로 열린다 (열리기 전에 세 번 때리면 부서진다)
  mummy: { cd: 17, cd0: 2.6, when: (w, e) => (w.k2Minions(e).length < 2 && !has(w, 'npSarc') ? 2.4 : 0),
    start(w, e, p, mv) { mv.t = C.mummy.wind + 0.55; return C.mummy.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.mummy; if (e.windT > 0 || mv.on) return; mv.on = true; const n = K.n[ph], a0 = w.rng.range(0, PI2); w.emit({ t: 'shake', v: 5 });
      for (let i = 0; i < n; i++) { const a = a0 + i / n * PI2, s = w.k2Spot(p.x + Math.cos(a) * K.far, p.y + Math.sin(a) * K.far * 0.72, 14); if (!s) continue; w.k2Circle(e, s.x, s.y, K.r, K.k, null, { capK: 0.5 }); w.emit({ t: 'npRise', x: s.x, y: s.y, r: 17 }); const op = K.wait + i * K.every;
        const o = w.k2Obj({ kind: 'npSarc', src: e, x: s.x, y: s.y, r: 13, i, lit: op - 0.5, open: op, hp: K.hits, t: op + 1.1, tick(_, z) { if (z.broke) return false; if (z.el >= op && !z.out) { z.out = true; z.hits = null; w.k2Summon(e, 'archiveKeeper', z.x, z.y + 6, { hp: K.hp }); w.emit({ t: 'npOut', x: z.x, y: z.y }); } }, onHit(_, z) { if (z.out) return; z.hp--; z.hitT = w.t; if (z.hp <= 0) crack(w, z); else w.emit({ t: 'npChip', x: z.x, y: z.y }); } }); o.hits = [o]; } } },

  // 관 가두기: 등 뒤에서 관이 솟아 열리고 붕대로 끌어당긴다 (걸어서도 벗어나고 · 구르면 붕대가 끊긴다) → 갇히면 흔들리다 터지고 → 오벨리스크
  coffin: { cd: 10, cd0: 3, when: (w, e, p) => (free(p) ? 1.9 : 0),
    start(w, e, p, mv) { const K = C.coffin, a0 = k2ang(e, p); let s = null; for (const o of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9]) { const x = p.x + Math.cos(a0 + o) * K.far, y = p.y + Math.sin(a0 + o) * K.far * 0.74; if (!w.blocked(x, y, 13)) { s = { x, y }; break; } } if (!s) return false; mv.t = 30; mv.turn = true;
      mv.o = w.k2Obj({ kind: 'npTrap', src: e, x: s.x, y: s.y, st: 'tele', q: 0, T: K.wind, up: K.up, r: K.r, t: 30, tick(_, o) { o.q += DT; if (e.mv !== mv && o.st !== 'sink') { o.st = 'sink'; o.q = 0; } if (o.st === 'sink' && o.q > 0.45) return false; } }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.coffin, o = mv.o, pl = w.player, go = (s) => { o.st = s; o.q = 0; }; if (e.windT > 0) return true;
      if (o.st === 'tele') { go('up'); w.emit({ t: 'npRise', x: o.x, y: o.y, r: 17 }); w.emit({ t: 'shake', v: 4 }); }
      if (o.st === 'up') { if (o.q >= K.up) { go('pull'); w.emit({ t: 'npOpen', x: o.x, y: o.y }); show(w, mv, 'coffin', 8, [4, 6]); } return true; }
      if (o.st === 'pull') { const b = k2ang(pl, o), cut = w.t - (pl.dashAt ?? -9) < 0.32; if (cut && o.on) w.emit({ t: 'npSnap', x: pl.x, y: pl.y, tx: o.x, ty: o.y }); o.on = free(pl) && !cut; if (o.on) { const f = K.f[ph] * Math.min(1, o.q * 5) * DT; shove(w, Math.cos(b) * f, Math.sin(b) * f); }
        if (pd(pl, o.x, o.y) < K.r && o.on && !(pl.dashT > 0)) { go('shut'); w.k2Hit(e, only(w), K.k, o.x, o.y, null, { capK: 0.35, sure: true }); w.emit({ t: 'npShut', x: o.x, y: o.y }); w.emit({ t: 'shake', v: 6 }); show(w, mv, 'coffin', 7, [6, 8]); return true; }
        if (o.q < K.pull) return true; go('sink'); return false; }
      if (o.st !== 'shut') return false; if (pl.down) { go('sink'); return false; } pl.x = o.x; pl.y = o.y + 1; pl.ccT = Math.max(pl.ccT || 0, 0.06); pl.eatenAt = w.t; if (o.q < K.lock) return true;
      mv.won = true; pl.eatenAt = -9; w.k2Hit(e, only(w), K.bk, o.x, o.y, null, { capK: 0.8, sure: true }); w.emit({ t: 'npSarcBreak', x: o.x, y: o.y, big: true }); w.emit({ t: 'shake', v: 9 }); w.knockPlayer(o.x, o.y, K.out, { ang: k2ang(o, e), t: 0.3 }); pl.flyT = 0.3; go('sink'); o.t = 0; return false; } },

  // 금날개: 뒤로 젖혔던 날개를 앞으로 쳐 밀어내고 → 깃이 한쪽 끝부터 차례로 날아간다 (날아간 쪽으로 거슬러 들어간다)
  wing: { cd: 5, cd0: 0.8, when: (w, e, p) => (pd(p, e.x, e.y) < C.wing.r + 4 ? 3 : 0),
    start(w, e, p, mv, ph) { const K = C.wing; mv.t = 30; mv.turn = true; mv.i = 0; mv.n = K.n[ph]; mv.sg = w.rng.chance(0.5) ? 1 : -1; mv.o = w.k2Obj({ kind: 'npGust', src: e, x: e.x, y: e.y, a: gA(mv.ang), r: K.r, arc: K.arc, u: 0, t: K.wind + 0.05, tick: () => e.mv === mv && !mv.done }); return K.wind; },
    tick(w, e, p, mv, el) { const K = C.wing; if (e.windT > 0) { if (e.windT > K.lock) { mv.ang = k2ang(e, w.player); face(e, mv); } Object.assign(mv.o, { x: e.x, y: e.y, a: gA(mv.ang), u: 1 - e.windT / e.windMax }); return true; }
      if (!mv.done) { mv.done = true; mv.at = el; const d = pd(w.player, e.x, e.y); if (w.k2Fan(e, e.x, e.y, gA(mv.ang), K.arc, K.r, K.k, null, { capK: 0.6 })) { mv.won = true; w.knockPlayer(e.x, e.y, Math.max(48, K.to - d), { t: 0.36 }); w.player.flyT = 0.26; } w.emit({ t: 'npWing', id: e.id, x: e.x, y: e.y, ang: mv.ang, a: gA(mv.ang), r: K.r, arc: K.arc }); w.emit({ t: 'shake', v: 6 }); }
      while (mv.i < mv.n && el >= mv.at + 0.1 + mv.i * K.every) { const a = mv.ang + mv.sg * (mv.i++ / (mv.n - 1) - 0.5) * K.spread, x = e.x + Math.cos(a) * 26, y = e.y + Math.sin(a) * 20; if (!w.wallAt?.(x, y)) w.k2Shot(e, x, y, a, K.spd, { k: K.fk, capK: 0.45, life: 0.95, rad: 5, hand: 'npFea', status: 'bleed', onEnd: (pr) => w.emit({ t: 'npShed', k: 'fea', x: pr.x, y: pr.y, a }) }); }
      return el < mv.at + 0.1 + mv.n * K.every + 0.2; } },

  // 태양의 배 (2단계~): 해를 실은 배가 하늘을 건너며 해 조각을 물결치듯 쏟는다 — 방이 새벽 · 한낮 · 저녁으로 바뀐다 (3단계는 마주 오는 배까지) → 왕좌에 앉는다
  boat: { cd: 26, cd0: 0, ph: 1, when: () => 3.4,
    start(w, e, p, mv) { did(e, 'boat'); mv.t = 30; mv.turn = true; w.emit({ t: 'npCall', id: e.id, x: e.x, y: e.y, dur: C.boat.wind }); return C.boat.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.boat, end = K.wind + K.t + (ph > 1 ? K.again : 0) - 0.7; if (e.windT > 0) return true; if (!mv.on) { mv.on = true; show(w, mv, 'boat', 7, [4, 7]); SK.boat.sail(w, e, p.x < w.climb.center.x ? 1 : -1, 0); } if (ph > 1 && !mv.two && el > K.wind + K.again) { mv.two = true; SK.boat.sail(w, e, p.x < w.climb.center.x ? 1 : -1, 1); } return el < end; },
    sail(w, e, dir, j) { const K = C.boat, A = w.climb.center, p = w.player, cx = clamp(p.x, A.x - 90, A.x + 90); w.k2Obj({ kind: 'npBoat', src: e, dir, j, x: cx - dir * K.R, y: p.y, z: 40, cx, T: K.t, nx: 0.35, n: 0, t: K.t, tick(_, o) { const u = (o.el || 0) / K.t, pl = w.player; o.x = cx + dir * (u * 2 - 1) * K.R; o.y += clamp(pl.y - o.y, -38 * DT, 38 * DT); o.z = 34 + 30 * Math.sin(Math.PI * Math.min(1, u)); o.nx -= DT; if (o.nx > 0 || o.t < 0.75) return; o.nx = K.every; o.n++;
        const tx = o.x + dir * 20, ty = o.y + Math.sin((tx - cx) / K.wave * PI2 + j * Math.PI) * K.amp * 0.8; if (w.wallAt?.(tx, ty)) return; w.k2Obj({ kind: 'npDrop', src: e, x: tx, y: ty, x0: o.x, y0: o.y, z0: o.z + 46, r: K.r, fall: K.fall, sd: o.n, t: K.fall + 0.1, tick(_, z) { if (z.done || z.el < K.fall) return; z.done = true; w.k2Circle(e, z.x, z.y, K.r, K.k, 'burn', { capK: 0.8 }); w.emit({ t: 'npSunHit', x: z.x, y: z.y, r: K.r, sm: true }); } }); } }); w.emit({ t: 'npSail', x: cx - dir * K.R, y: p.y, dir }); } },

  // 가면의 시선 (3단계): 벌어진 가면의 빛이 천천히 나를 쫓는다 · 쬐는 만큼 발끝부터 금으로 굳는다 → 다 뿜으면 주저앉는다
  gaze: { cd: 28, cd0: 0, ph: 2, when: () => 4.5,
    start(w, e, p, mv) { const K = C.gaze; did(e, 'gaze'); mv.t = 30; mv.turn = true; mv.sum = 0; mv.cd = 0; mv.a = gA(mv.ang) + (w.rng.chance(0.5) ? 1.3 : -1.3); mv.o = w.k2Obj({ kind: 'npGaze', src: e, x: e.x, y: e.y, a: mv.a, arc: K.arc, len: K.len, wind: K.wind, q: 0, t: 30, tick(_, o) { if (e.mv !== mv && !(o.t < 0.35)) o.t = 0.35; } }); return K.wind; },
    tick(w, e, p, mv, el) { const K = C.gaze, pl = w.player, o = mv.o; Object.assign(o, { x: e.x, y: e.y }); e.dir = Math.cos(mv.a) >= 0 ? 1 : -1; if (e.windT > 0) return true; if (!mv.on) { mv.on = true; show(w, mv, 'gaze', 7, [4, 7]); w.emit({ t: 'npGazeOn', id: e.id, x: e.x, y: e.y }); }
      const da = wrap(gA(k2ang(e, pl)) - mv.a); mv.a = wrap(mv.a + clamp(da, -K.turn * DT, K.turn * DT)); o.a = mv.a; const inn = !pl.down && Math.abs(da) < K.arc / 2 && pd(pl, e.x, e.y) < K.len; mv.cd -= DT; mv.sum = clamp(mv.sum + (inn && mv.cd <= 0 ? DT / K.full : -DT * 0.5), 0, 1); o.q = mv.sum; o.inn = inn;
      if (mv.sum >= 1) { mv.sum = 0; mv.cd = K.stun + 0.7; pl.ccT = Math.max(pl.ccT || 0, K.stun); w.k2Hit(e, only(w), K.k, e.x, e.y, null, { sure: true }); w.emit({ t: 'npGold', x: pl.x, y: pl.y, dur: K.stun }); w.emit({ t: 'shake', v: 6 }); }
      if (el < K.wind + K.t) return true; e.mv = null; e.kDaze = K.daze; w.k2Start(e, pl, 'pha', 'dazed'); return true; } },
};
const EXTRA = { dazed: { start(w, e, p, mv) { mv.t = e.kDaze || 2; e.takeK = 1.4; w.emit({ t: 'npDaze', id: e.id, x: e.x, y: e.y, dur: mv.t }); return 0; }, tick(w, e) { e.takeK = 1.4; } } }; // 금빛을 다 쏟고 모래 위에 주저앉는다
export const PHA_KIT = { gap: [0.36, 0.68], melee: { r: 60, t: 1.5, use: ['wing', 'coffin', 'pyra'] }, skills: SK, extra: EXTRA,
  idle(w, e, p) { const ph = Math.min(2, e.bphase || 0), D = e.phaDid || {}, k = ph >= 2 && !D.gaze ? 'gaze' : ph >= 1 && !D.boat ? 'boat' : null; if (!k || e.windT > 0 || e.k2Next || p.down) return false; return w.k2Start(e, p, 'pha', k); } }; // 단계가 바뀌면 그 단계의 큰 부름부터
const kit = makeKit('pha', PHA_KIT);
export const PharaohMethods = { ...kit, phaTimers(e) { const S = kit.phaTimers.call(this, e); if (!e.mv && e.takeK && e.takeK !== 1) e.takeK = 1; return S; } };
