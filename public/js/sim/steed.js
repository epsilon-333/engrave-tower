// 30층 뿔 기사의 새 기술 둘 (climbRift.ownKit = 'horn' · 2026-12-22 사용자: 스킬은 열다섯 개 이상 · 각기 다른 이펙트) — 먼저 있던 열넷은 sim/horn.js
//   유령 군마(불타는 군마 떼가 줄지어 방을 가로지른다 · 한 줄은 비어 있다) · 거대한 뿔(땅에서 두 뿔이 솟아 집게처럼 맞물린다 · 물리면 잠깐 굳는다)
// 그림은 render/steedfx.js ('hs…' 사건 · k2Objs 의 hs 물건)
import { DT, GROUND_RY } from './world.js';
import { joinKit } from './kit2.js';

export const STEED = {
  gore: { wind: 0.6, n: [2, 3, 4], every: 0.75, tele: 0.55, r: 42, k: 1.35, stay: 0.55, stun: 0.45, lead: 0.35 },
};
const C = STEED;
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const SK = {
  gore: { cd: 11, cd0: 2, when: () => 2,
    start(w, e, p, mv, ph) { const K = C.gore, n = K.n[ph]; mv.t = K.wind + 0.6;
      for (let i = 0; i < n; i++) w.k2Later(e, K.wind * 0.5 + i * K.every, () => { const q = ahead(w, i ? K.lead : 0.15), s = w.k2Spot(q.x, q.y, 6) || q; w.emit({ t: 'telegraphCircle', x: s.x, y: s.y, r: K.r, dur: K.tele }); w.k2Obj({ kind: 'hsGore', src: e, x: s.x, y: s.y, r: K.r, tele: K.tele, t: K.tele + K.stay + 0.35, tick(_, o) { if (o.hit || o.el < K.tele) return; o.hit = true; if (w.k2Circle(e, o.x, o.y, K.r, K.k, 'bleed')) w.ccPlayer?.({ stun: K.stun }); w.emit({ t: 'hsClamp', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 7 }); } }); });
      return K.wind; } },
};
export const STEED_KIT = { gap: [0.45, 0.8], skills: SK };
export const joinSteed = (old) => joinKit('horn', STEED_KIT, old, { share: 0.2, first: (w, e, p, d) => { const K = e.hk || {}, h = e.hp / e.maxHp; return (!K.ignited && h < 0.7) || (h < 0.4 && (K.cd?.cage ?? 1) <= 0) || (K.meleeT > 2 && (K.cd.flare <= 0 || K.cd.spin <= 0)); } });
