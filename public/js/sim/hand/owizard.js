// 마법사 독창 스킬 핵 단계 (손으로 · data/skillstage/orig_wizard.js) — 원래 독창 동작(origrun)은 그대로 돌리고 그 위에 얹는다
// 그림은 render/hand/owizardfx.js (fin owz…). 독창 동작이 맞힌 적을 알려면 ctx.owz(e) — skillHit 을 한 번만 감싼다
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

// 독창 동작이 ctx 로 맞힐 때마다 ctx.owz(e) 를 부른다 (내가 더하는 피해는 X 로 · 다시 부르지 않는다)
function hook(w) {
  const P = Object.getPrototypeOf(w); if (P.__owzHook) return; P.__owzHook = true;
  const f = P.skillHit;
  P.skillHit = function (e, op, ctx, m) { const r = f.call(this, e, op, ctx, m); if (ctx?.owz && !ctx.owzIn) { ctx.owzIn = 1; try { ctx.owz(e); } finally { ctx.owzIn = 0; } } return r; };
}
const X = (w, op, ctx) => (e, m) => { if (!AT(e)) return; ctx.owzIn = 1; try { w.skillHit(e, op, ctx, m); } finally { ctx.owzIn = 0; } };
const pullTo = (e, x, y, cap = 200, k = 6) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const pushFrom = (e, x, y, v) => { if (!AT(e) || e.def.boss) return; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * v * m; e.kby += dy / l * v * m; };
const seed = (w) => (w.t * 7.3) % 9;
const fin = (w, s, o) => w.emit({ t: 'fin', s, ...o });
// 날아가 떨어지는 것 하나 (그림 s · ft 뒤에 (x2, y2) 둘레 r 을 친다)
function lob(w, s, pal, x, y, x2, y2, ft, r, hit, o = {}) {
  const q = w.groundPoint(x2, y2);
  fin(w, s, { pal, x, y, x2: q.x, y2: q.y, ft, dur: ft + (o.stay || 0.3), ...o });
  w.cpLater(ft, () => { for (const e of w.enemiesNear(q.x, q.y, r)) hit(e); o.land?.(q); });
  return q;
}
// 밟으면 맞는 자리 (불씨 · 먹 · 쇳물)
function patch(w, x, y, r, dur, every, hit) { const last = new Map(); w.handLive({ dur, tick: () => { for (const e of w.enemiesNear(x, y, r)) { const t0 = last.get(e.id) ?? -9; if (w.t - t0 >= every) { last.set(e.id, w.t); hit(e); } } } }); }

export const HAND_OWIZARD = {
  // 환영 분신: 벤 자리에 그림자 금이 터진다 → 환영이 적을 홀려 끌어온다 → 반대편에 둘째 환영 → 환영 여섯이 한 적을 꿰뚫는다
  o_decoy: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => {
        const p = w.player, dx = p.x, dy = p.y;
        if (st >= 2) ctx.owz = (e) => { const id = e.id; w.cpLater(0.45, () => { const q = w.enemies.find((o) => o.id === id); if (!AT(q)) return; fin(w, 'owzGash', { pal: 'shadow', x: q.x, y: q.y - 6, ang: seed(w), dur: 0.45 }); x(q, 0.4); }); };
        w.runOp(op, ctx);
        if (st >= 3) for (let k = 0; k < 5; k++) w.cpLater(0.3 + k * 0.5, () => { const L = w.enemiesNear(dx, dy, 110); for (const e of L) { pullTo(e, dx, dy, 130, 4); } if (L.length) fin(w, 'owzLure', { pal: 'shadow', x: dx, y: dy, ids: L.slice(0, 5).map((e) => e.id), dur: 0.45 }); });
        if (st >= 4) { // 둘째 환영: 내가 빠진 쪽의 반대편
          let bx = dx * 2 - p.x, by = dy * 2 - p.y; if (w.blocked(bx, by, 5)) { bx = dx; by = dy + 30; }
          fin(w, 'owzPhantom', { pal: 'shadow', x: bx, y: by, dir: -(p.dir || 1), dur: 2.6 });
          for (let k = 0; k < 5; k++) w.cpLater(0.25 + k * 0.5, () => { const e = nearest(w, bx, by, 80); if (!e) return; w.emit({ t: 'danceCut', x: e.x, y: e.y, ang: Math.atan2(e.y - by, e.x - bx) }); fin(w, 'owzGash', { pal: 'shadow', x: e.x, y: e.y - 6, ang: Math.atan2(e.y - by, e.x - bx) + 1.6, dur: 0.4 }); x(e, 0.7); });
        }
        if (st >= 5) w.cpLater(2.55, () => { // 환영 포위
          const e = nearest(w, dx, dy, 140); if (!e) return;
          fin(w, 'owzSiege', { pal: 'shadow', x: e.x, y: e.y, id: e.id, seed: seed(w), at: 0.35, dur: 0.9 });
          w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.05 }); if (AT(e)) { x(e, 3); w.stunE(e, stunK(e, 0.6)); for (const o of w.enemiesNear(e.x, e.y, 34)) if (o !== e) x(o, 1.2); } });
        });
      };
    },
  },
  // 자리 바꾸기 장난: 바꾼 길에 불씨가 남는다 → 바뀐 적에게 도화선 → 한 번 더 바꾼다 → 지나온 자리마다 폭죽 줄
  o_swap: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => {
        const p = w.player, ox = p.x, oy = p.y;
        const t = AT(ctx.target) && Math.hypot(ctx.target.x - p.x, ctx.target.y - p.y) < op.range + 30 ? ctx.target : nearest(w, p.x, p.y, op.range);
        w.runOp(op, ctx);
        if (!t || (p.x === ox && p.y === oy)) return;
        const pts = [[ox, oy], [p.x, p.y]];
        if (st >= 2) { fin(w, 'owzEmberRoad', { pal: 'fire', x: ox, y: oy, x2: p.x, y2: p.y, seed: seed(w), dur: 2.4 }); const ax = ox, ay = oy, bx = p.x, by = p.y; for (let k = 1; k <= 6; k++) w.cpLater(k * 0.4, () => hitSeg(w, ax, ay, bx, by, 10, (e) => x(e, 0.15))); }
        if (st >= 3) { fin(w, 'owzFuse', { pal: 'fire', id: t.id, x: t.x, y: t.y, dur: 1.2 }); w.cpLater(1.2, () => { if (!AT(t)) return; fin(w, 'owzCracker', { pal: 'fire', x: t.x, y: t.y - 8, seed: seed(w), dur: 0.6 }); x(t, 0.7); for (const o of w.enemiesNear(t.x, t.y, 32)) if (o !== t) x(o, 0.4); }); }
        if (st >= 4) w.cpLater(0.8, () => { // 한 번 더: 다른 적과
          const e2 = w.enemies.filter((e) => AT(e) && e !== t && !e.def.boss).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
          if (!e2 || Math.hypot(e2.x - p.x, e2.y - p.y) > op.range) return;
          const px0 = p.x, py0 = p.y, ex = e2.x, ey = e2.y; if (w.blocked(ex, ey, 5)) return;
          p.x = ex; p.y = ey; e2.x = px0; e2.y = py0; e2.kbx = 0; e2.kby = 0; p.invuln = Math.max(p.invuln, 0.25);
          w.emit({ t: 'blink', x1: px0, y1: py0, x2: ex, y2: ey }); w.emit({ t: 'blink', x1: ex, y1: ey, x2: px0, y2: py0 }); pts.push([ex, ey]);
          w.cpLater(0.25, () => { fin(w, 'owzCracker', { pal: 'fire', x: px0, y: py0 - 6, seed: seed(w), dur: 0.6 }); for (const o of w.enemiesNear(px0, py0, 36)) x(o, 0.9); });
        });
        if (st >= 5) w.cpLater(1.25, () => { // 폭죽 줄: 지나온 자리를 잇는 붉은 폭죽이 차례로 터진다
          const P = pts.slice(); fin(w, 'owzCrackerString', { pal: 'fire', pts: P, seed: seed(w), dur: 1.6 });
          const n = 7; for (let i = 0; i < n; i++) w.cpLater(0.2 + i * 0.12, () => { const k = i / (n - 1) * (P.length - 1), j = Math.min(P.length - 2, Math.floor(k)), f = k - j, qx = P[j][0] + (P[j + 1][0] - P[j][0]) * f, qy = P[j][1] + (P[j + 1][1] - P[j][1]) * f; for (const e of w.enemiesNear(qx, qy, 26)) x(e, 0.5); if (i === n - 1) { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(qx, qy, 48)) x(e, 1.2); } });
        });
      };
    },
  },
  // 역린의 불길: 터질 때마다 불붙은 비늘이 튄다 → 비늘이 몸에 박혀 받는 피해 -20% → 끝에 용의 숨 → 비늘 소나기
  o_scaleRage: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => {
        const p = w.player; w.runOp(op, ctx);
        if (st >= 3) { p.buffs.owzScale = { t: 4.2, max: 4.2, mods: { dmgTakenMul: 0.8 }, name: '비늘 갑옷', color: '#ff7a30' }; fin(w, 'owzScaleMail', { pal: 'fire', dur: 4.2 }); }
        if (st >= 2) for (let k = 0; k < 4; k++) w.cpLater(1 + k, () => { const s0 = seed(w) + k * 1.3; for (let i = 0; i < 3; i++) { const a = s0 + i * TAU / 3, d = 60 + i * 12; lob(w, 'owzScale', 'fire', p.x, p.y - 10, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.8, 0.4, 22, (e) => { x(e, 0.3); w.applyStatus(e, 'burn', st >= 3 ? 2 : 1); }, { spin: i, dur: 0.9, stay: 0.5 }); } });
        if (st >= 4) w.cpLater(4.15, () => { // 용의 숨: 바라보는 쪽으로 불혀가 길게 뻗는다
          const a = Math.atan2(p.aimY, p.aimX), L = w.rayLen(p.x, p.y, a, 120), mz = w.muzzle ? w.muzzle(a) : { x: p.x, y: p.y - 8 };
          fin(w, 'owzBreath', { pal: 'fire', x: mz.x, y: mz.y, ang: a, len: L, seed: seed(w), dur: 0.8 });
          for (let k = 0; k < 3; k++) w.cpLater(0.1 + k * 0.18, () => hitSeg(w, p.x, p.y, p.x + Math.cos(a) * L, p.y + Math.sin(a) * L, 16, (e) => x(e, 0.55)));
        });
        if (st >= 5) w.cpLater(4.7, () => { // 비늘 소나기: 하늘로 솟은 비늘이 둘레로 쏟아진다
          w.emit({ t: 'shake', v: 3 }); const s0 = seed(w);
          for (let i = 0; i < 14; i++) { const a = s0 + i * 2.4, d = 20 + (i * 37 % 80), gx = p.x + Math.cos(a) * d, gy = p.y + Math.sin(a) * d * 0.75, ft = 0.45 + (i % 5) * 0.09;
            lob(w, 'owzScaleRain', 'fire', gx, gy - 140, gx, gy, ft, 22, (e) => x(e, 0.75), { spin: i, dur: ft + 0.9, stay: 0.9 }); }
        });
      };
    },
  },
  // 깨지는 잔영: 깨진 잔영이 그림자 칼로 날아간다 → 칼이 박힌 자리에 먹물 → 그림자 막 → 남은 잔영이 거울 조각으로 한 적에게 쏟아진다
  o_blurGuard: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => {
        const p = w.player; w.runOp(op, ctx); const g = p.origGuard; let seen = 0;
        if (st >= 4) w.handShield(0.08);
        const knife = (from) => { const e = nearest(w, from.x, from.y, 160); if (!e) return; const ft = Math.hypot(e.x - from.x, e.y - from.y) / 380 + 0.06;
          lob(w, 'owzShadeKnife', 'shadow', from.x, from.y - 10, e.x, e.y, ft, 14, (o) => x(o, 0.5), { stay: 0.2, land: (q) => { if (st >= 3) { fin(w, 'owzInkBlot', { pal: 'ink', x: q.x, y: q.y, r: 22, seed: seed(w) + q.x, dur: 2.2 }); patch(w, q.x, q.y, 22, 2.2, 0.5, (o) => { o.st.slowZ = Math.max(o.st.slowZ || 0, 0.4); x(o, 0.2); }); } } }); };
        if (st >= 2 && g) w.handLive({ dur: op.dur + 0.1, tick: () => { while (seen < Math.min(3, g.n)) { seen++; knife({ x: p.x, y: p.y }); } } });
        w.cpLater(op.dur + 0.05, () => {
          const left = 3 - Math.min(3, seen);
          if (st >= 5 && left > 0) { const e = nearest(w, p.x, p.y, 170); if (e) { fin(w, 'owzMirrorShards', { pal: 'shadow', x: e.x, y: e.y, id: e.id, n: left * 4, seed: seed(w), at: 0.45, dur: 0.9 }); w.cpLater(0.45, () => { if (AT(e)) { x(e, 2 * left); w.emit({ t: 'shake', v: 3 }); } for (const o of w.enemiesNear(e.x, e.y, 30)) if (o !== e) x(o, 0.6 * left); }); return; } }
          if (st >= 2) for (let i = 0; i < left; i++) w.cpLater(i * 0.08, () => knife({ x: p.x + (i - 1) * 10, y: p.y }));
        });
      };
    },
  },
  // 세 번의 날갯짓: 날갯짓마다 깃털이 칼처럼 날아간다 → 깃털이 얼어 박힌다 → 내리치는 넷째 날갯짓 → 큰 날개 둘이 앞을 가위처럼 닫는다
  o_wingBeats: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => {
        const p = w.player; w.runOp(op, ctx); const R = [60, 90, 120];
        if (st >= 2) for (let i = 0; i < 3; i++) w.cpLater(0.35 * i + 0.05, () => { const a = Math.atan2(p.aimY, p.aimX);
          for (let j = -1; j <= 1; j++) { const b = a + j * (0.5 - i * 0.14), d = R[i] * 1.05; lob(w, 'owzFeather', 'ice', p.x, p.y - 10, p.x + Math.cos(b) * d, p.y + Math.sin(b) * d, 0.22, 16, (e) => { x(e, 0.4); if (st >= 3 && AT(e) && (e.st.slowZ || 0) >= 2 && !e.owzFz) { e.owzFz = 1; w.stunE(e, stunK(e, 0.8)); x(e, 0.3); fin(w, 'owzFrostPin', { pal: 'ice', x: e.x, y: e.y, dur: 0.9 }); } }, { frost: st >= 3, stay: st >= 3 ? 2 : 0.3, dur: 0.22 + (st >= 3 ? 2 : 0.3) }); } });
        if (st >= 3) w.cpLater(3, () => { for (const e of w.enemies) e.owzFz = 0; });
        if (st >= 4) w.cpLater(1.1, () => { const a = Math.atan2(p.aimY, p.aimX), d = Math.min(100, w.rayLen(p.x, p.y, a, 100)), c = w.groundPoint(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d);
          fin(w, 'owzDownbeat', { pal: 'wind', x: c.x, y: c.y, r: 50, seed: seed(w), at: 0.2, dur: 0.8 });
          w.cpLater(0.2, () => { w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(c.x, c.y, 50)) { x(e, 1.6); pushFrom(e, c.x, c.y, 160); } }); });
        if (st >= 5) w.cpLater(1.5, () => { const a = Math.atan2(p.aimY, p.aimX);
          fin(w, 'owzGreatWing', { pal: 'ice', x: p.x, y: p.y, ang: a, r: 140, at: 0.35, dur: 0.85 });
          w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.05 }); for (const e of w.enemies) { if (!AT(e)) continue; const dx = e.x - p.x, dy = e.y - p.y; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.hypot(dx, dy) < 140 + e.r && Math.abs(da) < 0.9) { x(e, 3); e.st.slowZ = (e.st.slowZ || 0) + 2; } } }); });
      };
    },
  },
  // 흘러내리는 금모래: 모래 줄기 셋이 쏟아진다 → 개미지옥처럼 가운데로 끈다 → 모래시계가 뒤집혀 다시 흐른다 → 모래 무덤
  o_sandSlow: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => {
        const c = w.handAim(ctx, 140); w.runOp(op, ctx); const s0 = seed(w);
        if (st >= 2) { const S = [0, 1, 2].map((i) => w.groundPoint(c.x + Math.cos(s0 + i * 2.1) * 42, c.y + Math.sin(s0 + i * 2.1) * 30));
          fin(w, 'owzSandPour', { pal: 'sand', pts: S.map((q) => [q.x, q.y]), dur: 3.1 });
          for (let k = 1; k <= 6; k++) w.cpLater(k * 0.5, () => { for (const q of S) for (const e of w.enemiesNear(q.x, q.y, 24)) x(e, 0.5); }); }
        if (st >= 3) { fin(w, 'owzSandFunnel', { pal: 'sand', x: c.x, y: c.y, r: 80, seed: s0, dur: 3.1 }); for (let k = 1; k <= 6; k++) w.cpLater(k * 0.5, () => { for (const e of w.enemiesNear(c.x, c.y, 90)) pullTo(e, c.x, c.y, 70, 3); }); }
        let end = 3.05;
        if (st >= 4) { end = 4.6; fin(w, 'owzHourglass', { pal: 'sand', x: c.x, y: c.y, at: 3, dur: 4.6 });
          for (let k = 0; k < 3; k++) w.cpLater(3.2 + k * 0.5, () => { for (const e of w.enemiesNear(c.x, c.y, 80)) { x(e, 1); e.st.slowZ = Math.max(e.st.slowZ || 0, 1); } }); }
        if (st >= 5) w.cpLater(end, () => { for (const e of w.enemiesNear(c.x, c.y, 85).slice(0, 6)) { fin(w, 'owzSandTomb', { pal: 'sand', x: e.x, y: e.y, seed: seed(w) + e.x, at: 0.5, dur: 1.5 });
          w.cpLater(0.5, () => { if (!AT(e)) return; x(e, 3); w.stunE(e, stunK(e, 1)); }); } w.cpLater(0.5, () => w.emit({ t: 'shake', v: 4 })); });
      };
    },
  },
  // 갚아야 할 시간: 언 적마다 시계가 째깍인다 → 빚진 적끼리 금 사슬 → 이자(한 번 더) → 청산: 큰 시곗바늘이 둘레를 한 바퀴 쓸고 간다
  o_timeDebt: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => {
        const p = w.player, L = w.enemiesNear(p.x, p.y, 130); w.runOp(op, ctx);
        if (!L.length) return; const ids = L.map((e) => e.id);
        if (st >= 2) for (const e of L) { fin(w, 'owzDebtClock', { pal: 'gold', id: e.id, x: e.x, y: e.y, dur: 2 }); for (let k = 1; k <= 2; k++) w.cpLater(k * 0.66, () => x(e, 0.25)); }
        if (st >= 3) { const pts = [[p.x, p.y], ...L.slice(0, 5).map((e) => [e.x, e.y])]; fin(w, 'owzDebtChain', { pal: 'gold', ids: L.slice(0, 5).map((e) => e.id), x: p.x, y: p.y, dur: 2.3 });
          w.cpLater(2, () => { for (let i = 1; i < pts.length; i++) hitSeg(w, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 10, (e) => x(e, 0.5)); }); }
        if (st >= 4) w.cpLater(2.55, () => { for (const e of L) if (AT(e)) { fin(w, 'owzDebtCrack', { pal: 'glass', x: e.x, y: e.y - 6, seed: seed(w) + e.x, dur: 0.6 }); x(e, 1.2); } });
        if (st >= 5) { fin(w, 'owzReckon', { pal: 'gold', x: p.x, y: p.y, r: 130, at: 2, dur: 3 }); // 2초째부터 바늘이 1초에 한 바퀴
          const hitD = new Set(); w.handLive({ dur: 3, tick: (o) => { if (o.age < 2) return; const an = -Math.PI / 2 + (o.age - 2) * TAU; for (const e of w.enemiesNear(p.x, p.y, 135)) { if (hitD.has(e.id)) continue; let da = Math.atan2((e.y - p.y) / 0.62, e.x - p.x) - an; da = Math.atan2(Math.sin(da), Math.cos(da)); if (da < 0 && da > -0.5) { hitD.add(e.id); x(e, ids.includes(e.id) ? 2.4 : 1.2); w.emit({ t: 'shatter', x: e.x, y: e.y }); } } } }); }
      };
    },
  },
  // 번지는 먹물: 먹 방울이 튄다 → 먹 속에서 손이 올라와 붙잡는다 → 붓질 한 획 → 먹물 바다
  o_inkSpread: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => {
        const p = w.player, ang = Math.atan2(p.aimY, p.aimX), mz = w.muzzle(ang), L = w.rayLen(p.x, p.y, ang, 150); let at = null;
        const go = (cx, cy) => { if (at) return; at = w.groundPoint(cx, cy); const c = at, s0 = seed(w);
          if (st >= 2) for (let i = 0; i < 4; i++) { const a = s0 + i * TAU / 4, d = 44 + i * 6; lob(w, 'owzInkDrop', 'ink', c.x, c.y - 6, c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * 0.7, 0.35, 18, (e) => { x(e, 0.4); if (AT(e)) w.applyStatus(e, 'curse', 1); }, { dur: 1.6, stay: 1.2 }); }
          if (st >= 3) w.cpLater(0.8, () => { for (const e of w.enemiesNear(c.x, c.y, 75).slice(0, 3)) { fin(w, 'owzInkHand', { pal: 'ink', id: e.id, x: e.x, y: e.y, seed: s0 + e.x, dur: 1 }); w.stunE(e, stunK(e, 0.8)); x(e, 0.6); } });
          if (st >= 4) w.cpLater(1.6, () => { const ax = c.x - Math.cos(ang) * 70, ay = c.y - Math.sin(ang) * 70, bx = c.x + Math.cos(ang) * 70, by = c.y + Math.sin(ang) * 70;
            fin(w, 'owzBrush', { pal: 'ink', x: ax, y: ay, x2: bx, y2: by, seed: s0, dur: 1.4 }); w.cpLater(0.2, () => hitSeg(w, ax, ay, bx, by, 14, (e) => x(e, 1.2))); });
          if (st >= 5) w.cpLater(2.5, () => { fin(w, 'owzInkTide', { pal: 'ink', x: c.x, y: c.y, r: 100, seed: s0, at: 0.5, dur: 1.6 });
            for (const e of w.enemiesNear(c.x, c.y, 120)) pullTo(e, c.x, c.y, 180, 4); w.cpLater(0.5, () => { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(c.x, c.y, 100)) x(e, 2.4); }); });
        };
        ctx.owz = (e) => go(e.x, e.y);
        w.runOp(op, ctx);
        w.cpLater(L / 240 + 0.05, () => go(p.x + Math.cos(ang) * L, p.y + Math.sin(ang) * L)); // 아무도 안 맞았으면 멈춘 자리
      };
    },
  },
  // 별 지도 떨구기: 떨어진 별이 조각나 미끄러진다 → 떨어진 자리를 별빛 실로 잇는다 → 가운데 큰 별 → 땅에 별 지도가 새겨지고 한꺼번에 솟는다
  o_starShower: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => { // 원래 동작(origrun starMap)을 그대로 옮겨 떨어지는 자리를 안다
        const c = w.handAim(ctx, 140), first = nearest(w, c.x, c.y, 80), el = ctx.elem, tier = w._tier, Q = [];
        for (let i = 0; i < 5; i++) { const q = i === 0 && first ? { x: first.x, y: first.y } : w.groundPoint(c.x + w.rng.range(-80, 80) * 0.7, c.y + w.rng.range(-80, 80) * 0.7); Q.push(q);
          const T = 0.35 + 0.2 * i;
          w.emit({ t: 'skillFall', x: q.x, y: q.y, r: 24, dur: T, fx: 'burst', elem: el }); w.emit({ t: 'ofx', s: 'star', tier, x: q.x, y: q.y, r: 5, h: 60, pal: 'holy', dur: T });
          w.cpLater(T, () => { w.emit({ t: 'skillAoe', x: q.x, y: q.y, r: 24, elem: el, fx: 'burst', lite: i < 4, quiet: true }); w.emit({ t: 'emberPop', x: q.x, y: q.y }); w.emit({ t: 'ofx', s: 'burst', tier, x: q.x, y: q.y, r: 24, pal: 'holy', n: 12 });
            for (const e of w.enemiesNear(q.x, q.y, 24)) w.skillHit(e, op, ctx);
            if (st >= 2) { const s0 = seed(w) + i; for (let j = 0; j < 3; j++) { const a = s0 + j * TAU / 3; lob(w, 'owzStarChip', 'holy', q.x, q.y - 4, q.x + Math.cos(a) * 34, q.y + Math.sin(a) * 24, 0.3, 14, (e) => x(e, 0.5), { dur: 0.6 }); } } }); }
        if (st >= 3) w.cpLater(1.3, () => { fin(w, 'owzStarLink', { pal: 'holy', pts: Q.map((q) => [q.x, q.y]), seed: seed(w), dur: 1.1 }); w.cpLater(0.5, () => { for (let i = 1; i < Q.length; i++) hitSeg(w, Q[i - 1].x, Q[i - 1].y, Q[i].x, Q[i].y, 10, (e) => x(e, 0.6)); }); });
        if (st >= 4) w.cpLater(1.5, () => { let mx = 0, my = 0; for (const q of Q) { mx += q.x / 5; my += q.y / 5; } const m = w.groundPoint(mx, my);
          fin(w, 'owzBigStar', { pal: 'holy', x: m.x, y: m.y, at: 0.6, seed: seed(w), dur: 1.3 }); w.cpLater(0.6, () => { w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(m.x, m.y, 46)) x(e, 2); }); });
        if (st >= 5) w.cpLater(2.4, () => { fin(w, 'owzStarMap', { pal: 'holy', pts: Q.map((q) => [q.x, q.y]), seed: seed(w), at: 0.6, dur: 1.5 });
          w.cpLater(0.6, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.05 }); const hit = new Set(); for (const q of Q) for (const e of w.enemiesNear(q.x, q.y, 32)) if (!hit.has(e)) { hit.add(e); x(e, 3.6); } }); });
      };
    },
  },
  // 별자리 긋기: 이은 줄에 별가루가 남는다 → 별자리가 닫히고 가운데가 빛난다 → 별의 무게로 적이 한가운데로 끌린다 → 별자리의 형상이 하늘에서 내려찍힌다
  o_constellation: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => {
        const p = w.player, L = w.enemiesNear(p.x, p.y, 160).slice(0, 5); w.runOp(op, ctx); if (!L.length) return;
        const ids = L.map((e) => e.id), cen = () => { let mx = 0, my = 0, n = 0; for (const e of L) if (AT(e)) { mx += e.x; my += e.y; n++; } return n ? { x: mx / n, y: my / n } : null; };
        if (st >= 4) w.cpLater(0.85, () => { const c = cen(); if (!c) return; fin(w, 'owzStarGrav', { pal: 'holy', x: c.x, y: c.y, ids, dur: 0.4 }); for (const e of L) pullTo(e, c.x, c.y, 200, 3); });
        const pts = () => L.map((e) => [e.x, e.y]);
        if (st >= 2) w.cpLater(1.25, () => { const P = pts(); if (P.length < 2) return; fin(w, 'owzStarDust', { pal: 'holy', pts: P, seed: seed(w), dur: 2.1 }); for (let k = 1; k <= 4; k++) w.cpLater(k * 0.5, () => { for (let i = 1; i < P.length; i++) hitSeg(w, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], 10, (e) => x(e, 0.3)); }); });
        if (st >= 3) w.cpLater(1.3, () => { const P = pts(), c = cen(); if (!c) return; fin(w, 'owzConClose', { pal: 'holy', pts: P, x: c.x, y: c.y, dur: 0.8 });
          if (P.length >= 3) hitSeg(w, P[P.length - 1][0], P[P.length - 1][1], P[0][0], P[0][1], 10, (e) => x(e, 1)); for (const e of w.enemiesNear(c.x, c.y, 40)) x(e, 1.5); });
        if (st >= 5) w.cpLater(1.9, () => { const P = pts(), c = cen(); if (!c || P.length < 1) return; const Pc = P.length >= 3 ? [...P, P[0]] : P.length === 2 ? P : [[P[0][0] - 20, P[0][1]], [P[0][0] + 20, P[0][1]]];
          fin(w, 'owzConSlam', { pal: 'holy', pts: Pc, at: 0.55, seed: seed(w), dur: 1.3 });
          w.cpLater(0.55, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.05 }); const hit = new Set(); for (let i = 1; i < Pc.length; i++) hitSeg(w, Pc[i - 1][0], Pc[i - 1][1], Pc[i][0], Pc[i][1], 24, (e) => { if (!hit.has(e)) { hit.add(e); x(e, 3); } }); }); });
      };
    },
  },
  // 달궈지는 쐐기: 쐐기가 1초마다 달아오르며 불똥 → 터질 때 쇳물이 튀어 탄다 → 새 쐐기가 다음 적에게 → 터진 자리에서 땅이 쩍쩍 갈라진다
  o_heatWedge: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      const boom = (bx, by, k) => { // 터질 때 덧붙는 것
        if (st >= 3) for (let i = 0; i < 5; i++) { const a = seed(w) + i * TAU / 5, d = 36 + (i % 2) * 14; lob(w, 'owzMolten', 'lava', bx, by - 6, bx + Math.cos(a) * d, by + Math.sin(a) * d * 0.7, 0.35, 14, (e) => x(e, 0.2), { dur: 2.4, stay: 2, land: (q) => patch(w, q.x, q.y, 14, 2, 0.5, (e) => x(e, 0.2)) }); }
        if (st >= 5 && k === 0) { fin(w, 'owzWedgeSplit', { pal: 'lava', x: bx, y: by, seed: seed(w), len: 80, dur: 1.4 }); w.emit({ t: 'shake', v: 5 }); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; w.cpLater(0.15, () => hitSeg(w, bx, by, bx + Math.cos(a) * 80, by + Math.sin(a) * 56, 12, (e) => x(e, 1.6))); } }
      };
      const glow = (e, T) => { if (st < 2) return; fin(w, 'owzWedgeGlow', { pal: 'fire', id: e.id, x: e.x, y: e.y, dur: T }); for (let k = 1; k <= 3; k++) w.cpLater(k * T / 3 - 0.02, () => { if (AT(e)) x(e, 0.3); }); };
      ctx.handFire = () => {
        let first = null;
        ctx.owz = (e) => { if (first) return; first = e; glow(e, 3); w.cpLater(3.02, () => { const bx = e.x, by = e.y; boom(bx, by, 0);
          if (st >= 4) { const e2 = w.enemies.filter((o) => AT(o) && o !== e && Math.hypot(o.x - bx, o.y - by) < 130).sort((a, b) => Math.hypot(a.x - bx, a.y - by) - Math.hypot(b.x - bx, b.y - by))[0];
            if (e2) { const ft = Math.hypot(e2.x - bx, e2.y - by) / 300 + 0.05; fin(w, 'owzWedgeFly', { pal: 'metal', x: bx, y: by - 8, x2: e2.x, y2: e2.y - 6, ft, dur: ft + 0.05 });
              w.cpLater(ft, () => { if (!AT(e2)) return; x(e2, 1); w.applyStatus(e2, 'burn', 2); glow(e2, 1.5); w.cpLater(1.52, () => { if (!AT(e2)) return; fin(w, 'owzCracker', { pal: 'fire', x: e2.x, y: e2.y - 6, seed: seed(w), dur: 0.6 }); for (const o of w.enemiesNear(e2.x, e2.y, 40)) x(o, 1.2); boom(e2.x, e2.y, 1); }); }); } }
        }); };
        w.runOp(op, ctx);
      };
    },
  },
  // 통통 튀는 불씨: 튈 때마다 양옆으로 불똥 → 튄 자리가 탄다 → 다섯째 큰 뜀 → 불씨가 다섯으로 나뉘어 적마다 튀어 간다
  o_emberHop: {
    cast(w, ctx, def, opt, st) {
      hook(w); const op = def.do[0], x = X(w, op, ctx);
      ctx.handFire = () => {
        const p = w.player, ang = Math.atan2(p.aimY, p.aimX), x0 = p.x, y0 = p.y, Q = []; let d = 0;
        for (const h of [30, 40, 50, 60]) { d += h; const dd = Math.min(d, w.rayLen(x0, y0, ang, d)); Q.push(w.groundPoint(x0 + Math.cos(ang) * dd, y0 + Math.sin(ang) * dd)); }
        w.runOp(op, ctx);
        Q.forEach((q, i) => w.cpLater(0.18 * (i + 1), () => {
          if (st >= 2) for (const s of [1, -1]) { const a = ang + s * 1.3; lob(w, 'owzSpark', 'fire', q.x, q.y - 3, q.x + Math.cos(a) * 24, q.y + Math.sin(a) * 18, 0.25, 14, (e) => x(e, 0.4), { dur: 0.45 }); }
          if (st >= 3) { fin(w, 'owzHopScorch', { pal: 'fire', x: q.x, y: q.y, seed: seed(w) + i, dur: 2.1 }); patch(w, q.x, q.y, 16, 2, 0.5, (e) => x(e, 0.2)); }
        }));
        let last = Q[Q.length - 1];
        if (st >= 4) w.cpLater(0.9, () => { const dd = Math.min(250, w.rayLen(x0, y0, ang, 250)), t = w.groundPoint(x0 + Math.cos(ang) * dd, y0 + Math.sin(ang) * dd), a = last;
          lob(w, 'owzHop', 'fire', a.x, a.y, t.x, t.y, 0.4, 40, (e) => { x(e, 1.8); w.applyStatus(e, 'burn', 2); }, { h: 40, big: 1, dur: 0.9, stay: 0.5 }); w.cpLater(0.4, () => w.emit({ t: 'shake', v: 3 })); last = t; });
        if (st >= 5) w.cpLater(1.4, () => { const a = last, L = w.enemies.filter((e) => AT(e) && Math.hypot(e.x - a.x, e.y - a.y) < 200).sort((u, v) => Math.hypot(u.x - a.x, u.y - a.y) - Math.hypot(v.x - a.x, v.y - a.y)).slice(0, 5);
          L.forEach((e, i) => { const mx = (a.x + e.x) / 2 + (i - 2) * 10, my = (a.y + e.y) / 2; lob(w, 'owzHop', 'fire', a.x, a.y, mx, my, 0.3, 14, (o) => x(o, 0.4), { h: 20, dur: 0.6 });
            w.cpLater(0.3, () => { if (AT(e)) lob(w, 'owzHop', 'fire', mx, my, e.x, e.y, 0.3, 22, (o) => { x(o, 1.2); w.applyStatus(o, 'burn', 1); }, { h: 24, dur: 0.6 }); }); }); });
      };
    },
  },
};
