import { mobHit } from './mobhit.js';
import { flameSprite } from './pxfx.js';
import { TOME_COL } from './events.js';
// 렌더러 — 이펙트 그리기 (this.fx 목록 · 바닥 층과 공중 층)
// Renderer.prototype 에 그대로 붙는다 (render/renderer.js 끝). 메서드 안의 this 는 Renderer

import { sprite, frames } from './assets.js';
import { RACE_ART } from '../data/art.js';
import { GROUND_FX, GROUND_MARKS, easeOut, WORD_COLOR, hexA, disc, ellipse, smear } from './renderer.js';
import { drawRift } from './rift.js';
import { sfx } from '../audio.js';

// 예고선(lineTele) 그림판: 칸 [x, y, d, 가장자리]을 한 번 모아 두고, 차오른 길이(fill)가 바뀔 때만 ImageData로 다시 칠한다
function teleCache(f, key) {
  const L = Math.hypot(f.x2 - f.x1, f.y2 - f.y1) || 1, ux = (f.x2 - f.x1) / L, uy = (f.y2 - f.y1) / L, hw = Math.max(1, Math.round((f.w || 6) / 2));
  const pts = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let d = 0; d < L; d += 1) for (let h = -hw; h <= hw; h++) {
    const x = Math.round(f.x1 + ux * d - uy * h), y = Math.round(f.y1 + uy * d + ux * h);
    pts.push(x, y, d, Math.abs(h) === hw ? 1 : 0);
    if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
  }
  const W = x1 - x0 + 1, H = y1 - y0 + 1, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), n = parseInt(String(f.color || '#ff5a3a').slice(1, 7), 16);
  return { key, L, x0, y0, W, cv, ctx, img, pts, rgb: [n >> 16, (n >> 8) & 255, n & 255], step: -1 };
}
function paintTele(c, fill) {
  const D = c.img.data, P = c.pts, [r, g, b] = c.rgb; D.fill(0);
  for (let i = 0; i < P.length; i += 4) {
    const x = P[i], y = P[i + 1], on = P[i + 2] < fill;
    let a = 0;
    if (P[i + 3]) a = 255; else if (on ? (x + y) % 2 === 0 : (x + y) % 4 === 0) a = on ? 255 : 153;
    if (!a) continue;
    const j = ((y - c.y0) * c.W + (x - c.x0)) * 4; if (D[j + 3] >= a) continue;
    D[j] = r; D[j + 1] = g; D[j + 2] = b; D[j + 3] = a;
  }
  c.ctx.putImageData(c.img, 0, 0);
}

export const FxMethods = {
  // 먹물 얼룩 하나: 가운데 울퉁불퉁한 웅덩이 + 사방으로 튄 줄기(점점 가늘어지다 끝에 방울) + 흩뿌린 작은 방울 (small = 발밑 웅덩이만)
  inkSplash(x, y, R, dur, small = false) {
    const blobs = [], rnd = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < (small ? 5 : 11); i++) { const a = rnd(0, 6.29), d = rnd(0, R * (small ? 0.35 : 0.28)); blobs.push({ a, d, r: R * rnd(small ? 0.3 : 0.12, small ? 0.45 : 0.22), core: true }); }
    if (!small) {
      const n = 9 + Math.floor(Math.random() * 4);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.29 + rnd(-0.25, 0.25), end = R * rnd(0.6, 1.05);
        for (let d = R * 0.25; d < end; d += R * 0.07) { const u = (d - R * 0.25) / (end - R * 0.25); blobs.push({ a: a + rnd(-0.04, 0.04), d, r: R * (0.1 - u * 0.075) }); }
        blobs.push({ a, d: end + R * 0.06, r: R * rnd(0.05, 0.08) }); // 줄기 끝의 방울
      }
      for (let i = 0; i < 16; i++) blobs.push({ a: rnd(0, 6.29), d: R * rnd(0.45, 1.15), r: rnd(1.2, 2.6) });
    }
    this.fx.push({ k: 'ink', x, y, blobs, t: dur, max: dur });
    if (!small) for (let i = 0; i < 18; i++) { const a = Math.random() * Math.PI * 2, s = 90 + Math.random() * 120; this.parts.push({ x, y: y - 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6 - 40, t: 0.4, max: 0.4, color: i % 3 ? '#1a0f2a' : '#6a42a8', g: 260, floor: y + Math.sin(a) * R * 0.5, size: 2 }); } // 튀어 오르는 먹물 방울
  },
  // 이펙트는 두 층: 바닥에 붙는 것(예고 원 · 예고선 · 갈라짐 · 그을음 · 마법진)은 사람 · 보스 · 소품보다 아래, 나머지는 위
  // 화면에 보이는 칸 가운데 그릴 수 있는 칸만 남기고 자른다 (g.save 상태로 돌려준다 → 다 그린 뒤 g.restore)
  // landOnly: 걸을 수 있는 땅만 (벽 · 건물 · 물 · 깊은 곳 빼고) · 아니면 벽 · 건물만 뺀다
  // 암살자 그림자 이동 (sim BLINK_T와 같은 시간): 몸이 얼마나 잠겼나 depth 0~1 · 어둡기 dark 0~1
  shadowBody(sb) {
    const { sink, travel, rise } = sb, t = sb.t;
    if (t < sink) { const k = t / sink; return { depth: k * k, dark: Math.min(1, k * 1.4) }; } // 처음엔 천천히 · 빨려 들듯 빨라진다
    if (t < sink + travel) return { depth: 1, dark: 1 };
    if (t < sink + travel + rise) { const k = (t - sink - travel) / rise, e = 1 - (1 - k) ** 3; return { depth: 1 - e, dark: Math.max(0, 1 - k * 1.3) }; } // 솟구쳐 나와 천천히 선다
    return null;
  },
  // 웅덩이 · 땅 밑을 미끄러지는 그림자 (걸을 수 있는 땅에만 그린다: 벽 밑을 지나는 동안은 안 보인다)
  drawShadowWalk(w, dt) {
    const sb = this.sblink; if (!sb) return;
    sb.t += dt;
    const g = this.g, { sink, travel, rise } = sb, end = sink + travel + rise, t = sb.t;
    if (t > end + 0.3) { this.sblink = null; return; }
    const pool = (x, y, r, a) => { if (r < 1 || a <= 0) return; x = Math.round(x); y = Math.round(y) + 3;
      g.fillStyle = `rgba(14,8,24,${0.9 * a})`; g.beginPath(); g.ellipse(x, y, r, r * 0.42, 0, 0, 6.29); g.fill();
      g.fillStyle = `rgba(90,58,150,${0.55 * a})`; g.beginPath(); g.ellipse(x, y - r * 0.12, r * 0.8, r * 0.26, 0, 3.3, 6.12); g.fill(); // 위쪽 가장자리에 비친 보랏빛
      g.fillStyle = `rgba(4,2,8,${a})`; g.beginPath(); g.ellipse(x, y + r * 0.05, r * 0.62, r * 0.24, 0, 0, 6.29); g.fill(); };
    const ease = (k) => k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    // 떠나는 웅덩이: 가라앉는 동안 벌어지고, 미끄러져 나가면 닫힌다
    const r1 = t < sink ? 4 + 9 * Math.min(1, t / sink * 1.6) : 13 * Math.max(0, 1 - (t - sink) / (travel * 0.9));
    pool(sb.x1, sb.y1, r1, 1);
    // 땅 밑 그림자: 길쭉한 먹물 덩어리가 땅을 미끄러진다 (지나간 자리에 옅은 꼬리)
    if (t >= sink && t < sink + travel) {
      const k = ease((t - sink) / travel), x = sb.x1 + (sb.x2 - sb.x1) * k, y = sb.y1 + (sb.y2 - sb.y1) * k, ang = Math.atan2((sb.y2 - sb.y1) * 0.42, sb.x2 - sb.x1);
      for (let i = 4; i >= 0; i--) { const u = Math.max(0, k - i * 0.06), tx = sb.x1 + (sb.x2 - sb.x1) * u, ty = sb.y1 + (sb.y2 - sb.y1) * u; g.fillStyle = `rgba(14,8,24,${0.18 + 0.14 * (4 - i)})`; g.beginPath(); g.ellipse(Math.round(tx), Math.round(ty) + 3, 9 - i, 3.6 - i * 0.5, ang, 0, 6.29); g.fill(); }
      g.fillStyle = 'rgba(150,110,230,0.8)'; g.fillRect(Math.round(x) - 1, Math.round(y) + 1, 2, 1); g.fillRect(Math.round(x) + 2, Math.round(y) + 1, 2, 1); // 그림자 속 두 눈
      if (Math.random() < 0.7) this.parts.push({ x: x + (Math.random() - 0.5) * 8, y: y + 3, vx: 0, vy: -10 - Math.random() * 10, t: 0.25, max: 0.25, color: '#1a1024', g: 0, size: 2 });
    }
    // 도착 웅덩이: 그림자가 닿기 직전에 열리고, 몸이 다 솟으면 닫힌다
    const ta = t - sink - travel * 0.6;
    if (ta > 0) { const r2 = ta < travel * 0.4 + rise * 0.5 ? 4 + 9 * Math.min(1, ta / (travel * 0.4)) : 13 * Math.max(0, 1 - (ta - travel * 0.4 - rise * 0.5) / (rise * 0.5 + 0.3)); pool(sb.x2, sb.y2, r2, 1); }
    if (!sb.rose && t >= sink + travel) { sb.rose = true; // 솟을 때 먹물이 튄다
      for (let i = 0; i < 14; i++) { const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 50; this.parts.push({ x: sb.x2 + Math.cos(a) * 6, y: sb.y2 + 2, vx: Math.cos(a) * s, vy: -40 - Math.random() * 50, t: 0.4, max: 0.4, color: i % 3 ? '#1a0f2a' : '#7a52c0', g: 260, floor: sb.y2 + 3 + Math.sin(a) * 4, size: 2 }); }
      this.shake = Math.max(this.shake, 1.5); sfx('dash', { vol: 0.55, rate: 1.2 }); }
  },
  clipTiles(w, cx, cy, landOnly) {
    const g = this.g, T = this.TILE || 16, x0 = Math.max(0, Math.floor(cx / T) - 1), y0 = Math.max(0, Math.floor(cy / T) - 1), x1 = Math.min(w.tw - 1, Math.ceil((cx + this.VW) / T) + 1), y1 = Math.min(w.th - 1, Math.ceil((cy + this.VH) / T) + 1);
    // 같은 칸을 보고 있으면 만들어 둔 길을 그대로 쓴다 (장면마다 칸 수백 개의 길을 두 번씩 새로 긋던 것 · 렉). 칸이 바뀌면(셔터 · 숨은 벽) 합이 달라져 새로 만든다
    let h = 7; for (let ty = y0; ty <= y1; ty++) for (let i = ty * w.tw + x0, e = ty * w.tw + x1; i <= e; i++) h = (h * 31 + w.tiles[i] + 1) | 0;
    const C = (this._clipC ||= [{}, {}])[landOnly ? 1 : 0], key = x0 + y0 * 4096 + x1 * 7e6 + y1 * 3e10;
    if (C.w !== w || C.h !== h || C.key !== key) {
      const ok = (tx, ty) => { const t = w.tiles[ty * w.tw + tx]; return landOnly ? t === 0 && !w.isWaterAt(tx * T + 8, ty * T + 8) : !(t === 1 || t === 3 || t === 4 || t === 5); }, P = new Path2D(), open = new Map(); // 위아래로 폭이 같은 줄은 한 덩어리로 (길이 짧을수록 자르기가 가볍다)
      for (let ty = y0; ty <= y1 + 1; ty++) {
        const now = new Map();
        if (ty <= y1) for (let tx = x0; tx <= x1; tx++) { if (!ok(tx, ty)) continue; let e = tx; while (e + 1 <= x1 && ok(e + 1, ty)) e++; const q = tx * 4096 + e; now.set(q, open.get(q) ?? ty); tx = e; } // 가로로 이어진 칸은 한 덩어리로
        for (const [q, y] of open) if (!now.has(q)) { const a = (q / 4096) | 0, e = q % 4096; P.rect(a * T, y * T, (e - a + 1) * T, (ty - y) * T); }
        open.clear(); for (const [q, y] of now) open.set(q, y);
      }
      C.w = w; C.h = h; C.key = key; C.path = P;
    }
    g.save(); g.clip(C.path);
  },
  drawFx(w, dt, ground = false, marks = null) {
    const g = this.g, p = w.player;
    for (const f of this._one ? [this._one] : this.fx) { if (!this._one && !ground && f.dz) continue;
      if (GROUND_FX.has(f.k) !== ground) continue;
      if (marks !== null && GROUND_MARKS.has(f.k) !== marks) continue;
      f.t -= dt;
      const k = Math.max(0, f.t / f.max);
      if (f.k === 'rift') { drawRift(g, f); continue; }
      if (f.k === 'ofx' || f.k === 'ofxG') { this.drawOfx(g, f, k); continue; }
      if (f.k === 'pipes') { // 황금 관: 줄을 따라 14px마다 관이 땅에서 솟았다 들어가며 끝에서 증기를 뿜는다
        const age = f.max - f.t, up = Math.min(1, age / 0.14) * Math.min(1, f.t / 0.2), len = Math.hypot(f.x2 - f.x1, f.y2 - f.y1), n = Math.max(2, Math.floor(len / 16));
        for (let i = 0; i <= n; i++) {
          const u = i / n, x = Math.round(f.x1 + (f.x2 - f.x1) * u), y = Math.round(f.y1 + (f.y2 - f.y1) * u), h = Math.round((20 + (i % 3) * 5) * up);
          if (h < 1) continue;
          g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x - 6, y - 1, 13, 3); // 땅의 구멍
          g.fillStyle = '#3a2410'; g.fillRect(x - 5, y - h, 10, h + 1); // 외곽
          g.fillStyle = '#c8902a'; g.fillRect(x - 4, y - h, 8, h); g.fillStyle = '#ffe08a'; g.fillRect(x - 3, y - h, 2, h); g.fillStyle = '#8a5a1a'; g.fillRect(x + 2, y - h, 2, h); // 금빛 몸 · 빛 · 그늘
          g.fillStyle = '#3a2410'; g.fillRect(x - 6, y - h - 1, 12, 4); g.fillStyle = '#e8b040'; g.fillRect(x - 5, y - h, 10, 2); // 관 머리 (테)
          if (Math.random() < 0.35 * up) this.parts.push({ x: x + (Math.random() - 0.5) * 4, y: y - h - 2, vx: (Math.random() - 0.5) * 10, vy: -40 - Math.random() * 30, t: 0.45, max: 0.45, color: '#f0ece8', g: -10, puff: true, size: 3 });
        }
        continue;
      }
      if (f.k === 'bit') { // 톱니 · 책 · 바퀴: 도트로 직접 그린다 (한 틱)
        const r = f.r || 10, x = Math.round(f.x), y = Math.round(f.y - 6);
        g.save(); g.translate(x, y); g.rotate(f.rot || 0);
        if (f.kind === 'gear' || f.kind === 'wheel') {
          const gold = f.kind === 'gear' ? ['#3a2410', '#b8862a', '#ffe08a'] : ['#5a3a10', '#e8c050', '#fff6c8'];
          g.fillStyle = gold[0]; for (let i = 0; i < 8; i++) { g.save(); g.rotate((i / 8) * Math.PI * 2); g.fillRect(-2, -r - 2, 4, 5); g.restore(); }
          g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.fillStyle = gold[1]; g.beginPath(); g.arc(0, 0, r - 1.5, 0, Math.PI * 2); g.fill();
          g.fillStyle = gold[2]; g.fillRect(-r + 3, -1, (r - 3) * 2, 2); g.fillRect(-1, -r + 3, 2, (r - 3) * 2); // 살
          g.fillStyle = gold[0]; g.beginPath(); g.arc(0, 0, 3, 0, Math.PI * 2); g.fill();
        } else { // 책: 날개처럼 펄럭이는 금서
          const fl = Math.sin((f.rot || 0) * 1.7) * 3;
          g.rotate(-(f.rot || 0)); g.fillStyle = '#1a1028'; g.fillRect(-8, -6 - fl, 7, 11); g.fillRect(1, -6 + fl, 7, 11);
          g.fillStyle = '#6a3aa8'; g.fillRect(-7, -5 - fl, 5, 9); g.fillRect(2, -5 + fl, 5, 9); g.fillStyle = '#e8d8ff'; g.fillRect(-1, -5, 2, 10);
          if (Math.random() < 0.3) this.parts.push({ x: f.x, y: f.y - 6, vx: (Math.random() - 0.5) * 20, vy: -10, t: 0.4, max: 0.4, color: '#c8a8ff', g: 0, size: 1 });
        }
        g.restore(); continue;
      }
      if (f.k === 'wave') { // 퍼지는 물결: 빛 알갱이 띠 (빈 틈은 비운다) — 몸 둘레 고리가 아니라 땅을 타고 퍼지는 충격
        const n = Math.max(16, Math.round(f.r / 3)), k2 = f.t / f.max;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2; if ((f.gaps || []).some((gp) => Math.abs(Math.atan2(Math.sin(a - gp), Math.cos(a - gp))) < 0.32)) continue;
          const x = f.x + Math.cos(a) * f.r, y = f.y + Math.sin(a) * f.r * 0.62;
          g.fillStyle = hexA(f.color || '#ffffff', 0.7 * k2); g.fillRect(Math.round(x) - 1, Math.round(y) - 2, 3, 3);
          if (i % 3 === 0 && Math.random() < 0.5) this.parts.push({ x, y, vx: Math.cos(a) * 20, vy: -18, t: 0.3, max: 0.3, color: f.color || '#fff', g: 30, size: 1 });
        }
        continue;
      }
      if (f.k === 'ink') { // 그림자 먹물: 물감을 끼얹은 듯 가운데서 둘레로 확 튀어 번지고, 바닥에 얼룩으로 남았다 마른다 (고리 없이 덩어리로)
        const age = f.max - f.t, sp = easeOut(Math.min(1, age / 0.22)), fade = Math.min(1, f.t / 0.6);
        for (const pass of [0, 1, 2]) { // 0: 짙은 먹 · 1: 가장자리보다 조금 밝은 속 · 2: 젖은 윤기 (가운데 덩어리에만)
          g.fillStyle = hexA(['#120a1e', '#2a1844', '#7a52b8'][pass], [0.9, 0.85, 0.5][pass] * fade);
          for (const b of f.blobs) {
            if (pass === 2 && !b.core) continue;
            const d = b.d * sp, r = b.r * (pass ? (pass === 1 ? 0.62 : 0.28) : 1) * (0.5 + 0.5 * sp);
            if (r < 0.6) continue;
            const ox = pass === 2 ? -r * 0.8 : 0, oy = pass === 2 ? -r * 0.9 : 0;
            ellipse(g, Math.round(f.x + Math.cos(b.a) * d + ox), Math.round(f.y + Math.sin(b.a) * d * 0.62 + oy), r, r * 0.66);
          }
        }
        continue;
      }
      if (f.k === 'veil') { // 그림자 장막: 땅에서 솟아 흔들리는 먹빛 장막 (고리 없이) · 둘레의 그림자 알갱이가 안으로 빨려 든다
        const life = f.t / f.max, a = Math.min(1, (1 - life) * 6, life * 3), W = f.r * 2, H = f.small ? 16 + f.r * 0.4 : 30 + f.r * 0.4;
        g.save();
        for (let c = 0; c < W; c += 2) {
          const u = c / W, h = H * (0.55 + 0.45 * Math.sin(u * Math.PI)) * (0.85 + 0.15 * Math.sin(w.t * 9 + u * 12 + f.seed));
          const x = Math.round(f.x - W / 2 + c), y0 = Math.round(f.y + 4);
          const gr = g.createLinearGradient(0, y0 - h, 0, y0); gr.addColorStop(0, hexA('#2a1844', 0)); gr.addColorStop(0.5, hexA('#2a1844', 0.55 * a)); gr.addColorStop(1, hexA('#0c0614', 0.9 * a));
          g.fillStyle = gr; g.fillRect(x, Math.round(y0 - h), 2, Math.round(h));
          if (c % 6 === 0) { g.fillStyle = hexA('#8a6aff', 0.35 * a); g.fillRect(x, Math.round(y0 - h * (0.3 + 0.4 * Math.abs(Math.sin(w.t * 5 + c)))), 1, 2); } // 장막 속 보랏빛 결
        }
        g.restore();
        if (dt > 0 && life > 0.25 && !f.small) for (let i = 0; i < 3; i++) { const an = Math.random() * Math.PI * 2, rr = f.r + 30 + Math.random() * 40, px = f.x + Math.cos(an) * rr, py = f.y - 6 + Math.sin(an) * rr * 0.6, T = 0.35; this.parts.push({ x: px, y: py, vx: (f.x - px) / T, vy: (f.y - 8 - py) / T, t: T, max: T, color: Math.random() < 0.5 ? '#2a1844' : '#6a4ab8', g: 0, size: 1 }); }
        continue;
      }
      if (f.k === 'ring') {
        // 퍼지는 충격: 고리를 그리지 않고, 사방으로 흩어지는 빛 조각 · 흙먼지와 부드러운 빛으로
        const rr = f.r * (1 - k * 0.6), n = Math.max(10, Math.round(f.r / 3));
        g.save(); g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(f.x, f.y, rr * 0.2, f.x, f.y, rr);
        gr.addColorStop(0, hexA(f.color, 0.12 * k)); gr.addColorStop(0.6, hexA(f.color, 0.06 * k)); gr.addColorStop(1, hexA(f.color, 0)); // 가운데가 밝은 둥근 빛 (띠 모양이 아니게)
        if (g.ditherEllipse) g.ditherEllipse(f.x, f.y, rr, rr * 0.62, f.color, 0.3 * k); // 매끈한 원판 대신 들쭉날쭉한 점묘 빛
        else { g.fillStyle = gr; g.save(); g.translate(f.x, f.y); g.scale(1, 0.62); g.translate(-f.x, -f.y); g.fillRect(f.x - rr, f.y - rr, rr * 2, rr * 2); g.restore(); }
        if (!f.spread) { // 한 번만: 방향 · 속도를 흩뜨려 고리 꼴이 되지 않게
          f.spread = true;
          for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2, sp = f.r * (1.2 + Math.random() * 2.2) / Math.max(0.3, f.max);
            this.parts.push({ x: f.x + Math.cos(a) * 4, y: f.y + Math.sin(a) * 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.55, t: f.max * (0.6 + Math.random() * 0.5), max: f.max * 1.1, color: f.color, g: 0, glow: true, size: 1 });
            if (i % 2 === 0) this.parts.push({ x: f.x + Math.cos(a) * 6, y: f.y + 2 + Math.sin(a) * 3, vx: Math.cos(a) * sp * 0.4, vy: Math.sin(a) * sp * 0.22, t: 0.7, max: 0.7, color: '#b0a290', g: -4, steam: true });
          }
        }
        g.restore();
      } else if (f.k === 'tomeDrop') { // 마도서 평타: 작은 마력구(불꽃 마도서는 작은 운석)가 위에서 비스듬히 떨어진다 · 땅엔 점묘 문양
        const C = TOME_COL[f.sty] || TOME_COL.arcane, q = 1 - k, e = q * q, H = 70 * (1 - e), ox = 18 * (1 - e);
        if (g.ditherEllipse) { g.ditherEllipse(f.x, f.y + 2, f.r, f.r * 0.6, C[0], 0.07 + 0.06 * q); g.ditherEllipse(f.x, f.y + 2, f.r * (0.2 + 0.8 * q), f.r * 0.6 * (0.2 + 0.8 * q), C[0], 0.14 + 0.14 * q); } // 맞을 넓이 + 떨어질수록 차오르는 안쪽
        const bx = Math.round(f.x + ox), by = Math.round(f.y - 4 - H), hue = f.sty === 'fire' ? '' : 'void'; // 보라 불덩이 (불꽃 마도서는 주황)
        const fr = (performance.now() / 80) | 0; // 운석처럼 큰 불덩이 하나
        const img = flameSprite(20, fr, 0, hue, 20); // 큰 불덩이 하나
        g.drawImage(img, bx - (img.width >> 1), by - img.height + 18);
        for (let i = 0; i < 5; i++) { const ph = fr * 0.7 + i * 2.1, sm = flameSprite(4 + (i % 3) * 2, fr + i * 3, 1 + (i & 1), hue); g.globalAlpha = 0.7; g.drawImage(sm, Math.round(bx + Math.sin(ph) * 16 - sm.width / 2), Math.round(by - 8 - ((fr * 3 + i * 9) % 26) - sm.height)); } g.globalAlpha = 1; // 둘레에 일렁이며 피어오르는 불똥
      } else if (f.k === 'tomeBurn') { // 닿은 자리: 넓이 안 여기저기서 불꽃이 솟았다 사그라든다
        const hue = f.sty === 'fire' ? '' : 'void', el = 1 - k;
        for (const q of f.fl) { const u = el - q.d; if (u < 0 || u > 0.7) continue; const a = u / 0.7, R = Math.max(1, Math.round(q.s * (a < 0.3 ? a / 0.3 : 1 - (a - 0.3) * 0.8))); const img = flameSprite(R, ((performance.now() / 90) | 0) + q.s, Math.min(3, (a * 3.5) | 0), hue); g.drawImage(img, Math.round(q.x - img.width / 2), Math.round(q.y - img.height + 2)); }
      } else if (f.k === 'slash') {
        // 휘두른 궤적의 초승달 잔상: 끝에서부터 사라짐
        const prog = easeOut(Math.min(1, 1 - (f.t - 0.08) / f.dur));
        const half = f.arc / 2 + 0.25;
        const a0 = f.ang - f.dir * half, a1 = a0 + f.dir * half * 2 * prog;
        const tail = Math.max(0, 1 - k * 1.6);
        const as = a0 + f.dir * half * 2 * prog * tail;
        const col = f.aura ? '#ffd84a' : f.heavy ? '#ffd050' : f.type === 'mag' ? '#c9a8ff' : '#ffffff';
        if (f.thrust) {
          // 창끝 앞으로 뾰족하게 뻗는 바람 자국 두세 줄 (막대처럼 보이지 않게 끝만)
          const a2 = Math.min(1, k * 2.2), prog = 1 - k;
          const ux = Math.cos(f.ang), uy = Math.sin(f.ang), nx = -uy, ny = ux;
          const reach = Math.max(24, (f.range || 30) - 6), base = reach + 4 * prog, tipL = base + 12 + 8 * prog; // 무기 끝(창끝)에서 찌른 방향으로 곧게
          g.save(); g.globalCompositeOperation = 'lighter';
          g.fillStyle = hexA(f.aura ? '#ffd84a' : '#fff4d8', 0.85 * a2);
          g.beginPath(); g.moveTo(f.x + ux * base + nx * 2.5, f.y - 7 + uy * base + ny * 2.5); g.lineTo(f.x + ux * tipL, f.y - 7 + uy * tipL); g.lineTo(f.x + ux * base - nx * 2.5, f.y - 7 + uy * base - ny * 2.5); g.closePath(); g.fill();
          for (const o of [-5, 5]) { g.strokeStyle = hexA('#ffffff', 0.45 * a2); g.lineWidth = 1; g.beginPath(); g.moveTo(f.x + ux * base * 0.8 + nx * o, f.y - 7 + uy * base * 0.8 + ny * o); g.lineTo(f.x + ux * (base + 8) + nx * o * 0.6, f.y - 7 + uy * (base + 8) + ny * o * 0.6); g.stroke(); }
          g.restore();
          continue;
        }
        if (f.fist) { // 주먹: 내지른 자리에 짧은 바람 자국과 충격
          const a2 = Math.min(1, k * 2.4), L = f.range + 2, ux = Math.cos(f.ang), uy = Math.sin(f.ang), nx = -uy, ny = ux;
          g.strokeStyle = hexA(f.heavy ? '#ffd050' : '#ffffff', 0.7 * a2); g.lineWidth = 1;
          for (const o of [-3, 0, 3]) { g.beginPath(); g.moveTo(f.x + ux * (L - 10) + nx * o, f.y - 7 + uy * (L - 10) + ny * o); g.lineTo(f.x + ux * (L - 2) + nx * o * 0.5, f.y - 7 + uy * (L - 2) + ny * o * 0.5); g.stroke(); }
          continue;
        }
        if (f.whip) continue; // 채찍은 줄을 직접 그린다 (무기 그림)
        const R = f.range + 4, r = Math.max(6, f.range * 0.35);
        const px = f.x, py = f.y - 6;
        const alpha = Math.min(1, k * 2.2);
        g.fillStyle = hexA(col, 0.55 * alpha);
        smear(g, px, py, R, (f.heavy ? 10 : 7), as, a1);
        g.fillStyle = hexA('#ffffff', 0.95 * alpha);
        smear(g, px, py, R, (f.heavy ? 4 : 2.5), as, a1);
      } else if (f.k === 'trail') { // 돌진한 길: 도착한 쪽이 굵고 처음 쪽은 뾰족한 바람 자국. 꼬리부터 따라 줄어든다 (막대 선 대신)
        const dx = f.x2 - f.x1, dy = f.y2 - f.y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, prog = 1 - k;
        const sx = f.x1 + dx * prog * 0.85, sy = f.y1 - 6 + dy * prog * 0.85, ex = f.x2, ey = f.y2 - 6, W = Math.min(7, (f.w || 6) * 0.5) * (0.4 + 0.6 * k);
        const dk = (() => { const m = /^#?([0-9a-f]{6})/i.exec(f.color || ''); if (!m) return '#202030'; const n = parseInt(m[1], 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * 0.28).toString(16).padStart(2, '0')).join(''); })();
        for (const [c, wm, al] of [[dk, 1.15, 0.85], [f.color, 1, 0.9], ['#ffffff', 0.35, 0.85]]) { // 짙은 외곽선 · 또렷한 몸 · 흰 심 (옅게 비치던 꼬리를 진하게)
          g.fillStyle = hexA(c, al * k); g.beginPath(); g.moveTo(sx, sy);
          g.quadraticCurveTo(ex - dx / L * 6 + nx * W * wm, ey - dy / L * 6 + ny * W * wm, ex, ey);
          g.quadraticCurveTo(ex - dx / L * 6 - nx * W * wm, ey - dy / L * 6 - ny * W * wm, sx, sy); g.closePath(); g.fill();
        }
      } else if (f.k === 'impact') {
        g.fillStyle = hexA(f.color || '#ffffff', k);
        const r = f.r * (1.2 - k * 0.4);
        g.beginPath();
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.3 : r; g.lineTo(f.x + Math.cos(a) * rr, f.y - 8 + Math.sin(a) * rr); }
        g.closePath(); g.fill();
      } else if (f.k === 'bolt') { // 번개: 도트 지그재그 (가운데 흰 줄 · 양옆 번개색 · 가지), 30분의 1초마다 모양이 바뀐다 — 맞은 자리는 pixelfx 감전 불꽃
        const fr = Math.floor(this.world.t * 30), col = f.color;
        const P = (x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
        for (let i = 1; i < f.pts.length; i++) {
          const A = f.pts[i - 1], B = f.pts[i], L = Math.hypot(B.x - A.x, B.y - A.y) || 1, nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, M = Math.max(3, Math.round(L / 8));
          let px0 = A.x, py0 = A.y;
          for (let j = 1; j <= M; j++) {
            const u = j / M, jit = j === M ? 0 : (Math.sin(f.seed + fr * 7.1 + i * 13 + j * 3.3) * 5), x = A.x + (B.x - A.x) * u + nx * jit, y = A.y + (B.y - A.y) * u + ny * jit, n = Math.max(1, Math.ceil(Math.hypot(x - px0, y - py0)));
            for (let q = 0; q <= n; q++) { const qx = px0 + (x - px0) * q / n, qy = py0 + (y - py0) * q / n; if (k > 0.25) { P(qx + nx, qy + ny, col); P(qx - nx, qy - ny, col); } P(qx, qy, k > 0.15 ? '#ffffff' : col); }
            if (j === Math.floor(M / 2) && k > 0.3) { let bx = x, by = y; for (let q = 0; q < 6; q++) { bx += nx * 1.2 + (B.x - A.x) / L * 0.8; by += ny * 1.2 + (B.y - A.y) / L * 0.8; P(bx, by, col); } }
            px0 = x; py0 = y;
          }
        }
      } else if (f.k === 'cone') {
        // 부채꼴 판 대신 뻗어 나가는 혀 조각들: 줄기마다 길이가 다르고 끝이 뾰족하다
        const n = Math.max(5, Math.round(f.angle * 6));
        g.fillStyle = hexA(f.color, 0.4 * k);
        for (let i = 0; i < n; i++) {
          const a = f.ang - f.angle / 2 + (i + 0.5) / n * f.angle, L = f.range * (0.7 + 0.3 * Math.abs(Math.sin(i * 2.7 + 1))), hw = f.angle / n * 0.55;
          g.beginPath(); g.moveTo(f.x + Math.cos(a - hw) * L * 0.25, f.y - 6 + Math.sin(a - hw) * L * 0.25); g.lineTo(f.x + Math.cos(a - hw) * L * 0.8, f.y - 6 + Math.sin(a - hw) * L * 0.8);
          g.lineTo(f.x + Math.cos(a) * L, f.y - 6 + Math.sin(a) * L); g.lineTo(f.x + Math.cos(a + hw) * L * 0.8, f.y - 6 + Math.sin(a + hw) * L * 0.8); g.lineTo(f.x + Math.cos(a + hw) * L * 0.25, f.y - 6 + Math.sin(a + hw) * L * 0.25); g.closePath(); g.fill();
        }
      } else if (f.k === 'claws') {
        g.strokeStyle = hexA('#ffffff', k); g.lineWidth = 2.5;
        for (let i = -1; i <= 1; i++) {
          const a = f.ang + Math.PI / 2, ox = Math.cos(a) * i * 6, oy = Math.sin(a) * i * 6;
          const cx = f.x + Math.cos(f.ang) * f.r * 0.7, cy = f.y - 6 + Math.sin(f.ang) * f.r * 0.7;
          g.beginPath(); g.moveTo(cx - Math.cos(f.ang + 0.9) * 12 + ox, cy - Math.sin(f.ang + 0.9) * 12 + oy); g.lineTo(cx + Math.cos(f.ang + 0.9) * 12 + ox, cy + Math.sin(f.ang + 0.9) * 12 + oy); g.stroke();
        }
      } else if (f.k === 'slashX') {
        g.strokeStyle = hexA(f.color, k); g.lineWidth = 5 * k + 1;
        const L = 22 * (1.3 - k * 0.3);
        for (const s2 of [1, -1]) { g.beginPath(); g.moveTo(f.x - L, f.y - L * s2); g.lineTo(f.x + L, f.y + L * s2); g.stroke(); }
        g.strokeStyle = hexA('#ffffff', k); g.lineWidth = 1.5;
        for (const s2 of [1, -1]) { g.beginPath(); g.moveTo(f.x - L, f.y - L * s2); g.lineTo(f.x + L, f.y + L * s2); g.stroke(); }
      } else if (f.k === 'bite2') {
        g.fillStyle = hexA('#ffffff', k);
        for (let i = 0; i < 5; i++) { const x = f.x - 12 + i * 6, o = (1 - k) * 6; g.beginPath(); g.moveTo(x, f.y - 12 + o); g.lineTo(x + 3, f.y - 3 + o); g.lineTo(x + 6, f.y - 12 + o); g.fill(); g.beginPath(); g.moveTo(x, f.y + 12 - o); g.lineTo(x + 3, f.y + 3 - o); g.lineTo(x + 6, f.y + 12 - o); g.fill(); }
      } else if (f.k === 'cracks') { // 땅 갈라짐: 가운데에서 들쭉날쭉 뻗고 잔가지가 난다 (빠르게 번졌다가 옅어진다)
        if (!f.lines) {
          f.lines = [];
          const n = 5; // 2026-12-09: 가는 줄 아홉 갈래 → 굵은 금 다섯 (머리카락처럼 보였다)
          for (let i = 0; i < n; i++) {
            let a = (i / n) * Math.PI * 2 + Math.random() * 0.5, x = 0, y = 0; const pts = [[0, 0]], len = Math.min(40, f.r * (0.3 + Math.random() * 0.3));
            for (let j = 0; j < 6; j++) {
              a += (Math.random() - 0.5) * 0.9; x += Math.cos(a) * len / 6; y += Math.sin(a) * len / 6 * 0.6; pts.push([x, y]);
              if (j === 2 && Math.random() < 0.3) { const ba = a + (Math.random() < 0.5 ? 0.8 : -0.8), bl = len * 0.22; f.lines.push({ pts: [[x, y], [x + Math.cos(ba) * bl * 0.5, y + Math.sin(ba) * bl * 0.3], [x + Math.cos(ba + 0.3) * bl, y + Math.sin(ba + 0.3) * bl * 0.6]], d: (j + 1) / 6 }); }
            }
            f.lines.push({ pts, d: 0 });
          }
        }
        const grow = Math.min(1, (f.max - f.t) / 0.14), a = Math.min(1, k * 1.8);
        for (const ln of f.lines) {
          if (grow < ln.d) continue;
          const upto = Math.max(1, Math.round((ln.pts.length - 1) * Math.min(1, ln.d ? (grow - ln.d) / (1 - ln.d + 0.001) * 2 : grow)));
          const path = (dx, dy) => { g.beginPath(); ln.pts.slice(0, upto + 1).forEach(([px, py], i) => (i ? g.lineTo(f.x + px + dx, f.y + py + dy) : g.moveTo(f.x + px + dx, f.y + py + dy))); g.stroke(); };
          g.lineCap = 'round'; g.strokeStyle = hexA('#e8dcc4', 0.3 * a); g.lineWidth = 1.5; path(0, 1.5);   // 깨진 가장자리의 밝은 면
          g.strokeStyle = hexA('#1e1610', 0.8 * a); g.lineWidth = ln.d ? 1.6 : 2.8; path(0, 0); // 갈라진 틈
        }
      } else if (f.k === 'shards') {
        g.fillStyle = hexA(f.color, k);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 + f.seed, d2 = f.r * (0.3 + 0.6 * ((i * 37) % 10) / 10);
          const x = f.x + Math.cos(a) * d2, y = f.y + Math.sin(a) * d2 * 0.6, h = 10 * k + 4;
          g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + 3, y); g.lineTo(x - 3, y); g.closePath(); g.fill();
        }
      } else if (f.k === 'castCircle') {
        const p2 = this.world.player, prog = 1 - k, open = easeOut(Math.min(1, (f.max - f.t) / 0.15));
        // 바닥 고리 대신: 발밑이 은은히 밝아지고, 주변의 기운이 지팡이 끝으로 빨려든다
        this.glow(p2.x, p2.y + 2, 16 * open, f.color, 0.35 + 0.3 * prog);
        if (Math.random() < 0.7) this.parts.push({ x: p2.x + (Math.random() - 0.5) * 34, y: p2.y + 3 + (Math.random() - 0.5) * 12, vx: 0, vy: -40 - Math.random() * 40, t: 0.6, max: 0.6, color: f.color, g: -10, glow: true });
        for (let i = 0; i < 2; i++) { const a = Math.random() * Math.PI * 2, d = 22 + Math.random() * 10, tx = p2.x + p2.dir * 7, ty = p2.y - 22; this.parts.push({ x: tx + Math.cos(a) * d, y: ty + Math.sin(a) * d, vx: -Math.cos(a) * d * 3.2, vy: -Math.sin(a) * d * 3.2, t: 0.3, max: 0.3, color: i ? '#ffffff' : f.color, g: 0, glow: true, size: 1 }); }
        if (this.world.player.castT <= 0) f.t = 0;
      } else if (f.k === 'rune') {
        this.runeCircle(f.x, f.y, f.r * (0.6 + 0.4 * easeOut(1 - k)), f.color, this.world.t * 1.5, k);
      } else if (f.k === 'beam') { // 감시안의 광선: 붉은 빛줄기가 굵어졌다 가늘어진다
        const q = k, w1 = 5 * q;
        g.save(); g.lineCap = 'round';
        g.strokeStyle = `rgba(255,40,40,${0.5 * q})`; g.lineWidth = w1 + 4; g.beginPath(); g.moveTo(f.x1, f.y1); g.lineTo(f.x2, f.y2); g.stroke();
        g.strokeStyle = `rgba(255,200,180,${q})`; g.lineWidth = Math.max(1, w1); g.beginPath(); g.moveTo(f.x1, f.y1); g.lineTo(f.x2, f.y2); g.stroke();
        g.restore();
      } else if (f.k === 'arm') { // 망령의 팔: 마디진 창백한 팔이 쭉 뻗어 움켜쥐고 줄어든다
        const age = f.max - f.t, out = easeOut(Math.min(1, age / 0.14)), back = age > 0.3 ? 1 - (age - 0.3) / 0.25 : 1, r = out * Math.max(0, back);
        const ex = f.x1 + (f.x2 - f.x1) * r, ey = f.y1 + (f.y2 - f.y1) * r, n = 7, ang = Math.atan2(f.y2 - f.y1, f.x2 - f.x1);
        g.save(); g.lineCap = 'round';
        for (const [w0, c] of [[5, 'rgba(20,14,30,0.85)'], [3, 'rgba(200,190,230,0.9)']]) {
          g.strokeStyle = c; g.lineWidth = w0; g.beginPath(); g.moveTo(f.x1, f.y1);
          for (let i = 1; i <= n; i++) { const q = i / n, wob = Math.sin(q * 9 + age * 30) * 1.6 * (1 - q); g.lineTo(f.x1 + (ex - f.x1) * q - Math.sin(ang) * wob, f.y1 + (ey - f.y1) * q + Math.cos(ang) * wob); }
          g.stroke();
        }
        g.fillStyle = 'rgba(235,228,255,0.95)';
        for (let i = 1; i < n; i++) { const q = i / n; g.fillRect(Math.round(f.x1 + (ex - f.x1) * q) - 1, Math.round(f.y1 + (ey - f.y1) * q) - 1, 2, 2); } // 마디
        g.strokeStyle = 'rgba(235,228,255,0.95)'; g.lineWidth = 1.5;
        for (const da of [-0.7, 0, 0.7]) { g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + Math.cos(ang + da) * 5, ey + Math.sin(ang + da) * 5); g.stroke(); } // 손가락
        g.restore();
        if (Math.random() < 0.5) this.parts.push({ x: ex, y: ey, vx: (Math.random() - 0.5) * 20, vy: -10, t: 0.4, max: 0.4, color: '#c8b8ff', g: -10, glow: true });
      } else if (f.k === 'scrape') {
        g.fillStyle = `rgba(30,22,16,${0.35 * k})`; g.fillRect(Math.round(f.x) - 1, Math.round(f.y), 2, 1);
      } else if (f.k === 'scorch') { // 그을린 땅: 얼룩덜룩한 검댕, 가운데 불씨는 시간이 지나며 식는다
        const a = Math.min(1, k * 2.2), heat = Math.max(0, 1 - (f.max - f.t) / 2.2);
        f.blots ||= Array.from({ length: 9 }, (_, i) => { const an = Math.random() * Math.PI * 2, d = i ? f.r * (0.25 + Math.random() * 0.55) : 0; return { x: Math.cos(an) * d, y: Math.sin(an) * d * 0.55, r: f.r * (i ? 0.22 + Math.random() * 0.2 : 0.5) }; });
        for (const b of f.blots) { g.fillStyle = `rgba(24,14,10,${0.2 * a})`; ellipse(g, f.x + b.x, f.y + b.y, b.r, b.r * 0.55); }
        if (heat > 0) for (const b of f.blots) { g.fillStyle = `rgba(255,${100 + 60 * heat | 0},40,${0.22 * heat * (0.6 + 0.4 * Math.sin(this.world.t * 7 + b.x))})`; ellipse(g, f.x + b.x, f.y + b.y, b.r * 0.35, b.r * 0.2); }
        if (Math.random() < 0.15 * heat) this.parts.push({ x: f.x + (Math.random() - 0.5) * f.r * 1.2, y: f.y + (Math.random() - 0.5) * f.r * 0.5, vx: 0, vy: -20, t: 0.6, max: 0.6, color: '#ff8a3a', g: -20, glow: true, size: 1 });
      } else if (f.k === 'kiOrb') { // 손에 모인 기운: 겹겹의 주황 불꽃 덩어리 (모일수록 크고 밝다)
        const p2 = this.world.player, hx = p2.x + (p2.dir || 1) * 7, hy = p2.y - 8, R = 3 + f.grow * 7, fl = Math.sin(this.world.t * 40) * 0.8;
        this.glow(hx, hy, R * 2.6, '#ff7a1a', 0.35 * k + 0.2);
        g.fillStyle = hexA('#ff6a10', 0.45 * k + 0.2); disc(g, hx, hy, R + 1.5 + fl);
        g.fillStyle = hexA('#ffa040', 0.8); disc(g, hx, hy, R);
        g.fillStyle = '#ffe6a0'; disc(g, hx, hy - 0.5, Math.max(1, R * 0.5));
        for (let i = 0; i < 3; i++) { const a = this.world.t * 9 + i * 2.1, rr = R + 2; g.fillStyle = hexA('#ffc060', 0.7); g.fillRect(Math.round(hx + Math.cos(a) * rr), Math.round(hy + Math.sin(a) * rr * 0.8 - 1), 1, 2); }
      } else if (f.k === 'kiBurst') { // 기공 충격파: 주먹이 나아가던 쪽으로 퍼지는 빛살 (가운데 밝고 끝은 주황)
        const e2 = 1 - k, R = f.r * (0.4 + e2 * 0.9), n = f.small ? 7 : 11;
        this.glow(f.x, f.y - 6, R * 1.4, '#ff8a2a', k * 0.8);
        for (let i = 0; i < n; i++) {
          const a = f.ang + (i / (n - 1) - 0.5) * (f.small ? 2.2 : 3.4), L = R * (i % 2 ? 0.65 : 1), w0 = (f.small ? 2 : 3.2) * k + 0.6;
          const x0 = f.x + Math.cos(a) * R * 0.25, y0 = f.y - 6 + Math.sin(a) * R * 0.25, x1 = f.x + Math.cos(a) * L, y1 = f.y - 6 + Math.sin(a) * L;
          g.fillStyle = hexA(i % 2 ? '#ff8a2a' : '#ffd890', k); g.beginPath();
          g.moveTo(x0 - Math.sin(a) * w0, y0 + Math.cos(a) * w0); g.lineTo(x1, y1); g.lineTo(x0 + Math.sin(a) * w0, y0 - Math.cos(a) * w0); g.closePath(); g.fill();
        }
        g.fillStyle = hexA('#fff4d0', k); disc(g, f.x, f.y - 6, R * 0.28 * k + 1);
      } else if (f.k === 'glow') {
        this.glow(f.x, f.y, f.r * (1.3 - k * 0.3), f.color, k);
      } else if (f.k === 'echo') {
        const p2 = this.world.player, img = sprite(frames(RACE_ART[w.b.race].base, 'idle')[0], 'brightness(1.6) sepia(1) hue-rotate(220deg) saturate(3)', false, p2.dir < 0);
        if (img) { g.globalAlpha = 0.35 + 0.25 * Math.sin(this.world.t * 20); g.drawImage(img, Math.round(f.x - img.width / 2), Math.round(f.y + 5 - img.height)); g.globalAlpha = 1; }
        this.runeCircle(f.x, f.y + 3, f.r * 0.5 * (1 - k * 0.5), '#b98aff', this.world.t * 2, 0.6);
      } else if (f.k === 'path') {
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = hexA('#b98aff', 0.8 * k); g.lineWidth = 2; g.setLineDash([3, 3]);
        g.beginPath(); (f.pts || []).forEach((q, i) => (i ? g.lineTo(q.x, q.y - 6) : g.moveTo(q.x, q.y - 6))); g.stroke(); g.setLineDash([]); g.restore();
      } else if (f.k === 'chain') {
        const e1 = w.enemies.find((e) => e.id === f.a), e2 = w.enemies.find((e) => e.id === f.b);
        if (!e1 || !e2) { f.t = 0; continue; }
        g.strokeStyle = hexA('#c45cff', 0.7); g.lineWidth = 1.5; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(e1.x, e1.y - 6); g.lineTo(e2.x, e2.y - 6); g.stroke(); g.setLineDash([]);
      } else if (f.k === 'parryStance') {
        const p2 = this.world.player;
        g.strokeStyle = `rgba(255,240,180,${0.5 + 0.3 * Math.sin(this.world.t * 20)})`; g.lineWidth = 2;
        g.beginPath(); g.arc(p2.x + p2.aimX * 6, p2.y - 7 + p2.aimY * 6, 13, Math.atan2(p2.aimY, p2.aimX) - 1.2, Math.atan2(p2.aimY, p2.aimX) + 1.2); g.stroke();
        if (this.world.player.parryT <= 0) f.t = 0;
      } else if (f.k === 'link') {
        g.strokeStyle = hexA(f.color || '#c45cff', k); g.lineWidth = 1.5; g.setLineDash([3, 3]);
        g.beginPath(); g.moveTo(f.x1, f.y1 - 6); g.lineTo(f.x2, f.y2 - 6); g.stroke(); g.setLineDash([]);
      } else if (f.k === 'lock') { // 자동 조준 표적 (도트): 바깥에서 조여드는 네 모서리 꺾쇠 + 맞물리는 순간 가운데 십자
        const col = f.ult ? '#ff5ad0' : f.kind === 'tank' ? '#ff6a4a' : f.kind === 'low' ? '#ff3a6a' : f.kind === 'cluster' ? '#ffcf5a' : f.kind === 'away' ? '#bfe8d0' : '#7ad8ff';
        const age = f.max - f.t, shrink = easeOut(Math.min(1, age / 0.18)), al = Math.min(1, k * 2);
        const R = Math.round(19 - 8 * shrink), cx = Math.round(f.x), cy = Math.round(f.y - 6), L = f.ult ? 5 : 4;
        const arms = (x, y, sx, sy, d) => { // 꺾쇠 한 개: 가로 팔 + 세로 팔 (d만큼 두껍게 = 테두리)
          g.fillRect((sx < 0 ? x : x - L + 1) - d, y - d, L + d * 2, 1 + d * 2);
          g.fillRect(x - d, (sy < 0 ? y : y - L + 1) - d, 1 + d * 2, L + d * 2);
        };
        const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        g.fillStyle = hexA('#120c1a', 0.75 * al); for (const [sx, sy] of corners) arms(cx + sx * R, cy + sy * R, sx, sy, 1);
        g.fillStyle = hexA(col, al); for (const [sx, sy] of corners) arms(cx + sx * R, cy + sy * R, sx, sy, 0);
        if (f.ult) { g.fillStyle = hexA(col, 0.55 * al); for (const [sx, sy] of corners) arms(cx + sx * (R + 3), cy + sy * (R + 3), sx, sy, 0); }
        if (shrink >= 1 && age < 0.3) { // 맞물림: 흰 십자가 잠깐 반짝
          const fl = 1 - (age - 0.18) / 0.12;
          g.fillStyle = hexA('#120c1a', 0.6 * fl); g.fillRect(cx - 3, cy - 1, 7, 3); g.fillRect(cx - 1, cy - 3, 3, 7);
          g.fillStyle = hexA('#ffffff', 0.95 * fl); g.fillRect(cx - 2, cy, 5, 1); g.fillRect(cx, cy - 2, 1, 5);
        }
      } else if (f.k === 'fall' && f.kind === 'fireball') {
        const prog = 1 - k, h = 220 * (1 - prog * prog);
        const x = f.x - h * 0.45, y = f.y - h, t2 = this.world.t;
        // 땅의 예고 그림자와 빛
        g.fillStyle = `rgba(0,0,0,${0.3 * prog})`; ellipse(g, f.x, f.y, f.r * 0.7 * prog, f.r * 0.35 * prog);
        this.glow(f.x, f.y, f.r * prog, '#ff6a1a', 0.5 * prog);
        // 꼬리
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 12; i >= 1; i--) { const tx = x + i * 0.45 * 6, ty = y - i * 6; g.fillStyle = hexA(i > 7 ? '#ff3a0a' : i > 3 ? '#ff7a1a' : '#ffc040', 0.18); disc(g, tx + Math.sin(t2 * 20 + i) * 2, ty, 20 - i * 1.2); }
        this.glow(x, y, 60, '#ff7a2a', 0.9);
        g.restore();
        // 불덩이 몸통: 바깥 불꽃 혀 → 주황 → 노랑 → 흰 심
        for (let i = 0; i < 10; i++) { const a = t2 * 6 + i * 0.63, rr = 20 + Math.sin(t2 * 17 + i * 2) * 4; g.fillStyle = i % 2 ? '#ff4a12' : '#ff7a1a'; g.beginPath(); g.moveTo(x + Math.cos(a - 0.3) * 14, y + Math.sin(a - 0.3) * 14); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); g.lineTo(x + Math.cos(a + 0.3) * 14, y + Math.sin(a + 0.3) * 14); g.fill(); }
        g.fillStyle = '#e8400e'; disc(g, x, y, 16); g.fillStyle = '#ff8a1a'; disc(g, x - 1, y - 1, 12.5); g.fillStyle = '#ffd040'; disc(g, x - 2, y - 2, 8); g.fillStyle = '#fff6d0'; disc(g, x - 3, y - 3, 4);
        for (let i = 0; i < 4; i++) this.parts.push({ x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 24, vx: 40 + Math.random() * 40, vy: -60 - Math.random() * 40, t: 0.6, max: 0.6, color: Math.random() < 0.5 ? '#ff7a2a' : '#ffd040', g: -10, glow: true, size: 2 });
        if (f.t < 0.03 && !f.boom) { f.boom = true; this.fireballBoom(f.x, f.y, f.r); }
      } else if (f.k === 'fall') {
        // 하늘에서 떨어지는 운석
        const prog = 1 - k, h = 180 * (1 - prog * prog);
        const x = f.x - h * 0.35, y = f.y - h;
        const big = f.kind === 'fireball' ? 1.6 : 1;
        this.glow(x, y, 26, '#ff7a2a', 0.8);
        g.fillStyle = `rgba(0,0,0,${0.25 * prog})`; ellipse(g, f.x, f.y, f.r * 0.5 * prog * big, f.r * 0.2 * prog * big);
        for (let i = 6; i >= 1; i--) { g.fillStyle = hexA(i > 3 ? '#ff5a1a' : '#ffb040', 0.25); disc(g, x + i * 0.35 * 5, y - i * 5, (9 - i) * big); }
        g.fillStyle = '#ff7a2a'; disc(g, x, y, 11 * big); g.fillStyle = '#ffd040'; disc(g, x - 1, y - 1, 7 * big); g.fillStyle = '#fff6c0'; disc(g, x - 2, y - 2, 3.5 * big);
        if (Math.random() < 0.9) this.parts.push({ x: x + (Math.random() - 0.5) * 10 * big, y: y + (Math.random() - 0.5) * 10 * big, vx: 30, vy: -40, t: 0.5, max: 0.5, color: Math.random() < 0.5 ? '#ff7a2a' : '#ffd040', g: -20 });
      } else if (f.k === 'lineTele') { // 예고선: 땅 위 점묘 띠 · 가장자리 실선, 시작점부터 끝까지 진하게 차오르면 그때 맞는다
        // 도트를 하나씩 fillRect로 찍으면 예고선 하나가 프레임마다 수천 번 그려 렉이 났다 → 칸 목록을 한 번만 만들어 두고, 차오른 만큼 바뀔 때만 작은 그림판에 다시 찍어 한 번에 얹는다
        const key = `${f.x1},${f.y1},${f.x2},${f.y2},${f.w},${f.color}`;
        if (f.tc?.key !== key) f.tc = teleCache(f, key);
        const c = f.tc, step = Math.floor((1 - k) * c.L / 2);
        if (step !== c.step) { c.step = step; paintTele(c, step * 2); }
        g.drawImage(c.cv, c.x0, c.y0);
      } else if (f.k === 'line') {
        if (f.fx === 'spikes') {
          const n = Math.floor(Math.hypot(f.x2 - f.x1, f.y2 - f.y1) / 12);
          for (let i = 1; i <= n; i++) {
            const x = f.x1 + (f.x2 - f.x1) * i / n, y = f.y1 + (f.y2 - f.y1) * i / n, h = (14 + (i % 3) * 5) * Math.min(1, (f.max - f.t) * 10 - i * 0.12 + 0.5);
            if (h <= 0) continue;
            g.fillStyle = hexA('#c8f0ff', k); g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + 4, y + 2); g.lineTo(x - 4, y + 2); g.closePath(); g.fill();
            g.fillStyle = hexA('#ffffff', k); g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + 1, y); g.lineTo(x - 1.5, y); g.closePath(); g.fill();
          }
        } else { // 일직선 일격: 앞으로 날아가는 머리(참격 초승달 · 거대한 화살) + 머리 쪽이 굵고 꼬리가 가는 바람 자국 (빛 막대 대신)
          const dx = f.x2 - f.x1, dy = f.y2 - f.y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, ang = Math.atan2(dy, dx);
          const age = f.max - f.t, travel = Math.min(1, age / 0.16), tailU = Math.max(0, Math.min(travel, (age - 0.05) / (f.max * 0.8)));
          const hx = f.x1 + dx * travel, hy = f.y1 - 6 + dy * travel, tx = f.x1 + dx * tailU, ty = f.y1 - 6 + dy * tailU, W = f.w * 0.5 * (0.5 + 0.5 * k);
          if (f.fx === 'skyfall') { // 땅에 남는 칼자국
            g.strokeStyle = hexA('#1e1610', 0.6 * k); g.lineWidth = 1.5; g.beginPath(); g.moveTo(f.x1, f.y1 + 2); g.lineTo(f.x1 + dx * travel, f.y1 + 2 + dy * travel); g.stroke();
            g.strokeStyle = hexA('#fff0b0', 0.5 * k); g.lineWidth = 0.8; g.beginPath(); g.moveTo(f.x1, f.y1 + 1); g.lineTo(f.x1 + dx * travel, f.y1 + 1 + dy * travel); g.stroke();
          }
          for (const [c, wm, al] of [[f.color, 1, 0.22], [f.color, 0.55, 0.4], ['#ffffff', 0.16, 0.7]]) {
            g.fillStyle = hexA(c, al * k); g.beginPath(); g.moveTo(tx, ty);
            g.quadraticCurveTo(hx - ux * 14 + nx * W * wm, hy - uy * 14 + ny * W * wm, hx, hy);
            g.quadraticCurveTo(hx - ux * 14 - nx * W * wm, hy - uy * 14 - ny * W * wm, tx, ty); g.closePath(); g.fill();
          }
          if (travel < 1 || age < 0.24) {
            const ha = travel < 1 ? 1 : Math.max(0, 1 - (age - 0.16) / 0.08);
            g.save(); g.translate(hx, hy); g.rotate(ang);
            if (f.fx === 'arrowBeam') { // 거대한 화살: 촉 · 살대 · 깃
              g.globalAlpha = ha;
              g.fillStyle = '#5a4a36'; g.fillRect(-26, -1.2, 24, 2.4);
              g.fillStyle = '#e8ffd0'; g.beginPath(); g.moveTo(8, 0); g.lineTo(-3, -5); g.lineTo(-1, 0); g.lineTo(-3, 5); g.closePath(); g.fill();
              g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(8, 0); g.lineTo(-1, -2); g.lineTo(-1, 2); g.closePath(); g.fill();
              g.fillStyle = '#c8e8a8'; for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(-20, 0); g.lineTo(-27, sy * 5); g.lineTo(-23, sy * 1); g.closePath(); g.fill(); }
              g.globalAlpha = 1;
            } else { // 참격: 앞으로 볼록한 초승달
              g.fillStyle = hexA(f.color, 0.55 * ha); smear(g, -W * 0.9, 0, W * 1.1, W * 0.55, -1.15, 1.15);
              g.fillStyle = hexA('#ffffff', 0.9 * ha); smear(g, -W * 0.9, 0, W * 1.1, W * 0.18, -1.05, 1.05);
            }
            g.restore();
            if (dt > 0 && travel < 1) for (let i = 0; i < 3; i++) { const o = (Math.random() - 0.5) * W * 2; this.parts.push({ x: hx - ux * 6 + nx * o, y: hy + 6 - uy * 6 + ny * o * 0.6, vx: -ux * 40 + nx * o * 3, vy: -uy * 40 - 10, t: 0.5, max: 0.5, color: '#c8bca8', g: -4, steam: true }); }
          }
        }
      } else if (f.k === 'gravity') {
        for (let i = 0; i < 3; i++) { g.strokeStyle = hexA('#b98aff', 0.6 * k); g.lineWidth = 2; g.beginPath(); g.arc(f.x, f.y, f.r * (k * (1 - i * 0.25)), this.world.t * 6 + i, this.world.t * 6 + i + 4); g.stroke(); }
        g.fillStyle = hexA('#1a0a30', 0.6); disc(g, f.x, f.y, 6 + 6 * (1 - k));
        for (let i = 0; i < 3; i++) { const a = Math.random() * Math.PI * 2; this.parts.push({ x: f.x + Math.cos(a) * f.r, y: f.y + Math.sin(a) * f.r, vx: -Math.cos(a) * f.r * 2.5, vy: -Math.sin(a) * f.r * 2.5, t: 0.35, max: 0.35, color: '#b98aff', g: 0 }); }
      } else if (f.k === 'implode') {
        g.fillStyle = hexA(f.color, 0.35 * k); disc(g, f.x, f.y, f.r * (1.2 - k * 0.6));
        g.fillStyle = hexA('#ffffff', 0.7 * k); disc(g, f.x, f.y, f.r * 0.25 * k);
      } else if (f.k === 'vines') {
        // 땅을 뚫고 솟는 덩굴 줄기: 외곽선 · 잎 · 끝이 말린 모양
        const al = Math.min(1, k * 3), grow = easeOut(Math.min(1, (f.max - f.t) * 5));
        g.fillStyle = `rgba(50,36,22,${0.5 * al})`; ellipse(g, f.x, f.y, f.r, f.r * 0.5);
        for (let i = 0; i < 11; i++) {
          const a = (i / 11) * Math.PI * 2 + f.seed, rr = f.r * (0.25 + ((i * 7) % 5) / 6.5);
          const x = f.x + Math.cos(a) * rr, y = f.y + Math.sin(a) * rr * 0.5, h = (12 + (i % 3) * 5) * grow;
          const sw = Math.sin(this.world.t * 3 + i) * 3, cx2 = x + sw, cy2 = y - h * 0.55, ex = x + 4 * (i % 2 ? 1 : -1) + sw * 0.5, ey = y - h;
          for (const [lw, c2] of [[3.2, `rgba(16,36,12,${al})`], [1.8, hexA(f.color, al)]]) { g.strokeStyle = c2; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx2, cy2, ex, ey); g.stroke(); }
          g.strokeStyle = hexA(f.color, al); g.lineWidth = 1.2; g.beginPath(); g.arc(ex + (i % 2 ? -2 : 2), ey, 2, 0, Math.PI * 1.4); g.stroke();
          if (grow > 0.6) { g.fillStyle = `rgba(150,230,100,${al})`; g.fillRect(Math.round(cx2 + 1), Math.round(cy2), 3, 2); g.fillStyle = `rgba(210,255,160,${al})`; g.fillRect(Math.round(cx2 + 1), Math.round(cy2), 1, 1); }
        }
      } else if (f.k === 'arrowDrop') {
        const h = 40 * k;
        g.strokeStyle = '#e8d8b0'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(f.x + h * 0.3, f.y - h - 10); g.lineTo(f.x + h * 0.3 - 3, f.y - h); g.stroke();
        if (f.t < 0.03) this.sparkBurst(f.x, f.y, '#e8d8b0', 3);
      } else if (f.k === 'chargeGlow') {
        const p2 = this.world.player;
        for (let i = 0; i < 2; i++) { const a = Math.random() * Math.PI * 2; this.parts.push({ x: p2.x + Math.cos(a) * 26, y: p2.y - 8 + Math.sin(a) * 26, vx: -Math.cos(a) * 70, vy: -Math.sin(a) * 70, t: 0.35, max: 0.35, color: '#ffe080', g: 0 }); }
      } else if (f.k === 'bloom') { // 빛 번짐: 빠르게 커지며 사라진다
        const rr = f.r * (0.55 + 0.45 * (1 - k * k)), gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, rr);
        gr.addColorStop(0, hexA('#ffffff', 0.75 * k)); gr.addColorStop(0.25, hexA(f.color, 0.55 * k)); gr.addColorStop(1, hexA(f.color, 0));
        g.save(); g.globalCompositeOperation = 'lighter';
        if (g.ditherEllipse) { for (const [kr, c, d] of [[1, f.color, 0.3], [0.6, f.color, 0.5], [0.28, '#ffffff', 0.8]]) g.ditherEllipse(f.x, f.y, rr * kr, rr * kr * 0.75, c, d * k); } // 매끈한 빛 원판 대신 들쭉날쭉한 점묘 빛
        else { g.fillStyle = gr; g.translate(f.x, f.y); g.scale(1, 0.75); g.translate(-f.x, -f.y); g.beginPath(); g.arc(f.x, f.y, rr, 0, Math.PI * 2); g.fill(); }
        g.restore();
      } else if (f.k === 'starburst') { // 별빛살: 가늘고 날카로운 빛줄기가 뻗었다 줄어든다
        g.save(); g.globalCompositeOperation = 'lighter'; g.translate(f.x, f.y);
        const ext = f.r * (0.4 + 0.6 * Math.sqrt(1 - k));
        for (let i = 0; i < f.n; i++) {
          const a = f.rot + (i / f.n) * Math.PI * 2, L = ext * (i % 2 ? 0.6 : 1), wd = (i % 2 ? 1.2 : 2.2) * k + 0.4;
          const ca = Math.cos(a), sa = Math.sin(a) * 0.7, nx = -sa, ny = ca;
          g.fillStyle = hexA(i % 2 ? f.color : '#ffffff', 0.85 * k);
          g.beginPath(); g.moveTo(nx * wd, ny * wd); g.lineTo(ca * L, sa * L); g.lineTo(-nx * wd, -ny * wd); g.closePath(); g.fill();
        }
        g.restore();
      } else if (f.k === 'after') { // 여진: 잠깐 뒤 한 번 더 울린다
        if (!f.done && k < 0.05) { f.done = true; this.shockwave(f.x, f.y, f.r * 0.8, f.color, 24); this.shake = Math.max(this.shake, 5); this.fx.push({ k: 'bloom', x: f.x, y: f.y - 4, r: f.r * 1.2, color: f.color, t: 0.3, max: 0.3 }); }
      } else if (f.k === 'tdonut') { // 고리 폭발: 바깥 고리가 위험 · 안쪽 원은 안전 (초록)
        const ry = 0.62, a = 0.12 + 0.3 * (1 - k);
        g.save(); g.beginPath(); g.ellipse(f.x, f.y, f.r, f.r * ry, 0, 0, Math.PI * 2); g.ellipse(f.x, f.y, f.inner, f.inner * ry, 0, 0, Math.PI * 2);
        g.fillStyle = `rgba(150,215,255,${a})`; g.fill('evenodd'); g.restore();
        this.dline(f.x, f.y, f.r, f.r * ry, 'rgba(225,245,255,0.95)', this.world.t * 6, 3, 2);
        this.dline(f.x, f.y, f.inner + (f.r - f.inner) * (1 - k), (f.inner + (f.r - f.inner) * (1 - k)) * ry, 'rgba(255,255,255,0.9)', -this.world.t * 9, 2, 1);
        this.dline(f.x, f.y, f.inner, f.inner * ry, 'rgba(140,255,170,0.95)', -this.world.t * 5, 3, 2);
      } else if (f.k === 'tcircle') {
        if (f.follow) { f.x = this.world.player.x; f.y = this.world.player.y; }
        this.dfill(f.x, f.y, f.r, f.r * 0.62, '#ff5a3a', 0.1 + 0.22 * (1 - k)); // 떨어질 자리: 점묘가 점점 짙어진다
        this.dline(f.x, f.y, f.r, f.r * 0.62, 'rgba(255,214,180,0.95)', this.world.t * 8, 3, 2);
        if (k < 0.97) this.dline(f.x, f.y, f.r * (1 - k), f.r * 0.62 * (1 - k), 'rgba(255,255,255,0.95)', -this.world.t * 10, 2, 1);
        g.fillStyle = 'rgba(255,240,255,0.9)'; for (const [dx, dy] of [[-3, 0], [3, 0], [0, -2], [0, 2]]) g.fillRect(Math.round(f.x + dx), Math.round(f.y + dy), 1, 1);
      } else if (f.k === 'spin') {
        // 칼을 든 내 회전은 칼 잔상(bladeTrail)이 칼끝을 따라 그린다. 칼이 없는 회전(꼬리 · 몸통)만 짧은 초승달 하나 (몸을 감싸는 고리는 그리지 않는다)
        const bladeOn = f.own && this.trailDrawnT != null && w.t - this.trailDrawnT < 0.06;
        if (!bladeOn) {
          const prog = 1 - k, head = f.a0 + f.dir * Math.PI * 1.7 * Math.min(1, prog * 1.4), tail = head - f.dir * 1.8;
          const cx = f.follow ? p.x : f.x, cy = (f.follow ? p.y : f.y) - 6, R = Math.min(30, (f.r || 40) * 0.8), col = f.type === 'blood' ? '#b0101e' : f.heavy ? '#ffd050' : f.type === 'mag' ? '#c9a8ff' : '#e8f0ff';
          g.save(); g.translate(cx, cy); g.scale(1, 0.8);
          g.fillStyle = hexA(col, 0.4 * Math.min(1, k * 2)); smear(g, 0, 0, R, f.heavy ? 11 : 8, f.dir > 0 ? tail : head, f.dir > 0 ? head : tail);
          g.fillStyle = hexA(f.type === 'blood' ? '#ff4a4a' : '#ffffff', 0.9 * Math.min(1, k * 2)); smear(g, 0, 0, R, f.heavy ? 3.5 : 2.5, f.dir > 0 ? tail : head, f.dir > 0 ? head : tail);
          g.restore();
        }
      } else if (f.k === 'nova') {
        // 마력이 몸에서 터져 나간다: 짧은 빛 줄기들이 바깥으로 뻗었다 사라진다 (고리 없음)
        const col = f.color || '#b58cff', prog = 1 - k, n = 14;
        f.seed ??= Math.random() * 1000;
        g.save(); g.globalCompositeOperation = 'lighter';
        this.glow(f.x, f.y - 6, f.r * 0.6, col, k * 0.8);
        for (let i = 0; i < n; i++) {
          const h = Math.sin(f.seed + i * 7.31) * 9547.13, rnd = h - Math.floor(h), a = (i / n) * Math.PI * 2 + rnd * 0.4;
          const r0 = f.r * (0.15 + prog * 0.75), r1 = r0 + f.r * (0.18 + rnd * 0.12) * k;
          g.strokeStyle = hexA(i % 3 ? col : '#ffffff', 0.9 * k); g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(f.x + Math.cos(a) * r0, f.y - 6 + Math.sin(a) * r0 * 0.62); g.lineTo(f.x + Math.cos(a) * r1, f.y - 6 + Math.sin(a) * r1 * 0.62); g.stroke();
        }
        g.restore();
      } else if (f.k === 'claw') { mobHit(g, f, k); // 무엇으로 치는지에 맞는 자국 (render/mobhit.js)
      } else if (f.k === 'ghost') {
        const art = RACE_ART[w.b.race];
        const img = sprite(frames(art.base, 'run')[0], f.tint || 'brightness(2) saturate(0)', false, (f.dir || p.dir) < 0);
        if (img) { g.globalAlpha = k * (f.tint ? 0.7 : 0.5); g.drawImage(img, Math.round(f.x - img.width / 2), Math.round(f.y + 5 - img.height)); g.globalAlpha = 1; }
      } else if (f.k === 'spellBlade') { // 근접 마법 초승달: 바깥은 속성 빛, 안쪽은 흰 날
        const prog = 1 - k, a0 = f.ang - f.angle / 2, a1 = a0 + f.angle * Math.min(1, prog * 3.2);
        g.save(); g.translate(f.x, f.y - 6); g.scale(1, 0.62);
        g.fillStyle = hexA(f.col, 0.55 * Math.min(1, k * 2.2)); smear(g, 0, 0, f.r * 0.92, 9, a0, a1);
        g.fillStyle = hexA('#ffffff', 0.85 * Math.min(1, k * 2.2)); smear(g, 0, 0, f.r * 0.92, 2.5, a0, a1);
        g.restore();
      } else if (f.k === 'cut') { // 초승달 칼자국 두 줄 (가운데가 두껍고 끝이 가늘다)
        const prog = 1 - k;
        for (const [o, col, th] of [[-3, '#8a6aff', 5], [3, '#c8b0ff', 4], [0, '#ffffff', 1.6]]) {
          g.fillStyle = hexA(col, Math.min(1, k * 2.2)); const a0 = f.ang - 1.0 + o * 0.05, a1 = a0 + 2.0 * Math.min(1, prog * 3);
          g.save(); g.translate(f.x, f.y); g.scale(1, 0.75); smear(g, 0, o, 14, th, a0, a1); g.restore();
        }
      } else if (f.k === 'debris') { // 거대 화염구 잔해: 날아가 떨어진 바위 덩이가 한동안 달아올라 연기를 내다 사라진다
        const age = f.max - f.t, fade = Math.min(1, f.t / 1.2);
        for (const pc of f.pieces) {
          const q = Math.min(1, age / pc.fly), x = pc.x0 + (pc.x1 - pc.x0) * q, y = pc.y0 + (pc.y1 - pc.y0) * q - Math.sin(q * Math.PI) * pc.h;
          const s = pc.s, heat = f.cold ? 0 : Math.max(0, 1 - age / 2.6); // cold: 달아오르지 않은 그냥 돌 조각 (등급 높은 스킬이 튀긴 것)
          g.globalAlpha = fade;
          if (q >= 1) { g.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(g, x, y + s * 0.5, s, s * 0.35); }
          g.fillStyle = '#1a1210'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = pc.rot + i * Math.PI / 3, rr = s * (0.75 + ((i * 37) % 5) / 10); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); } g.closePath(); g.fill();
          g.fillStyle = '#4a3a34'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = pc.rot + i * Math.PI / 3, rr = s * (0.6 + ((i * 37) % 5) / 12); g.lineTo(x + Math.cos(a) * rr - 0.5, y + Math.sin(a) * rr * 0.8 - 0.5); } g.closePath(); g.fill();
          if (heat > 0) { g.fillStyle = hexA(heat > 0.5 ? '#ffb040' : '#ff5a1a', 0.9 * heat); g.fillRect(Math.round(x - s * 0.3), Math.round(y - 0.5), Math.max(1, Math.round(s * 0.6)), 1); g.fillRect(Math.round(x), Math.round(y - s * 0.4), 1, Math.max(1, Math.round(s * 0.5))); }
          g.globalAlpha = 1;
          if (q >= 1 && heat > 0.1 && Math.random() < 0.05) this.parts.push({ x: x + (Math.random() - 0.5) * s, y: y - s * 0.4, vx: 2, vy: -14, t: 1.2, max: 1.2, color: '#5a4e50', g: -3, steam: true });
          if (q >= 1 && heat > 0.3 && Math.random() < 0.04) this.parts.push({ x, y: y - s * 0.6, vx: 0, vy: -18, t: 0.4, max: 0.4, g: -20, flame: true, size: 0.8, color: '#ffffff' });
        }
      } else if (f.k === 'fireColumn') { // 거대 화염구: 떨어진 자리에서 불길이 솟구쳤다 잦아든다
        const age = f.max - f.t, n = dt > 0 ? Math.round(10 * k) : 0;
        for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, d = Math.random() * f.r * 0.3 * (0.5 + age * 2); this.parts.push({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d * 0.5, vx: Math.cos(a) * 20, vy: -110 - Math.random() * 110 * k, t: 0.45 + Math.random() * 0.25, max: 0.7, g: -20, flame: true, size: 1 + Math.random() * 0.9, color: '#ffffff' }); }
      } else if (f.k === 'rageSpikes') { // 분노 폭발: 몸에서 끝이 뾰족한 붉은 기운이 사방으로 뻗었다 사그라든다
        const age = f.max - f.t, grow = easeOut(Math.min(1, age / 0.12)), fade = Math.min(1, f.t / 0.25);
        g.save(); g.globalCompositeOperation = 'lighter';
        for (const sp of f.spikes) {
          const L = sp.len * grow, ca = Math.cos(sp.a), sa = Math.sin(sp.a), nx = -sa, ny = ca * 0.7;
          const mx = f.x + Math.cos(sp.a + sp.bend) * L * 0.5, my = f.y + Math.sin(sp.a + sp.bend) * L * 0.35, tx = f.x + ca * L, ty = f.y + sa * L * 0.7;
          for (const [col, wid, al] of [['#ff2a10', sp.w, 0.55], ['#ff8a3a', sp.w * 0.5, 0.8], ['#fff0c0', sp.w * 0.18, 0.9]]) {
            g.fillStyle = hexA(col, al * fade); g.beginPath();
            g.moveTo(f.x + nx * wid, f.y + ny * wid); g.quadraticCurveTo(mx + nx * wid * 0.5, my + ny * wid * 0.5, tx, ty);
            g.quadraticCurveTo(mx - nx * wid * 0.5, my - ny * wid * 0.5, f.x - nx * wid, f.y - ny * wid); g.closePath(); g.fill();
          }
        }
        g.restore();
      } else if (f.k === 'rageHeat') { // 터진 뒤에도 몸에서 붉은 열기가 피어오른다
        const p2 = this.world.player;
        if (dt > 0 && Math.random() < 0.9 * k) this.parts.push({ x: p2.x + (Math.random() - 0.5) * 12, y: p2.y - Math.random() * 16, vx: (Math.random() - 0.5) * 10, vy: -26 - Math.random() * 24, t: 0.6, max: 0.6, g: -12, glow: true, size: 1, color: Math.random() < 0.3 ? '#ffb060' : '#ff4a22' });
      } else if (f.k === 'rageCracks') { // 땅에 번지는 붉은 균열 (분노 폭발)
        const grow = Math.min(1, (f.max - f.t) / 0.18), a = Math.min(1, f.t / 0.6);
        for (const cr of f.list) {
          g.strokeStyle = hexA('#2a0a06', 0.8 * a); g.lineWidth = 3; g.beginPath(); cr.forEach(([x, y], i) => { const u = Math.min(1, grow * cr.length / (i + 1)); if (!i) g.moveTo(f.x + x, f.y + y); else if (u >= 1) g.lineTo(f.x + x, f.y + y); }); g.stroke();
          g.strokeStyle = hexA('#ff5a2a', a); g.lineWidth = 1.5; g.beginPath(); cr.forEach(([x, y], i) => { if (!i) g.moveTo(f.x + x, f.y + y); else if (i / cr.length <= grow) g.lineTo(f.x + x, f.y + y); }); g.stroke();
          g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = hexA('#ffb060', 0.5 * a); g.lineWidth = 0.8; g.beginPath(); cr.forEach(([x, y], i) => { if (!i) g.moveTo(f.x + x, f.y + y); else if (i / cr.length <= grow) g.lineTo(f.x + x, f.y + y); }); g.stroke(); g.restore();
        }
      } else if (f.k === 'glyphs') { // 용언 문장: 허공에 세 글자를 한 획씩 써 내려가고 → 가운데로 모여 하나가 되고 → 목표에 날아가 땅에 새겨진다
        const age = f.max - f.t, WRITE = 0.15, MERGE = 0.45, FLY = 0.58, HIT = 0.72;
        const ox = f.x, oy = f.y - 44, cols = f.words.map((wd) => WORD_COLOR[wd] || '#ffb066');
        if (age < FLY) { // 쓰기 · 합치기
          const mk = Math.max(0, Math.min(1, (age - MERGE) / (FLY - MERGE))), mE = mk * mk;
          f.words.forEach((wd, i) => {
            const prog = Math.max(0, Math.min(1, (age - i * WRITE) / WRITE));
            if (prog <= 0) return;
            const gx = ox + (i - 1) * 22 * (1 - mE), gy = oy + Math.sin(age * 5 + i) * 1.2, pen = {};
            this.drawGlyph(wd, gx, gy, 1.5 * (1 - 0.3 * mE), cols[i], 1, 0, prog, pen);
            if (prog < 1 && dt > 0) for (let j = 0; j < 2; j++) this.parts.push({ x: pen.x, y: pen.y, vx: (Math.random() - 0.5) * 30, vy: 10 + Math.random() * 20, t: 0.35, max: 0.35, color: Math.random() < 0.5 ? '#fff6e0' : cols[i], g: 60, glow: true, size: 1 });
          });
          if (mk > 0) { g.save(); g.globalCompositeOperation = 'lighter'; this.glow(ox, oy, 18 + 22 * mk, cols[1], 0.5 + 0.5 * mk); g.restore(); }
        } else if (age < HIT) { // 하나로 합쳐진 글자가 목표로 날아간다 (세 빛 꼬리)
          const q = (age - FLY) / (HIT - FLY), e2 = q * q, x = ox + (f.tx - ox) * e2, y = oy + (f.ty - 10 - oy) * e2 - Math.sin(q * Math.PI) * 26;
          if (dt > 0) cols.forEach((c, i) => this.parts.push({ x: x + (i - 1) * 3, y: y + (i - 1) * 2, vx: (Math.random() - 0.5) * 16, vy: (Math.random() - 0.5) * 16, t: 0.35, max: 0.35, color: c, g: 0, glow: true, size: 1.6 }));
          this.drawGlyph(f.words[1], x, y, 1.3, f.same ? '#ffe08a' : cols[1], 1, age * 6);
        } else { // 땅에 새겨진 글자: 납작하게 눕힌 세 글자가 빛나다가 스러진다
          if (!f.landed) {
            f.landed = true;
            this.shake = Math.max(this.shake, f.same ? 9 : 6); this.addStop(0.06);
            for (let i = 0; i < 36; i++) { const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 170; this.parts.push({ x: f.tx, y: f.ty - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - 40, t: 0.4 + Math.random() * 0.4, max: 0.8, color: cols[i % 3], g: 90, glow: true, size: 1.4 }); }
          }
          const fade = Math.max(0, 1 - (age - HIT) / (f.max - HIT));
          g.save(); g.translate(f.tx, f.ty); g.scale(1, 0.5);
          f.words.forEach((wd, i) => this.drawGlyph(wd, (i - 1) * 20, 0, 1.4, cols[i], fade * (0.6 + 0.4 * Math.sin(age * 9 + i)), 0));
          g.restore();
        }
      }
    }
    if (!ground && !this._one) this.fx = this.fx.filter((f) => f.t > 0);
  },

};
