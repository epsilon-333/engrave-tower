// 보스의 발걸음 · 숨 고르기 (sim/gait.js 의 bossStep · sim/flow.js 의 bossRest): 발이 닿는 자리에서 흙먼지 · 쇳소리 · 점액이 난다
import { R, TAU, hs, px, mid, dith, lump, ditherShape, blob } from './fxkit.js';
import { GROUND_RY as GY } from '../sim/world.js';
import { T_LIQUID } from '../sim/mapgen.js';
import { sfx } from '../audio.js';
const DUST = ['#4a4038', '#6a5c4c', '#8a7a64', '#a8967c', '#c4b498'], SLM = ['#1c4a1c', '#3a8a30', '#5cb440', '#90dc58', '#d8f8a0'], ROT = ['#1e2414', '#3e4a26', '#66743a', '#94a058', '#c8cc90'], EMB = ['#5a1a08', '#c04818', '#f08828', '#ffc858', '#fff0b0'], WAT = ['#0e2a44', '#2a6488', '#5aa0c0', '#a4d8e8', '#f0fcff'], IRON = ['#2a2c3a', '#5a6078', '#8c94ac', '#c4ccd8', '#ffffff'], SNOW = ['#7ca4c8', '#b4d4ec', '#d8ecf8', '#f0f8ff', '#ffffff'];
const STEP = { golem: { P: DUST, n: 7, r: 15, dx: 14, sh: 2.2, s: ['hitHeavy', 0.42, 0.5], c: true }, moon: { P: DUST, n: 5, r: 11, dx: 10, sh: 1.2, s: ['hitArmor', 0.4, 0.6] }, ecl: { P: EMB, n: 5, r: 12, dx: 8, sh: 1.6, s: ['hitHeavy', 0.36, 0.42], c: true }, corpse: { P: ROT, n: 6, r: 13, dx: 12, sh: 1.6, s: ['death', 0.4, 0.6] }, slime: { P: SLM, n: 7, r: 20, dx: 0, sh: 1.4, s: ['gulp', 0.35, 0.8] } };
const GROUND_P = { snow: SNOW, queen: SNOW, factory: IRON, lode: IRON, witch: SLM };
const BREATH = { snow: SNOW, queen: SNOW, sea: WAT, drg: WAT, whale: WAT, ecl: EMB, horn: EMB, turtle: EMB, slime: SLM, corpse: ROT, witch: ROT, factory: ['#5a5660', '#7c7884', '#a09ca8', '#c4c0cc', '#e8e4f0'] };

export const STEP_FX = {
  name: 'step', pre: 'boss',
  fx: {
    dust: { g: true, d(r, g, w, f, k, u) { for (let i = 0; i < f.n; i++) { const a = i / f.n * TAU + f.seed, d = f.r * (0.35 + u * 0.95), q = Math.max(2, R(f.r * 0.36 * (1 - u * 0.55) * (0.75 + hs(i, f.seed) * 0.5))); if (k < 0.45 && !dith(i * 3, R(u * 16), k * 2.2)) continue; mid(g, lump('stp' + f.q, q, f.P, i & 3), f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * GY - u * 5, Math.min(1, k * 1.8)); } } }, // 발 둘레로 낮게 번지는 먼지
    foot: { g: true, d(r, g, w, f, k) { for (let i = 0; i < 6; i++) { let a = i / 6 * TAU + hs(i, f.seed), x = f.x, y = f.y; for (let j = 0; j < 9 + hs(i, f.seed + 2) * 7; j++) { a += (hs(j, i + f.seed * 5) - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a) * GY; px(g, x, y, '#1a1410', Math.min(0.55, k * 1.4), j < 4 ? 2 : 1); } } } }, // 발자국 둘레의 잔금
    shade: { g: true, d(r, g, w, f, k, u) { ditherShape(g, blob(f.x, f.y + 3, 8 + u * 13, f.seed | 0, 0.5, 12), '#0c0a10', 0.25 + u * 0.4, 1.2); } }, // 뛰어내릴 자리의 그림자
    breath: { d(r, g, w, f, k, u) { const e = w.enemies.find((q) => q.id === f.id); if (!e || e.mv?.k !== 'rest') { f.t = 0; return; } const q0 = r.bossMouth?.(e), x0 = q0 ? q0.x : e.x + e.dir * 10, y0 = q0 ? q0.y : (e._top ?? e.y - 40) + 16; for (let i = 0; i < 3; i++) { const v = (w.t * 0.9 + i / 3) % 1, im = lump('brt' + f.q, Math.max(2, R(2 + v * 3.5)), f.P, i); if (v > 0.6 && !dith(i * 5, R(v * 20), (1 - v) * 2.4)) continue; mid(g, im, x0 + e.dir * (3 + v * 13) , y0 - v * 9 + Math.sin(v * 5 + i) * 1.5, Math.min(1, (1 - v) * 2)); } } }, // 가쁜 숨
  },
  event(r, w, ev, add) {
    if (ev.t === 'bossStep') { const S = STEP[ev.own]; if (!S) return true; const x = ev.x + (ev.dir || 0) * S.dx, y = ev.y + 4, liq = w.tileAt(x, y) === T_LIQUID, k = ev.half ? 0.7 : 1; add('dust', { x, y, r: S.r * k, n: S.n, P: liq ? WAT : S.P, q: liq ? 'wa' : ev.own, max: 0.42 }); if (S.c && !liq) add('foot', { x, y, max: 1.3 }); if (Math.hypot(w.player.x - ev.x, w.player.y - ev.y) < 260) r.shake = Math.max(r.shake || 0, S.sh * k); sfx(liq ? 'splash' : S.s[0], { vol: S.s[1] * k, rate: S.s[2] }); return true; }
    if (ev.t === 'bossHop') { add('shade', { x: ev.x, y: ev.y, max: ev.dur }); return true; }
    if (ev.t === 'bossLand') { const S = STEP[ev.own], liq = w.tileAt(ev.x, ev.y) === T_LIQUID, P = liq ? WAT : S?.P || GROUND_P[ev.own] || DUST; add('dust', { x: ev.x, y: ev.y + 4, r: 26, n: 11, P, q: 'ld' + (liq ? 'wa' : ev.own), max: 0.5 }); if (!liq) add('foot', { x: ev.x, y: ev.y + 4, max: 1 }); sfx(liq ? 'splash' : S?.s[0] || 'hitHeavy', { vol: 0.6, rate: S?.s[2] || 0.6 }); return true; }
    if (ev.t === 'bossRest') { add('breath', { ...ev, P: BREATH[ev.own] || DUST, q: ev.own, max: ev.dur }); return true; }
    return false;
  },
};
