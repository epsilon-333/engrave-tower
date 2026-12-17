// 공룡 수인 스킬 핵 단계 (손으로 · 2026-12-17 사용자: 스킬마다 그 스킬답게 · 단계는 진화해도 된다)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · proj(w, pr, op, ctx, st) · 그림은 render/hand/dinofx.js
// 재료: 발톱 세 줄 · 잇자국 · 핏방울 (포식자) / 흙먼지 · 흙덩이 · 발굽 자국 · 갈라진 땅 · 솟는 바위 · 떨어지는 바위 (거수) · 돌 비늘 · 거수 그림자
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const seed = (w) => (w.t * 7.3) % 9;
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const aim = (w) => Math.atan2(w.player.aimY, w.player.aimX);
const pick = (w, ctx, r) => (AT(ctx.target) && Math.hypot(ctx.target.x - w.player.x, ctx.target.y - w.player.y) < r + 40 ? ctx.target : w.nearestEnemy(r, false));
const angD = (a, b) => Math.abs(((a - b + Math.PI * 3) % TAU) - Math.PI);
const inCone = (w, x, y, an, r, half) => w.enemies.filter((e) => AT(e) && Math.hypot(e.x - x, e.y - y) < r + e.r && angD(Math.atan2(e.y - y, e.x - x), an) < half);
const faceTo = (w, e) => { const p = w.player, l = Math.hypot(e.x - p.x, e.y - p.y) || 1; p.aimX = (e.x - p.x) / l; p.aimY = (e.y - p.y) / l; };

// 내 탄 하나 (손으로 정한 빠르기 그대로)
function shoot(w, x, y, ang, sp, range, skind, hit, o = {}) {
  const pr = { owner: 'p', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: range / sp, maxLife: range / sp, dmg: 0, type: 'phys', pierce: o.pierce || 0, hit: new Set(), splash: 0,
    color: o.color || '#b08a5a', kind: 'skill', skind, rot: ang, fast: 1, straight: true, skillHit: hit, hand: o.hand, ...(o.extra || {}) };
  w.projs.push(pr); return pr;
}
// 발톱 세 줄 (그림 dClaw)
function claw(w, e, ctx, mul, o = {}) { if (!AT(e)) return; w.emit({ t: 'fin', s: 'dinoClaw', id: e.id, x: e.x, y: e.y, ang: o.ang ?? (w.t * 2.3) % TAU, big: !!o.big, dur: 0.45 }); if (mul) w.skillHit(e, H(mul), ctx); if (o.bleed) w.applyStatus(e, 'bleed', o.bleed); }
// 갈라지는 땅 (그림 dCrack · 금은 땅 칸에서만)
function crack(w, x, y, n, len, mul, ctx, o = {}) { const g = w.groundPoint(x, y); w.emit({ t: 'fin', s: 'dinoCrack', x: g.x, y: g.y, n, len, dust: o.dust ?? 1, dur: 0.3 });
  if (mul) for (const e of w.enemiesNear(g.x, g.y, o.r ?? len * 0.8)) { w.skillHit(e, H(mul), ctx); if (o.stun) w.stunE(e, stunK(e, o.stun)); } }
// 땅에서 솟는 바위 (거북의 돌기둥 그림 stgRock)
function rock(w, x, y, mul, ctx, o = {}) { const g = w.groundPoint(x, y); if (w.solid(g.x, g.y)) return; w.emit({ t: 'stgRock', x: g.x, y: g.y, hold: o.hold ?? 0.6, seed: (Math.abs(R7(x + y)) | 0) % 6 });
  for (const e of w.enemiesNear(g.x, g.y, o.r || 18)) { w.skillHit(e, H(mul), ctx); if (o.stun) w.stunE(e, stunK(e, o.stun)); } }
const R7 = (v) => (v * 0.37) % 6;
// 하늘에서 떨어지는 바위 (골렘의 돌떨구기 그림)
function boulder(w, x, y, r, mul, ctx, o = {}) { const g = w.groundPoint(x, y), rr = Math.min(22, r * 0.6); w.emit({ t: 'golemMeteor', x: g.x, y: g.y, r: rr, dur: 0.55 });
  w.cpLater(0.55, () => { w.emit({ t: 'golemMeteorHit', x: g.x, y: g.y, r: rr }); w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(g.x, g.y, r)) { w.skillHit(e, H(mul), ctx); if (o.stun) w.stunE(e, stunK(e, o.stun)); } }); }
// 땅이 꺼진다 (그림 dCrater): 가운데로 끌고 친다
function crater(w, x, y, r, mul, ctx, o = {}) { const g = w.groundPoint(x, y); w.emit({ t: 'fin', s: 'dinoCrater', x: g.x, y: g.y, r, dur: 2 }); w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.06 });
  for (const e of w.enemiesNear(g.x, g.y, r)) { w.skillHit(e, H(mul), ctx); if (o.stun) w.stunE(e, stunK(e, o.stun)); if (!e.def.boss) { const dx = g.x - e.x, dy = g.y - e.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * Math.min(200, l * 4); e.kby += dy / l * Math.min(200, l * 4); } } }
// 거수 · 랩터 그림자 무리가 (x0, y0) → (x1, y1) 으로 달린다 (그림 dHerd) · 길 위 적을 짓밟는다
function herd(w, x0, y0, x1, y1, n, mul, ctx, o = {}) { w.emit({ t: 'fin', s: 'dinoHerd', x: x0, y: y0, x2: x1, y2: y1, n, run: o.run ?? 0.55, dur: (o.run ?? 0.55) + 0.4 });
  const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1, got = new Set();
  for (let k = 1; k <= 4; k++) w.cpLater((o.run ?? 0.55) * k / 4, () => { const q = k / 4; for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 12, sx = x0 + nx / l * off, sy = y0 + ny / l * off;
    hitSeg(w, sx, sy, sx + (x1 - x0) * q, sy + (y1 - y0) * q, 10, (e) => { if (got.has(e)) return; got.add(e); w.skillHit(e, H(mul), ctx); if (o.stun) w.stunE(e, stunK(e, o.stun)); w.emit({ t: 'fin', s: 'dinoHoof', x: e.x, y: e.y, ang: Math.atan2(y1 - y0, x1 - x0), dur: 1.2 }); }); } }); }

export const HAND_DINO = {
  // 껍질 굳히기: 돌 비늘 보호막 → 비늘이 떨어져 날아간다 → 풀릴 때 껍질이 깨져 사방으로 → 둘레에 바위 벽이 솟았다 바깥으로 쓰러진다
  hardenShell: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { fire(w, def, ctx); const p = w.player, T = def.do[0].dur;
        w.handShield(0.1); w.emit({ t: 'fin', s: 'dinoShell', st, dur: T });
        if (st >= 3) { let cd = 0.8; w.handLive({ dur: T, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 1; const e = nearest(w, p.x, p.y, 120); if (!e) return;
          shoot(w, p.x, p.y - 8, Math.atan2(e.y - p.y, e.x - p.x), 300, 130, 'rock', (t) => w.skillHit(t, H(0.4), ctx), { hand: 'dinoScale' }); } }); }
        if (st >= 4) w.cpLater(T, () => { const x = p.x, y = p.y; w.emit({ t: 'fin', s: 'dinoShellBreak', x, y, dur: 0.6 }); w.emit({ t: 'shake', v: 2 });
          for (let i = 0; i < 8; i++) shoot(w, x, y - 8, i * TAU / 8 + 0.2, 260, 90, 'rock', (t) => w.skillHit(t, H(0.5), ctx), { pierce: 2, hand: 'dinoScale' }); });
        if (st >= 5) { const x = p.x, y = p.y, pts = []; for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + 0.785; pts.push([x + Math.cos(an) * 34, y + Math.sin(an) * 24]); }
          pts.forEach(([px, py], i) => w.cpLater(0.1 + i * 0.08, () => rock(w, px, py, 0.6, ctx, { hold: T - 0.6, r: 20 })));
          w.cpLater(T - 0.3, () => { for (const [px, py] of pts) { if (w.solid(px, py)) continue; const an = Math.atan2(py - y, px - x), tx = px + Math.cos(an) * 24, ty = py + Math.sin(an) * 16;
            w.emit({ t: 'fin', s: 'dinoSlabFall', x: px, y: py, ang: an, at: 0.3, dur: 1.1 });
            w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(tx, ty, 28)) { w.skillHit(e, H(1.8), ctx); w.stunE(e, stunK(e, 0.8)); } }); } }); }
      };
    },
  },
  // 할퀴고 빠지기: 1초 뒤 상처에서 피가 배어난다 → 물러나며 발톱 바람 세 줄 → 출혈을 찢는다 → 다시 뛰어들어 X자로 할퀸다
  rakeRetreat: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { const p = w.player, an = aim(w), L = inCone(w, p.x, p.y, an, 62, 1.0); fire(w, def, ctx);
        for (const e of L) claw(w, e, ctx, 0, { ang: an + 0.9 });
        for (const e of L) w.cpLater(1, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'dinoBleedOut', id: e.id, x: e.x, y: e.y, dur: 0.7 }); w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 1); });
        if (st >= 3) w.cpLater(0.3, () => { for (const s of [-1, 0, 1]) shoot(w, p.x + Math.cos(an) * 6, p.y - 6 + s * 11, an, 340, 130, 'claw', (t) => { w.skillHit(t, H(0.2), ctx); w.applyStatus(t, 'bleed', 1); }, { pierce: 9, hand: 'dinoClawWave', extra: { lane: s } }); });
        if (st >= 4) w.cpLater(0.55, () => { for (const e of L) { if (!AT(e)) continue; const n = Math.min(8, e.st.bleed?.n || 0); w.emit({ t: 'fin', s: 'dinoBleedOut', id: e.id, x: e.x, y: e.y, rip: true, dur: 0.7 }); w.skillHit(e, H(0.15 * n), ctx); } });
        if (st >= 5) w.cpLater(0.75, () => { const e = L.find(AT) || nearest(w, p.x, p.y, 140); if (!e) return; faceTo(w, e); w.runOp({ op: 'dash', dist: Math.max(0, Math.hypot(e.x - p.x, e.y - p.y) - e.r - 8), mul: 0 }, ctx);
          w.cpLater(0.2, () => { if (!AT(e)) return; w.emit({ t: 'hitstop', v: 0.06 }); claw(w, e, ctx, 0.8, { ang: 0.8, big: true }); w.cpLater(0.12, () => claw(w, e, ctx, 0.8, { ang: -0.8, big: true, bleed: 2 })); }); });
      };
    },
  },
  // 사냥꾼의 도약: 내린 자리가 갈라진다 → 발톱으로 앞을 갈아 낸다 → 다음 먹잇감에게 한 번 더 뛴다 → 두 번째는 높이 올라 땅을 꺼뜨린다
  huntersLeap: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { fire(w, def, ctx); const p = w.player;
        const onLand = (fn) => w.handLive({ dur: 2, tick: () => { if (p.leap) return; fn(p.x, p.y); return false; } });
        onLand((x, y) => {
          crack(w, x, y, 5, 44, 0.5, ctx);
          if (st >= 3) { const an = aim(w), x2 = x + Math.cos(an) * 70, y2 = y + Math.sin(an) * 70; w.emit({ t: 'fin', s: 'dinoGouge', x, y, ang: an, len: 70, dur: 1.4 });
            hitSeg(w, x, y, x2, y2, 14, (e) => { w.skillHit(e, H(0.6), ctx); w.applyStatus(e, 'bleed', 1); }); }
          if (st >= 4) w.cpLater(0.4, () => { const L = w.enemies.filter((e) => AT(e) && Math.hypot(e.x - p.x, e.y - p.y) < 160); const e = L.sort((a, b) => Math.hypot(b.x - p.x, b.y - p.y) - Math.hypot(a.x - p.x, a.y - p.y))[0]; if (!e) return; faceTo(w, e);
            const c2 = { ...ctx, auto: true, target: e, point: null }; w.runOp({ op: 'leap', dist: 160, air: st >= 5 ? 0.6 : 0.35, r: 46, mul: 1.2, stun: 0.4 }, c2);
            if (st >= 5) { w.emit({ t: 'fin', s: 'dinoSkyLeap', dur: 0.6 }); onLand((x3, y3) => crater(w, x3, y3, 60, 2.4, ctx, { stun: 0.8 })); } });
        });
      };
    },
  },
  // 최상위 포식자: 포효에 발톱 자국 → 사냥 동안 본능이 저절로 할퀸다 → 포효의 턱이 둘레를 문다 → 거대한 턱 그림자가 가장 센 적을 문다
  apexPredator: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { fire(w, def, ctx); const p = w.player, L = w.enemiesNear(p.x, p.y, 90);
        for (const e of L) claw(w, e, ctx, 0, { bleed: 2 });
        if (st >= 3) { let cd = 0.8; w.handLive({ dur: def.do[1].dur, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 1.5; const e = nearest(w, p.x, p.y, 100); if (e) claw(w, e, ctx, 0.4, { bleed: 1 }); } }); }
        if (st >= 4) L.slice(0, 5).forEach((e, i) => w.cpLater(0.25 + i * 0.07, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'dinoBite', id: e.id, x: e.x, y: e.y, dur: 0.5 }); w.skillHit(e, H(0.6), ctx); }));
        if (st >= 5) w.cpLater(1.5, () => { const Q = w.enemiesNear(p.x, p.y, 170); if (!Q.length) return; const e = Q.reduce((a, b) => (b.hp > a.hp ? b : a));
          w.emit({ t: 'fin', s: 'dinoJaws', id: e.id, x: e.x, y: e.y, at: 0.5, dur: 1.1 });
          w.cpLater(0.5, () => { if (!AT(e)) return; w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.1 }); w.skillHit(e, H(2.8), ctx); w.applyStatus(e, 'bleed', 3); for (const o of w.enemiesNear(e.x, e.y, 30)) if (o !== e) w.skillHit(o, H(0.6), ctx); }); });
      };
    },
  },
  // 포식: 잇자국 · 출혈 → 뜯은 살점이 둘레로 → 한 번 더 문다 → 물고 휘둘러 등 뒤 땅에 메친다
  devour: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { const p = w.player, e = pick(w, ctx, 60); fire(w, def, ctx); if (!AT(e)) return;
        w.emit({ t: 'fin', s: 'dinoBite', id: e.id, x: e.x, y: e.y, big: true, dur: 0.6 }); w.applyStatus(e, 'bleed', 2);
        if (st >= 3) { const O = w.enemies.filter((o) => AT(o) && o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 100).slice(0, 2);
          for (const o of O) shoot(w, e.x, e.y - 8, Math.atan2(o.y - e.y, o.x - e.x), 260, Math.hypot(o.x - e.x, o.y - e.y) + 10, 'rock', (t) => { w.skillHit(t, H(0.4), ctx); w.applyStatus(t, 'bleed', 1); }, { hand: 'dinoMeat' }); }
        if (st >= 4) w.cpLater(0.35, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'dinoBite', id: e.id, x: e.x, y: e.y, big: true, dur: 0.6 }); w.skillHit(e, H(1.8), ctx); });
        if (st >= 5) w.cpLater(0.75, () => { if (!AT(e)) return; const dir = e.x >= p.x ? 1 : -1, g = w.groundPoint(p.x - dir * 36, p.y + 4);
          w.emit({ t: 'fin', s: 'dinoToss', id: e.id, x: e.x, y: e.y, x2: g.x, y2: g.y, at: 0.45, dur: 0.5 });
          w.cpLater(0.45, () => { if (!e.def.boss && AT(e)) { e.x = g.x; e.y = g.y; } w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.07 }); crack(w, g.x, g.y, 6, 34, 0, ctx);
            if (AT(e)) { w.skillHit(e, H(2), ctx); w.stunE(e, stunK(e, 0.8)); } for (const o of w.enemiesNear(g.x, g.y, 34)) if (o !== e) w.skillHit(o, H(1), ctx); }); });
      };
    },
  },
  // 대폭주: 달린 길에 발굽 자국이 깊게 팬다 → 멈춘 자리에서 흙이 쏟아진다 → 거수 그림자 둘이 곁에서 함께 달린다 → 달린 길이 차례로 무너져 바위가 솟는다
  stampede: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { const p = w.player, x0 = p.x, y0 = p.y, an = aim(w); fire(w, def, ctx);
        w.cpLater(0.2, () => { const x1 = p.x, y1 = p.y;
          w.emit({ t: 'fin', s: 'dinoHoofPath', x: x0, y: y0, x2: x1, y2: y1, dur: 2.2 }); w.cpLater(0.25, () => hitSeg(w, x0, y0, x1, y1, 14, (e) => w.skillHit(e, H(0.4), ctx)));
          if (st >= 3) w.cpLater(0.1, () => { w.emit({ t: 'fin', s: 'dinoDirtFan', x: x1, y: y1, ang: an, r: 74, dur: 0.9 }); for (const e of inCone(w, x1, y1, an, 74, 0.7)) w.skillHit(e, H(0.6), ctx); });
          if (st >= 4) for (const s of [-1, 1]) { const ox = -Math.sin(an) * 22 * s, oy = Math.cos(an) * 16 * s; herd(w, x0 + ox - Math.cos(an) * 30, y0 + oy - Math.sin(an) * 30, x1 + ox + Math.cos(an) * 40, y1 + oy + Math.sin(an) * 40, 1, 0.8, ctx, { run: 0.45 }); }
          if (st >= 5) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.floor(L / 28)); for (let i = 0; i <= n; i++) { const q = i / n; w.cpLater(0.6 + i * 0.09, () => rock(w, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, 0.6, ctx, { r: 22, stun: 0.3 })); }
            w.cpLater(0.7 + n * 0.09, () => { w.emit({ t: 'shake', v: 4 }); hitSeg(w, x0, y0, x1, y1, 20, (e) => w.skillHit(e, H(0.6), ctx)); }); }
        });
      };
    },
  },
  // 대멸종: 땅이 여덟 갈래로 운다 → 거대한 발이 1초마다 땅을 울린다 → 하늘에서 바위 셋 → 멸종의 운석
  extinction: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { fire(w, def, ctx); const p = w.player;
        crack(w, p.x, p.y, 8, 110, 0.6, ctx, { r: 100 });
        if (st >= 3) { let cd = 1; w.handLive({ dur: def.do[1].dur, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 1; crack(w, p.x, p.y + 2, 4, 30, 0.3, ctx, { r: 52, dust: 2 }); w.emit({ t: 'shake', v: 2 }); } }); }
        const spot = () => { const L = w.enemiesNear(p.x, p.y, 220); if (!L.length) return w.handAim(ctx, 200); let b = L[0], bn = -1; for (const e of L) { const n = w.enemiesNear(e.x, e.y, 50).length; if (n > bn) { bn = n; b = e; } } return { x: b.x, y: b.y }; };
        if (st >= 4) w.cpLater(0.5, () => { const c = spot(); for (let i = 0; i < 3; i++) { const an = seed(w) + i * TAU / 3; w.cpLater(i * 0.15, () => boulder(w, c.x + Math.cos(an) * 26, c.y + Math.sin(an) * 18, 34, 1.2, ctx)); } });
        if (st >= 5) w.cpLater(1.6, () => { const c = w.groundPoint(spot().x, spot().y); w.emit({ t: 'fin', s: 'dinoComet', x: c.x, y: c.y, at: 0.8, dur: 2.4 });
          w.cpLater(0.8, () => { w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.1 }); for (const e of w.enemiesNear(c.x, c.y, 80)) { w.skillHit(e, H(2.8), ctx); w.stunE(e, stunK(e, 1)); } }); });
      };
    },
  },
  // 돌격: 달리는 발밑이 깨진다 → 부딪힌 자리 앞으로 흙이 쏟아진다 → 둘레로 바위가 솟는다 → 흙의 해일이 적을 싣고 밀려간다
  rush: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { fire(w, def, ctx); const p = w.player, an = aim(w); let cd = 0;
        w.handLive({ dur: 2.5, tick: () => {
          if (p.rush) { if ((cd -= 1 / 60) > 0) return; cd = 0.12; crack(w, p.x, p.y + 3, 3, 14, 0.35, ctx, { r: 20, dust: 0 }); return; }
          const cx = p.x + p.aimX * 18, cy = p.y + p.aimY * 18;
          if (st >= 3) { w.emit({ t: 'fin', s: 'dinoDirtFan', x: p.x, y: p.y, ang: an, r: 70, dur: 0.9 }); for (const e of inCone(w, p.x, p.y, an, 70, 0.7)) w.skillHit(e, H(0.6), ctx); }
          if (st >= 4) for (let i = 0; i < 4; i++) { const a = an + Math.PI / 4 + i * TAU / 4; w.cpLater(0.1 + i * 0.07, () => rock(w, cx + Math.cos(a) * 26, cy + Math.sin(a) * 18, 0.7, ctx)); }
          if (st >= 5) w.cpLater(0.35, () => { const len = w.rayLen(cx, cy, an, 130), T = 0.7, got = new Set(); w.emit({ t: 'fin', s: 'dinoDirtWave', x: cx, y: cy, ang: an, len, run: T, dur: T + 0.6 });
            w.handLive({ dur: T, tick: (h) => { const d = len * h.age / T, fx = cx + Math.cos(an) * d, fy = cy + Math.sin(an) * d;
              for (const e of w.enemiesNear(fx, fy, 30)) { if (!e.def.boss) { e.kbx += Math.cos(an) * 30; e.kby += Math.sin(an) * 30; } if (!got.has(e)) { got.add(e); w.skillHit(e, H(2), ctx); } } } }); });
          return false; } });
      };
    },
  },
  // 꼬리 휘두르기: 흙덩이가 사방으로 튄다 → 되돌아 한 바퀴 더 → 꼬리로 앞을 내리찍어 땅이 갈라진다 → 꼬리가 땅을 크게 쓸어 흙 물결이 한 바퀴 돈다
  tailSwipe: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { fire(w, def, ctx); const p = w.player, an = aim(w);
        for (let i = 0; i < 6; i++) shoot(w, p.x, p.y - 2, i * TAU / 6 + seed(w), 240, 90, 'rock', (t) => w.skillHit(t, H(0.3), ctx), { hand: 'dinoClod' });
        if (st >= 3) w.cpLater(0.35, () => { w.motion('spin', 0.3); w.emit({ t: 'fin', s: 'dinoTailArc', x: p.x, y: p.y, r: 54, back: true, dur: 0.45 }); for (const e of w.enemiesNear(p.x, p.y, 54)) w.skillHit(e, { mul: 0.77, knock: 120 }, ctx); });
        if (st >= 4) w.cpLater(0.7, () => { const x = p.x + Math.cos(an) * 38, y = p.y + Math.sin(an) * 28; w.emit({ t: 'fin', s: 'dinoTailSlam', x, y, ang: an, dur: 0.6 }); w.emit({ t: 'shake', v: 3 });
          crack(w, x, y, 5, 36, 1, ctx, { r: 32, stun: 0.5 }); });
        if (st >= 5) w.cpLater(1.05, () => { const T = 0.6, R = 80, a0 = an + Math.PI; w.motion('spin', 0.5); w.emit({ t: 'fin', s: 'dinoSweep', x: p.x, y: p.y, r: R, a0, run: T, dur: T + 0.5 });
          for (const e of w.enemiesNear(p.x, p.y, R + 10)) { let da = (Math.atan2(e.y - p.y, e.x - p.x) - a0) % TAU; if (da < 0) da += TAU; const t = e; w.cpLater(T * da / TAU, () => { if (AT(t)) { w.skillHit(t, { mul: 1.6, knock: 200 }, ctx); } }); } });
      };
    },
  },
  // 덮치기: 발톱을 박는다 → 깔고 누른다 → 다음 먹잇감에게 또 덮친다 → 무리의 그림자 셋이 사방에서 함께 덮친다
  pounce: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { const p = w.player, e = pick(w, ctx, 140); fire(w, def, ctx); if (!AT(e)) return; let last = e;
        w.cpLater(0.18, () => claw(w, e, ctx, 0.35, { big: true }));
        if (st >= 3) { w.cpLater(0.2, () => { if (AT(e)) { w.stunE(e, stunK(e, 0.8)); w.emit({ t: 'fin', s: 'dinoPin', id: e.id, x: e.x, y: e.y, dur: 0.9 }); } });
          for (let k = 0; k < 4; k++) w.cpLater(0.3 + k * 0.18, () => { if (AT(e)) { w.skillHit(e, H(0.2), ctx); w.emit({ t: 'fin', s: 'dinoBleedOut', id: e.id, x: e.x, y: e.y, dur: 0.4 }); } }); }
        if (st >= 4) w.cpLater(1.05, () => { const o = nearest(w, p.x, p.y, 150, new Set([e])); if (!o) return; last = o; faceTo(w, o);
          w.runOp({ op: 'dash', dist: Math.max(0, Math.hypot(o.x - p.x, o.y - p.y) - o.r - 6), mul: 0.8, status: 'bleed', stacks: 1, stun: 0.3 }, { ...ctx, target: o }); w.motion('leap', 0.3); w.cpLater(0.18, () => claw(w, o, ctx, 0, { big: true })); });
        if (st >= 5) w.cpLater(1.5, () => { const t = AT(last) ? last : e; if (!AT(t)) return; w.emit({ t: 'fin', s: 'dinoRaptors', id: t.id, x: t.x, y: t.y, at: 0.4, dur: 1 });
          for (let i = 0; i < 3; i++) w.cpLater(0.4 + i * 0.06, () => { if (!AT(t)) return; claw(w, t, ctx, 0.85, { ang: i * 2.1, bleed: 1 }); if (i === 2) { w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.07 }); } }); });
      };
    },
  },
  // 지축 울림: 땅이 갈라진다 → 1초 뒤 여진 → 둘레로 바위가 솟는다 → 둘레 땅이 내려앉는다
  tremor: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { fire(w, def, ctx); const p = w.player, x = p.x, y = p.y;
        crack(w, x, y, 6, 80, 0.5, ctx);
        if (st >= 3) w.cpLater(1, () => { crack(w, x, y, 6, 60, 0.6, ctx, { r: 70 }); w.emit({ t: 'shake', v: 3 }); });
        if (st >= 4) for (let i = 0; i < 6; i++) { const a = seed(w) + i * TAU / 6; w.cpLater(0.2 + i * 0.06, () => rock(w, x + Math.cos(a) * 50, y + Math.sin(a) * 35, 0.7, ctx, { stun: 0.5 })); }
        if (st >= 5) w.cpLater(1.6, () => crater(w, x, y, 84, 1.6, ctx, { stun: 0.6 }));
      };
    },
  },
  // 광란의 발톱: 할퀼 때마다 피가 튄다 → 더 깊은 출혈 → 다섯째로 크게 내리 할퀸다 → 허공에 남은 발톱 자국이 한꺼번에 다시 긋는다
  frenzyClaws: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { fire(w, def, ctx); const p = w.player, cnt = new Map();
        def.do.forEach((op, i) => w.cpLater((op.delay || 0) + 0.02, () => { const an = aim(w); for (const e of inCone(w, p.x, p.y, an, 60, 1.0)) { cnt.set(e, (cnt.get(e) || 0) + 1);
          claw(w, e, ctx, 0.25, { ang: i % 2 ? 0.7 : -0.7, bleed: st >= 3 ? 1 : 0 }); if (st >= 5) w.emit({ t: 'fin', s: 'dinoScarHang', id: e.id, x: e.x, y: e.y, ang: i % 2 ? 0.7 : -0.7, i, at: 1.1 - (op.delay || 0), dur: 1.4 - (op.delay || 0) }); } }));
        if (st >= 4) w.cpLater(0.6, () => { const an = aim(w); w.motion('claw', 0.25); for (const e of inCone(w, p.x, p.y, an, 66, 1.1)) { claw(w, e, ctx, 1.2, { ang: Math.PI / 2, big: true }); cnt.set(e, (cnt.get(e) || 0) + 1); } });
        if (st >= 5) w.cpLater(1.12, () => { w.emit({ t: 'hitstop', v: 0.07 }); w.emit({ t: 'shake', v: 4 }); for (const [e, n] of cnt) if (AT(e)) { w.skillHit(e, H(Math.min(1.6, 0.4 * n)), ctx); w.applyStatus(e, 'bleed', 2); } });
      };
    },
  },
  // 바위 던지기: 부서져 흙덩이가 튄다 → 떨어진 바위가 앞으로 구른다 → 맞으면 튀어 다음 적에게 → 던진 앞쪽으로 바위가 쏟아진다
  boulderToss: {
    proj(w, pr, op, ctx, st) {
      if (pr.child) return; let bounced = false;
      if (st >= 4) { const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0(e, q); if (bounced) return; bounced = true; const o = nearest(w, e.x, e.y, 120, new Set([e])); if (!o) return;
        shoot(w, e.x, e.y - 6, Math.atan2(o.y - e.y, o.x - e.x), 240, Math.hypot(o.x - e.x, o.y - e.y) + 10, 'rock', (t) => { w.skillHit(t, H(0.8), ctx); w.emit({ t: 'fin', s: 'dinoCrack', x: t.x, y: t.y, n: 3, len: 14, dust: 1, dur: 0.3 }); }, { extra: { child: true } }); }; }
      const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); const an = Math.atan2(q.vy, q.vx), g = w.groundPoint(q.x, q.y + 2);
        for (let i = 0; i < 5; i++) shoot(w, g.x, g.y - 4, an + Math.PI + (i - 2) * 0.55 + (i % 2 ? 0.2 : 0), 200, 60, 'rock', (t) => w.skillHit(t, H(0.3), ctx), { hand: 'dinoClod', extra: { child: true } });
        if (st >= 3) { const len = w.rayLen(g.x, g.y, an, 90), T = 0.6, got = new Set(); w.emit({ t: 'fin', s: 'dinoRoll', x: g.x, y: g.y, ang: an, len, run: T, dur: T + 0.3 });
          w.handLive({ dur: T, tick: (h) => { const d = len * h.age / T; for (const e of w.enemiesNear(g.x + Math.cos(an) * d, g.y + Math.sin(an) * d, 16)) if (!got.has(e)) { got.add(e); w.skillHit(e, H(0.6), ctx); } } }); }
        if (st >= 5) for (let i = 0; i < 6; i++) { const a = an + (i % 3 - 1) * 0.45, d = 30 + Math.floor(i / 3) * 34 + (i % 2) * 8; w.cpLater(0.2 + i * 0.12, () => boulder(w, g.x + Math.cos(a) * d, g.y + Math.sin(a) * d * 0.8, 28, 0.6, ctx)); } };
    },
  },
  // 몰이 포효: 포효에 땅이 갈라진다 → 남겨 둔 하나 발밑에서 바위 → 달아나는 적을 발굽이 짓밟는다 → 거수 무리가 내 뒤에서 달려 나간다
  herdRoar: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { const p = w.player, an = aim(w), one = nearest(w, p.x, p.y, 110), L = w.enemiesNear(p.x, p.y, 110).filter((e) => e !== one); fire(w, def, ctx);
        crack(w, p.x, p.y, 6, 70, 0.4, ctx);
        if (st >= 3 && AT(one)) w.cpLater(0.3, () => { if (AT(one)) rock(w, one.x, one.y, 1, ctx, { r: 20, stun: 1, hold: 1 }); });
        if (st >= 4) for (const e of L) for (let k = 0; k < 3; k++) w.cpLater(0.5 + k * 0.4, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'dinoHoof', x: e.x, y: e.y, ang: Math.atan2(e.y - p.y, e.x - p.x), stomp: true, dur: 1.2 }); w.skillHit(e, H(0.3), ctx); });
        if (st >= 5) w.cpLater(0.6, () => { const x0 = p.x - Math.cos(an) * 50, y0 = p.y - Math.sin(an) * 50, len = w.rayLen(p.x, p.y, an, 200); herd(w, x0, y0, p.x + Math.cos(an) * len, p.y + Math.sin(an) * len, 3, 1.4, ctx, { run: 0.7, stun: 0.4 }); w.emit({ t: 'shake', v: 4 }); });
      };
    },
  },
  // 박치기: 단단한 이마(피해 +20%) → 박은 자리가 터진다 → 날아간 적이 떨어진 자리에 바위가 솟는다 → 날아간 적을 쫓아 두 번 더 들이받는다
  headbutt: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { const p = w.player, e = pick(w, ctx, 70); ctx.bonus *= 1.2; fire(w, def, ctx); if (!AT(e)) return;
        w.emit({ t: 'fin', s: 'dinoBrow', id: e.id, x: e.x, y: e.y, ang: aim(w), dur: 0.5 });
        if (st >= 3) crack(w, e.x, e.y, 4, 30, 0.6, ctx, { r: 34 });
        if (st >= 4) { let lx = e.x, ly = e.y, still = 0; w.handLive({ dur: 1.2, tick: (h) => { if (!AT(e)) return false; const v = Math.hypot(e.x - lx, e.y - ly); lx = e.x; ly = e.y; if (h.age < 0.15 || v > 0.6) { still = 0; return; } if (++still < 3) return; rock(w, e.x, e.y, 0.8, ctx, { r: 26 }); return false; } }); }
        if (st >= 5) for (let k = 0; k < 2; k++) w.cpLater(0.55 + k * 0.45, () => { if (!AT(e)) return; faceTo(w, e); w.runOp({ op: 'dash', dist: Math.max(0, Math.hypot(e.x - p.x, e.y - p.y) - e.r - 6), mul: 0 }, ctx); w.motion('headbutt', 0.3);
          w.cpLater(0.18, () => { if (!AT(e)) return; const a = Math.atan2(e.y - p.y, e.x - p.x); w.emit({ t: 'fin', s: 'dinoBrow', id: e.id, x: e.x, y: e.y, ang: a, big: true, dur: 0.5 }); w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.06 });
            w.skillHit(e, H(1), ctx); if (!e.def.boss) { e.kbx += Math.cos(a) * 300; e.kby += Math.sin(a) * 300; } w.stunE(e, stunK(e, 0.4)); }); });
      };
    },
  },
  // 물어 흔들기: 물 때마다 피가 튄다 → 물린 몸을 휘둘러 곁의 적을 친다 → 발밑에 피웅덩이 → 끝에 땅에 내리꽂는다
  maul: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { const e = pick(w, ctx, 60); fire(w, def, ctx); if (!AT(e)) return;
        let cd = 0, k = 0; w.handLive({ dur: 1.9, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.3; k++; if (!AT(e)) return false;
          w.emit({ t: 'fin', s: 'dinoBite', id: e.id, x: e.x, y: e.y, shake: true, dur: 0.4 }); w.skillHit(e, H(0.2), ctx);
          if (st >= 3 && k % 2 === 0) { w.emit({ t: 'fin', s: 'dinoThrash', id: e.id, x: e.x, y: e.y, side: k % 4 ? 1 : -1, dur: 0.4 }); for (const o of w.enemiesNear(e.x, e.y, 44)) if (o !== e) { w.skillHit(o, H(0.3), ctx); if (!o.def.boss) { const a = Math.atan2(o.y - e.y, o.x - e.x); o.kbx += Math.cos(a) * 120; o.kby += Math.sin(a) * 120; } } } } });
        if (st >= 4) { const x = e.x, y = e.y; w.emit({ t: 'fin', s: 'dinoPool', x, y: y + 2, r: 40, dur: 4 }); let pc = 0.3; w.handLive({ dur: 4, tick: () => { if ((pc -= 1 / 60) > 0) return; pc = 0.5; for (const o of w.enemiesNear(x, y, 40)) { w.skillHit(o, H(0.2), ctx); w.applyStatus(o, 'bleed', 1); } } }); }
        if (st >= 5) w.cpLater(2, () => { if (AT(e)) crater(w, e.x, e.y, 40, 2, ctx, { stun: 0.6 }); });
      };
    },
  },
};
