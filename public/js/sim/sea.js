// 80층 주인 바다의 왕 (clockKeeper.ownKit = 'sea' · 2026-12-24 다시 씀 · 사용자: 포세이돈 · 바닥에서 물고기가 솟아 쾅 삼키고 다시 잠긴다): 삼지창은 하나뿐이다
//   던지면 맨손이다 — 꽂힌 창까지 걸어가 두 손으로 뽑을 때까지가 빈틈(받는 피해 ×1.3 · 2단계부터는 주먹으로 땅을 쳐 크라켄 다리에게 제 앞을 지키게 한다)
//   해일은 왕이 겨눈 창끝에서 갈라진다 — 왕의 등 뒤만 마른다(3단계는 반대쪽에서 한 번 더: 빙 돌아야 한다)
//   바다를 가르면 골 양쪽에 물벽이 섰다가 맞부딪친다 · 쿵 찧으면 세 갈래 금을 따라 물이 솟구치며 달려간다 · 검은 물이 쫓아와 멈추면 거대 아귀가 삼킨다(물이 찬 방에서는 숨 쉴 방울째 삼킨다)
//   방에 물 채우기(2단계~) · 유령선(3단계)
// 그림 tools/boss_sea.py(이름 끝이 0인 줄은 맨손) · tools/fx_sea.py · 이펙트 render/seafx.js ('sk…' 사건 · k2Objs 의 sk 물건)
import { DT, GROUND_RY } from './world.js';
import { TILE } from './mapgen.js';
import { makeKit, k2ang } from './kit2.js';

export const SEA = {
  thrust: { wind: [0.5, 0.45, 0.42], lock: 0.14, n: [1, 2, 2], again: 0.32, step: 26, len: 114, w: 25, side: 0.42, sw: 14, k: 1.25, push: 85 },
  sweep: { wind: 0.52, go: 0.17, arc: 2.75, len: 92, k: 1.1, push: 185 },
  slam: { wind: 0.86, up: 0.2, lock: 0.26, r: 45, k: 1.55, stun: 0.45, h: 58, reach: 150, far: 122, spd: 200, wk: 0.45, push: 85, stuck: 0.62 },
  javelin: { wind: 0.56, lock: 0.12, spd: 460, min: 96, past: 72, len: 300, w: 22, k: 1.4, zapAt: 0.7, zapR: 60, zapK: 0.9 },
  fetch: { spd: [88, 96, 104], take: 1.3, fist: 0.42, pull: 0.55, r: 60, k: 1.15, push: 130, legs: [0, 2, 3] },
  leg: { up: 0.5, lift: 0.42, reach: 104, w: 30, side: 24, k: 0.95, stun: 0.35, lie: 0.38, back: 0.4, cool: 0.7, sink: 0.4 },
  maw: { wind: 0.46, spd: 58, chase: 0.5, lock: 0.6, r: 44, k: 2.3, hold: 0.7, spit: 150, n: [1, 1, 2], gap: 1.15 },
  tide: { wind: 1.0, spd: 190, w: 20, lane: [36, 32, 29], k: 1.25, push: 190, n: [1, 1, 2], next: 0.95 },
  geyser: { wind: 0.62, lines: [3, 3, 5], spread: [0.62, 0.55, 0.46], len: 236, spd: 265, w: 14, stay: 0.34, k: 0.95, stun: 0.4 },
  part: { wind: 0.85, n: [1, 1, 2], len: 310, w: 20, hold: [1.05, 0.92, 0.84], cutK: 1.3, k: 1.5, out: 16, cross: 1.15 },
  flood: { wind: 1.15, t: 10, air: 4.2, pockets: [0, 3, 2], r: 40, dmg: 0.07 },
  ship: { wind: 0.95, spd: 340, w: 74, k: 1.9, push: 230, wake: 46, aim: 62 },
};
const C = SEA, TAU = Math.PI * 2;
const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const arena = (w) => { const c = w.climb?.center || w.map?.climb?.center || { x: w.tw / 2, y: w.th / 2 }, k = c.x < 200 && w.tw * TILE > 400 ? TILE : 1; return { x: c.x * k, y: c.y * k, rx: 20 * TILE, ry: 12 * TILE }; };
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const only = (w) => (q) => q === w.player;
const show = (w, mv, k, fps = 11, loop = null, from = 0) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; };
const free = (p) => !p.held && !p.flung && !p.down && !p.leap && !(p.airT > 0) && !p.kb;
const shove = (w, dx, dy) => { const pl = w.player; if (!w.blocked(pl.x + dx, pl.y, pl.r || 5)) pl.x += dx; if (!w.blocked(pl.x, pl.y + dy, pl.r || 5)) pl.y += dy; };
const did = (e, k) => { (e.skDid ||= {})[k] = true; };
const gA = (a) => Math.atan2(Math.sin(a) / GROUND_RY, Math.cos(a)); // 화면의 각 → 땅의 각
/** 휩쓰는 창의 각(땅의 각): 남쪽 뒤에서 앞을 지나 북쪽으로 (그림의 몸짓과 같은 쪽) */
export const sweepAt = (ang, u) => ang + (Math.cos(ang) >= 0 ? -1 : 1) * (clamp(u, 0, 1) - 0.5) * C.sweep.arc;
const legs = (w) => (w.k2Objs || []).filter((o) => o.kind === 'skLeg' && !o.off);
const spear = (e) => (e.bare?.t > 0 ? e.bare : null);

// 크라켄 다리: 옆으로만 내려친다 — 위아래로 비켜 지난다 · 왕이 창을 되찾으면 잠긴다
const leg = (w, e, x, y, i) => { const L = C.leg, q = w.k2Spot(x, y, 8); if (!q || legs(w).some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 30)) return; w.emit({ t: 'skRipple', x: q.x, y: q.y, r: 16 });
  w.k2Obj({ kind: 'skLeg', src: e, x: q.x, y: q.y, dir: w.player.x >= q.x ? 1 : -1, st: 'up', q: -i * 0.12, cd: 0.25, t: 9, seed: i, len: L.reach, w: L.w,
    tick(_, o) { const pl = w.player, go = (s) => { o.st = s; o.q = 0; }; o.q += DT; if (!o.off && (!spear(e) || o.t < L.sink + 0.1)) { o.off = true; if (o.st === 'up' || o.st === 'sway') go('sink'); }
      if (o.st === 'up') { if (o.q >= L.up) go('sway'); return; }
      if (o.st === 'sway') { if (o.off) { go('sink'); return; } o.cd -= DT; const dx = pl.x - o.x; if (o.cd <= 0 && free(pl) && Math.abs(dx) > 10 && Math.abs(dx) < L.reach + 4 && Math.abs(pl.y - o.y) < L.side) { o.dir = dx > 0 ? 1 : -1; go('lift'); w.emit({ t: 'skLegUp', x: o.x, y: o.y }); } return; }
      if (o.st === 'lift') { if (o.q < L.lift) return; go('down'); return; }
      if (o.st === 'down') { if (o.q < 0.1) return; go('lie'); if (w.k2Seg(e, o.x + o.dir * 8, o.y, o.x + o.dir * L.reach, o.y, L.w, L.k)) w.ccPlayer({ stun: L.stun }); w.emit({ t: 'skLegHit', x: o.x, y: o.y, dir: o.dir, len: L.reach }); w.emit({ t: 'shake', v: 6 }); return; }
      if (o.st === 'lie') { if (o.q >= L.lie) go('back'); return; }
      if (o.st === 'back') { if (o.q < L.back) return; o.cd = L.cool; go(o.off ? 'sink' : 'sway'); return; }
      if (o.st === 'sink' && o.q >= L.sink) return false; } }); };

const SK = {
  // 찌르기: 땅의 물이 창끝으로 빨려 들었다가 → 한 걸음 내디디며 물창으로 뻗는다 (2단계부터 세 갈래 · 비켜도 한 번 더 찌른다)
  thrust: { cd: 3, cd0: 0.3, when: (w, e, p, d) => d < 126 ? 2.8 : 0,
    start(w, e, p, mv, ph) { mv.t = 30; mv.turn = true; mv.i = 0; mv.n = C.thrust.n[ph]; mv.three = ph >= 1; this.wind(w, e, mv, C.thrust.wind[ph]); return C.thrust.wind[ph]; },
    wind(w, e, mv, T) { const K = C.thrust; mv.st = 'wind'; mv.ang = w.k2Lead(e, 520); mv.o = w.k2Obj({ kind: 'skDraw', src: e, x: e.x, y: e.y, a: mv.ang, len: K.len, w: K.w, side: mv.three ? K.side : 0, sw: K.sw, u: 0, dur: T, t: T + 0.02, tick: (_, o) => e.mv === mv && mv.st === 'wind' }); },
    tick(w, e, p, mv) { const K = C.thrust;
      if (e.windT > 0) { if (e.windT > K.lock) { mv.ang = w.k2Lead(e, 520); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; } Object.assign(mv.o, { x: e.x, y: e.y, a: mv.ang, u: 1 - e.windT / e.windMax }); return true; }
      const c = Math.cos(mv.ang), s = Math.sin(mv.ang);
      if (mv.st === 'wind') { mv.st = 'hit'; mv.q = 0; mv.i++; if (mv.show) show(w, mv, 'thrust', 11, null, 3); const L = Math.max(30, w.rayLen(e.x, e.y, mv.ang, K.len)); let hit = false; for (const d of mv.three ? [0, -1, 1] : [0]) { if (hit) break; const a = mv.ang + d * K.side; hit = w.k2Seg(e, e.x + Math.cos(a) * 6, e.y + Math.sin(a) * 6, e.x + Math.cos(a) * L, e.y + Math.sin(a) * L, d ? K.sw : K.w, K.k); }
        if (hit) { mv.won = true; w.knockPlayer(e.x, e.y, K.push); } w.emit({ t: 'skThrust', id: e.id, x: e.x, y: e.y, ang: mv.ang, len: L, three: mv.three, side: K.side }); w.emit({ t: 'shake', v: hit ? 5 : 3 }); }
      mv.q += DT; if (mv.q < 0.12) w.k2Move(e, e.x + c * K.step / 0.12 * DT, e.y + s * K.step / 0.12 * DT);
      if (mv.q > 0.26 && mv.i < mv.n && !mv.won && dist(w.player, e.x, e.y) < 150) { e.windT = e.windMax = K.again; show(w, mv, 'thrust', 3 / K.again); this.wind(w, e, mv, K.again); return true; }
      return mv.q < 0.36; } },
  // 휘두르기: 뒤로 감았던 창을 물결째 쓸어 넘긴다 — 물벽이 창을 따라 돌며 나를 멀리 싣고 간다
  sweep: { cd: 4.4, cd0: 0.8, when: (w, e, p, d) => d < 90 ? 2.4 : 0,
    start(w, e, p, mv) { mv.t = 30; mv.ga = gA(mv.ang); w.k2Obj({ kind: 'skFan', src: e, x: e.x, y: e.y, a: mv.ga, arc: C.sweep.arc, r: C.sweep.len, dur: C.sweep.wind, t: C.sweep.wind, tick: () => e.mv === mv }); return C.sweep.wind; },
    tick(w, e, p, mv, el) { const K = C.sweep, u = (el - K.wind) / K.go; if (u < 0) return true; if (!mv.on) { mv.on = true; w.emit({ t: 'skSweep', id: e.id, x: e.x, y: e.y, ang: mv.ga, r: K.len, dur: K.go }); w.emit({ t: 'shake', v: 4 }); }
      if (!mv.won && u <= 1.1 && w.k2Fan(e, e.x, e.y, sweepAt(mv.ga, u), 0.62, K.len, K.k)) { mv.won = true; w.knockPlayer(e.x, e.y, K.push); w.emit({ t: 'skDouse', x: w.player.x, y: w.player.y }); } return el < K.wind + 0.62; } },
  // 내려찍기: 물기둥을 타고 솟아 그림자가 나를 쫓다가 → 창을 거꾸로 꽂으며 떨어진다 · 무너진 물이 사방으로 밀어낸다 · 창을 뽑을 때까지 서 있다
  slam: { cd: 7.5, cd0: 2, when: (w, e, p, d) => d < 130 ? 1.9 : 1,
    start(w, e, p, mv) { mv.t = 30; mv.sx = mv.tx = e.x; mv.sy = mv.ty = e.y; mv.o = w.k2Obj({ kind: 'skShade', src: e, x: p.x, y: p.y, r: C.slam.r, u: 0, t: 30, tick: () => e.mv === mv && !mv.done }); w.emit({ t: 'skColumn', id: e.id, x: e.x, y: e.y, dur: C.slam.wind }); return C.slam.wind; },
    tick(w, e, p, mv, el) { const K = C.slam, u = Math.min(1, el / K.wind);
      if (el < K.wind) { if (K.wind - el > K.lock) { const q = ahead(w, 0.24), a = Math.atan2(q.y - mv.sy, q.x - mv.sx), D = Math.min(K.reach, Math.hypot(q.x - mv.sx, q.y - mv.sy)), s = w.k2Spot(mv.sx + Math.cos(a) * D, mv.sy + Math.sin(a) * D, 13); if (s) { mv.tx = s.x; mv.ty = s.y; } } const v = clamp((el - K.up) / (K.wind - K.up), 0, 1), g = v * v * (3 - 2 * v);
        mv.o.x = mv.tx; mv.o.y = mv.ty; mv.o.u = u; e.jumpH = (el < K.up ? 0 : Math.sin(Math.min(1, v * 1.28) * Math.PI / 2) * K.h * (v > 0.84 ? 1 - ((v - 0.84) / 0.16) ** 2 : 1)); const x = mv.sx + (mv.tx - mv.sx) * g, y = mv.sy + (mv.ty - mv.sy) * g; if (el > K.up) { e.x = x; e.y = y; } return true; }
      if (!mv.done) { mv.done = true; e.jumpH = 0; if (w.blocked(e.x, e.y, e.r)) { const s = w.k2Spot(e.x, e.y, 13); if (s) { e.x = s.x; e.y = s.y; } } if (w.k2Circle(e, e.x, e.y, K.r, K.k)) { mv.won = true; w.ccPlayer({ stun: K.stun }); } w.emit({ t: 'skSlam', x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 9 }); show(w, mv, 'slam', 11, null, 4);
        w.k2Obj({ kind: 'skSurge', src: e, x: e.x, y: e.y, r: K.r * 0.7, far: K.far, t: 1.2, tick(_, o) { o.r += K.spd * DT; const pl = w.player, d = dist(pl, o.x, o.y); if (!o.hit && !mv.won && Math.abs(d - o.r) < 11 && free(pl)) { o.hit = true; if (w.k2Hit(e, only(w), K.wk, o.x, o.y)) w.knockPlayer(o.x, o.y, K.push); } return o.r < K.far; } }); }
      const q = el - K.wind; if (q > 0.12 && !mv.hold) { mv.hold = true; show(w, mv, 'slam', 7, [5, 7]); } if (q > K.stuck && !mv.up) { mv.up = true; show(w, mv, 'slam', 11, null, 7); w.emit({ t: 'skRipple', x: e.x + e.dir * 12, y: e.y + 3, r: 14 }); } return q < K.stuck + 0.26; } },
  // 던지기: 삼지창은 하나뿐 — 던지면 맨손. 꽂힌 창에 2단계부터 벼락이 친다 (창으로 전기가 기어 모이는 동안 비켜선다)
  javelin: { cd: 11, cd0: 2.6, when: (w, e, p, d) => d > 74 ? 2.6 : 0,
    start(w, e, p, mv) { const K = C.javelin; mv.ang = w.k2Lead(e, K.spd); if (w.rayLen(e.x, e.y, mv.ang, 120) < K.min) return false; mv.t = 30; mv.turn = true; mv.o = w.k2Obj({ kind: 'skAim', src: e, x: e.x, y: e.y, a: mv.ang, len: 120, u: 0, t: K.wind + 0.02, tick: () => e.mv === mv && !mv.done }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.javelin; if (e.windT > 0) { if (e.windT > K.lock) { mv.ang = w.k2Lead(e, K.spd); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; } const L = clamp(dist(w.player, e.x, e.y) + K.past, K.min + 20, K.len); mv.len = Math.max(K.min * 0.6, Math.min(L, w.rayLen(e.x, e.y, mv.ang, L + 14) - 14)); Object.assign(mv.o, { x: e.x, y: e.y, a: mv.ang, len: mv.len, u: 1 - e.windT / e.windMax }); return true; }
      if (!mv.done) { mv.done = true; const a = mv.ang, c = Math.cos(a), s = Math.sin(a), x0 = e.x, y0 = e.y, L = mv.len; w.emit({ t: 'skHurl', id: e.id, x: x0, y: y0, a });
        e.bare = w.k2Obj({ kind: 'skSpear', src: e, x: x0, y: y0, x0, y0, a, L, go: 0, st: 'fly', t: 40, tick(_, o) { const pl = w.player; if (o.off) return false;
            if (o.st === 'fly') { o.go += K.spd * DT; o.x = x0 + c * Math.min(o.go, L); o.y = y0 + s * Math.min(o.go, L); if (!o.hit && dist(pl, o.x, o.y) < K.w * 0.5 + 6) { o.hit = true; if (w.k2Hit(e, only(w), K.k, o.x - c * 8, o.y - s * 8)) w.knockPlayer(o.x - c * 10, o.y - s * 10, 60, { ang: a }); } if (o.go < L) return; const q = w.k2Spot(o.x, o.y, 12); if (q) { o.x = q.x; o.y = q.y; } o.st = 'stuck'; o.at = o.el; w.emit({ t: 'skStick', x: o.x, y: o.y, a }); w.emit({ t: 'shake', v: 5 }); if (ph >= 1) o.zap = K.zapAt; return; }
            if (o.zap > 0) { o.zap -= DT; o.zu = 1 - Math.max(0, o.zap) / K.zapAt; if (o.zap <= 0) { o.zu = 0; w.k2Circle(e, o.x, o.y, K.zapR, K.zapK, 'shock'); w.emit({ t: 'skZap', x: o.x, y: o.y, r: K.zapR }); w.emit({ t: 'shake', v: 6 }); } } } }); }
      return el < K.wind + 0.42; } },
  // 창 가지러 가기: 맨손의 왕 — 꽂힌 창까지 걸어가 두 손으로 움켜쥐고 뽑아 올린다 (뽑을 때 물이 터진다)
  fetch: { cd: 0, cd0: 0, when: () => 0,
    start(w, e, p, mv) { const o = spear(e); if (!o) return false; mv.t = 30; mv.turn = true; mv.ang = k2ang(e, o); mv.q = 0; mv.st = 'wait'; e.takeK = C.fetch.take; show(w, mv, 'idle0', 6, 'all'); return 0; },
    tick(w, e, p, mv, el, ph) { const K = C.fetch, o = spear(e); if (!o) { e.bare = null; return false; } mv.q += DT; const go = (s) => { mv.st = s; mv.q = 0; }, dx = o.x - e.x, dy = o.y - e.y, D = Math.hypot(dx, dy) || 1;
      if (mv.st === 'wait') { if (o.st !== 'stuck') return true; const n = K.legs[ph]; if (n && !o.fist && D > 44) { o.fist = true; mv.n = n; go('fist'); show(w, mv, 'fist0', 4 / K.fist); } else { go('walk'); show(w, mv, 'run0', 10, 'all'); } return true; }
      if (mv.st === 'fist') { if (!mv.hit && mv.q >= K.fist) { mv.hit = true; show(w, mv, 'fist0', 11, null, 4); w.emit({ t: 'skPound', x: e.x + e.dir * 12, y: e.y + 5 }); w.emit({ t: 'shake', v: 6 }); const nx = -dy / D, ny = dx / D * 0.8, S = [[0.5, 40], [0.86, -42], [0.2, -38]]; for (let i = 0; i < mv.n; i++) leg(w, e, e.x + dx * S[i][0] + nx * S[i][1], e.y + dy * S[i][0] + ny * S[i][1], i); } if (mv.q < K.fist + 0.36) return true; go('walk'); show(w, mv, 'run0', 10, 'all'); return true; }
      if (mv.st === 'walk') { e.dir = dx >= 0 ? 1 : -1; const v = K.spd[ph] * DT * (0.75 + 0.35 * Math.sin(mv.q * 9) ** 2); let ok = false; if (D > 15) for (const a of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) { const b = Math.atan2(dy, dx) + a * (mv.side || 1); if (w.k2Move(e, e.x + Math.cos(b) * v, e.y + Math.sin(b) * v)) { ok = true; break; } } if ((mv.puff = (mv.puff || 0) - DT) <= 0) { mv.puff = 0.24; w.emit({ t: 'skTrail', x: e.x - e.dir * 6, y: e.y + 3 }); }
        if (D <= 15 || !ok || mv.q > 5) { o.held = true; e.x = clamp(e.x, o.x - 14, o.x + 14); go('grab'); show(w, mv, 'grab', 3.4 / K.pull); mv.c = w.k2Obj({ kind: 'skGather', src: e, x: o.x, y: o.y, r: K.r, u: 0, t: K.pull + 0.02, tick: () => e.mv === mv && mv.st === 'grab' }); } return true; }
      if (mv.st === 'grab') { mv.c.u = mv.q / K.pull; if (mv.q < K.pull) return true; o.off = true; o.t = 0; e.bare = null; e.takeK = 1; if (w.k2Circle(e, o.x, o.y, K.r, K.k)) { mv.won = true; w.knockPlayer(e.x, e.y, K.push); w.player.flyT = 0.4; } w.emit({ t: 'skBurst', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 7 }); go('up'); show(w, mv, 'grab', 10, null, 4); return true; }
      return mv.q < 0.42; } },
  // 삼키기: 검은 물이 나를 쫓아오다 멈추고 → 노란 미끼등이 떠오르고 → 거대 아귀가 솟아 쾅 다문다 → 뱉고 잠긴다 (물이 찬 방이면 숨 쉴 방울째)
  maw: { cd: 12, cd0: 3, when: (w) => (w.k2Objs || []).some((o) => o.kind === 'skMaw') ? 0 : 1.9,
    start(w, e, p, mv, ph) { const M = C.maw; w.emit({ t: 'skCall', id: e.id, dur: 0.8 });
      for (let i = 0; i < M.n[ph]; i++) w.k2Later(e, 0.3 + i * M.gap, () => { const pl = w.player, q = w.k2Spot(pl.x, pl.y, 6) || { x: pl.x, y: pl.y }; w.emit({ t: 'skMawSeep', x: q.x, y: q.y });
        w.k2Obj({ kind: 'skMaw', src: e, x: q.x, y: q.y, r: M.r, up: M.chase + M.lock, t: M.chase + M.lock + 1.55, keep: true,
          tick(_, o) { const v = (o.el || 0) - o.up; if (v < 0) { if (o.el < M.chase) { const d = Math.hypot(pl.x - o.x, pl.y - o.y), s = Math.min(1, M.spd * DT / (d || 1)), nx = o.x + (pl.x - o.x) * s, ny = o.y + (pl.y - o.y) * s; if (!w.blocked(nx, ny, 5)) { o.x = nx; o.y = ny; } } return; }
            if (!o.bit) { o.bit = true; w.emit({ t: 'skMawUp', x: o.x, y: o.y, r: M.r }); w.emit({ t: 'shake', v: 10 }); for (const s of w.seaFlood?.spots || []) if (s.t > 0.05 && Math.hypot(s.x - o.x, s.y - o.y) < M.r + 24) s.t = 0.05; if (free(pl) && dist(pl, o.x, o.y) < M.r + (pl.r || 5) && w.k2Hit(e, only(w), M.k * 0.6, o.x, o.y)) o.ate = true; }
            if (o.ate && v < M.hold) { pl.x = o.x; pl.y = o.y; pl.ccT = Math.max(pl.ccT || 0, 0.12); pl.eatenAt = w.t; }
            if (o.ate && v >= M.hold && !o.spat) { o.spat = true; w.k2Hit(e, only(w), M.k * 0.4, o.x, o.y); const b = k2ang(o, arena(w)); w.knockPlayer(o.x, o.y, M.spit, { ang: b }); w.emit({ t: 'skSpit', x: o.x, y: o.y, a: b }); w.emit({ t: 'shake', v: 5 }); }
            if (v > 0.98 && !o.dove) { o.dove = true; w.emit({ t: 'skMawDown', x: o.x, y: o.y, r: M.r }); } } }); });
      return M.wind; }, dur: 0.42 },
  // 해일: 왕이 창끝을 겨누고 버티면 방 한쪽에서 물마루가 밀려온다 → 창끝에서 갈라져 왕의 등 뒤만 마른다 (3단계는 반대쪽에서 한 번 더)
  tide: { cd: 17, cd0: 5.5, when: (w, e, p, d) => w.seaFlood ? 0 : d < 200 ? 1.9 : 0.8,
    start(w, e, p, mv, ph) { const A = arena(w), s = p.x >= e.x ? 1 : -1, room = (d) => w.rayLen(e.x, e.y, d > 0 ? 0 : Math.PI, 130), want = Math.abs(p.x - e.x) < 135 ? -s : s; /* 나를 마주 보고 부른다: 물은 내 등 뒤에서 온다 (멀리 있으면 돌아올 새가 없으니 반대쪽에서) */ mv.dirW = room(want) > 74 || room(want) >= room(-want) ? want : -want; mv.t = 60; mv.i = 0; mv.n = C.tide.n[ph]; mv.A = A; mv.turn = true; mv.st = 'wind'; mv.q = 0; mv.T = C.tide.wind; this.call(w, e, mv, ph); mv.ang = mv.dirW > 0 ? Math.PI : 0; return C.tide.wind; },
    call(w, e, mv, ph) { const K = C.tide, A = mv.A, dir = mv.dirW, T = mv.T; e.dir = -dir; w.emit({ t: 'skCall', id: e.id, dur: T, col: 'storm' });
      mv.o = w.k2Obj({ kind: 'skTide', src: e, cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, dir, ex: e.x, ey: e.y, half: K.lane[ph], x: A.x - dir * (A.rx + 6), at: T, seed: mv.i * 7 + 1, t: T + (A.rx * 2 + 40) / K.spd,
        tick(_, o) { const pl = w.player; if (o.el < T) return; o.x += dir * K.spd * DT; if (o.hit || !free(pl) || Math.abs(pl.x - o.x) > K.w / 2 + 4) return; if ((pl.x - o.ex) * dir > -8 && Math.abs(pl.y - o.ey) < o.half) return; o.hit = true; if (w.k2Hit(e, only(w), K.k, o.x - dir * 10, pl.y, 'chill')) { w.knockPlayer(pl.x - dir * 10, pl.y, K.push, { ang: dir > 0 ? 0 : Math.PI }); w.emit({ t: 'skDouse', x: pl.x, y: pl.y }); w.emit({ t: 'shake', v: 6 }); } } }); w.emit({ t: 'shake', v: 3 }); },
    tick(w, e, p, mv, el, ph) { const K = C.tide; mv.q += DT; const o = mv.o, dir = mv.dirW; e.dir = -dir;
      if (mv.st === 'wind') { if (mv.q < mv.T) return true; mv.st = 'brace'; mv.q = 0; show(w, mv, 'brace', 9, [3, 7]); w.emit({ t: 'skTideGo', x: o.x, y: e.y }); return true; }
      if (mv.st === 'brace') { if (!mv.met && (o.x - e.x) * dir > -34) { mv.met = true; w.emit({ t: 'skTideMeet', x: e.x - dir * 30, y: e.y - 16, dir }); w.emit({ t: 'shake', v: 7 }); } if ((o.x - e.x) * dir < 74 && o.t > 0.05) return true; mv.i++; mv.met = false; if (mv.i < mv.n) { o.fade = o.el; mv.dirW = -dir; mv.T = K.next; mv.st = 'wind'; mv.q = 0; show(w, mv, 'brace', 3 / K.next); this.call(w, e, mv, ph); return true; } mv.st = 'end'; mv.q = 0; show(w, mv, 'brace', 11, null, 7); return true; }
      return mv.q < 0.2; } },
  // 솟구치는 물: 자루 끝으로 쿵 찧으면 세 갈래로 금이 달려 나가고 → 금을 따라 물이 솟구치며 쫓아온다 (갈래 사이에 선다)
  geyser: { cd: 7, cd0: 1.6, when: (w, e, p, d) => d > 56 ? 2.1 : 1,
    start(w, e, p, mv, ph) { const K = C.geyser, a0 = w.k2Lead(e, 300), n = K.lines[ph]; mv.ang = a0; mv.t = K.wind + 0.45; mv.L = [];
      for (let j = 0; j < n; j++) { const a = a0 + (j - (n - 1) / 2) * K.spread[ph], len = w.rayLen(e.x, e.y, a, K.len) - 4; if (len < 40) continue; const c = Math.cos(a), s = Math.sin(a); mv.L.push(w.k2Obj({ kind: 'skJet', src: e, x: e.x, y: e.y, a, len, at: K.wind, spd: K.spd, stay: K.stay, w: K.w, seed: j, t: K.wind + len / K.spd + K.stay + 0.25,
        tick(_, o) { if (e.mv !== mv && o.el < K.wind) return false; const v = o.el - K.wind, pl = w.player; if (v < 0 || mv.hit || !free(pl)) return; const dx = pl.x - o.x, dy = pl.y - o.y, u = dx * c + dy * s, z = Math.abs(-dx * s + dy * c); if (u < 12 || u > len || z > K.w + (pl.r || 5) - 3) return; const q = v - u / K.spd; if (q < 0 || q > K.stay) return; mv.hit = true; if (w.k2Hit(e, only(w), K.k, pl.x - c * 8, pl.y - s * 8)) { mv.won = true; pl.flyT = 0.45; w.ccPlayer({ stun: K.stun }); w.emit({ t: 'skDouse', x: pl.x, y: pl.y }); } } })); }
      return K.wind; },
    tick(w, e, p, mv, el) { if (el < C.geyser.wind || mv.on) return; mv.on = true; w.emit({ t: 'skStamp', x: e.x + e.dir * 11, y: e.y + 4 }); w.emit({ t: 'shake', v: 5 }); } },
  // 바다 가르기: 두 손으로 치켜든 창을 온몸으로 내려 가른다 → 골 양쪽에 물벽이 섰다가 → 맞부딪친다 (골 밖으로 나온다 · 3단계는 한 번 더 가로질러)
  part: { cd: 12, cd0: 3, when: (w, e, p, d) => w.seaFlood ? 0 : d > 48 ? 2.1 : 1.1,
    start(w, e, p, mv, ph) { const K = C.part, n = K.n[ph], a0 = w.k2Lead(e, 280); mv.ang = a0; mv.t = K.wind + 0.55 + (n - 1) * K.cross; w.emit({ t: 'skCall', id: e.id, dur: K.wind * 0.8 });
      const lane = (x, y, a, at) => { const L = w.rayLen(x, y, a, K.len), c = Math.cos(a), s = Math.sin(a), off = (pl) => { const dx = pl.x - x, dy = pl.y - y, u = clamp(dx * c + dy * s, 0, L); return Math.hypot(dx - c * u, dy - s * u); };
        w.k2Obj({ kind: 'skCleft', src: e, x, y, a, len: L, w: K.w, at, hold: K.hold[ph], seed: Math.abs(a * 9) % 7, t: at + K.hold[ph] + 0.45, tick(_, o) { const pl = w.player; if (e.mv !== mv && o.el < at) return false; if (o.el >= at && !o.cut) { o.cut = true; if (off(pl) < K.w * 0.72 + 4 && w.k2Hit(e, only(w), K.cutK, pl.x - c * 9, pl.y - s * 9)) mv.won = true; w.emit({ t: 'skPart', x, y, a, len: L }); w.emit({ t: 'shake', v: 8 }); }
          if (o.el >= at + K.hold[ph] && !o.shut) { o.shut = true; if (off(pl) < K.w + K.out) { w.k2Hit(e, only(w), K.k, pl.x, pl.y); w.ccPlayer({ stun: 0.35 }); } w.emit({ t: 'skPartShut', x, y, a, len: L }); w.emit({ t: 'shake', v: 9 }); } } }); };
      lane(e.x + Math.cos(a0) * 16, e.y + Math.sin(a0) * 12, a0, K.wind);
      for (let j = 1; j < n; j++) w.k2Later(e, K.wind + j * K.cross - 0.78, () => { if (e.mv !== mv) return; show(w, mv, 'cleave', 4 / 0.78); const q = ahead(w, 0.3), a = a0 + Math.PI / 2, b = w.rayLen(q.x, q.y, a + Math.PI, K.len / 2); lane(q.x - Math.cos(a) * b, q.y - Math.sin(a) * b, a, 0.78); w.k2Later(e, 0.78, () => { if (e.mv === mv) show(w, mv, 'cleave', 11, null, 4); }); }); return K.wind; } },
  // 가라앉히기: 방에 물이 찬다 · 공기방울 안에서만 숨을 쉰다 · 방울은 하나씩 터지고 새로 뜬다
  flood: { cd: 38, cd0: 0.5, ph: 1, when: (w) => w.seaFlood ? 0 : 2.6,
    start(w, e, p, mv, ph) { const F = C.flood, A = arena(w); did(e, 'flood'); w.emit({ t: 'skFloodTele', x: e.x, y: e.y, dur: F.wind }); w.emit({ t: 'shake', v: 4 }); mv.t = F.wind + 0.7;
      w.k2Later(e, F.wind, () => { const spots = [], put = () => { for (let k = 0; k < 40; k++) { const a = w.rng.range(0, TAU), d = Math.sqrt(w.rng.range(0.05, 0.7)), q = w.k2Spot(A.x + Math.cos(a) * d * A.rx, A.y + Math.sin(a) * d * A.ry, 8); if (q && dist(w.player, q.x, q.y) < 260 && !spots.some((o) => o.t > 0 && Math.hypot(o.x - q.x, o.y - q.y) < 90)) return q; } return { x: A.x, y: A.y }; };
        const add = (i) => { const q = i === 0 ? (w.k2Spot(w.player.x + 60 * (w.player.x < A.x ? 1 : -1), w.player.y, 8) || put()) : put(), o = { x: q.x, y: q.y, r: F.r, t: 3.6 + i * 1.3, el: 0 }; spots.push(o); w.emit({ t: 'skBubbleUp', x: o.x, y: o.y, r: o.r }); }; for (let i = 0; i < F.pockets[ph]; i++) add(i);
        w.k2Obj({ kind: 'skFlood', src: e, x: A.x, y: A.y, t: F.t, spots, tick(_, o) { w.seaFlood = { dry: o.el < 0.4 || o.t < 0.5, /* 물결이 아직 안 왔거나 이미 빠졌다 */ t: 0.1, k: Math.min(1, o.el / 0.8, o.t / 0.8), spots, air: F.air, dmg: F.dmg }; for (const s of spots) { s.t -= DT; s.el += DT; if (s.t <= 0 && !s.gone) { s.gone = true; w.emit({ t: 'skBubblePop', x: s.x, y: s.y, r: s.r }); if (o.t > 2) add(0.5); } } if (o.t <= DT * 1.5) w.emit({ t: 'skDrain', x: w.player.x, y: w.player.y }); } }); });
      return F.wind; } },
  // 유령선: 왕이 물길 밖으로 비켜서며 두 팔을 치켜들면 → 가라앉은 배가 모래를 헤치고 방을 가로질러 들이받는다
  ship: { cd: 26, cd0: 0.5, ph: 2, when: (w) => w.seaFlood ? 0 : 2.4,
    start(w, e, p, mv) { const S = C.ship, A = arena(w), dir = p.x > A.x ? -1 : 1, lim = A.ry * 0.66; did(e, 'ship'); mv.t = S.wind + 0.7; mv.turn = true; w.emit({ t: 'skCall', id: e.id, dur: S.wind, col: 'ghost' });
      mv.o = w.k2Obj({ kind: 'skShip', src: e, x: A.x - dir * (A.rx + 96), x0: A.x - dir * (A.rx + 96), y: clamp(p.y, A.y - lim, A.y + lim), cx: A.x, rx: A.rx, dir, at: S.wind, w: S.w, t: S.wind + (A.rx * 2 + 230) / S.spd, keep: true,
        tick(_, o) { const pl = w.player; if (o.el < S.wind) { if (e.mv !== mv) return false; if (S.wind - o.el > 0.3) o.y = clamp(o.y + clamp(pl.y - o.y, -S.aim * DT, S.aim * DT), A.y - lim, A.y + lim); return; } if (!o.go) { o.go = true; w.emit({ t: 'skSail', x: o.x, y: o.y, dir }); w.emit({ t: 'shake', v: 6 }); }
          o.x += dir * S.spd * DT; if ((o.fx = (o.fx || 0) - DT) <= 0) { o.fx = 0.07; w.emit({ t: 'skWake', x: o.x + dir * 66, y: o.y, dir }); if ((o.sh = (o.sh || 0) + 1) % 5 === 0) w.emit({ t: 'shake', v: 2 }); }
          if (!o.hit && free(pl) && Math.abs(pl.x - o.x) < 88 && Math.abs(pl.y - o.y) < S.w / 2) { o.hit = true; if (w.k2Hit(e, only(w), S.k, o.x, o.y)) { w.knockPlayer(pl.x - dir * 10, pl.y, S.push, { ang: Math.atan2(pl.y >= o.y ? 0.8 : -0.8, dir) }); w.emit({ t: 'skDouse', x: pl.x, y: pl.y }); w.emit({ t: 'shake', v: 9 }); } }
          if (Math.abs(pl.y - o.y) < S.w / 2 + 22 && (pl.x - o.x) * dir < -70 && (pl.x - o.x) * dir > -180) shove(w, dir * S.wake * DT, Math.sign(o.y - pl.y) * 16 * DT); } });
      return S.wind; },
    tick(w, e, p, mv, el) { const o = mv.o, S = C.ship; if (el > S.wind + 0.35 || !o) return; const d = e.y - o.y, need = S.w / 2 + 26; if (Math.abs(d) < need) { const s = d >= 0 ? 1 : -1, v = 128 * DT; if (!w.k2Move(e, e.x, e.y + s * v)) w.k2Move(e, e.x + (p.x > e.x ? -1 : 1) * v, e.y); } } },
};
for (const [k, s] of Object.entries(SK)) if (k !== 'fetch') { const f = s.when; s.when = (w, e, ...a) => (e.bare ? 0 : f(w, e, ...a)); } // 맨손이면 아무 기술도 못 쓴다

export const SEA_KIT = { gap: [0.32, 0.62], melee: { r: 60, t: 1.7, use: ['sweep', 'thrust', 'slam'] }, skills: SK, extra: {},
  idle(w, e, p) { if (e.bare && !spear(e)) e.bare = null; if (e.bare) { if (!(e.windT > 0)) w.k2Start(e, p, 'sea', 'fetch'); return true; } // 끊겨도(기절 · 빙결) 다시 창부터 찾으러 간다
    const ph = e.bphase || 0; if (!ph || w.seaFlood || e.windT > 0 || (e.mvCd ??= 0.6) > 0.1 || p.down) return false; const k = ph >= 2 && !e.skDid?.ship ? 'ship' : !e.skDid?.flood ? 'flood' : null; if (!k) return false; e.k2Next = null; w.k2Start(e, p, 'sea', k); return true; } }; // 단계가 바뀌면 그 단계의 큰 기술부터
export const SeaMethods = { ...makeKit('sea', SEA_KIT) };
