// 불채찍 악마 이펙트 (30층 주인 climbRift · sim/whip.js): 도트 불채찍 — 손에서 끝까지 출렁이며 뻗었다가 끝이 늦게 닿고, 불티가 떨어진다
// 맨 선 · 원을 쓰지 않는다: 채찍은 2칸 도트를 굽은 길을 따라 찍고(짙은 테 · 주황 몸 · 노란 끝) 불티 입자를 흩는다. Renderer.prototype 에 붙는다 — this 는 Renderer
import { sfx } from '../audio.js';

const C = { ink: '#4d1b1d', edge: '#8a2c32', body: '#dc4c41', hot: '#ee7453', tip: '#fccc86', glow: '#f7a167' }; // 시트의 채찍 색 그대로 (tools/boss_cut.py climbRift)
const R = Math.round;
// 굽은 채찍 길: 0~1 마디마다 점 (u = 뻗은 정도 · wave = 출렁임 크기)
function whipPts(x1, y1, x2, y2, u, wave, seed) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(8, Math.ceil(L * u)) /* 1칸마다 점: 채찍이 끊기지 않게 (2026-12-13) */, pts = [];
  for (let i = 0; i <= n; i++) { const s = (i / n) * u, sway = Math.sin(s * 9 - u * 12 + seed) * wave * s * (1 - s * 0.5); pts.push({ x: x1 + dx * s + nx * sway, y: y1 + dy * s + ny * sway, s }); }
  return pts;
}

export const WhipFxMethods = {
  whipEmber(x, y, n = 3) { for (let i = 0; i < n; i++) this.parts.push({ x: x + (Math.random() - 0.5) * 4, y, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 50, t: 0.5, max: 0.5, color: Math.random() < 0.5 ? C.hot : C.tip, g: 120 }); },
  whipEvent(w, ev) {
    const L = (this.wfx ||= []);
    switch (ev.t) {
      case 'whipLash': L.push({ k: 'lash', ...ev, t: 0.42, max: 0.42, seed: Math.random() * 6 }); sfx('heavySwing', { vol: 0.7, rate: 1.5 }); sfx('hit', { vol: 0.5, rate: 0.7 }); return true;
      case 'whipSweep': L.push({ k: 'sweep', ...ev, t: 0.3, max: 0.3 }); sfx('heavySwing', { vol: 0.7, rate: 1.2 }); return true;
      case 'whipSpin': L.push({ k: 'spin', ...ev, t: ev.wind + ev.dur, max: ev.wind + ev.dur }); sfx('windup', { vol: 0.6, rate: 0.8 }); return true;
      case 'whipCrack': { const e = w.enemies.find((o) => o.id === ev.id); if (e) L.push({ k: 'raise', id: e.id, t: ev.dur, max: ev.dur }); sfx('windup', { vol: 0.6, rate: 0.6 }); return true; }
      case 'whipPull': sfx('hitHeavy', { vol: 0.6, rate: 1.4 }); return true;
    }
    return false;
  },
  drawWhipChain(g, pts, fade, K = 0.8) { // K: 보스 그림 배율만큼 굵게 (시트 채찍 두께에 맞춘다) // 시트의 채찍처럼: 손 쪽은 굵은 불띠(4칸) → 끝으로 가늘어진다 · 짙은 붉은 테 · 붉은 몸 · 가운데 밝은 줄 · 군데군데 불꽃 혀
    g.globalAlpha = fade;
    const wAt = (s) => Math.max(1, R((3 * (1 - s) + 1) * K)), dot = (x, y, w, c) => { g.fillStyle = c; g.fillRect(R(x - w / 2), R(y - w / 2), w, w); };
    for (const q of pts) dot(q.x, q.y, wAt(q.s) + 2 * K, C.ink);
    for (const q of pts) dot(q.x, q.y, wAt(q.s) + K, C.edge);
    for (const q of pts) dot(q.x, q.y, wAt(q.s), q.s > 0.75 ? C.hot : C.body);
    for (const q of pts) if (wAt(q.s) >= 3) dot(q.x, q.y - K * 0.6, Math.max(1, R(wAt(q.s) * 0.35)), q.s > 0.5 ? C.tip : C.glow);
    for (let i = 0; i < pts.length; i += 9) { const q = pts[i], h = R(2 + (1 - q.s) * 3); g.fillStyle = C.glow; g.fillRect(R(q.x), R(q.y) - wAt(q.s) - h, 1, h); g.fillStyle = C.tip; g.fillRect(R(q.x), R(q.y) - wAt(q.s) - 1, 1, 1); }
    const t = pts[pts.length - 1]; if (t) dot(t.x, t.y, 2, C.tip);
    g.globalAlpha = 1;
  },
  drawWhipFx(w, dt) {
    const L = this.wfx; if (!L?.length) return;
    const g = this.g;
    for (const f of L) {
      f.t -= dt; const u = 1 - Math.max(0, f.t / f.max);
      const e = f.id != null ? w.enemies.find((o) => o.id === f.id) : null;
      if (f.k === 'lash') { // 손 → 끝: 앞 40%에 뻗고(끝이 늦게) 나머지에 늘어지며 사라진
        const reach = Math.min(1, u / 0.4), ease = 1 - (1 - reach) ** 3, pts = whipPts(f.x1, f.y1, f.x2, f.y2, ease, 10 * (1 - reach * 0.7), f.seed);
        this.drawWhipChain(g, pts, u < 0.6 ? 1 : (1 - u) / 0.4);
        if (reach >= 1 && !f.cracked) { f.cracked = true; this.sparkBurst(f.x2, f.y2, C.tip, 8); this.whipEmber(f.x2, f.y2, 6); }
        if (Math.random() < 0.5) { const q = pts[Math.floor(Math.random() * pts.length)]; this.whipEmber(q.x, q.y, 1); }
      } else if (f.k === 'sweep') { // 앞을 쓸고 지나가는 채찍: 휘두른 쪽으로 돌며 끝이 부채꼴을 그린다
        const a = f.ang - f.arc / 2 + f.arc * Math.min(1, u * 1.4), x2 = f.x + Math.cos(a) * f.r, y2 = f.y + Math.sin(a) * f.r * 0.8;
        this.drawWhipChain(g, whipPts(f.x, f.y, x2, y2, 1, 6 * (1 - u), a), 1 - u * 0.6); this.whipEmber(x2, y2, 1);
      } else if (f.k === 'spin') { // 머리 위로 돌린다: 준비 동안 짧게 · 돌 때는 둘레 끝까지
        if (!e) { f.t = 0; continue; }
        const el = f.max - f.t, on = el > f.wind, rr = on ? f.r : 20 + (el / f.wind) * 14, a = el * (on ? 14 : 8), hx = e.x, hy = e.y - 18;
        const x2 = hx + Math.cos(a) * rr, y2 = hy + Math.sin(a) * rr * 0.7 + (on ? 14 : 0);
        this.drawWhipChain(g, whipPts(hx, hy, x2, y2, 1, 7, -a), 1);
        if (on) { this.whipEmber(x2, y2, 2); if (Math.random() < 0.4) this.sparkBurst(x2, y2, C.hot, 2); }
      } else if (f.k === 'raise') { // 균열: 채찍을 높이 들어 땅을 내려칠 준비 — 채찍 끝에서 불티가 떨어진다
        if (!e) { f.t = 0; continue; }
        const hx = e.x + (e.dir || 1) * 8, hy = e.y - 20, x2 = hx - (e.dir || 1) * 10, y2 = hy - 22 - u * 8;
        this.drawWhipChain(g, whipPts(hx, hy, x2, y2, 1, 4, u * 10), 1); if (Math.random() < 0.5) this.whipEmber(x2, y2, 1);
      }
    }
    this.wfx = L.filter((f) => f.t > 0);
  },
};
