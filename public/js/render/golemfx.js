// 이끼 골렘 이펙트: 돌던지기(포물선으로 나는 큰 돌) · 돌떨구기(하늘에서 떨어지는 돌) · 땅 갈라짐 · 흙먼지 · 돌 파편 · 작은 돌(돌뿌리기) · 자가수복(돌이 몸으로 돌아오고 이끼가 돋는다)
// 돌은 골렘 그림과 같은 색으로 도트를 찍는다 (밝은 윗면 · 짙은 아랫면 · 테두리 · 이끼). Renderer.prototype 에 붙는다 — this 는 Renderer
import { cloud, CLOUD_N, crater, mid, onLand, pixels, tumble } from './fxkit.js';
import { sfx } from '../audio.js';

const ST = ['#1c1614', '#4c4440', '#6c5e54', '#8e7c6c', '#b8a48e'], MO = ['#2c3826', '#46562e', '#637343', '#82994d', '#a8c064'], DU = ['#4a4038', '#6a5c4c', '#8a7a64', '#a8967c', '#c4b498'];
const R = Math.round, TAU = Math.PI * 2;
const hsh = (a, b, c = 0) => { let h = (Math.imul(a + 7, 374761393) + Math.imul(b + 3, 668265263) + Math.imul(c + 1, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// 돌: 모난 윤곽 · 구를 때 겉무늬도 함께 돈다
const drawRock = (g, x, y, r, v, rot, moss) => mid(g, tumble(`gl${v & 3}${moss ? 'm' : ''}`, r, ST, moss ? MO : null, (((rot + v * 2) | 0) % 8 + 8) % 8, 3 + (v & 3) * 5), x, y);
// 기다란 돌판: 넓은 윗면과 두꺼운 옆면이 보이게 비스듬히 본 판 (16방향 · 돌려서 번지지 않게 방향마다 찍는다)
const slabSprite = (len, wid, q) => pixels(`gslab${len}_${wid}_${q}`, len + 8, len + 16, (x, y) => {
  const a = (q / 16) * Math.PI, ca = Math.cos(a), sa = Math.sin(a), H = 7, W2 = wid * 0.62, L2 = len / 2;
  const top = (X, Y) => { const dx = X + 0.5 - (len + 8) / 2, dy = (Y + 0.5 - (len + 4) / 2) / 0.78, u = dx * ca + dy * sa, v = -dx * sa + dy * ca, e = L2 * (0.9 + 0.1 * Math.sin(v * 0.8 + 1)), w = W2 * (0.86 + 0.22 * hsh(Math.floor((u + 60) / 7), v > 0 ? 1 : 2)); return Math.abs(u) < e && Math.abs(v) < w ? [u, v] : null; };
  const t = top(x, y); if (t) { const ed = !top(x, y - 1) || !top(x - 1, y), lo = !top(x, y + 1), n = Math.sin(t[0] * 0.42 + Math.sin(t[1] * 0.7) * 1.4); return [ed ? '#d8c6aa' : lo ? ST[4] : Math.abs(n) < 0.12 ? ST[1] : n * Math.cos(t[1] * 0.5) > 0.62 ? MO[3] : n < -0.55 ? ST[3] : ST[4], 1]; }
  for (let k = 1; k <= H; k++) if (top(x, y - k)) return [k === H ? ST[0] : k > 4 ? ST[1] : hsh(x >> 2, k >> 1) < 0.25 ? ST[1] : ST[2], 1];
  return top(x + 1, y) || top(x - 1, y) || top(x, y + 1) || top(x + 1, y - 3) || top(x - 1, y - 3) ? [ST[0], 1] : null; });
// 땅에서 튀어 오른 깨진 돌판 조각: 비스듬한 윗면 · 어두운 앞면 (h 높이)
const shardPic = (v, h) => pixels(`gshard${v}_${h}`, 17, h + 8, (x, y) => { const w = 5 + (v % 3), cx = 8, tl = (v & 1 ? 1 : -1) * 3, Y = h + 4 - y, k = Y / h; if (Y < 0) return null; const c = cx + tl * k, hw = w * (1 - k * 0.22), sl = (x - c) * (v & 1 ? 0.5 : -0.5), topY = h - 3 + sl; if (Math.abs(x - c) > hw + 0.5 || Y > topY + 3) return null; if (Math.abs(x - c) > hw - 0.6 || Y > topY + 2) return [ST[0], 1]; if (Y > topY - 1.5) return [ST[4], 1]; return [x - c < -hw * 0.2 ? ST[3] : x - c < hw * 0.35 ? ST[2] : ST[1], 1]; });
function shadowAt(g, x, y, rx, a) { // 납작한 도트 그림자
  g.fillStyle = `rgba(16,10,12,${a})`; const ry = Math.max(1, R(rx * 0.35));
  for (let dy = -ry; dy <= ry; dy++) { const hw = R(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((ry + 0.5) * (ry + 0.5))))); g.fillRect(R(x) - hw, R(y) + dy, hw * 2 + 1, 1); }
}

const ASH = ['#1a1214', '#3a2c2e', '#584648', '#7a6664', '#a08e88'], ashy = (w) => w?.zone?.id === 'rift'; // 화산 균열(21~30층)에서는 흙먼지도 재
export const GolemFxMethods = {
  // 바닥에 따라: 물 위면 물보라 · 물방울 · 물결, 땅이면 흙먼지 · 돌 파편 · 갈라짐
  gWater(x, y) { const w = this.world; return !!w?.isWaterAt?.(x, y); },
  gSplash(x, y, n, up = 110) { // 물보라: 하얀 물방울이 솟았다 떨어지고 · 물거품 · 물결
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 20 + Math.random() * 50; this.parts.push({ x: x + Math.cos(a) * 3, y: y - 2, vx: Math.cos(a) * s, vy: -up * (0.5 + Math.random() * 0.7), t: 0.55, max: 0.55, color: Math.random() < 0.6 ? '#e8f8ff' : '#9ccfe8', g: 340 }); }
    for (let i = 0; i < Math.ceil(n / 4); i++) this.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y, vx: (Math.random() - 0.5) * 16, vy: -6, t: 0.6, max: 0.6, color: '#eef8ff', g: 0, puff: true, size: 2 });
    (this.gfx ||= []).push({ k: 'ripple', x, y, r: 6 + n * 1.2, t: 0.8, max: 0.8 });
  },
  gDust(x, y, n, sp = 60, up = 20) { // 흙먼지: 그려 둔 먼지구름 하나가 낮게 번진다 (n · sp 가 클수록 크다)
    if (this.gWater(x, y)) return this.gSplash(x, y, n); if (n < 3 && Math.random() > n * 0.34) return;
    const r = Math.max(6, Math.min(24, R((5 + n * 0.4 + sp * 0.03) / 2) * 2)); (this.gfx ||= []).push({ k: 'dust', x, y: y + 2, r, sd: (Math.random() * 3) | 0, t: 0.34 + r * 0.011, max: 0.34 + r * 0.011 }); },
  gChips(x, y, n, sp = 90) { if (this.gWater(x, y)) return this.gSplash(x, y, Math.ceil(n / 2), 80); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2; this.parts.push({ x, y: y - 4, vx: Math.cos(a) * sp * (0.4 + Math.random()), vy: -50 - Math.random() * 80, t: 0.7, max: 0.7, color: (ashy(this.world) ? ['#94605a', '#6b413f', '#4c2f31'] : ['#c2ab91', '#9e8a78', '#63564f'])[i % 3], g: 300, chunk: true, floor: y + 2 + Math.sin(a) * 6 }); } },
  gCrack(x, y, n, len, life = 1.4) { // 깨진 땅: 판이 조각조각 갈라진 그림 한 장 (물 칸은 잘라 낸다 · 물 위면 물결)
    if (this.gWater(x, y)) { (this.gfx ||= []).push({ k: 'ripple', x, y, r: len, t: 1, max: 1 }, { k: 'ripple', x, y, r: len * 0.6, t: 0.8, max: 0.8 }); return; }
    const r = Math.max(10, Math.min(56, R(len / 4) * 4)), sd = (Math.random() * 3) | 0; (this.gfx ||= []).push({ k: 'crater', x, y, r, sd, im: onLand(this.world, crater('soil', r, sd), x, y), t: life, max: life }); },
  gPop(x, y, r, life = 0.42) { // 땅울림: 깨진 돌판이 안에서 바깥으로 차례로 솟았다 내려앉는다 (예고 원을 끝까지 채운다)
    for (let j = 0, d = r > 60 ? 26 : 20; d < r + 4; j++, d += 17) { const n = R(d * 0.24) + 3; for (let i = 0; i < n; i++) { const a = (i + (j & 1) * 0.5 + Math.random() * 0.4) / n * TAU, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * 0.75; if (this.gWater(X, Y) || this.world?.wallAt?.(X, Y)) continue; (this.gfx ||= []).push({ k: 'pop', nat: true, x: X, y: Y, v: ((Math.random() * 3) | 0) * 2 + (X > x ? 1 : 0),  h: 9 + ((Math.random() * 4) | 0) * 2 - (j > 2 ? 2 : 0), dl: j * 0.055, t: life + j * 0.055, max: life + j * 0.055 }); } } },
  golemEvent(w, ev) {
    const L = (this.gfx ||= []);
    switch (ev.t) {
      case 'golemPunch': this.gDust(ev.x, ev.y, 14, 90); this.gChips(ev.x, ev.y, 12, 110); this.gCrack(ev.x, ev.y, 4, 22, 1.8); sfx('hitHeavy', { vol: 0.9, rate: 0.55 }); return true;
      case 'golemThrow': { const e = w.enemies.find((o) => o.id === ev.id), h = e && this.bossTip?.(e), dl = ev.dl || 0; L.push({ k: 'throw', ...ev, ...(h ? { hx: h.x, hy: h.y } : {}), x: ev.x2, y: ev.y2, dl, t: ev.dur + dl, max: ev.dur + dl, v: (Math.random() * 4) | 0 }); if (dl) return true; } sfx('heavySwing', { vol: 0.8, rate: 0.5 }); return true;
      case 'golemRockLand': this.gDust(ev.x, ev.y, ev.r > 26 ? 26 : 12, 110); this.gChips(ev.x, ev.y, 14, 110); this.gCrack(ev.x, ev.y, 6, ev.r, 1.8); L.push({ k: 'bits', x: ev.x, y: ev.y, t: 0.5, max: 0.5, seed: Math.random() * 100, n: ev.r > 26 ? 7 : 4 }); sfx('hitHeavy', { vol: 1, rate: 0.5 }); sfx('crack', { vol: 0.6 }); return true;
      case 'golemSlab': this.gDust(ev.x, ev.y + 20, 10, 70); this.gChips(ev.x, ev.y + 10, 6, 80); sfx('heavySwing', { vol: 0.9, rate: 0.45 }); return true; // 돌판을 뽑아 던진다
      case 'golemMeteor': L.push({ k: 'meteor', ...ev, t: ev.dur, max: ev.dur, v: (Math.random() * 4) | 0 }); return true;
      case 'golemMeteorHit': this.gDust(ev.x, ev.y, 26, 120, 30); this.gChips(ev.x, ev.y, 16, 120); this.gCrack(ev.x, ev.y, 7, ev.r, 2.2); if (this.gWater(ev.x, ev.y)) this.gSplash(ev.x, ev.y, 22, 170); L.push({ k: 'bits', x: ev.x, y: ev.y, t: 0.6, max: 0.6, seed: Math.random() * 100 }); sfx('hitHeavy', { vol: 1, rate: 0.45 }); sfx('crack', { vol: 0.7, rate: 0.8 }); return true;
      case 'golemRoar': { const e = w.enemies.find((o) => o.id === ev.id); if (e) L.push({ k: 'raise', id: e.id, t: 0.6, max: 0.6 }); this.shake = Math.max(this.shake, 3); sfx('hitHeavy', { vol: 0.7, rate: 0.4 }); return true; }
      case 'golemDust': if (this.gWater(ev.x, ev.y)) { for (let i = 0; i < 3; i++) this.parts.push({ x: ev.x + (Math.random() - 0.5) * 12, y: ev.y, vx: -Math.cos(ev.ang) * 30 + (Math.random() - 0.5) * 40, vy: -40 - Math.random() * 40, t: 0.45, max: 0.45, color: Math.random() < 0.6 ? '#e8f8ff' : '#9ccfe8', g: 320 }); if (Math.random() < 0.3) L.push({ k: 'ripple', x: ev.x, y: ev.y, r: 10, t: 0.6, max: 0.6 }); return true; }
        this.gDust(ev.x + (Math.random() - 0.5) * 8, ev.y, ev.roll ? 6 : 4, 40); this.gChips(ev.x, ev.y, 1, 50); if (Math.random() < 0.35) sfx('step', { vol: 0.5, rate: 0.5 }); return true; // 달린 자리마다 먼지구름이 남는다
      case 'golemImpact': this.gChips(ev.x, ev.y, 10, 100); this.gDust(ev.x, ev.y + 4, 6, 50); L.push({ k: 'bits', x: ev.x, y: ev.y, t: 0.4, max: 0.4, seed: Math.random() * 100 }); sfx('hitHeavy', { vol: 1, rate: 0.7 }); return true;
      case 'golemLand': // 착지 땅울림: 발밑이 깨지고 · 돌판이 안에서 바깥으로 차례로 튀어 오른다
        this.gCrack(ev.x, ev.y, 9, Math.min(52, ev.r * 0.72), 2.4); this.gPop(ev.x, ev.y, ev.r); L.push({ k: 'dust', nat: true, x: ev.x, y: ev.y - 7, r: 22, sd: 1, t: 0.6, max: 0.6 }); for (const q of [-1, 1]) L.push({ k: 'dust', nat: true, x: ev.x + q * 26, y: ev.y + 5, r: 10, sd: q + 1, t: 0.5, max: 0.5 }); if (this.gWater(ev.x, ev.y)) this.gSplash(ev.x, ev.y, 26, 150); // 큰 먼지는 몸 뒤에서
        this.gChips(ev.x, ev.y, 16, 130); sfx('hitHeavy', { vol: 1, rate: 0.4 }); sfx('crack', { vol: 0.8, rate: 0.7 }); return true;
      case 'golemSlam': this.gCrack(ev.x, ev.y, 6, ev.r, 1.8); this.gPop(ev.x, ev.y, ev.r * 0.8, 0.34); L.push({ k: 'dust', nat: true, x: ev.x, y: ev.y - 7, r: 20, sd: 2, t: 0.55, max: 0.55 }); for (const q of [-1, 1]) L.push({ k: 'dust', nat: true, x: ev.x + q * 24, y: ev.y + 5, r: 10, sd: q + 1, t: 0.45, max: 0.45 }); sfx('hitHeavy', { vol: 0.9, rate: 0.5 }); return true;
      case 'pebbleHit': this.gChips(ev.x, ev.y, 3, 50); return true;
      case 'golemUncurl': this.gDust(ev.x, ev.y, 8, 40); return true;
      case 'golemShell': { const e = w.enemies.find((o) => o.id === ev.id); if (e) { this.gDust(e.x, e.y, 14, 60); this.gChips(e.x, e.y, 10, 60); } sfx('hitHeavy', { vol: 0.6, rate: 0.5 }); return true; } // 돌껍질: 몸이 흙빛으로 굳는다
      case 'golemRepairStart': { const e = w.enemies.find((o) => o.id === ev.id); if (e) this.rimFlash = { color: '#9be15d', t: 0.4, max: 0.4 }; sfx('echo', { vol: 0.6, rate: 0.6 }); return true; }
      case 'golemRepair': { // 땅의 돌 조각이 몸으로 날아와 붙고 · 이끼 빛이 돋는다
        for (let i = 0; i < 2; i++) { const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 30; L.push({ k: 'pull', id: ev.id, x0: ev.x + Math.cos(a) * d, y0: ev.y + Math.sin(a) * d * 0.6, t: 0.45, max: 0.45, v: (Math.random() * 4) | 0, ty: -8 - Math.random() * 22, tx: (Math.random() - 0.5) * 20 }); }
        for (let i = 0; i < 2; i++) this.parts.push({ x: ev.x + (Math.random() - 0.5) * 30, y: ev.y - 10 - Math.random() * 24, vx: (Math.random() - 0.5) * 8, vy: 8, t: 0.7, max: 0.7, color: Math.random() < 0.5 ? '#63734a' : '#82994d', g: 120, chunk: true, floor: ev.y + 3 }); // 이끼 부스러기
        if (Math.random() < 0.4) sfx('step', { vol: 0.3, rate: 1.3 }); return true; }
      case 'golemRepairBreak': this.gChips(ev.x, ev.y - 10, 20, 140); this.gDust(ev.x, ev.y, 14, 90); sfx('crack', { vol: 1, rate: 0.9 }); sfx('hitHeavy', { vol: 0.8, rate: 0.8 }); return true;
    }
    return false;
  },
  drawPebble(pr) { // 돌뿌리기의 작은 돌: 굴러가며 날아간다 (그림자는 바닥에) · big: 2단계 사이사이의 조금 큰 돌
    const g = this.g, r = pr.big ? 5 : 3; pr.spin = (pr.spin || 0) + 0.25; shadowAt(g, pr.x, pr.y + 2, r, 0.3);
    drawRock(g, pr.x, pr.y - 6, r, (pr.spin * 3) | 0, pr.spin | 0, !!pr.big);
  },
  drawSlab(pr) { // 기다란 돌판: 빙글빙글 돌며 날아간다 (16방향 도트) · 뒤로 흙먼지
    const g = this.g; pr.spin = (pr.spin || 0) + 0.45; const q = ((pr.spin | 0) % 16 + 16) % 16, img = slabSprite(pr.len || 26, pr.wid || 7, q);
    shadowAt(g, pr.x, pr.y + 4, (pr.len || 26) * 0.4, 0.3); g.drawImage(img, R(pr.x - img.width / 2), R(pr.y - 10 - img.height / 2));
    if (Math.random() < 0.4) this.parts.push({ x: pr.x - pr.vx * 0.03, y: pr.y - 10, vx: (Math.random() - 0.5) * 10, vy: 8, t: 0.4, max: 0.4, color: '#9a8a76', g: 120, chunk: true, floor: pr.y + 3 });
  },
  drawGolemFx(w, dt, ground) {
    const L = this.gfx; if (!L?.length) return;
    const g = this.g;
    for (const f of this._one ? [this._one] : L) { if (!this._one && !ground && f.dz) continue;
      const gr = f.k === 'crack' || f.k === 'crater' || f.k === 'ripple';
      if (gr !== !!ground) continue;
      f.t -= dt; const k = Math.max(0, f.t / f.max), u = 1 - k;
      if (f.k === 'crater') { if (f.im === undefined) f.im = onLand(this.world, crater('soil', f.r, f.sd), f.x, f.y); g.globalAlpha = Math.min(1, k * 2.4); mid(g, f.im, f.x, f.y + 1, Math.min(1, k * 2.4)); // 깨진 땅 (끝에 흐려진다)
      } else if (f.k === 'ripple') { // 물결: 물 위에 납작하게 퍼지는 점선 테 두 겹
        for (const [kk, col] of [[1, '#e8f8ff'], [0.65, '#9ccfe8']]) { const rr = f.r * (0.25 + u * 0.9) * kk, n = Math.max(8, R(rr * 2.2));
          g.fillStyle = col; g.globalAlpha = k * 0.85; for (let i = 0; i < n; i++) { if (i % 3 === 2) continue; const a = (i / n) * Math.PI * 2; g.fillRect(R(f.x + Math.cos(a) * rr), R(f.y + Math.sin(a) * rr * 0.42), 1, 1); } }
        g.globalAlpha = 1;
      } else if (f.k === 'dust') { const im = cloud(ashy(w) ? 'ash' : 'soil', f.r, Math.min(CLOUD_N - 1, Math.floor(u * CLOUD_N)), ashy(w) ? ASH : DU, f.sd); g.drawImage(im, R(f.x - im.width / 2), R(f.y - im.height + f.r * 0.5 + 4));
      } else if (f.k === 'pop') { // 튀어 오른 돌판 (땅 아래 몫은 가린다)
        const q = f.max - f.t - f.dl, m = f.max - f.dl; if (q < 0) continue; const v = q / m, up = v < 0.22 ? v / 0.22 : v > 0.6 ? Math.max(0, 1 - (v - 0.6) / 0.4) : 1, im = shardPic(f.v, f.h), H = Math.max(1, R(im.height * up)); g.drawImage(im, 0, 0, im.width, H, R(f.x) - 8, R(f.y) + 3 - H, im.width, H);
      } else if (f.k === 'throw') { // 던진 바위: 손에 들었던 크기 그대로 포물선 · 구르며 난다 · 조각(small)은 바위가 깨진 자리에서 튄다
        const q = f.max - f.t - f.dl; if (q < 0) continue; const s = Math.min(1, q / (f.max - f.dl)), rr = f.small ? 6 : 10;
        if (f.small) { const x = f.x1 + (f.x2 - f.x1) * s, gy = f.y1 + (f.y2 - f.y1) * s, h = Math.sin(s * Math.PI) * 30; shadowAt(g, x, gy + 2, 5, 0.32); drawRock(g, x, gy - h - 3, rr, f.v, s * 9, true); }
        else { const X0 = f.hx ?? f.x1, Y0 = f.hy ?? f.y1, x = X0 + (f.x2 - X0) * s, gy = f.y1 + 30 + (f.y2 - f.y1 - 30) * s, h = Math.sin(s * Math.PI) * 46 + (f.y1 + 30 - Y0) * (1 - s); shadowAt(g, x, gy + 2, 5 + s * 6, 0.36); drawRock(g, x, gy - h - 4, rr, f.v, s * 9, true); }
      } else if (f.k === 'meteor') { // 하늘에서 떨어지는 돌: 그림자가 커지고 · 돌이 빨라지며 내려온다 · 부스러기가 뒤따른다
        const h = 240 * (1 - u * u), r = f.r > 40 ? 15 : f.r > 24 ? 10 : 7; shadowAt(g, f.x, f.y + 2, (4 + 8 * u) * (r / 9), 0.15 + 0.35 * u);
        if (h < 230) { for (let i = 1; i < 6; i++) drawRock(g, f.x + (hsh(i, f.v) - 0.5) * r * 1.6, f.y - h - r - 4 - i * 8, 2, i, i + u * 6, false); drawRock(g, f.x, f.y - h - 4, r, f.v, u * 9, true); }
      } else if (f.k === 'bits') { // 깨진 돌 조각 몇 개가 튀어 오르다 떨어진다
        { const n = f.n || 5; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + f.seed, q = 0.7 + hsh(i, R(f.seed)) * 0.6, d = u * 26 * q, hh = Math.sin(u * Math.PI) * 18 * q; drawRock(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6 - hh - 3, 3 + (i % 3 === 0 ? 1 : 0), i, i + u * 6, i % 2 === 0); } }
      } else if (f.k === 'raise') { // 돌떨구기 외침: 몸 둘레에서 흙이 솟는다
        const e = w.enemies.find((o) => o.id === f.id); if (e && Math.random() < 0.7) this.parts.push({ x: e.x + (Math.random() - 0.5) * 40, y: e.y + 2, vx: 0, vy: -40 - Math.random() * 40, t: 0.5, max: 0.5, color: '#8a7a66', g: 60, chunk: true, floor: e.y + 3 });
      } else if (f.k === 'pull') { // 수복: 돌 조각이 땅에서 몸으로 빨려 들어간다
        const e = w.enemies.find((o) => o.id === f.id); if (!e) { f.t = 0; continue; }
        const s = u * u, x = f.x0 + (e.x + f.tx - f.x0) * s, y = f.y0 + (e.y + f.ty - f.y0) * s - Math.sin(u * Math.PI) * 10;
        drawRock(g, x, y, 2, f.v, f.v, f.v === 0);
        if (f.t <= 0) this.parts.push({ x: e.x + f.tx, y: e.y + f.ty, vx: (Math.random() - 0.5) * 20, vy: -20, t: 0.3, max: 0.3, color: '#a89880', g: 200 }); // 붙는 순간 부스러기
      }
    }
    if (!this._one) this.gfx = L.filter((f) => f.t > 0);
  },
};
