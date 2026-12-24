// 보스의 흐름 (2026-12-24 사용자: 보스마다 개성) — 앞 기술이 나를 몰아넣은 자리에 뒤 기술이 이어지고(chain) · 큰 기술 뒤에는 숨을 고른다(rest = 눈에 보이는 빈틈)
// FLOW[own] = {
//   chain: { 앞 기술: [[뒤 기술, 확률 | [1·2·3단계 확률], { wait 초, when(w, e, p, mv, ph) }], …] },   위에서부터 하나만 · 한 번 이으면 every초 동안 다시 안 잇는다
//   rest:  { 기술: 초 | [1·2·3단계 초] | (w, e, p, mv, ph) → 초 }, row: { 기술: 그림 줄 }              줄이 없으면 'rest'
//   every: 이음 사이 (기본 5초) }
// 크게 비틀거리는 것(받는 피해 ×1.4)은 sim/rites.js woozy · 여기 rest 는 그냥 쉬는 것이다
import { DT } from './world.js';
import { reachOk } from '../data/bossreach.js';

const at = (v, ph) => (Array.isArray(v) ? v[Math.min(v.length - 1, ph)] : v);
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const objs = (w, k) => (w.k2Objs || []).filter((o) => o.kind === k && o.t > 0);

export const FLOW = {
  // 65 공장관리자: 두 수를 이어 둔다 — 압착기로 벽에서 몰아내고 주먹 · 가시로 줄을 비우고 그 줄에 주먹 · 셔터를 내리고 문에 미사일 · 기름으로 밀어 넣고 레이저
  factory: { every: 2.4,
    chain: { press: [['rocket', 0.85, { wait: 0.25 }]], spikes: [['rocket', [0.8, 0.9, 1], { wait: 0 }]], shutter: [['missiles', 1, { wait: 0.1 }]],
      punch: [['lasers', 1, { wait: 0.05, when: (w, e, p) => objs(w, 'fmOil').some((o) => !o.lit && D(o, p) < o.r + 14) }]], oil: [['lasers', [0.55, 0.75, 0.9], { wait: 0.35, when: (w, e, p) => objs(w, 'fmOil').some((o) => !o.lit && D(o, p) < o.r) }]] },
    rest: { overload: 2.4, rocket: (w, e, p, mv) => (mv.from ? 0.85 : 0), missiles: (w, e, p, mv) => (mv.from ? 0.7 : 0) } },
};

const REST = {
  start(w, e, p, mv) { mv.t = e.kRest || 1; e.jumpH = 0; mv.row = e.kRestRow; if (mv.row) { mv.show = mv.row; mv.showAt = w.t; mv.showFps = 8; mv.showLoop = 'all'; } w.emit({ t: 'bossRest', own: e.def.ownKit, id: e.id, x: e.x, y: e.y, dur: mv.t }); return 0; },
  tick(w, e, p, mv) { if (mv.t <= 0) e.mvCd = Math.min(e.mvCd ?? 0, 0.15); }, // 쉬고 나면 곧바로 다시 움직인다
};

// 기술이 제 손으로 끝났을 때만 (기절 · 빙결로 끊긴 것은 잇지 않는다)
function flowEnd(w, e, p, mv, n, F) {
  const ph = Math.min(2, e.bphase || 0), k = mv.k; if (k === 'rest' || k === 'woozy' || k === 'dazed') return;
  if (w.t - (e.flowAt ?? -99) > (F.every ?? 5) && !p.down) for (const [to, q, o = {}] of F.chain?.[k] || []) {
    if (o.when && !o.when(w, e, p, mv, ph)) continue; if (!w.rng.chance(at(q, ph))) continue;
    e.flowAt = w.t; e.k2Next = { k: to, at: w.t + (o.wait ?? 0.1), till: w.t + (o.wait ?? 0.1) + 1.4, from: k }; return;
  }
  const r = F.rest?.[k], t = typeof r === 'function' ? r(w, e, p, mv, ph) : r != null ? at(r, ph) : 0;
  if (t > 0) { e.kRest = t; e.kRestRow = F.row?.[k] || null; w.k2Start(e, p, n, 'rest'); }
}

export function installFlow(W) {
  for (const [n, K] of Object.entries(W.k2Kits)) {
    const F = FLOW[n]; (K.extra ||= {}).rest ||= REST; const pick = W[n + 'Pick'], tick0 = W[n + 'Tick'];
    const tick = W[n + 'Tick'] = function (e, p, mv, ...a) { if (e.gt?.hop) { e.gt.hop = 0; e.jumpH = 0; } return tick0.call(this, e, p, mv, ...a); }; // 통통 튀며 걷다 기술을 시작하면 땅에 내려선 채로
    if (!F) continue;
    W[n + 'Pick'] = function (e, p, dist) { const q = e.k2Next; // 이어질 기술이 있으면 그것부터
      if (q) { if (this.t < q.at) return false; e.k2Next = null; if (this.t <= q.till && !(e.windT > 0) && !p.down && reachOk(n, q.k, dist) && this[n + 'Start'](e, p, q.k)) { if (e.mv) e.mv.from = q.from; return true; } }
      return pick.call(this, e, p, dist); };
    W[n + 'Tick'] = function (e, p, mv, ...a) { const r = tick.call(this, e, p, mv, ...a); if (!e.mv && !e.dead && !e.isHalf) flowEnd(this, e, p, mv, n, F); return r; };
  }
}
