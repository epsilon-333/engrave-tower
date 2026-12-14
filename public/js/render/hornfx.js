// 뿔 기사 이펙트 (30층 주인 climbRift · sim/horn.js · 2026-12-14): 모두 한 번 그려 둔 불 그림(flameSprite · fireFieldSprite)을 찍는다 — 입자를 뿌리지 않는다
// 바닥 층: 화염장막 고리 · 불꽃 세례 자리의 불장판 · 착지 불장판 / 공중 층: 떨어지는 불덩이 · 화염 파동 · 불꽃화 몸불 · 불꽃검기 · 주먹 불꽃
// Renderer.prototype 에 붙는다 — this 는 Renderer
import { sfx } from '../audio.js';
import { flameSprite, fireFieldSprite } from './pxfx.js';

const R = Math.round;
const now = () => performance.now() / 1000;

export const HornFxMethods = {
  hornEvent(w, ev) {
    const L = (this.hfx ||= []);
    switch (ev.t) {
      case 'hornMeteor': L.push({ k: 'meteor', x: ev.x, y: ev.y, t: ev.fall, max: ev.fall }); return true;
      case 'hornBlast': L.push({ k: 'blast', x: ev.x, y: ev.y, r: ev.r, t: 0.6, max: 0.6 }); sfx('crack', { vol: 0.45, rate: 1.2 }); return true;
      case 'hornLand': L.push({ k: 'blast', x: ev.x, y: ev.y, r: ev.lit ? ev.r : ev.r * 0.6, t: ev.lit ? 0.8 : 0.4, max: ev.lit ? 0.8 : 0.4, dust: !ev.lit }); sfx('hitHeavy', { vol: 0.7, rate: 0.7 }); return true;
      case 'hornWave': L.push({ k: 'wave', x: ev.x, y: ev.y, ang: ev.ang, arc: ev.arc, len: ev.len, spd: ev.spd, t: ev.len / ev.spd + 0.15, max: ev.len / ev.spd + 0.15 }); sfx('heavySwing', { vol: 0.7, rate: 0.8 }); return true;
      case 'hornSpin': if (ev.lit) L.push({ k: 'ring', x: ev.x, y: ev.y, r: ev.r * 0.8, t: 0.22, max: 0.22 }); sfx('swing', { vol: 0.45, rate: 0.9 }); return true;
      case 'hornPunch': L.push({ k: 'punch', x: ev.x, y: ev.y, ang: ev.ang, lit: ev.lit, t: 0.16, max: 0.16 }); sfx('hit', { vol: 0.5, rate: 1.3 }); return true;
      case 'hornSwing': sfx('heavySwing', { vol: 0.6, rate: 1.1 }); return true;
      case 'hornIgnite': L.push({ k: 'charge', id: ev.id, t: ev.wind, max: ev.wind }); sfx('windup', { vol: 0.7, rate: 0.6 }); return true;
      case 'hornCageTele': L.push({ k: 'cage', x: ev.x, y: ev.y, r: ev.r, t: ev.dur, max: ev.dur, tele: true }); sfx('windup', { vol: 0.6, rate: 0.7 }); return true;
      case 'hornCage': L.push({ k: 'cage', x: ev.x, y: ev.y, r: ev.r, t: ev.dur, max: ev.dur }); sfx('crack', { vol: 0.6, rate: 0.8 }); return true;
    }
    return false;
  },
  hornFlame(g, x, y, s, fr, heat) { const im = flameSprite(s, fr, heat, ''); g.drawImage(im, R(x - im.width / 2), R(y - im.height + s)); },
  drawHornFx(w, dt, ground) {
    const g = this.g, T = now(), fr = (T * 10) | 0;
    if (!ground) for (const e of w.enemies) { // 불꽃화: 어깨 · 뿔 끝 · 등에서 불혀가 오른다 (그림 셋)
      if (e.dead || !(e.fireT > 0) || e.def?.ownKit !== 'horn') continue;
      const d = e._bm?.vd ?? e.dir ?? 1, y0 = e.y - (e.jumpH || 0);
      this.hornFlame(g, e.x - d * 4, y0 - 26, 3, fr, 1); this.hornFlame(g, e.x + d * 8, y0 - 34, 2, fr + 1, 0); this.hornFlame(g, e.x - d * 14, y0 - 18, 3, fr + 2, 1);
    }
    const L = this.hfx; if (!L?.length) return;
    for (const f of L) {
      const gr = f.k === 'cage' || f.k === 'blast';
      if (gr !== ground) continue;
      f.t -= dt; const u = 1 - Math.max(0, f.t / f.max);
      if (f.k === 'blast') { // 불장판이 확 퍼졌다가 식는다
        if (f.dust) { const im = fireFieldSprite(f.r, fr, 3, ''); g.globalAlpha = 1 - u; g.drawImage(im, R(f.x - im.ox), R(f.y - im.oy)); g.globalAlpha = 1; continue; }
        const im = fireFieldSprite(f.r * (0.7 + 0.3 * Math.min(1, u * 3)), fr, Math.min(3, (u * 4) | 0), '');
        g.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1; g.drawImage(im, R(f.x - im.ox), R(f.y - im.oy)); g.globalAlpha = 1;
      } else if (f.k === 'cage') { // 불 고리: 예고 동안 작은 불씨가 고리를 따라 돋고 → 불벽이 솟아 5초 → 끝에 낮아진다
        const n = Math.max(16, R((Math.PI * 2 * f.r) / 9));
        const s = f.tele ? 1 + R(u * 2) : f.t < 0.6 ? Math.max(1, R(5 * f.t / 0.6)) : 5;
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = f.x + Math.cos(a) * f.r, y = f.y + Math.sin(a) * f.r * 0.75;
          if (f.tele && (i % 2 || i / n > u * 1.4)) continue;
          this.hornFlame(g, x, y, s + (i % 3 === 0 ? 1 : 0), fr + i, f.tele ? 2 : i % 4 === 0 ? 0 : 1); }
      } else if (f.k === 'meteor') { // 하늘에서 불덩이가 비스듬히 떨어진다
        const k = u * u, x = f.x + (1 - k) * 40, y = f.y - (1 - k) * 130;
        this.hornFlame(g, x, y, 5, fr, 0); this.hornFlame(g, x + 6 * (1 - k), y - 8 * (1 - k), 3, fr + 1, 1); this.hornFlame(g, x + 11 * (1 - k), y - 15 * (1 - k), 2, fr + 2, 2);
      } else if (f.k === 'wave') { // 화염 파동: 부채꼴 끝이 불벽이 되어 앞으로 퍼진다
        const r = Math.min(f.len, (f.max - f.t) * f.spd), n = Math.max(4, R(r * f.arc / 7)), s = Math.max(2, R(5 * (1 - r / f.len * 0.5)));
        for (let i = 0; i <= n; i++) { const a = f.ang - f.arc / 2 + f.arc * (i / n), x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r * 0.8;
          this.hornFlame(g, x, y, s, fr + i, i % 3 ? 1 : 0); }
      } else if (f.k === 'ring') { // 불꽃화 중 회전 베기: 칼끝을 따라 불혀
        const n = 10; for (let i = 0; i < n; i++) { const a = u * 6 + (i / n) * Math.PI * 2; this.hornFlame(g, f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r * 0.7, 2, fr + i, 1); }
      } else if (f.k === 'punch') { // 주먹이 닿은 자리: 불혀 둘 (불꽃화면 크게)
        this.hornFlame(g, f.x, f.y, f.lit ? 4 : 2, fr, 0); this.hornFlame(g, f.x - Math.cos(f.ang) * 5, f.y + 2, f.lit ? 3 : 1, fr + 1, 1);
      } else if (f.k === 'charge') { // 불꽃화 준비: 발밑에서 불이 차오른다
        const e = w.enemies.find((o) => o.id === f.id); if (!e) { f.t = 0; continue; }
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + u * 3; this.hornFlame(g, e.x + Math.cos(a) * 16, e.y + Math.sin(a) * 6, 2 + R(u * 3), fr + i, 1); }
      }
    }
    this.hfx = L.filter((f) => f.t > 0);
  },
  // 불꽃검기: 초승달 모양으로 늘어선 불혀 (날아가는 쪽이 볼록)
  drawHornSlash(pr) {
    const g = this.g, a = Math.atan2(pr.vy, pr.vx), fr = (now() * 12) | 0, n = 7;
    for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5, b = a + t * 2.0, rr = 11, x = pr.x - Math.cos(a) * 6 + Math.cos(b) * rr, y = pr.y - Math.sin(a) * 6 + Math.sin(b) * rr * 0.8;
      this.hornFlame(g, x, y + 4, Math.abs(t) < 0.2 ? 4 : Math.abs(t) < 0.4 ? 3 : 2, fr + i, Math.abs(t) < 0.2 ? 0 : 1); }
  },
};
