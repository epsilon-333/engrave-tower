// 보스의 큰 기술 여섯 (2026-12-24 사용자: 너무 복잡하다 · 싸우는 게 기본 틀이다 · 억지스럽다)
//   때리고 피하는 것만으로 풀린다: 10 바위(받아치거나 피한다) · 20 삼키기(때려서 나온다) · 30 돌진(비킨다) · 45 잘린 팔(부순다) · 60 물결(구른다) · 95 큰 칼(마주 치거나 구른다)
//   열여덟을 만들었다가 열둘(가면 섞기 · 솥 · 눈덩이 · 발자국 · 혼 · 벼락 옮기기 · 자석 · 벨트 · 여의주 들고 뛰기 · 줄 감기 · 글자판 · 그림자)은 뺐다. 다시 만들지 않는다
// CUT = 다른 보스와 겹치거나 규칙이 복잡해서 뺀 기술 (코드는 남긴다) · 그림은 render/ritefx.js ('rt…' 사건 · k2Objs 의 rt 물건)
import { DT, GROUND_RY } from './world.js';
import { k2ang } from './kit2.js';
import { T_LIQUID } from './mapgen.js';
const sky = (w, x, y) => w.voidZone && w.tileAt(x, y + 3) === T_LIQUID;

export const CUT = {
  golem: ['spear', 'bloom', 'faces'],
  witch: ['cauldron', 'doll', 'mush'],
  turtle: ['wyrm', 'spout', 'blade'],
  slime: ['gulp', 'toss', 'wave', 'grab', 'spin', 'call', 'roll'], horn: ['gore', 'tornado', 'orb'], snow: ['hat', 'gifts', 'saws', 'globe'], queen: ['fan', 'mirrors', 'rose', 'chandelier', 'zero'], corpse: ['roll'], storm: ['bolt'], whale: ['song', 'shadow', 'twister'], lode: ['ground'], factory: ['magnet', 'zap', 'spin', 'grid'], drg: ['mist'], sea: ['eel'],
  whp: ['veil', 'rain', 'pit'], pha: ['storm', 'trace'], ecl: ['annular', 'dial', 'eye'],
};
const OLD_CD = { horn: 'hk' }; // 제 손으로 고르던 옛 보스의 쿨타임 표
export const RITE = {
  golem: { n: [1, 2, 3], spd: 122, up: 26, r: 13, k: 1.6 },
  slime: { wind: 1.05, lock: 0.38, r: 32, need: [9, 12, 15], t: 4.2, tick: 0.8, dk: 0.25, k: 1.5 },
  horn: { n: [2, 3, 4], aim: 0.7, spd: 300, lock: 70, hw: 14, past: 78, k: 1.3 },
  corpse: { n: [1, 1, 2], hp: [5, 6, 6], spd: [36, 42, 42], kb: 46, from: 128, heal: 0.04, r: 96, k: 1.5, every: 2 },
  whale: { n: [4, 5, 6], spd: 150, R: 235, beat: [1.15, 1.6], hop: 0.32, k: 0.9 },
  moon: { n: [3, 4, 5], hold: [0.55, 1.2], glint: 0.24, late: 0.1, k: 1 },
};
const PI2 = Math.PI * 2, pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY), H = (a, x, y) => Math.hypot(a.x - x, a.y - y);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const around = (w, x, y, R, a, r = 7) => { for (const k of [1, 0.88, 0.74, 0.6]) for (const s of [0, 0.35, -0.35, 0.7, -0.7]) { const X = x + Math.cos(a + s) * R * k, Y = y + Math.sin(a + s) * R * k * 0.8; if (!w.blocked(X, Y, r) && !sky(w, X, Y)) return { x: X, y: Y }; } return null; };
const mine = (o) => o.src && !o.src.dead && o.src.mv === o.mv;
const at = (w, x, y, r = 7) => !w.blocked(x, y, r) && !sky(w, x, y);
const me = (w) => (q) => q === w.player;
const hurt = (w, e, k, x, y, st) => w.k2Hit(e, me(w), k, x, y, st, { sure: true });
const face = (w, e, mv) => { mv.ang = k2ang(e, w.player); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; };
const shuffle = (w, L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = w.rng.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// 해냈다: 보스가 비틀거린다 · 못 했다: 그냥 끝난다
const end = (w, o, win, t = 3) => { const e = o.src; o.t = 0; if (!mine(o)) return false; e.mv = null; e.jumpH = 0; e.takeK = 1; if (win) { e.kDaze = t; w.k2Start(e, w.player, e.def.ownKit, 'woozy'); w.emit({ t: 'rtWin', x: e.x, y: e.y, own: e.def.ownKit }); w.emit({ t: 'shake', v: 7 }); } return false; };
// 틀: 대표 기술 하나 = 물건 하나(o). 보스 기술이 끊기면 물건도 사라진다
const rite = (cd, kind, begin, tick, more = {}) => ({ cd, cd0: 7, when: () => 0, ...more, // 고르기는 riteDue 가 한다
  start(w, e, p, mv, ph) { const o = begin(w, e, p, mv, ph); if (!o) return false; mv.t = 60; mv.o = w.k2Obj({ kind, src: e, mv, t: 60, ph, q: 0, x: e.x, y: e.y, st: 'in', ...o, tick(_, z) { if (!mine(z)) return false; z.q += DT; face(w, e, mv); if (z.el > (more.wind ?? 0.6) + 0.7 && !more.own && !mv.show) { mv.show = more.row || 'idle'; mv.showAt = w.t; mv.showFps = 7; mv.showLoop = 'all'; } return tick(w, z, e, w.player, ph); } }); return more.wind ?? 0.6; } });
const go = (o, st) => { o.st = st; o.q = 0; };

export const RITES = {
  // 10층: 골렘이 던진 바위를 때려서 되돌린다 (골렘도 받아친다)
  golem: rite(24, 'rtBoulder', (w, e, p) => ({ x: e.x, y: e.y - 2, z: 40, n: 0, a: k2ang(e, p), v: 0 }),
    (w, o, e, p, ph) => { const K = RITE.golem; o.rot = (o.rot || 0) + (o.v || 40) * DT * 0.06;
      if (o.st === 'in') { o.x = e.x; o.y = e.y; if (o.q > 1) { go(o, 'me'); o.v = K.spd; o.a = k2ang(e, p); w.emit({ t: 'rtHurl', x: o.x, y: o.y }); } return; }
      o.z += (12 - o.z) * 0.12; const T = o.st === 'me' ? p : e, d = wrap(k2ang(o, T) - o.a); o.a += o.st === 'me' ? Math.max(-1.5 * DT, Math.min(1.5 * DT, d)) : d; o.x += Math.cos(o.a) * o.v * DT; o.y += Math.sin(o.a) * o.v * DT; o.hits = o.st === 'me' ? [o] : null; o.r = K.r + 8;
      if (o.st === 'me') { if (H(p, o.x, o.y) < K.r + 4) { if (p.swingT > 0) { w.riteHit(o, o); return; } /* 치면서 파고들다 닿은 것도 친 것 */ hurt(w, e, K.k, o.x, o.y); w.knockPlayer(o.x, o.y, 70); w.emit({ t: 'rtRock', x: o.x, y: o.y }); return end(w, o, false); } if (o.q > 3.6 || (w.wallAt?.(o.x, o.y) && o.q > 0.2)) { w.emit({ t: 'rtRock', x: o.x, y: o.y }); return end(w, o, false); } }
      else if (o.st === 'him' && H(e, o.x, o.y) < e.r + 12 && o.n < K.n[ph]) { go(o, 'hold'); o.v = 0; o.mv.show = 'punch'; o.mv.showAt = w.t; o.mv.showFps = 9; o.mv.showLoop = null; w.emit({ t: 'rtRockStop', x: o.x, y: o.y }); }
      else if (o.st === 'hold' ? o.q > 0.42 : H(e, o.x, o.y) < e.r + 12) { if (o.n < K.n[ph]) { o.n++; go(o, 'me'); o.v = Math.min(K.spd + o.n * 14, Math.max(30, H(p, o.x, o.y) - 17) / 0.8); /* 붙어 있어도 0.8초는 준다 */ o.a = k2ang(e, p); w.emit({ t: 'rtHurl', x: o.x, y: o.y, hit: true }); w.emit({ t: 'shake', v: 4 }); } else { w.emit({ t: 'rtRock', x: o.x, y: o.y }); return end(w, o, true, 3.2); } } },
    { onHit(w, o) { go(o, 'him'); o.v = (o.v || 120) * 1.75; w.emit({ t: 'rtReturn', x: o.x, y: o.y, a: k2ang(o, o.src) }); } }),

  // 20층: 삼켜지면 마구 눌러 뱃속에서 터뜨리고 나온다
  slime: rite(26, 'rtBelly', (w, e, p) => H(e, p.x, p.y) < 190 ? { x: p.x, y: p.y } : null,
    (w, o, e, p, ph) => { const K = RITE.slime;
      if (o.st === 'in') { if (o.q < K.wind) { const s = Math.min(1, DT * 7); o.x += (p.x - o.x) * s; o.y += (p.y - o.y) * s; o.x0 = e.x; o.y0 = e.y; return; } const u = Math.min(1, (o.q - K.wind) / K.lock); if (!w.blocked(o.x, o.y, e.r)) { e.x = o.x0 + (o.x - o.x0) * u; e.y = o.y0 + (o.y - o.y0) * u; } e.jumpH = Math.sin(u * Math.PI) * 34;
        if (u >= 1) { e.jumpH = 0; w.emit({ t: 'rtGulp', x: o.x, y: o.y }); w.emit({ t: 'shake', v: 6 }); if (pd(p, o.x, o.y) < K.r) { go(o, 'in2'); o.n0 = p.taps || 0; o.dk = K.tick; } else { go(o, 'miss'); } } return; }
      if (o.st === 'miss') { if (o.q > 0.5) return end(w, o, false); return; }
      o.x = p.x = e.x; o.y = e.y; p.y = e.y + 1; p.ccT = Math.max(p.ccT || 0, 0.06); p.kb = null; o.n = (p.taps || 0) - o.n0; o.need = K.need[ph]; { const i = 2 + Math.min(3, Math.floor(o.n / o.need * 4)); o.mv.show = 'puff'; o.mv.showAt = 0; o.mv.showFps = 1; p.eatenAt = w.t; o.mv.showLoop = [i, i + 1]; } // 누를수록 배가 부풀어 오른다
      if (o.n > (o.ln || 0)) { o.ln = o.n; o.bump = w.t; w.emit({ t: 'rtPunch', x: e.x, y: e.y }); }
      const out = () => { const s = around(w, e.x, e.y, e.r + 26, w.rng.range(0, PI2), 7); if (s) { p.x = s.x; p.y = s.y; } p.ccT = 0; };
      if (o.n >= o.need) { out(); w.emit({ t: 'rtSplit', x: e.x, y: e.y }); return end(w, o, true, 3); }
      if ((o.dk -= DT) <= 0) { o.dk = K.tick; hurt(w, e, K.dk, e.x, e.y); }
      if (o.q > K.t) { out(); hurt(w, e, K.k, e.x, e.y); w.emit({ t: 'rtSplit', x: e.x, y: e.y, bad: true }); return end(w, o, false); } }, { own: true }),

  // 30층: 투우 — 코앞까지 끌어들였다가 마지막에 비켜야 뿔이 헛친다 (일찍 비키면 따라 꺾는다)
  horn: rite(24, 'rtBull', (w, e, p) => ({ i: 0, g: 0, a: k2ang(e, p) }),
    (w, o, e, p, ph) => { const K = RITE.horn, n = K.n[ph], mv = o.mv;
      if (o.st === 'in') { o.a = k2ang(e, p); if (mv.show !== 'paw') { mv.show = 'paw'; mv.showFps = 9; mv.showAt = w.t; mv.showLoop = 'all'; o.pw = 0.12; } const T = K.aim + (o.i ? 0 : 0.5); // 발굽으로 땅을 긁다가 뿔이 번쩍하면 온다
        if ((o.pw -= DT) <= 0) { o.pw = 6 / 9; w.emit({ t: 'hsPaw', x: e.x, y: e.y, dir: e.dir }); } if (!o.gl && o.q > T - 0.26) { o.gl = true; w.emit({ t: 'rtGlint', id: e.id, x: e.x, y: e.y, r: 18, col: '#ffd060' }); }
        if (o.q > T) { go(o, 'run'); o.gl = o.lk = false; o.go = 0; o.hit = false; o.near = 99; mv.show = 'bull'; mv.showAt = w.t; mv.showFps = 16; mv.showLoop = 'all'; w.emit({ t: 'hsCharge', x: e.x, y: e.y, ang: o.a }); } return; }
      if (o.st === 'skid') { const s = K.spd * 0.55 * Math.max(0, 1 - o.q / 0.3) * DT; w.k2Move(e, e.x + Math.cos(o.a) * s, e.y + Math.sin(o.a) * s); if ((o.pw -= DT) <= 0) { o.pw = 0.06; w.emit({ t: 'hsSkid', x: e.x, y: e.y, dir: e.dir }); } if (o.q > 0.34) { if (o.i < n) { go(o, 'in'); return; } if (o.g < n) return end(w, o, false); end(w, o, true, 3.2); e.dir = Math.cos(o.a) >= 0 ? 1 : -1; if (e.mv) { e.mv.show = 'stuck'; e.mv.showAt = w.t; e.mv.showFps = 8; e.mv.showLoop = 'all'; } w.emit({ t: 'hsStick', id: e.id, x: e.x + e.dir * 16, y: e.y + 3, ang: o.a }); } return; } // 미끄러지며 선다 · 다 헛치면 뿔이 땅에 박힌다
      if (o.st === 'run') { const d = H(e, p.x, p.y); if (!o.lk) { const q = wrap(k2ang(e, p) - o.a); o.a += Math.max(-5.5 * DT, Math.min(5.5 * DT, q)); if (d < K.lock) { o.lk = true; w.emit({ t: 'rtLock', x: p.x, y: p.y }); } }
        const s = K.spd * DT; e.dir = Math.cos(o.a) >= 0 ? 1 : -1; const mvd = w.k2Move(e, e.x + Math.cos(o.a) * s, e.y + Math.sin(o.a) * s); if (o.lk) { o.go += s; o.near = Math.min(o.near, d); }
        if (!o.hit && d < K.hw + (p.r || 5)) { o.hit = true; hurt(w, e, K.k, e.x, e.y); w.knockPlayer(e.x, e.y, 80); w.emit({ t: 'hsRam', x: e.x + Math.cos(o.a) * 16, y: e.y + Math.sin(o.a) * 10, ang: o.a }); w.emit({ t: 'shake', v: 6 }); }
        if ((o.pw -= DT) <= 0) { o.pw = 0.045; w.emit({ t: 'hsTrail', x: e.x, y: e.y, lit: e.fireT > 0 }); }
        if (!mvd || o.go > K.past + K.lock || o.q > 2.6) { o.i++; if (o.lk && !o.hit) { o.g++; w.emit({ t: 'rtOle', x: p.x, y: p.y }); } go(o, 'skid'); o.pw = 0; mv.show = 'skid'; mv.showAt = w.t; mv.showFps = 9; mv.showLoop = null; } } }, { own: true }),

  // 45층: 떼어 던진 팔이 몸으로 기어 돌아간다 — 때릴 때마다 밀려난다 · 닿기 전에 부순다
  corpse: rite(28, 'rtArm', (w, e, p, mv, ph) => { const K = RITE.corpse, L = [], a = k2ang(e, p); for (let i = 0; i < K.n[ph]; i++) { const s = around(w, e.x, e.y, K.from, a + (K.n[ph] > 1 ? (i ? 0.8 : -0.8) : 0.35), 8); if (!s) return null; L.push({ x: s.x, y: s.y, x0: e.x, y0: e.y - 20, tx: s.x, ty: s.y, hp: K.hp[ph], hpM: K.hp[ph], kx: 0, ky: 0, r: 13, hitT: -9 }); } return { L, sh: 2 }; },
    (w, o, e, p, ph) => { const K = RITE.corpse; if (o.st === 'in') { const u = Math.min(1, Math.max(0, o.q - 0.5) / 0.45); for (const m of o.L) { m.x = m.x0 + (m.tx - m.x0) * u; m.y = m.y0 + (m.ty - m.y0) * u; m.z = Math.sin(u * Math.PI) * 46; } if (u >= 1) { go(o, 'go'); for (const m of o.L) { m.z = 0; w.emit({ t: 'rtThud', x: m.x, y: m.y }); } } return; }
      o.hits = o.L.filter((m) => m.hp > 0); for (const m of o.hits) { const kb = Math.hypot(m.kx, m.ky); let vx = m.kx, vy = m.ky; if (kb < 20) { const b = k2ang(m, e), s = K.spd[ph] * (0.5 + Math.abs(Math.sin(o.q * 5))); vx = Math.cos(b) * s; vy = Math.sin(b) * s; } m.a = k2ang(m, e); m.kx *= 0.86; m.ky *= 0.86; if (!w.blocked(m.x + vx * DT, m.y, 5)) m.x += vx * DT; if (!w.blocked(m.x, m.y + vy * DT, 5)) m.y += vy * DT;
        if (H(e, m.x, m.y) < e.r + 8) { m.hp = 0; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * K.heal); o.back = true; w.emit({ t: 'rtStitch', x: e.x, y: e.y }); } }
      if (!o.L.some((m) => m.hp > 0)) { if (!o.back) return end(w, o, true, 3.2); if (!o.pt) { o.pt = o.q; w.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: K.r, dur: 0.5 }); } if (o.q > o.pt + 0.5) { w.k2Circle(e, e.x, e.y, K.r, K.k); w.emit({ t: 'rtRock', x: e.x, y: e.y, big: true }); w.emit({ t: 'shake', v: 8 }); return end(w, o, false); } return; }
      if ((o.sh -= DT) <= 0) { o.sh = K.every; const h = { x: e.x + e.dir * 14, y: e.y - 24 }; w.k2Shot(e, h.x, h.y, k2ang(h, p), 120, { k: 0.5, life: 2.4, rad: 5, status: 'poison', hand: 'rtGoo', col: 1 }); } },
    { onHit(w, o, m) { m.hp--; m.hitT = w.t; const b = k2ang(o.src, m), v = RITE.corpse.kb * 8; m.kx = Math.cos(b) * v; m.ky = Math.sin(b) * v; w.emit({ t: m.hp > 0 ? 'rtMeat' : 'rtArmDie', x: m.x, y: m.y }); } }),

  // 60층: 빈틈 없는 물결이 박자마다 퍼진다 — 닿는 순간 굴러서 넘는다 (그동안 구르기는 바로 찬다)
  whale: rite(25, 'rtSong', (w, e, p, mv, ph) => { const K = RITE.whale; let t = 0.9; return { L: Array.from({ length: K.n[ph] }, () => { const q = { at: t, r: 0 }; t += w.rng.range(K.beat[0], K.beat[1]); return q; }), x: e.x, y: e.y, bad: 0 }; },
    (w, o, e, p) => { const K = RITE.whale; if (p.dashCharges < 1) { p.dashCharges = 1; p.dashRecharge = 0; } let left = 0; const d = pd(p, o.x, o.y);
      for (const q of o.L) { if (o.el < q.at) { left++; continue; } if (!q.on) { q.on = true; w.emit({ t: 'rtNote', x: o.x, y: o.y }); } q.r += K.spd * DT; if (q.r < K.R) left++; if (!q.done && q.r > d - 4) { const hop = p.dashT > 0 || p.shadowWalk || p.leap || w.t - (p.dashTap ?? -9) < K.hop; if (hop) { q.done = q.ok = true; w.emit({ t: 'rtHop', x: p.x, y: p.y }); } else if (q.r > d + 4) { q.done = true; o.bad++; w.emit({ t: 'rtSplash', x: p.x, y: p.y }); hurt(w, e, K.k, o.x, o.y, 'chill'); w.knockPlayer(o.x, o.y, 30); } } }
      if (!left) return end(w, o, !o.bad, 3); }, { wind: 0.8 }),

  // 95층: 칼날이 번쩍이는 순간 마주 친다 — 박자는 매번 다르다 · 마구 누르면 헛친다
  moon: rite(25, 'rtClash', (w, e, p, mv, ph) => { const K = RITE.moon, L = []; for (let i = 0; i < K.n[ph]; i++) L.push(w.rng.range(K.hold[0], K.hold[1])); return { L, i: 0, bad: 0, tp: [], n0: p.taps || 0 }; },
    (w, o, e, p) => { const K = RITE.moon, mv = o.mv; if ((p.taps || 0) !== o.n0) { o.n0 = p.taps || 0; o.tp.push(w.t); } o.tp = o.tp.filter((t) => w.t - t < 0.75);
      if (o.st === 'in') { if (o.q > 0.7) { go(o, 'up'); } return; }
      if (o.st === 'up') { const h = o.L[o.i], d = H(e, p.x, p.y), T = 0.3 + h; if (d > 44) { const b = k2ang(e, p), s = Math.min(d - 42, 420 * DT); w.k2Move(e, e.x + Math.cos(b) * s, e.y + Math.sin(b) * s); } if (!o.sh) { o.sh = true; mv.show = 'chop'; mv.showAt = w.t; mv.showFps = 12; mv.showLoop = [3, 4]; } if (!o.gl && o.q > T - K.glint) { o.gl = w.t; w.emit({ t: 'rtGlint', id: e.id, x: e.x + e.dir * 12, y: e.y - 62 }); }
        if (!o.sw && o.q > T - 0.08) { o.sw = true; mv.showLoop = null; mv.showAt = w.t - 5 / 14; mv.showFps = 14; }
        if (o.q >= T + K.late) { const roll = p.dashTap >= o.gl - 0.12, ok = o.tp.length > 0 && o.tp.length <= 2 && o.tp.some((t) => t >= o.gl - 0.03); if (roll && !ok) { o.bad++; w.emit({ t: 'rtCut', x: p.x + (p.x - e.x) * 0.2, y: p.y, miss: true }); } /* 굴러서 피해도 된다 (2026-12-24) */ else if (ok) w.emit({ t: 'rtSpark', x: (e.x + p.x) / 2, y: (e.y + p.y) / 2 - 10 }); else { o.bad++; w.emit({ t: 'rtCut', x: p.x, y: p.y }); hurt(w, e, K.k, e.x, e.y); } w.emit({ t: 'shake', v: ok ? 5 : 7 }); o.i++; o.sh = o.sw = false; o.gl = null; go(o, 'rest'); } return; }
      if (o.q > 0.3) { if (o.i >= o.L.length) return end(w, o, !o.bad, 3.4); go(o, 'up'); } }, { own: true }),
};
const woozy = { start(w, e, p, mv) { mv.t = e.kDaze || 3; e.takeK = 1.4; e.jumpH = 0; w.emit({ t: 'rtDaze', id: e.id, dur: mv.t }); return 0; }, tick(w, e) { e.takeK = 1.4; } };

export const RiteMethods = {
  // 대표 기술을 쓸 때가 되었나 (모든 보스 · Pick 앞에서)
  riteDue(e, p, dist) { const n = e.def.ownKit, S = e[n + 'K']; if (!S || !RITES[n] || e.windT > 0 || (e.mvCd ?? 1) > 0 || e.isHalf || e.cgDown || e.kGone || e.sbGone || dist > 300 || !(S.cd.sig <= 0) || p.down || p.leap || this.k2Objs?.some((o) => o.src === e && o.t > 1)) return false; return this.k2Start(e, p, n, 'sig'); },
  // 근접으로 휘두르면 때릴 수 있는 물건 하나를 맞힌다 (조준한 쪽에 가장 가까운 것)
  riteStrike(R, ang) { const p = this.player; for (const o of this.k2Objs || []) { if (!o.hits?.length || !(o.t > 0)) continue; let b = null, bs = 9; const pa = Math.atan2(p.aimY, p.aimX); for (const m of o.hits) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d > Math.max(R, 26) + (m.r || 12)) continue; const a = Math.atan2(m.y - p.y, m.x - p.x), s = Math.min(Math.abs(wrap(a - pa)), Math.abs(wrap(a - ang)) + 0.25) + d * 0.002; if ((s < 1.15 || d < 16) && s < bs) { bs = s; b = m; } } if (b) this.riteHit(o, b); } },
  riteHit(o, m) { if (this.t - (m.lastHit ?? -9) < 0.12) return; m.lastHit = this.t; (o.onHit || RITES[o.src.def.ownKit]?.onHit)?.(this, o, m); },
  riteAt(x, y, r) { for (const o of this.k2Objs || []) if (o.hits && o.t > 0) for (const m of [...o.hits]) if (Math.hypot(m.x - x, m.y - y) < r + (m.r || 12)) { this.riteHit(o, m); break; } },
  updateRites() { for (const o of this.k2Objs || []) if (o.hits?.length && o.t > 0) for (const pr of this.projs) if (pr.owner === 'p' && pr.life > 0) { const m = o.hits.find((q) => Math.hypot(q.x - pr.x, q.y - pr.y) < (q.r || 12) + (pr.rad || 3)); if (m) { if (!pr.pierce) pr.life = 0; this.riteHit(o, m); if (!(o.t > 0)) break; } } },
};
// 모든 보스 묶음에 붙인다: 대표 기술 더하기 · 겹치던 기술 빼기 · 고르기 앞에 대표 기술 먼저
export function installRites(W) {
  for (const [n, K] of Object.entries(W.k2Kits)) {
    for (const k of CUT[n] || []) delete K.skills[k]; if (K.melee) K.melee.use = K.melee.use.filter((k) => K.skills[k]);
    (K.extra ||= {}).woozy = woozy; if (!RITES[n]) continue; K.skills.sig = RITES[n];
    const pick = W[n + 'Pick'], timers = W[n + 'Timers'], old = OLD_CD[n];
    W[n + 'Pick'] = function (e, p, dist) { return this.riteDue(e, p, dist) || pick.call(this, e, p, dist); };
    if (old) W[n + 'Timers'] = function (e) { const r = timers.call(this, e); for (const k of CUT[n]) if (e[old]?.cd && k in e[old].cd) e[old].cd[k] = 9; return r; };
  }
}
