// 얼음판 (2026-12-24: sim/frost.js 에서 떼어 냄): 35층 눈사람 · 40층 얼음 여왕이 얼린 바닥 — 밟으면 미끄러진다 (걷기는 world.js 의 p.slipT) · 그림은 render/ice.js
// World.prototype 에 붙는다. 메서드 안의 this 는 World
import { DT } from './world.js';
const on = (o, x, y) => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.r;
export const IceMethods = {
  frostIceAt(x, y, r, t, by = null) { (this.frostIce ||= []).push({ x, y, r, t, max: t, by }); this.emit({ t: 'iceNew', x, y, r }); },
  onIce(x, y, by = null) { return !!this.frostIce?.some((o) => (!by || o.by !== by) && on(o, x, y)); }, // by: 방금 제가 깐 길은 빼고
  // 판정 묶음 (test(q) 인 모두에게 · 맞혔으면 true) — 뇌철 군주도 쓴다
  frostHit(e, test, k, fx, fy, status = 'chill', opt = {}) { return this.k2Hit(e, test, k, fx, fy, status, opt); },
  updateFrost() {
    const p = this.player, L = this.frostIce;
    if (L?.length) { for (const o of L) o.t -= DT; this.frostIce = L.filter((o) => o.t > 0); if (!(p.airT > 0) && this.onIce(p.x, p.y)) p.slipT = 0.12; }
    for (const m of this.enemies) if (m.def?.hop && !m.dead) { // 미니 눈골렘: 통통 튀며 다가온다 (떠 있을 때만 앞으로)
      m.hopU = ((m.hopU ?? Math.random()) + DT / 0.42) % 1; const air = Math.sin(m.hopU * Math.PI);
      m.jumpH = air * 9; m.speedMul = 0.15 + air * 1.9;
      if (m.hopU < m.hopPrev) this.emit({ t: 'iceHop', x: m.x, y: m.y }); m.hopPrev = m.hopU;
    }
  },
};
