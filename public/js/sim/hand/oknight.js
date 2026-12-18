// 기사 갈래 독창 스킬 핵 단계 (손으로 · data/skillstage/orig_knight.js · 원래 동작은 sim/origrun.js)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) 에서 ctx.handFire 로 원래 동작 + 단계를 붙인다 · 그림은 render/hand/oknightfx.js (fin oknXxx)
// 재료: 연(鳶) 방패 · 금빛 문장 · 돌기둥 · 바위 · 쇠 책장 · 등불 나방 · 톱니 · 김 · 불혀 · 깃털 · 바람 낱말 (빛기둥 · 맨 고리 없음)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const F = (w, s, o) => w.emit({ t: 'fin', s, ...o });
const aimA = (w) => Math.atan2(w.player.aimY, w.player.aimX);
const hitAt = (w, x, y, r, mul, ctx, fn) => { for (const e of w.enemiesNear(x, y, r)) { w.skillHit(e, H(mul), ctx); if (fn && AT(e)) fn(e); } };
const push = (e, ux, uy, f) => { if (!AT(e) || e.def.boss) return; const m = e.def.elite ? 0.4 : 1; e.kbx += ux * f * m; e.kby += uy * f * m; };
const pullTo = (e, x, y, k = 5) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.4 : 1; e.kbx += dx / l * Math.min(240, l * k) * m; e.kby += dy / l * Math.min(240, l * k) * m; };
const cone = (w, x, y, a, R, half) => w.enemies.filter((e) => { if (!AT(e)) return false; const dx = e.x - x, dy = e.y - y; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.hypot(dx, dy) < R + e.r && Math.abs(da) < half; });
const stage = (st, n) => st >= n;
let OID = 1;

export const HAND_OKNIGHT = {
  // 튕겨 오는 방패: 문장 자국 → 테가 길을 벤다 → 손으로 돌아온다 → 하늘에서 내리꽂는 방패
  o_shieldBounce: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return; const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, hit = new Set(), path = []; let cur = AT(ctx.target) && Math.hypot(ctx.target.x - p.x, ctx.target.y - p.y) < 140 ? ctx.target : nearest(w, p.x, p.y, 110), from = { x: p.x, y: p.y - 6 }, n = 0;
        const end = () => {
          const sh = Math.min(0.12, 0.04 * n) + (st >= 4 ? 0.04 : 0); if (n) { p.shield = Math.max(p.shield || 0, w.d.maxHp * sh); w.emit({ t: 'buff', x: p.x, y: p.y, color: '#ffe8a0' }); }
          if (stage(st, 4) && n) { F(w, 'oknShieldFly', { x: from.x, y: from.y, x2: p.x, y2: p.y - 6, ft: 0.3, dur: 0.32 }); w.cpLater(0.15, () => hitSeg(w, from.x, from.y, p.x, p.y, 10, (e) => { w.skillHit(e, H(0.4), ctx); push(e, -(p.x - from.x) / 60, 0, 60); })); }
          if (stage(st, 5) && path.length) { const t = path[path.length - 1]; w.cpLater(0.45, () => { const x = AT(t) ? t.x : t.lx, y = AT(t) ? t.y : t.ly; F(w, 'oknShieldSlam', { x, y, at: 0.35, dur: 1.4 });
            w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.06 }); hitAt(w, x, y, 46, 1.6, ctx, (e) => w.stunE(e, stunK(e, 0.8))); }); }); }
        };
        const hop = () => { if (!cur || n >= op.n) return end();
          const e = cur; F(w, 'oknShieldFly', { x: from.x, y: from.y, x2: e.x, y2: e.y - 6, ft: 0.11, dur: 0.12 });
          if (stage(st, 3)) hitSeg(w, from.x, from.y, e.x, e.y, 8, (o) => { if (o !== e && !hit.has(o.id)) w.skillHit(o, H(0.3), ctx); });
          hit.add(e.id); w.skillHit(e, H(op.mul), ctx); n++; e.lx = e.x; e.ly = e.y; path.push(e);
          F(w, 'oknCrest', { id: e.id, x: e.x, y: e.y, at: 0.4, dur: 0.75 }); w.cpLater(0.4, () => { if (AT(e)) hitAt(w, e.x, e.y, 22, 0.35, ctx); });
          from = { x: e.x, y: e.y - 6 }; cur = nearest(w, e.x, e.y, 110, new Set(w.enemies.filter((q) => hit.has(q.id)))); w.cpLater(0.12, hop); };
        hop();
      };
    },
  },
  // 폐허 기둥: 머리가 바위로 굴러간다 → 깔린 적 → 기둥이 구른다 → 폐허가 무너져 내린다
  o_topple: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const p = w.player, a = aimA(w), L = w.rayLen(p.x, p.y, a, 130), x0 = p.x, y0 = p.y, ex = x0 + Math.cos(a) * L, ey = y0 + Math.sin(a) * L, ux = Math.cos(a), uy = Math.sin(a);
        fire(w, def, ctx);
        w.cpLater(0.6, () => {
          for (let i = -1; i <= 1; i++) { const b = a + i * 0.5, L2 = w.rayLen(ex, ey, b, 50); F(w, 'oknRubble', { x: ex, y: ey, x2: ex + Math.cos(b) * L2, y2: ey + Math.sin(b) * L2, seed: i + 3, dur: 0.7 });
            w.cpLater(0.2, () => hitSeg(w, ex, ey, ex + Math.cos(b) * L2, ey + Math.sin(b) * L2, 10, (e) => w.skillHit(e, H(0.35), ctx))); }
          if (stage(st, 3)) hitSeg(w, x0, y0, ex, ey, 16, (e) => { F(w, 'oknPinned', { id: e.id, x: e.x, y: e.y, dur: 1.5 }); e.rooted = Math.max(e.rooted || 0, 1.5); w.cpLater(0.75, () => AT(e) && w.skillHit(e, H(0.2), ctx)); w.cpLater(1.5, () => AT(e) && w.skillHit(e, H(0.2), ctx)); });
          if (stage(st, 4)) { const L3 = w.rayLen(ex, ey, a, 80); F(w, 'oknLog', { x: x0 + ux * 8, y: y0 + uy * 8, ang: a, len: L - 8, roll: L3, dur: 0.9 });
            w.cpLater(0.45, () => hitSeg(w, ex - ux * 20, ey - uy * 20, ex + ux * L3, ey + uy * L3, 16, (e) => { w.skillHit(e, H(0.6), ctx); push(e, ux, uy, 110); })); }
          if (stage(st, 5)) for (let i = 0; i < 6; i++) { const big = i === 5, an = i * 2.4, d = big ? 0 : 18 + (i % 2) * 10, g = w.groundPoint(ex + Math.cos(an) * d, ey + Math.sin(an) * d * 0.7), at = 0.3 + i * 0.12;
            F(w, 'oknBlockFall', { x: g.x, y: g.y, big, at, seed: i, dur: at + 1.2 });
            w.cpLater(0.6 + at, () => { w.emit({ t: 'shake', v: big ? 6 : 2 }); hitAt(w, g.x, g.y, big ? 44 : 22, big ? 1.5 : 0.7, ctx, big ? (e) => w.stunE(e, stunK(e, 1)) : null); }); }
        });
      };
    },
  },
  // 은빛 눈부심: 반사광 → 눈이 먼다 → 거울 조각이 튄다 → 태양 낙인
  o_glare: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const p = w.player, a = aimA(w), lit = cone(w, p.x, p.y, a, 100, 0.75); fire(w, def, ctx);
        w.cpLater(0.25, () => {
          const t = lit[0] || nearest(w, p.x, p.y, 90); if (!AT(t)) return;
          for (const o of lit.filter((q) => q !== t).slice(0, 2)) { F(w, 'oknGleam', { x: t.x, y: t.y - 8, x2: o.x, y2: o.y - 8, dur: 0.4 }); w.cpLater(0.08, () => { if (!AT(o)) return; w.skillHit(o, H(0.35), ctx); o.st.weak = Math.max(o.st.weak || 0, 2); }); }
          if (stage(st, 3)) for (const o of lit) if (AT(o)) { F(w, 'oknDazzle', { id: o.id, x: o.x, y: o.y, dur: 1.5 }); o.loseT = Math.max(o.loseT || 0, 1.5); o.windT = 0; w.skillHit(o, H(0.25), ctx); }
          if (stage(st, 4)) for (let i = 0; i < 5; i++) { const b = a + (i - 2) * 0.28, L = w.rayLen(t.x, t.y, b, 90), x2 = t.x + Math.cos(b) * L, y2 = t.y + Math.sin(b) * L, done = new Set();
            F(w, 'oknShard', { x: t.x, y: t.y - 6, x2, y2: y2 - 4, ft: 0.25, seed: i, dur: 0.6 }); w.cpLater(0.1, () => hitSeg(w, t.x, t.y, x2, y2, 6, (e) => { if (e === t || done.has(e)) return; done.add(e); w.skillHit(e, H(0.4), ctx); })); }
          if (stage(st, 5)) for (const o of [t, ...lit.filter((q) => q !== t)].slice(0, 4)) { if (!AT(o)) continue; F(w, 'oknSunBrand', { id: o.id, x: o.x, y: o.y, at: 1, dur: 1.6 });
            w.cpLater(1, () => { if (!AT(o)) return; w.emit({ t: 'shake', v: 3 }); hitAt(w, o.x, o.y, 26, 0.9, ctx); }); }
        });
      };
    },
  },
  // 기공 거대 주먹: 김이 새는 길 → 톱니가 간다 → 되감기는 주먹 → 보일러 폭발
  o_spring: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return; const op = def.do[0], T = op.charge || 0.7;
      ctx.handFire = () => {
        fire(w, def, ctx);
        w.cpLater(T + 0.02, () => {
          const p = w.player, a = aimA(w), x0 = p.x + Math.cos(a) * 10, y0 = p.y - 6 + Math.sin(a) * 10, L = w.rayLen(x0, y0, a, op.range || 240), ux = Math.cos(a), uy = Math.sin(a), ft = L / 220;
          for (let d = 40; d < L; d += 50) { const g = w.groundPoint(x0 + ux * d, y0 + 6 + uy * d), t0 = d / 220;
            F(w, 'oknVent', { x: g.x, y: g.y, at: t0 + 0.5, seed: d, dur: t0 + 1.2 }); w.cpLater(t0 + 0.5, () => hitAt(w, g.x, g.y, 20, 0.3, ctx)); }
          if (stage(st, 3)) w.cpLater(0.05, () => { const seen = new Set(); w.handLive({ dur: ft, tick: (h) => { const fx = x0 + ux * 220 * h.age, fy = y0 + uy * 220 * h.age;
            for (const e of w.enemiesNear(fx, fy + 6, 26)) { if (seen.has(e)) continue; seen.add(e); F(w, 'oknGear', { id: e.id, x: e.x, y: e.y, dur: 0.7 }); w.cpLater(0.2, () => AT(e) && w.skillHit(e, H(0.25), ctx)); w.cpLater(0.45, () => AT(e) && w.skillHit(e, H(0.25), ctx)); } } }); });
          const ex = x0 + ux * L, ey = y0 + uy * L;
          if (stage(st, 4)) w.cpLater(ft + 0.15, () => { const q = w.player, d = Math.hypot(q.x - ex, q.y - 6 - ey), bt = d / 300; F(w, 'oknFistBack', { x: ex, y: ey, x2: q.x, y2: q.y - 6, ft: bt, dur: bt + 0.05 });
            w.cpLater(bt * 0.5, () => hitSeg(w, ex, ey, q.x, q.y - 6, 14, (e) => w.skillHit(e, H(0.8), ctx))); });
          if (stage(st, 5)) w.cpLater(ft, () => { const g = w.groundPoint(ex, ey + 6); F(w, 'oknBoiler', { x: g.x, y: g.y, dur: 1.4 }); w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.06 });
            hitAt(w, g.x, g.y, 52, 2, ctx, (e) => { const dx = e.x - g.x, dy = e.y - g.y, l = Math.hypot(dx, dy) || 1; push(e, dx / l, dy / l, 160); }); });
        });
      };
    },
  },
  // 쇠 책갈피 벽: 책장 칼날 → 쓰러지는 벽 → 날아가는 쇠 책장 → 봉인 서고(세 벽이 조여 든다)
  o_wall: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const p = w.player, ax = p.aimX, ay = p.aimY, a = Math.atan2(ay, ax), cx = p.x + ax * 60, cy = p.y + ay * 60, nx = -ay, ny = ax; fire(w, def, ctx);
        w.cpLater(0.5, () => { const bx = cx + ax * 16, by = cy + ay * 16; F(w, 'oknPages', { x1: bx + nx * 36, y1: by + ny * 36, x2: bx - nx * 36, y2: by - ny * 36, ang: a, dur: 1.2 });
          hitSeg(w, bx + nx * 40, by + ny * 40, bx - nx * 40, by - ny * 40, 14, (e) => { w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'bleed', 1); }); });
        if (stage(st, 3)) w.cpLater(2, () => { F(w, 'oknWallFall', { x1: cx + nx * 40, y1: cy + ny * 40, x2: cx - nx * 40, y2: cy - ny * 40, ang: a, dur: 0.9 });
          w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemies) { if (!AT(e)) continue; const f = (e.x - cx) * ax + (e.y - cy) * ay, s = Math.abs((e.x - cx) * nx + (e.y - cy) * ny); if (f > -6 && f < 52 && s < 44) { w.skillHit(e, H(0.9), ctx); w.stunE(e, stunK(e, 0.6)); } } }); });
        if (stage(st, 4)) w.cpLater(1, () => { const L = w.enemiesNear(cx, cy, 130).slice(0, 6);
          L.forEach((e, i) => { const sx = cx + nx * (i - 2.5) * 12, sy = cy + ny * (i - 2.5) * 12 - 12, ft = 0.25 + i * 0.05; F(w, 'oknSheet', { x: sx, y: sy, id: e.id, x2: e.x, y2: e.y - 6, ft, seed: i, dur: ft + 0.1 }); w.cpLater(ft, () => { if (AT(e)) { w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 1); } }); }); });
        if (stage(st, 5)) w.cpLater(0.2, () => { const mx = cx + ax * 50, my = cy + ay * 50;
          F(w, 'oknVault', { x: mx, y: my, ang: a, at: 1.4, dur: 2.1 });
          w.cpLater(1.4, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.07 }); hitAt(w, mx, my, 58, 2, ctx, (e) => w.stunE(e, stunK(e, 1))); });
          w.handLive({ dur: 1.4, tick: () => { for (const e of w.enemiesNear(mx, my, 70)) pullTo(e, mx, my, 2); } }); });
      };
    },
  },
  // 파수의 등불: 불나방 → 빛 화살 → 깨진 등불의 흰 불 → 파수꾼의 혼
  o_lantern: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const p = w.player, c = w.groundPoint(p.x + p.aimX * 20, p.y + p.aimY * 20); fire(w, def, ctx);
        for (let k = 0.6; k < 4; k += 1) w.cpLater(k, () => { const e = nearest(w, c.x, c.y, 110); if (!e) return; const ft = Math.hypot(e.x - c.x, e.y - c.y) / 160;
          F(w, 'oknMoth', { x: c.x, y: c.y - 16, id: e.id, x2: e.x, y2: e.y - 8, ft, seed: k, dur: ft + 0.3 }); w.cpLater(ft, () => AT(e) && w.skillHit(e, H(0.25), ctx)); });
        if (stage(st, 3)) for (let k = 1.2; k < 4; k += 1.4) w.cpLater(k, () => { let t = null; for (const e of w.enemiesNear(c.x, c.y, 100)) if (!t || e.hp > t.hp) t = e; if (!t) return;
          F(w, 'oknLightDart', { x: c.x, y: c.y - 18, x2: t.x, y2: t.y - 8, ft: 0.12, dur: 0.4 }); w.cpLater(0.12, () => AT(t) && w.skillHit(t, H(0.6), ctx)); });
        if (stage(st, 4)) w.cpLater(4, () => { F(w, 'oknLampBreak', { x: c.x, y: c.y, dur: 0.6 });
          for (let i = 0; i < 3; i++) { const an = i * TAU / 3 + 0.5, g = w.groundPoint(c.x + Math.cos(an) * 26, c.y + Math.sin(an) * 18); F(w, 'oknHolyFire', { x: g.x, y: g.y, seed: i, dur: 2 });
            for (let k = 0.3; k < 2; k += 0.5) w.cpLater(k, () => hitAt(w, g.x, g.y, 20, 0.2, ctx)); } });
        if (stage(st, 5)) { const id = OID++; F(w, 'oknWarden', { oid: id, x: c.x + 12, y: c.y, dur: 3.6 });
          for (let i = 0; i < 4; i++) w.cpLater(0.5 + i * 0.8, () => { const e = nearest(w, c.x, c.y, 90); if (!e) return; F(w, 'oknWardCut', { oid: id, id: e.id, x: e.x, y: e.y, from: c.x + 12, i, dur: 0.45 });
            w.cpLater(0.15, () => { if (AT(e)) { w.skillHit(e, H(0.9), ctx); w.emit({ t: 'shake', v: 2 }); } }); }); }
      };
    },
  },
  // 빛의 십자 각인: 새긴 금빛 글 → 빛의 못 → 뻗는 십자 → 심판의 십자가
  o_holyCross: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const a = aimA(w), c = w.handAim(ctx, 120); fire(w, def, ctx);
        for (const b of [a, a + Math.PI / 2]) for (const s of [-1, 1]) { const g = w.groundPoint(c.x + Math.cos(b) * 50 * s, c.y + Math.sin(b) * 50 * s);
          F(w, 'oknRune', { x: g.x, y: g.y, at: 1.2, seed: b + s, dur: 1.6 }); w.cpLater(1.2, () => hitAt(w, g.x, g.y, 22, 0.3, ctx)); }
        if (stage(st, 3)) w.cpLater(0.55, () => { for (const e of w.enemiesNear(c.x, c.y, 40).slice(0, 3)) { F(w, 'oknNail', { id: e.id, x: e.x, y: e.y, at: 0.2, dur: 1.2 }); w.cpLater(0.2, () => { if (AT(e)) { w.skillHit(e, H(0.6), ctx); w.stunE(e, stunK(e, 0.8)); } }); } });
        if (stage(st, 4)) w.cpLater(0.8, () => { for (const b of [a, a + Math.PI / 2]) for (const s of [-1, 1]) { const L = w.rayLen(c.x, c.y, b + (s < 0 ? Math.PI : 0), 80), g = w.groundPoint(c.x + Math.cos(b) * L * s, c.y + Math.sin(b) * L * s);
          F(w, 'oknCrossMark', { x: g.x, y: g.y, ang: a, r: 22, dur: 0.8 }); w.cpLater(0.25, () => hitAt(w, g.x, g.y, 22, 0.35, ctx)); } });
        if (stage(st, 5)) w.cpLater(0.9, () => { F(w, 'oknMonument', { x: c.x, y: c.y, at: 0.3, dur: 3.2 });
          for (let i = 0; i < 3; i++) w.cpLater(0.3 + i * 0.9, () => { w.emit({ t: 'shake', v: i ? 2 : 6 }); hitAt(w, c.x, c.y, 50, 0.8, ctx); const p = w.player; if (Math.hypot(p.x - c.x, p.y - c.y) < 50) w.heal(w.d.maxHp * 0.03, 'skill'); }); });
      };
    },
  },
  // 손목 꺾기: 땅 울림 → 짓밟기 → 던져 볼링 → 대지 메치기
  o_wristLock: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return; const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, a0 = aimA(w), g = (p.origGuard = { k: 0.2, acc: 0, n: 0, until: w.t + 0.9 }); w.emit({ t: 'parryStance', x: p.x, y: p.y, dur: 0.9 });
        let done = false;
        const flip = (caught) => { if (done) return; done = true; if (p.origGuard === g) p.origGuard = null; const t = nearest(w, p.x, p.y, 70); if (!t) return;
          const a = Math.atan2(t.y - p.y, t.x - p.x), mul = caught ? op.mul2 : op.mul;
          if (stage(st, 5)) { F(w, 'oknLift', { id: t.id, x: t.x, y: t.y, px: p.x, py: p.y, at: 0.45, dur: 0.5 }); w.skillHit(t, H(mul), ctx); w.stunE(t, stunK(t, 1.5));
            w.cpLater(0.45, () => { const x = AT(t) ? t.x : p.x, y = AT(t) ? t.y : p.y; F(w, 'oknSlamCrater', { x, y, dur: 1.6 }); w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.08 }); hitAt(w, x, y, 50, 2.2, ctx, (e) => w.stunE(e, stunK(e, 1.5))); });
            return; }
          w.emit({ t: 'thud', x: t.x, y: t.y }); w.skillHit(t, H(mul), ctx); w.stunE(t, stunK(t, caught ? 1.2 : 0.4));
          const ux = -Math.cos(a), uy = -Math.sin(a);
          if (stage(st, 4) && !t.def.elite && !t.def.boss) { t.kbx += ux * 330; t.kby += uy * 330; w.handFling(t, ux, uy, H(1), ctx, { wall: 0.6, bowl: 0.6 }); F(w, 'oknThrowArc', { id: t.id, x: p.x, y: p.y, dur: 0.5 }); }
          else if (!t.def.elite && !t.def.boss && !w.blocked(p.x + ux * 20, p.y + uy * 20, t.r * 0.6)) { t.x = p.x + ux * 20; t.y = p.y + uy * 20; t.kbx = t.kby = 0; }
          w.cpLater(stage(st, 4) ? 0.35 : 0.05, () => { const x = AT(t) ? t.x : p.x, y = AT(t) ? t.y : p.y; F(w, 'oknThud', { x, y, seed: x, dur: 0.9 }); hitAt(w, x, y, 30, 0.4, ctx); });
          if (stage(st, 3)) for (let i = 0; i < 2; i++) w.cpLater(0.4 + i * 0.25, () => { if (!AT(t)) return; F(w, 'oknStomp', { x: t.x, y: t.y, i, dur: 0.5 }); w.skillHit(t, H(0.35), ctx); });
        };
        void a0; w.handLive({ dur: 0.9, tick: () => { if (g.n > 0) { flip(true); return false; } } }); w.cpLater(0.9, () => flip(false));
      };
    },
  },
  // 밀며 걷는 방패: 문장 낙인 → 쇠 긁는 불똥 → 마지막 밀치기 → 성벽 돌진
  o_shieldPush: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, marked = new Set(); let cd = 0;
        w.handLive({ dur: 1.2, tick: () => { const a = aimA(w); for (const e of cone(w, p.x, p.y, a, 40, 1.05)) { if (!marked.has(e)) { marked.add(e); F(w, 'oknCrest', { id: e.id, x: e.x, y: e.y, at: 1.3, dur: 1.6 }); } }
          if (stage(st, 3) && (cd -= 1 / 60) <= 0) { cd = 0.2; F(w, 'oknSparks', { x: p.x + Math.cos(a) * 16, y: p.y + 3, ang: a, dur: 0.3 }); for (const e of cone(w, p.x, p.y, a, 40, 1.05)) w.applyStatus(e, 'bleed', 1); } } });
        w.cpLater(1.3, () => { for (const e of marked) if (AT(e)) hitAt(w, e.x, e.y, 20, 0.4, ctx); });
        if (stage(st, 4)) w.cpLater(1.2, () => { const a = aimA(w); F(w, 'oknBash', { x: p.x + Math.cos(a) * 14, y: p.y, ang: a, dur: 0.5 }); w.emit({ t: 'shake', v: 3 });
          for (const e of cone(w, p.x, p.y, a, 64, 0.9)) { w.skillHit(e, H(0.7), ctx); push(e, Math.cos(a), Math.sin(a), 200); } });
        if (stage(st, 5)) w.cpLater(1.25, () => { const a = aimA(w), ux = Math.cos(a), uy = Math.sin(a), x0 = p.x, y0 = p.y, L = w.rayLen(x0, y0, a, 130), seen = new Set();
          F(w, 'oknShieldWall', { x: x0, y: y0, ang: a, len: L, dur: 0.9 });
          w.handLive({ dur: 0.6, tick: (h) => { const d = L * Math.min(1, h.age / 0.5), fx = x0 + ux * d, fy = y0 + uy * d;
            for (const e of w.enemies) { if (!AT(e)) continue; const f = (e.x - x0) * ux + (e.y - y0) * uy, s = Math.abs((e.x - x0) * -uy + (e.y - y0) * ux); if (f < d - 10 || f > d + 12 || s > 34) continue;
              if (!seen.has(e)) { seen.add(e); w.skillHit(e, H(1), ctx); } if (e.def.boss) continue;
              if (w.blocked(e.x + ux * 8, e.y + uy * 8, e.r)) { if (!e.oknWall) { e.oknWall = 1; w.skillHit(e, H(0.8), ctx); w.stunE(e, stunK(e, 1.2)); w.cpLater(1, () => { e.oknWall = 0; }); } } else { e.x += ux * 5; e.y += uy * 5; } } void fx; void fy; } }); });
      };
    },
  },
  // 머무는 칼바퀴: 쇠 불똥 → 끌어들이는 바퀴 → 셋으로 갈라져 돌아온다 → 칼날 맷돌
  o_hoverBlade: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const c = w.handAim(ctx, 110); fire(w, def, ctx);
        let cd = 0.1; w.handLive({ dur: 1, tick: () => { if (stage(st, 3)) for (const e of w.enemiesNear(c.x, c.y, 64)) pullTo(e, c.x, c.y, 1.5); if ((cd -= 1 / 60) > 0) return; cd = 0.25;
          F(w, 'oknSparks', { x: c.x, y: c.y + 2, ang: w.t * 9, wide: true, dur: 0.3 }); hitAt(w, c.x, c.y, 40, 0.1, ctx); } });
        if (stage(st, 4)) w.cpLater(1, () => { const seen = new Set(); for (let i = 0; i < 3; i++) { const e = nearest(w, c.x, c.y, 130, seen); if (!e) break; seen.add(e); const ft = Math.hypot(e.x - c.x, e.y - c.y) / 380 + 0.03;
          F(w, 'oknKnife', { x: c.x, y: c.y - 4, x2: e.x, y2: e.y - 6, ft, dur: ft + 0.05 }); w.cpLater(ft, () => { if (AT(e)) { w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'bleed', 1); } }); } });
        if (stage(st, 5)) { const p = w.player, a = Math.atan2(c.y - p.y, c.x - p.x), ux = Math.cos(a), uy = Math.sin(a), L = w.rayLen(c.x, c.y, a, 80), id = OID++; let tk = 0;
          F(w, 'oknSaw', { oid: id, x: c.x, y: c.y, dur: 1.6 }); const hb = w.hobj ||= {};
          w.handLive({ dur: 1.6, tick: (h) => { const d = L * Math.min(1, h.age / 1.5), x = c.x + ux * d, y = c.y + uy * d; hb[id] = { x, y }; if ((tk -= 1 / 60) > 0) return; tk = 0.15;
            for (const e of w.enemiesNear(x, y, 28)) { w.skillHit(e, H(0.25), ctx); w.applyStatus(e, 'bleed', 1); } } }); }
      };
    },
  },
  // 불꽃 거두기: 잿가루 → 불 사슬로 끌어오기 → 갈라지는 불덩이 → 불의 낫
  o_burnHarvest: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const p = w.player, a = aimA(w), list = w.enemiesNear(p.x, p.y, 100); fire(w, def, ctx);
        for (const e of list) { F(w, 'oknAsh', { id: e.id, x: e.x, y: e.y, at: 1, dur: 1.3 }); w.cpLater(1, () => AT(e) && w.skillHit(e, H(0.4), ctx)); }
        if (stage(st, 3)) for (const e of list) { F(w, 'oknFireChain', { id: e.id, x: e.x, y: e.y - 6, x2: p.x, y2: p.y - 8, dur: 0.45 }); w.cpLater(0.1, () => { if (AT(e)) { pullTo(e, p.x, p.y, 3); w.skillHit(e, H(0.2), ctx); } }); }
        if (stage(st, 4)) { const L = w.rayLen(p.x, p.y, a, 200), ex = p.x + Math.cos(a) * L, ey = p.y + Math.sin(a) * L, t0 = L / 260;
          w.cpLater(t0, () => { for (let i = -1; i <= 1; i++) { const b = a + i * 0.6, L2 = w.rayLen(ex, ey, b, 90), x2 = ex + Math.cos(b) * L2, y2 = ey + Math.sin(b) * L2, ft = L2 / 320;
            F(w, 'oknFlameDart', { x: ex, y: ey - 4, x2, y2: y2 - 4, ft, dur: ft + 0.05 }); w.cpLater(ft * 0.5, () => hitSeg(w, ex, ey, x2, y2, 8, (e) => { w.skillHit(e, H(0.5), ctx); w.applyStatus(e, 'burn', 1); })); } }); }
        if (stage(st, 5)) w.cpLater(0.35, () => { const q = w.player, b = aimA(w); F(w, 'oknSickle', { x: q.x, y: q.y, ang: b, dur: 0.7 }); w.emit({ t: 'shake', v: 4 });
          w.cpLater(0.12, () => { for (const e of w.enemiesNear(q.x, q.y, 74)) { w.skillHit(e, H(1.8), ctx); w.applyStatus(e, 'burn', 3); } }); });
      };
    },
  },
  // 세 글자 문장: 타는 획 → 빨아들이는 문장 → 글자가 날아간다 → 땅에 새긴 큰 문장
  o_glyphs: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const a = aimA(w), c = w.handAim(ctx, 130), pts = [0, 1, 2].map((i) => w.groundPoint(c.x + Math.cos(a + i * 2.094) * 34, c.y + Math.sin(a + i * 2.094) * 34)); fire(w, def, ctx);
        pts.forEach((q, i) => w.cpLater(0.3 * i + 0.05, () => { F(w, 'oknStroke', { x: q.x, y: q.y, seed: i, dur: 1.6 }); for (let k = 0.3; k < 1.6; k += 0.5) w.cpLater(k, () => hitAt(w, q.x, q.y, 18, 0.15, ctx, (e) => w.applyStatus(e, 'burn', 1))); }));
        if (stage(st, 3)) w.handLive({ dur: 0.85, tick: () => { for (const e of w.enemiesNear(c.x, c.y, 80)) pullTo(e, c.x, c.y, 1.6); } });
        if (stage(st, 4)) w.cpLater(1, () => { const seen = new Set(); pts.forEach((q, i) => { const e = nearest(w, q.x, q.y, 140, seen); if (!e) return; seen.add(e); const ft = Math.hypot(e.x - q.x, e.y - q.y) / 240 + 0.05;
          F(w, 'oknLetter', { x: q.x, y: q.y - 10, x2: e.x, y2: e.y - 8, ft, seed: i, dur: ft + 0.1 }); w.cpLater(ft, () => { if (AT(e)) { w.skillHit(e, H(0.5), ctx); w.applyStatus(e, 'burn', 1); } }); }); });
        if (stage(st, 5)) w.cpLater(1, () => { F(w, 'oknBigRune', { x: c.x, y: c.y, ang: a, dur: 2.2 });
          for (const k of [0.7, 1.5]) w.cpLater(k, () => { w.emit({ t: 'shake', v: 4 }); hitAt(w, c.x, c.y, 58, 0.6, ctx, (e) => w.applyStatus(e, 'burn', 1)); }); });
      };
    },
  },
  // 흰 날개 활공: 깃털 칼날 → 날갯바람 착지 → 깃털 비 → 접는 날개 내리치기
  o_glide: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player;
        for (let k = 0.15; k < 1; k += 0.2) w.cpLater(k, () => { const g = w.groundPoint(p.x, p.y + 4); F(w, 'oknFeather', { x: p.x, y: p.y - 16, gy: g.y, gx: g.x, at: 0.3, seed: k * 10, dur: 0.9 }); w.cpLater(0.4, () => hitAt(w, g.x, g.y, 18, 0.25, ctx)); });
        if (stage(st, 4)) for (let k = 0.1; k < 1; k += 0.3) w.cpLater(k, () => { for (const e of w.enemiesNear(p.x, p.y, 80).slice(0, 3)) { F(w, 'oknFeatherDart', { x: p.x, y: p.y - 18, x2: e.x, y2: e.y - 6, ft: 0.16, dur: 0.2 }); w.cpLater(0.16, () => AT(e) && w.skillHit(e, H(0.3), ctx)); } });
        if (stage(st, 3)) w.cpLater(1.02, () => { F(w, 'oknGust', { x: p.x, y: p.y, dur: 0.6 }); for (const e of w.enemiesNear(p.x, p.y, 52)) { w.skillHit(e, H(0.5), ctx); const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1; push(e, dx / l, dy / l, 150); } });
        if (stage(st, 5)) w.cpLater(1.05, () => { F(w, 'oknWingSlam', { x: p.x, y: p.y, at: 0.25, dur: 1.1 });
          w.cpLater(0.25, () => { w.emit({ t: 'shake', v: 5 }); hitAt(w, p.x, p.y, 62, 2, ctx); w.heal(w.d.maxHp * 0.04, 'skill'); }); });
      };
    },
  },
  // 달아오르는 발톱: 달군 자국 → 쇳물 방울 → 네 번째 발톱 → 땅을 가르는 용광로 발톱
  o_heatClaws: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player;
        w.cpLater(0.32, () => { const a = aimA(w); for (const e of cone(w, p.x, p.y, a, 46, 0.95)) { F(w, 'oknSear', { id: e.id, x: e.x, y: e.y, ang: a, at: 0.5, dur: 0.9 }); w.cpLater(0.5, () => { if (AT(e)) { w.skillHit(e, H(0.25), ctx); w.applyStatus(e, 'burn', 1); } }); }
          if (stage(st, 3)) for (let i = -1; i <= 1; i++) { const b = a + i * 0.35, L = w.rayLen(p.x, p.y, b, 80), x2 = p.x + Math.cos(b) * L, y2 = p.y + Math.sin(b) * L; F(w, 'oknMolten', { x: p.x + Math.cos(b) * 14, y: p.y - 6, x2, y2, ft: 0.35, seed: i, dur: 1.4 });
            w.cpLater(0.35, () => hitAt(w, x2, y2, 16, 0.3, ctx, (e) => w.applyStatus(e, 'burn', 1))); } });
        if (stage(st, 4)) w.cpLater(0.5, () => { const a = aimA(w); F(w, 'oknBigClaw', { x: p.x + Math.cos(a) * 18, y: p.y - 4, ang: a, dur: 0.4 }); w.emit({ t: 'shake', v: 3 });
          for (const e of cone(w, p.x, p.y, a, 50, 1)) { w.skillHit(e, H(e.st.burn ? 1.2 : 0.8), ctx); w.applyStatus(e, 'burn', 1); } });
        if (stage(st, 5)) w.cpLater(0.7, () => { const a = aimA(w); for (let i = -1; i <= 1; i++) { const ox = -Math.sin(a) * i * 9, oy = Math.cos(a) * i * 9, x0 = p.x + ox, y0 = p.y + oy + 2, L = w.rayLen(x0, y0, a, 100), x2 = x0 + Math.cos(a) * L, y2 = y0 + Math.sin(a) * L;
          F(w, 'oknFireGash', { x: x0, y: y0, x2, y2, seed: i, dur: 1.6 }); w.cpLater(0.15, () => hitSeg(w, x0, y0, x2, y2, 8, (e) => { w.skillHit(e, H(0.6), ctx); w.applyStatus(e, 'burn', 1); })); } w.emit({ t: 'shake', v: 4 }); });
      };
    },
  },
  // 가르는 날개 낱말: 걸린 바람 낱말 → 되돌아 가르기 → 바람벽에 부딪힌다 → 하늘이 찢긴 틈
  o_splitBlink: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y, a = aimA(w), sx = -Math.sin(a), sy = Math.cos(a); fire(w, def, ctx); const x1 = p.x, y1 = p.y;
        for (let q = 0.25; q < 1; q += 0.25) { const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q; F(w, 'oknWord', { x, y: y - 10, at: 1, seed: q * 4, dur: 1.3 }); w.cpLater(1, () => hitAt(w, x, y, 22, 0.3, ctx)); }
        if (stage(st, 3)) w.cpLater(0.5, () => { F(w, 'oknWindCut', { x: x1, y: y1 - 6, x2: x0, y2: y0 - 6, dur: 0.4 }); w.cpLater(0.1, () => hitSeg(w, x1, y1, x0, y0, 16, (e) => w.skillHit(e, H(0.6), ctx))); });
        if (stage(st, 4)) w.cpLater(0.45, () => { for (const s of [-1, 1]) { const mx = (x0 + x1) / 2 + sx * s * 34, my = (y0 + y1) / 2 + sy * s * 34; F(w, 'oknWindWall', { x: mx, y: my, ang: a, dur: 0.7 });
          for (const e of w.enemies) if (AT(e) && Math.abs((e.x - mx) * sx + (e.y - my) * sy) < 14 && Math.abs((e.x - mx) * Math.cos(a) + (e.y - my) * Math.sin(a)) < 60) { w.skillHit(e, H(0.5), ctx); w.stunE(e, stunK(e, 0.5)); } } });
        if (stage(st, 5)) w.cpLater(0.6, () => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; F(w, 'oknRift', { x1: x0, y1: y0 - 8, x2: x1, y2: y1 - 8, at: 0.8, dur: 1.2 });
          w.handLive({ dur: 0.8, tick: () => { for (const e of w.enemiesNear(mx, my, 90)) { const f = (e.x - x0) * Math.cos(a) + (e.y - y0) * Math.sin(a), q = Math.max(0, Math.min(1, f / (Math.hypot(x1 - x0, y1 - y0) || 1))); pullTo(e, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, 2); } } });
          w.cpLater(0.8, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.06 }); hitSeg(w, x0, y0, x1, y1, 26, (e) => w.skillHit(e, H(1.6), ctx)); }); });
      };
    },
  },
  // 움켜쥐고 떨구기: 불티 날개 → 발톱 갈퀴 → 불 웅덩이 → 불새 낙하
  o_skyDrop: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const p = w.player, t = AT(ctx.target) && Math.hypot(ctx.target.x - p.x, ctx.target.y - p.y) < 100 ? ctx.target : nearest(w, p.x, p.y, 70); fire(w, def, ctx); if (!t) return;
        for (let k = 0.1; k < 0.8; k += 0.15) w.cpLater(k, () => { const g = w.groundPoint(p.x, p.y + 4); F(w, 'oknEmberDrop', { x: p.x, y: p.y - 10, gx: g.x, gy: g.y, dur: 0.5 }); w.cpLater(0.3, () => hitAt(w, g.x, g.y, 18, 0.2, ctx, (e) => w.applyStatus(e, 'burn', 1))); });
        const land = (fn) => w.cpLater(0.82, () => { const x = AT(t) ? t.x : p.x, y = AT(t) ? t.y : p.y; fn(x, y); });
        if (stage(st, 3)) land((x, y) => { for (let i = 0; i < 2; i++) w.cpLater(0.1 + i * 0.15, () => { if (!AT(t)) return; F(w, 'oknTalon', { id: t.id, x: t.x, y: t.y, i, dur: 0.35 }); w.skillHit(t, H(0.4), ctx); }); });
        if (stage(st, 4)) land((x, y) => { const g = w.groundPoint(x, y + 2); F(w, 'oknLavaPool', { x: g.x, y: g.y, r: 30, seed: x, dur: 2.2 }); for (let k = 0.4; k < 2.2; k += 0.5) w.cpLater(k, () => hitAt(w, g.x, g.y, 30, 0.2, ctx, (e) => w.applyStatus(e, 'burn', 1))); });
        if (stage(st, 5)) land((x, y) => { F(w, 'oknPhoenix', { x, y, dur: 1.3 }); w.emit({ t: 'shake', v: 6 }); hitAt(w, x, y, 62, 2.5, ctx, (e) => w.applyStatus(e, 'burn', 3)); });
      };
    },
  },
  // 꿰뚫고 터지는 창: 달군 창끝 → 옆으로 튀는 용암 → 던진 창 → 창이 박힌 자리의 화산
  o_pierceBlast: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y, a = aimA(w); fire(w, def, ctx);
        w.cpLater(0.2, () => { const x1 = p.x, y1 = p.y;
          hitSeg(w, x0, y0, x1, y1, 14, (e) => { F(w, 'oknBrand', { id: e.id, x: e.x, y: e.y, ang: a, dur: 1 }); w.skillHit(e, H(0.25), ctx); w.applyStatus(e, 'burn', 2); });
          if (stage(st, 3)) w.cpLater(1.3, () => { for (let i = 0; i < 5; i++) { const q = (i + 0.5) / 5, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q; for (const s of [-1, 1]) { const b = a + s * 1.57, x2 = x + Math.cos(b) * 26, y2 = y + Math.sin(b) * 18, g = w.groundPoint(x2, y2);
            F(w, 'oknSpurt', { x, y, x2: g.x, y2: g.y, ft: 0.4, dur: 1.4 }); w.cpLater(0.4, () => hitAt(w, g.x, g.y, 14, 0.2, ctx, (e) => w.applyStatus(e, 'burn', 1))); } } });
          if (stage(st, 4)) { const L = w.rayLen(x1, y1, a, 120), x2 = x1 + Math.cos(a) * L, y2 = y1 + Math.sin(a) * L, ft = L / 420;
            F(w, 'oknLance', { x: x1, y: y1 - 6, x2, y2: y2 - 6, ft, stay: st >= 5 ? 1.6 : 0.4, dur: ft + (st >= 5 ? 1.6 : 0.4) }); w.cpLater(ft * 0.5, () => hitSeg(w, x1, y1, x2, y2, 10, (e) => { w.skillHit(e, H(0.7), ctx); w.applyStatus(e, 'burn', 1); }));
            if (stage(st, 5)) for (let i = 0; i < 3; i++) w.cpLater(ft + 0.4 + i * 0.4, () => { const g = w.groundPoint(x2, y2); F(w, 'oknVolcano', { x: g.x, y: g.y, i, dur: 1 }); w.emit({ t: 'shake', v: 4 }); hitAt(w, g.x, g.y, 40, 0.9, ctx, (e) => w.applyStatus(e, 'burn', 1)); }); }
        });
      };
    },
  },
};
