// 탑 71~100층의 구역 장치 (2026-12-22 사용자: 바다 신전 · 사막 · 우주)
//  바다 신전  wet  : 방 일부가 물에 잠겨 있고 물이 밀려왔다 빠진다 · 잠긴 곳에서는 숨이 준다 · 바닥 틈의 공기방울에서 숨을 채운다 (sim/wet.js)
//  태양의 사막 sand : 모래가 꺼지는 구덩이(가운데로 끌려가 삼켜지면 다치고 튕겨 나온다 · 몬스터도) · 모래폭풍(벽 뒤에 서면 밀리지 않는다)
//  별의 끝    space: 별똥별(나도 몬스터도 맞는다) · 무중력 5초(미끄러지고 빈 곳 위를 걷는다)
import { TILE, T_WALL, T_LIQUID } from './mapgen.js';
const DT = 1 / 60;
export const Z3 = { tide: { lo: 0.3, hi: 0.62, turn: 13, move: 4 }, vent: 26, sink: { pull: 58, dmg: 0.1, foe: 0.14 }, storm: { every: 19, tele: 1.6, t: 4.5, push: 42 }, star: { every: 8, tele: 1.15, r: 27, n: 4, dmg: 0.11, foe: 0.12 }, zero: { every: 24, t: 5.5 } };

// 지도에 자리를 잡는다 (climbmap.js): f = { 바닥인가(x, y) }
export function wetField(rng, tw, th, t, start, doors, center) {
  const lv = new Float32Array(tw * th), G = []; for (let i = 0; i < 7; i++) G.push([rng.range(4, tw - 4), rng.range(9, th - 4), rng.range(5, 9), i < 4 ? 1 : -0.9]);
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { let v = 0; for (const [gx, gy, r, s] of G) v += s * Math.exp(-(((x - gx) / r) ** 2 + ((y - gy) / (r * 0.8)) ** 2)); lv[y * tw + x] = v; }
  const near = (x, y) => { let k = 1; for (const [q, r] of [[start, 7], ...doors.map((d) => [d, 5])]) k = Math.min(k, Math.hypot(x - q.x, y - q.y) / r); return Math.min(1, k); };
  const L = []; for (let i = 0; i < lv.length; i++) if (t[i] !== T_WALL) L.push(lv[i]); L.sort((a, b) => a - b); // 바닥 칸의 순위로 바꾼다: 값 v = 바닥의 몇 %보다 깊은가
  for (let i = 0; i < lv.length; i++) { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m] < lv[i]) a = m + 1; else b = m; } lv[i] = (a / Math.max(1, L.length)) * near(i % tw, (i / tw) | 0); }
  const airs = []; for (let k = 0; k < 400 && airs.length < 4; k++) { const x = rng.int(4, tw - 5), y = rng.int(10, th - 6), i = y * tw + x; if (t[i] === T_WALL || t[i] === T_LIQUID || lv[i] < 0.72 || airs.some((o) => Math.hypot(o.x - x, o.y - y) < 8)) continue; airs.push({ x, y }); }
  return { lv, airs };
}
export function sinkSpots(rng, tw, th, t, start, doors, center, n) {
  const L = []; for (let k = 0; k < 500 && L.length < n; k++) { const x = rng.int(6, tw - 7), y = rng.int(12, th - 8), r = rng.range(3.2, 4.4); if (Math.hypot(x - start.x, y - start.y) < 8 || Math.hypot(x - center.x, y - center.y) < 6 || doors.some((d) => Math.hypot(d.x - x, d.y - y) < 7) || L.some((o) => Math.hypot(o.x - x, o.y - y) < 10)) continue; let ok = true; for (let yy = -3; yy <= 3 && ok; yy++) for (let xx = -3; xx <= 3; xx++) if (Math.hypot(xx, yy) <= 3 && t[(y + yy) * tw + x + xx] !== 1) { ok = false; break; } if (ok) L.push({ x, y, r }); }
  return L;
}
export function zone3Init(w, Z) {
  const m = w.map.climb || {};
  if (m.wet) Object.assign(Z, { tide: Z3.tide.lo, tideDir: 1, tideT: Z3.tide.turn, airs: m.wet.airs.map((a) => ({ x: a.x * TILE + 8, y: a.y * TILE + 8 })) });
  Z.sinks = (m.sinks || []).map((s) => ({ x: s.x * TILE + 8, y: s.y * TILE + 8, r: s.r * TILE })); Z.stormT = 11; Z.starT = 5; Z.zeroT = 13; Z.falls = [];
}
export const zeroG = (w) => (w.climb?.gz?.zeroOn || 0) > 0;
const STILL = new Set(['ekEye', 'ekDark', 'ekAnnular', 'mkHalf']);
export function zone3Tick(w, Z, fight) {
  const p = w.player;
  if (Z.tide != null) { // 밀물 · 썰물
    const T = Z3.tide; if (Z.tideT > 0) { Z.tideT -= DT; if (Z.tideT <= 0) w.emit({ t: 'tideTurn', up: Z.tideDir > 0 }); } else { Z.tide += Z.tideDir * (T.hi - T.lo) / T.move * DT; if (Z.tide >= T.hi || Z.tide <= T.lo) { Z.tide = Math.max(T.lo, Math.min(T.hi, Z.tide)); Z.tideDir *= -1; Z.tideT = T.turn; } }
  }
  for (const s of Z.sinks) { // 모래 구덩이
    const pull = (o, k) => { const d = Math.hypot(s.x - o.x, (s.y - o.y) * 1.4); if (d > s.r) return 9e9; const v = (Z3.sink.pull * (1 - d / s.r) + 12) * k * DT, a = Math.atan2(s.y - o.y, s.x - o.x); w.move(o, Math.cos(a) * Math.min(v, d), Math.sin(a) * Math.min(v, d)); return d; };
    if (!(p.airT > 0) && !p.leap && !(p.dashT > 0) && !(p.knockT > 0)) { if (pull(p, 1) < 7 && !((s.cd || 0) > 0)) { s.cd = 1; w.hurtPlayer(w.d.maxHp * Z3.sink.dmg, 'phys', null, { direct: true }); const a = w.rng.range(0, 6.28); w.knockPlayer(s.x - Math.cos(a), s.y - Math.sin(a), s.r + 20, { ang: a }); w.emit({ t: 'sinkGulp', x: s.x, y: s.y }); } }
    if (s.cd > 0) s.cd -= DT;
    if (fight) for (const e of w.enemies) if (!e.dead && !e.def.boss && !e.def.flying && !e.def.sandy && !(e.pushT > 0) && pull(e, 0.6) < 8 && !((e.sinkCd || 0) > w.t)) { e.sinkCd = w.t + 1.5; w.damageEnemy(e, e.maxHp * Z3.sink.foe, 'phys', { linked: true }); const a = w.rng.range(0, 6.28); e.pushT = 0.3; e.pvx = Math.cos(a) * (s.r + 14) / 0.3; e.pvy = Math.sin(a) * (s.r + 14) / 0.3; w.emit({ t: 'sinkGulp', x: s.x, y: s.y }); }
  }
  if (fight && Z.g === 'sand') { // 모래폭풍
    const S = Z3.storm; if (Z.stormTele || !w.k2Objs?.some((o) => o.kind === 'npStorm')) Z.stormT -= DT; // 파라오의 모래폭풍과는 겹치지 않는다
    if (Z.stormT <= S.tele && !Z.stormTele) { Z.stormTele = true; Z.stormA = w.rng.range(0, 1) < 0.5 ? 0 : Math.PI; Z.stormA += w.rng.range(-0.35, 0.35); w.emit({ t: 'stormTele', ang: Z.stormA, dur: S.tele }); }
    if (Z.stormT <= 0) { Z.stormOn = S.t; Z.stormT = S.every; Z.stormTele = false; w.emit({ t: 'stormOn', ang: Z.stormA, dur: S.t }); }
  }
  if (Z.stormOn > 0) { Z.stormOn -= DT; const c = Math.cos(Z.stormA), s = Math.sin(Z.stormA), k = Z3.storm.push * DT * Math.min(1, Z.stormOn / 0.5); Z.lee = false; for (let d = 8; d <= 44 && !Z.lee; d += 8) if (w.wallAt?.(p.x - c * d, p.y - s * d)) Z.lee = true; if (!Z.lee && !(p.dashT > 0)) w.move(p, c * k, s * k); for (const e of w.enemies) if (!e.dead && !e.def.boss && !e.def.sandy) w.move(e, c * k * 0.5, s * k * 0.5); }
  if (fight && Z.g === 'space' && !w.k2Objs?.some((o) => STILL.has(o.kind) || o.kind.startsWith('rt'))) { // 한자리에 서 있어야 하는 기술 동안엔 별똥별 · 무중력이 오지 않는다
    const S = Z3.star; if ((Z.starT -= DT) <= 0) { Z.starT = S.every; for (let i = 0; i < S.n; i++) { const a = w.rng.range(0, 6.28), d = i ? w.rng.range(40, 150) : 0, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d * 0.8; if (w.tileAt(x, y) === T_WALL) continue; const o = { x, y, t: S.tele + i * 0.22 }; Z.falls.push(o); w.emit({ t: 'starTele', x, y, r: S.r, dur: o.t }); } }
    if (!(Z.zeroOn > 0) && (Z.zeroT -= DT) <= 0) { Z.zeroT = Z3.zero.every; Z.zeroOn = Z3.zero.t; w.emit({ t: 'zeroG', on: true, dur: Z3.zero.t }); }
  }
  for (const o of Z.falls) if ((o.t -= DT) <= 0) { const S = Z3.star; w.emit({ t: 'starHit', x: o.x, y: o.y, r: S.r }); if (Math.hypot(p.x - o.x, (p.y - o.y) * 1.3) < S.r + 4) w.hurtPlayer(w.d.maxHp * S.dmg, 'mag', null, { x: o.x, y: o.y }); for (const e of w.enemies) if (!e.dead && !e.def.boss && Math.hypot(e.x - o.x, (e.y - o.y) * 1.3) < S.r + 4) w.damageEnemy(e, e.maxHp * S.foe, 'phys', { linked: true }); }
  if (Z.falls.length) Z.falls = Z.falls.filter((o) => o.t > 0);
  if (Z.zeroOn > 0) { Z.zeroOn -= DT; p.slipT = 0.12; p.buffs.skyWalk = { ...(p.buffs.skyWalk || { name: '무중력', color: '#c8b8ff', mods: {} }), t: Math.max(p.buffs.skyWalk?.t || 0, 0.12) }; if (Z.zeroOn <= 0) w.emit({ t: 'zeroG', on: false }); }
}
