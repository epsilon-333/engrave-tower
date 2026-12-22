// 30층 뿔 기사의 새 기술 둘 (climbRift.ownKit = 'horn' · 2026-12-22 사용자: 스킬은 열다섯 개 이상 · 각기 다른 이펙트) — 먼저 있던 열넷은 sim/horn.js
//   유령 군마(불타는 군마 떼가 줄지어 방을 가로지른다 · 한 줄은 비어 있다) · 거대한 뿔(땅에서 두 뿔이 솟아 집게처럼 맞물린다 · 물리면 잠깐 굳는다)
// 그림은 render/steedfx.js ('hs…' 사건 · k2Objs 의 hs 물건)
import { DT, GROUND_RY } from './world.js';
import { joinKit } from './kit2.js';

export const STEED = {
  steeds: { wind: 0.9, waves: [1, 2, 3], lanes: 6, gap: 27, every: 1.15, tele: 0.75, spd: 330, from: 215, w: 11, len: 26, k: 1.15, push: 60 },
  gore: { wind: 0.6, n: [2, 3, 4], every: 0.75, tele: 0.75, r: 33, k: 1.35, stay: 0.55, stun: 0.45, lead: 0.35 },
};
const C = STEED;
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const SK = {
  steeds: { cd: 15, cd0: 3, when: () => 2,
    start(w, e, p, mv, ph) { const K = C.steeds, n = K.waves[ph]; mv.t = K.wind + 0.7; w.emit({ t: 'hsCall', id: e.id, x: e.x, y: e.y, dur: K.wind });
      let d0 = w.rng.chance(0.5) ? 1 : -1, last = -1;
      for (let i = 0; i < n; i++) w.k2Later(e, K.wind * 0.6 + i * K.every, () => { const d = i % 2 ? -d0 : d0, q = ahead(w, 0.25), y0 = q.y - (K.lanes - 1) / 2 * K.gap; let hole = w.rng.int(1, K.lanes - 2); if (hole === last) hole = hole === 1 ? 2 : hole - 1; last = hole;
        w.emit({ t: 'hsHorn', x: q.x, y: q.y });
        for (let j = 0; j < K.lanes; j++) { if (j === hole) continue; const y = y0 + j * K.gap, st = (j * 2 % 3) * 0.07; w.k2Obj({ kind: 'hsSteed', src: e, cx: q.x, x: q.x - d * K.from, y, dir: d, from: K.from, w: K.w, tele: K.tele + st, j, t: K.tele + st + K.from * 2 / K.spd, tick(_, o) { if (o.el < o.tele) return; o.x += d * K.spd * DT; if (!o.hit && w.k2Hit(e, (g) => Math.abs(g.x - o.x) < K.len && Math.abs(g.y - o.y) < K.w + (g.r || 5) * 0.5, K.k, o.x - d * 20, o.y, 'burn')) { o.hit = true; w.knockPlayer(o.x - d * 30, o.y, K.push, { t: 0.2 }); w.emit({ t: 'hsTrample', x: w.player.x, y: w.player.y }); } } }); } });
      return K.wind; } },
  gore: { cd: 11, cd0: 2, when: () => 2,
    start(w, e, p, mv, ph) { const K = C.gore, n = K.n[ph]; mv.t = K.wind + 0.6;
      for (let i = 0; i < n; i++) w.k2Later(e, K.wind * 0.5 + i * K.every, () => { const q = ahead(w, i ? K.lead : 0.15), s = w.k2Spot(q.x, q.y, 6) || q; w.emit({ t: 'telegraphCircle', x: s.x, y: s.y, r: K.r, dur: K.tele }); w.k2Obj({ kind: 'hsGore', src: e, x: s.x, y: s.y, r: K.r, tele: K.tele, t: K.tele + K.stay + 0.35, tick(_, o) { if (o.hit || o.el < K.tele) return; o.hit = true; if (w.k2Circle(e, o.x, o.y, K.r, K.k, 'bleed')) w.ccPlayer?.({ stun: K.stun }); w.emit({ t: 'hsClamp', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 7 }); } }); });
      return K.wind; } },
};
export const STEED_KIT = { gap: [0.45, 0.8], skills: SK };
export const joinSteed = (old) => joinKit('horn', STEED_KIT, old, { share: 0.2, first: (w, e, p, d) => { const K = e.hk || {}, h = e.hp / e.maxHp; return (!K.ignited && h < 0.7) || (h < 0.4 && (K.cd?.cage ?? 1) <= 0) || (K.meleeT > 2 && (K.cd.flare <= 0 || K.cd.spin <= 0)); } });
