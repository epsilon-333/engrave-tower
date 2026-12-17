// 용족 스킬 핵 단계 (손으로 · 2026-12-17 사용자: 스킬마다 그 스킬답게 · 단계는 진화해도 된다)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · proj(w, pr, op, ctx, st) · 그림은 render/hand/dragonfx.js
// 재료: 화룡 = 비늘 조각 · 불꽃 혀 · 불 날개 그림자 · 용암 금 / 용언 = 불로 쓰는 용의 글자 · 타고 남은 연기 · 바람 · 바위 · 먹물 · 벼락 (빛기둥 · 맨 고리 없음)
// fin · 탄 이름은 모두 drg 로 시작한다 (다른 종족과 겹치지 않게)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul, stacks = 0) => ({ mul, stacks });
const seed = (w) => (w.t * 7.3) % 9;
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const burn = (w, e, n = 1) => { if (AT(e)) w.applyStatus(e, 'burn', n); };
let OID = 1;

// 내 탄 하나 (그림은 hp_<hand>)
function shoot(w, x, y, ang, sp, range, hand, hit, o = {}) {
  const pr = { owner: 'p', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: range / sp, maxLife: range / sp, dmg: 0, type: 'mag', pierce: o.pierce || 0, hit: new Set(), splash: 0,
    color: o.color || '#ffb04a', kind: 'skill', skind: 'shard', rot: ang, fast: 1, straight: true, skillHit: hit, hand, ...(o.extra || {}) };
  w.projs.push(pr); return pr;
}
// 타는 땅: 불꽃 혀가 T초 남아 0.5초마다 피해 · 화상 (그림 drgBlaze · lava 면 용암)
function blaze(w, x, y, r, T, mul, ctx, o = {}) {
  const g = w.groundPoint(x, y); if (w.solid(g.x, g.y)) return;
  w.emit({ t: 'fin', s: 'drgBlaze', x: g.x, y: g.y, r, lava: !!o.lava, seed: seed(w) + g.x * 0.013, dur: T });
  let cd = 0.25; w.handLive({ dur: T, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of w.enemiesNear(g.x, g.y, r)) { w.skillHit(e, H(mul), ctx); burn(w, e); } } });
}
// 땅이 갈라진다: n 갈래 금 (그림 drgFissure · pal lava / earth) — 금 위의 적에게 피해 · 끝에서 뿜는다
function fissure(w, x, y, n, len, mul, ctx, o = {}) {
  const a0 = o.a0 ?? seed(w), rays = [];
  for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, L = w.rayLen(x, y, a, len); rays.push([a, L]); }
  w.emit({ t: 'fin', s: 'drgFissure', x, y, rays, pal: o.pal || 'lava', jet: !!o.jet, seed: seed(w), dur: o.dur || 1.4 });
  const hit = new Set();
  w.cpLater(o.at ?? 0.08, () => { for (const [a, L] of rays) hitSeg(w, x, y, x + Math.cos(a) * L, y + Math.sin(a) * L * 0.7, 9, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(mul, 1), ctx); if (o.stun) w.stunE(e, stunK(e, o.stun)); }); });
  if (o.jet) w.cpLater(0.3, () => { for (const [a, L] of rays) for (const e of w.enemiesNear(x + Math.cos(a) * L, y + Math.sin(a) * L * 0.7, 18)) { w.skillHit(e, H(o.jet, 1), ctx); burn(w, e); } });
  return rays;
}
// 불기둥 하나 (그림 drgPillar: 갈라진 땅에서 불꽃 혀가 겹겹이 솟는다)
function pillar(w, x, y, at, mul, ctx, r = 16) {
  const g = w.groundPoint(x, y); if (w.solid(g.x, g.y)) return;
  w.emit({ t: 'fin', s: 'drgPillar', x: g.x, y: g.y, at, seed: seed(w) + x, dur: at + 0.8 });
  w.cpLater(at, () => { for (const e of w.enemiesNear(g.x, g.y, r)) { w.skillHit(e, H(mul, 1), ctx); burn(w, e); } });
}
// 겨눈 자리 (적이 모인 곳 · 마우스)
const aimAt = (w, ctx, r = 200) => w.handAim(ctx, r);
const front = (w, d) => { const p = w.player, L = w.rayLen(p.x, p.y, Math.atan2(p.aimY, p.aimX), d); return w.groundPoint(p.x + p.aimX * L, p.y + p.aimY * L); };
// 착지를 기다린다 (도약 · 비상) → fn(x, y)
function onLanded(w, key, fn) { const p = w.player; w.handLive({ dur: 3, tick: () => { if (p[key]) return; fn(p.x, p.y); return false; } }); }

export const HAND_DRAGON = {
  // 비늘 갑옷: 달아오른 비늘(보호막) → 비늘 틈의 열기 → 벗겨지는 비늘 → 용암 비늘(땅을 갈라 용암이 흐른다)
  scales: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, T = p.buffs.scales?.max || 6;
        w.emit({ t: 'fin', s: 'drgScaleMail', lava: st >= 5, dur: T });
        p.shield = Math.min(w.d.maxHp * 0.6, (p.shield || 0) + w.d.maxHp * 0.1);
        if (st >= 3) { const ev = st >= 5 ? 0.5 : 1; let cd = ev; w.handLive({ dur: T, tick: () => { if (!p.buffs.scales) return false; if ((cd -= 1 / 60) > 0) return; cd = ev;
          w.emit({ t: 'fin', s: 'drgVent', x: p.x, y: p.y, seed: seed(w), dur: 0.55 }); for (const e of w.enemiesNear(p.x, p.y, 44)) { w.skillHit(e, H(0.25), ctx); burn(w, e); } } }); }
        if (st >= 4) w.cpLater(T - 0.05, () => { const s0 = seed(w); w.emit({ t: 'fin', s: 'drgShed', x: p.x, y: p.y, dur: 0.5 });
          for (let i = 0; i < 10; i++) shoot(w, p.x, p.y - 6, s0 + i * TAU / 10, 300, 120, 'drgScale', (e) => { w.skillHit(e, H(st >= 5 ? 0.6 : 0.4), ctx); burn(w, e); }, { extra: { lava: st >= 5 } }); });
        if (st >= 5) { const x = p.x, y = p.y + 2; w.emit({ t: 'shake', v: 4 }); const rays = fissure(w, x, y, 6, 64, 1.2, ctx, { pal: 'lava', dur: 4.2 });
          let cd = 0.5; w.handLive({ dur: 4, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; const hit = new Set(); for (const [a, L] of rays) hitSeg(w, x, y, x + Math.cos(a) * L, y + Math.sin(a) * L * 0.7, 8, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(0.2), ctx); burn(w, e); }); } }); }
      };
    },
  },
  // 화염 창: 불길 → 꿰는 창끝(끝까지 끌고 가 불을 붙인다) → 꽂힌 불창(1초 뒤 터진다) → 용의 돌격(불 날개 그림자가 같은 길을 한 번 더)
  flameLance: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y; fire(w, def, ctx);
        const x1 = x0 + p.dvx * 0.18, y1 = y0 + p.dvy * 0.18, an = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(an), s = Math.sin(an);
        w.emit({ t: 'fin', s: 'drgTrail', x: x0, y: y0, x2: x1, y2: y1, seed: seed(w), dur: 2.1 });
        let cd = 0.3; w.handLive({ dur: 2, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; hitSeg(w, x0, y0, x1, y1, 10, (e) => { w.skillHit(e, H(0.15), ctx); burn(w, e); }); } });
        if (st >= 3) { const L = []; hitSeg(w, x0, y0, x1, y1, 14, (e) => L.push(e));
          for (const e of L) if (!e.def.boss) { const k = e.def.elite ? 0.5 : 1; e.kbx += (x1 + c * 16 - e.x) * 7 * k; e.kby += (y1 + s * 16 - e.y) * 7 * k; }
          w.cpLater(0.2, () => { w.emit({ t: 'fin', s: 'drgSkewer', x: x1 + c * 14, y: y1 + s * 14, ang: an, dur: 0.5 }); for (const e of w.enemiesNear(x1 + c * 14, y1 + s * 14, 26)) { w.skillHit(e, H(0.5), ctx); burn(w, e, 2); } }); }
        if (st >= 4) { const L = w.rayLen(x1, y1, an, 20), lx = x1 + c * L, ly = y1 + s * L; w.cpLater(0.18, () => w.emit({ t: 'fin', s: 'drgPlanted', x: lx, y: ly, ang: an, at: 1.0, dur: 1.6 }));
          w.cpLater(1.18, () => { w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(lx, ly, 40)) { w.skillHit(e, H(1.0, 1), ctx); burn(w, e); } }); }
        if (st >= 5) { const L = w.rayLen(x0, y0, an, Math.hypot(x1 - x0, y1 - y0) + 70), ex = x0 + c * L, ey = y0 + s * L;
          w.cpLater(0.4, () => { w.emit({ t: 'fin', s: 'drgWingPass', x: x0, y: y0, x2: ex, y2: ey, dur: 0.55 }); });
          w.cpLater(0.55, () => { w.emit({ t: 'shake', v: 4 }); hitSeg(w, x0, y0, ex, ey, 22, (e) => { w.skillHit(e, H(1.2, 2), ctx); burn(w, e, 2); }); }); }
      };
    },
  },
  // 화염 숨결: 불탄 땅 → 불덩이 침 셋 → 흰 불 줄기(마지막에 숨이 짙어져 일직선으로 꿰뚫는다) → 불의 해일(앞 땅을 불 물결이 밀고 간다)
  breath: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player;
        for (const [t, d] of [[0.3, 40], [0.75, 70]]) w.cpLater(t, () => { const q = front(w, d); blaze(w, q.x, q.y, 22, 3, 0.2, ctx); });
        if (st >= 3) w.cpLater(1.22, () => { const an = Math.atan2(p.aimY, p.aimX), m = w.castPt(an, 'mouth');
          for (let i = -1; i <= 1; i++) { const pr = shoot(w, m.x, m.y, an + i * 0.28, 240, 150, 'drgGlob', (e) => { w.skillHit(e, H(0.6), ctx); burn(w, e, 2); });
            pr.onEnd = (q) => { const g = w.groundPoint(q.x, q.y + 4); w.emit({ t: 'fin', s: 'drgSplat', x: g.x, y: g.y, dur: 0.5 }); }; } });
        if (st >= 4) w.cpLater(0.82, () => { const an = Math.atan2(p.aimY, p.aimX), m = w.castPt(an, 'mouth'), L = w.rayLen(m.x, m.y - (m.y - p.y), an, 160);
          w.emit({ t: 'fin', s: 'drgWhiteBreath', x: m.x, y: m.y, ang: an, len: L, dur: 0.42 }); w.emit({ t: 'shake', v: 3 });
          hitSeg(w, p.x, p.y, p.x + Math.cos(an) * L, p.y + Math.sin(an) * L, 10, (e) => { w.skillHit(e, H(1.6, 2), ctx); burn(w, e, 2); }); });
        if (st >= 5) w.cpLater(1.25, () => { const an = Math.atan2(p.aimY, p.aimX), c = Math.cos(an), s = Math.sin(an), x0 = p.x, y0 = p.y, D = w.rayLen(x0, y0, an, 170), hit = new Set();
          w.emit({ t: 'fin', s: 'drgTide', x: x0, y: y0, ang: an, len: D, seed: seed(w), dur: 1.1 });
          w.handLive({ dur: 0.8, tick: (h) => { const d = 12 + (D - 12) * (h.age / 0.8), cx = x0 + c * d, cy = y0 + s * d;
            for (const e of w.enemies) { if (!AT(e)) continue; const f = (e.x - x0) * c + (e.y - y0) * s, side = Math.abs(-(e.x - x0) * s + (e.y - y0) * c); if (Math.abs(f - d) > 12 || side > 44) continue;
              if (!hit.has(e)) { hit.add(e); w.skillHit(e, H(2.0, 2), ctx); } if (!e.def.boss && !e.def.elite) { e.kbx += c * 90; e.kby += s * 90; } }
            if (h.age > 0.78) w.emit({ t: 'fin', s: 'drgSplat', x: cx, y: cy, big: true, dur: 0.6 }); } }); });
      };
    },
  },
  // 용언: 대재앙: 타는 글자 → 무너지는 글자(획이 불길로 바깥에 터진다) → 둘레 작은 글자 다섯의 불기둥 → 대재앙의 별
  wordCataclysm: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = aimAt(w, ctx, 200); ctx.point = { x: c.x, y: c.y }; ctx.auto = true; fire(w, def, ctx);
        w.emit({ t: 'fin', s: 'drgGlyph', x: c.x, y: c.y, r: 30, seed: seed(w), at: 0.7, dur: st >= 3 ? 1.3 : 1.0 });
        w.cpLater(0.75, () => blaze(w, c.x, c.y, 50, 3, 0.2, ctx));
        if (st >= 3) w.cpLater(1.0, () => { w.emit({ t: 'fin', s: 'drgGlyphBurst', x: c.x, y: c.y, seed: seed(w), dur: 0.7 }); for (const e of w.enemiesNear(c.x, c.y, 86)) { w.skillHit(e, H(0.9, 1), ctx); burn(w, e); } });
        if (st >= 4) { const a0 = seed(w); for (let i = 0; i < 5; i++) { const a = a0 + i * TAU / 5, x = c.x + Math.cos(a) * 58, y = c.y + Math.sin(a) * 58 * 0.7, g = w.groundPoint(x, y);
          if (w.solid(g.x, g.y)) continue; w.emit({ t: 'fin', s: 'drgGlyph', x: g.x, y: g.y, r: 11, seed: a0 + i * 3, at: 0.5, small: true, dur: 0.95 }); pillar(w, g.x, g.y, 0.85 + i * 0.08, 0.7, ctx); } }
        if (st >= 5) { w.emit({ t: 'fin', s: 'drgStar', x: c.x, y: c.y, at: 1.75, seed: seed(w), dur: 2.6 });
          w.cpLater(1.75, () => { w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.07 }); for (const e of w.enemiesNear(c.x, c.y, 84)) { w.skillHit(e, H(2.8, 3), ctx); burn(w, e, 2); } blaze(w, c.x, c.y, 60, 3, 0.25, ctx, { lava: true }); }); }
      };
    },
  },
  // 용언: 불: 불꼬리 → 새겨진 글자(맞은 적에게 글자가 남아 1초 뒤 터진다) → 흩어지는 불씨 → 떨어지는 태양
  wordFire: {
    proj(w, pr, op, ctx, st) {
      if (st >= 3) { pr.hand = 'drgFireball'; pr.hst = st; }
      let lx = pr.x, ly = pr.y; const f0 = pr.onFly; pr.onFly = (q) => { f0?.(q); if (Math.hypot(q.x - lx, q.y - ly) < 22) return; lx = q.x; ly = q.y; blaze(w, q.x, q.y + 6, 11, 1.5, 0.08, ctx); };
      if (st >= 3) { const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0?.(e, q); if (!AT(e)) return; w.emit({ t: 'fin', s: 'drgBrand', id: e.id, x: e.x, y: e.y, seed: seed(w), dur: 1.25 });
        w.cpLater(1.0, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'drgGlyphBurst', x: e.x, y: e.y, small: true, seed: seed(w), dur: 0.5 }); for (const o of w.enemiesNear(e.x, e.y, 30)) { w.skillHit(o, H(0.5), ctx); burn(w, o, 2); } }); }; }
      if (st >= 4) { const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); const x = q.x, y = q.y, a0 = seed(w);
        for (let i = 0; i < 4; i++) { const a = a0 + i * TAU / 4, g = w.groundPoint(x + Math.cos(a) * 36, y + Math.sin(a) * 26); w.emit({ t: 'fin', s: 'drgEmberArc', x, y, x2: g.x, y2: g.y, dur: 0.4 });
          w.cpLater(0.36, () => { for (const e of w.enemiesNear(g.x, g.y, 18)) { w.skillHit(e, H(0.3), ctx); burn(w, e); } blaze(w, g.x, g.y, 10, 1.2, 0.05, ctx); }); }
        if (st >= 5) { const sx = x, sy = y - 46, id = OID++; w.emit({ t: 'fin', s: 'drgSun', oid: id, x: sx, y: sy, gy: y, dur: 2.3 });
          for (let k = 0; k < 6; k++) w.cpLater(0.3 + k * 0.25, () => { const e = nearest(w, x, y, 80) || null, tx = e ? e.x : x + (Math.random() - 0.5) * 60, ty = e ? e.y : y + (Math.random() - 0.5) * 30;
            w.emit({ t: 'fin', s: 'drgSunRay', x: sx, y: sy + 6, x2: tx, y2: ty, dur: 0.35 }); w.cpLater(0.12, () => { for (const o of w.enemiesNear(tx, ty, 16)) { w.skillHit(o, H(0.4), ctx); burn(w, o); } }); });
          w.cpLater(2.0, () => { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(x, y, 46)) { w.skillHit(e, H(0.8, 2), ctx); burn(w, e, 2); } blaze(w, x, y, 34, 2, 0.15, ctx); }); } }; }
    },
  },
  // 비상: 불탄 착지 → 날개 그림자(나는 동안 밑의 적을 태운다) → 비늘 비 → 유성 강하(땅이 갈라져 금마다 불이 뿜는다)
  soar: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player;
        if (st >= 3) { w.emit({ t: 'fin', s: 'drgWingShadow', dur: 1.25 }); let cd = 0.1; w.handLive({ dur: 1.3, tick: () => { if (!p.soar) return false; if ((cd -= 1 / 60) > 0) return; cd = 0.2; for (const e of w.enemiesNear(p.x, p.y, 30)) { w.skillHit(e, H(0.15), ctx); burn(w, e); } } }); }
        onLanded(w, 'soar', (x, y) => {
          blaze(w, x, y, 50, 3, 0.2, ctx);
          if (st >= 4) { const a0 = seed(w); for (let i = 0; i < 6; i++) { const a = a0 + i * TAU / 6, g = w.groundPoint(x + Math.cos(a) * 44, y + Math.sin(a) * 30); if (w.solid(g.x, g.y)) continue;
            w.emit({ t: 'fin', s: 'drgScaleFall', x: g.x, y: g.y, at: 0.22 + i * 0.04, dur: 1.1 }); w.cpLater(0.22 + i * 0.04, () => { for (const e of w.enemiesNear(g.x, g.y, 16)) { w.skillHit(e, H(0.5), ctx); burn(w, e); } }); } }
          if (st >= 5) { w.emit({ t: 'shake', v: 6 }); fissure(w, x, y + 2, 7, 76, 0.8, ctx, { pal: 'lava', jet: 0.5, dur: 1.6 }); }
        });
      };
    },
  },
  // 용 발톱: 불 발톱 자국 → 벌어진 상처(0.6초 뒤 터진다) → 뒤집어 올려 할퀴기 → 용의 발톱(큰 발톱이 위에서 내려와 다섯 줄로)
  dragonClaw: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, an = Math.atan2(p.aimY, p.aimX);
        w.cpLater(0.26, () => { const q = front(w, 32); w.emit({ t: 'fin', s: 'drgClawMarks', x: q.x, y: q.y, ang: an, dur: 2.6 }); let cd = 0.25; w.handLive({ dur: 2.5, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of w.enemiesNear(q.x, q.y, 26)) { w.skillHit(e, H(0.2), ctx); burn(w, e); } } }); });
        const inCone = (R, A) => w.enemies.filter((e) => { if (!AT(e)) return false; const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy); let da = Math.atan2(dy, dx) - an; da = Math.atan2(Math.sin(da), Math.cos(da)); return d < R + e.r && (Math.abs(da) < A / 2 || d < e.r + 8); });
        if (st >= 3) w.cpLater(0.25, () => { for (const e of inCone(56, 1.9)) { w.emit({ t: 'fin', s: 'drgWound', id: e.id, x: e.x, y: e.y, ang: an, dur: 0.75 }); w.cpLater(0.6, () => { if (!AT(e)) return; w.skillHit(e, H(0.5), ctx); burn(w, e); }); } });
        if (st >= 4) w.cpLater(0.38, () => { w.motion?.('claw', 0.3); w.emit({ t: 'fin', s: 'drgClawUp', x: p.x, y: p.y, ang: Math.atan2(p.aimY, p.aimX), dur: 0.35 }); for (const e of inCone(60, 2.0)) { w.skillHit(e, H(0.9, 1), ctx); burn(w, e); } });
        if (st >= 5) w.cpLater(0.55, () => { const q = front(w, 40); w.emit({ t: 'fin', s: 'drgGiantClaw', x: q.x, y: q.y, ang: an, at: 0.32, dur: 1.0 });
          w.cpLater(0.32, () => { w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(q.x, q.y, 50)) { w.skillHit(e, H(1.6, 2), ctx); burn(w, e, 2); w.stunE(e, stunK(e, 0.3)); } }); });
      };
    },
  },
  // 낚아채기: 불타는 발톱 자리 → 불 휘감기(들고 나는 동안 탄다) → 내다꽂기(땅이 갈라져 둘레가 기절) → 내던지기(멀리 던져 떨어진 자리가 터진다)
  snatch: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx);
        const e = w.enemies.find((q) => AT(q) && q.carried > 0); if (!e) return; const T = def.do[0].dur;
        if (st >= 3) { w.emit({ t: 'fin', s: 'drgGrip', id: e.id, x: e.x, y: e.y, dur: T }); let cd = 0.1; w.handLive({ dur: T, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.2; if (AT(e)) { w.skillHit(e, H(0.2), ctx); burn(w, e); } } }); }
        w.cpLater(T + 0.02, () => { if (!AT(e)) return; const x = e.x, y = e.y;
          blaze(w, x, y, 40, 3, 0.2, ctx);
          if (st >= 4) fissure(w, x, y + 2, 5, 52, 0.7, ctx, { pal: 'lava', stun: 0.6 });
          if (st >= 5 && !e.def.boss) { const an = Math.atan2(p.aimY, p.aimX), c = Math.cos(an), s = Math.sin(an), D = w.rayLen(x, y, an, 130), hit = new Set([e]);
            w.emit({ t: 'fin', s: 'drgHurl', id: e.id, x, y, dur: 0.45 }); let landed = false;
            const boom = () => { if (landed) return; landed = true; w.emit({ t: 'fin', s: 'drgBoom', x: e.x, y: e.y, seed: seed(w), dur: 0.8 }); w.emit({ t: 'shake', v: 6 }); for (const o of w.enemiesNear(e.x, e.y, 52)) { w.skillHit(o, H(2.0, 2), ctx); burn(w, o, 2); } };
            w.handLive({ dur: 0.42, tick: (h) => { if (!AT(e)) { boom(); return false; } const k = Math.min(1, h.age / 0.38), nx = x + c * D * k, ny = y + s * D * k; if (w.blocked(nx, ny, 4)) { boom(); return false; } e.x = nx; e.y = ny; e.kbx = 0; e.kby = 0;
              for (const o of w.enemiesNear(e.x, e.y, 16)) if (!hit.has(o)) { hit.add(o); w.skillHit(o, H(0.6), ctx); } if (k >= 1) { boom(); return false; } } }); }
        });
      };
    },
  },
  // 지옥불 강하: 불탄 땅 → 불꼬리(뛰는 길에 불덩이가 떨어진다) → 갈라지는 땅 → 지옥문(용암 구덩이가 열리고 불 고리가 퍼졌다 조여든다)
  infernoDive: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, L = p.leap; if (!L) return; const air = L.dur;
        if (st >= 3) for (let i = 1; i <= 4; i++) { const k = i / 5, x = L.x1 + (L.x2 - L.x1) * k, y = L.y1 + (L.y2 - L.y1) * k; w.cpLater(air * k, () => { const g = w.groundPoint(x, y); w.emit({ t: 'fin', s: 'drgDrip', x: g.x, y: g.y, h: Math.sin(k * Math.PI) * 26 + 8, dur: 0.35 });
          w.cpLater(0.25, () => { for (const e of w.enemiesNear(g.x, g.y, 18)) { w.skillHit(e, H(0.3), ctx); burn(w, e); } blaze(w, g.x, g.y, 12, 1.5, 0.08, ctx); }); }); }
        onLanded(w, 'leap', (x, y) => {
          blaze(w, x, y, 56, 3, 0.2, ctx);
          if (st >= 4) fissure(w, x, y + 2, 6, 64, 0.7, ctx, { pal: 'lava', jet: 0.4 });
          if (st >= 5) { w.emit({ t: 'fin', s: 'drgHellGate', x, y, seed: seed(w), dur: 4.2 }); w.emit({ t: 'shake', v: 6 }); const hit = new Set();
            w.handLive({ dur: 1.2, tick: (h) => { const a = h.age, r = a < 0.5 ? 90 * (a / 0.5) : 90 - 70 * Math.min(1, (a - 0.5) / 0.6);
              for (const e of w.enemiesNear(x, y, 100)) { const d = Math.hypot(e.x - x, (e.y - y) / 0.7); if (Math.abs(d - r) > 12) continue; if (a >= 0.5 && !e.def.boss) { const k = e.def.elite ? 0.4 : 1; e.kbx += (x - e.x) * 5 * k; e.kby += (y - e.y) * 5 * k; } if (!hit.has(e)) { hit.add(e); w.skillHit(e, H(1.4, 2), ctx); } } } });
            let cd = 1.2; w.handLive({ dur: 4, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of w.enemiesNear(x, y, 30)) { w.skillHit(e, H(0.25), ctx); burn(w, e); } } }); }
        });
      };
    },
  },
  // 용언: 날개: 떠난 자리의 날개 글자(1초 뒤 바람 칼날 여섯) → 내려앉는 날갯짓(밀쳐 냄) → 날개 베기(지나온 길을 긋는다) → 폭풍 날개(큰 날개가 앞으로 크게 친다)
  wordWing: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y; fire(w, def, ctx); const x1 = p.x, y1 = p.y, an = Math.atan2(p.aimY, p.aimX);
        w.emit({ t: 'fin', s: 'drgWingGlyph', x: x0, y: y0, seed: seed(w), at: 1.0, dur: 1.2 });
        w.cpLater(1.0, () => { const a0 = seed(w); for (let i = 0; i < 6; i++) shoot(w, x0, y0 - 6, a0 + i * TAU / 6, 280, 100, 'drgWindBlade', (e) => w.skillHit(e, H(0.35), ctx), { pierce: 3, extra: { ghostWall: false } }); });
        if (st >= 3) { w.emit({ t: 'fin', s: 'drgWingBeat', x: x1, y: y1, ang: an, dur: 0.5 }); for (const e of w.enemiesNear(x1, y1, 52)) { w.skillHit(e, H(0.5), ctx); if (!e.def.boss) { const dx = e.x - x1, dy = e.y - y1, l = Math.hypot(dx, dy) || 1, k = e.def.elite ? 0.4 : 1; e.kbx += dx / l * 200 * k; e.kby += dy / l * 200 * k; } } }
        if (st >= 4 && Math.hypot(x1 - x0, y1 - y0) > 10) w.cpLater(0.15, () => { w.emit({ t: 'fin', s: 'drgWindCut', x: x0, y: y0, x2: x1, y2: y1, dur: 0.45 }); hitSeg(w, x0, y0, x1, y1, 14, (e) => w.skillHit(e, H(0.8), ctx)); });
        if (st >= 5) w.cpLater(0.3, () => { const a = Math.atan2(p.aimY, p.aimX); w.emit({ t: 'fin', s: 'drgStormWings', x: p.x, y: p.y, ang: a, dur: 0.8 });
          w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemies) { if (!AT(e)) continue; const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy); let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (d > 130 + e.r || Math.abs(da) > 0.65) continue;
            w.skillHit(e, H(1.6), ctx); if (!e.def.boss) { const k = e.def.elite ? 0.4 : 1; e.kbx += Math.cos(a) * 260 * k; e.kby += Math.sin(a) * 260 * k; } } }); });
      };
    },
  },
  // 용언: 하늘: 타는 자리 → 부서지는 운석(녹은 조각이 튄다) → 뒤따르는 운석 둘 → 하늘의 글자(적마다 글자가 떠 운석을 부른다)
  wordSky: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = aimAt(w, ctx, 200); ctx.point = { x: c.x, y: c.y }; ctx.auto = true; fire(w, def, ctx);
        w.cpLater(0.55, () => blaze(w, c.x, c.y, 40, 3, 0.2, ctx));
        if (st >= 3) w.cpLater(0.52, () => { const a0 = seed(w); for (let i = 0; i < 5; i++) { const a = a0 + i * TAU / 5, g = w.groundPoint(c.x + Math.cos(a) * 44, c.y + Math.sin(a) * 30);
          w.emit({ t: 'fin', s: 'drgEmberArc', x: c.x, y: c.y, x2: g.x, y2: g.y, rock: true, dur: 0.38 }); w.cpLater(0.34, () => { for (const e of w.enemiesNear(g.x, g.y, 16)) { w.skillHit(e, H(0.3), ctx); burn(w, e); } }); } });
        if (st >= 4) for (let i = 0; i < 2; i++) { const a = seed(w) + i * 2.6, g = w.groundPoint(c.x + Math.cos(a) * 52, c.y + Math.sin(a) * 36), at = 0.75 + i * 0.18;
          w.emit({ t: 'fin', s: 'drgMeteor', x: g.x, y: g.y, at, small: true, seed: a, dur: at + 0.7 }); w.cpLater(at, () => { w.emit({ t: 'shake', v: 2 }); for (const e of w.enemiesNear(g.x, g.y, 30)) { w.skillHit(e, H(0.8, 1), ctx); burn(w, e); } }); }
        if (st >= 5) { const L = w.enemies.filter((e) => AT(e) && Math.hypot(e.x - c.x, e.y - c.y) < 150).slice(0, 5);
          L.forEach((e, i) => { const at = 1.1 + i * 0.14; w.emit({ t: 'fin', s: 'drgSkyGlyph', id: e.id, x: e.x, y: e.y, at, seed: seed(w) + i * 5, dur: at + 0.6 });
            w.cpLater(at, () => { const x = AT(e) ? e.x : c.x, y = AT(e) ? e.y : c.y; w.emit({ t: 'shake', v: 3 }); for (const o of w.enemiesNear(x, y, 26)) { w.skillHit(o, H(1.2, 1), ctx); burn(w, o); } }); }); }
      };
    },
  },
  // 용언: 비늘: 금빛 비늘이 내려앉는다(보호막 +6%) → 비늘 조각 여덟 → 도는 비늘(3초 둘레를 돌며 벤다) → 황금 비늘 거울(빛이 별 모양으로 튄다)
  wordScale: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player;
        p.shield = Math.min(w.d.maxHp * 0.6, (p.shield || 0) + w.d.maxHp * 0.06); w.emit({ t: 'fin', s: 'drgGoldMail', dur: 0.9 });
        if (st >= 3) { const a0 = seed(w); w.cpLater(0.2, () => { for (let i = 0; i < 8; i++) shoot(w, p.x, p.y - 6, a0 + i * TAU / 8, 300, 110, 'drgScale', (e) => w.skillHit(e, H(0.35), ctx), { extra: { gold: true } }); }); }
        if (st >= 4) { const id = OID++, a0 = seed(w); w.emit({ t: 'fin', s: 'drgOrbit', oid: id, a0, dur: 3 }); const last = new Map(); let t = 0;
          w.handLive({ dur: 3, tick: () => { t += 1 / 60; for (let i = 0; i < 6; i++) { const a = a0 + i * TAU / 6 + t * 4, x = p.x + Math.cos(a) * 28, y = p.y - 4 + Math.sin(a) * 18;
            for (const e of w.enemiesNear(x, y, 10)) { const k = e.id * 10 + i; if ((last.get(k) || -9) > t - 0.3) continue; last.set(k, t); w.skillHit(e, H(0.3), ctx); } } } }); }
        if (st >= 5) { const e0 = nearest(w, p.x, p.y, 170), c = e0 ? w.groundPoint(e0.x, e0.y) : front(w, 90), a0 = seed(w), M = [];
          for (let i = 0; i < 6; i++) { const a = a0 + i * TAU / 6; M.push([c.x + Math.cos(a) * 52, c.y + Math.sin(a) * 36]); }
          w.emit({ t: 'fin', s: 'drgMirrors', x: c.x, y: c.y, pts: M, dur: 1.4 }); const hit = new Set();
          for (let k = 0; k < 6; k++) w.cpLater(0.45 + k * 0.08, () => { const [x1, y1] = M[k], [x2, y2] = M[(k + 2) % 6]; hitSeg(w, x1, y1, x2, y2, 8, (e) => { if (hit.has(e.id * 8 + (k % 2))) return; hit.add(e.id * 8 + (k % 2)); w.skillHit(e, H(0.8), ctx); }); }); }
      };
    },
  },
  // 용언: 대지: 갈라진 땅 → 흙 글자(금 끝에 새겨져 터진다) → 솟는 바위 여섯 → 대지의 문장(겨눈 쪽으로 땅이 줄줄이 솟는다)
  wordEarth: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, x = p.x, y = p.y + 2;
        const rays = fissure(w, x, y, 6, 70, 0.5, ctx, { pal: 'earth' });
        if (st >= 3) rays.forEach(([a, L], i) => { const gx = x + Math.cos(a) * L, gy = y + Math.sin(a) * L * 0.7; w.emit({ t: 'fin', s: 'drgEarthGlyph', x: gx, y: gy, seed: a * 3, at: 0.8, dur: 1.2 });
          w.cpLater(0.8 + i * 0.03, () => { for (const e of w.enemiesNear(gx, gy, 20)) w.skillHit(e, H(0.4), ctx); }); });
        if (st >= 4) { const a0 = seed(w) + 0.5; for (let i = 0; i < 6; i++) { const a = a0 + i * TAU / 6, g = w.groundPoint(x + Math.cos(a) * 44, y + Math.sin(a) * 30); if (w.solid(g.x, g.y)) continue;
          const at = 0.2 + i * 0.05; w.emit({ t: 'fin', s: 'drgRock', x: g.x, y: g.y, at, seed: a, dur: at + 0.9 }); w.cpLater(at, () => { for (const e of w.enemiesNear(g.x, g.y, 16)) { w.skillHit(e, H(0.7), ctx); w.stunE(e, stunK(e, 0.3)); } }); } }
        if (st >= 5) { const an = Math.atan2(p.aimY, p.aimX), c = Math.cos(an), s = Math.sin(an), hit = new Set();
          for (let r = 0; r < 4; r++) { const d = 40 + r * 30; if (w.rayLen(x, y, an, d + 4) < d) break; for (let j = -1; j <= 1; j++) { const gx = x + c * d - s * j * 22, gy = y + s * d + c * j * 22 * 0.7, g = w.groundPoint(gx, gy); if (w.solid(g.x, g.y)) continue;
            const at = 0.45 + r * 0.12 + (j + 1) * 0.03; w.emit({ t: 'fin', s: 'drgRock', x: g.x, y: g.y, at, big: true, glyph: true, seed: r * 3 + j, dur: at + 1.0 });
            w.cpLater(at, () => { if (j === 0) w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(g.x, g.y, 18)) { if (hit.has(e.id * 10 + r)) continue; hit.add(e.id * 10 + r); w.skillHit(e, H(1.4 / 2), ctx); w.stunE(e, stunK(e, 0.25)); } }); } } }
      };
    },
  },
  // 용언: 침묵: 침묵의 낙인 → 입을 막는 글자(침묵 동안 1초마다) → 먹물 바다 → 침묵의 그늘(큰 검은 글자가 내려와 땅에 찍힌다)
  wordSilence: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player;
        const e = nearest(w, p.x, p.y, 160);
        if (e) { w.emit({ t: 'fin', s: 'drgSeal', id: e.id, x: e.x, y: e.y, at: 2, seed: seed(w), dur: 2.3 }); w.cpLater(2, () => { if (!AT(e)) return; w.skillHit(e, H(0.8), ctx); w.emit({ t: 'shake', v: 2 }); }); }
        if (st >= 3) for (const q of w.enemiesNear(p.x, p.y, 150)) { w.emit({ t: 'fin', s: 'drgMute', id: q.id, x: q.x, y: q.y, seed: q.id * 1.7, dur: 4 });
          for (let k = 1; k <= 4; k++) w.cpLater(k, () => { if (AT(q)) w.skillHit(q, H(0.2), ctx); }); }
        if (st >= 4) { const x = p.x, y = p.y; w.emit({ t: 'fin', s: 'drgInk', x, y, r: 96, seed: seed(w), dur: 4 }); let cd = 0.25;
          w.handLive({ dur: 4, tick: () => { for (const q of w.enemiesNear(x, y, 96)) q.st.slowZ = Math.max(q.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const q of w.enemiesNear(x, y, 96)) w.skillHit(q, H(0.2), ctx); } }); }
        if (st >= 5) { const e1 = nearest(w, p.x, p.y, 170), c = e1 ? w.groundPoint(e1.x, e1.y) : front(w, 80); w.emit({ t: 'fin', s: 'drgDarkGlyph', x: c.x, y: c.y, at: 1.0, seed: seed(w), dur: 2.0 });
          w.cpLater(1.0, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const q of w.enemiesNear(c.x, c.y, 70)) { w.skillHit(q, H(2.4), ctx); w.stunE(q, stunK(q, 0.5)); } }); }
      };
    },
  },
  // 용언: 벼락: 하늘 낙뢰 → 남는 전기 → 세 갈래 낙뢰 → 뇌신의 글자(하늘에 새긴 글자에서 벼락이 여섯 번)
  wordThunder: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const hp0 = new Map(w.enemies.map((e) => [e, e.hp])); fire(w, def, ctx); const p = w.player;
        const L = w.enemies.filter((e) => AT(e) && hp0.has(e) && e.hp < hp0.get(e)); const first = L.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
        const sky = (e, at, mul, big) => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'drgSkyBolt', id: e.id, x: e.x, y: e.y, at, big, seed: seed(w) + e.id, dur: at + 0.4 }); w.cpLater(at, () => { if (!AT(e)) return; w.skillHit(e, H(mul, 1), ctx); w.emit({ t: 'shake', v: big ? 3 : 2 }); }); };
        if (first) sky(first, 0.15, 0.6);
        if (st >= 3) for (const e of L) { w.emit({ t: 'fin', s: 'drgSpark', id: e.id, x: e.x, y: e.y, seed: e.id, dur: 1.6 }); for (let k = 1; k <= 3; k++) w.cpLater(k * 0.5, () => { if (AT(e)) w.skillHit(e, H(0.15), ctx); }); }
        if (st >= 4) w.enemies.filter((e) => AT(e) && Math.hypot(e.x - p.x, e.y - p.y) < 150).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 3).forEach((e, i) => sky(e, 0.3 + i * 0.07, 0.7));
        if (st >= 5) { const c = first ? { x: first.x, y: first.y } : front(w, 90); w.emit({ t: 'fin', s: 'drgThunderGlyph', x: c.x, y: c.y - 70, seed: seed(w), dur: 1.6 });
          for (let k = 0; k < 6; k++) w.cpLater(0.55 + k * 0.12, () => { const T = w.enemies.filter((e) => AT(e) && Math.hypot(e.x - c.x, e.y - c.y) < 140); const e = T[k % Math.max(1, T.length)];
            if (!e) return; w.emit({ t: 'fin', s: 'drgSkyBolt', id: e.id, x: e.x, y: e.y, at: 0, big: true, fromX: c.x, fromY: c.y - 70, seed: k * 7 + e.id, dur: 0.4 }); w.skillHit(e, H(0.6, 1), ctx); w.emit({ t: 'shake', v: 2 }); }); }
      };
    },
  },
};
