// 기사 스킬 핵 단계 (손으로 · 2026-12-16 사용자: 스킬마다 그 스킬답게 · 단계는 진화해도 된다)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · proj(w, pr, op, ctx, st) · 그림은 render/hand/knightfx.js
// 재료: 금빛 · 방패 · 대검 · 칼자국 · 갈라진 땅 · 하늘 조각 (빛기둥 · 맨 고리 없음)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const pullTo = (e, x, y, cap = 300, k = 6) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const pushFrom = (e, x, y, v) => { if (!AT(e) || e.def.boss) return; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * v * m; e.kby += dy / l * v * m; };
const lift = (e, T, H) => { if (!AT(e) || e.def.boss) return; e.flyT = e.flyMax = T; e.flyH = H; };
const seed = (w) => (w.t * 7.3) % 9;
const ang0 = (w) => Math.atan2(w.player.aimY, w.player.aimX);
const inCone = (e, x, y, a, len, half) => { const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy); if (d > len + e.r) return false; if (d < e.r + 8) return true; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.abs(da) <= half; };
const segHitOnce = (w, got, x1, y1, x2, y2, wd, fn) => hitSeg(w, x1, y1, x2, y2, wd, (e) => { if (!got.has(e)) { got.add(e); fn(e); } });
// 금빛 칼 한 자루가 날아가 꽂힌다 (그림 kFlyBlade)
function flyBlade(w, x, y, e, op, ctx, mul, stun = 0) {
  if (!AT(e)) return; const d = Math.hypot(e.x - x, e.y - 6 - y), ft = Math.max(0.08, d / 460);
  w.emit({ t: 'fin', s: 'kFlyBlade', pal: 'gold', x, y, id: e.id, x2: e.x, y2: e.y - 6, ft, dur: ft + 0.35 });
  w.cpLater(ft, () => { if (AT(e)) { w.skillHit(e, op, ctx, mul); if (stun) w.stunE(e, stunK(e, stun)); } });
}
// 하늘에서 빛 칼이 내리꽂힌다 (그림 kSwordDrop · at 초 뒤 닿는다)
function swordDrop(w, x, y, at, op, ctx, mul, r = 20, o = {}) {
  w.emit({ t: 'fin', s: 'kSwordDrop', pal: 'gold', x, y, at, big: o.big, id: o.id, dur: at + (o.stay || 1.2) });
  w.cpLater(at, () => { const X = o.id != null ? (w.enemies.find((q) => q.id === o.id && AT(q))?.x ?? x) : x, Y = o.id != null ? (w.enemies.find((q) => q.id === o.id && AT(q))?.y ?? y) : y; for (const e of w.enemiesNear(X, Y, r)) { w.skillHit(e, op, ctx, mul); if (o.stun) w.stunE(e, stunK(e, o.stun)); } });
}
// 앞으로 밀려가는 초승달 (빛 물결 · 칼바람) — 한 적에 한 번
function crescentRun(w, x, y, a, len, speed, wd, op, ctx, mul, o = {}) {
  const T = len / speed, got = new Set();
  w.emit({ t: 'fin', s: 'kCrescent', pal: o.pal || 'gold', x, y, a, len, speed, wd, big: o.big, dur: T + 0.25 });
  w.handLive({ dur: T, tick: (q) => { const d = speed * q.age, cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d * 0.8, nx = -Math.sin(a), ny = Math.cos(a) * 0.8;
    if (w.solid(cx, cy)) return false;
    segHitOnce(w, got, cx - nx * wd, cy - ny * wd, cx + nx * wd, cy + ny * wd, 8, (e) => { w.skillHit(e, op, ctx, mul); if (o.knock) pushFrom(e, x, y, o.knock); }); } });
}

export const HAND_KNIGHT = {
  // 버티기 자세: 대검을 땅에 꽂는다 → 맞으면 금빛 칼이 되갚는다 → 끝에 모은 힘으로 내리벤다 → 방패 넷이 돌며 지키다 사방으로 날아가 꽂힌다
  steadfast: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, T = op.dur, s0 = seed(w);
        w.runOp(op, ctx);
        if (st >= 2) { w.emit({ t: 'fin', s: 'kPlant', pal: 'gold', x: p.x, y: p.y, dir: p.dir || 1, dur: T }); w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(p.x, p.y, 56)) { w.skillHit(e, { mul: 0.6 }, ctx); pushFrom(e, p.x, p.y, 180); } }
        if (st >= 3) { let s1 = p.stored || 0, cd = 0; w.handLive({ dur: T, tick: () => { cd -= 1 / 60; const s = p.stored || 0; if (s > s1 + 0.5 && cd <= 0) { cd = 0.4; const e = nearest(w, p.x, p.y, 170); if (e) flyBlade(w, p.x, p.y - 12, e, { mul: 0.5 }, ctx, 1); } s1 = s; if (!p.buffs.steadfast) return false; } }); }
        if (st >= 4) w.cpLater(T, () => { const a = ang0(w), L = st >= 5 ? 110 : 90; w.emit({ t: 'fin', s: 'kCleave', pal: 'gold', x: p.x, y: p.y, a, len: L, seed: s0, dur: 1.4 }); w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.05 }); w.motion('overhead', 0.35);
          for (const e of w.enemies) if (AT(e) && inCone(e, p.x, p.y, a, L, 0.75)) { w.skillHit(e, { mul: 1.6 }, ctx); pushFrom(e, p.x, p.y, 200); } });
        if (st >= 5) { // 방패 넷이 둘레를 돌며 다가오는 적을 밀어낸다 → 끝에 사방으로 날아가 꽂힌다
          const a0 = s0, Rr = 30, hop = { mul: 0.3 }, last = new Map();
          w.emit({ t: 'fin', s: 'kShieldOrbit', pal: 'gold', a0, r: Rr, n: 4, dur: T });
          w.handLive({ dur: T, tick: (o) => { for (let i = 0; i < 4; i++) { const an = a0 + o.age * 2.4 + i * TAU / 4, sx = p.x + Math.cos(an) * Rr, sy = p.y + Math.sin(an) * Rr * 0.6;
            for (const e of w.enemiesNear(sx, sy, 14)) { const t0 = last.get(e.id) ?? -9; if (w.t - t0 < 0.5) continue; last.set(e.id, w.t); w.skillHit(e, hop, ctx); pushFrom(e, p.x, p.y, 240); w.emit({ t: 'fin', s: 'kClang', pal: 'gold', x: sx, y: sy - 6, dur: 0.3 }); } } } });
          w.cpLater(T, () => { for (let i = 0; i < 4; i++) { const an = a0 + T * 2.4 + i * TAU / 4, sx = p.x + Math.cos(an) * Rr, sy = p.y + Math.sin(an) * Rr * 0.6, e = nearest(w, sx, sy, 140);
            const tx = e ? e.x : p.x + Math.cos(an) * 100, ty = e ? e.y : p.y + Math.sin(an) * 70, ft = 0.22;
            w.emit({ t: 'fin', s: 'kShieldFly', pal: 'gold', x: sx, y: sy - 8, x2: tx, y2: ty, ft, dur: ft + 1.1 });
            w.cpLater(ft, () => { for (const q of w.enemiesNear(tx, ty, 24)) { w.skillHit(q, { mul: 1.2 }, ctx); w.stunE(q, stunK(q, 0.6)); } }); } w.emit({ t: 'shake', v: 4 }); });
        }
      };
    },
  },
  // 철벽: 방패를 드는 순간 문장이 번쩍 밀어낸다 → 막을 때마다 쇠 가시 → 앞에 쇠 방패벽이 서서 탄을 막는다 → 끝에 방패벽을 밀고 달려 벽에 박는다
  ironWall: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, T = op.dur;
        w.runOp(op, ctx);
        if (st >= 2) { const a = ang0(w); w.emit({ t: 'fin', s: 'kCrestFlash', pal: 'gold', x: p.x + Math.cos(a) * 14, y: p.y - 8 + Math.sin(a) * 10, a, dur: 0.6 });
          for (const e of w.enemies) if (AT(e) && inCone(e, p.x, p.y, a, 64, 0.8)) { w.skillHit(e, { mul: 0.5 }, ctx); pushFrom(e, p.x, p.y, 220); } }
        const B = p.buffs.ironWall; if (!B) return;
        if (st >= 3) { let cd = 0; B.onBlock = (att) => { if (w.t - cd < 0.4) return; cd = w.t; const a = ang0(w); w.emit({ t: 'fin', s: 'kIronSpikes', pal: 'metal', x: p.x, y: p.y, a, dur: 0.7 });
          for (const e of w.enemies) if (AT(e) && inCone(e, p.x, p.y, a, 58, 0.6)) { w.skillHit(e, { mul: 0.7 }, ctx); w.stunE(e, stunK(e, 0.4)); } }; }
        if (st >= 4) { // 앞에 서는 쇠 방패벽: 앞에서 오는 적 탄이 사라지고 · 닿은 적은 밀려난다
          w.emit({ t: 'fin', s: 'kShieldWall', pal: 'metal', dur: T });
          const last = new Map();
          w.handLive({ dur: T, tick: () => { if (!p.buffs.ironWall) return false; const ax = p.aimX, ay = p.aimY, cx = p.x + ax * 18, cy = p.y + ay * 14, nx = -ay, ny = ax;
            for (const pr of w.projs) if (pr.owner === 'e' && pr.life > 0 && Math.abs((pr.x - cx) * ax + (pr.y - cy) * ay) < 8 && Math.abs((pr.x - cx) * nx + (pr.y - cy) * ny) < 24) { pr.life = 0; w.emit({ t: 'fin', s: 'kClang', pal: 'metal', x: pr.x, y: pr.y, dur: 0.3 }); }
            hitSeg(w, cx - nx * 22, cy - ny * 22, cx + nx * 22, cy + ny * 22, 6, (e) => { const t0 = last.get(e.id) ?? -9; if (w.t - t0 < 0.5) return; last.set(e.id, w.t); w.skillHit(e, { mul: 0.3 }, ctx); pushFrom(e, p.x, p.y, 200); }); } });
        }
        if (st >= 5) w.cpLater(T, () => { // 철벽 돌격
          const a = ang0(w), ux = Math.cos(a), uy = Math.sin(a), D = 120, Tm = 0.3; let d = D; while (d > 0 && w.blocked(p.x + ux * d, p.y + uy * d, 5)) d -= 6;
          const carried = new Set(); p.dashT = Tm; p.dvx = ux * d / Tm; p.dvy = uy * d / Tm; p.invuln = Math.max(p.invuln, Tm + 0.1); w.motion('bash', Tm + 0.1);
          w.emit({ t: 'fin', s: 'kWallCharge', pal: 'metal', a, dur: Tm + 0.2 }); w.emit({ t: 'fin', s: 'dirtTrail', pal: 'earth', x: p.x, y: p.y, a, len: d, dur: 1.2 });
          w.handLive({ dur: Tm, tick: () => { for (const e of w.enemies) if (AT(e) && !e.def.boss && Math.hypot(e.x - (p.x + ux * 20), e.y - (p.y + uy * 16)) < e.r + 16) carried.add(e);
            for (const e of carried) if (AT(e)) { e.x = p.x + ux * (e.r + 18); e.y = p.y + uy * (e.r + 14); } } });
          w.cpLater(Tm, () => { w.emit({ t: 'shake', v: 6 }); for (const e of w.enemies) if (AT(e) && (carried.has(e) || inCone(e, p.x, p.y, a, 48, 0.7))) { w.skillHit(e, { mul: 2 }, ctx); w.stunE(e, stunK(e, 0.6)); e.kbx += ux * 300; e.kby += uy * 300; w.handFling(e, ux, uy, { mul: 1 }, ctx, { wall: 0.8 }); } });
        });
      };
    },
  },
  // 성스러운 일격: 빛 물결이 앞으로 → 되후려친다 → 맞은 자리에 문장이 새겨져 터진다 → 하늘에서 거대한 빛 방패가 떨어져 박힌다
  holyStrike: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, a = ang0(w);
        const before = new Set(w.enemies.filter((e) => AT(e) && inCone(e, p.x, p.y, a, op.range, op.angle / 2)));
        w.runOp(op, ctx);
        if (st >= 2) crescentRun(w, p.x + Math.cos(a) * 20, p.y + Math.sin(a) * 16, a, 110, 380, 24, op, ctx, 0.28, { knock: 160 });
        if (st >= 3) w.cpLater(0.28, () => { w.motion('bash', 0.3); w.runOp({ ...op, mul: op.mul * 0.5, knock: 160 }, ctx); });
        if (st >= 4 && st < 5) for (const e of [...before].slice(0, 5)) { w.emit({ t: 'fin', s: 'kSigil', pal: 'gold', id: e.id, x: e.x, y: e.y, at: 1, dur: 1.5 }); w.cpLater(1, () => { if (!AT(e)) return; for (const q of w.enemiesNear(e.x, e.y, 30)) { w.skillHit(q, op, ctx, 0.39); w.stunE(q, stunK(q, 0.5)); } }); }
        if (st >= 5) { // 하늘의 방패: 앞에 떨어져 박히고 2.5초 서서 적 탄을 막는다
          const x = p.x + Math.cos(a) * 56, y = p.y + Math.sin(a) * 42, F = 0.4, S = 2.5;
          w.emit({ t: 'fin', s: 'kGreatShield', pal: 'gold', x, y, at: F, dur: F + S + 0.4 });
          w.cpLater(F, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const e of w.enemiesNear(x, y, 72)) { w.skillHit(e, op, ctx, 1.22); w.stunE(e, stunK(e, 0.8)); pushFrom(e, x, y, 260); }
            w.handLive({ dur: S, tick: () => { for (const pr of w.projs) if (pr.owner === 'e' && pr.life > 0 && Math.hypot(pr.x - x, pr.y - (y - 10)) < 26) { pr.life = 0; w.emit({ t: 'fin', s: 'kClang', pal: 'gold', x: pr.x, y: pr.y, dur: 0.3 }); } } }); });
        }
      };
    },
  },
  // 돌진 베기: 칼자국 길이 늦게 베인다 → 끝에서 돌아 벤다 → 다음 적에게 한 번 더 꺾어 달린다 → 세 번 꺾고 지나간 선 전체가 한꺼번에 베인다
  dashSlash: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, pts = [[p.x, p.y]];
        w.runOp(op, ctx);
        const turns = st >= 5 ? 3 : st >= 4 ? 1 : 0, sub = { ...op, mul: op.mul * 0.5, chargeDist: 0 };
        const after = (fn) => w.cpLater(0.2, fn);
        const trail = (x1, y1, x2, y2) => { if (st < 2) return; const s0 = seed(w); w.emit({ t: 'fin', s: 'kSlashTrail', pal: 'gold', x: x1, y: y1, x2, y2, at: 0.35, seed: s0, dur: 1.1 }); w.cpLater(0.35, () => hitSeg(w, x1, y1, x2, y2, 12, (e) => w.skillHit(e, op, ctx, 0.36))); };
        const spinCut = () => { if (st < 3) return; w.emit({ t: 'spin', x: p.x, y: p.y, r: 56, type: 'phys', ang: ang0(w), dir: 1, heavy: false, follow: true }); w.motion('spin', 0.25); for (const e of w.enemiesNear(p.x, p.y, 56)) w.skillHit(e, op, ctx, st === 4 ? 1.2 : st >= 5 ? 0.9 : 0.5); };
        let k = 0;
        const step = () => {
          pts.push([p.x, p.y]); const [x1, y1] = pts[pts.length - 2]; trail(x1, y1, p.x, p.y);
          if (k >= turns) { spinCut(); if (st >= 5) finish(); return; }
          k++;
          let e = null, bd = 150; for (const q of w.enemies) { if (!AT(q)) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d > 34 && d < bd) { bd = d; e = q; } }
          if (!e) { spinCut(); if (st >= 5) finish(); return; }
          const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1; p.aimX = dx / l; p.aimY = dy / l; w.faceTo(e.x, e.y);
          w.runOp({ ...sub, dist: Math.min(150, l + 24) }, { ...ctx, auto: false }); w.motion('dashSlash', 0.2);
          after(step);
        };
        const finish = () => { if (pts.length < 2) return; const P = pts.map((q) => [q[0], q[1]]);
          w.emit({ t: 'fin', s: 'kZigzag', pal: 'gold', pts: P, at: 0.35, dur: 1.3 });
          w.cpLater(0.35, () => { const got = new Set(); for (let i = 1; i < P.length; i++) segHitOnce(w, got, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], 16, (e) => { w.skillHit(e, op, ctx, 1.43); w.stunE(e, stunK(e, 0.6)); }); w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.08 }); }); };
        after(step);
      };
    },
  },
  // 칼날 폭풍: 도는 칼에서 칼바람이 튄다 → 둘레를 빨아들인다 → 한 바퀴 더 → 마지막에 대검을 던져 날아갔다 돌아온다
  bladeStorm: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player;
        w.runOp(st >= 4 ? { ...op, n: op.n + 1 } : op, ctx);
        const N = st >= 4 ? op.n + 1 : op.n, used = new Set();
        ctx.onSpin = (i, cx, cy, last) => {
          if (st >= 2) { const e = nearest(w, cx, cy, 170, used.size > 3 ? null : used) || nearest(w, cx, cy, 170); if (e) { used.add(e); const a = Math.atan2(e.y - cy, e.x - cx); crescentRun(w, cx + Math.cos(a) * 20, cy + Math.sin(a) * 14, a, Math.min(150, Math.hypot(e.x - cx, e.y - cy) + 30), 420, 12, { mul: 1 }, ctx, 0.3, { pal: 'metal' }); } }
          if (st >= 3) { w.emit({ t: 'fin', s: 'kInward', pal: 'metal', x: cx, y: cy, r: 100, dur: 0.3 }); for (const e of w.enemiesNear(cx, cy, 100)) if (Math.hypot(e.x - cx, e.y - cy) > 30) pullTo(e, cx, cy, 200, 4); }
          if (st >= 5 && last) { // 대검을 던진다: 빙글빙글 돌며 150 날아갔다 나에게 돌아온다
            const a = ang0(w), x0 = p.x, y0 = p.y, ux = Math.cos(a), uy = Math.sin(a), L = Math.max(30, w.rayLen(x0, y0, a, 150)), T = 1.2, lastHit = new Map();
            const at = (age) => { const k = age / T; if (k < 0.5) { const d = L * (1 - (1 - k * 2) ** 2); return [x0 + ux * d, y0 + uy * d * 0.8]; } const fx = x0 + ux * L, fy = y0 + uy * L * 0.8, q = ((k - 0.5) * 2) ** 2; return [fx + (p.x - fx) * q, fy + (p.y - fy) * q]; };
            w.emit({ t: 'fin', s: 'kThrownSword', pal: 'metal', x0, y0, a, L, T, dur: T });
            w.handLive({ dur: T, tick: (o) => { const [x, y] = at(o.age); for (const e of w.enemiesNear(x, y, 22)) { const t0 = lastHit.get(e.id) ?? -9; if (w.t - t0 < 0.2) continue; lastHit.set(e.id, w.t); w.skillHit(e, { mul: 1 }, ctx, 0.6); } } });
          }
        };
        void N;
      };
    },
  },
  // 천붕참: 참격 자리가 깊게 갈라져 남는다 → 선을 따라 빛 칼이 차례로 꽂힌다 → 끝에서 가로로 한 번 더 → 하늘이 깨져 조각이 쏟아진다
  skyfall: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, x1 = p.x, y1 = p.y, a = ang0(w), ux = Math.cos(a), uy = Math.sin(a), len = w.rayLen(x1, y1, a, op.len), x2 = x1 + ux * len, y2 = y1 + uy * len, D = op.delay;
        w.runOp(op, ctx);
        const sop = { mul: op.mul, scaleRes: op.scaleRes };
        if (st >= 2) w.cpLater(D, () => { w.emit({ t: 'fin', s: 'kRift', pal: 'gold', x: x1, y: y1, x2, y2, seed: seed(w), dur: 3.2 }); const last = new Map();
          w.handLive({ dur: 3, tick: () => hitSeg(w, x1, y1, x2, y2, 10, (e) => { e.st.slowZ = Math.max(e.st.slowZ || 0, 0.2); const t0 = last.get(e.id) ?? -9; if (w.t - t0 >= 0.5) { last.set(e.id, w.t); w.skillHit(e, sop, ctx, 0.03); } }) }); });
        if (st >= 3 && st < 5) for (let i = 0; i < 5; i++) { const k = (i + 0.7) / 5.4; swordDrop(w, x1 + ux * len * k, y1 + uy * len * k, D + 0.25 + i * 0.1, sop, ctx, 0.12, 20); }
        if (st >= 4) w.cpLater(D + 0.45, () => { const b = a + Math.PI / 2, cx = x1 + ux * len * 0.8, cy = y1 + uy * len * 0.8, l1 = w.rayLen(cx, cy, b, 70), l2 = w.rayLen(cx, cy, b + Math.PI, 70);
          const ax = cx + Math.cos(b) * l1, ay = cy + Math.sin(b) * l1, bx = cx - Math.cos(b) * l2, by = cy - Math.sin(b) * l2;
          w.emit({ t: 'skillLine', x1: ax, y1: ay, x2: bx, y2: by, w: 34, elem: ctx.elem, fx: 'skyfall', ult: true }); w.emit({ t: 'shake', v: 5 });
          hitSeg(w, ax, ay, bx, by, 17, (e) => w.skillHit(e, sop, ctx, 0.3)); });
        if (st >= 5) { // 하늘이 깨진다: 참격선 위로 금이 가고 큰 조각 여섯이 선을 따라 떨어진다
          const F = D + 0.75;
          w.emit({ t: 'fin', s: 'kSkyShatter', pal: 'gold', x: x1, y: y1, x2, y2, at: F, n: 6, dur: F + 1.6 });
          for (let i = 0; i < 6; i++) { const k = (i + 0.5) / 6, x = x1 + ux * len * k, y = y1 + uy * len * k, t = F + i * 0.08;
            w.cpLater(t, () => { for (const e of w.enemiesNear(x, y, 30)) { w.skillHit(e, sop, ctx, 0.24); w.stunE(e, stunK(e, 1)); } if (i % 2 === 0) w.emit({ t: 'shake', v: 6 }); }); }
          w.cpLater(F + 0.5, () => w.emit({ t: 'hitstop', v: 0.06 }));
        }
      };
    },
  },
  // 받아치기: 막은 적에게 검기가 날아간다 → 아무것도 안 오면 끝에 앞을 벤다 → 세 번까지 이어 받아친다 → 받아치는 순간 칼 여덟이 솟았다 바깥으로 넘어진다
  riposte: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player; let n = 0, hit = false;
        const onParry = (att) => {
          hit = true; n++;
          if (st >= 2 && att && AT(att)) flyBlade(w, p.x, p.y - 12, att, { mul: 1 }, ctx, 1);
          if (st >= 5) { const a0 = seed(w); w.emit({ t: 'fin', s: 'kSwordRing', pal: 'gold', x: p.x, y: p.y, a0, n: 8, r: 34, len: 56, dur: 1.4 }); w.emit({ t: 'shake', v: 6 });
            w.cpLater(0.35, () => { for (const e of w.enemiesNear(p.x, p.y, 92)) { w.skillHit(e, { mul: 1.6 }, ctx); pushFrom(e, p.x, p.y, 220); } }); }
          if (st >= 4 && n < 3) { p.parryT = op.dur; p.parry = { mul: op.mul, r: op.r, gain: op.gain, stun: op.stun, onParry }; w.emit({ t: 'parryStance', x: p.x, y: p.y, dur: op.dur }); }
        };
        w.runOp({ ...op, onParry }, ctx);
        if (st >= 3) { w.emit({ t: 'fin', s: 'kGuardBlade', pal: 'gold', dur: op.dur });
          w.cpLater(op.dur, () => { if (hit) return; const a = ang0(w); w.motion('sweep', 0.25); w.emit({ t: 'fin', s: 'kCleave', pal: 'gold', x: p.x, y: p.y, a, len: 64, small: 1, seed: seed(w), dur: 0.8 });
            for (const e of w.enemies) if (AT(e) && inCone(e, p.x, p.y, a, 64, 0.9)) w.skillHit(e, { mul: 1.2 }, ctx); }); }
      };
    },
  },
  // 십자 베기: 엇갈린 자리에 십자 자국이 남아 터진다 → 대각으로 한 번 더 → 남은 대각까지 X 를 긋고 피가 난다 → 여덟 갈래 별을 긋고 별 전체가 터진다
  crossCut: {
    cast(w, ctx, def, opt, st) {
      const [op0, op1] = def.do;
      ctx.handFire = () => {
        const p = w.player, a = ang0(w), x0 = p.x, y0 = p.y;
        w.runOp(op0, ctx); w.runOp(op1, ctx);
        const cx = x0 + Math.cos(a) * 44, cy = y0 + Math.sin(a) * 34;
        const diag = (b, t, mul, bleedN) => w.cpLater(t, () => { const L = 56, ax = cx + Math.cos(b) * L, ay = cy + Math.sin(b) * L * 0.8, bx = cx - Math.cos(b) * L, by = cy - Math.sin(b) * L * 0.8;
          w.motion(t * 10 % 2 < 1 ? 'sweep' : 'overhead', 0.18); w.emit({ t: 'fin', s: 'kCut', pal: 'metal', x1: ax, y1: ay, x2: bx, y2: by, dur: 0.6 });
          hitSeg(w, ax, ay, bx, by, 14, (e) => { w.skillHit(e, op1, ctx, mul); if (bleedN) w.applyStatus(e, 'bleed', bleedN); }); });
        if (st >= 2 && st < 5) { w.emit({ t: 'fin', s: 'kCrossMark', pal: 'gold', x: cx, y: cy, a, at: 0.8, dur: 1.2 }); w.cpLater(0.8, () => { for (const e of w.enemiesNear(cx, cy, 34)) w.skillHit(e, op1, ctx, 0.44); }); }
        if (st >= 3 && st < 5) diag(a + 0.8, 0.36, 0.5, st >= 4 ? 2 : 0);
        if (st >= 4 && st < 5) diag(a - 0.8, 0.5, 0.5, 2);
        if (st >= 5) { // 여덟 갈래 별: 네 번 엇갈려 긋고 별 전체가 터진다
          for (let i = 0; i < 4; i++) diag(a + Math.PI / 4 + i * Math.PI / 4, 0.32 + i * 0.12, 0.4, 1);
          w.emit({ t: 'fin', s: 'kStarCut', pal: 'gold', x: cx, y: cy, a, at: 1.15, dur: 1.9 });
          w.cpLater(1.15, () => { for (const e of w.enemiesNear(cx, cy, 64)) { w.skillHit(e, op1, ctx, 1.5); w.applyStatus(e, 'bleed', 2); w.stunE(e, stunK(e, 0.6)); } w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.07 }); });
        }
      };
    },
  },
  // 방패 돌진: 앞의 적을 방패에 싣고 간다 → 끝에 앞으로 날려 벽에 박는다 → 멈추며 방패로 땅을 찍는다 → 금빛 기사 넷이 양옆에서 함께 달린다
  shieldCharge: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, a = ang0(w), ux = Math.cos(a), uy = Math.sin(a), x0 = p.x, y0 = p.y;
        const carried = new Set();
        w.runOp(op, ctx);
        const T = 0.18;
        if (st >= 2) { w.emit({ t: 'fin', s: 'dirtTrail', pal: 'earth', x: x0, y: y0, a, len: op.dist, dur: 1.2 });
          w.handLive({ dur: T, tick: () => { for (const e of w.enemies) if (AT(e) && !e.def.boss && Math.hypot(e.x - (p.x + ux * 18), e.y - (p.y + uy * 14)) < e.r + 14) carried.add(e); for (const e of carried) if (AT(e)) { e.x = p.x + ux * (e.r + 14); e.y = p.y + uy * (e.r + 10); } } });
          w.cpLater(T + 0.02, () => { for (const e of carried) { w.stunE(e, stunK(e, 1.3)); if (st >= 3) { e.kbx = ux * 340; e.kby = uy * 340; w.handFling(e, ux, uy, op, ctx, { wall: 0.75, bowl: 0.5 }); } } }); }
        if (st >= 4) w.cpLater(T + 0.05, () => { w.motion('bash', 0.3); const s0 = seed(w); w.emit({ t: 'fin', s: 'kShieldQuake', pal: 'gold', x: p.x + ux * 12, y: p.y + uy * 9, a, len: 70, seed: s0, dur: 1.3 }); w.emit({ t: 'shake', v: 5 });
          for (const e of w.enemies) if (AT(e) && inCone(e, p.x, p.y, a, 74, 0.7)) w.skillHit(e, op, ctx, 0.5); });
        if (st >= 5) { // 기사단 돌격: 양옆으로 금빛 기사 넷이 같이 달린다 (폭 90 의 띠)
          const L = op.dist, nx = -uy, ny = ux;
          w.emit({ t: 'fin', s: 'kRiders', pal: 'gold', x: x0, y: y0, a, len: L + 20, dur: 0.75 });
          w.cpLater(0.12, () => { const got = new Set(carried); for (const s of [-1, 1]) for (const o of [22, 44]) segHitOnce(w, got, x0 + nx * o * s, y0 + ny * o * s * 0.8, x0 + nx * o * s + ux * (L + 20), y0 + (ny * o * s + uy * (L + 20)) * 0.8, 14, (e) => { w.skillHit(e, op, ctx, 1); e.kbx += ux * 200; e.kby += uy * 200; w.stunE(e, stunK(e, 0.6)); }); w.emit({ t: 'shake', v: 5 }); });
        }
      };
    },
  },
  // 방패 강타: 둘레 땅이 울린다 → 맞은 적이 날아가 부딪힌다 → 방패를 던져 곁의 적 셋에게 튕긴다 → 뛰어올라 방패를 땅에 꽂아 둘레를 띄운다
  shieldBash: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player;
        const e0 = ctx.target && AT(ctx.target) && Math.hypot(ctx.target.x - p.x, ctx.target.y - p.y) < op.range + 40 ? ctx.target : w.nearestEnemy(op.range);
        w.runOp(op, ctx);
        const leap = () => { // 대지의 방패: 뛰어올라 방패를 꽂으면 둘레가 떠오르고 문장 모양 금이 새겨진다 (곁에 적이 없어도)
          const F = 0.45; p.hop = { t: 0, dur: F, x0: p.x, y0: p.y, x1: p.x, y1: p.y, h: 28 }; w.motion('leap', F); w.emit({ t: 'fin', s: 'kLeapShield', pal: 'gold', x: p.x, y: p.y, at: F, dur: F + 1.6 });
          w.cpLater(F, () => { w.emit({ t: 'fin', s: 'kCrestSlam', pal: 'gold', x: p.x, y: p.y, r: 82, big: 1, seed: seed(w), dur: 1.8 }); w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.07 });
            for (const e of w.enemiesNear(p.x, p.y, 84)) { w.skillHit(e, op, ctx, 0.61); w.stunE(e, stunK(e, 1)); lift(e, 0.55, 20); } });
        };
        if (!e0) { if (st >= 5) leap(); return; }
        const x = e0.x, y = e0.y, a = Math.atan2(y - p.y, x - p.x), ux = Math.cos(a), uy = Math.sin(a);
        if (st >= 2 && st < 5) { w.emit({ t: 'fin', s: 'kCrestSlam', pal: 'gold', x, y, r: 44, seed: seed(w), dur: 1.3 }); for (const e of w.enemiesNear(x, y, 46)) if (e !== e0) { w.skillHit(e, op, ctx, 0.11); w.stunE(e, stunK(e, 0.5)); } }
        if (st >= 3 && !e0.def.boss) w.cpLater(0.02, () => w.handFling(e0, ux, uy, op, ctx, { wall: 0.33, bowl: 0.22 }));
        if (st >= 4) w.cpLater(0.3, () => { // 방패를 던져 튕긴다
          const chain = [], used = new Set([e0]); let cx = p.x, cy = p.y; for (let i = 0; i < 3; i++) { const e = nearest(w, i ? cx : x, i ? cy : y, 140, used) || (i === 0 && AT(e0) ? e0 : null); if (!e) break; used.add(e); chain.push(e); cx = e.x; cy = e.y; }
          if (!chain.length) return; let t = 0, px0 = p.x, py0 = p.y - 8; const legs = [];
          for (const e of chain) { const d = Math.hypot(e.x - px0, e.y - py0), ft = Math.max(0.08, d / 420); legs.push({ x: px0, y: py0, x2: e.x, y2: e.y - 6, t, ft }); const tt = t + ft; w.cpLater(tt, () => { if (AT(e)) { w.skillHit(e, op, ctx, 0.2); w.stunE(e, stunK(e, 0.4)); } }); t = tt; px0 = e.x; py0 = e.y - 6; }
          const back = Math.max(0.1, Math.hypot(p.x - px0, p.y - py0) / 420); legs.push({ x: px0, y: py0, x2: null, y2: null, t, ft: back });
          w.emit({ t: 'fin', s: 'kShieldBounce', pal: 'gold', legs, dur: t + back + 0.05 }); });
        if (st >= 5) leap();
      };
    },
  },
  // 연속베기: 마지막 회전이 검기를 날린다 → 한 바퀴 더 → 도는 자리에 잔상이 남아 한 번 더 돈다 → 끝에 팽이처럼 돌며 앞으로 미끄러져 나간다
  comboSlash: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, N = st >= 3 ? op.n + 1 : op.n;
        w.runOp(st >= 3 ? { ...op, n: N } : op, ctx);
        ctx.onSpin = (i, cx, cy, last) => {
          if (st >= 4) { const gx = cx, gy = cy, an = ang0(w) + i * 2.1; w.emit({ t: 'fin', s: 'kGhostSpin', pal: 'metal', x: gx, y: gy, dir: p.dir || 1, dur: 0.6 }); w.cpLater(0.3, () => { w.emit({ t: 'spin', x: gx, y: gy, r: op.r * 0.9, type: 'phys', ang: an, dir: i % 2 ? 1 : -1, heavy: false, follow: false }); for (const e of w.enemiesNear(gx, gy, op.r)) w.skillHit(e, { mul: 1 }, ctx, 0.4); }); }
          if (!last) return;
          if (st >= 2) { const a = ang0(w); crescentRun(w, cx + Math.cos(a) * 18, cy + Math.sin(a) * 14, a, 130, 360, 20, { mul: 1 }, ctx, 0.6, { pal: 'metal', big: 1 }); }
          if (st >= 5) w.cpLater(0.12, () => { // 팽이 돌파
            const a = ang0(w), ux = Math.cos(a), uy = Math.sin(a), T = 0.5, sp = 140 / T; let k = 0;
            w.handLive({ dur: T, tick: (o) => { if (!w.blocked(p.x + ux * 8, p.y + uy * 8, 5)) w.move(p, ux * sp / 60, uy * sp / 60); if (o.age >= k * 0.1) { k++; w.motion('spin', 0.12); w.emit({ t: 'spin', x: p.x, y: p.y, r: 50, type: 'phys', ang: o.age * 20, dir: 1, heavy: k === 5, follow: true }); for (const e of w.enemiesNear(p.x, p.y, 52)) { w.skillHit(e, { mul: 1 }, ctx, 0.5); pushFrom(e, p.x - ux * 30, p.y - uy * 30, 60); } } } });
            w.emit({ t: 'fin', s: 'dirtTrail', pal: 'earth', x: p.x, y: p.y, a, len: 140, dur: 1.2 }); });
        };
      };
    },
  },
  // 도발: 위압(저주) → 6초 동안 맞으면 칼빛으로 되갚는다 → 둘레를 내 앞으로 끌어당긴다 → 결투장(말뚝 울타리 · 안의 적은 못 나가고 내가 주는 피해 +20%)
  provoke: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, list = w.enemiesNear(p.x, p.y, op.r);
        w.runOp(op, ctx);
        if (st >= 2) for (const e of list) { w.applyStatus(e, 'curse', 5); w.emit({ t: 'fin', s: 'kAwe', pal: 'gold', id: e.id, dur: 1.2 }); }
        if (st >= 3) { let hp0 = p.hp, cd = 0; w.handLive({ dur: op.dur, tick: () => { cd -= 1 / 60; if (p.hp < hp0 - 0.5 && cd <= 0) { cd = 0.5; const e = nearest(w, p.x, p.y, 120); if (e) { const a = Math.atan2(e.y - p.y, e.x - p.x); w.emit({ t: 'fin', s: 'kCut', pal: 'gold', x1: p.x + Math.cos(a) * 8, y1: p.y - 6, x2: e.x + Math.cos(a) * 10, y2: e.y - 6, dur: 0.5 }); w.skillHit(e, { mul: 0.6 }, ctx); } } hp0 = p.hp; } }); }
        if (st >= 4) { const fx = p.x + p.aimX * 26, fy = p.y + p.aimY * 20; w.emit({ t: 'fin', s: 'kChains', pal: 'gold', x: p.x, y: p.y - 8, ids: list.slice(0, 8).map((e) => e.id), dur: 0.5 });
          for (const e of list) { pullTo(e, fx, fy, 320, 7); w.cpLater(0.35, () => { if (AT(e)) { w.skillHit(e, { mul: 0.4 }, ctx); w.stunE(e, stunK(e, 0.5)); } }); } }
        if (st >= 5) { // 결투장
          const cx = p.x, cy = p.y, Rr = 140, T = op.dur, n = 10;
          w.emit({ t: 'fin', s: 'kDuelRing', pal: 'gold', x: cx, y: cy, r: Rr, n, dur: T });
          w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 5 }); for (let i = 0; i < n; i++) { const an = i * TAU / n, sx = cx + Math.cos(an) * Rr, sy = cy + Math.sin(an) * Rr * 0.62; for (const e of w.enemiesNear(sx, sy, 24)) w.skillHit(e, { mul: 0.6 }, ctx); } });
          const inside = new Set(w.enemiesNear(cx, cy, Rr - 6));
          w.handLive({ dur: T, tick: () => {
            for (const e of inside) { if (!AT(e)) continue; const dx = e.x - cx, dy = (e.y - cy) / 0.62, d = Math.hypot(dx, dy); if (d > Rr - 8) { const k = (Rr - 8) / d; e.x = cx + dx * k; e.y = cy + dy * k * 0.62; e.kbx *= -0.3; e.kby *= -0.3; } }
            const pd = Math.hypot(p.x - cx, (p.y - cy) / 0.62); if (pd < Rr) p.buffs.duelRing = { t: 0.1, max: 0.1, mods: { dmgMul: 1.2 } }; } });
        }
      };
    },
  },
  // 심판: 맞은 적 위로 빛 칼이 뒤따른다 → 바깥 고리에 칼 여섯 → 빛 사슬로 가운데에 끌어모은다 → 최후의 심판(거대한 빛의 대검이 천천히 내려와 꽂혀 남는다)
  judgement: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), D = op.delay;
        if (st >= 5) {
          const F = 0.9, Rr = 110;
          w.emit({ t: 'fin', s: 'kGreatSword', pal: 'gold', x: c.x, y: c.y, at: F, stay: 3, r: Rr, dur: F + 3.4 });
          w.cpLater(F, () => { w.emit({ t: 'shake', v: 9 }); w.emit({ t: 'hitstop', v: 0.08 }); for (const e of w.enemiesNear(c.x, c.y, Rr)) { w.skillHit(e, op, ctx, 1.5); w.stunE(e, stunK(e, 1)); pushFrom(e, c.x, c.y, 160); }
            const last = new Map(); w.handLive({ dur: 3, tick: (o) => { if (((o.age * 2) | 0) === ((o.age * 2 - 1 / 30) | 0)) return; for (const e of w.enemiesNear(c.x, c.y, 90)) { const t0 = last.get(e.id) ?? -9; if (w.t - t0 < 0.45) continue; last.set(e.id, w.t); w.skillHit(e, op, ctx, 0.12); } } }); });
          return;
        }
        const list = w.enemiesNear(c.x, c.y, op.r + 6);
        w.runOp(op, { ...ctx, auto: true, point: c, target: null });
        if (st >= 2) for (const e of list.slice(0, 5)) swordDrop(w, e.x, e.y, D + 1, op, ctx, 0.17, 18, { id: e.id });
        if (st >= 3) for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, x = c.x + Math.cos(an) * 80, y = c.y + Math.sin(an) * 80 * 0.62; swordDrop(w, x, y, D + 0.6 + i * 0.05, op, ctx, 0.17, 24); }
        if (st >= 4) w.cpLater(D + 0.1, () => { const ls = w.enemiesNear(c.x, c.y, 120); w.emit({ t: 'fin', s: 'kChains', pal: 'gold', x: c.x, y: c.y - 4, ids: ls.slice(0, 8).map((e) => e.id), dur: 0.6 }); for (const e of ls) { pullTo(e, c.x, c.y, 320, 7); w.stunE(e, stunK(e, 1.5)); } });
      };
    },
  },
  // 불굴: 처음 위험할 때 빛이 되살린다 → 받은 피해가 쌓이면 빛 파동 → 금빛 갑주(보호막) → 수호 거인(내 뒤에 솟은 금빛 거대 기사가 대검을 휘두른다)
  undying: {
    cast(w, ctx, def, opt, st) {
      const ops = def.do, aop = ops[0], bop = ops[1];
      ctx.handFire = () => {
        const p = w.player, T = bop.dur;
        for (const op of ops) w.runOp(op, ctx);
        if (st >= 2) { let used = false; w.handLive({ dur: T, tick: () => { if (!used && p.hp < w.d.maxHp * 0.3) { used = true; w.heal(w.d.maxHp * 0.2, 'support'); w.emit({ t: 'fin', s: 'kRevive', pal: 'gold', dur: 0.9 }); } } }); }
        if (st >= 3) { let hp0 = p.hp, acc = 0; w.handLive({ dur: T, tick: () => { if (p.hp < hp0) acc += hp0 - p.hp; hp0 = p.hp; if (acc >= w.d.maxHp * 0.15) { acc = 0; w.emit({ t: 'fin', s: 'kPulse', pal: 'gold', x: p.x, y: p.y, r: 80, dur: 0.6 }); for (const e of w.enemiesNear(p.x, p.y, 80)) { w.skillHit(e, aop, ctx, 0.27); pushFrom(e, p.x, p.y, 180); } } } }); }
        if (st >= 4) { w.handShield(0.2); w.emit({ t: 'fin', s: 'kGoldArmor', pal: 'gold', dur: T }); }
        if (st >= 5) {
          w.emit({ t: 'fin', s: 'kGiantKnight', pal: 'gold', at: 0.35, end: T, dur: T + 0.6 });
          w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const e of w.enemiesNear(p.x, p.y, 120)) { w.skillHit(e, aop, ctx, 1.09); pushFrom(e, p.x, p.y, 260); } });
          w.cpLater(T - 0.05, () => { const a = ang0(w), x = p.x + Math.cos(a) * 40, y = p.y + Math.sin(a) * 30; w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'fin', s: 'kCleave', pal: 'gold', x: p.x, y: p.y, a, len: 110, seed: seed(w), dur: 1.3 }); for (const e of w.enemiesNear(x, y, 70)) { w.skillHit(e, aop, ctx, 0.73); w.stunE(e, stunK(e, 1)); } });
        }
      };
    },
  },
  // 검기 날리기: 지나간 땅에 칼자국 → 끝에서 돌아온다 → 세 갈래 → 세로로 선 거대한 검기가 적을 밀어붙이며 나아가다 터진다
  swordWave: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, a = ang0(w);
        if (st >= 5) { // 대지를 가르는 검기
          const x0 = p.x + Math.cos(a) * 14, y0 = p.y + Math.sin(a) * 10, sp = 170, L = Math.max(40, w.rayLen(x0, y0, a, 260)), T = L / sp, ux = Math.cos(a), uy = Math.sin(a), last = new Map();
          w.emit({ t: 'fin', s: 'kBigWave', pal: 'gold', x: x0, y: y0, a, len: L, speed: sp, seed: seed(w), dur: T + 0.9 });
          w.handLive({ dur: T, tick: (o) => { const d = sp * o.age, cx = x0 + ux * d, cy = y0 + uy * d * 0.8, nx = -uy, ny = ux * 0.8;
            hitSeg(w, cx - nx * 30, cy - ny * 30, cx + nx * 30, cy + ny * 30, 10, (e) => { if (!e.def.boss) { const s = (e.x - cx) * ux + (e.y - cy) * uy; if (s < 14) { e.x += ux * (14 - s); e.y += uy * (14 - s) * 0.8; } } const t0 = last.get(e.id) ?? -9; if (w.t - t0 < 0.15) return; last.set(e.id, w.t); w.skillHit(e, op, ctx, 0.33); }); } });
          w.cpLater(T, () => { const cx = x0 + ux * L, cy = y0 + uy * L * 0.8; w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const e of w.enemiesNear(cx, cy, 64)) { w.skillHit(e, op, ctx, 1.1); w.stunE(e, stunK(e, 0.8)); pushFrom(e, cx, cy, 240); } });
          return;
        }
        const shots = st >= 4 ? [0, -0.3, 0.3] : [0];
        for (const da of shots) {
          if (da) { const ax = p.aimX, ay = p.aimY, c = Math.cos(da), s = Math.sin(da); p.aimX = ax * c - ay * s; p.aimY = ax * s + ay * c; w.runOp({ ...op, mul: op.mul * 0.5 }, ctx); p.aimX = ax; p.aimY = ay; }
          else w.runOp(op, ctx);
          const pr = w.projs[w.projs.length - 1]; if (!pr || pr.skind !== 'wave') continue;
          pr.hand = 'kWave'; pr.hst = st;
          if (st >= 2 && !da) { const x1 = pr.x, y1 = pr.y, an = Math.atan2(pr.vy, pr.vx), L = w.rayLen(x1, y1, an, op.range), x2 = x1 + Math.cos(an) * L, y2 = y1 + Math.sin(an) * L, T = L / op.speed;
            w.emit({ t: 'fin', s: 'kSlashTrail', pal: 'gold', x: x1, y: y1, x2, y2, grow: T, at: T + 0.3, seed: seed(w), dur: T + 1 });
            w.cpLater(T + 0.3, () => hitSeg(w, x1, y1, x2, y2, 12, (e) => w.skillHit(e, op, ctx, 0.22))); }
          if (st >= 3) { const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q);
            const back = { ...q, vx: 0, vy: 0, life: 3, maxLife: 3, hit: new Set(), ended: false, onEnd: null, pierce: 99, hand: 'kWave', hst: st, back: true };
            back.skillHit = (e) => w.skillHit(e, op, ctx, da ? 0.17 : 0.33);
            back.onFly = (b) => { const dx = p.x - b.x, dy = p.y - 6 - b.y, l = Math.hypot(dx, dy); if (l < 14) { b.life = 0; return; } b.vx = dx / l * 340; b.vy = dy / l * 340; };
            w.projs.push(back); }; }
        }
      };
    },
  },
  // 파쇄 일격: 돌 조각이 앞으로 튄다 → 맞은 적이 떠올랐다 떨어진다 → 여진 → 땅을 뒤엎는다(앞의 땅을 큰 돌판으로 떠올려 앞으로 엎는다)
  crushBlow: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, a = ang0(w), x = p.x + Math.cos(a) * op.dist, y = p.y + Math.sin(a) * op.dist * 0.8, s0 = seed(w);
        const list = w.enemiesNear(x, y, op.r);
        w.runOp(op, ctx);
        if (st >= 2) for (let i = 0; i < 6; i++) { const b = a + (i - 2.5) * 0.28, d = 50 + (i % 3) * 16, gx = x + Math.cos(b) * d, gy = y + Math.sin(b) * d * 0.7, ft = 0.3 + (i % 2) * 0.06;
          w.emit({ t: 'fin', s: 'rockArc', pal: 'earth', x, y: y - 4, x2: gx, y2: gy, ft, dur: ft + 0.6 }); w.cpLater(ft, () => { for (const e of w.enemiesNear(gx, gy, 16)) w.skillHit(e, op, ctx, 0.09); }); }
        if (st >= 3) for (const e of list) { lift(e, 0.5, 18); w.cpLater(0.5, () => { if (AT(e)) { w.skillHit(e, op, ctx, 0.11); w.emit({ t: 'fin', s: 'kDust', pal: 'earth', x: e.x, y: e.y, dur: 0.6 }); } }); }
        if (st >= 4 && st < 5) w.cpLater(0.5, () => { w.emit({ t: 'fin', s: 'kAftershock', pal: 'earth', x, y, r: 72, seed: s0, dur: 1.2 }); w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(x, y, 72)) w.skillHit(e, op, ctx, 0.21); });
        if (st >= 5) { // 땅 뒤엎기
          const F = 0.5, L = 110, bx = p.x + Math.cos(a) * 40, by = p.y + Math.sin(a) * 30;
          w.emit({ t: 'fin', s: 'kSlabFlip', pal: 'earth', x: bx, y: by, a, len: L, at: F, seed: s0, dur: F + 1.6 });
          w.cpLater(0.15, () => { for (const e of w.enemiesNear(bx, by, 26)) { lift(e, 0.35, 14); w.skillHit(e, op, ctx, 0.2); } });
          w.cpLater(F, () => { w.emit({ t: 'shake', v: 9 }); w.emit({ t: 'hitstop', v: 0.07 }); for (const e of w.enemies) if (AT(e) && inCone(e, p.x, p.y, a, L + 20, 0.7)) { w.skillHit(e, op, ctx, 0.93); w.stunE(e, stunK(e, 1)); e.armorBreak = Math.min(5, (e.armorBreak || 0) + 2); e.armorBreakT = 6; } });
        }
      };
    },
  },
};
