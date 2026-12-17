// 암살자 스킬 핵 단계 (손으로 · 2026-12-17 사용자: 스킬마다 그 스킬답게 · 단계는 진화해도 된다)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · proj(w, pr, op, ctx, st) · 그림은 render/hand/assassinfx.js
// 재료: 독 방울 · 독 웅덩이 · 마름쇠 · 쇠 이빨 덫 · 사슬 · 칼자국 · 그림자 분신 · 먹물 · 연기 · 수리검 · 칼 (빛기둥 · 맨 고리 없음)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const seed = (w) => (w.t * 7.3) % 9;
const pullTo = (e, x, y, cap = 300, k = 6) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const pick = (w, ctx, r) => (AT(ctx.target) && Math.hypot(ctx.target.x - w.player.x, ctx.target.y - w.player.y) < r + 40 ? ctx.target : w.nearestEnemy(r, false));
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
let OID = 1;

// 내 탄 하나 (빠르기는 손으로 정한 그대로 · fast)
function shoot(w, x, y, ang, sp, range, skind, hit, o = {}) {
  const pr = { owner: 'p', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: range / sp, maxLife: range / sp, dmg: 0, type: 'phys', pierce: o.pierce || 0, hit: new Set(), splash: 0,
    color: o.color || '#d8dce8', kind: 'skill', skind, big: !!o.big, rot: ang, fast: 1, straight: true, skillHit: hit, ...(o.extra || {}) };
  w.projs.push(pr); return pr;
}
// 독 웅덩이: 0.5초마다 피해 · 독 (그림 aPool · kind venom / acid / ink / smoke)
function pool(w, x, y, r, T, mul, ctx, kind = 'venom', psn = 1, slow = 0) {
  w.emit({ t: 'fin', s: 'aPool', kind, x, y, r, seed: seed(w) + x * 0.013, dur: T });
  let cd = 0.25; w.handLive({ dur: T, tick: () => { if (slow) for (const e of w.enemiesNear(x, y, r)) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); cd -= 1 / 60; if (cd > 0) return; cd = 0.5;
    for (const e of w.enemiesNear(x, y, r)) { if (mul) w.skillHit(e, H(mul), ctx); if (psn) w.applyStatus(e, kind === 'ink' ? 'bleed' : 'poison', psn); } } });
}
// 마름쇠: 밟으면 느려지고 찔린다
function caltrops(w, x, y, r, T, mul, ctx) {
  w.emit({ t: 'fin', s: 'aCaltrop', x, y, r, seed: seed(w) + y * 0.01, dur: T });
  let cd = 0.3; w.handLive({ dur: T, tick: () => { for (const e of w.enemiesNear(x, y, r)) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); cd -= 1 / 60; if (cd > 0) return; cd = 0.5; for (const e of w.enemiesNear(x, y, r)) { w.skillHit(e, H(mul), ctx); w.applyStatus(e, 'bleed', 1); } } });
}
// 칼자국 하나 (그림 aCut) — 바로 또는 늦게 피해
function cut(w, e, ctx, mul, o = {}) { if (!AT(e)) return; w.emit({ t: 'fin', s: 'aCut', id: e.id, x: e.x, y: e.y, ang: o.ang ?? (w.t * 2.7) % TAU, pal: o.pal || 'shadow', big: o.big, dur: 0.4 }); w.skillHit(e, H(mul), ctx); if (o.bleed) w.applyStatus(e, 'bleed', o.bleed); }
// 그림자 분신이 (x, y) 에 섰다가 사라진다 (그림 aClone)
function clone(w, x, y, dur, o = {}) { const id = OID++; w.emit({ t: 'fin', s: 'aClone', oid: id, x, y, face: o.face ?? 1, pose: o.pose || 'stand', dur }); return id; }
// 미끼 분신: 둘레 적을 끈다
function decoy(w, x, y, T, r = 120) { w.handLive({ dur: T, tick: () => { for (const e of w.enemiesNear(x, y, r)) { if (e.def.ai === 'dummy' || e.def.boss) continue; e.lureT = 0.2; e.lureX = x; e.lureY = y; e.windT = 0; } } }); }

export const HAND_ASSASSIN = {
  // 맹독 화살: 독이 떨어지는 길 → 꿰뚫을수록 짙어지는 독 → 박힌 화살에서 피는 독꽃 → 역병 화살(맞은 적이 독을 품었다 터진다)
  toxicArrow: {
    proj(w, pr, op, ctx, st) {
      pr.hand = 'venomArrow'; pr.hst = st; let n = 0;
      if (st >= 2) { let lx = pr.x, ly = pr.y; const f0 = pr.onFly; pr.onFly = (q) => { f0?.(q); if (Math.hypot(q.x - lx, q.y - ly) < (st >= 5 ? 22 : 30)) return; lx = q.x; ly = q.y; const g = w.groundPoint(q.x, q.y + 4);
        w.emit({ t: 'fin', s: 'aDrip', x: q.x, y: q.y, gy: g.y, dur: 0.35 }); w.cpLater(0.3, () => pool(w, g.x, g.y, st >= 5 ? 14 : 11, 2, 0.08, ctx, 'venom', 1)); }; }
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0(e, q); n++;
        if (st >= 3) { w.applyStatus(e, 'poison', n); const an = Math.atan2(q.vy, q.vx); w.emit({ t: 'fin', s: 'aSpray', x: e.x, y: e.y, ang: an, n, dur: 0.45 });
          for (const o of w.enemiesNear(e.x + Math.cos(an) * 22, e.y + Math.sin(an) * 22, 22)) if (o !== e) { w.skillHit(o, H(0.25 * n), ctx); w.applyStatus(o, 'poison', 1); } }
        if (st >= 5) { w.emit({ t: 'fin', s: 'aInfect', id: e.id, x: e.x, y: e.y, dur: 2.5 }); let gone = false;
          const boom = () => { if (gone) return; gone = true; const x = e.x, y = e.y; w.emit({ t: 'fin', s: 'aPlague', x, y, r: 44, dur: 0.8 }); w.emit({ t: 'shake', v: 2 });
            for (const o of w.enemiesNear(x, y, 44)) { w.skillHit(o, H(1.2), ctx); w.applyStatus(o, 'poison', 3); } pool(w, x, y, 26, 3, 0.1, ctx, 'venom', 1); };
          w.handLive({ dur: 2.5, tick: () => { if (e.dead) { boom(); return false; } } }); w.cpLater(2.5, boom); } };
      if (st >= 4) { const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); const g = w.groundPoint(q.x, q.y + 3), an = Math.atan2(q.vy, q.vx);
        w.emit({ t: 'fin', s: 'aBloom', x: g.x, y: g.y, ang: an, at: 0.6, big: st >= 5, dur: 1.4 });
        w.cpLater(0.6, () => { const r = st >= 5 ? 40 : 30; for (const e of w.enemiesNear(g.x, g.y, r)) { w.skillHit(e, H(st >= 5 ? 0.9 : 0.6), ctx); w.applyStatus(e, 'poison', 2); } }); }; }
    },
  },
  // 약점 표식: 갈라진 눈이 붙어 벤다 → 약점이 드러날 때마다 칼자국 → 표식이 다른 적에게 옮는다 → 등 뒤에 선 그림자가 꿰뚫는다
  weakMark: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const e = pick(w, ctx, 180); if (e) ctx.target = e; fire(w, def, ctx); if (!AT(e)) return;
        const T = 8; w.emit({ t: 'fin', s: 'aEye', id: e.id, x: e.x, y: e.y, dur: st >= 5 ? 3 : T });
        w.cpLater(1, () => cut(w, e, ctx, 0.7, { big: true }));
        if (st >= 3) for (let k = 1.6; k <= 6.6; k += 1) w.cpLater(k, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'aWeakSpot', id: e.id, x: e.x, y: e.y, i: Math.round(k), dur: 0.5 }); w.cpLater(0.25, () => cut(w, e, ctx, 0.2)); });
        if (st >= 4) { let jumped = false; const jump = () => { if (jumped) return; jumped = true; const o = nearest(w, e.x, e.y, 160, new Set([e])); if (!o) return;
          w.emit({ t: 'fin', s: 'aMarkJump', id: e.id, id2: o.id, x: e.x, y: e.y, x2: o.x, y2: o.y, dur: 0.5 }); o.st.weak = Math.max(o.st.weak || 0, 6); o.st.weakK = Math.max(o.st.weakK || 0, 1.35);
          w.cpLater(0.45, () => { if (!AT(o)) return; w.emit({ t: 'fin', s: 'aEye', id: o.id, x: o.x, y: o.y, dur: 6 }); cut(w, o, ctx, 0.5, { big: true }); }); };
          w.handLive({ dur: 4, tick: () => { if (e.dead) { jump(); return false; } } }); w.cpLater(4, jump); }
        if (st >= 5) w.cpLater(2.5, () => { if (!AT(e)) return; const p = w.player, side = e.x >= p.x ? 1 : -1, x = e.x + side * 20, y = e.y;
          clone(w, x, y, 0.9, { face: -side, pose: 'thrust' }); w.emit({ t: 'fin', s: 'aPierce', id: e.id, x: e.x, y: e.y, side: -side, at: 0.3, dur: 0.9 });
          w.cpLater(0.3, () => { if (!AT(e)) return; w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.08 }); w.skillHit(e, H(e.hp < e.maxHp * 0.3 ? 4.5 : 3), ctx); w.applyStatus(e, 'bleed', 3); }); });
      };
    },
  },
  // 수리검 부채: 튕겨 다음 적에게 → 박혔다 피를 내며 빠진다 → 돌아온다 → 큰 수리검이 나가 갈아 대고 돌아온다
  shurikenFan: {
    cast(w, ctx, def, opt, st) {
      if (st < 5) return;
      ctx.handFire = () => { fire(w, def, ctx);
        const p = w.player, an = Math.atan2(p.aimY, p.aimX), id = OID++, R = 170, o = { x: p.x, y: p.y - 4 }, hb = w.hobj ||= {};
        let i = Math.ceil(R / 16); while (i > 0 && w.wallAt(p.x + Math.cos(an) * i * 16, p.y + Math.sin(an) * i * 16)) i--; const D = Math.max(40, i * 16);
        w.emit({ t: 'fin', s: 'aBigStar', oid: id, x: o.x, y: o.y, dur: 2.0 }); let tk = 0;
        w.handLive({ dur: 2.0, tick: (h) => { const a = h.age; let x, y;
          if (a < 0.35) { const k = a / 0.35; x = o.x + Math.cos(an) * D * (1 - (1 - k) ** 2); y = o.y + Math.sin(an) * D * (1 - (1 - k) ** 2); }
          else if (a < 1.5) { x = o.x + Math.cos(an) * D; y = o.y + Math.sin(an) * D; }
          else { const k = (a - 1.5) / 0.5, sx = o.x + Math.cos(an) * D, sy = o.y + Math.sin(an) * D; x = sx + (p.x - sx) * k * k; y = sy + (p.y - 4 - sy) * k * k; }
          hb[id] = { x, y }; if ((tk -= 1 / 60) > 0) return; tk = 0.15;
          for (const e of w.enemiesNear(x, y + 4, 24)) { w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'bleed', 1); } } });
      };
    },
    proj(w, pr, op, ctx, st) {
      const h0 = pr.skillHit; let ric = pr.ric;
      if (st >= 4 && !pr.child) { const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); const p = w.player, d = Math.hypot(p.x - q.x, p.y - 4 - q.y); if (AT(pr.lastE)) { w.skillHit(pr.lastE, H(0.4), ctx); w.applyStatus(pr.lastE, 'bleed', 1); } if (d < 20) return; // 돌아온다: 박힌 적에게서 빠지며 한 번 더 베고 내 손으로
        shoot(w, q.x, q.y, Math.atan2(p.y - 4 - q.y, p.x - q.x), 380, d, 'shuriken', (t) => w.skillHit(t, H(0.4), ctx), { pierce: 99, extra: { child: true, ghostWall: true } }); }; }
      pr.skillHit = (e, q) => { h0(e, q); pr.lastE = e;
        if (st >= 3) { const sd = (w.t * 31 + e.id) % TAU; w.emit({ t: 'fin', s: 'aStuck', id: e.id, x: e.x, y: e.y, a: sd, dur: 1.6 });
          w.cpLater(1.5, () => { if (!AT(e)) return; w.skillHit(e, H(0.2), ctx); w.applyStatus(e, 'bleed', 1); w.emit({ t: 'fin', s: 'aPop', x: e.x, y: e.y, a: sd, dur: 0.4 }); }); }
        if (st >= 2 && !ric && !pr.child) { ric = true; const o = nearest(w, e.x, e.y, 110, new Set([e])); if (!o) return;
          shoot(w, e.x, e.y - 4, Math.atan2(o.y - e.y, o.x - e.x), 420, 130, 'shuriken', (t) => w.skillHit(t, H(0.25), ctx), { extra: { child: true, ric: true } }); } };
    },
  },
  // 덫 설치: 쇠 이빨이 문다 → 사슬이 튀어 둘레 적을 끌어 묶는다 → 작은 덫 둘을 더 던진다 → 땅이 꺼진 가시 구덩이
  snare: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const before = new Set(w.zones); fire(w, def, ctx);
        const z = w.zones.find((q) => !before.has(q) && q.kind === 'trap'); if (!z) return;
        w.emit({ t: 'fin', s: 'aTrapSet', x: z.x, y: z.y, dur: 0.6 });
        const bite = (e, zz, k = 1) => { w.emit({ t: 'fin', s: 'aJaws', x: zz.x, y: zz.y, id: e.id, small: k < 1, dur: 0.7 }); w.skillHit(e, H(0.4 * k), ctx); w.applyStatus(e, 'bleed', Math.round(3 * k)); };
        z.onSpring = (e) => {
          if (st >= 2) bite(e, z);
          if (st >= 3) { const L = w.enemies.filter((o) => AT(o) && o !== e && Math.hypot(o.x - z.x, o.y - z.y) < 80).slice(0, 4);
            for (const o of L) { w.emit({ t: 'fin', s: 'aTrapChain', x: z.x, y: z.y, id: o.id, x2: o.x, y2: o.y, dur: 1.1 }); w.cpLater(0.15, () => { if (!AT(o)) return; pullTo(o, z.x, z.y, 220, 5); w.skillHit(o, H(0.3), ctx); o.rooted = Math.max(o.rooted || 0, 1); }); } }
          if (st >= 4) for (const s of [-1, 1]) { const an = seed(w) + s * 1.4, tx = z.x + Math.cos(an) * 34, ty = z.y + Math.sin(an) * 22, g = w.groundPoint(tx, ty);
            w.emit({ t: 'fin', s: 'aTrapToss', x: z.x, y: z.y, x2: g.x, y2: g.y, dur: 0.45 });
            w.cpLater(0.4, () => { const m = { kind: 'trap', x: g.x, y: g.y, r: 14, t: 12, max: 12, tick: 0, atk: ctx.atk * ctx.bonus * 0.5, mini: true }; m.onSpring = (q) => bite(q, m, 0.6); w.zones.push(m); w.emit({ t: 'fin', s: 'aTrapSet', x: g.x, y: g.y, small: true, dur: 0.6 }); }); }
          if (st >= 5) { const x = z.x, y = z.y, R = 50; w.emit({ t: 'fin', s: 'aPit', x, y, r: R, dur: 2.6 }); w.emit({ t: 'shake', v: 4 });
            for (const o of w.enemiesNear(x, y, R)) { w.stunE(o, stunK(o, 1.5)); pullTo(o, x, y, 120, 3); }
            for (let k = 0; k < 3; k++) w.cpLater(0.4 + k * 0.6, () => { for (const o of w.enemiesNear(x, y, R)) { w.skillHit(o, H(0.8), ctx); w.applyStatus(o, 'bleed', 1); } }); }
        };
      };
    },
  },
  // 후퇴 사격: 떠난 자리에 마름쇠 → 꿰는 독침 → 떠난 자리에 덫 → 남은 그림자가 한 번 더 불고 독으로 터진다
  retreatShot: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y, face = p.aimX >= 0 ? 1 : -1; fire(w, def, ctx);
        caltrops(w, x0, y0, 30, 4, 0.15, ctx);
        if (st >= 4) { const z = { kind: 'trap', x: x0, y: y0 + 2, r: 18, t: 15, max: 15, tick: 0, atk: ctx.atk * ctx.bonus }; w.zones.push(z); w.emit({ t: 'fin', s: 'aTrapSet', x: z.x, y: z.y, dur: 0.6 });
          z.onSpring = (e) => { w.emit({ t: 'fin', s: 'aJaws', x: z.x, y: z.y, id: e.id, dur: 0.7 }); w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'bleed', 2); }; }
        if (st >= 5) { clone(w, x0, y0, 1.3, { face, pose: 'blow' });
          for (let i = 0; i < 7; i++) w.cpLater(0.3 + i * 0.05, () => { const e = nearest(w, x0, y0, 220); const an = e ? Math.atan2(e.y - y0, e.x - x0) : (face > 0 ? 0 : Math.PI);
            shoot(w, x0 + Math.cos(an) * 6, y0 - 8, an + (i - 3) * 0.08, 520, 220, 'dart', (t) => { w.skillHit(t, H(0.6), ctx); w.applyStatus(t, 'poison', 2); }, { color: '#9ad040' }); });
          w.cpLater(1.2, () => { w.emit({ t: 'fin', s: 'aPlague', x: x0, y: y0, r: 40, dark: true, dur: 0.8 }); for (const e of w.enemiesNear(x0, y0, 40)) { w.skillHit(e, H(0.9), ctx); w.applyStatus(e, 'poison', 3); } }); }
      };
    },
    proj(w, pr, op, ctx, st) {
      if (st < 3) return; pr.hand = 'pinDart';
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0(e, q); w.applyStatus(e, 'poison', 1); e.st.slowZ = Math.max(e.st.slowZ || 0, 1.5); w.emit({ t: 'fin', s: 'aPin', id: e.id, x: e.x, y: e.y, a: Math.atan2(q.vy, q.vx), dur: 1.5 }); };
    },
  },
  // 독침 난사: 맞으면 독이 튄다 → 더 짙은 독 → 넷째 숨에 굵은 독바늘 → 독이 가득 찬 적에게서 바늘이 사방으로 솟는다
  dartFan: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => { fire(w, def, ctx); ctx.quill = new Set();
        if (st >= 4) w.cpLater(0.72, () => { const p = w.player, e = pick(w, ctx, 220), an = e ? Math.atan2(e.y - p.y, e.x - p.x) : Math.atan2(p.aimY, p.aimX);
          w.emit({ t: 'fin', s: 'aPuff', x: p.x + Math.cos(an) * 8, y: p.y - 8, ang: an, dur: 0.4 });
          const pr = shoot(w, p.x + Math.cos(an) * 8, p.y - 6, an, 560, 240, 'dart', (t) => { w.skillHit(t, H(1.2), ctx); w.applyStatus(t, 'poison', 3); w.emit({ t: 'fin', s: 'aSpray', x: t.x, y: t.y, ang: an, n: 3, dur: 0.45 }); }, { pierce: 99, color: '#9ad040' });
          pr.hand = 'bigNeedle'; }); };
    },
    proj(w, pr, op, ctx, st) {
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0(e, q);
        if (st >= 3) w.applyStatus(e, 'poison', 1);
        w.emit({ t: 'fin', s: 'aSplat', x: e.x, y: e.y, ang: Math.atan2(q.vy, q.vx), dur: 0.4 });
        for (const o of w.enemiesNear(e.x, e.y, 18)) if (o !== e) w.skillHit(o, H(0.15), ctx);
        if (st >= 5 && (e.st.poison?.n || 0) >= 8 && ctx.quill && !ctx.quill.has(e)) { ctx.quill.add(e); w.emit({ t: 'fin', s: 'aQuills', id: e.id, x: e.x, y: e.y, dur: 0.6 });
          w.cpLater(0.35, () => { if (!AT(e)) return; for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2; shoot(w, e.x, e.y - 4, an, 380, 110, 'dart', (t) => { if (t === e) return; w.skillHit(t, H(0.3), ctx); w.applyStatus(t, 'poison', 1); }, { color: '#9ad040', extra: { hit: new Set([e.id]) } }); } w.skillHit(e, H(0.6), ctx); }); } };
    },
  },
  // 연막탄: 연기 속에서 칼이 날아온다 → 매운 연기 → 연기 속 분신이 적을 끈다 → 칠흑 연막(사방에서 그림자 칼)
  smokeBomb: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y + 2, R = 66, T = 6; fire(w, def, ctx);
        if (st >= 5) w.emit({ t: 'fin', s: 'aBlackSmoke', x, y, r: R, dur: 2.6 });
        let kt = 0.5; w.handLive({ dur: T, tick: (h) => { if ((kt -= 1 / 60) > 0) return; kt = 0.8; const e = nearest(w, x, y, R + 60); if (!e) return; const sx = x + (Math.random() - 0.5) * R, sy = y + (Math.random() - 0.5) * R * 0.5;
          shoot(w, sx, sy - 8, Math.atan2(e.y - sy, e.x - sx), 460, 200, 'knife', (t) => w.skillHit(t, H(0.4), ctx)); w.emit({ t: 'fin', s: 'aSmokeOut', x: sx, y: sy, dur: 0.4 }); } });
        if (st >= 3) { let cd = 0.3; w.handLive({ dur: T, tick: () => { const L = w.enemiesNear(x, y, R); for (const e of L) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5;
          for (const e of L) { w.skillHit(e, H(0.05), ctx); if (Math.random() < 0.5) w.emit({ t: 'fin', s: 'aCough', id: e.id, x: e.x, y: e.y, dur: 0.6 }); } } }); }
        if (st >= 4) for (const s of [-1, 1]) { const dx = x + s * 30, dy = y - 4; clone(w, dx, dy, 3, { face: -s, pose: 'crouch' }); decoy(w, dx, dy, 3);
          w.cpLater(3, () => { w.emit({ t: 'fin', s: 'aDecoyPop', x: dx, y: dy, dur: 0.6 }); for (const e of w.enemiesNear(dx, dy, 40)) w.skillHit(e, H(0.6), ctx); }); }
        if (st >= 5) { for (let k = 0; k < 8; k++) w.cpLater(0.3 + k * 0.25, () => { const L = w.enemiesNear(x, y, R + 10); const e = L[k % Math.max(1, L.length)]; if (e) cut(w, e, ctx, 0.4, { ang: k * 1.9 }); });
          w.cpLater(2.4, () => { w.emit({ t: 'fin', s: 'aShadeBurst', x, y, r: R, dur: 0.7 }); w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(x, y, R + 10)) w.skillHit(e, H(1.2), ctx); }); }
      };
    },
  },
  // 급습: 떠난 자리의 잔상도 찌른다 → 쌓인 출혈을 찢어 터뜨린다 → 다음 적의 등 뒤로 한 번 더 → 엇갈린 X 칼자국이 터진다
  ambush: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y; w.runOp(def.do[0], ctx); const e = ctx.target; w.runOp(def.do[1], ctx); if (!AT(e) || (p.x === x0 && p.y === y0)) return;
        w.emit({ t: 'fin', s: 'aGhostDash', x: x0, y: y0, x2: e.x, y2: e.y, id: e.id, dur: 0.5 }); w.cpLater(0.2, () => cut(w, e, ctx, 0.5, { pal: 'shadow' }));
        let last = e;
        if (st >= 3) w.cpLater(0.42, () => { if (!AT(e)) return; const n = Math.min(10, (e.st.bleed?.n || 0) + 2); w.applyStatus(e, 'bleed', 2); w.emit({ t: 'fin', s: 'aBloodRip', id: e.id, x: e.x, y: e.y, n, dur: 0.6 }); w.skillHit(e, H(0.1 * n), ctx); });
        if (st >= 4) w.cpLater(0.5, () => { const o = nearest(w, p.x, p.y, 140, new Set([e])); if (!o) return; const c2 = { ...ctx, target: o }; w.runOp({ op: 'behind', range: 160 }, c2); last = o;
          w.cpLater(0.08, () => cut(w, o, ctx, 1.2, { big: true, bleed: 1 })); });
        if (st >= 5) w.cpLater(0.7, () => { const t = AT(last) ? last : e; if (!AT(t)) return; w.emit({ t: 'fin', s: 'aXCut', id: t.id, x: t.x, y: t.y, at: 0.35, dur: 0.9 });
          w.cpLater(0.35, () => { if (!AT(t)) return; w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.07 }); w.skillHit(t, H(2.5), ctx); w.applyStatus(t, 'bleed', 3); for (const o of w.enemiesNear(t.x, t.y, 34)) if (o !== t) w.skillHit(o, H(0.8), ctx); }); });
      };
    },
  },
  // 산성비: 산성 웅덩이 → 갑옷을 녹인다 → 비구름이 적을 따라간다 → 구름이 모여 폭우가 쏟아지고 땅이 끓어 터진다
  acidRain: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), c2 = { ...ctx, auto: true, point: c, target: null }, R = def.do[0].r; for (const op of def.do) w.runOp(op, c2);
        for (let i = 0; i < 3; i++) { const an = seed(w) + i * TAU / 3, g = w.groundPoint(c.x + Math.cos(an) * R * 0.5, c.y + Math.sin(an) * R * 0.3); pool(w, g.x, g.y, 14, 4, 0.15, ctx, 'acid', 1); }
        if (st >= 3) for (const e of w.enemiesNear(c.x, c.y, R)) { e.st.weak = Math.max(e.st.weak || 0, 5); e.st.weakK = Math.max(e.st.weakK || 0, 1.35); w.emit({ t: 'fin', s: 'aMelt', id: e.id, x: e.x, y: e.y, dur: 2 }); }
        if (st >= 4) { const e = nearest(w, c.x, c.y, R + 40); const id = OID++, hb = w.hobj ||= {}; let x = c.x, y = c.y, tk = 0.2;
          w.emit({ t: 'fin', s: 'aCloud', oid: id, x, y, dur: 4 });
          w.handLive({ dur: 4, tick: () => { const t = AT(e) ? e : nearest(w, x, y, 160); if (t) { x += (t.x - x) * 0.04; y += (t.y - y) * 0.04; } hb[id] = { x, y }; if ((tk -= 1 / 60) > 0) return; tk = 0.4; for (const o of w.enemiesNear(x, y, 26)) { w.skillHit(o, H(0.2), ctx); w.applyStatus(o, 'poison', 1); } } }); }
        if (st >= 5) { w.emit({ t: 'fin', s: 'aDeluge', x: c.x, y: c.y, r: 72, at: 1.4, dur: 2.4 });
          w.cpLater(1.4, () => { w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(c.x, c.y, 72)) { w.skillHit(e, H(2.2), ctx); w.applyStatus(e, 'poison', 4); } pool(w, c.x, c.y, 50, 4, 0.15, ctx, 'acid', 1); }); }
      };
    },
  },
  // 천 갈래 베기: 남는 칼자국 → 지나간 길에 피 보라 → 마지막에 뛰어올라 내리찍는다 → 벤 적들을 잇는 칼실이 한꺼번에 긋는다
  thousandCuts: {
    cast(w, ctx, def, opt, st) {
      const cuts = new Map(); const T = def.do[0].dur;
      ctx.onDance = (e, D) => { cuts.set(e, (cuts.get(e) || 0) + 1);
        w.emit({ t: 'fin', s: 'aScar', id: e.id, x: e.x, y: e.y, ang: D.ang, dur: 1 }); w.cpLater(0.8, () => { if (AT(e)) { w.skillHit(e, H(0.4), ctx); w.emit({ t: 'fin', s: 'aScarPop', x: e.x, y: e.y, ang: D.ang, dur: 0.35 }); } });
        if (st >= 3) { w.emit({ t: 'fin', s: 'aBloodLine', x: D.x0, y: D.y0, x2: D.x1, y2: D.y1, dur: 1.2 }); hitSeg(w, D.x0, D.y0, D.x1, D.y1, 10, (o) => { if (o !== e) { w.skillHit(o, H(0.25), ctx); w.applyStatus(o, 'bleed', 1); } }); w.applyStatus(e, 'bleed', 1); } };
      if (st >= 4) w.cpLater(T + 0.1, () => { const p = w.player, L = w.enemiesNear(p.x, p.y, 140); if (!L.length) return; let b = L[0], bn = -1; for (const e of L) { const n = w.enemiesNear(e.x, e.y, 50).length; if (n > bn) { bn = n; b = e; } }
        const x = b.x, y = b.y; w.emit({ t: 'fin', s: 'aDrop', x0: p.x, y0: p.y, x, y, at: 0.35, dur: 1.2 });
        w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(x, y, 50)) w.skillHit(e, H(1.5), ctx); }); });
      if (st >= 5) w.cpLater(T + 0.9, () => { const L = [...cuts.keys()].filter(AT); if (!L.length) return; w.emit({ t: 'fin', s: 'aWeb', ids: L.map((e) => e.id), at: 0.45, dur: 1.1 });
        w.cpLater(0.45, () => { w.emit({ t: 'hitstop', v: 0.08 }); w.emit({ t: 'shake', v: 5 }); for (const e of L) if (AT(e)) w.skillHit(e, H(1.6 + 0.2 * Math.min(8, cuts.get(e))), ctx); }); });
    },
  },
  // 그림자 춤: 지나간 자리에 잔상이 남아 한 번 더 → 먹물 발자국 → 분신 둘이 함께 춘다 → 여섯 그림자가 가장 센 적을 한꺼번에 꿰뚫는다
  shadowDance: {
    cast(w, ctx, def, opt, st) {
      const T = def.do[0].dur, p = w.player;
      ctx.onDance = (e, D) => {
        clone(w, D.x0, D.y0, 0.55, { face: D.x1 >= D.x0 ? 1 : -1, pose: 'dash' }); w.cpLater(0.4, () => cut(w, e, ctx, 0.3, { ang: D.ang + 1.2 }));
        if (st >= 3) { const g = w.groundPoint((D.x0 + D.x1) / 2, (D.y0 + D.y1) / 2); pool(w, g.x, g.y, 16, 2, 0.1, ctx, 'ink', 0, true); } };
      if (st >= 4) for (let s = 0; s < 2; s++) { const id = OID++, hb = w.hobj ||= {}; let x = p.x + (s ? 20 : -20), y = p.y, tx = x, ty = y, cd = 0.1 + s * 0.16, tgt = null;
        w.emit({ t: 'fin', s: 'aDancer', oid: id, x, y, dur: T + 0.2 });
        w.handLive({ dur: T + 0.2, tick: () => { x += (tx - x) * 0.35; y += (ty - y) * 0.35; hb[id] = { x, y, fx: tx >= x ? 1 : -1 }; if ((cd -= 1 / 60) > 0) return; cd = 0.33;
          const L = w.enemiesNear(p.x, p.y, 140).filter((e) => e !== tgt); if (!L.length) return; tgt = L[(Math.random() * L.length) | 0]; const an = Math.atan2(tgt.y - y, tgt.x - x); tx = tgt.x + Math.cos(an) * 18; ty = tgt.y + Math.sin(an) * 18;
          const t = tgt; w.cpLater(0.06, () => cut(w, t, ctx, 0.5, { ang: an })); } }); }
      if (st >= 5) w.cpLater(T + 0.1, () => { const L = w.enemiesNear(p.x, p.y, 160); if (!L.length) return; const e = L.reduce((a, b) => (b.hp > a.hp ? b : a));
        w.emit({ t: 'fin', s: 'aSurround', id: e.id, x: e.x, y: e.y, at: 0.5, dur: 1.1 });
        w.cpLater(0.5, () => { if (!AT(e)) return; w.emit({ t: 'hitstop', v: 0.1 }); w.emit({ t: 'shake', v: 5 }); for (let i = 0; i < 6; i++) w.skillHit(e, H(0.8), ctx); w.applyStatus(e, 'bleed', 4); for (const o of w.enemiesNear(e.x, e.y, 40)) if (o !== e) w.skillHit(o, H(0.8), ctx); }); });
    },
  },
  // 그림자 이동: 떠난 자리에 그림자 웅덩이가 발을 묶는다 → 나타나며 둘레를 벤다 → 그림자 손이 둘레 적을 끌어온다 → 두 자리에 그림자 문이 열리고 칼이 오간다
  shadowStep: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y; fire(w, def, ctx); const x1 = p.x, y1 = p.y; if (Math.hypot(x1 - x0, y1 - y0) < 8) return;
        w.emit({ t: 'fin', s: 'aShadePool', x: x0, y: y0 + 2, r: 26, dur: 2.2 }); const got = new Set();
        w.handLive({ dur: 2.2, tick: () => { for (const e of w.enemiesNear(x0, y0, 26)) if (!got.has(e)) { got.add(e); e.rooted = Math.max(e.rooted || 0, 1); w.stunE(e, stunK(e, 0.6)); w.skillHit(e, H(0.1), ctx); w.emit({ t: 'fin', s: 'aGrab', id: e.id, x: e.x, y: e.y, dur: 1 }); } } });
        if (st >= 3) { w.emit({ t: 'fin', s: 'aArc', x: x1, y: y1, r: 46, dur: 0.45 }); for (const e of w.enemiesNear(x1, y1, 46)) w.skillHit(e, H(0.6), ctx); }
        if (st >= 4) for (const e of w.enemies.filter((o) => AT(o) && Math.hypot(o.x - x1, o.y - y1) < 110).slice(0, 2)) { w.emit({ t: 'fin', s: 'aTendril', x: x1, y: y1, id: e.id, x2: e.x, y2: e.y, dur: 0.7 });
          w.cpLater(0.2, () => { if (!AT(e)) return; pullTo(e, x1, y1, 240, 5); w.skillHit(e, H(0.4), ctx); }); }
        if (st >= 5) { w.emit({ t: 'fin', s: 'aGate', x: x0, y: y0, x2: x1, y2: y1, at: 0.3, dur: 1.8 });
          for (let k = 0; k < 4; k++) w.cpLater(0.35 + k * 0.25, () => hitSeg(w, x0, y0, x1, y1, 14, (e) => w.skillHit(e, H(0.6), ctx)));
          w.cpLater(1.4, () => { w.emit({ t: 'shake', v: 3 }); hitSeg(w, x0, y0, x1, y1, 18, (e) => { w.skillHit(e, H(1.2), ctx); w.applyStatus(e, 'bleed', 2); }); }); }
      };
    },
  },
  // 은신: 그림자 안개 → 드러나는 순간 칼 다섯 → 숨은 자리의 분신이 적을 끌고 터진다 → 드러나는 순간 가장 가까운 적 등 뒤의 거대한 칼
  stealth: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y, T = def.do[0].dur; fire(w, def, ctx);
        pool(w, x0, y0 + 2, 40, 4, 0.1, ctx, 'smoke', 0);
        if (st >= 4) { clone(w, x0, y0, 3, { face: p.aimX >= 0 ? 1 : -1, pose: 'stand' }); decoy(w, x0, y0, 3);
          w.cpLater(3, () => { w.emit({ t: 'fin', s: 'aDecoyPop', x: x0, y: y0, dur: 0.6 }); for (const e of w.enemiesNear(x0, y0, 40)) w.skillHit(e, H(0.7), ctx); }); }
        if (st >= 3) { let done = false; w.handLive({ dur: T + 0.3, tick: (h) => { if (done || (p.stealthT > 0 && h.age < T)) return; done = true;
          for (let i = 0; i < 5; i++) shoot(w, p.x, p.y - 6, i * TAU / 5 + 0.3, 440, 150, 'knife', (t) => w.skillHit(t, H(0.4), ctx));
          w.emit({ t: 'fin', s: 'aReveal', x: p.x, y: p.y, dur: 0.5 });
          if (st >= 5) { const e = nearest(w, p.x, p.y, 200); if (e) { const side = e.x >= p.x ? 1 : -1; w.emit({ t: 'fin', s: 'aHugeCut', id: e.id, x: e.x, y: e.y, side, at: 0.25, dur: 0.9 });
            w.cpLater(0.25, () => { if (!AT(e)) return; w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.09 }); w.skillHit(e, H(2.6), ctx); w.applyStatus(e, 'bleed', 3); for (const o of w.enemiesNear(e.x, e.y, 36)) if (o !== e) w.skillHit(o, H(0.8), ctx); }); } }
          return false; } }); }
      };
    },
  },
  // 미끼: 독 묻은 고기 → 끝에 고기가 터진다 → 둘레에 마름쇠 울타리 → 몰려든 적 위로 화살비
  bait: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const before = new Set(w.zones); fire(w, def, ctx); const z = w.zones.find((q) => !before.has(q) && q.kind === 'bait'); if (!z) return; const x = z.x, y = z.y, T = z.max;
        w.emit({ t: 'fin', s: 'aMeat', x, y, venom: true, dur: T });
        let cd = 0.4; w.handLive({ dur: T, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of w.enemiesNear(x, y, 40)) { w.skillHit(e, H(0.1), ctx); w.applyStatus(e, 'poison', 1); } } });
        if (st >= 3) w.cpLater(T, () => { w.emit({ t: 'fin', s: 'aMeatBurst', x, y, dur: 0.8 }); w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(x, y, 50)) { w.skillHit(e, H(0.8), ctx); w.applyStatus(e, 'poison', 3); } });
        if (st >= 4) for (let i = 0; i < 3; i++) { const an = seed(w) + i * TAU / 3, g = w.groundPoint(x + Math.cos(an) * 36, y + Math.sin(an) * 22); caltrops(w, g.x, g.y, 22, T, 0.1, ctx); }
        if (st >= 5) for (let i = 0; i < 12; i++) w.cpLater(2 + i * 0.12, () => { const an = i * 2.4, d = 8 + (i * 13) % 34, tx = x + Math.cos(an) * d, ty = y + Math.sin(an) * d * 0.6;
          w.emit({ t: 'fin', s: 'aRainArrow', x: tx, y: ty, at: 0.22, dur: 0.9 }); w.cpLater(0.22, () => { for (const e of w.enemiesNear(tx, ty, 16)) w.skillHit(e, H(0.6), ctx); }); });
      };
    },
  },
  // 맹독 폭발: 독 씨앗을 먼저 심는다 → 터진 자리에 독 웅덩이 → 다시 독이 오른 적이 한 번 더 터진다 → 가장 독이 짙은 적에게서 맹독의 꽃이 핀다
  venomBurst: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, L = w.enemies.filter((e) => AT(e) && Math.hypot(e.x - p.x, e.y - p.y) < 140).slice(0, 4);
        for (const e of L) { w.emit({ t: 'fin', s: 'aSeed', x: p.x, y: p.y - 6, id: e.id, x2: e.x, y2: e.y, ft: 0.25, dur: 0.4 }); w.cpLater(0.25, () => { if (AT(e)) w.applyStatus(e, 'poison', 3); }); }
        w.cpLater(L.length ? 0.32 : 0, () => {
          const snap = w.enemies.filter((e) => AT(e) && e.st.poison).map((e) => ({ e, n: e.st.poison.n, x: e.x, y: e.y }));
          w.runOp(op, ctx);
          if (st >= 3) for (const s of snap) pool(w, s.x, s.y, 18, 3, 0.1, ctx, 'venom', 1);
          if (st >= 4) w.cpLater(1.2, () => { for (const s of snap) { const e = s.e; if (!AT(e) || !e.st.poison) continue; const n = e.st.poison.n; e.st.poison = null;
            w.emit({ t: 'fin', s: 'aPlague', x: e.x, y: e.y, r: 34, dur: 0.7 }); w.skillHit(e, { mul: op.mul * n * 0.5, scaleRes: true }, ctx); for (const o of w.enemiesNear(e.x, e.y, 34)) if (o !== e) w.skillHit(o, H(0.3), ctx); } });
          if (st >= 5 && snap.length) { const b = snap.reduce((a, c) => (c.n > a.n ? c : a)), e = b.e, n = Math.min(10, b.n);
            w.emit({ t: 'fin', s: 'aFlower', id: e.id, x: b.x, y: b.y, at: 1, dur: 1.8 });
            w.cpLater(1, () => { const x = AT(e) ? e.x : b.x, y = AT(e) ? e.y : b.y; w.emit({ t: 'shake', v: 5 }); for (const o of w.enemiesNear(x, y, 80)) { w.skillHit(o, H(2 + 0.2 * n), ctx); w.applyStatus(o, 'poison', 3); } pool(w, x, y, 40, 3, 0.12, ctx, 'venom', 1); }); }
        });
      };
    },
  },
  // 그림자 꿰기: 묶인 적 밑에서 먹물 가시 → 먹물이 적을 끌어당긴다 → 풀릴 때 먹물이 터진다 → 먹물 바다(가라앉히고 칼날이 솟는다)
  shadowBind: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y; w.runOp(op, ctx); const L = w.enemiesNear(x, y, op.r);
        for (const e of L) w.cpLater(0.25, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'aInkSpike', id: e.id, x: e.x, y: e.y, dur: 0.9 }); w.skillHit(e, H(0.4), ctx); });
        if (st >= 3) for (const e of L) { w.emit({ t: 'fin', s: 'aTendril', x, y, id: e.id, x2: e.x, y2: e.y, ink: true, dur: 0.6 }); w.cpLater(0.15, () => { if (AT(e) && Math.hypot(e.x - x, e.y - y) > 30) pullTo(e, x, y, 200, 3); }); }
        if (st >= 4) w.cpLater(3, () => { for (const e of L) if (AT(e)) { w.emit({ t: 'fin', s: 'aInkBurst', x: e.x, y: e.y, dur: 0.6 }); for (const o of w.enemiesNear(e.x, e.y, 40)) w.skillHit(o, H(0.8 / Math.max(1, L.length * 0.5)), ctx); w.skillHit(e, H(0.4), ctx); } });
        if (st >= 5) { const R = 150; w.emit({ t: 'fin', s: 'aInkSea', x, y, r: R, dur: 4 }); let cd = 0.5;
          w.handLive({ dur: 4, tick: () => { const Q = w.enemiesNear(x, y, R); for (const e of Q) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5;
            for (const e of Q) { w.emit({ t: 'fin', s: 'aInkBlade', x: e.x, y: e.y, seed: (w.t * 13 + e.id) % 9, dur: 0.5 }); w.skillHit(e, H(0.3), ctx); } } }); }
      };
    },
  },
};
