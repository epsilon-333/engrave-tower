// 누구나 쓰는 스킬 46~59번째 핵 단계 (손으로 · 분신 · 서리 돌진 · 죽음의 종 · 자원 각인 다섯 · 지원 각인 여섯)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · proj(w, pr, op, ctx, st) · 그림은 render/hand/common4fx.js (fin 이름 · 탄 이름은 모두 cD…)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const sd = (w) => (w.t * 7.3) % 9;
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const shove = (e, x, y, v) => { if (!AT(e) || e.def.boss) return; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.4 : 1; e.kbx += dx / l * v * m; e.kby += dy / l * v * m; };
const aimA = (w) => Math.atan2(w.player.aimY, w.player.aimX);
const heal = (w, v) => w.heal(w.d.maxHp * v, 'support');
// 가까운 적 n 까지 (가까운 차례)
const nearN = (w, x, y, r, n, skip) => w.enemies.filter((e) => AT(e) && !skip?.has(e) && Math.hypot(e.x - x, e.y - y) < r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, n);
// 앞쪽 띠 (내 자리에서 an 쪽으로 len · 너비 wd) 안의 적
const strip = (w, x, y, an, len, wd, fn) => { const L = w.rayLen ? w.rayLen(x, y, an, len) : len; hitSeg(w, x, y, x + Math.cos(an) * L, y + Math.sin(an) * L, wd, fn); return L; };

export const HAND_COMMON4 = {
  // 분신: 그림자에서 솟아 벤다 → 사라지며 칼로 터진다 → 둘이 엇갈려 꿰뚫는다 → 그림자 군단이 둘러서 한꺼번에 찌른다
  hDoppel: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, before = new Set(w.allies); fire(w, def, ctx);
        const cs = w.allies.filter((a) => !before.has(a) && a.kind === 'clone'), used = new Set();
        cs.forEach((c, i) => { const e = nearest(w, p.x, p.y, 200, used); if (!e) return; used.add(e); const at = 0.1 + i * 0.14;
          w.emit({ t: 'fin', s: 'cDLunge', x: p.x + (i ? 8 : -8), y: p.y, x2: e.x, y2: e.y, id: e.id, at, dur: at + 0.5 });
          w.cpLater(at + 0.16, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'cDCut', id: e.id, x: e.x, y: e.y, ang: i ? 2.4 : 0.7, dur: 0.4 }); w.skillHit(e, H(0.6), ctx); }); });
        if (st >= 3) { const popped = new Set(); w.handLive({ dur: 8.2, tick: (h) => { for (const c of cs) { if (popped.has(c) || (!c.dead && h.age < 7.8)) continue; popped.add(c);
          w.emit({ t: 'fin', s: 'cDShadePop', x: c.x, y: c.y, dur: 0.7 }); for (const e of w.enemiesNear(c.x, c.y, 38)) w.skillHit(e, H(0.8), ctx); } } }); }
        if (st >= 4) w.cpLater(2.5, () => { const e = nearest(w, p.x, p.y, 220); if (!e) return; const a = (w.t * 1.7) % TAU;
          w.emit({ t: 'fin', s: 'cDCross', id: e.id, x: e.x, y: e.y, ang: a, dur: 0.8 });
          for (let k = 0; k < 2; k++) w.cpLater(0.22 + k * 0.12, () => { if (!AT(e)) return; w.skillHit(e, H(0.7), ctx); w.applyStatus(e, 'bleed', 1); }); });
        if (st >= 5) w.cpLater(3.6, () => { const e = nearest(w, p.x, p.y, 240); if (!e) return; const x = e.x, y = e.y;
          w.emit({ t: 'fin', s: 'cDLegion', id: e.id, x, y, a0: sd(w), at: 0.55, dur: 1.2 });
          w.cpLater(0.55, () => { w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.07 }); for (const o of w.enemiesNear(x, y, 34)) { w.skillHit(o, H(o === e ? 2.6 : 1.0), ctx); w.applyStatus(o, 'bleed', 2); } }); });
      };
    },
  },
  // 서리 돌진: 얼음 발굽 자국이 언다 → 멈춘 자리에서 고드름 갈기가 뻗는다 → 처음 받힌 적이 얼음에 갇혔다 깨진다 → 서리 백마가 같은 길을 다시 내달린다
  hFrostCharge: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, path = [[p.x, p.y]]; fire(w, def, ctx);
        w.handLive({ dur: 0.4, tick: () => { const L = path[path.length - 1]; if (Math.hypot(p.x - L[0], p.y - L[1]) >= 12) path.push([p.x, p.y]); } });
        w.cpLater(0.42, () => {
          const [x0, y0] = path[0], L = path[path.length - 1]; if (Math.hypot(p.x - L[0], p.y - L[1]) > 3) path.push([p.x, p.y]);
          const [x1, y1] = path[path.length - 1], an = Math.hypot(x1 - x0, y1 - y0) > 8 ? Math.atan2(y1 - y0, x1 - x0) : aimA(w);
          // 2 발굽 자국: 22마다 하나 · 조금 뒤 얼음이 솟는다
          let acc = 0, i = 0; for (let s = 1; s < path.length; s++) { const [ax, ay] = path[s - 1], [bx, by] = path[s], l = Math.hypot(bx - ax, by - ay); acc += l;
            while (acc >= 22) { acc -= 22; const k = 1 - acc / (l || 1), x = ax + (bx - ax) * k, y = ay + (by - ay) * k, j = i++;
              w.emit({ t: 'fin', s: 'cDHoof', x, y, ang: an, i: j, at: 0.35 + j * 0.04, dur: 2.2 });
              w.cpLater(0.35 + j * 0.04, () => { for (const e of w.enemiesNear(x, y, 16)) { w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'chill', 1); } }); } }
          if (st >= 3) for (let k = 0; k < 5; k++) { const a = an + (k - 2) * 0.28, len = 70 + (k % 2 ? 0 : 16), Lr = w.rayLen ? w.rayLen(x1, y1, a, len) : len, x2 = x1 + Math.cos(a) * Lr, y2 = y1 + Math.sin(a) * Lr, ft = 0.12 + Math.abs(k - 2) * 0.03;
            w.emit({ t: 'fin', s: 'cDIcicle', x: x1, y: y1, x2, y2, ft, dur: ft + 0.9 });
            w.cpLater(ft, () => hitSeg(w, x1, y1, x2, y2, 8, (e) => { w.skillHit(e, H(0.35), ctx); w.applyStatus(e, 'chill', 1); })); }
          if (st >= 4) { let first = null, bd = 1e9; for (let s = 1; s < path.length; s++) hitSeg(w, path[s - 1][0], path[s - 1][1], path[s][0], path[s][1], 14, (e) => { const d = Math.hypot(e.x - x0, e.y - y0); if (d < bd) { bd = d; first = e; } });
            if (first) { const e = first; w.emit({ t: 'fin', s: 'cDIceBlock', id: e.id, x: e.x, y: e.y, dur: 1.25 }); w.stunE(e, stunK(e, 1.2));
              w.cpLater(1.2, () => { w.emit({ t: 'fin', s: 'cDShatter', x: e.x, y: e.y, dur: 0.7 }); if (AT(e)) { w.skillHit(e, H(0.8), ctx); w.applyStatus(e, 'chill', 2); } }); } }
          if (st >= 5) { const pts = path.map((q) => [q[0], q[1]]); w.emit({ t: 'fin', s: 'cDSteed', pts, at: 0.15, ft: 0.45, dur: 1.0 });
            w.cpLater(0.4, () => { const hit = new Set(); for (let s = 1; s < pts.length; s++) hitSeg(w, pts[s - 1][0], pts[s - 1][1], pts[s][0], pts[s][1], 20, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(1.4), ctx); w.applyStatus(e, 'chill', 2); shove(e, e.x - Math.cos(an), e.y - Math.sin(an), 120); }); w.emit({ t: 'shake', v: 3 }); }); }
        });
      };
    },
  },
  // 죽음의 종: 종이 내려와 울리면 적에게 저주 글자가 찍혀 터진다 → 종의 사슬이 적을 끌어 묶는다 → 두 번째 울림에 무덤 금이 여덟 갈래 → 자정의 종이 세 번 울릴 때마다 땅에서 망자의 손이 솟는다
  hDeathBell: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y, R = 110; fire(w, def, ctx);
        w.emit({ t: 'fin', s: 'cDBell', x, y, tolls: st >= 5 ? [0.3, 1.4, 2.2, 3.0] : st >= 4 ? [0.3, 1.1] : [0.3], dur: st >= 5 ? 3.6 : st >= 4 ? 1.7 : 1.0 });
        const L = w.enemiesNear(x, y, R);
        for (const e of L) { w.emit({ t: 'fin', s: 'cDGlyph', id: e.id, x: e.x, y: e.y, g: e.id % 4, at: 0.65, dur: 1.0 }); w.cpLater(0.65, () => { if (!AT(e)) return; w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'curse', 1); }); }
        if (st >= 3) for (const e of L.slice(0, 5)) { w.emit({ t: 'fin', s: 'cDBellChain', x, y: y - 34, id: e.id, x2: e.x, y2: e.y, dur: 1.2 });
          w.cpLater(0.3, () => { if (!AT(e)) return; const d = Math.hypot(e.x - x, e.y - y); if (d > 24) shove(e, x, y, -Math.min(200, (d - 20) * 4)); e.rooted = Math.max(e.rooted || 0, 1); w.skillHit(e, H(0.3), ctx); }); }
        if (st >= 4) w.cpLater(1.1, () => { const a0 = sd(w), hit = new Set(); w.emit({ t: 'fin', s: 'cDGrave', x, y, a0, len: 96, dur: 1.4 }); w.emit({ t: 'shake', v: 3 });
          for (let k = 0; k < 8; k++) strip(w, x, y, a0 + k * TAU / 8, 96, 10, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(0.6), ctx); }); });
        if (st >= 5) for (const t of [1.4, 2.2, 3.0]) w.cpLater(t, () => { for (const e of w.enemiesNear(x, y, 130)) { w.emit({ t: 'fin', s: 'cDHands', id: e.id, x: e.x, y: e.y, seed: e.id + t, dur: 0.8 });
          w.cpLater(0.18, () => { if (!AT(e)) return; w.skillHit(e, H(0.6), ctx); e.st.slowZ = Math.max(e.st.slowZ || 0, 0.6); }); } });
      };
    },
  },
  // 고요한 호흡: 숨을 들이쉴 때마다 바람이 입으로 모여 낫는다 → 떨어지는 잎이 몸에 내려앉아 막이 된다 → 다 고르면 길게 내뱉는 바람 → 내뱉는 숨이 바람 칼날 셋이 된다
  quietBreath: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx);
        for (let k = 0; k < 3; k++) w.cpLater(0.2 + k, () => { w.emit({ t: 'fin', s: 'cDInhale', x: p.x, y: p.y, seed: k * 3.1, dur: 0.8 }); w.cpLater(0.7, () => heal(w, 0.03)); });
        if (st >= 3) { w.emit({ t: 'fin', s: 'cDLeaves', x: p.x, y: p.y, seed: sd(w), dur: 3.2 }); w.cpLater(1.2, () => w.handShield(0.08)); }
        if (st >= 4) w.cpLater(3.05, () => { const a = aimA(w), x = p.x, y = p.y; w.emit({ t: 'fin', s: 'cDExhale', x, y, ang: a, dur: 0.8 }); const hit = new Set();
          for (const o of [-14, 0, 14]) strip(w, x - Math.sin(a) * o, y + Math.cos(a) * o, a, 100, 10, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(0.8), ctx); shove(e, x, y, 160); }); });
        if (st >= 5) w.cpLater(3.15, () => { const a = aimA(w), x = p.x, y = p.y - 6;
          for (let k = -1; k <= 1; k++) { const b = a + k * 0.32, L = w.rayLen ? w.rayLen(x, y, b, 200) : 200, x2 = x + Math.cos(b) * L, y2 = y + Math.sin(b) * L, ft = L / 520;
            w.emit({ t: 'fin', s: 'cDWindBlade', x, y, x2, y2, ft, dur: ft + 0.15 });
            const hit = new Set(); w.handLive({ dur: ft, tick: (h) => { const q = h.age / ft, cx = x + (x2 - x) * q, cy = y + (y2 - y) * q; for (const e of w.enemiesNear(cx, cy + 6, 20)) if (!hit.has(e)) { hit.add(e); w.skillHit(e, H(1.0), ctx); } } }); } });
      };
    },
  },
  // 공명의 표식: 금빛 문양이 떠서 터진다 → 문양이 울릴 때마다 곁의 적에게 금실이 튄다 → 끝나면 문양이 갈라져 둘에게 옮는다 → 문양이 깨지며 금빛 조각이 둘레를 꿰뚫는다
  resMark: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const e = w.enemies.find((q) => AT(q) && q.resMark && q.resMark.until >= w.t + 7.9); if (!e) return;
        w.emit({ t: 'fin', s: 'cDRune', id: e.id, x: e.x, y: e.y, at: 1.0, dur: 8 });
        w.cpLater(1.0, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'cDRuneFlash', id: e.id, x: e.x, y: e.y, dur: 0.5 }); w.skillHit(e, H(0.5), ctx); });
        if (st >= 3) for (let k = 1; k <= 5; k++) w.cpLater(0.5 + k * 1.4, () => { if (!AT(e)) return;
          for (const o of nearN(w, e.x, e.y, 80, 2, new Set([e]))) { w.emit({ t: 'fin', s: 'cDThread', x: e.x, y: e.y, x2: o.x, y2: o.y, id2: o.id, seed: k + o.id, dur: 0.45 }); w.skillHit(o, H(0.2), ctx); } w.skillHit(e, H(0.1), ctx); });
        if (st >= 4) { let done = false; const end = () => { if (done) return; done = true; const x = e.x, y = e.y;
          if (st >= 5) { w.emit({ t: 'fin', s: 'cDRuneBreak', x, y, dur: 0.9 }); w.emit({ t: 'shake', v: 3 });
            for (const o of nearN(w, x, y, 110, 6)) { w.emit({ t: 'fin', s: 'cDShard', x, y: y - 22, x2: o.x, y2: o.y, id2: o.id, ft: 0.18, dur: 0.5 }); w.cpLater(0.18, () => { if (AT(o)) w.skillHit(o, H(1.6), ctx); }); } }
          for (const o of nearN(w, x, y, 140, 2, new Set([e]))) { w.emit({ t: 'fin', s: 'cDThread', x, y, x2: o.x, y2: o.y, id2: o.id, seed: 9 + o.id, dur: 0.5 }); w.emit({ t: 'fin', s: 'cDRune', id: o.id, x: o.x, y: o.y, small: true, at: 0.8, dur: 0.9 });
            w.cpLater(0.8, () => { if (!AT(o)) return; w.emit({ t: 'fin', s: 'cDRuneFlash', id: o.id, x: o.x, y: o.y, small: true, dur: 0.45 }); w.skillHit(o, H(0.4), ctx); }); } };
          w.handLive({ dur: 8, tick: () => { if (e.dead) { end(); return false; } } }); w.cpLater(8, end); }
      };
    },
  },
  // 흡수의 화살: 박히며 갈고리가 벌어진다 → 박힌 촉에서 쇳빛 실이 나에게 기운을 끌어온다 → 촉이 갈라져 곁의 적에게도 박힌다 → 박힌 촉이 모두 터져 쇳조각이 뒤로 뿜는다
  absorbArrow: {
    proj(w, pr, op, ctx, st) {
      pr.hand = 'cDBarbArrow'; pr.hst = st; const h0 = pr.skillHit, stuck = [];
      const stick = (e, an) => { stuck.push(e); w.emit({ t: 'fin', s: 'cDBarbs', id: e.id, x: e.x, y: e.y, ang: an, dur: st >= 5 ? 3.0 : st >= 3 ? 12 : 1.2 });
        if (st >= 3) for (let k = 1; k <= 7; k++) w.cpLater(k * 1.5, () => { if (!AT(e) || !e.absorb) return; w.emit({ t: 'fin', s: 'cDSiphon', id: e.id, x: e.x, y: e.y, seed: k + e.id, dur: 0.7 }); w.skillHit(e, H(0.15), ctx); }); };
      pr.skillHit = (e, q) => { h0?.(e, q); const an = Math.atan2(q.vy, q.vx); w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'bleed', 1); stick(e, an);
        if (st >= 4) { const o = nearest(w, e.x, e.y, 120, new Set([e])); if (o) { w.emit({ t: 'fin', s: 'cDBarbFly', x: e.x, y: e.y - 6, x2: o.x, y2: o.y, id2: o.id, ft: 0.2, dur: 0.25 });
          w.cpLater(0.2, () => { if (!AT(o)) return; w.skillHit(o, H(0.4), ctx); if (op.absorb) w.absorbStart(o, op.absorb); stick(o, Math.atan2(o.y - e.y, o.x - e.x)); }); } }
        if (st >= 5 && !pr.cdBoom) { pr.cdBoom = true; w.cpLater(3, () => { for (const t of stuck) { if (!AT(t)) continue; w.emit({ t: 'fin', s: 'cDSplinter', x: t.x, y: t.y, ang: an, dur: 0.7 }); w.skillHit(t, H(1.8), ctx);
          for (const o of w.enemiesNear(t.x + Math.cos(an) * 26, t.y + Math.sin(an) * 26, 30)) if (o !== t) w.skillHit(o, H(0.6), ctx); } w.emit({ t: 'shake', v: 3 }); }); } };
    },
  },
  // 화염 부여: 친 자리에 불씨 낙인이 찍혔다 타오른다 → 켤 때 불길 베기가 앞으로 → 걷는 자리마다 불 발자국 → 세 번 칠 때마다 칼에서 불새가 날아간다
  resFlame: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); const ench = p.buffs.enchant; if (!ench) return;
        let cd = -9, n = 0;
        const onHit = () => { let e = null, bd = 1e9; for (const q of w.enemies) if (AT(q) && q.lastHitT === w.t) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; e = q; } } if (!e) return;
          if (w.t - cd >= 0.4) { cd = w.t; w.emit({ t: 'fin', s: 'cDBrand', id: e.id, x: e.x, y: e.y, at: 0.6, dur: 1.0 }); w.cpLater(0.6, () => { if (!AT(e)) return; w.skillHit(e, H(0.2), ctx); w.applyStatus(e, 'burn', 1); }); }
          if (st >= 5 && ++n % 3 === 0) { const a = Math.atan2(e.y - p.y, e.x - p.x), x = p.x, y = p.y - 6, L = w.rayLen ? w.rayLen(x, y, a, 180) : 180, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L, ft = L / 380;
            w.emit({ t: 'fin', s: 'cDFirebird', x, y, x2, y2, ft, dur: ft + 0.3 }); w.cpLater(ft * 0.5, () => hitSeg(w, x, y + 6, x2, y2 + 6, 14, (o) => { w.skillHit(o, H(1.2), ctx); w.applyStatus(o, 'burn', 2); })); } };
        ench.sctx = { stg: { byT: { swing: { forEach: onHit } } } }; // 불을 입힌 무기로 칠 때마다 (sim/world.js weaponExtras 가 부른다)
        if (st >= 3) { const a = aimA(w), x = p.x, y = p.y; w.emit({ t: 'fin', s: 'cDFlameArc', x, y, ang: a, dur: 0.6 }); const hit = new Set();
          for (const o of [-1, 0, 1]) strip(w, x, y, a + o * 0.35, 70, 10, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(0.6), ctx); w.applyStatus(e, 'burn', 1); }); }
        if (st >= 4) { let lx = p.x, ly = p.y, side = 1; w.handLive({ dur: ench.max, tick: () => { if (!p.buffs.enchant) return false; if (Math.hypot(p.x - lx, p.y - ly) < 14) return; lx = p.x; ly = p.y; side = -side;
          const x = p.x + side * 3, y = p.y + 3; w.emit({ t: 'fin', s: 'cDEmberStep', x, y, seed: sd(w), dur: 2.5 }); let c = 0; w.handLive({ dur: 2.5, tick: () => { if ((c -= 1 / 60) > 0) return; c = 0.5; for (const e of w.enemiesNear(x, y, 12)) { w.skillHit(e, H(0.15), ctx); w.applyStatus(e, 'burn', 1); } } }); } }); }
      };
    },
  },
  // 피를 마시는 일격: 벤 자리에 피가 고인다 → 칼이 지난 피 자국이 되돌아 벤다 → 적들에게서 핏줄기가 나에게 흘러든다 → 마신 피로 피의 대검을 세워 내리친다
  bloodDraw: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, a = aimA(w), L = w.enemiesNear(p.x, p.y, 58); fire(w, def, ctx);
        for (const e of L.slice(0, 4)) { const x = e.x, y = e.y + 2; w.emit({ t: 'fin', s: 'cDBloodPool', x, y, r: 14, seed: e.id, dur: 3 }); let c = 0.25;
          w.handLive({ dur: 3, tick: () => { if ((c -= 1 / 60) > 0) return; c = 0.5; for (const o of w.enemiesNear(x, y, 14)) { w.skillHit(o, H(0.15), ctx); w.applyStatus(o, 'bleed', 1); } } }); }
        if (st >= 3) w.cpLater(0.35, () => { w.emit({ t: 'fin', s: 'cDBackCut', x: p.x, y: p.y, ang: a, dur: 0.5 }); for (const e of w.enemiesNear(p.x, p.y, 60)) w.skillHit(e, H(0.5), ctx); });
        if (st >= 4) w.cpLater(0.5, () => { for (const e of nearN(w, p.x, p.y, 80, 5)) { w.emit({ t: 'fin', s: 'cDVein', id: e.id, x: e.x, y: e.y, seed: e.id, dur: 0.9 }); w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 2); heal(w, 0.02); } });
        if (st >= 5) w.cpLater(0.75, () => { const b = aimA(w); w.emit({ t: 'fin', s: 'cDBloodBlade', x: p.x, y: p.y, ang: b, at: 0.45, dur: 1.1 });
          w.cpLater(0.45, () => { w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.08 }); const hit = new Set(); for (const o of [-12, 0, 12]) strip(w, p.x - Math.sin(b) * o, p.y + Math.cos(b) * o, b, 92, 10, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(1.8), ctx); w.applyStatus(e, 'bleed', 2); }); }); });
      };
    },
  },
  // 응급 처치: 붕대를 감아 더 낫는다 → 붕대가 단단히 굳어 막이 된다 → 털고 일어나며 발을 굴러 밀쳐 낸다 → 약병을 던져 깨뜨린다(남은 약물이 나를 낫게)
  firstAid: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); heal(w, 0.05); w.emit({ t: 'fin', s: 'cDBandage', x: p.x, y: p.y, hard: st >= 3, dur: 1.2 });
        if (st >= 3) w.cpLater(0.5, () => w.handShield(0.08));
        if (st >= 4) w.cpLater(0.6, () => { w.emit({ t: 'fin', s: 'cDStomp', x: p.x, y: p.y, seed: sd(w), dur: 0.8 }); w.emit({ t: 'shake', v: 2 }); for (const e of w.enemiesNear(p.x, p.y, 56)) { w.skillHit(e, H(0.5), ctx); shove(e, p.x, p.y, 180); } });
        if (st >= 5) w.cpLater(0.9, () => { const e = nearest(w, p.x, p.y, 200); const a = aimA(w), g = e ? { x: e.x, y: e.y } : w.groundPoint(p.x + Math.cos(a) * 90, p.y + Math.sin(a) * 90), ft = 0.42;
          w.emit({ t: 'fin', s: 'cDPotion', x: p.x, y: p.y - 10, x2: g.x, y2: g.y, ft, dur: ft + 4 });
          w.cpLater(ft, () => { w.emit({ t: 'shake', v: 2 }); for (const o of w.enemiesNear(g.x, g.y, 30)) w.skillHit(o, H(1.2), ctx); let c = 0;
            w.handLive({ dur: 4, tick: () => { if ((c -= 1 / 60) > 0) return; c = 0.5; if (Math.hypot(p.x - g.x, p.y - g.y) < 30) heal(w, 0.01); } }); }); });
      };
    },
  },
  // 치유의 손: 빛의 두 손이 나를 감싼다 → 넘친 빛이 발밑에 떨어져 곁을 태운다 → 손끝에서 빛 바늘이 적을 찌른다 → 하늘에서 커다란 빛의 손바닥이 내리누른다
  mendHand: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); w.emit({ t: 'fin', s: 'cDCupHands', x: p.x, y: p.y, dur: 1.2 }); w.handShield(0.06);
        for (let k = 1; k <= 5; k++) w.cpLater(k - 0.5, () => {
          if (st >= 3) { const x = p.x + Math.sin(k * 2.3) * 8, y = p.y + 3; w.emit({ t: 'fin', s: 'cDLightDrip', x, y: y - 14, gy: y, dur: 0.9 }); w.cpLater(0.3, () => { for (const e of w.enemiesNear(x, y, 40)) w.skillHit(e, H(0.15), ctx); }); }
          if (st >= 4) { const e = nearest(w, p.x, p.y, 170); if (e) { w.emit({ t: 'fin', s: 'cDNeedle', x: p.x + p.dir * 6, y: p.y - 10, x2: e.x, y2: e.y, id2: e.id, ft: 0.12, dur: 0.4 }); w.cpLater(0.12, () => { if (AT(e)) w.skillHit(e, H(0.3), ctx); }); } } });
        if (st >= 5) w.cpLater(0.4, () => { const e = nearest(w, p.x, p.y, 200); const g = e ? { x: e.x, y: e.y } : w.groundPoint(p.x + p.aimX * 70, p.y + p.aimY * 70);
          w.emit({ t: 'fin', s: 'cDPalm', x: g.x, y: g.y, at: 0.5, dur: 1.3 });
          w.cpLater(0.5, () => { w.emit({ t: 'shake', v: 4 }); for (const o of w.enemiesNear(g.x, g.y, 40)) { w.skillHit(o, H(1.6), ctx); w.stunE(o, stunK(o, 0.6)); } }); });
      };
    },
  },
  // 회복의 샘: 솟을 때 물줄기가 튀어 막이 된다 → 샘이 적에게 물방울을 뱉는다 → 샘에 들어온 적은 성수에 데인다 → 샘이 간헐천으로 두 번 뿜어 올라 적을 띄운다
  healSpring: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const before = new Set(w.zones); fire(w, def, ctx); const z = w.zones.find((q) => !before.has(q) && q.kind === 'healSpring'); if (!z) return;
        const T = z.max || 8; w.emit({ t: 'fin', s: 'cDSpurt', x: z.x, y: z.y, dur: 1.0 }); w.handShield(0.06);
        if (st >= 3) for (let k = 1; k * 1.5 < T; k++) w.cpLater(k * 1.5, () => { const e = nearest(w, z.x, z.y, 150); if (!e) return; const ft = 0.35;
          w.emit({ t: 'fin', s: 'cDSpit', x: z.x, y: z.y, x2: e.x, y2: e.y, id2: e.id, ft, dur: ft + 0.4 }); w.cpLater(ft, () => { if (AT(e)) w.skillHit(e, H(0.3), ctx); }); });
        if (st >= 4) { let c = 0.25; w.handLive({ dur: T, tick: () => { const L = w.enemiesNear(z.x, z.y, z.r); for (const e of L) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((c -= 1 / 60) > 0) return; c = 0.5;
          for (const e of L) { w.skillHit(e, H(0.2), ctx); w.emit({ t: 'fin', s: 'cDScald', id: e.id, x: e.x, y: e.y, dur: 0.5 }); } } }); }
        if (st >= 5) for (const t of [2, 5]) w.cpLater(t, () => { w.emit({ t: 'fin', s: 'cDGeyser', x: z.x, y: z.y, r: z.r, dur: 1.3 }); w.emit({ t: 'shake', v: 3 });
          for (const e of w.enemiesNear(z.x, z.y, z.r + 8)) { w.skillHit(e, H(1.4), ctx); w.stunE(e, stunK(e, 0.6)); } });
      };
    },
  },
  // 정화: 몸에서 검은 티끌이 빠져나와 하얗게 탄다 → 빼낸 티끌을 적에게 내던진다 → 성수를 사방에 뿌려 밀쳐 낸다 → 부적 여섯이 날아가 붙어 하얀 불로 탄다
  purify: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); heal(w, 0.05); w.emit({ t: 'fin', s: 'cDCleanse', x: p.x, y: p.y, dur: 1.0 });
        if (st >= 3) nearN(w, p.x, p.y, 160, 3).forEach((e, i) => { const ft = 0.3 + i * 0.06; w.emit({ t: 'fin', s: 'cDFling', x: p.x, y: p.y - 16, x2: e.x, y2: e.y, id2: e.id, at: 0.4, ft, dur: 0.4 + ft + 0.3 });
          w.cpLater(0.4 + ft, () => { if (!AT(e)) return; w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'curse', 1); }); });
        if (st >= 4) w.cpLater(0.3, () => { w.emit({ t: 'fin', s: 'cDSprinkle', x: p.x, y: p.y, seed: sd(w), dur: 0.9 }); for (const e of w.enemiesNear(p.x, p.y, 70)) { w.skillHit(e, H(0.6), ctx); shove(e, p.x, p.y, 160); } });
        if (st >= 5) nearN(w, p.x, p.y, 150, 6).forEach((e, i) => { const ft = 0.3, at = 0.6 + i * 0.08; w.emit({ t: 'fin', s: 'cDSeal', x: p.x, y: p.y - 12, x2: e.x, y2: e.y, id: e.id, at, ft, burn: 0.6, dur: at + ft + 1.2 });
          w.cpLater(at + ft + 0.6, () => { if (!AT(e)) return; w.skillHit(e, H(1.0), ctx); }); });
      };
    },
  },
  // 수호막: 육각 비늘이 몸에 맞물린다 → 비늘이 튕겨 나갔다 돌아오며 밀쳐 낸다 → 비늘 여섯이 떨어져 나가 날아간다 → 막이 다하면 깨져 조각이 사방으로 터진다
  wardShell: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); w.handShield(0.06); w.emit({ t: 'fin', s: 'cDHexes', x: p.x, y: p.y, pop: st >= 3, dur: st >= 5 ? 3 : 1.4 });
        if (st >= 3) w.cpLater(0.35, () => { for (const e of w.enemiesNear(p.x, p.y, 56)) { w.skillHit(e, H(0.4), ctx); shove(e, p.x, p.y, 160); } });
        if (st >= 4) w.cpLater(0.7, () => { const a0 = sd(w); for (let k = 0; k < 6; k++) { const a = a0 + k * TAU / 6, x = p.x, y = p.y - 8, L = w.rayLen ? w.rayLen(x, y, a, 110) : 110, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L * 0.7, ft = L / 300;
          w.emit({ t: 'fin', s: 'cDHexFly', x, y, x2, y2, ft, dur: ft + 0.2 }); w.cpLater(ft * 0.6, () => hitSeg(w, x, y + 8, x2, y2 + 8, 10, (e) => w.skillHit(e, H(0.35), ctx))); } });
        if (st >= 5) { let done = false; const boom = () => { if (done) return; done = true; w.emit({ t: 'fin', s: 'cDHexBurst', x: p.x, y: p.y, seed: sd(w), dur: 0.9 }); w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(p.x, p.y, 70)) { w.skillHit(e, H(2.2), ctx); shove(e, p.x, p.y, 140); } };
          w.handLive({ dur: 3, tick: (h) => { if (h.age > 0.5 && (p.shield || 0) <= 1) { boom(); return false; } } }); w.cpLater(3, boom); }
      };
    },
  },
  // 방벽: 앞에 큰 방패 셋을 박아 세운다 → 방패벽이 앞으로 밀고 나간다 → 방패에서 쇠가시가 돋는다 → 끝날 때 방패벽이 앞으로 쓰러져 짓누른다
  bulwark: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, a = aimA(w), T = 2.5; fire(w, def, ctx); w.handShield(0.08);
        const ox = p.x, oy = p.y, wx = () => ox + Math.cos(a) * 18, wy = () => oy + Math.sin(a) * 18; // 박아 세운 자리 그대로
        w.emit({ t: 'fin', s: 'cDShieldWall', x: wx(), y: wy(), ang: a, push: st >= 3, spike: st >= 4, fall: st >= 5, dur: T + (st >= 5 ? 0.8 : 0.3) });
        const seg = (o = 0) => { const cx = ox + Math.cos(a) * (18 + o), cy = oy + Math.sin(a) * (18 + o), nx = -Math.sin(a) * 20, ny = Math.cos(a) * 20; return [cx - nx, cy - ny, cx + nx, cy + ny]; };
        if (st >= 3) w.cpLater(0.35, () => { const hit = new Set(); for (let o = 0; o <= 40; o += 10) { const [x1, y1, x2, y2] = seg(o); hitSeg(w, x1, y1, x2, y2, 8, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(0.5), ctx); shove(e, ox, oy, 180); }); } });
        if (st >= 4) { let c = 0.6; w.handLive({ dur: T, tick: () => { if ((c -= 1 / 60) > 0) return; c = 0.5; const [x1, y1, x2, y2] = seg(0); hitSeg(w, x1, y1, x2, y2, 16, (e) => { w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 1); }); } }); }
        if (st >= 5) w.cpLater(T, () => { w.emit({ t: 'shake', v: 5 }); const hit = new Set(); for (let o = 10; o <= 60; o += 10) { const [x1, y1, x2, y2] = seg(o); hitSeg(w, x1, y1, x2, y2, 8, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(1.6), ctx); w.stunE(e, stunK(e, 0.8)); }); } });
      };
    },
  },
};
