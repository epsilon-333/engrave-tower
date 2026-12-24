// 보스마다 하나뿐인 대표 기술 (2026-12-24 사용자: 비슷한 게 너무 많다 · 디자인만 다르지 않고 플레이어한테 다른 행동을 요구하게)
//   보스 하나 = 그 보스에게만 있는 「할 일」 하나. 피하기만 해서는 안 풀린다 · 해내면 보스가 크게 비틀거린다(woozy)
//   5 가면 눈으로 좇아 진짜 때리기 · 10 바위 되받아치기 · 15 재료 날라 솥에 넣기 · 20 뱃속에서 연타 · 25 바위 뒤에 숨기(magma.js heat) · 30 끝까지 끌어들였다 비키기
//   35 눈덩이 굴려 키워 들이받기 · 40 발자국 순서 외워 밟기 · 45 기어가는 팔 막기 · 50 빠져나온 혼으로 내 몸에 돌아가기 · 55 벼락을 새에게 안기기 · 60 물결을 구르기로 넘기
//   65 벽과 같은 극으로 바꿔 지나기 · 70 폭탄만 골라 때리기 · 75 여의주 들고 도망치기 · 80 숨 쉴 방울 찾기(sea.js flood) · 85 줄을 팽팽히 하고 돌아 감기 · 90 같은 글자 위에 서기
//   95 칼이 번쩍일 때 마주 치기 · 100 눈이 뜨면 멈추기(eclipse.js eye) + 내 그림자를 왕에게 끌고 가기
// CUT = 다른 보스와 하는 일이 겹쳐서 뺀 기술 (코드는 남긴다) · 그림은 render/ritefx.js ('rt…' 사건 · k2Objs 의 rt 물건)
import { DT, GROUND_RY } from './world.js';
import { k2ang } from './kit2.js';
import { T_LIQUID } from './mapgen.js';
const sky = (w, x, y) => w.voidZone && w.tileAt(x, y + 3) === T_LIQUID;

export const CUT = {
  slime: ['gulp'], horn: ['rush'], queen: ['icicles'], corpse: ['roll'], storm: ['bolt'], whale: ['song', 'shadow', 'twister'], lode: ['ground'], factory: ['magnet'],
  drg: ['mist', 'pearl'], sea: ['eel'], whp: ['veil', 'burrow', 'rain', 'pit'], pha: ['storm', 'trace'], ecl: ['annular', 'dawn', 'stars', 'dial'],
};
const OLD_CD = { horn: 'hk' }; // 제 손으로 고르던 옛 보스의 쿨타임 표
export const RITE = {
  chief: { n: [3, 3, 4], swaps: [4, 6, 8], dt: [0.5, 0.42, 0.35], gap: 46, pick: 4.5, bite: 1, k: 1.7 },
  golem: { n: [1, 2, 3], spd: 122, up: 26, r: 13, k: 1.6 },
  witch: { n: [2, 2, 3], t: [13, 12, 15], R: 84, every: 1.8, k: 2, burst: 44, bk: 0.8 },
  slime: { wind: 1.05, lock: 0.38, r: 32, need: [9, 12, 15], t: 4.2, tick: 0.8, dk: 0.25, k: 1.5 },
  horn: { n: [2, 3, 4], aim: 0.7, spd: 300, lock: 70, hw: 14, past: 78, k: 1.3 },
  snow: { t: 14, r0: 9, big: 17, max: 22, grow: 0.05, every: 1.6, k: 1.9 },
  queen: { n: [4, 5, 6], show: 0.5, step: 1.9, d: [46, 62], hit: 13, k: 1.3, bad: 0.7 },
  corpse: { n: [1, 1, 2], hp: [5, 6, 6], spd: [36, 42, 42], kb: 46, from: 128, heal: 0.04, r: 96, k: 1.5, every: 2 },
  necro: { t: [4.4, 4.0, 3.7], d: 132, gh: [3, 4, 5], k: 1.9, gk: 0.5 },
  storm: { n: [1, 2, 2], t: 2.9, near: 60, r: 40, k: 1.4, flee: 30 },
  whale: { n: [4, 5, 6], spd: 150, R: 235, beat: [1.15, 1.6], hop: 0.32, k: 0.9 },
  lode: { n: [4, 5, 6], spd: 98, from: 150, every: 2.1, pole: 60, k: 1.1 },
  factory: { n: [6, 8, 9], len: 118, spd: 56, every: 0.85, k: 0.95, ck: 0.7 },
  drg: { wait: 3.6, hold: 6, spd: 0.84, reach: 46, tele: 0.36, lunge: 62, k: 1.2, heal: 0.03 },
  whp: { L: 84, taut: 44, turns: [1, 1.25, 1.5], t: 8, tug: 1.7, pull: 24, k: 1.5 },
  pha: { n: [2, 3, 4], t: [2.7, 2.4, 2.1], d: 54, k: 1 },
  moon: { n: [3, 4, 5], hold: [0.55, 1.2], glint: 0.24, late: 0.1, k: 1 },
  ecl: { t: 9, delay: 1.15, n: [1, 1, 2], hit: [2, 3, 4], r: 11, k: 0.65 },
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
  // 5층: 가면 셋이 뒤섞인다 — 진짜를 눈으로 좇았다가 때린다
  chief: rite(27, 'rtMask', (w, e, p, mv, ph) => { const K = RITE.chief, n = K.n[ph], S = [], b = k2ang(p, e), cx = p.x + Math.cos(b) * 26, cy = p.y + Math.sin(b) * 26 - 26;
    for (let i = 0; i < n; i++) { S.push({ x: cx + (i - (n - 1) / 2) * K.gap, y: cy }); } /* 한 줄로 나란히 놓을 자리 */ { let y = null; for (const d of [0, 12, -12, 24, 36, -24, 48, 60, 74]) for (const h of y == null ? [0, 20, -20, 44, -44] : []) if (S.every((s) => at(w, s.x + h, cy + d, 7))) { y = cy + d; for (const s of S) { s.x += h; s.y = y; } break; } if (y == null) return null; } const real = w.rng.int(0, n - 1);
    return { S, M: S.map((s, i) => ({ s: i, x: s.x, y: s.y, real: i === real, z: 0 })), i: 0 }; },
  (w, o, e, p, ph) => { const K = RITE.chief;
    if (o.st === 'in') { if (o.q > 1.5) go(o, 'mix'); return; }
    if (o.st === 'mix') { if (!o.sw) { if (o.i >= K.swaps[ph]) { go(o, 'pick'); w.emit({ t: 'rtReady', x: p.x, y: p.y }); return; } const a = w.rng.int(0, o.M.length - 1), b = (a + w.rng.int(1, o.M.length - 1)) % o.M.length; o.sw = [o.M[a], o.M[b]]; o.i++; o.q = 0; w.emit({ t: 'rtSwish', x: o.M[a].x, y: o.M[a].y }); }
      const u = Math.min(1, o.q / K.dt[ph]), k = u * u * (3 - 2 * u), [A, B] = o.sw, sa = o.S[A.s], sb = o.S[B.s], h = Math.sin(u * Math.PI) * 15; A.x = sa.x + (sb.x - sa.x) * k; A.y = sa.y + (sb.y - sa.y) * k + h; B.x = sb.x + (sa.x - sb.x) * k; B.y = sb.y + (sa.y - sb.y) * k - h;
      if (u >= 1) { [A.s, B.s] = [B.s, A.s]; o.sw = null; } return; }
    if (o.st === 'pick') { o.hits = o.M.filter((m) => !m.gone); if (o.q > K.pick) { hurt(w, e, K.k, p.x, p.y, 'curse'); w.emit({ t: 'rtBite', x: p.x, y: p.y, big: true }); return end(w, o, false); } }
  }, { onHit(w, o, m) { const e = o.src; m.gone = true; if (m.real) { w.emit({ t: 'rtMaskBreak', x: m.x, y: m.y, real: true }); return end(w, o, true); } w.emit({ t: 'rtMaskBreak', x: m.x, y: m.y }); w.emit({ t: 'rtBite', x: w.player.x, y: w.player.y }); hurt(w, e, RITE.chief.bite, m.x, m.y, 'curse'); } }),

  // 10층: 골렘이 던진 바위를 때려서 되돌린다 (골렘도 받아친다)
  golem: rite(24, 'rtBoulder', (w, e, p) => ({ x: e.x, y: e.y - 2, z: 40, n: 0, a: k2ang(e, p), v: 0 }),
    (w, o, e, p, ph) => { const K = RITE.golem; o.rot = (o.rot || 0) + (o.v || 40) * DT * 0.06;
      if (o.st === 'in') { o.x = e.x; o.y = e.y; if (o.q > 1) { go(o, 'me'); o.v = K.spd; o.a = k2ang(e, p); w.emit({ t: 'rtHurl', x: o.x, y: o.y }); } return; }
      o.z += (12 - o.z) * 0.12; const T = o.st === 'me' ? p : e, d = wrap(k2ang(o, T) - o.a); o.a += o.st === 'me' ? Math.max(-1.5 * DT, Math.min(1.5 * DT, d)) : d; o.x += Math.cos(o.a) * o.v * DT; o.y += Math.sin(o.a) * o.v * DT; o.hits = o.st === 'me' ? [o] : null; o.r = K.r + 8;
      if (o.st === 'me') { if (H(p, o.x, o.y) < K.r + 4) { if (p.swingT > 0) { w.riteHit(o, o); return; } /* 치면서 파고들다 닿은 것도 친 것 */ hurt(w, e, K.k, o.x, o.y); w.knockPlayer(o.x, o.y, 70); w.emit({ t: 'rtRock', x: o.x, y: o.y }); return end(w, o, false); } if (o.q > 3.6 || (w.wallAt?.(o.x, o.y) && o.q > 0.2)) { w.emit({ t: 'rtRock', x: o.x, y: o.y }); return end(w, o, false); } }
      else if (o.st === 'him' && H(e, o.x, o.y) < e.r + 12 && o.n < K.n[ph]) { go(o, 'hold'); o.v = 0; o.mv.show = 'punch'; o.mv.showAt = w.t; o.mv.showFps = 9; o.mv.showLoop = null; w.emit({ t: 'rtRockStop', x: o.x, y: o.y }); }
      else if (o.st === 'hold' ? o.q > 0.42 : H(e, o.x, o.y) < e.r + 12) { if (o.n < K.n[ph]) { o.n++; go(o, 'me'); o.v = Math.min(K.spd + o.n * 14, Math.max(30, H(p, o.x, o.y) - 17) / 0.8); /* 붙어 있어도 0.8초는 준다 */ o.a = k2ang(e, p); w.emit({ t: 'rtHurl', x: o.x, y: o.y, hit: true }); w.emit({ t: 'shake', v: 4 }); } else { w.emit({ t: 'rtRock', x: o.x, y: o.y }); return end(w, o, true, 3.2); } } },
    { onHit(w, o) { go(o, 'him'); o.v = (o.v || 120) * 1.75; w.emit({ t: 'rtReturn', x: o.x, y: o.y, a: k2ang(o, o.src) }); } }),

  // 15층: 솥이 바라는 재료를 하나씩 날라 넣는다
  witch: rite(30, 'rtBrew', (w, e, p, mv, ph) => { const K = RITE.witch, c = around(w, p.x + (e.x - p.x) * 0.45, p.y + (e.y - p.y) * 0.45 - 10, 4, 0, 14); if (!c) return null; const L = [], a0 = w.rng.range(0, PI2); for (let i = 0; i < 3; i++) { const s = around(w, c.x, c.y, K.R, a0 + i * PI2 / 3, 7); if (!s || H(s, c.x, c.y) < 36 || L.some((q) => H(q, s.x, s.y) < 30)) return null; L.push({ ...s, hx: s.x, hy: s.y, k: i }); } return { x: c.x, y: c.y, L, want: shuffle(w, [0, 1, 2]).slice(0, K.n[ph]), i: 0, max: K.t[ph], sh: 1.6 }; },
    (w, o, e, p) => { const K = RITE.witch; if (o.st === 'in') { if (o.q > 0.8) go(o, 'go'); return; }
      const c = o.L.find((q) => q.on); if (c) { c.x = p.x; c.y = p.y; if (H(p, o.x, o.y) < 25) { c.on = false; if (c.k === o.want[o.i]) { c.done = true; o.i++; w.emit({ t: 'rtPlop', x: o.x, y: o.y, good: true }); if (o.i >= o.want.length) { w.emit({ t: 'rtBoil', x: o.x, y: o.y, ex: e.x, ey: e.y }); return end(w, o, true, 3.2); } } else { c.x = c.hx; c.y = c.hy; w.emit({ t: 'rtPlop', x: o.x, y: o.y }); w.k2Circle(e, o.x, o.y, K.burst, K.bk, 'poison'); w.knockPlayer(o.x, o.y, 46); } } }
      else { const s = o.L.find((q) => !q.done && H(p, q.x, q.y) < 13); if (s) { s.on = true; w.emit({ t: 'rtPick', x: s.x, y: s.y }); } }
      if ((o.sh -= DT) <= 0) { o.sh = K.every; w.k2Shot(e, e.x + e.dir * 12, e.y - 14, k2ang({ x: e.x + e.dir * 12, y: e.y - 14 }, p), 118, { k: 0.5, life: 2.4, rad: 5, status: 'poison', hand: 'rtGoo', col: 0 }); }
      if (o.q > o.max) { w.emit({ t: 'rtBoil', x: o.x, y: o.y, bad: true }); hurt(w, e, K.k, o.x, o.y, 'poison'); return end(w, o, false); } }),

  // 20층: 삼켜지면 마구 눌러 뱃속에서 터뜨리고 나온다
  slime: rite(26, 'rtBelly', (w, e, p) => H(e, p.x, p.y) < 190 ? { x: p.x, y: p.y } : null,
    (w, o, e, p, ph) => { const K = RITE.slime;
      if (o.st === 'in') { if (o.q < K.wind) { const s = Math.min(1, DT * 7); o.x += (p.x - o.x) * s; o.y += (p.y - o.y) * s; o.x0 = e.x; o.y0 = e.y; return; } const u = Math.min(1, (o.q - K.wind) / K.lock); if (!w.blocked(o.x, o.y, e.r)) { e.x = o.x0 + (o.x - o.x0) * u; e.y = o.y0 + (o.y - o.y0) * u; } e.jumpH = Math.sin(u * Math.PI) * 34;
        if (u >= 1) { e.jumpH = 0; w.emit({ t: 'rtGulp', x: o.x, y: o.y }); w.emit({ t: 'shake', v: 6 }); if (pd(p, o.x, o.y) < K.r) { go(o, 'in2'); o.n0 = p.taps || 0; o.dk = K.tick; } else { go(o, 'miss'); } } return; }
      if (o.st === 'miss') { if (o.q > 0.5) return end(w, o, false); return; }
      o.x = p.x = e.x; o.y = e.y; p.y = e.y + 1; p.ccT = Math.max(p.ccT || 0, 0.06); p.kb = null; o.n = (p.taps || 0) - o.n0; o.need = K.need[ph]; if (o.n > (o.ln || 0)) { o.ln = o.n; o.bump = w.t; w.emit({ t: 'rtPunch', x: e.x, y: e.y }); }
      const out = () => { const s = around(w, e.x, e.y, e.r + 26, w.rng.range(0, PI2), 7); if (s) { p.x = s.x; p.y = s.y; } p.ccT = 0; };
      if (o.n >= o.need) { out(); w.emit({ t: 'rtSplit', x: e.x, y: e.y }); return end(w, o, true, 3); }
      if ((o.dk -= DT) <= 0) { o.dk = K.tick; hurt(w, e, K.dk, e.x, e.y); }
      if (o.q > K.t) { out(); hurt(w, e, K.k, e.x, e.y); w.emit({ t: 'rtSplit', x: e.x, y: e.y, bad: true }); return end(w, o, false); } }, { own: true }),

  // 30층: 투우 — 코앞까지 끌어들였다가 마지막에 비켜야 뿔이 헛친다 (일찍 비키면 따라 꺾는다)
  horn: rite(24, 'rtBull', (w, e, p) => ({ i: 0, g: 0, a: k2ang(e, p) }),
    (w, o, e, p, ph) => { const K = RITE.horn, n = K.n[ph], mv = o.mv;
      if (o.st === 'in') { o.a = k2ang(e, p); mv.show = 'gore'; mv.showFps = 6; mv.showAt ??= w.t; if (o.q > K.aim + (o.i ? 0 : 0.5)) { go(o, 'run'); o.lk = false; o.go = 0; o.hit = false; o.near = 99; mv.show = 'rush'; mv.showAt = w.t; mv.showFps = 14; mv.showLoop = null; w.emit({ t: 'rtSnort', x: e.x, y: e.y, a: o.a }); } return; }
      if (o.st === 'run') { const d = H(e, p.x, p.y); if (!o.lk) { const q = wrap(k2ang(e, p) - o.a); o.a += Math.max(-5.5 * DT, Math.min(5.5 * DT, q)); if (d < K.lock) { o.lk = true; w.emit({ t: 'rtLock', x: p.x, y: p.y }); } }
        const s = K.spd * DT; e.dir = Math.cos(o.a) >= 0 ? 1 : -1; const mvd = w.k2Move(e, e.x + Math.cos(o.a) * s, e.y + Math.sin(o.a) * s); if (o.lk) { o.go += s; o.near = Math.min(o.near, d); }
        if (!o.hit && d < K.hw + (p.r || 5)) { o.hit = true; hurt(w, e, K.k, e.x, e.y); w.knockPlayer(e.x, e.y, 80); }
        if (!mvd || o.go > K.past + K.lock || o.q > 2.6) { o.i++; if (o.lk && !o.hit) { o.g++; w.emit({ t: 'rtOle', x: p.x, y: p.y }); } if (o.i >= n) { if (o.g >= n) { w.emit({ t: 'rtHornStuck', x: e.x + e.dir * 18, y: e.y }); return end(w, o, true, 3.2); } return end(w, o, false); } go(o, 'in'); mv.showAt = w.t; mv.showLoop = null; } } }, { own: true }),

  // 35층: 작은 눈덩이를 밀고 다니며 키워서 눈사람에게 굴린다
  snow: rite(30, 'rtSnow', (w, e, p) => { const a = k2ang(e, p), s = around(w, p.x, p.y, 40, a + 1.4, 11); return s && { x: s.x, y: s.y, r: RITE.snow.r0, vx: 0, vy: 0, sh: 2, roll: 0 }; },
    (w, o, e, p) => { const K = RITE.snow; if (o.st === 'in') { if (o.q > 0.7) go(o, 'go'); return; }
      const d = H(p, o.x, o.y); if (d < o.r + 7) { const b = k2ang(p, o), sp = Math.max(56, w.d.moveSpeed * 1.12) * (1 - (o.r - 7) * 0.012); o.vx = Math.cos(b) * sp; o.vy = Math.sin(b) * sp; const nx = o.x - Math.cos(b) * (o.r + 6.4), ny = o.y - Math.sin(b) * (o.r + 6.4); if (!w.blocked(nx, ny, p.r || 5)) { p.x = nx; p.y = ny; } }
      const nx = o.x + o.vx * DT, ny = o.y + o.vy * DT; if (!w.blocked(nx, o.y, o.r * 0.7)) o.x = nx; else o.vx *= -0.5; if (!w.blocked(o.x, ny, o.r * 0.7)) o.y = ny; else o.vy *= -0.5; const v = Math.hypot(o.vx, o.vy); o.roll += v * DT / o.r; if (v > 20) o.r = Math.min(K.max, o.r + v * DT * K.grow); o.vx *= 0.965; o.vy *= 0.965;
      if (H(e, o.x, o.y) < o.r + e.r + 3) { if (o.r >= K.big) { w.emit({ t: 'rtSnowBoom', x: o.x, y: o.y, r: o.r }); return end(w, o, true, 3.4); } const b = k2ang(e, o); o.vx = Math.cos(b) * 150; o.vy = Math.sin(b) * 150; w.emit({ t: 'rtBoing', x: o.x, y: o.y }); }
      if ((o.sh -= DT) <= 0) { o.sh = K.every; const h = { x: e.x + e.dir * 16, y: e.y - 18 }; w.k2Shot(e, h.x, h.y, k2ang(h, p), 135, { k: 0.5, life: 2.2, rad: 5, status: 'chill', hand: 'rtFlake' }); }
      if (o.q > K.t) { w.emit({ t: 'rtSnowBoom', x: p.x, y: p.y, r: 22 }); hurt(w, e, K.k, e.x, e.y, 'chill'); w.knockPlayer(e.x, e.y, 90); return end(w, o, false); } }),

  // 40층: 여왕이 밟아 보인 발자국 순서를 외워 그대로 밟는다
  queen: rite(28, 'rtWaltz', (w, e, p, mv, ph) => { const K = RITE.queen, n = K.n[ph]; for (let tr = 0; tr < 40; tr++) { const L = [{ x: p.x, y: p.y }]; let a = w.rng.range(0, PI2);
        for (let i = 0, f = 0; i < n && f < 60; f++) { const q = L[L.length - 1], b = a + w.rng.range(-2.2, 2.2), d = w.rng.range(K.d[0], K.d[1]), x = q.x + Math.cos(b) * d, y = q.y + Math.sin(b) * d * 0.85; if (!at(w, x, y, 9) || H(p, x, y) > 118 || L.some((z) => H(z, x, y) < 36)) continue; L.push({ x, y }); a = b; i++; }
        if (L.length < n + 1) continue; let ok = true; for (let i = 0; i < n && ok; i++) for (let j = i + 2; j <= n; j++) { const A = L[i], B = L[i + 1], C = L[j], vx = B.x - A.x, vy = B.y - A.y, u = Math.max(0, Math.min(1, ((C.x - A.x) * vx + (C.y - A.y) * vy) / (vx * vx + vy * vy))); if (Math.hypot(C.x - A.x - vx * u, C.y - A.y - vy * u) < 19) { ok = false; break; } } if (ok) return { L: L.slice(1), i: 0, lit: -1, bad: 0 }; } return null; },
    (w, o, e, p) => { const K = RITE.queen, n = o.L.length; o.bad -= DT;
      if (o.st === 'in') { const j = Math.floor((o.q - 0.5) / K.show); if (j !== o.lit && j >= 0 && j < n) { o.lit = j; w.emit({ t: 'rtStep', x: o.L[j].x, y: o.L[j].y, i: j }); } if (o.q > 0.5 + n * K.show + 0.35) { go(o, 'go'); o.lit = -1; w.emit({ t: 'rtReady', x: p.x, y: p.y }); } return; }
      const c = o.L[o.i]; if (H(p, c.x, c.y) < K.hit) { c.ok = true; w.emit({ t: 'rtStep', x: c.x, y: c.y, i: o.i, me: true }); o.i++; o.q = 0; if (o.i >= n) return end(w, o, true, 3); return; }
      if (o.bad <= 0) { const z = o.L.find((q, i) => i > o.i && H(p, q.x, q.y) < 9); if (z) { o.bad = 0.9; w.emit({ t: 'rtCrackIce', x: z.x, y: z.y }); hurt(w, e, K.bad, z.x, z.y, 'chill'); } }
      if (o.q > K.step + (o.i ? 0 : 0.6)) { w.emit({ t: 'rtIceUp', x: p.x, y: p.y, L: o.L }); hurt(w, e, K.k, p.x, p.y, 'chill'); return end(w, o, false); } }),

  // 45층: 떼어 던진 팔이 몸으로 기어 돌아간다 — 때릴 때마다 밀려난다 · 닿기 전에 부순다
  corpse: rite(28, 'rtArm', (w, e, p, mv, ph) => { const K = RITE.corpse, L = [], a = k2ang(e, p); for (let i = 0; i < K.n[ph]; i++) { const s = around(w, e.x, e.y, K.from, a + (K.n[ph] > 1 ? (i ? 0.8 : -0.8) : 0.35), 8); if (!s) return null; L.push({ x: s.x, y: s.y, x0: e.x, y0: e.y - 20, tx: s.x, ty: s.y, hp: K.hp[ph], hpM: K.hp[ph], kx: 0, ky: 0, r: 13, hitT: -9 }); } return { L, sh: 2 }; },
    (w, o, e, p, ph) => { const K = RITE.corpse; if (o.st === 'in') { const u = Math.min(1, Math.max(0, o.q - 0.5) / 0.45); for (const m of o.L) { m.x = m.x0 + (m.tx - m.x0) * u; m.y = m.y0 + (m.ty - m.y0) * u; m.z = Math.sin(u * Math.PI) * 46; } if (u >= 1) { go(o, 'go'); for (const m of o.L) { m.z = 0; w.emit({ t: 'rtThud', x: m.x, y: m.y }); } } return; }
      o.hits = o.L.filter((m) => m.hp > 0); for (const m of o.hits) { const kb = Math.hypot(m.kx, m.ky); let vx = m.kx, vy = m.ky; if (kb < 20) { const b = k2ang(m, e), s = K.spd[ph] * (0.5 + Math.abs(Math.sin(o.q * 5))); vx = Math.cos(b) * s; vy = Math.sin(b) * s; } m.a = k2ang(m, e); m.kx *= 0.86; m.ky *= 0.86; if (!w.blocked(m.x + vx * DT, m.y, 5)) m.x += vx * DT; if (!w.blocked(m.x, m.y + vy * DT, 5)) m.y += vy * DT;
        if (H(e, m.x, m.y) < e.r + 8) { m.hp = 0; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * K.heal); o.back = true; w.emit({ t: 'rtStitch', x: e.x, y: e.y }); } }
      if (!o.L.some((m) => m.hp > 0)) { if (!o.back) return end(w, o, true, 3.2); if (!o.pt) { o.pt = o.q; w.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: K.r, dur: 0.5 }); } if (o.q > o.pt + 0.5) { w.k2Circle(e, e.x, e.y, K.r, K.k); w.emit({ t: 'rtRock', x: e.x, y: e.y, big: true }); w.emit({ t: 'shake', v: 8 }); return end(w, o, false); } return; }
      if ((o.sh -= DT) <= 0) { o.sh = K.every; const h = { x: e.x + e.dir * 14, y: e.y - 24 }; w.k2Shot(e, h.x, h.y, k2ang(h, p), 120, { k: 0.5, life: 2.4, rad: 5, status: 'poison', hand: 'rtGoo', col: 1 }); } },
    { onHit(w, o, m) { m.hp--; m.hitT = w.t; const b = k2ang(o.src, m), v = RITE.corpse.kb * 8; m.kx = Math.cos(b) * v; m.ky = Math.sin(b) * v; w.emit({ t: m.hp > 0 ? 'rtMeat' : 'rtArmDie', x: m.x, y: m.y }); } }),

  // 50층: 혼이 몸 밖으로 뽑힌다 — 망령을 피해 내 몸으로 돌아간다
  necro: rite(27, 'rtSoul', (w, e, p, mv, ph) => { const K = RITE.necro, a = k2ang(p, e); let s = null; for (let i = 0; i < 12 && !s; i++) { const q = around(w, p.x, p.y, K.d, a + 0.5 + i * 0.6, 8); if (q && H(q, p.x, p.y) > 84) s = q; } return s && { x: p.x, y: p.y, tx: s.x, ty: s.y, max: K.t[ph], dir: p.dir || 1, G: Array.from({ length: K.gh[ph] }, (_, i) => ({ u: (i + 1) / (K.gh[ph] + 1), s: w.rng.range(0, PI2), d: i % 2 ? 1 : -1 })) }; },
    (w, o, e, p) => { const K = RITE.necro; if (o.st === 'in') { if (o.q < 0.6) { o.x = p.x; o.y = p.y; return; } const u = Math.min(1, (o.q - 0.6) / 0.35), k = u * u * (3 - 2 * u); p.x = o.x + (o.tx - o.x) * k; p.y = o.y + (o.ty - o.y) * k; p.ccT = Math.max(p.ccT || 0, 0.05); if (!o.em) { o.em = true; w.emit({ t: 'rtRip', x: o.x, y: o.y }); } if (u >= 1) { p.ccT = 0; go(o, 'go'); } return; }
      const vx = o.tx - o.x, vy = o.ty - o.y, L = Math.hypot(vx, vy); for (const g of o.G) { const s = Math.sin(o.q * 2.1 + g.s) * 50; g.x = o.x + vx * g.u - vy / L * s; g.y = o.y + vy * g.u + vx / L * s; g.cd = (g.cd || 0) - DT; g.fl = Math.cos(o.q * 2.1 + g.s) * -vy >= 0 ? 1 : -1; if (g.cd <= 0 && H(p, g.x, g.y) < 14) { g.cd = 0.9; hurt(w, e, K.gk, g.x, g.y); w.knockPlayer(o.x, o.y, 26); w.emit({ t: 'rtWail', x: g.x, y: g.y }); } }
      if (H(p, o.x, o.y) < 13) { w.emit({ t: 'rtRejoin', x: o.x, y: o.y }); return end(w, o, true, 2.6); }
      if (o.q > o.max) { p.x = o.x; p.y = o.y; hurt(w, e, K.k, o.x, o.y, 'curse'); w.emit({ t: 'rtGrabBody', x: o.x, y: o.y }); return end(w, o, false); } }),

  // 55층: 벼락 표식이 나에게 붙는다 — 떨어지는 순간 새 곁에 있으면 새가 맞는다
  storm: rite(25, 'rtBolt', (w, e, p) => ({ i: 0, g: 0, x: p.x, y: p.y, fa: k2ang(p, e) + w.rng.range(-0.7, 0.7) }),
    (w, o, e, p, ph) => { const K = RITE.storm; o.x = p.x; o.y = p.y; o.max = K.t; if (o.st === 'in') { const s = 190 * DT, d = H(e, p.x, p.y); if (d < 145) for (const k of [0, 0.6, -0.6, 1.2, -1.2]) if (w.k2Move(e, e.x + Math.cos(o.fa + k) * s, e.y + Math.sin(o.fa + k) * s)) break; e.jumpH = Math.min(14, (e.jumpH || 0) + 1); if (o.q > 0.7) go(o, 'go'); return; }
      const b = k2ang(p, e), s = K.flee * DT; if (H(e, p.x, p.y) < 160) for (const k of [0.5, -0.5, 1.2, -1.2]) if (w.k2Move(e, e.x + Math.cos(b + k) * s, e.y + Math.sin(b + k) * s)) break;
      o.close = H(e, p.x, p.y) < K.near + e.r * 0.5; if (o.q >= K.t) { o.i++; if (o.close) { o.g++; w.emit({ t: 'rtZap', x: e.x, y: e.y, fx: p.x, fy: p.y }); } else { w.emit({ t: 'rtZap', x: p.x, y: p.y }); hurt(w, e, K.k, p.x, p.y, 'shock'); } w.emit({ t: 'shake', v: 7 }); if (o.i >= K.n[ph]) { if (o.g >= K.n[ph]) { e.jumpH = 0; return end(w, o, true, 3.2); } e.jumpH = 0; return end(w, o, false); } go(o, 'in'); o.fa = k2ang(p, e) + w.rng.range(-0.7, 0.7); } }, { row: 'run' }),

  // 60층: 빈틈 없는 물결이 박자마다 퍼진다 — 닿는 순간 굴러서 넘는다 (그동안 구르기는 바로 찬다)
  whale: rite(25, 'rtSong', (w, e, p, mv, ph) => { const K = RITE.whale; let t = 0.9; return { L: Array.from({ length: K.n[ph] }, () => { const q = { at: t, r: 0 }; t += w.rng.range(K.beat[0], K.beat[1]); return q; }), x: e.x, y: e.y, bad: 0 }; },
    (w, o, e, p) => { const K = RITE.whale; if (p.dashCharges < 1) { p.dashCharges = 1; p.dashRecharge = 0; } let left = 0; const d = pd(p, o.x, o.y);
      for (const q of o.L) { if (o.el < q.at) { left++; continue; } if (!q.on) { q.on = true; w.emit({ t: 'rtNote', x: o.x, y: o.y }); } q.r += K.spd * DT; if (q.r < K.R) left++; if (!q.done && q.r > d - 4) { const hop = p.dashT > 0 || p.shadowWalk || p.leap || w.t - (p.dashTap ?? -9) < K.hop; if (hop) { q.done = q.ok = true; w.emit({ t: 'rtHop', x: p.x, y: p.y }); } else if (q.r > d + 4) { q.done = true; o.bad++; w.emit({ t: 'rtSplash', x: p.x, y: p.y }); hurt(w, e, K.k, o.x, o.y, 'chill'); w.knockPlayer(o.x, o.y, 30); } } }
      if (!left) return end(w, o, !o.bad, 3); }, { wind: 0.8 }),

  // 65층: 빨강 · 파랑 벽이 밀려온다 — 같은 색 자석을 건드려 내 극을 맞추면 그냥 지나간다
  lode: rite(27, 'rtPole', (w, e, p, mv, ph) => { const K = RITE.lode, A = around(w, p.x, p.y, K.pole, Math.PI, 9), B = around(w, p.x, p.y, K.pole, 0, 9); if (!A || !B || H(A, B.x, B.y) < 60) return null; const L = []; let c = w.rng.chance(0.5) ? 1 : 0; for (let i = 0; i < K.n[ph]; i++) { if (i && w.rng.chance(0.72)) c = 1 - c; L.push({ c, at: 1.8 + i * K.every, d: w.rng.chance(0.5) ? 1 : -1 }); } return { x: p.x, y: p.y, P: w.rng.chance(0.5) ? [A, B] : [B, A], L, me: 1 - L[0].c, bad: 0 }; },
    (w, o, e, p) => { const K = RITE.lode; o.P.forEach((q, i) => { if (H(p, q.x, q.y) < 17 && o.me !== i) { o.me = i; o.mt = w.t; w.emit({ t: 'rtSwap', x: p.x, y: p.y, c: i }); } }); let left = 0;
      for (const q of o.L) { if (o.el < q.at) { left++; continue; } if (q.x == null) { q.x = p.x - q.d * K.from; q.x1 = p.x + q.d * K.from; w.emit({ t: 'rtHum', x: p.x, y: p.y }); } const x0 = q.x; q.x += q.d * K.spd * DT; if ((q.x1 - q.x) * q.d > 0) left++; if (!q.done && (x0 - p.x) * (q.x - p.x) <= 0) { q.done = true; if (q.c === o.me) { q.ok = w.t; w.emit({ t: 'rtPass', x: p.x, y: p.y, c: q.c }); } else { o.bad++; w.emit({ t: 'rtShock', x: p.x, y: p.y, c: q.c }); hurt(w, e, K.k, q.x, p.y, 'shock'); w.knockPlayer(q.x - q.d * 20, p.y, 34); } } }
      if (!left) return end(w, o, !o.bad, 3); }),

  // 70층: 벨트에 실려 오는 것 중 폭탄만 때려 날린다 (멀쩡한 상자를 치면 경보)
  factory: rite(26, 'rtBelt', (w, e, p, mv, ph) => { const K = RITE.factory, n = K.n[ph]; for (const dy of [-26, 26, -42, 42, 0]) for (const len of [K.len, 92]) { let ok = true; for (let i = -8; i <= 8 && ok; i++) ok = at(w, p.x + i / 8 * len, p.y + dy, 7); if (!ok) continue; const B = shuffle(w, Array.from({ length: n }, (_, i) => i < Math.ceil(n / 2))), d = w.rng.chance(0.5) ? 1 : -1; return { x: p.x, y: p.y + dy, len, d, L: B.map((b, i) => ({ b, at: 1 + i * K.every, r: 11 })), bad: 0 }; } return null; },
    (w, o, e, p) => { const K = RITE.factory; let left = 0; o.hits = []; for (const m of o.L) { if (m.end) continue; left++; if (o.el < m.at) continue; if (m.fly) { m.fly += DT / 0.5; const u = Math.min(1, m.fly - 1); m.x = m.fx + (e.x - m.fx) * u; m.y = m.fy + (e.y - m.fy) * u; m.z = Math.sin(u * Math.PI) * 40 + 10 * u; if (u >= 1) { m.end = true; w.emit({ t: 'rtBlast', x: e.x, y: e.y - 8 }); w.emit({ t: 'shake', v: 4 }); } continue; }
        m.x ??= o.x - o.d * o.len; m.y = o.y; m.x += o.d * K.spd * DT; o.hits.push(m); if ((m.x - o.x) * o.d > o.len) { m.end = true; if (m.b) { o.bad++; w.emit({ t: 'rtBlast', x: m.x, y: m.y, big: true }); w.emit({ t: 'shake', v: 6 }); hurt(w, e, K.k, m.x, m.y, 'burn'); } } }
      if (!left) return end(w, o, !o.bad, 3); },
    { onHit(w, o, m) { if (m.b) { m.fly = 1; m.fx = m.x; m.fy = m.y; w.emit({ t: 'rtKick', x: m.x, y: m.y }); } else { m.end = true; o.bad++; w.emit({ t: 'rtAlarm', x: m.x, y: m.y }); hurt(w, o.src, RITE.factory.ck, m.x, m.y, 'shock'); } } }),

  // 75층: 용이 놓친 여의주를 집어 들고 쫓아오는 용에게서 달아난다
  drg: rite(27, 'rtPearl', (w, e, p) => { let s = null; const a = k2ang(e, p); for (let i = 0; i < 9 && !s; i++) { const q = around(w, p.x, p.y, 74, a + (i % 2 ? -1 : 1) * i * 0.4, 9); if (q && H(q, p.x, p.y) > 34) s = q; } return s && { x: e.x, y: e.y - 30, tx: s.x, ty: s.y, x0: e.x, y0: e.y - 30 }; },
    (w, o, e, p) => { const K = RITE.drg, lose = () => { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * K.heal); w.emit({ t: 'rtPearlLost', x: o.x, y: o.y, ex: e.x, ey: e.y }); return end(w, o, false); };
      if (o.st === 'in') { const u = Math.min(1, Math.max(0, o.q - 0.5) / 0.6); o.x = o.x0 + (o.tx - o.x0) * u; o.y = o.y0 + (o.ty - o.y0) * u; o.z = Math.sin(u * Math.PI) * 40; if (u >= 1) go(o, 'lie'); return; }
      if (o.st === 'lie') { if (H(p, o.x, o.y) < 14) { go(o, 'mine'); w.emit({ t: 'rtPick', x: o.x, y: o.y, pearl: true }); w.emit({ t: 'rtRoar', x: e.x, y: e.y }); } else if (o.q > K.wait) return lose(); return; }
      o.x = p.x; o.y = p.y; const d = H(e, p.x, p.y); if (o.lg) { o.lt += DT; if (o.lt < K.tele) return; const s = K.lunge / 0.2 * DT; w.k2Move(e, e.x + Math.cos(o.la) * s, e.y + Math.sin(o.la) * s); if (H(e, p.x, p.y) < e.r + 11) { hurt(w, e, K.k, e.x, e.y); return lose(); } if (o.lt > K.tele + 0.2) { o.lg = false; o.rest = 0.45; } return; }
      if (o.q > K.hold) { w.emit({ t: 'rtPearlBreak', x: p.x, y: p.y }); return end(w, o, true, 3.4); }
      if ((o.rest = (o.rest || 0) - DT) > 0) return; if (d < K.reach + e.r) { o.lg = true; o.lt = 0; o.la = k2ang(e, p); w.emit({ t: 'lineTele', x1: e.x, y1: e.y, x2: e.x + Math.cos(o.la) * (K.lunge + 20), y2: e.y + Math.sin(o.la) * (K.lunge + 20), dur: K.tele, color: '#8af0ff', w: 3 }); return; }
      const b = k2ang(e, p), s = w.d.moveSpeed * K.spd * (1 + o.q * 0.02) * DT; for (const k of [0, 0.5, -0.5, 1, -1]) if (w.k2Move(e, e.x + Math.cos(b + k) * s, e.y + Math.sin(b + k) * s)) break; }, { row: 'run' }),

  // 85층: 채찍 줄로 나와 묶인다 — 줄을 팽팽히 당긴 채 한 바퀴 넘게 돌아 채찍꾼을 제 줄에 감는다
  whp: rite(27, 'rtTie', (w, e, p) => H(e, p.x, p.y) < 200 ? { x: p.x, y: p.y, s: 0, a: k2ang(e, p), tg: RITE.whp.tug + 0.4 } : null,
    (w, o, e, p, ph) => { const K = RITE.whp; if (o.st === 'in') { if (o.q < 0.6) { o.x = p.x; o.y = p.y; } else if (H(e, p.x, p.y) > K.L) { const b = k2ang(p, e); p.x += Math.cos(b) * 260 * DT; p.y += Math.sin(b) * 260 * DT; } if (o.q > 0.6 && H(e, p.x, p.y) <= K.L + 2) { go(o, 'go'); o.a = k2ang(e, p); w.emit({ t: 'rtTied', x: p.x, y: p.y }); } else if (o.q > 1.8) return end(w, o, false); return; }
      o.x = p.x; o.y = p.y; let d = H(e, p.x, p.y); if (d > K.L) { const b = k2ang(p, e), s = Math.min(d - K.L, 6); if (!w.blocked(p.x + Math.cos(b) * s, p.y + Math.sin(b) * s, 4)) { p.x += Math.cos(b) * s; p.y += Math.sin(b) * s; } }
      const a = k2ang(e, p); o.tau = d > K.taut; if (o.tau) o.s += wrap(a - o.a); o.a = a; o.need = K.turns[ph] * PI2;
      if (Math.abs(o.s) >= o.need) { w.emit({ t: 'rtWrap', x: e.x, y: e.y }); return end(w, o, true, 3.6); }
      if ((o.tg -= DT) <= 0) { o.tg = K.tug; const b = k2ang(p, e); w.knockPlayer(0, 0, K.pull, { ang: b }); w.emit({ t: 'rtTug', x: p.x, y: p.y }); }
      if (o.q > K.t) { const b = k2ang(p, e); w.emit({ t: 'rtYank', x: p.x, y: p.y }); hurt(w, e, K.k, e.x, e.y); w.knockPlayer(0, 0, Math.max(0, d - 24), { ang: b }); return end(w, o, false); } }),

  // 90층: 파라오가 든 글자와 같은 글자 위에 선다 — 나머지는 햇빛에 탄다
  pha: rite(26, 'rtGlyph', (w, e, p, mv, ph) => { const K = RITE.pha, L = []; for (let i = 0; i < 4; i++) { const s = around(w, p.x, p.y, K.d, Math.PI / 4 + i * Math.PI / 2, 12); if (!s || L.some((q) => H(q, s.x, s.y) < 44)) return null; L.push(s); } const ks = shuffle(w, [0, 1, 2, 3, 4, 5]).slice(0, 4); L.forEach((s, i) => { s.k = ks[i]; }); return { x: p.x, y: p.y, L, i: 0, want: ks[w.rng.int(0, 3)], bad: 0 }; },
    (w, o, e, p, ph) => { const K = RITE.pha; o.max = K.t[ph] + (o.i ? 0 : 0.7); if (o.st === 'in') { if (o.q > 0.5) go(o, 'go'); return; }
      if (o.st === 'go') { const on = o.L.find((q) => Math.abs(p.x - q.x) < 18 && Math.abs(p.y - q.y) < 14); o.on = on; if (o.q > o.max) { const ok = on?.k === o.want; o.i++; w.emit({ t: 'rtSun', x: o.x, y: o.y, L: o.L, want: o.want }); w.emit({ t: 'shake', v: 6 }); if (!ok) { o.bad++; hurt(w, e, K.k, p.x, p.y - 10, 'burn'); } go(o, 'burn'); } return; }
      if (o.q > 0.55) { if (o.i >= K.n[ph]) return end(w, o, !o.bad, 3); const ks = shuffle(w, o.L.map((s) => s.k)); o.L.forEach((s, i) => { s.k = ks[i]; }); let q; do q = ks[w.rng.int(0, 3)]; while (q === o.want); o.want = q; w.emit({ t: 'rtFlip', x: o.x, y: o.y }); go(o, 'go'); } }),

  // 95층: 칼날이 번쩍이는 순간 마주 친다 — 박자는 매번 다르다 · 마구 누르면 헛친다
  moon: rite(25, 'rtClash', (w, e, p, mv, ph) => { const K = RITE.moon, L = []; for (let i = 0; i < K.n[ph]; i++) L.push(w.rng.range(K.hold[0], K.hold[1])); return { L, i: 0, bad: 0, tp: [], n0: p.taps || 0 }; },
    (w, o, e, p) => { const K = RITE.moon, mv = o.mv; if ((p.taps || 0) !== o.n0) { o.n0 = p.taps || 0; o.tp.push(w.t); } o.tp = o.tp.filter((t) => w.t - t < 0.75);
      if (o.st === 'in') { if (o.q > 0.7) { go(o, 'up'); } return; }
      if (o.st === 'up') { const h = o.L[o.i], d = H(e, p.x, p.y), T = 0.3 + h; if (d > 44) { const b = k2ang(e, p), s = Math.min(d - 42, 420 * DT); w.k2Move(e, e.x + Math.cos(b) * s, e.y + Math.sin(b) * s); } if (!o.sh) { o.sh = true; mv.show = 'chop'; mv.showAt = w.t; mv.showFps = 12; mv.showLoop = [3, 4]; } if (!o.gl && o.q > T - K.glint) { o.gl = w.t; w.emit({ t: 'rtGlint', id: e.id, x: e.x + e.dir * 12, y: e.y - 62 }); }
        if (!o.sw && o.q > T - 0.08) { o.sw = true; mv.showLoop = null; mv.showAt = w.t - 5 / 14; mv.showFps = 14; }
        if (o.q >= T + K.late) { const ok = o.tp.length > 0 && o.tp.length <= 2 && o.tp.some((t) => t >= o.gl - 0.03); if (ok) w.emit({ t: 'rtSpark', x: (e.x + p.x) / 2, y: (e.y + p.y) / 2 - 10 }); else { o.bad++; w.emit({ t: 'rtCut', x: p.x, y: p.y }); hurt(w, e, K.k, e.x, e.y); } w.emit({ t: 'shake', v: ok ? 5 : 7 }); o.i++; o.sh = o.sw = false; o.gl = null; go(o, 'rest'); } return; }
      if (o.q > 0.3) { if (o.i >= o.L.length) return end(w, o, !o.bad, 3.4); go(o, 'up'); } }, { own: true }),

  // 100층: 조금 전의 내가 그림자가 되어 내 길을 따라온다 — 왕 곁을 지나 그림자를 왕에게 부딪친다
  ecl: rite(28, 'rtEcho', (w, e, p, mv, ph) => ({ P: [], n: RITE.ecl.n[ph], cd: 0, x: p.x, y: p.y }),
    (w, o, e, p, ph) => { const K = RITE.ecl; o.P.push({ x: p.x, y: p.y, d: p.dir || 1, m: p.moving }); o.cd -= DT; o.E = []; for (let i = 0; i < o.n; i++) { const k = o.P.length - 1 - Math.round((K.delay * (i + 1)) / DT); if (k < 0) continue; const q = o.P[k]; o.E.push(q); if (o.P.length * DT > K.delay * (i + 1) + 0.7 && H(p, q.x, q.y) < K.r && o.cd <= 0) { o.cd = 1.3; w.emit({ t: 'rtShade', x: q.x, y: q.y }); hurt(w, e, K.k, q.x, q.y, 'curse'); }
        const G = (o.gone ||= {}); G[i] = (G[i] || 0) - DT; if (o.el > 1.8 && G[i] <= 0 && H(q, e.x, e.y) < e.r + 9) { G[i] = 1.3; o.n1 = (o.n1 || 0) + 1; w.emit({ t: 'rtShade', x: q.x, y: q.y, big: true }); w.emit({ t: 'shake', v: 6 }); } }
      if (o.n1 >= K.hit[ph]) return end(w, o, true, 3); if (o.el > K.t) { for (const q of o.E) w.emit({ t: 'rtShade', x: q.x, y: q.y }); return end(w, o, false); } }),
};
// 처음 만났을 때 한 번만 보여 주는 한마디 (2026-12-24 사용자)
export const RITE_SAY = {
  rtMask: (o) => o.st === 'pick' ? '진짜 가면을 때려!' : '진짜 가면을 눈으로 좇아!', rtBoulder: () => '바위를 때려서 돌려보내!', rtBrew: () => '솥 위에 뜬 재료를 넣어!', rtBelly: (o) => o.st === 'in2' ? '마구 때려서 나가!' : '', rtBull: () => '코앞까지 끌어들이고 비켜!',
  rtSnow: (o) => o.r >= RITE.snow.big ? '눈사람에게 굴려!' : '눈덩이를 굴려서 키워!', rtWaltz: (o) => o.st === 'in' ? '발자국 순서를 외워!' : '순서대로 밟아!', rtArm: () => '팔이 몸에 닿기 전에 부숴!', rtSoul: (o) => o.st === 'go' ? '내 몸으로 돌아가!' : '', rtBolt: () => '벼락을 달고 새에게 붙어!',
  rtSong: () => '물결이 닿을 때 굴러!', rtPole: () => '벽과 같은 색 자석을 만져!', rtBelt: () => '폭탄만 때려!', rtPearl: (o) => o.st === 'mine' ? '여의주를 들고 달아나!' : '여의주를 집어!', rtTie: () => '줄을 당긴 채 빙 돌아!', rtGlyph: () => '같은 글자 위에 서!', rtClash: () => '칼이 번쩍일 때 때려!', rtEcho: () => '그림자를 왕에게 끌고 가!',
};
const woozy = { start(w, e, p, mv) { mv.t = e.kDaze || 3; e.takeK = 1.4; e.jumpH = 0; w.emit({ t: 'rtDaze', id: e.id, dur: mv.t }); return 0; }, tick(w, e) { e.takeK = 1.4; } };

export const RiteMethods = {
  // 이번이 처음 보는 규칙이면 true (한 번 끝나면 다시는 안 뜬다 · this.hints = 저장)
  hintOnce(key) { const S = (this.hints ||= {}), L = (this.hintLive ||= {}); if (L[key] != null) { if (this.t - L[key] > 1.5) { delete L[key]; return false; } L[key] = this.t; return true; } if (S[key]) return false; S[key] = 1; L[key] = this.t; return true; },
  // 대표 기술을 쓸 때가 되었나 (모든 보스 · Pick 앞에서)
  riteDue(e, p, dist) { const n = e.def.ownKit, S = e[n + 'K']; if (!S || !RITES[n] || e.windT > 0 || (e.mvCd ?? 1) > 0 || e.isHalf || e.cgDown || e.kGone || e.sbGone || dist > 300 || !(S.cd.sig <= 0) || p.down || p.leap || this.k2Objs?.some((o) => o.src === e && o.t > 1)) return false; return this.k2Start(e, p, n, 'sig'); },
  // 근접으로 휘두르면 때릴 수 있는 물건 하나를 맞힌다 (조준한 쪽에 가장 가까운 것)
  riteStrike(R, ang) { const p = this.player; for (const o of this.k2Objs || []) { if (!o.hits?.length || !(o.t > 0)) continue; let b = null, bs = 9; const pa = Math.atan2(p.aimY, p.aimX); for (const m of o.hits) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d > Math.max(R, 26) + (m.r || 12)) continue; const a = Math.atan2(m.y - p.y, m.x - p.x), s = Math.min(Math.abs(wrap(a - pa)), Math.abs(wrap(a - ang)) + 0.25) + d * 0.002; if ((s < 1.15 || d < 16) && s < bs) { bs = s; b = m; } } if (b) this.riteHit(o, b); } },
  riteHit(o, m) { if (this.t - (m.lastHit ?? -9) < 0.12) return; m.lastHit = this.t; RITES[o.src.def.ownKit].onHit?.(this, o, m); },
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
