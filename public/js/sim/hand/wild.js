// 거인 갈래 (얼음 · 바위) 스킬 핵 단계 (손으로 · 2026-12-17 사용자: 스킬마다 그 스킬답게 · 단계는 진화해도 된다)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · proj(w, pr, op, ctx, st) · 그림은 render/hand/wildfx.js
// 재료: 얼음 결정 · 고드름 · 서리 땅 · 얼음 판 · 바위 · 땅의 금 · 흙먼지 · 바위 주먹 (빛기둥 · 맨 고리 · 회오리 없음)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const F = (w, s, o) => w.emit({ t: 'fin', s: 'wild' + s, ...o });
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const ang0 = (w) => Math.atan2(w.player.aimY, w.player.aimX);
const seed = (w) => (w.t * 7.3) % 9;
const freeze = (e, t) => { if (AT(e)) e.st.frozen = Math.max(e.st.frozen || 0, e.def.boss ? t * 0.25 : e.def.elite ? t * 0.5 : t); };
const chill = (w, e, n) => { if (AT(e) && n) w.applyStatus(e, 'chill', n); };
const push = (e, ux, uy, v) => { if (!AT(e) || e.def.boss) return; const m = e.def.elite ? 0.5 : 1; e.kbx += ux * v * m; e.kby += uy * v * m; };
const aimAt = (w, ctx, r = 200) => { const p = w.player; const c = ctx.auto && ctx.point ? { ...ctx.point } : ctx.auto && AT(ctx.target) ? { x: ctx.target.x, y: ctx.target.y } : w.aimPoint(r); return w.groundPoint(c.x, c.y); };
let OID = 1;

// 서리 땅: 밟으면 느려지고 0.5초마다 피해 · 냉기
function frost(w, x, y, r, T, mul, ctx, n = 1) {
  F(w, 'Frost', { x, y, r, dur: T }); let cd = 0.25;
  w.handLive({ dur: T, tick: () => { const L = w.enemiesNear(x, y, r); for (const e of L) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of L) { if (mul) w.skillHit(e, H(mul), ctx); chill(w, e, n); } } });
}
// 땅에서 솟는 가시 하나 (얼음 결정 · 바위) — at 초 뒤 솟아 둘레 r 를 친다 (mul 0 이면 그림만)
function spike(w, x, y, h, at, r, mul, ctx, o = {}) {
  const g = w.groundPoint(x, y); F(w, 'Spike', { x: g.x, y: g.y, h, at, lean: o.lean || 0, rock: !!o.rock, glass: !!o.glass, dur: at + (o.hold || 0.8) });
  if (mul) w.cpLater(at, () => { for (const e of w.enemiesNear(g.x, g.y, r)) { w.skillHit(e, H(mul), ctx); if (o.frz) freeze(e, o.frz); chill(w, e, o.chill); if (o.up) push(e, (e.x - g.x) / (Math.hypot(e.x - g.x, e.y - g.y) || 1), (e.y - g.y) / (Math.hypot(e.x - g.x, e.y - g.y) || 1), o.up); } });
}
// 날아가는 조각 (얼음 · 바위 · 유리) — 탄 (그림 hp_wildShard · 벽에서 멈춘다)
function shard(w, x, y, ang, sp, range, mul, ctx, o = {}) {
  const pr = { owner: 'p', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: range / sp, maxLife: range / sp, dmg: 0, type: 'phys', pierce: o.pierce || 0, hit: new Set(o.skip || []), splash: 0,
    color: '#cfefff', kind: 'skill', skind: 'ice', rot: ang, fast: 1, straight: true, hand: o.hand || 'wildShard', wk: o.kind || 'ice', big: !!o.big,
    skillHit: (e) => { w.skillHit(e, H(mul), ctx); chill(w, e, o.chill); if (o.frz) freeze(e, o.frz); o.onHit?.(e); } };
  w.projs.push(pr); return pr;
}
// 하늘에서 떨어지는 것 (고드름 · 우박 · 바위 · 얼음 창) — 땅에 그림자가 먼저 · at 초 뒤 꽂힌다
function fall(w, x, y, r, at, mul, ctx, o = {}) {
  const g = w.groundPoint(x, y); F(w, 'Fall', { x: g.x, y: g.y, r, at, kind: o.kind || 'icicle', big: !!o.big, dur: at + (o.hold || 0.7) });
  w.cpLater(at, () => { if (o.shake) w.emit({ t: 'shake', v: o.shake }); for (const e of w.enemiesNear(g.x, g.y, r)) { w.skillHit(e, H(mul), ctx); if (o.stun) w.stunE(e, stunK(e, o.stun)); if (o.frz) freeze(e, o.frz); chill(w, e, o.chill); } o.then?.(g); });
}
// 땅의 금 (x, y 에서 an 쪽으로 len · 땅은 납작하게 0.7)
function crack(w, x, y, an, len, at, mul, ctx, o = {}) {
  F(w, 'Crack', { x, y, an, len, at, ice: !!o.ice, dur: at + (o.hold || 1.3) });
  if (mul) w.cpLater(at, () => hitSeg(w, x, y, x + Math.cos(an) * len, y + Math.sin(an) * len * 0.7, 8, (e) => { w.skillHit(e, H(mul), ctx); if (o.stun) w.stunE(e, stunK(e, o.stun)); }));
}
// 나를 때린 적에게 (몸에 두른 동안)
function hurtWatch(w, T, fn) { const p = w.player; let hp0 = p.hp, cd = 0; w.handLive({ dur: T, tick: () => { cd -= 1 / 60; if (p.hp < hp0 - 0.5 && cd <= 0) { cd = 0.3; const e = nearest(w, p.x, p.y, 90); if (e) fn(e); } hp0 = p.hp; } }); }
// 얼음 속에 가둔다
function encase(w, e, t, glass) { if (!AT(e)) return; freeze(e, t); F(w, 'Encase', { id: e.id, x: e.x, y: e.y, glass: !!glass, dur: t }); }
// 사방으로 조각
function burst(w, x, y, n, range, mul, ctx, o = {}) { const a0 = seed(w); for (let i = 0; i < n; i++) shard(w, x, y, a0 + i * TAU / n, o.sp || 300, range, mul, ctx, o); }

export const HAND_WILD = {
  // 얼음 갑옷: 때린 적 밑에서 얼음 가시 → 발밑으로 번지는 서리 → 끝나면 갑옷이 깨져 조각이 튄다 → 깨진 자리에서 여덟 갈래 얼음 가시가 뻗는다
  iceArmor: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, T = def.do[0].dur;
        F(w, 'Armor', { kind: 'ice', st, dur: T });
        if (st >= 2) hurtWatch(w, T, (e) => spike(w, e.x, e.y + 2, 16, 0.05, e.r + 8, 0.4, ctx, { chill: 2, hold: 0.6 }));
        if (st >= 3) for (let k = 1; k < T; k++) w.cpLater(k, () => { F(w, 'Rime', { x: p.x, y: p.y + 2, r: 54, dur: 0.9 }); for (const e of w.enemiesNear(p.x, p.y, 54)) { w.skillHit(e, H(0.15), ctx); chill(w, e, 1); } });
        if (st >= 4) w.cpLater(T, () => { F(w, 'Shed', { x: p.x, y: p.y, kind: 'ice', dur: 0.8 }); w.emit({ t: 'shake', v: 2 }); burst(w, p.x, p.y - 8, 8, 90, 0.5, ctx, { chill: 1 }); });
        if (st >= 5) w.cpLater(T + 0.15, () => { const x = p.x, y = p.y, a0 = seed(w);
          for (let i = 0; i < 8; i++) { const a = a0 + i * TAU / 8; for (let j = 1; j <= 4; j++) spike(w, x + Math.cos(a) * 20 * j, y + Math.sin(a) * 14 * j, 12 + j * 3, 0.06 * j, 0, 0, ctx, { lean: Math.cos(a) * 0.4, hold: 1.0 }); }
          w.cpLater(0.2, () => { for (const e of w.enemiesNear(x, y, 86)) { w.skillHit(e, H(1.8), ctx); freeze(e, 1.2); } }); });
      };
    },
  },
  // 지진 강타: 여섯 갈래 금 → 금 끝에서 바위가 튀어 오른다 → 1초 뒤 여진 → 금 끝마다 바위 기둥이 솟아 밀어낸다
  quake: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, x = p.x, y = p.y + 2, a0 = seed(w), ends = [];
        F(w, 'Dust', { x, y, r: 60, dur: 0.9 });
        if (st >= 2) for (let i = 0; i < 6; i++) { const a = a0 + i * TAU / 6, L = 64 + (i % 2) * 10; crack(w, x, y, a, L, 0.05, 0.4, ctx); ends.push({ x: x + Math.cos(a) * L, y: y + Math.sin(a) * L * 0.7, a }); }
        if (st >= 3) for (const q of ends) spike(w, q.x, q.y, 10, 0.25, 16, 0.35, ctx, { rock: true, hold: 0.7 });
        if (st >= 4) w.cpLater(1, () => { F(w, 'Dust', { x, y, r: 84, dur: 1 }); w.emit({ t: 'shake', v: 3 }); for (let i = 0; i < 6; i++) crack(w, x, y, a0 + (i + 0.5) * TAU / 6, 80, 0, 0, ctx); for (const e of w.enemiesNear(x, y, 84)) { w.skillHit(e, H(0.7), ctx); w.stunE(e, stunK(e, 0.4)); } });
        if (st >= 5) for (const q of ends) spike(w, q.x, q.y, 30, 0.5, 22, 1.2, ctx, { rock: true, up: 260, hold: 1.4 });
      };
    },
  },
  // 빙결 돌진: 얼음 발자국 길 → 부딪힌 적에게 박힌 얼음이 깨진다 → 끝에서 얼음 벽이 솟아 앞 적을 밀친다 → 지나간 길이 통째로 얼음 가시로 솟는다
  frostCharge: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y, a = ang0(w); fire(w, def, ctx);
        w.cpLater(0.2, () => { const x1 = p.x, y1 = p.y, L = Math.hypot(x1 - x0, y1 - y0); if (L < 10) return; const ux = (x1 - x0) / L, uy = (y1 - y0) / L;
          if (st >= 2) { F(w, 'IcePath', { x: x0, y: y0, x2: x1, y2: y1, dur: 3 }); let cd = 0.2; w.handLive({ dur: 3, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; hitSeg(w, x0, y0, x1, y1, 10, (e) => { e.st.slowZ = Math.max(e.st.slowZ || 0, 0.6); w.skillHit(e, H(0.2), ctx); chill(w, e, 1); }); } }); }
          if (st >= 3) hitSeg(w, x0, y0, x1, y1, 16, (e) => { F(w, 'Stuck', { id: e.id, x: e.x, y: e.y, a: Math.atan2(uy, ux), dur: 1.1 }); w.cpLater(1, () => { if (!AT(e)) return; F(w, 'Pop', { x: e.x, y: e.y, dur: 0.5 }); w.skillHit(e, H(0.5), ctx); chill(w, e, 2); }); });
          if (st >= 4) { const wx = x1 + ux * 26, wy = y1 + uy * 26; F(w, 'Wall', { x: wx, y: wy, an: Math.atan2(uy, ux), dur: 2.2 }); w.emit({ t: 'shake', v: 2 });
            for (const e of w.enemiesNear(wx, wy, 34)) { w.skillHit(e, H(0.8), ctx); push(e, ux, uy, 240); chill(w, e, 2); } }
          if (st >= 5) w.cpLater(1, () => { const n = Math.max(3, Math.round(L / 16)); for (let i = 0; i <= n; i++) { const q = i / n; spike(w, x0 + (x1 - x0) * q + (i % 2 ? 5 : -5) * -uy, y0 + (y1 - y0) * q + (i % 2 ? 5 : -5) * ux, 18 + (i % 3) * 4, i * 0.03, 0, 0, ctx, { lean: (i % 2 ? 0.25 : -0.25), hold: 1.1 }); }
            w.cpLater(0.1, () => { w.emit({ t: 'shake', v: 4 }); hitSeg(w, x0, y0, x1, y1, 20, (e) => { w.skillHit(e, H(2), ctx); freeze(e, 1); }); }); });
        });
      };
    },
  },
  // 서리 장판: 1초마다 적 밑에서 얼음 꽃 → 얼음판이 미끄러워 가운데로 쏠린다 → 고드름이 떨어진다 → 끝에 판이 깨져 얼음 덩이가 솟는다
  frostField: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const before = new Set(w.zones); fire(w, def, ctx); const z = w.zones.find((q) => !before.has(q) && q.kind === 'frost'); if (!z) return;
        const x = z.x, y = z.y, R = z.r || 70, T = z.max || 6;
        if (st >= 2) for (let k = 1; k <= 5; k++) w.cpLater(k, () => { const L = w.enemiesNear(x, y, R); if (!L.length) return; const e = L[k % L.length]; F(w, 'Bloom', { x: e.x, y: e.y + 2, dur: 1 }); w.skillHit(e, H(0.3), ctx); chill(w, e, 1); });
        if (st >= 3) { F(w, 'Glaze', { x, y, r: R, dur: T }); let cd = 0.3; w.handLive({ dur: T, tick: () => { const L = w.enemiesNear(x, y, R); for (const e of L) { const d = Math.hypot(x - e.x, y - e.y) || 1; if (d > 12) push(e, (x - e.x) / d, (y - e.y) / d, 9); } if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of L) w.skillHit(e, H(0.1), ctx); } }); }
        if (st >= 4) for (let i = 0; i < 6; i++) w.cpLater(0.6 + i * 0.8, () => { const L = w.enemiesNear(x, y, R), e = L[i % Math.max(1, L.length)]; const an = i * 2.4, tx = e ? e.x : x + Math.cos(an) * R * 0.5, ty = e ? e.y : y + Math.sin(an) * R * 0.35; fall(w, tx, ty, 16, 0.35, 0.5, ctx, { chill: 2, shake: 1 }); });
        if (st >= 5) w.cpLater(T, () => { F(w, 'Heave', { x, y, r: R, dur: 1.4 }); w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(x, y, R)) { w.skillHit(e, H(2), ctx); freeze(e, 1); } });
      };
    },
  },
  // 바위 진동: 끌려온 적의 발밑이 꺼져 묶인다 → 1초마다 땅이 울린다 → 금이 가까운 적에게 달려간다 → 끝에 둘레 땅이 무너져 내려앉는다
  rockTremor: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y, L = w.enemiesNear(x, y, def.do[0].r); fire(w, def, ctx); const T = def.do[1]?.dur || 5;
        F(w, 'Dust', { x, y: y + 2, r: 70, dur: 0.8 });
        if (st >= 2) w.cpLater(0.3, () => { for (const e of L) if (AT(e)) { F(w, 'Sink', { id: e.id, x: e.x, y: e.y, dur: 1.2 }); e.rooted = Math.max(e.rooted || 0, 1); w.skillHit(e, H(0.3), ctx); } });
        if (st >= 3) for (let k = 1; k <= T; k++) w.cpLater(k, () => { F(w, 'Tremor', { x: p.x, y: p.y + 2, r: 50, dur: 0.8 }); for (const e of w.enemiesNear(p.x, p.y, 50)) w.skillHit(e, H(0.2), ctx); });
        if (st >= 4) for (let k = 0; k < 4; k++) w.cpLater(0.6 + k * 1.2, () => { const used = new Set(); for (let i = 0; i < 2; i++) { const e = nearest(w, p.x, p.y, 130, used); if (!e) break; used.add(e);
          const an = Math.atan2((e.y - p.y) / 0.7, e.x - p.x), len = Math.hypot(e.x - p.x, (e.y - p.y) / 0.7); crack(w, p.x, p.y + 2, an, len, 0, 0, ctx); w.cpLater(0.15, () => { if (!AT(e)) return; spike(w, e.x, e.y + 2, 12, 0, 0, 0, ctx, { rock: true, hold: 0.5 }); w.skillHit(e, H(0.35), ctx); }); } });
        if (st >= 5) w.cpLater(T, () => { const cx = p.x, cy = p.y; F(w, 'Collapse', { x: cx, y: cy + 2, r: 90, at: 0.6, dur: 1.8 }); for (const e of w.enemiesNear(cx, cy, 90)) { const d = Math.hypot(cx - e.x, cy - e.y) || 1; push(e, (cx - e.x) / d, (cy - e.y) / d, Math.min(200, d * 4)); }
          w.cpLater(0.6, () => { w.emit({ t: 'shake', v: 6 }); for (const e of w.enemiesNear(cx, cy, 90)) { w.skillHit(e, H(2.2), ctx); w.stunE(e, stunK(e, 1)); } }); });
      };
    },
  },
  // 얼음 덩이 투척: 맞으면 조각 셋이 앞으로 → 떨어진 자리에 서리 → 한 번 튀어 다음 적에게 → 떨어진 자리에 빙산이 솟는다
  iceChunk: {
    proj(w, pr, op, ctx, st) {
      pr.hand = 'wildChunk'; pr.hst = st; let hitOnce = false;
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0?.(e, q);
        if (st >= 2 && !hitOnce) { const an = Math.atan2(q.vy, q.vx); for (const s of [-0.45, 0, 0.45]) shard(w, e.x, e.y - 6, an + s, 280, 64, 0.3, ctx, { skip: [e.id], chill: 1 }); }
        if (st >= 4 && !hitOnce && !pr.child) { const o = nearest(w, e.x, e.y, 130, new Set([e])); if (o) { const k = shard(w, e.x, e.y - 6, Math.atan2(o.y - e.y, o.x - e.x), 240, Math.hypot(o.x - e.x, o.y - e.y) + 10, 1, ctx, { hand: 'wildChunk', skip: [e.id], chill: 2 }); k.child = true; k.hst = st; k.onEnd = (qq) => { if (st >= 3) frost(w, qq.x, qq.y + 4, 22, 3, 0.15, ctx); }; } }
        hitOnce = true; };
      const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); const g = w.groundPoint(q.x, q.y + 4);
        if (st >= 3) frost(w, g.x, g.y, 30, 3, 0.15, ctx);
        if (st >= 5) { F(w, 'Berg', { x: g.x, y: g.y, at: 0.15, dur: 1.6 }); w.cpLater(0.15, () => { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(g.x, g.y, 40)) { w.skillHit(e, H(2), ctx); freeze(e, 1); push(e, Math.sign(e.x - g.x) || 1, 0, 120); } }); } };
    },
  },
  // 거신화: 거인의 발걸음이 땅을 울린다 → 몸에서 바위 조각이 터져 나간다 → 2초마다 땅에서 바위 주먹 → 땅에서 솟은 바위 팔 둘이 앞을 맞잡아 짓누른다
  colossus: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, T = def.do[1]?.dur || 12;
        F(w, 'Dust', { x: p.x, y: p.y + 2, r: 100, dur: 1.1 });
        if (st >= 2) { let lx = p.x, ly = p.y; w.handLive({ dur: T, tick: () => { if (Math.hypot(p.x - lx, p.y - ly) < 26) return; lx = p.x; ly = p.y; F(w, 'Tremor', { x: p.x, y: p.y + 2, r: 34, dur: 0.6 }); for (const e of w.enemiesNear(p.x, p.y, 40)) w.skillHit(e, H(0.3), ctx); } }); }
        if (st >= 3) burst(w, p.x, p.y - 10, 8, 110, 0.4, ctx, { kind: 'rock', sp: 260 });
        if (st >= 4) for (let k = 0; k < 5; k++) w.cpLater(1.5 + k * 2, () => { const e = nearest(w, p.x, p.y, 150); if (!e) return; const x = e.x, y = e.y; F(w, 'Fist', { x, y: y + 2, at: 0.3, dur: 1.1 });
          w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 2 }); for (const o of w.enemiesNear(x, y, 22)) { w.skillHit(o, H(0.6), ctx); w.stunE(o, stunK(o, 0.3)); } }); });
        if (st >= 5) w.cpLater(0.9, () => { const a = ang0(w), cx = p.x + Math.cos(a) * 60, cy = p.y + Math.sin(a) * 42; F(w, 'Clap', { x: cx, y: cy, an: a, at: 0.5, dur: 1.4 });
          w.cpLater(0.5, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.08 }); for (const e of w.enemiesNear(cx, cy, 60)) { w.skillHit(e, H(2.2), ctx); w.stunE(e, stunK(e, 1)); } }); });
      };
    },
  },
  // 암석 갑옷: 때린 적에게 돌 조각이 튄다 → 1초마다 둘레에 돌가시 → 끝에 갑옷이 조각나 사방으로 → 바위 손이 솟아 둘레 적을 움켜쥐고 짓누른다
  stoneSkin: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, T = def.do[0].dur;
        F(w, 'Armor', { kind: 'rock', st, dur: T });
        if (st >= 2) hurtWatch(w, T, (e) => shard(w, p.x, p.y - 8, Math.atan2(e.y - p.y, e.x - p.x), 300, 90, 0.3, ctx, { kind: 'rock' }));
        if (st >= 3) for (let k = 1; k < T; k++) w.cpLater(k, () => { const a0 = seed(w) + k; for (let i = 0; i < 3; i++) { const a = a0 + i * TAU / 3, d = 30 + (i * 7) % 14; spike(w, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.7, 12, 0.05, 14, 0.2, ctx, { rock: true, hold: 0.5 }); } });
        if (st >= 4) w.cpLater(T, () => { F(w, 'Shed', { x: p.x, y: p.y, kind: 'rock', dur: 0.8 }); burst(w, p.x, p.y - 8, 8, 100, 0.5, ctx, { kind: 'rock', sp: 280 }); });
        if (st >= 5) w.cpLater(T + 0.2, () => { const L = w.enemiesNear(p.x, p.y, 110).slice(0, 3); for (const e of L) { F(w, 'Grip', { id: e.id, x: e.x, y: e.y, at: 0.45, dur: 1.5 });
          w.cpLater(0.45, () => { if (!AT(e)) return; w.emit({ t: 'shake', v: 4 }); w.skillHit(e, H(2), ctx); w.stunE(e, stunK(e, 1.2)); }); } });
      };
    },
  },
  // 반사 결정: 때린 적에게 결정 바늘 → 1초마다 결정 바늘이 가까운 적에게 → 끝에 결정 껍질이 깨져 파편이 사방으로 → 받아 둔 피해만큼 센 거울 감옥
  reflectCrystal: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, T = def.do[0].dur; let took = 0, hp0 = p.hp;
        F(w, 'Armor', { kind: 'glass', st, dur: T });
        if (st >= 5) w.handLive({ dur: T, tick: () => { if (p.hp < hp0) took += hp0 - p.hp; hp0 = p.hp; } });
        if (st >= 2) hurtWatch(w, T, (e) => shard(w, p.x, p.y - 10, Math.atan2(e.y - p.y, e.x - p.x), 380, 100, 0.4, ctx, { kind: 'glass' }));
        if (st >= 3) for (let k = 1; k <= T; k++) w.cpLater(k, () => { const e = nearest(w, p.x, p.y, 150); if (e) shard(w, p.x, p.y - 12, Math.atan2(e.y - 4 - p.y + 12, e.x - p.x), 420, 160, 0.35, ctx, { kind: 'glass' }); });
        if (st >= 4) w.cpLater(T, () => { F(w, 'Shed', { x: p.x, y: p.y, kind: 'glass', dur: 0.8 }); burst(w, p.x, p.y - 10, 8, 100, 0.55, ctx, { kind: 'glass', sp: 360 }); });
        if (st >= 5) w.cpLater(T + 0.2, () => { const e = nearest(w, p.x, p.y, 150); if (!e) return; encase(w, e, 1.6, true);
          w.cpLater(1.5, () => { if (!AT(e)) return; F(w, 'Pop', { x: e.x, y: e.y, glass: true, dur: 0.6 }); w.emit({ t: 'shake', v: 4 }); w.skillHit(e, H(1.5 + Math.min(3, took / w.d.maxHp * 6)), ctx); w.stunE(e, stunK(e, 0.5)); }); });
      };
    },
  },
  // 빙하 가시: 끝에 얼음 송이 → 지나간 줄이 얼음 바닥 → 줄 가운데서 비스듬한 가시 두 갈래 → 1초 뒤 빙하가 갈라져 얼음 판이 솟는다
  glacialSpikes: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x1 = p.x, y1 = p.y, a = ang0(w), len = w.rayLen(x1, y1, a, def.do[0].len), x2 = x1 + Math.cos(a) * len, y2 = y1 + Math.sin(a) * len; fire(w, def, ctx);
        if (st >= 2) { F(w, 'Bloom', { x: x2, y: y2 + 2, big: true, dur: 1.3 }); w.cpLater(0.2, () => { for (const e of w.enemiesNear(x2, y2, 30)) { w.skillHit(e, H(0.6), ctx); chill(w, e, 2); } }); }
        if (st >= 3) { F(w, 'IcePath', { x: x1, y: y1, x2, y2, dur: 2.2 }); let cd = 0.3; w.handLive({ dur: 2.2, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; hitSeg(w, x1, y1, x2, y2, 12, (e) => { e.st.slowZ = Math.max(e.st.slowZ || 0, 0.6); w.skillHit(e, H(0.15), ctx); chill(w, e, 1); }); } }); }
        if (st >= 4) for (const q of [0.4, 0.7]) for (const s of [-1, 1]) { const bx = x1 + (x2 - x1) * q, by = y1 + (y2 - y1) * q, b = a + s * 0.75;
          for (let j = 1; j <= 3; j++) spike(w, bx + Math.cos(b) * 15 * j, by + Math.sin(b) * 11 * j, 16 - j * 2, 0.15 + j * 0.05, 0, 0, ctx, { lean: Math.cos(b) * 0.3 });
          w.cpLater(0.25, () => hitSeg(w, bx, by, bx + Math.cos(b) * 45, by + Math.sin(b) * 33, 10, (e) => { w.skillHit(e, H(0.5), ctx); chill(w, e, 1); })); }
        if (st >= 5) w.cpLater(1, () => { F(w, 'Rift', { x: x1, y: y1, x2, y2, dur: 1.6 }); w.emit({ t: 'shake', v: 5 }); hitSeg(w, x1, y1, x2, y2, 22, (e) => { w.skillHit(e, H(2), ctx); freeze(e, 1); }); });
      };
    },
  },
  // 절대 영도: 터지기 전 서리가 기어 와 몸을 덮는다 → 터질 때 적마다 결정이 깨져 튄다 → 남은 냉기의 땅 → 하늘에서 얼음 창이 가장 센 적들에게
  absoluteZero: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, x = p.x, y = p.y, D = def.do[1]?.delay || 2.8, R = def.do[0].r;
        if (st >= 2) { F(w, 'Creep', { x, y: y + 2, r: R, dur: D + 0.2 }); let cd = 0.4; w.handLive({ dur: D, tick: () => { const L = w.enemiesNear(x, y, R); for (const e of L) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of L) w.skillHit(e, H(0.1), ctx); } }); }
        if (st >= 3) w.cpLater(D + 0.05, () => { for (const e of w.enemiesNear(x, y, R)) { F(w, 'Pop', { x: e.x, y: e.y, dur: 0.6 }); for (let i = 0; i < 4; i++) shard(w, e.x, e.y - 6, seed(w) + e.id + i * TAU / 4, 260, 50, 0.4, ctx, { skip: [e.id] }); } });
        if (st >= 4) w.cpLater(D + 0.1, () => frost(w, x, y + 2, R * 0.8, 3, 0.2, ctx));
        if (st >= 5) w.cpLater(D + 0.6, () => { const L = w.enemiesNear(x, y, 170).sort((a, b) => b.hp - a.hp).slice(0, 5); L.forEach((e, i) => fall(w, e.x, e.y, 22, 0.45 + i * 0.08, 1.5, ctx, { kind: 'lance', frz: 1, shake: 3, hold: 1.0 })); });
      };
    },
  },
  // 얼음 파편: 박혀 1초 뒤 깨진다 → 맞은 파편이 둘로 갈라져 튄다 → 셋 박힌 적은 얼음에 갇힌다 → 다섯 파편 뒤로 큰 얼음 창이 꿰뚫고 나간다
  iceShards: {
    cast(w, ctx, def, opt, st) {
      ctx.wildCnt = new Map();
      if (st < 5) return;
      ctx.handFire = () => { fire(w, def, ctx); const p = w.player, a = ang0(w);
        F(w, 'Gather', { x: p.x + Math.cos(a) * 14, y: p.y - 8 + Math.sin(a) * 10, an: a, dur: 0.4 });
        w.cpLater(0.35, () => shard(w, p.x + Math.cos(a) * 14, p.y - 8 + Math.sin(a) * 10, a, 380, 230, 2, ctx, { hand: 'wildLance', pierce: 99, frz: 0.6, chill: 2 })); };
    },
    proj(w, pr, op, ctx, st) {
      pr.hand = 'wildIce'; pr.hst = st; const cnt = ctx.wildCnt || (ctx.wildCnt = new Map());
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0?.(e, q); const an = Math.atan2(q.vy, q.vx);
        if (st >= 2) { F(w, 'Stuck', { id: e.id, x: e.x, y: e.y, a: an, dur: 1.1 }); w.cpLater(1, () => { if (!AT(e)) return; F(w, 'Pop', { x: e.x, y: e.y, dur: 0.4 }); w.skillHit(e, H(0.3), ctx); chill(w, e, 1); }); }
        if (st >= 3) for (const s of [-0.55, 0.55]) shard(w, e.x, e.y - 6, an + s, 260, 50, 0.25, ctx, { skip: [e.id] });
        if (st >= 4) { const n = (cnt.get(e) || 0) + 1; cnt.set(e, n); if (n === 3) w.cpLater(0.1, () => { if (!AT(e)) return; encase(w, e, 1); w.skillHit(e, H(0.8), ctx); }); } };
    },
  },
  // 바위 주먹: 앞으로 금이 달린다 → 맞은 적 뒤로 돌 조각 → 땅에서 바위 주먹이 올려친다 → 하늘에서 산 같은 바위 주먹이 내리친다
  stoneFist: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, a = ang0(w), x = p.x, y = p.y, op = def.do[0];
        const hitL = w.enemies.filter((e) => AT(e) && Math.hypot(e.x - x, e.y - y) < op.range + e.r && Math.cos(Math.atan2(e.y - y, e.x - x) - a) > Math.cos(op.angle / 2));
        fire(w, def, ctx); const fx = x + Math.cos(a) * 26, fy = y + 2 + Math.sin(a) * 18;
        F(w, 'Dust', { x: fx, y: fy, r: 26, dur: 0.7 });
        if (st >= 2) crack(w, fx, fy, a, 62, 0.05, 0.4, ctx);
        if (st >= 3) for (const e of hitL) for (const s of [-0.3, 0.3]) shard(w, e.x, e.y - 6, a + s, 260, 56, 0.35, ctx, { kind: 'rock', skip: [e.id] });
        if (st >= 4) { const ux = x + Math.cos(a) * 44, uy = y + Math.sin(a) * 32; F(w, 'Fist', { x: ux, y: uy + 2, at: 0.4, up: true, dur: 1.1 });
          w.cpLater(0.4, () => { w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(ux, uy, 26)) { w.skillHit(e, H(0.8), ctx); push(e, Math.cos(a), Math.sin(a), 220); } }); }
        if (st >= 5) { const sx = x + Math.cos(a) * 56, sy = y + Math.sin(a) * 40; F(w, 'SkyFist', { x: sx, y: sy + 2, an: a, at: 0.6, dur: 1.6 });
          w.cpLater(0.6, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.08 }); for (const e of w.enemiesNear(sx, sy, 50)) { w.skillHit(e, H(2.5), ctx); w.stunE(e, stunK(e, 1)); } }); }
      };
    },
  },
  // 결정 감옥: 갇힌 동안 안쪽에서 결정 가시 → 풀릴 때 감옥이 깨져 조각이 튄다 → 결정이 가까운 적에게 번진다 → 감옥 위로 결정 첨탑이 솟았다 무너진다
  crystalPrison: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const op = def.do[0], c = aimAt(w, ctx, op.range || 200); fire(w, def, ctx); const T = op.stun || 2.5;
        const L = w.enemiesNear(c.x, c.y, op.r + 6);
        if (st >= 2) { for (const e of L) F(w, 'Encase', { id: e.id, x: e.x, y: e.y, inner: true, dur: T }); let cd = 0.5; w.handLive({ dur: T, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of L) if (AT(e)) { w.skillHit(e, H(0.15), ctx); F(w, 'Spike', { x: e.x + (Math.random() - 0.5) * 8, y: e.y + 2, h: 8, at: 0, glass: true, dur: 0.4 }); } } }); }
        if (st >= 3) w.cpLater(T, () => { for (const e of L) if (AT(e)) { F(w, 'Pop', { x: e.x, y: e.y, glass: true, dur: 0.6 }); burst(w, e.x, e.y - 6, 6, 60, 0.5, ctx, { kind: 'glass', skip: [e.id] }); } });
        if (st >= 4) w.cpLater(T, () => { const o = nearest(w, c.x, c.y, 130, new Set(L)); if (!o) return; F(w, 'Spread', { x: c.x, y: c.y, x2: o.x, y2: o.y, dur: 0.5 }); w.cpLater(0.35, () => { if (!AT(o)) return; encase(w, o, 1.5, true); w.skillHit(o, H(0.4), ctx); }); });
        if (st >= 5) { F(w, 'Spire', { x: c.x, y: c.y + 2, at: T, dur: T + 1.2 }); w.cpLater(T, () => { w.emit({ t: 'shake', v: 6 }); for (const e of w.enemiesNear(c.x, c.y, 70)) { w.skillHit(e, H(2.2), ctx); w.stunE(e, stunK(e, 0.6)); } }); }
      };
    },
  },
  // 운석 낙하: 떨어진 자리에서 돌 파편이 튄다 → 박힌 운석이 1초마다 부서져 내린다 → 작은 바위 둘이 먼저 떨어진다 → 운석이 넷으로 쪼개져 땅을 갈며 굴러간다
  meteorFall: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const op = def.do[0], c = aimAt(w, ctx, op.range || 200), D = op.delay || 0.5;
        if (st >= 4) { const used = new Set(); for (let i = 0; i < 2; i++) { const e = nearest(w, c.x, c.y, 110, used); if (e) used.add(e); const tx = e ? e.x : c.x + (i ? 36 : -36), ty = e ? e.y : c.y; fall(w, tx, ty, 22, 0.25 + i * 0.12, 0.7, ctx, { kind: 'rock', shake: 2 }); } }
        fire(w, def, ctx);
        w.cpLater(D, () => {
          if (st >= 2) burst(w, c.x, c.y - 6, 6, 70, 0.3, ctx, { kind: 'rock', sp: 240 });
          if (st >= 3) { F(w, 'Rock', { x: c.x, y: c.y + 2, dur: st >= 5 ? 1.9 : 3.2 }); for (let k = 1; k <= 3; k++) w.cpLater(k * (st >= 5 ? 0.6 : 1), () => { F(w, 'Tremor', { x: c.x, y: c.y + 2, r: 46, dur: 0.6 }); for (const e of w.enemiesNear(c.x, c.y, 50)) w.skillHit(e, H(0.25), ctx); }); }
          if (st >= 5) w.cpLater(1.9, () => { w.emit({ t: 'shake', v: 5 }); const a0 = seed(w); for (let i = 0; i < 4; i++) { const a = a0 + i * TAU / 4, len = w.rayLen(c.x, c.y, a, 90), ex = c.x + Math.cos(a) * len, ey = c.y + Math.sin(a) * len * 0.7;
            F(w, 'Roll', { x: c.x, y: c.y + 2, x2: ex, y2: ey + 2, dur: 1.4 }); w.cpLater(0.2, () => hitSeg(w, c.x, c.y, ex, ey, 14, (e) => { w.skillHit(e, H(1.2), ctx); w.stunE(e, stunK(e, 0.3)); })); } });
        });
      };
    },
  },
  // 눈보라: 3초 동안 눈발이 남는다 → 우박이 쏟아진다 → 끝에 얼음 칼바람이 바깥으로 → 큰 고드름 여덟이 둘레에 꽂힌다
  blizzard: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player;
        if (st >= 2) { F(w, 'Snow', { r: 100, dur: 3.2 }); let cd = 0.3; w.handLive({ dur: 3.2, tick: () => { const L = w.enemiesNear(p.x, p.y, 100); for (const e of L) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of L) { w.skillHit(e, H(0.15), ctx); chill(w, e, 1); } } }); }
        if (st >= 3) for (let i = 0; i < 10; i++) w.cpLater(0.3 + i * 0.25, () => { const e = w.enemiesNear(p.x, p.y, 100)[i % 3]; const an = i * 2.4, d = 20 + (i * 17) % 70; fall(w, e ? e.x : p.x + Math.cos(an) * d, e ? e.y : p.y + Math.sin(an) * d * 0.7, 14, 0.25, 0.3, ctx, { kind: 'hail', chill: 1, hold: 0.4 }); });
        if (st >= 4) w.cpLater(3.2, () => { F(w, 'Shed', { x: p.x, y: p.y, kind: 'ice', dur: 0.6 }); burst(w, p.x, p.y - 8, 12, 100, 0.4, ctx, { sp: 340, chill: 1 }); });
        if (st >= 5) w.cpLater(1, () => { const x = p.x, y = p.y, a0 = seed(w); for (let i = 0; i < 8; i++) { const a = a0 + i * TAU / 8; fall(w, x + Math.cos(a) * 66, y + Math.sin(a) * 46, 26, 0.4 + i * 0.05, 1.2, ctx, { kind: 'icicle', big: true, frz: 0.8, shake: i % 3 ? 0 : 3, hold: 1.2 }); } });
      };
    },
  },
};
