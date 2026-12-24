// 물에 잠긴 곳 (탑 71~80층 바다 신전 · 80층 바다의 왕 「가라앉히기」 · 2026-12-22 사용자: 숨 쉴 수 있는 곳과 잠긴 곳을 오가며 숨을 조절한다)
//  map.climb.wet: 칸마다 깊이 · 물 높이(gz.tide)보다 깊으면 잠긴 곳 (sim/zone3.js) · w.seaFlood: 방 전체가 잠기고 공기방울(spots) 안에서만 숨을 쉰다
import { TILE } from './mapgen.js';
const DT = 1 / 60;
export const WET = { breath: 9, fill: 5, dmg: 0.05, slow: 0.86 }; // 숨 9초 · 뭍에서는 다섯 배로 찬다 · 다하면 1초마다 최대 체력 5%
export function wetAt(w, x, y) {
  const F = w.seaFlood; if (F && !F.spots.some((s) => s.t > 0 && Math.hypot(x - s.x, (y - s.y + 12) / 0.86) < s.r) /* 그린 방울과 같은 넓이 */) return true;
  const Z = w.climb?.gz, m = w.map.climb?.wet; if (!m || Z?.tide == null || Z.airs.some((a) => Math.hypot(x - a.x, (y - a.y + 8) * 1.2) < 25)) return false; return m.lv[Math.floor(y / TILE) * w.tw + Math.floor(x / TILE)] > 1 - Z.tide;
}
// 가장 가까운 숨 쉴 곳: 공기방울 · 공기 구멍 · 물 밖 땅 (화살표가 가리킨다 · render/zonefx.js)
export function airAt(w, p) {
  let best = null, bd = 1e9; const add = (x, y, k = 1) => { const d = Math.hypot(x - p.x, y - p.y) * k; if (d < bd) { bd = d; best = { x, y }; } }, F = w.seaFlood;
  if (F) { for (const s of F.spots) if (s.t > 0.5) add(s.x, s.y - 6, s.t < 1.4 ? 1.6 : 1); return best; }
  const Z = w.climb?.gz, m = w.map.climb?.wet; if (!m || Z?.tide == null) return null; for (const a of Z.airs) add(a.x, a.y - 4);
  const cx = Math.floor(p.x / TILE), cy = Math.floor(p.y / TILE); for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) { const X = (cx + x) * TILE + 8, Y = (cy + y) * TILE + 8; if (cx + x < 1 || cy + y < 1 || cx + x >= w.tw - 1 || m.lv[(cy + y) * w.tw + cx + x] > 1 - Z.tide - 0.03 || w.blocked(X, Y, 6)) continue; add(X, Y); }
  return best;
}
export const WetMethods = {
  wetTick(p) {
    if (this.seaFlood && (this.seaFlood.t -= DT) <= 0) this.seaFlood = null;
    const on = !!(this.seaFlood || this.map.climb?.wet); if (!on) { if (p.wetOn) { p.breath = null; p.wetOn = p.inWet = false; } return false; }
    const F = this.seaFlood, max = (F ? F.air : WET.breath) * (this.f?.has('gills') ? 1.6 : 1) + (this.hasKnack?.('swimmer') ? 3 : 0);
    if (!p.wetOn || p.breath == null) { p.wetOn = true; p.breath = max; } p.breathMax = max; p.breath = Math.min(max, p.breath);
    const was = p.inWet, inf = !!p.buffs.waterBreath || this.f?.has('deepBreath'); p.inWet = wetAt(this, p.x, p.y);
    if (p.inWet !== was) this.emit({ t: p.inWet ? 'wetIn' : 'wetOut', x: p.x, y: p.y });
    if (inf) p.breath = max; else if (p.inWet) p.breath = Math.max(0, p.breath - DT); else p.breath = Math.min(max, p.breath + DT * WET.fill);
    if (p.breath <= 0 && !this.over) { p.drownT = (p.drownT ?? 0) - DT; if (p.drownT <= 0) { p.drownT = 1; this.hurtPlayer(this.d.maxHp * (F ? F.dmg : WET.dmg), 'phys', null, { direct: true }); this.emit({ t: 'text', x: p.x, y: p.y - 26, text: '숨이 막힌다!', color: '#9fd8ff' }); } } else p.drownT = 0;
    return true;
  },
};
