// 뿔 기사 이펙트 (30층 주인 climbRift · sim/horn.js · 2026-12-14): 모두 한 번 그려 둔 불 그림(flameSprite · fireFieldSprite · pillarSprite · fireballSprite · tornadoSprite)을 찍는다 — 입자를 뿌리지 않는다
// 2026-12-14 사용자: 소심하게 그리지 말 것 · 노란 알갱이 대신 불 · 부채꼴은 예고도 부채꼴 · 근접은 바람으로 주먹이 보이게
// Renderer.prototype 에 붙는다 — this 는 Renderer
import { sfx } from '../audio.js';
import { flameSprite, fireFieldSprite, pillarSprite, fireballSprite, tornadoSprite, fireRingSprite, fireArcSprite, flareSprite, cometSprite, BAYER4 } from './pxfx.js';

const R = Math.round;
const now = () => performance.now() / 1000;
const GROUND = new Set(['cage', 'blast', 'fan', 'scorch']);
// 몸을 둘러싸는 이펙트: 뒤쪽 반은 몸 뒤(바닥 층) · 앞쪽 반만 몸 앞(공중 층)에 그린다 (2026-12-14 사용자: 고리가 보스 앞을 다 덮었다)
const SPLIT = new Set(['cage', 'charge', 'flare', 'gust']);

export const HornFxMethods = {
  hornEvent(w, ev) {
    const L = (this.hfx ||= []), add = (o) => L.push(o);
    switch (ev.t) {
      case 'hornMeteor': add({ k: 'meteor', x: ev.x, y: ev.y, t: ev.fall, max: ev.fall, s: (Math.random() * 4) | 0 }); return true;
      case 'hornBlast': add({ k: 'blast', x: ev.x, y: ev.y, r: ev.r * 1.3, t: 0.9, max: 0.9 }); add({ k: 'burst', x: ev.x, y: ev.y, r: ev.r, t: 0.45, max: 0.45 }); sfx('crack', { vol: 0.5, rate: 1.1 }); return true;
      case 'hornLand': add({ k: 'blast', x: ev.x, y: ev.y, r: ev.r * (ev.lit ? 1.3 : 0.9), t: ev.lit ? 1.1 : 0.6, max: ev.lit ? 1.1 : 0.6, cool: !ev.lit }); add({ k: 'burst', x: ev.x, y: ev.y, r: ev.r, t: 0.4, max: 0.4, lit: ev.lit, split: true }); sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); return true;
      case 'hornWave': add({ k: 'wave', x: ev.x, y: ev.y, ang: ev.ang, arc: ev.arc, len: ev.len, spd: ev.spd, t: ev.len / ev.spd + 0.25, max: ev.len / ev.spd + 0.25 }); sfx('heavySwing', { vol: 0.8, rate: 0.7 }); return true;
      case 'hornFanTele': add({ k: 'fan', x: ev.x, y: ev.y, ang: ev.ang, arc: ev.arc, r: ev.r, ry: ev.ry ?? 0.8, t: ev.dur, max: ev.dur }); return true; // 세로 ×0.8 = 화염 파동 · 눈 뿜기 그림과 같은 납작함
      case 'hornSpin': add({ k: 'gust', x: ev.x, y: ev.y, r: ev.r, t: 0.25, max: 0.25, lit: ev.lit, a0: Math.random() * 6 }); sfx('swing', { vol: 0.5, rate: 0.8 }); return true;
      case 'hornPunch': add({ k: 'punch', x: ev.x, y: ev.y, ang: ev.ang, lit: ev.lit, t: 0.2, max: 0.2, side: (ev.n || 0) % 2 ? 1 : -1 }); sfx('hit', { vol: 0.6, rate: 1.2 }); return true;
      case 'hornSwing': sfx('heavySwing', { vol: 0.7, rate: 1.0 }); return true;
      case 'hornCharge': add({ k: 'charge', id: ev.id, t: ev.dur, max: ev.dur, big: ev.big }); sfx('windup', { vol: 0.5, rate: 0.7 }); return true;
      case 'hornIgnite': add({ k: 'charge', id: ev.id, t: ev.wind, max: ev.wind, big: true }); sfx('windup', { vol: 0.7, rate: 0.6 }); return true;
      case 'hornCageTele': add({ k: 'cage', x: ev.x, y: ev.y, r: ev.r, t: ev.dur, max: ev.dur, tele: true }); sfx('windup', { vol: 0.6, rate: 0.7 }); return true;
      case 'hornCage': add({ k: 'cage', x: ev.x, y: ev.y, r: ev.r, t: ev.dur, max: ev.dur }); sfx('crack', { vol: 0.7, rate: 0.7 }); return true;
      case 'hornPillar': add({ k: 'pillar', x: ev.x, y: ev.y, t: 0.6, max: 0.6, s: (Math.random() * 4) | 0 }); add({ k: 'scorch', x: ev.x, y: ev.y, r: 18, t: 1.4, max: 1.4 }); sfx('crack', { vol: 0.4, rate: 1.4 }); return true;
      case 'hornBoom': add({ k: 'blast', x: ev.x, y: ev.y, r: ev.r * 1.2, t: 1.2, max: 1.2 }); add({ k: 'burst', x: ev.x, y: ev.y, r: ev.r * 1.2, t: 0.55, max: 0.55, lit: true }); sfx('hitHeavy', { vol: 0.9, rate: 0.5 }); return true;
      // 스킬 핵 단계 (sim/skillstage.js): 뿔 기사의 불 그림을 그대로 빌린다
      case 'stgScorch': add({ k: 'scorch', x: ev.x, y: ev.y, r: ev.r, t: ev.dur, max: ev.dur }); return true;
      case 'stgPillar': add({ k: 'pillar', x: ev.x, y: ev.y, t: 0.6, max: 0.6, s: (Math.random() * 4) | 0, h: ev.h }); add({ k: 'scorch', x: ev.x, y: ev.y, r: (ev.h || 80) * 0.22, t: 1.2, max: 1.2 }); if (!ev.quiet) sfx('crack', { vol: 0.35, rate: 1.5 }); return true;
      case 'stgRock': (this.fxRocks ||= []).push({ x: ev.x, y: ev.y, seed: ev.seed || 0, st: 'rise', k: 0, hold: ev.hold || 0.6, plain: true }); this.gChips?.(ev.x, ev.y, 10, 110); this.gDust?.(ev.x, ev.y + 4, 8, 60, 20); this.gCrack?.(ev.x, ev.y + 4, 4, 12, 1); sfx('hitHeavy', { vol: 0.4, rate: 0.8 }); return true; // 흙 · 모래 단계 기둥: 거북의 돌기둥이 솟았다 가라앉는다 (벽은 아니다)
      case 'stgBurst': add({ k: 'burst', x: ev.x, y: ev.y, r: ev.r, t: 0.4, max: 0.4 }); if (ev.field) add({ k: 'blast', x: ev.x, y: ev.y, r: ev.r * 1.2, t: 0.8, max: 0.8 }); sfx('hitHeavy', { vol: 0.45, rate: 1.3 }); return true;
      case 'hornFlare': add({ k: 'blast', x: ev.x, y: ev.y, r: ev.r * 0.9, t: 1.0, max: 1.0 }); add({ k: 'flare', x: ev.x, y: ev.y, r: ev.r, t: 0.55, max: 0.55 }); sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); sfx('crack', { vol: 0.7, rate: 0.8 }); return true;
    }
    return false;
  },
  hRot(g, im, x, y, ang, sy = 1) { g.save(); g.translate(R(x), R(y)); g.scale(1, sy); g.rotate(ang); g.drawImage(im, -im.ox, -im.oy); g.restore(); },
  hFl(g, x, y, s, fr, heat) { s = Math.max(3, s); const im = flameSprite(s, fr, heat, '', 14); g.drawImage(im, R(x - im.width / 2), R(y - im.height + s)); },
  drawHornFx(w, dt, ground) {
    const g = this.g, T = now(), fr = (T * 12) | 0;
    if (!ground && !this._one) {
      for (const e of w.enemies) { // 불꽃화: 온몸에서 불이 타오른다
        if (e.dead || !(e.fireT > 0) || e.def?.ownKit !== 'horn') continue;
        const d = e._bm?.vd ?? e.dir ?? 1, y0 = e.y - (e.jumpH || 0);
        this.hFl(g, e.x - d * 18, y0 - 12, 6, fr + 2, 1); // 몸 앞은 작은 불 하나만 (큰 불은 몸 뒤에서 솟는다)
      }
      for (const o of w.hornObjs || []) {
        if (o.k === 'tornado') { const im = tornadoSprite(84, fr); g.drawImage(im, R(o.x - im.width / 2), R(o.y - im.height + 4)); }
        else if (o.k === 'orb') { const a = Math.atan2(o.vy, o.vx); this.hRot(g, cometSprite(44, 12, fr), o.x, o.y, a); const im = fireballSprite(16, fr); g.drawImage(im, R(o.x - im.ox), R(o.y - im.oy)); } // 큰 불덩이 + 불꼬리 (그림 두 장)
      }
    }
    if (ground) for (const o of w.hornObjs || []) if (o.k === 'tornado') { const im = fireFieldSprite(26, fr, 2, ''); g.drawImage(im, R(o.x - im.ox), R(o.y - im.oy)); } // 회오리 밑동의 불바닥
    if (ground) for (const e of w.enemies) { // 불꽃화의 큰 불은 몸 뒤에서
      if (e.dead || !(e.fireT > 0) || e.def?.ownKit !== 'horn') continue;
      const d = e._bm?.vd ?? e.dir ?? 1, y0 = e.y - (e.jumpH || 0);
      this.hFl(g, e.x - d * 4, y0 - 24, 10, fr, 1); this.hFl(g, e.x + d * 10, y0 - 34, 7, fr + 1, 0);
    }
    const L = this.hfx; if (!L?.length) return;
    for (const f of this._one ? [this._one] : L) { if (!this._one && !ground && f.dz) continue;
      const sp = SPLIT.has(f.k) || f.split; // split: 착지 불꽃은 뒤쪽 반을 몸 뒤로 (2026-12-16 사용자: 몸 위에 그려졌다)
      if (!sp && GROUND.has(f.k) !== ground) continue;
      if (!sp || !ground) f.t -= dt;
      const u = 1 - Math.max(0, f.t / f.max);
      if (sp) { const cy = f.k === 'charge' ? w.enemies.find((o) => o.id === f.id)?.y ?? 0 : f.y; g.save(); g.beginPath(); g.rect(-1e5, ground ? cy - 2e5 : cy, 2e5, 2e5); g.clip(); }
      switch (f.k) {
        case 'blast': { const im = fireFieldSprite(f.r * (0.6 + 0.4 * Math.min(1, u * 4)), fr, f.cool ? 3 : Math.min(3, (u * 3.5) | 0), '');
          g.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1; g.drawImage(im, R(f.x - im.ox), R(f.y - im.oy)); g.globalAlpha = 1; break; }
        case 'scorch': { const im = fireFieldSprite(f.r, fr, 1 + R(u * 2), ''); g.globalAlpha = 1 - u * u; g.drawImage(im, R(f.x - im.ox), R(f.y - im.oy)); g.globalAlpha = 1; break; }
        case 'burst': { const im = fireballSprite(R(f.r * (0.5 + 0.6 * Math.min(1, u * 3)) * (1 - u * 0.5)), fr); g.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; g.drawImage(im, R(f.x - im.ox), R(f.y - im.oy - 6)); g.globalAlpha = 1; break; } // 터지는 순간: 큰 불덩이 한 장
        case 'flare': { const im = flareSprite(f.r * (0.4 + 0.75 * Math.min(1, u * 2.5)), fr); g.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1; g.drawImage(im, R(f.x - im.ox), R(f.y - im.oy - 8)); g.globalAlpha = 1; break; } // 화염 분출: 사방 불줄기 한 장
        case 'cage': { // 불 고리 한 장: 예고 동안 낮고 옅게 → 큰 불벽 5초 → 끝에 낮아진다
          const T = f.tele ? 6 : f.t < 0.6 ? Math.max(4, R(24 * f.t / 0.6)) : 24, im = fireRingSprite(f.r, fr, T);
          g.globalAlpha = f.tele ? 0.35 + 0.5 * u : 1; g.drawImage(im, R(f.x - im.ox), R(f.y - im.oy)); g.globalAlpha = 1; break; }
        case 'fan': { // 부채꼴 예고: 붉은 점묘 + 가장자리 점선 · 차오른다
          const step = 4, fill = u; g.fillStyle = '#ff3a3a';
          for (let d = 10; d <= f.r; d += step) for (let a = -f.arc / 2; a <= f.arc / 2; a += step / d) {
            const x = R(f.x + Math.cos(f.ang + a) * d), y = R(f.y + Math.sin(f.ang + a) * d * f.ry);
            const edge = Math.abs(Math.abs(a) - f.arc / 2) < step / d || d + step > f.r;
            if (edge) { if (((d / step) | 0) % 2 === 0 || d + step > f.r) { g.globalAlpha = 0.9; g.fillRect(x, y, 2, 2); } }
            else if (d < f.r * fill && BAYER4[y & 3][x & 3] < 0.4) { g.globalAlpha = 0.45; g.fillRect(x, y, 1, 1); } }
          g.globalAlpha = 1; break; }
        case 'meteor': { // 하늘에서 큰 불덩이가 비스듬히 떨어진다 (불덩이 + 긴 불꼬리 두 장)
          const k = u * u, x = f.x + (1 - k) * 60, y = f.y - (1 - k) * 170, a = Math.atan2(170, -60);
          this.hRot(g, cometSprite(56, 12, fr + f.s), x, y, a); const im = fireballSprite(13, fr + f.s); g.drawImage(im, R(x - im.ox), R(y - im.oy)); break; }
        case 'pillar': { const hh = (f.h || 80) * (u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75 * 0.8), im = pillarSprite(hh, fr + f.s); g.drawImage(im, R(f.x - im.width / 2), R(f.y - im.height + 3)); break; }
        case 'wave': { // 화염 파동: 부채꼴 불벽 한 장이 앞으로 밀려간다
          const r = Math.min(f.len, (f.max - f.t) * f.spd); if (r < 10) break;
          g.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1; this.hRot(g, fireArcSprite(r, f.arc, fr, 22, 10), f.x, f.y, f.ang, 0.8); g.globalAlpha = 1; break; }
        case 'gust': { // 회전 베기 · 돌진 회전: 둘레를 휘감는 바람 결 (불꽃화면 불혀)
          g.fillStyle = '#fff4e0';
          for (let s2 = 0; s2 < 3; s2++) { const rr = f.r * (0.6 + s2 * 0.2), a0 = f.a0 + u * 7 + s2 * 2.1;
            for (let j = 0; j < 16; j++) { const a = a0 + j * 0.09; g.globalAlpha = (1 - u) * (1 - j / 16); g.fillRect(R(f.x + Math.cos(a) * rr), R(f.y - 8 + Math.sin(a) * rr * 0.6), j < 5 ? 2 : 1, 1); } }
          g.globalAlpha = 1;
          if (f.lit) { const im = fireRingSprite(f.r * 0.8, fr, 12); g.globalAlpha = 1 - u; g.drawImage(im, R(f.x - im.ox), R(f.y - im.oy)); g.globalAlpha = 1; }
          break; }
        case 'punch': { // 주먹: 뻗는 쪽으로 바람 결 넷 + 맞는 자리에 부서지는 바람 고리 (불꽃화면 불)
          const c = Math.cos(f.ang), s = Math.sin(f.ang), px = -s, py = c; g.fillStyle = '#fff6e6';
          for (let l = -1.5; l <= 1.5; l += 1) { const off = l * 4 + f.side * 2; for (let j = 0; j < 18; j++) { if (j % 5 === 4) continue; const d = -6 - j * 1.6 + u * 12;
            g.globalAlpha = (1 - u) * (1 - j / 18); g.fillRect(R(f.x + c * d + px * off), R(f.y + s * d + py * off), 1, 1); } }
          for (let i = 0; i < 12; i++) { const a = f.ang + (i / 11 - 0.5) * 2.4, rr = 5 + u * 12; g.globalAlpha = 1 - u; g.fillRect(R(f.x + c * 4 + Math.cos(a) * rr), R(f.y + s * 4 + Math.sin(a) * rr), 2, 2); }
          g.globalAlpha = 1;
          if (f.lit) this.hFl(g, f.x + c * 6, f.y + 6, 7, fr, 0);
          break; }
        case 'charge': { // 힘을 모은다: 발밑 불 고리가 좁아지며 솟는다 (한 장)
          const e = w.enemies.find((o) => o.id === f.id); if (!e) { f.t = 0; break; }
          const im = fireRingSprite((f.big ? 30 : 22) * (1 - u * 0.35), fr, R(4 + u * (f.big ? 16 : 10))); g.globalAlpha = 0.5 + 0.5 * u; g.drawImage(im, R(e.x - im.ox), R(e.y - im.oy)); g.globalAlpha = 1; break; }
      }
      if (sp) g.restore();
    }
    if (!this._one) this.hfx = L.filter((f) => f.t > 0);
  },
  // 불꽃검기: 크게 휜 초승달 불 (날아가는 쪽이 볼록 · 가운데가 가장 크고 뜨겁다)
  drawHornSlash(pr) { this.hRot(this.g, fireArcSprite(26, 2.1, (now() * 12) | 0, 16, 9), pr.x - Math.cos(Math.atan2(pr.vy, pr.vx)) * 20, pr.y, Math.atan2(pr.vy, pr.vx), 0.85); }, // 크게 휜 초승달 불 한 장
  drawHornSpark(pr) { const a = Math.atan2(pr.vy, pr.vx), fr = (now() * 12) | 0; this.hRot(this.g, cometSprite(18, 5, fr), pr.x, pr.y, a); const im = fireballSprite(6, fr); this.g.drawImage(im, R(pr.x - im.ox), R(pr.y - im.oy)); },
};
