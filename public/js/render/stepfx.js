// 보스의 발걸음 · 숨 고르기 (sim/gait.js 의 bossStep · sim/flow.js 의 bossRest): 발이 닿는 자리에서 흙먼지 · 쇳소리 · 점액이 난다
import { R, hs, mid, bmp, pixels, ditherShape, blob, cloud, CLOUD_N, crater, onLand } from './fxkit.js';
import { T_LIQUID } from '../sim/mapgen.js';
import { kitFxEvent } from './kitfx.js';
import { sfx } from '../audio.js';
const DUST = ['#4a4038', '#6a5c4c', '#8a7a64', '#a8967c', '#c4b498'], SLM = ['#1c4a1c', '#3a8a30', '#5cb440', '#90dc58', '#d8f8a0'], ROT = ['#1e2414', '#3e4a26', '#66743a', '#94a058', '#c8cc90'], EMB = ['#5a1a08', '#c04818', '#f08828', '#ffc858', '#fff0b0'], WAT = ['#0e2a44', '#2a6488', '#5aa0c0', '#a4d8e8', '#f0fcff'], IRON = ['#2a2c3a', '#5a6078', '#8c94ac', '#c4ccd8', '#ffffff'], SNOW = ['#7ca4c8', '#b4d4ec', '#d8ecf8', '#f0f8ff', '#ffffff'];
const STEP = { golem: { P: DUST, n: 7, r: 15, dx: 14, sh: 2.2, s: ['hitHeavy', 0.42, 0.5], c: true }, moon: { P: DUST, n: 5, r: 11, dx: 10, sh: 1.2, s: ['hitArmor', 0.4, 0.6] }, ecl: { P: EMB, n: 5, r: 12, dx: 8, sh: 1.6, s: ['hitHeavy', 0.36, 0.42], c: true }, corpse: { P: ROT, n: 6, r: 13, dx: 12, sh: 1.6, s: ['death', 0.4, 0.6] }, turtle: { P: ['#1a1214', '#3a2c2e', '#584648', '#7a6664', '#a08e88'], n: 4, r: 9, dx: 0, sh: 0.7, s: ['hitHeavy', 0.22, 0.42] }, horn: { P: ['#16100f', '#2c2224', '#44363a', '#5e4c50', '#7e686a'], n: 4, r: 9, dx: 4, sh: 0.8, s: ['step', 0.7, 0.55], ember: true }, slime: { P: SLM, n: 7, r: 20, dx: 0, sh: 1.4, s: ['gulp', 0.35, 0.8] }, snow: { P: SNOW, n: 4, r: 9, dx: 7, sh: 0, s: ['step', 0.45, 0.75] } };
const ICY = { dark: '#234a80', lit: '#ffffff', sh: '#4a80b8', deep: 0.22 }; // 언 바닥은 푸르게 갈라진다
const GROUND_P = { snow: SNOW, queen: SNOW, factory: IRON, lode: IRON, witch: SLM };
const NAP = { slime: [13, -7] }; // 입가에 거품이 부풀었다 터진다
const SOUL = ['#0e3a3a', '#1c6a66', '#36a89c', '#7ce8d4', '#d8fff4']; // 사령술사: 혼불이 새는 숨
const BREATH = { golem: null, snow: SNOW, queen: null, sea: WAT, drg: WAT, whale: WAT, ecl: EMB, horn: null, turtle: null, slime: null, corpse: ROT, necro: SOUL, whp: ['#7c5030', '#b07c44', '#d8a860', '#f4d890', '#fff4d0'], witch: null, factory: ['#5a5660', '#7c7884', '#a09ca8', '#c4c0cc', '#e8e4f0'] };

const bubble = (q) => pixels('napb' + q, q * 2 + 1, q * 2 + 1, (x, y) => { const X = x - q, Y = y - q, d = Math.hypot(X, Y); if (d > q + 0.3) return null; if (d > q - 0.8) return ['#173a1a', 1]; if (d > q - 1.8) return ['#90dc58', 0.9]; return X < -q * 0.15 && Y < -q * 0.15 && d > q * 0.35 && d < q * 0.75 ? ['#ffffff', 0.95] : ['#d8f8a0', 0.45]; });
export const STEP_FX = {
  name: 'step', pre: 'boss',
  fx: {
    dust: { g: true, d(r, g, w, f, k, u) { const q = Math.max(4, R(f.r * 0.32) * 2), im = cloud(f.q, q, Math.min(CLOUD_N - 1, Math.floor(u * CLOUD_N)), f.P, f.seed % 3, 0.4); g.drawImage(im, R(f.x - im.width / 2), R(f.y - im.height + q * 0.5 + 5)); } }, // 발 둘레로 낮게 번지는 먼지
    foot: { g: true, d(r, g, w, f, k) { if (f.im === undefined) f.im = onLand(w, f.ice ? crater('icy', f.r || 12, f.seed % 3, ICY) : crater('soil', f.r || 12, f.seed % 3), f.x, f.y); if (f.im) mid(g, f.im, f.x, f.y, Math.min(0.75, k * 1.8)); } }, // 발자국: 디딘 자리가 깨진다
    shade: { g: true, d(r, g, w, f, k, u) { ditherShape(g, blob(f.x, f.y + 3, 8 + u * 13, f.seed | 0, 0.5, 12), '#0c0a10', 0.25 + u * 0.4, 1.2); } }, // 뛰어내릴 자리의 그림자
    breath: { d(r, g, w, f, k, u) { const e = w.enemies.find((q) => q.id === f.id); if (!e || e.mv?.k !== 'rest') { f.t = 0; return; } const M = f.q === 'drg' && r.bossTip?.(e), x0 = M ? M.x : e.x + e.dir * 10, y0 = M ? M.y : (e._top ?? e.y - 40) + 18, v = (w.t * 1.1) % 1; if (v > 0.8) return; const im = cloud('br' + f.q, 6, Math.min(CLOUD_N - 1, Math.floor(v / 0.8 * CLOUD_N)), f.P, 1); mid(g, im, x0 + e.dir * (3 + v * 16), y0 - v * 9, 1); } }, // 가쁜 숨: 한 번씩 훅 내쉰다
    nap: { d(r, g, w, f) { const e = w.enemies.find((q) => q.id === f.id); if (!e || e.mv?.k !== 'rest' || e.mv.t < 0.3) { f.t = 0; return; } const v = (w.t * 1.3) % 1, [ox, oy] = f.at, k = e.isHalf ? 0.7 : 1, x = R(e.x + e.dir * ox * k), y = R(e.y + 4 + oy * k); if (v > 0.8) { const q = 4 + (v - 0.8) * 22; for (const [i, j] of [[-1, -0.6], [1, -0.7], [0.2, -1.2], [-0.8, 0.6], [1, 0.5]]) { g.fillStyle = '#d8f8a0'; g.fillRect(R(x + 3 + i * q), R(y - 3 + j * q), 1, 1); } return; } const q = Math.max(1, R(1 + v * 7)), im = bubble(q); g.drawImage(im, x, y - q - 3); } },
    mend: { d(r, g, w, f, k, u) { const e = w.enemies.find((q) => q.id === f.id), X = e ? e.x : f.x, Y = e ? e.y : f.y, n = f.big ? 9 : 3, W = f.big ? 27 : 15; for (let i = 0; i < n; i++) { const v = u * 1.5 - i / n * 0.5; if (v <= 0 || v >= 1) continue; const x = X - W + (i * 0.618 % 1) * W * 2, y = Y - 6 - v * (f.big ? 52 : 34) - hs(i, f.seed) * 16, z = f.big && i % 3 === 0 ? 2 : 1; bmp(g, ['.kkk.', 'kkwkk', 'kwgwk', 'kkgkk', '.kkk.'], x, y, { k: '#143a1c', g: '#6fe07c', w: '#d8ffc8' }, Math.min(1, (1 - v) * 3), z); } } }, // 회복: 몸 둘레에서 초록 십자가 솟는다
  },
  event(r, w, ev, add) {
    if (ev.own === 'slime' && (ev.t === 'bossStep' || ev.t === 'bossLand')) { if (Math.hypot(w.player.x - ev.x, w.player.y - ev.y) < 260) r.shake = Math.max(r.shake || 0, ev.big ? 5 : ev.half ? 0.8 : 1.4); return kitFxEvent(r, w, ev.t === 'bossStep' ? { t: 'kjPlop', x: ev.x, y: ev.y + 3, half: ev.half } : { t: 'kjBurst', x: ev.x, y: ev.y + 2, r: ev.big ? 44 : 28, flat: true }); } // 슬라임은 먼지 대신 제 물보라
    if (ev.own === 'sea' && ev.t === 'bossLand') return kitFxEvent(r, w, { t: ev.big ? 'skBurst' : 'skPound', x: ev.x, y: ev.y, r: 44 }); // 바다의 왕은 물결을 타고 내려선다
    if (ev.own === 'drg' && ev.t === 'bossLand') return kitFxEvent(r, w, { t: ev.big ? 'sdBurst' : 'sdSplash', x: ev.x, y: ev.y, r: ev.big ? 40 : 18, soft: true }); // 해룡은 물을 튀기며 내려선다
    if (ev.own === 'whp' && ev.t === 'bossLand') return kitFxEvent(r, w, { t: 'jkThud', x: ev.x, y: ev.y }); // 전갈 채찍꾼은 모래를 뒤집어쓰고 솟는다
    if (ev.t === 'bossStep') { const S = STEP[ev.own]; if (!S) return true; const x = ev.x + (ev.dir || 0) * S.dx, y = ev.y + 4, liq = r.shoal || w.tileAt(x, y) === T_LIQUID, k = ev.half ? 0.7 : 1; add('dust', { x, y, r: S.r * k, n: S.n, P: liq ? WAT : S.P, q: liq ? 'wa' : ev.own, max: 0.42 }); if (S.c && !liq) add('foot', { x, y, max: 1.3 }); if (S.ember && !ev.half) kitFxEvent(r, w, { t: 'hsTrail', x, y }); if (Math.hypot(w.player.x - ev.x, w.player.y - ev.y) < 260) r.shake = Math.max(r.shake || 0, S.sh * k); sfx(liq ? 'splash' : S.s[0], { vol: S.s[1] * k, rate: S.s[2] }); return true; }
    if (ev.t === 'bossHop') { add('shade', { x: ev.x, y: ev.y, max: ev.dur }); return true; }
    if (ev.t === 'bossLand') { const S = STEP[ev.own], liq = r.shoal || w.tileAt(ev.x, ev.y) === T_LIQUID, P = liq ? WAT : S?.P || GROUND_P[ev.own] || DUST; add('dust', { x: ev.x, y: ev.y + 4, r: ev.big ? 46 : 26, n: 11, P, q: 'ld' + (liq ? 'wa' : ev.own), max: ev.big ? 0.7 : 0.5 }); if (!liq) add('foot', { x: ev.x, y: ev.y + 4, r: ev.big ? 30 : 12, max: ev.big ? 2 : 1, ice: ev.own === 'snow' || ev.own === 'queen' }); sfx(liq ? 'splash' : S?.s[0] || 'hitHeavy', { vol: 0.6, rate: S?.s[2] || 0.6 }); return true; }
    if (ev.t === 'bossMend') { add('mend', { ...ev, max: ev.big ? 1.3 : 0.8 }); return true; }
    if (ev.t === 'bossRest') { if (ev.own === 'turtle') return kitFxEvent(r, w, { ...ev, t: 'mtVent' }); if (NAP[ev.own]) add('nap', { ...ev, at: NAP[ev.own], max: ev.dur }); if (BREATH[ev.own] !== null) add('breath', { ...ev, P: BREATH[ev.own] || DUST, q: ev.own, max: ev.dur }); return true; }
    return false;
  },
};
