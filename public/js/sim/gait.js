// 보스마다 제 걸음 (2026-12-24 사용자: 모든 보스가 개성이 없어질 수 있다) — 예전엔 거북 · 뿔 기사 말고는 모두 족장처럼 옆걸음을 쳤다
// GAIT[own](w, e, p, ux, uy, l, K, ph) → [vx, vy] (길이 1 = 제 속도 · 더 길면 그만큼 빠르게). 기술을 쓰지 않는 동안에만 쓰인다
//   K = e.gt : 보스 하나의 걸음 기억 { t 흐른 시간, side 도는 쪽, vx, vy … } · 무작위는 세계의 rng를 쓰지 않는다(다른 기술이 흔들리지 않게)
import { DT, TILE, GROUND_RY } from './world.js';
import { T_LIQUID } from './mapgen.js';

const PI = Math.PI, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const rnd = (K, e) => ((K.sr = ((K.sr ?? (e.id * 2654435761 >>> 0)) * 1103515245 + 12345) >>> 0) / 4294967296);
const clear = (w, e, a, d = 24) => w.bodyRay(e, a, d) >= d - 3;
// a 쪽으로 가되 막히면 조금씩 비껴 간다
const go = (w, e, K, a, k, bad) => { for (const o of [0, 0.4, -0.4, 0.8, -0.8, 1.25, -1.25, 1.8, -1.8, 2.5, -2.5]) { const b = a + o * (K.side || 1); if (clear(w, e, b) && !bad?.(e.x + Math.cos(b) * 20, e.y + Math.sin(b) * 20)) return [Math.cos(b) * k, Math.sin(b) * k]; } return [0, 0]; };
// 미끄러지듯: 바라는 속도로 천천히 바뀐다
const ease = (K, v, q) => { K.vx = (K.vx || 0) + (v[0] - (K.vx || 0)) * q; K.vy = (K.vy || 0) + (v[1] - (K.vy || 0)) * q; return [K.vx, K.vy]; };
const flip = (w, e, K, lo, hi) => { K.sideT = (K.sideT ?? 0) - DT; if (K.sideT <= 0) { K.side = K.side ? -K.side : rnd(K, e) < 0.5 ? 1 : -1; K.sideT = lo + rnd(K, e) * (hi - lo); } };
// 한 걸음씩: 내딛고(on) 멈춘다 · 발이 닿는 순간 bossStep
const stride = (w, e, K, T, on, peak, rest, own) => { const u0 = K.u || 0, u = K.u = (u0 + DT / T) % 1; K.act = w.t; if (u < u0) K.n = (K.n || 0) + 1; if (u0 < on && u >= on) w.emit({ t: 'bossStep', own, id: e.id, x: e.x, y: e.y, dir: e.dir || 1 }); return u < on ? rest + (peak - rest) * Math.sin(u / on * PI) : rest; };
const wet = (w, x, y) => w.tileAt(x, y) === T_LIQUID || w.bog?.has(Math.floor(y / TILE) * w.tw + Math.floor(x / TILE)); // 물 · 늪
const center = (w) => w.climb?.center || w.map?.climb?.center || { x: w.tw * TILE / 2, y: w.th * TILE / 2 };
// 둘레 R 을 돈다 (안쪽이면 밀려나고 밖이면 다가온다)
const orbit = (w, e, K, ux, uy, l, R, q, k) => { const c = Math.max(-1, Math.min(1, (l - R) / 55)), tx = -uy * K.side * (1 - Math.abs(c) * 0.6) + ux * c, ty = ux * K.side * (1 - Math.abs(c) * 0.6) + uy * c, a = Math.atan2(ty, tx); if (!clear(w, e, a, 26)) { K.side = -K.side; K.sideT = 2; } return ease(K, go(w, e, K, a, k), q); };

export const GAIT = {
  // 10 이끼 골렘: 쿵 · 쿵 곧장. 물러서지 않는다
  golem: (w, e, p, ux, uy, l, K, ph) => { const s = stride(w, e, K, ph >= 2 ? 0.62 : 0.74, 0.55, 2.7, 0.3, 'golem'); return l < e.r + 20 ? [0, 0] : [ux * s, uy * s]; },
  // 15 늪 마녀: 멀찍이서 늪(물) 곁의 자리를 골라 둥실 떠 간다
  witch: (w, e, p, ux, uy, l, K) => {
    K.pickT = (K.pickT ?? 0) - DT;
    if (K.pickT <= 0 || !K.to) { K.pickT = 1.3; let best = -1e9; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + rnd(K, e), R = 118 + rnd(K, e) * 60, x = p.x + Math.cos(a) * R, y = p.y + Math.sin(a) * R * 0.85; if (w.blocked(x, y, e.r)) continue; let n = 0; for (const [ox, oy] of [[0, 0], [22, 0], [-22, 0], [0, 20], [0, -20]]) if (wet(w, x + ox, y + oy)) n++; const s = n * 0.9 - Math.hypot(x - e.x, y - e.y) * 0.012 + rnd(K, e) * 0.6; if (s > best) { best = s; K.to = { x, y }; } } }
    const T = K.to || p, d = Math.hypot(T.x - e.x, T.y - e.y); return ease(K, d < 8 ? [0, 0] : go(w, e, K, Math.atan2(T.y - e.y, T.x - e.x), l < 80 ? 1.7 : 1.15), 0.07);
  },
  // 20 슬라임 왕: 움츠렸다 통 튀어 나아간다 (떠 있을 때만 움직인다)
  slime: (w, e, p, ux, uy, l, K, ph) => { const T = ph >= 2 ? 0.56 : 0.68, u0 = K.u || 0, u = K.u = (u0 + DT / T) % 1, air = u > 0.4; K.act = w.t; if (u < u0) w.emit({ t: 'bossStep', own: 'slime', id: e.id, x: e.x, y: e.y, half: e.isHalf }); e.jumpH = air ? Math.sin((u - 0.4) / 0.6 * PI) * (e.isHalf ? 9 : 14) : 0; K.hop = air; if (u0 <= 0.4 && air) { K.ax = ux; K.ay = uy; } return !air || l < e.r + 4 ? [0, 0] : [(K.ax ?? ux) * 3.1, (K.ay ?? uy) * 3.1]; },
  // 25 용암 거북: 네 발로 쿵쿵 · 한순간도 멈추지 않고 곧장. 내가 앞을 막아서면 몸으로 밀고 간다
  turtle: (w, e, p, ux, uy, l, K, ph) => { const T = [0.86, 0.76, 0.66][ph], u0 = K.u || 0, u = K.u = (u0 + DT / T) % 1; K.act = w.t; for (const q of [0.25, 0.75]) if (u0 < q && u >= q) w.emit({ t: 'bossStep', own: 'turtle', id: e.id, x: e.x + (q < 0.5 ? 9 : -9), y: e.y, dir: e.dir || 1 });
    if (l < e.r + (p.r || 5) + 2 && K.lx != null) { const mx = e.x - K.lx, my = e.y - K.ly, m = Math.hypot(mx, my); if (m > 0 && m < 4 && !p.down && !p.kb && !w.blocked(p.x + ux * m, p.y + uy * m, p.r || 5)) { p.x += ux * m; p.y += uy * m; } } K.lx = e.x; K.ly = e.y;
    const s = (l > 120 ? 1.7 : 1.25) * (0.72 + 0.56 * Math.sin(u * PI * 2) ** 2); return l < e.r - 4 ? [0, 0] : [ux * s, uy * s]; },
  // 30 뿔 기사: 고개를 숙이고 곧장 · 멀면 황소처럼 내달린다(발굽마다 불티) · 코앞까지 밀고 들어온다
  horn: (w, e, p, ux, uy, l, K) => { K.far = l > (K.far ? 82 : 116); const T = K.far ? 0.4 : 0.54, u0 = K.u || 0, u = K.u = (u0 + DT / T) % 1; K.act = w.t; for (const q of [0.12, 0.62]) if (u0 < q && u >= q) w.emit({ t: 'bossStep', own: 'horn', id: e.id, x: e.x, y: e.y, dir: e.dir || 1, half: !K.far });
    const s = K.far ? 2 : 1.35; return l < e.r + 8 ? [0, 0] : ease(K, [ux * s, uy * s], 0.14); },
  // 35 서리 눈사람: 뒤뚱뒤뚱 눈을 다지며 온다 · 얼음판에 오르면 두 팔을 벌리고 쌩 미끄러진다
  snow: (w, e, p, ux, uy, l, K) => { K.t = (K.t || 0) + DT; K.act = w.t; flip(w, e, K, 1.6, 2.8); const ice = K.ice = w.onIce(e.x, e.y), u0 = K.u || 0, u = K.u = (u0 + DT / 1.2) % 1; if (!ice && (u < u0 || (u0 < 0.5 && u >= 0.5))) w.emit({ t: 'bossStep', own: 'snow', id: e.id, x: e.x, y: e.y, dir: u < 0.5 ? 1 : -1 }); const sw = Math.sin(K.t * 5.2) * 0.75, f = l > 120 ? 1 : l < 78 ? -0.35 : 0.1, sd = l > 120 ? 0 : 0.8 * K.side, vx = ux * f - uy * (sd + sw), vy = uy * f + ux * (sd + sw), a = Math.atan2(vy, vx), k = Math.min(1.3, Math.hypot(vx, vy)); return ice ? ease(K, go(w, e, K, a, 2.6), 0.035) : ease(K, go(w, e, K, a, k), 0.3); },
  // 40 얼음 여왕: 멀리서 크게 원을 그리며 미끄러진다
  queen: (w, e, p, ux, uy, l, K) => { const s0 = K.side; flip(w, e, K, 3.6, 6); K.act = w.t; K.turn = Math.max(0, (K.turn || 0) - DT); if (s0 && K.side !== s0) K.turn = 0.5; const v = orbit(w, e, K, ux, uy, l, 160, 0.05, l < 95 ? 2.1 : 1.55), m = Math.hypot(v[0], v[1]); K.push = m > 0.9 ? ((K.push || 0) + DT / 1.05) % 1 : 0.5; if ((K.sk = (K.sk || 0) - DT) <= 0) { K.sk = 0.05; const sp = K.turn > 0.44; w.emit({ t: 'qnSkate', id: e.id, x: e.x + (K.turn > 0 ? Math.cos(K.turn * 25) * 7 : (K.push < 0.5 ? -3 : 3)), y: e.y + (K.turn > 0 ? Math.sin(K.turn * 25) * 4 : 0), spray: sp, vx: v[0] * 60, vy: v[1] * 40 }); } return v; },
  // 45 시체골렘: 한쪽 다리를 질질 끌다가 와락 다가온다
  corpse: (w, e, p, ux, uy, l, K, ph) => { const T = ph >= 2 ? 1.05 : 1.35, u0 = K.u || 0, u = K.u = (u0 + DT / T) % 1, go1 = u > 0.62; K.act = w.t; if (u < u0) K.n = (K.n || 0) + 1; if (u0 < 0.62 && go1) w.emit({ t: 'bossStep', own: 'corpse', id: e.id, x: e.x, y: e.y, dir: e.dir || 1 }); const s = go1 ? 0.5 + 2.6 * Math.sin((u - 0.62) / 0.38 * PI) : 0.5; return l < e.r + 14 ? [0, 0] : [ux * s, uy * s]; },
  // 50 사령술사: 부하를 사이에 두고 그 뒤로 숨는다 · 부하가 없으면 뒷걸음
  necro: (w, e, p, ux, uy, l, K) => {
    const M = w.k2Minions(e); flip(w, e, K, 1.5, 3);
    if (M.length) { let x = 0, y = 0; for (const m of M) { x += m.x; y += m.y; } x /= M.length; y /= M.length; const a = Math.atan2(y - p.y, x - p.x), R = Math.max(110, Math.hypot(x - p.x, y - p.y) + 46), tx = p.x + Math.cos(a) * R, ty = p.y + Math.sin(a) * R, d = Math.hypot(tx - e.x, ty - e.y); return ease(K, d < 14 ? [0, 0] : go(w, e, K, Math.atan2(ty - e.y, tx - e.x), 1.2), 0.1); }
    return ease(K, l < 120 ? go(w, e, K, Math.atan2(-uy, -ux), 1.05) : l > 175 ? [ux * 0.7, uy * 0.7] : go(w, e, K, Math.atan2(ux * K.side, -uy * K.side), 0.5), 0.1);
  },
  // 55 폭풍 새: 한시도 멈추지 않고 나를 돈다 (가까워졌다 멀어졌다)
  storm: (w, e, p, ux, uy, l, K, ph) => { K.t = (K.t || 0) + DT; K.act = w.t; flip(w, e, K, 3.2, 5.5); return orbit(w, e, K, ux, uy, l, 128 + Math.sin(K.t * 1.1) * 34, 0.07, ph >= 2 ? 2.1 : 1.8); },
  // 60 하늘 고래: 땅 한가운데를 차지하고 나를 가장자리에 둔다
  whale: (w, e, p, ux, uy, l, K) => { const c = center(w), d = Math.hypot(c.x - e.x, c.y - e.y); K.side ||= 1; return ease(K, d > 26 ? go(w, e, K, Math.atan2(c.y - e.y, c.x - e.x), 1.25) : l > 130 ? [ux * 0.35, uy * 0.35] : [0, 0], 0.05); },
  // 65 공장관리자: 제 기계 · 기름을 나와 저 사이에 둔다 · 서두르지 않는다
  factory: (w, e, p, ux, uy, l, K) => {
    K.pickT = (K.pickT ?? 0) - DT; K.side ||= 1;
    if (K.pickT <= 0 || !K.to) { K.pickT = 0.9; const H = (w.k2Objs || []).filter((o) => o.kind === 'fmOil' && o.t > 1), c = center(w); let best = -1e9;
      for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, R = 118, x = p.x + Math.cos(a) * R, y = p.y + Math.sin(a) * R * 0.85; if (w.blocked(x, y, e.r)) continue; let s = -Math.hypot(x - e.x, y - e.y) * 0.014 - Math.hypot(x - c.x, y - c.y) * 0.003; for (const o of H) { const vx = p.x - x, vy = p.y - y, u = Math.max(0, Math.min(1, ((o.x - x) * vx + (o.y - y) * vy) / (vx * vx + vy * vy || 1))); if (Math.hypot(o.x - x - vx * u, o.y - y - vy * u) < o.r + 4) s += 1.4; if (Math.hypot(o.x - x, (o.y - y) / GROUND_RY) < o.r + 14) s -= 3; } if (s > best) { best = s; K.to = { x, y }; } } }
    const T = K.to || p, d = Math.hypot(T.x - e.x, T.y - e.y); const bad = (x, y) => (w.k2Objs || []).some((o) => o.kind === 'fmOil' && Math.hypot(o.x - x, (o.y - y) / GROUND_RY) < o.r + 6); // 제 기름은 밟지 않는다
    return ease(K, d < 8 ? [0, 0] : go(w, e, K, Math.atan2(T.y - e.y, T.x - e.x), Math.min(1.35, 0.5 + d / 60), bad(e.x, e.y) ? null : bad), 0.12);
  },
  // 70 뇌철 군주: 둥실 떠서 무겁게 흐른다 (멈추는 데도 한참)
  lode: (w, e, p, ux, uy, l, K) => { flip(w, e, K, 2.6, 4.4); return orbit(w, e, K, ux, uy, l, 112, 0.025, 1.05); },
  // 75 해룡: 구불구불 헤엄쳐 와 나를 스쳐 지나갔다가 다시 돌아온다
  drg: (w, e, p, ux, uy, l, K, ph) => { K.t = (K.t || 0) + DT; if (K.past > 0) K.past -= DT; else { const want = Math.atan2(uy, ux), d = wrap(want - (K.h ?? want)); K.h = (K.h ?? want) + Math.max(-3.4 * DT, Math.min(3.4 * DT, d)); if (l < 58) K.past = 0.9; } const a = K.h + Math.sin(K.t * 4.4) * 0.75; if (!clear(w, e, a, 26)) { K.past = 0; K.h = Math.atan2(uy, ux); return go(w, e, K, K.h, 1); } return [Math.cos(a) * (ph >= 2 ? 1.6 : 1.4), Math.sin(a) * (ph >= 2 ? 1.6 : 1.4)]; },
  // 80 바다의 왕: 서두르지 않고 곧장 밀고 온다 · 물이 찬 방에서는 물살을 타고 미끄러지듯 빨라진다
  sea: (w, e, p, ux, uy, l, K) => { K.side ||= 1; const v = w.seaFlood ? 1.5 : 1.05; return ease(K, l < 62 ? [0, 0] : [ux * v, uy * v], w.seaFlood ? 0.04 : 0.08); },
  // 85 전갈 채찍꾼: 채찍 끝이 닿는 거리를 지킨다 · 파고들면 재빨리 빠진다
  whp: (w, e, p, ux, uy, l, K) => {
    flip(w, e, K, 0.7, 1.4); const back = Math.atan2(-uy, -ux);
    if (l < 90) { let best = back, room = -1; for (const o of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const r = w.bodyRay(e, back + o, 70) - Math.abs(o) * 8; if (r > room) { room = r; best = back + o; } } return ease(K, [Math.cos(best) * 1.45, Math.sin(best) * 1.45], 0.25); }
    return ease(K, go(w, e, K, l > 128 ? Math.atan2(uy, ux) : Math.atan2(ux * K.side, -uy * K.side), l > 128 ? 1.15 : 0.9), 0.2);
  },
  // 90 파라오: 방 한가운데에 떠 있다 · 붙으면 느긋이 물러난다
  pha: (w, e, p, ux, uy, l, K) => { const c = center(w), d = Math.hypot(c.x - e.x, c.y - e.y); K.side ||= 1; return ease(K, l < 72 ? go(w, e, K, Math.atan2(-uy, -ux), 0.8) : d > 30 ? go(w, e, K, Math.atan2(c.y - e.y, c.x - e.x), 0.55) : [0, 0], 0.04); },
  // 95 달의 기사: 한 걸음 · 멈춤 · 한 걸음. 곧장 온다
  moon: (w, e, p, ux, uy, l, K, ph) => { const s = stride(w, e, K, ph >= 2 ? 0.72 : 0.88, 0.45, 3.0, 0.24, 'moon'); return l < 44 ? [0, 0] : [ux * s, uy * s]; },
  // 100 일식의 왕: 처음엔 거의 걷지 않는다 · 해가 가려질수록 다가온다
  ecl: (w, e, p, ux, uy, l, K, ph) => { const s = stride(w, e, K, [1.25, 0.95, 0.72][ph], 0.5, [1.7, 2.6, 3.4][ph], 0.3, 'ecl'); return l < 60 ? [0, 0] : [ux * s, uy * s]; },
};

export const STEPPER = new Set(['horn', 'golem', 'turtle', 'slime', 'corpse', 'sea', 'moon', 'ecl']); // 길을 돌아갈 때도 같은 걸음

// 나까지 몸이 트여 있을 때 제 걸음 (막혔으면 null → 길찾기)
export function gaitDir(w, e, p, l, ux, uy) {
  const f = GAIT[e.def.ownKit]; if (!f) return null;
  const K = (e.gt ||= { t: 0 }); e.speedBoost = 1; K.lastT = w.t;
  return f(w, e, p, ux, uy, l, K, Math.min(2, e.bphase || 0));
}
