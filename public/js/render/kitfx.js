// 새 보스 이펙트를 렌더러에 잇는다: 사건 → 목록 · 바닥 / 줄 세움 / 맨 앞 세 층에 나눠 그린다 (render/fxkit.js)
import { SEA_FX } from './seafx.js';
import { SEADRAGON_FX } from './seadragonfx.js';
import { MOON_FX } from './moonfx.js';
import { ECLIPSE_FX } from './eclipsefx.js';
import { WHIPPER_FX } from './whipperfx.js';
import { PHARAOH_FX } from './pharaohfx.js';
import { SLIME_FX } from './slimefx.js';
import { STORM_FX } from './stormfx.js';
import { NECRO_FX } from './necrofx.js';
import { QUEEN_FX } from './queenfx.js';
import { SNOW_FX } from './snowfx.js';
import { CORPSE_FX } from './corpsefx.js';
import { LODE_FX } from './magnetfx.js';
import { HAG_FX } from './hagfx.js';
import { MOSS_FX } from './mossfx.js';
import { MAGMA_FX } from './magmafx.js';
import { MASK_FX } from './maskfx.js';
import { STEED_FX } from './steedfx.js';
import { WHALE_FX } from './whalefx.js';
import { RITE_FX } from './ritefx.js';
import { STEP_FX } from './stepfx.js';
import { ICE_FX } from './ice.js';
import { depthOf } from './fxdepth.js';
import { ropeSort } from './rope3.js';
export const KITS_FX = [SLIME_FX, NECRO_FX, QUEEN_FX, SNOW_FX, CORPSE_FX, LODE_FX, HAG_FX, MOSS_FX, MAGMA_FX, MASK_FX, STEED_FX, STORM_FX, WHALE_FX, SEA_FX, SEADRAGON_FX, MOON_FX, ECLIPSE_FX, WHIPPER_FX, PHARAOH_FX, RITE_FX, STEP_FX, ICE_FX];
const OBJ = {}; for (const K of KITS_FX) for (const [k, v] of Object.entries(K.objs || {})) OBJ[k] = v;
const HAND = {}; for (const K of KITS_FX) Object.assign(HAND, K.shots || {});
export const kitShot = (r, pr) => { const f = HAND[pr.hand]; if (!f) return false; f(r, r.g, r.world, pr); return true; };
const st = (r) => (r.kfx ||= Object.fromEntries(KITS_FX.map((K) => [K.name, []])));
export function kitFxReset(r) { r.kfx = null; }
export function kitFxEvent(r, w, ev) {
  for (const K of KITS_FX) if (ev.t?.startsWith?.(K.pre)) { const L = st(r)[K.name], add = (k, o = {}) => { const f = { ...o, k, max: o.max ?? 0.5, seed: o.seed ?? (Math.random() * 97) | 0 }; f.t = f.max; L.push(f); return f; }; if (K.event(r, w, ev, add)) return true; }
  return false;
}
export function kitEvolve(r, w, e) { const K = KITS_FX.find((z) => z.name === e?.def.ownKit); if (!K?.evolve) return false; kitFxEvent(r, w, { t: K.evolve, id: e.id, x: e.x, y: e.y }); return true; }
// 한 장면에 한 번: 시간을 줄이고 · 사람과 앞뒤를 가릴 것을 줄에 넣는다
export function kitFxSort(r, w, dt, list) {
  const S = st(r); for (const K of KITS_FX) { K.stand?.(r, w, list); let L = S[K.name]; if (!L.length) continue; for (const f of L) f.t -= dt; L = S[K.name] = L.filter((f) => f.t > 0); for (const f of L) { const D = K.fx[f.k]; if (D?.rope) { f.dz = true; ropeSort(r, w, f, () => D.rope(r, w, f, 1 - f.t / f.max), list); } else if (D?.s) list.push({ kf: () => D.d(r, r.g, w, f, f.t / f.max, 1 - f.t / f.max, dt), y: (f.y ?? 0) + (f.sy || 0) }); else if (D && !D.g) { const y = depthOf(w, f); f.dz = y != null; if (f.dz) list.push({ kf: () => D.d(r, r.g, w, f, f.t / f.max, 1 - f.t / f.max, dt), y }); } } }
  for (const o of w.k2Objs || []) { const D = OBJ[o.kind]; o.dz = false; if (D?.rope) ropeSort(r, w, o, () => D.rope(r, w, o), list); if (D?.a && !D.s) { const y = depthOf(w, o, o.kind); if (y != null) { o.dz = true; list.push({ kf: () => D.a(r, r.g, w, o, dt), y }); } } if (!D?.s) continue; if (D.slices) for (const y of D.slices(o, w)) list.push({ kf: () => D.s(r, r.g, w, o, y), y }); else list.push({ kf: () => D.s(r, r.g, w, o), y: o.y + (D.sy || 0) }); }
}
export function kitFxDraw(r, w, dt, ground) {
  const S = st(r), key = ground ? 'g' : 'a';
  for (const o of w.k2Objs || []) if (ground || !o.dz) OBJ[o.kind]?.[key]?.(r, r.g, w, o, dt);
  for (const K of KITS_FX) { for (const f of S[K.name]) { const D = K.fx[f.k]; if (!D || D.s || D.rope || !!D.g !== !!ground || (!ground && f.dz)) continue; D.d(r, r.g, w, f, Math.max(0, f.t / f.max), 1 - Math.max(0, f.t / f.max), dt); } K.over?.(r, r.g, w, ground, dt); }
}
