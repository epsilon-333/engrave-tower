// 언데드 스킬 핵 단계 (손으로 · 2026-12-17 사용자: 스킬마다 그 스킬답게 · 단계는 진화해도 된다)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · proj(w, pr, op, ctx, st) · 그림은 render/hand/undeadfx.js
// 재료: 저주 문양 · 솟는 해골 손 · 혼불 · 뼈(가시 · 갈비뼈 · 등뼈) · 묘비 · 사슬 · 역병 거품 · 파리 떼 · 사신 (빛기둥 · 맨 고리 없음)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const pullTo = (e, x, y, cap = 300, k = 6) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const pushFrom = (e, x, y, v) => { if (!AT(e) || e.def.boss) return; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * v * m; e.kby += dy / l * v * m; };
const lift = (e, T, H) => { if (!AT(e) || e.def.boss) return; e.flyT = e.flyMax = T; e.flyH = H; };
const seed = (w) => (w.t * 7.3) % 9;
const ang0 = (w) => Math.atan2(w.player.aimY, w.player.aimX);
const H = (mul) => ({ mul });
const curseN = (e) => e.st?.curse?.n || 0;
const allyAlive = (w, al) => al && al.t > 0 && (!al.maxHp || al.hp > 0) && w.allies.includes(al);
const newAllies = (w, before, kind) => w.allies.filter((a) => !before.has(a) && a.kind === kind);
const pick = (w, ctx, r) => (AT(ctx.target) && Math.hypot(ctx.target.x - w.player.x, ctx.target.y - w.player.y) < r + 40 ? ctx.target : w.nearestEnemy(r));

// 땅에서 해골 손이 솟아 적을 움켜쥔다 (그림 uHand)
function boneHand(w, e, ctx, mul, stun, pal = 'bone') {
  if (!AT(e)) return; w.emit({ t: 'fin', s: 'uHand', pal, id: e.id, x: e.x, y: e.y, hold: Math.max(0.5, stun), dur: Math.max(0.5, stun) + 0.45 });
  w.skillHit(e, H(mul), ctx); if (stun) w.stunE(e, stunK(e, stun));
}
// 혼불 하나가 (x, y) 에서 적에게 날아가 닿는다 (그림 uWisp · 적을 따라간다)
function wispTo(w, x, y, e, ctx, mul, o = {}) {
  if (!AT(e)) return; const d = Math.hypot(e.x - x, e.y - y), ft = Math.max(0.15, d / (o.speed || 230));
  w.emit({ t: 'fin', s: 'uWisp', pal: o.pal || 'soul', x, y, id: e.id, x2: e.x, y2: e.y, ft, curl: o.curl ?? ((w.t * 13) % 2 ? 1 : -1), dur: ft + 0.3 });
  w.cpLater(ft, () => { if (!AT(e)) return; w.skillHit(e, H(mul), ctx); if (o.curse) w.applyStatus(e, 'curse', o.curse); if (o.heal) w.heal(w.d.maxHp * o.heal, 'skill'); });
}
// 혼이 내게 돌아온다 (보이기만 · 닿으면 회복)
function soulBack(w, x, y, heal = 0, res = 0) {
  const p = w.player, ft = Math.max(0.25, Math.hypot(p.x - x, p.y - y) / 200);
  w.emit({ t: 'fin', s: 'uSoulBack', pal: 'soul', x, y, ft, dur: ft + 0.25 });
  if (heal || res) w.cpLater(ft, () => { if (heal) w.heal(w.d.maxHp * heal, 'skill'); if (res) w.addRes(res); });
}
// 썩은 웅덩이 (독 늪 · 시체 늪): 0.5초마다 피해 · 독
function pool(w, x, y, r, T, mul, ctx, kind = 'plague', psn = 1) {
  w.emit({ t: 'fin', s: 'uPool', pal: 'poison', x, y, r, kind, seed: seed(w) + x * 0.01, dur: T });
  let cd = 0.25; w.handLive({ dur: T, tick: () => { cd -= 1 / 60; if (cd > 0) return; cd = 0.5; for (const e of w.enemiesNear(x, y, r)) { w.skillHit(e, H(mul), ctx); if (psn) w.applyStatus(e, 'poison', psn); } } });
}
// 뼈 조각이 사방으로 튄다 — 지나가며 한 번씩
function boneShards(w, x, y, n, len, ctx, mul) {
  const a0 = seed(w); w.emit({ t: 'fin', s: 'uShards', pal: 'bone', x, y, n, len, a0, dur: 0.55 });
  for (let i = 0; i < n; i++) { const an = a0 + i * TAU / n, got = new Set(); w.handLive({ dur: 0.3, tick: (o) => { const d = len * o.age / 0.3; for (const e of w.enemiesNear(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.7, 10)) if (!got.has(e)) { got.add(e); w.skillHit(e, H(mul), ctx); } } }); }
}
// 묘비가 솟는다 (그림 uTomb)
function tomb(w, x, y, o = {}) { w.emit({ t: 'fin', s: 'uTomb', pal: 'bone', x, y, fall: o.fall, fa: o.fa || 0, big: o.big, dur: o.dur || 1.6 }); }

export const HAND_UNDEAD = {
  // 저주: 땅에 저주 문양 → 문양에서 해골 손이 솟아 붙잡는다 → 문양이 저주 중첩만큼 터진다 → 대문양(손들이 끌어 모아 터진다)
  curse: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const c = w.handAim(ctx, 220), R = st >= 5 ? 84 : 52, s0 = seed(w);
        w.runOp(op, { ...ctx, auto: true, point: c, target: null });
        if (st < 2) return;
        w.emit({ t: 'fin', s: 'uSigil', pal: 'curse', x: c.x, y: c.y, r: R, seed: s0, burst: st >= 4 ? 2 : 0, dur: st >= 4 ? 2.4 : 1.4 });
        w.cpLater(1.0, () => { for (const e of w.enemiesNear(c.x, c.y, R)) { w.skillHit(e, H(0.5), ctx); w.applyStatus(e, 'curse', 1); } });
        if (st >= 3) w.cpLater(0.25, () => { for (const e of w.enemiesNear(c.x, c.y, R)) boneHand(w, e, ctx, 0.6, st >= 5 ? 1.6 : 0.8, 'curse'); });
        if (st >= 5) w.handLive({ dur: 1.6, tick: (o) => { if (o.age < 0.3) return; for (const e of w.enemiesNear(c.x, c.y, R + 10)) pullTo(e, c.x, c.y, 90, 3); } });
        if (st >= 4) w.cpLater(2.0, () => { w.emit({ t: 'shake', v: st >= 5 ? 5 : 3 });
          for (const e of w.enemiesNear(c.x, c.y, R)) { const n = Math.min(10, curseN(e)); w.skillHit(e, H((st >= 5 ? 1.6 : 0.3) + 0.12 * n), ctx); if (st >= 5) w.applyStatus(e, 'curse', 4); } });
      };
    },
  },
  // 고통 연결: 보이는 사슬이 조여든다 → 사슬이 당겨 이어진 적끼리 모은다 → 쓰러진 적의 고통이 남은 적에게 터진다 → 형틀(한가운데로 끌어 부딪히고 끊어진다)
  painLink: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), id0 = w.linkSeq;
        w.runOp(op, { ...ctx, auto: true, point: c, target: null });
        const L = w.enemies.filter((e) => AT(e) && e.link && e.link.id === id0); if (st < 2 || L.length < 2) return;
        const T = op.dur, ids = L.map((e) => e.id);
        w.emit({ t: 'fin', s: 'uChains', pal: 'curse', ids, dur: T });
        for (const e of L) w.skillHit(e, H(0.4), ctx);
        const mid = () => { const q = L.filter(AT); if (!q.length) return null; return { x: q.reduce((s, e) => s + e.x, 0) / q.length, y: q.reduce((s, e) => s + e.y, 0) / q.length }; };
        if (st >= 3) for (let k = 1.5; k < T - 0.1; k += 1.5) w.cpLater(k, () => { const m = mid(); if (!m) return; w.emit({ t: 'fin', s: 'uChainTug', pal: 'curse', ids, dur: 0.35 }); for (const e of L) if (AT(e)) { pullTo(e, m.x, m.y, 140, 3); w.skillHit(e, H(0.2), ctx); } });
        if (st >= 4) { const gone = new Set(); w.handLive({ dur: T, tick: () => { for (const e of L) if (e.dead && !gone.has(e)) { gone.add(e); w.emit({ t: 'fin', s: 'uPainBurst', pal: 'curse', x: e.x, y: e.y, ids: L.filter(AT).map((q) => q.id), dur: 0.6 });
          for (const q of L) if (AT(q)) w.skillHit(q, H(1.2), ctx); } } }); }
        if (st >= 5) w.cpLater(Math.min(T, 4), () => { const m = mid(); if (!m) return; w.emit({ t: 'fin', s: 'uChainSnap', pal: 'curse', ids, x: m.x, y: m.y, dur: 0.9 });
          for (const e of L) if (AT(e)) pullTo(e, m.x, m.y, 320, 9);
          w.cpLater(0.25, () => { w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.05 }); for (const e of w.enemiesNear(m.x, m.y, 50)) { w.skillHit(e, H(2.2), ctx); w.stunE(e, stunK(e, 1.2)); } for (const e of L) if (e.link) e.link.t = 0; }); });
      };
    },
  },
  // 영혼 찢기: 혼이 끌려 나왔다 몸으로 처박힌다 → 그 혼을 내가 거둔다 → 곁의 적도 함께 찢는다 → 둘레 적의 혼을 모두 뽑아 큰 혼불로 되던진다
  soulRend: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, e = pick(w, ctx, op.range);
        w.runOp(op, { ...ctx, auto: true, target: e });
        if (st < 2 || !AT(e)) return;
        const rend = (q, mul2) => { w.emit({ t: 'fin', s: 'uSoulOut', pal: 'soul', id: q.id, x: q.x, y: q.y, reap: st >= 3, dur: 1.1 });
          w.cpLater(0.8, () => { if (!AT(q)) return; w.skillHit(q, H(mul2), ctx); if (st >= 3) soulBack(w, q.x, q.y - 14, 0.03, 6); }); };
        rend(e, 0.5);
        if (st >= 4) { const e2 = nearest(w, e.x, e.y, 90, new Set([e])); if (e2) { w.emit({ t: 'fin', s: 'uRendLine', pal: 'soul', x: e.x, y: e.y - 8, x2: e2.x, y2: e2.y - 8, dur: 0.5 }); w.skillHit(e2, H(1.2), ctx); rend(e2, 0.5); } }
        if (st >= 5) { // 둘레 적의 혼이 뽑혀 내 위로 모인다 → 큰 혼불이 되어 날아간다
          const L = w.enemiesNear(e.x, e.y, 100); for (const q of L) w.skillHit(q, H(0.6), ctx);
          w.emit({ t: 'fin', s: 'uSoulGather', pal: 'soul', ids: L.map((q) => q.id), dur: 1.5 });
          w.cpLater(1.0, () => { const tg = AT(e) ? e : nearest(w, p.x, p.y, 200); if (!tg) return; const ft = Math.max(0.2, Math.hypot(tg.x - p.x, tg.y - p.y) / 260);
            w.emit({ t: 'fin', s: 'uBigSoul', pal: 'soul', x: p.x, y: p.y - 30, id: tg.id, x2: tg.x, y2: tg.y, ft, dur: ft + 0.8 });
            w.cpLater(ft, () => { const X = AT(tg) ? tg.x : tg.x, Y = AT(tg) ? tg.y : tg.y; w.emit({ t: 'shake', v: 5 }); for (const q of w.enemiesNear(X, Y, 40)) w.skillHit(q, H(2.0), ctx); w.heal(w.d.maxHp * 0.02 * Math.min(5, L.length), 'skill'); }); });
        }
      };
    },
  },
  // 역병 파동: 땅에 역병 거품이 끓다 터진다 → 독 웅덩이 셋 → 파리 떼가 적을 쫓아 갉는다 → 역병의 숨(부풀어 오른 구름이 넓게 터지고 늪이 남는다)
  plagueNova: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y, s0 = seed(w);
        w.runOp(op, ctx);
        if (st < 2) return;
        w.emit({ t: 'fin', s: 'uBubbles', pal: 'poison', x, y, r: op.r, seed: s0, dur: 1.3 });
        w.cpLater(1.0, () => { for (const e of w.enemiesNear(x, y, op.r)) w.skillHit(e, H(0.4), ctx); });
        if (st >= 3) for (let i = 0; i < 3; i++) { const an = s0 + i * TAU / 3, px = x + Math.cos(an) * 56, py = y + Math.sin(an) * 40, g = w.groundPoint(px, py); pool(w, g.x, g.y, 26, 4, 0.12, ctx, 'plague'); }
        if (st >= 4) { const sw = { x, y: y - 10 }, id = w.nextId++; let cd = 0.3;
          w.emit({ t: 'fin', s: 'uFlies', pal: 'poison', hid: id, dur: 5 });
          (w.hobj ||= {})[id] = sw;
          w.handLive({ dur: 5, tick: (o) => { const e = nearest(w, sw.x, sw.y, 220); if (e) { const dx = e.x - sw.x, dy = e.y - 6 - sw.y, l = Math.hypot(dx, dy) || 1, v = Math.min(l, 110 / 60); sw.x += dx / l * v; sw.y += dy / l * v; }
            cd -= 1 / 60; if (cd <= 0) { cd = 0.4; for (const q of w.enemiesNear(sw.x, sw.y + 6, 18)) { w.skillHit(q, H(0.12), ctx); w.applyStatus(q, 'poison', 1); } }
            if (o.age > 4.95) delete w.hobj[id]; } });
        }
        if (st >= 5) { w.emit({ t: 'fin', s: 'uPlagueCloud', pal: 'poison', x, y, r: 150, seed: s0, dur: 1.6 });
          w.cpLater(0.9, () => { w.emit({ t: 'shake', v: 6 }); for (const e of w.enemiesNear(x, y, 150)) { w.skillHit(e, H(2.0), ctx); w.applyStatus(e, 'poison', 5); } pool(w, x, y, 60, 5, 0.15, ctx, 'bog'); });
        }
      };
    },
  },
  // 파멸의 낙인: 머리 위 해골이 3 · 2 · 1 세고 터진다 → 터지면 곁의 둘에게 옮는다 → 터진 자리에 묘비가 솟는다 → 사신이 뒤에 서서 낫으로 벤다
  doomBrand: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const e = pick(w, ctx, op.range);
        w.runOp(op, { ...ctx, auto: true, target: e });
        if (st < 2 || !AT(e)) return;
        const brand = (q, T, mul2, jump) => { w.emit({ t: 'fin', s: 'uDoomSkull', pal: 'curse', id: q.id, x: q.x, y: q.y, dur: T + 0.6, at: T });
          w.cpLater(T, () => { if (!AT(q) && !q.dead) return; const X = q.x, Y = q.y; w.emit({ t: 'fin', s: 'uDoomPop', pal: 'curse', x: X, y: Y, dur: 0.7 }); w.emit({ t: 'shake', v: 3 });
            if (AT(q)) w.skillHit(q, H(mul2), ctx); for (const o of w.enemiesNear(X, Y, 30)) if (o !== q) w.skillHit(o, H(mul2 * 0.5), ctx);
            if (jump && st >= 3) for (const o of w.enemies.filter((o) => AT(o) && o !== q).sort((a, b) => Math.hypot(a.x - X, a.y - Y) - Math.hypot(b.x - X, b.y - Y)).slice(0, 2)) if (Math.hypot(o.x - X, o.y - Y) < 90) { w.emit({ t: 'fin', s: 'uWisp', pal: 'curse', x: X, y: Y - 18, id: o.id, x2: o.x, y2: o.y, ft: 0.3, curl: 1, dur: 0.6 }); w.cpLater(0.3, () => { if (AT(o)) brand(o, 1.5, 0.6, false); }); }
            if (jump && st >= 4) { tomb(w, X, Y + 2, { dur: 1.8 }); for (const o of w.enemiesNear(X, Y, 45)) { w.skillHit(o, H(1.0), ctx); w.stunE(o, stunK(o, 1)); } } }); };
        brand(e, 2, 0.8, true);
        if (st >= 5) { w.emit({ t: 'fin', s: 'uReaper', pal: 'curse', id: e.id, x: e.x, y: e.y, swing: 0.75, dur: 1.5 });
          w.cpLater(0.75, () => { const X = AT(e) ? e.x : e.x, Y = AT(e) ? e.y : e.y; w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const o of w.enemiesNear(X, Y, 52)) w.skillHit(o, H(2.6), ctx); }); }
      };
    },
  },
  // 죽음의 안개: 안개 속에서 손이 솟아 붙잡는다 → 안에 있으면 저주가 쌓인다 → 망령 둘이 안개 속을 떠돌며 벤다 → 안개가 한 점으로 빨려 들어 해골 얼굴로 터진다
  deathFog: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), R = op.r, T = op.dur, s0 = seed(w);
        w.runOp(op, { ...ctx, auto: true, point: c, target: null });
        if (st < 2) return;
        { let cd = 0.4; const last = new Map(); w.handLive({ dur: T, tick: () => { cd -= 1 / 60; if (cd > 0) return; cd = 1.5; const L = w.enemiesNear(c.x, c.y, R).filter((e) => w.t - (last.get(e.id) ?? -9) > 3); const e = L[0]; if (e) { last.set(e.id, w.t); boneHand(w, e, ctx, 0.4, 0.6, 'shadow'); } } }); }
        if (st >= 3) { let cd = 1; w.handLive({ dur: T, tick: () => { cd -= 1 / 60; if (cd > 0) return; cd = 1; for (const e of w.enemiesNear(c.x, c.y, R)) { w.applyStatus(e, 'curse', 1); w.skillHit(e, H(0.06), ctx); w.emit({ t: 'fin', s: 'uWither', pal: 'curse', id: e.id, x: e.x, y: e.y, dur: 0.8 }); } } }); }
        if (st >= 4) { const last = new Map(); w.emit({ t: 'fin', s: 'uFogWraiths', pal: 'soul', x: c.x, y: c.y, r: R * 0.6, a0: s0, dur: T });
          w.handLive({ dur: T, tick: (o) => { for (let i = 0; i < 2; i++) { const an = s0 + o.age * 1.6 + i * Math.PI, wx = c.x + Math.cos(an) * R * 0.6, wy = c.y + Math.sin(an) * R * 0.42;
            for (const e of w.enemiesNear(wx, wy, 16)) { const k = e.id * 2 + i; if (w.t - (last.get(k) ?? -9) < 0.6) continue; last.set(k, w.t); w.skillHit(e, H(0.3), ctx); } } } }); }
        if (st >= 5) { w.cpLater(T - 0.7, () => { w.emit({ t: 'fin', s: 'uShroud', pal: 'curse', x: c.x, y: c.y, r: 110, dur: 1.5 }); w.handLive({ dur: 0.6, tick: () => { for (const e of w.enemiesNear(c.x, c.y, 115)) pullTo(e, c.x, c.y, 160, 4); } }); });
          w.cpLater(T - 0.1, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.05 }); for (const e of w.enemiesNear(c.x, c.y, 100)) { w.skillHit(e, H(2.2), ctx); w.stunE(e, stunK(e, 1)); } }); }
      };
    },
  },
  // 뼈 창: 끝에 박혔다 뼈 조각으로 터진다 → 지나간 길에 뼈 가시 → 처음 맞은 적을 갈비뼈 우리에 가둔다 → 거대한 등뼈(양옆으로 갈비뼈가 솟는다)
  boneSpear: {
    proj(w, pr, op, ctx, st) {
      pr.hand = 'boneSpear'; pr.hst = st; if (st >= 5) pr.big = 1;
      const h0 = pr.skillHit, hits = [];
      pr.skillHit = (e, q) => { h0(e, q); if (st >= 5) w.skillHit(e, op, ctx, 0.5); if (!hits.length && st >= 4) { w.emit({ t: 'fin', s: 'uRibCage', pal: 'bone', id: e.id, x: e.x, y: e.y, dur: 1.9 }); w.skillHit(e, H(0.6), ctx); w.stunE(e, stunK(e, 1.5)); } hits.push(e); };
      if (st >= 3) { let lx = pr.x, ly = pr.y, side = 1; const got = new Set(), f0 = pr.onFly;
        pr.onFly = (q) => { f0?.(q); const d = Math.hypot(q.x - lx, q.y - ly); if (d < (st >= 5 ? 20 : 16)) return; lx = q.x; ly = q.y; side = -side;
          const an = Math.atan2(q.vy, q.vx), nx = -Math.sin(an), ny = Math.cos(an) * 0.7;
          if (st >= 5) { for (const s of [1, -1]) w.emit({ t: 'fin', s: 'uRib', pal: 'bone', x: q.x + nx * 12 * s, y: q.y + 4 + ny * 12 * s, side: s, a: an, dur: 1.4 });
            w.cpLater(0.12, () => hitSeg(w, lx + nx * 16, ly + ny * 16, lx - nx * 16, ly - ny * 16, 6, (e) => { if (!got.has(e)) { got.add(e); w.skillHit(e, H(0.8), ctx); lift(e, 0.35, 10); } })); return; }
          const sx = q.x + nx * 5 * side, sy = q.y + 4 + ny * 5 * side; w.emit({ t: 'fin', s: 'uBoneSpike', pal: 'bone', x: sx, y: sy, lean: side * 0.25, dur: 1.2 });
          w.cpLater(0.15, () => { for (const e of w.enemiesNear(sx, sy, 13)) if (!got.has(e)) { got.add(e); w.skillHit(e, H(0.5), ctx); } }); }; }
      if (st >= 2) { const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); const g = w.groundPoint(q.x, q.y), an = Math.atan2(q.vy, q.vx);
        w.emit({ t: 'fin', s: 'uSpearStuck', pal: 'bone', x: g.x, y: g.y, a: an, big: st >= 5, dur: 1.5 });
        w.cpLater(1.1, () => boneShards(w, g.x, g.y - 4, 6, 44, ctx, 0.6)); }; }
    },
  },
  // 해골 일으키기: 땅을 깨고 솟으며 둘레를 띄운다 → 쓰러진 해골은 뼈로 터진다 → 해골 궁수가 뒤에서 쏜다 → 해골 군단이 줄지어 돌격한다
  skeletons: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, before = new Set(w.allies);
        w.runOp(op, ctx);
        const mine = newAllies(w, before, 'skeleton');
        if (st >= 2) for (const al of mine) { w.emit({ t: 'fin', s: 'uGraveRise', pal: 'bone', x: al.x, y: al.y, dur: 1.0 }); for (const e of w.enemiesNear(al.x, al.y, 32)) { w.skillHit(e, H(0.6), ctx); lift(e, 0.45, 14); } }
        if (st >= 3) for (const al of mine) { let lx = al.x, ly = al.y; w.handLive({ dur: 120, tick: () => { if (allyAlive(w, al)) { lx = al.x; ly = al.y; return; } w.emit({ t: 'fin', s: 'uBoneBurst', pal: 'bone', x: lx, y: ly, dur: 0.7 }); for (const e of w.enemiesNear(lx, ly, 40)) w.skillHit(e, H(0.6), ctx); return false; } }); }
        if (st >= 4) { const id = w.nextId++, A = { x: p.x - (p.dir || 1) * 20, y: p.y - 4, dir: p.dir || 1, drawT: 0 }; (w.hobj ||= {})[id] = A; if (w.uArcher) { delete w.hobj[w.uArcher.id]; w.uArcher.dead = 1; } const me = { id }; w.uArcher = me;
          w.emit({ t: 'fin', s: 'uArcher', pal: 'bone', hid: id, dur: 20 }); let cd = 0.8;
          w.handLive({ dur: 20, tick: (o) => { if (me.dead) return false; const tx = p.x - (p.dir || 1) * 22, ty = p.y - 6; A.x += (tx - A.x) * 0.06; A.y += (ty - A.y) * 0.06; if (A.drawT > 0) A.drawT -= 1 / 60;
            cd -= 1 / 60; const e = nearest(w, A.x, A.y, 190); if (e) A.dir = e.x > A.x ? 1 : -1;
            if (cd <= 0 && e) { cd = 1.3; A.drawT = 0.3; const ft = Math.max(0.1, Math.hypot(e.x - A.x, e.y - A.y) / 380); w.emit({ t: 'fin', s: 'uBoneArrow', pal: 'bone', x: A.x + A.dir * 5, y: A.y - 8, id: e.id, x2: e.x, y2: e.y - 6, ft, dur: ft + 0.3 }); w.cpLater(ft, () => { if (AT(e)) w.skillHit(e, H(0.5), ctx); }); }
            if (o.age > 19.9) delete w.hobj[id]; } }); }
        if (st >= 5) { const a = ang0(w), c = Math.cos(a), s = Math.sin(a), L = 150, got = new Set();
          w.emit({ t: 'fin', s: 'uLegion', pal: 'bone', x: p.x, y: p.y, a, len: L, dur: 1.4 }); w.emit({ t: 'shake', v: 4 });
          w.handLive({ dur: 0.9, tick: (o) => { if (o.age < 0.3) return; const k = (o.age - 0.3) / 0.6, d = L * k, cx = p.x + c * d, cy = p.y + s * d * 0.8;
            hitSeg(w, cx - s * 34, cy + c * 34 * 0.8, cx + s * 34, cy - c * 34 * 0.8, 10, (e) => { if (got.has(e)) return; got.add(e); w.skillHit(e, H(1.6), ctx); pushFrom(e, cx - c * 20, cy - s * 20, 220); }); } }); }
      };
    },
  },
  // 영혼 흡수: 맞은 적에 혼이 들러붙어 빤다 → 끝에서 되돌아오며 다시 꿰뚫는다 → 곁의 둘에게서도 빨아들인다 → 해골 아가리가 날아가 물어뜯는다
  soulDrain: {
    proj(w, pr, op, ctx, st) {
      const p = w.player; pr.hand = st >= 5 ? 'soulMaw' : 'soulDrain'; pr.hst = st;
      const h0 = pr.skillHit; let first = true;
      pr.skillHit = (e, q) => { h0(e, q);
        if (st >= 2) { w.emit({ t: 'fin', s: 'uLeech', pal: 'soul', id: e.id, x: e.x, y: e.y, dur: 3 }); for (let k = 0.5; k <= 3; k += 0.5) w.cpLater(k, () => { if (!AT(e)) return; w.skillHit(e, H(0.15), ctx); w.heal(w.d.maxHp * 0.003, 'skill'); }); }
        if (st >= 4 && first) for (const o of w.enemies.filter((o) => AT(o) && o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 90).slice(0, 2)) { w.emit({ t: 'fin', s: 'uSoulChain', pal: 'soul', id: e.id, id2: o.id, x: e.x, y: e.y, x2: o.x, y2: o.y, dur: 0.7 }); w.skillHit(o, H(0.6), ctx); w.heal(w.d.maxHp * 0.005, 'skill'); }
        if (st >= 5) { w.emit({ t: 'fin', s: 'uBite', pal: 'soul', id: e.id, x: e.x, y: e.y, dur: 0.5 }); for (let k = 1; k <= 3; k++) w.cpLater(k * 0.1, () => { if (AT(e)) w.skillHit(e, H(0.5), ctx); }); w.heal(w.d.maxHp * 0.02, 'skill'); }
        first = false; };
      if (st >= 3) { const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); const o = { x: q.x, y: q.y }, got = new Set(), T = Math.max(0.3, Math.hypot(p.x - q.x, p.y - q.y) / 300);
        w.emit({ t: 'fin', s: 'uSoulReturn', pal: 'soul', x: q.x, y: q.y, ft: T, maw: st >= 5, dur: T + 0.1 });
        w.handLive({ dur: T, tick: (h) => { const k = h.age / T, x = o.x + (p.x - o.x) * k, y = o.y + (p.y - 6 - o.y) * k; for (const e of w.enemiesNear(x, y, 12)) if (!got.has(e)) { got.add(e); w.skillHit(e, H(0.6), ctx); w.heal(w.d.maxHp * 0.004, 'skill'); } } }); }; }
    },
  },
  // 시체 폭발: 뼈 조각이 사방으로 → 터진 자리에서 해골 하나가 다시 일어난다 → 썩은 독 웅덩이 → 맞은 적이 시체처럼 줄줄이 터진다
  corpseBlast: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        let mine = w.allies.filter((a) => a.kind !== 'spirit' && a.kind !== 'spiritKing');
        if (op.n) mine = mine.sort((a, b) => (a.maxHp ? a.hp / a.maxHp : 1) - (b.maxHp ? b.hp / b.maxHp : 1)).slice(0, op.n);
        let spots = mine.map((a) => ({ x: a.x, y: a.y }));
        if (!spots.length) { const e = AT(ctx.target) ? ctx.target : w.nearestEnemy(160); if (e) spots = [{ x: e.x, y: e.y }]; }
        w.runOp(op, ctx);
        if (st < 2 || !spots.length) return;
        for (const s of spots) boneShards(w, s.x, s.y - 4, 6, 62, ctx, 0.25);
        if (st >= 3) { const s = spots[0], before = new Set(w.allies); w.runOp({ op: 'summon', kind: 'skeleton', n: 1, mul: 0.55, perm: true, max: 4 }, ctx);
          for (const al of newAllies(w, before, 'skeleton')) { al.x = s.x; al.y = s.y; if (w.blocked(al.x, al.y, 4)) { al.x = w.player.x; al.y = w.player.y; } w.emit({ t: 'fin', s: 'uGraveRise', pal: 'bone', x: al.x, y: al.y, dur: 1.0 }); } }
        if (st >= 4) for (const s of spots) { const g = w.groundPoint(s.x, s.y); pool(w, g.x, g.y, 30, 4, 0.15, ctx, 'corpse'); }
        if (st >= 5) { const done = new Set(); let n = 0;
          const pop = (e, d) => { if (!AT(e) || done.has(e) || n >= 8) return; done.add(e); n++; w.cpLater(d, () => { const X = e.x, Y = e.y; w.emit({ t: 'fin', s: 'uCorpsePop', pal: 'bone', x: X, y: Y, dur: 0.7 }); w.emit({ t: 'shake', v: 2 });
            for (const o of w.enemiesNear(X, Y, 40)) { w.skillHit(o, H(1.0), ctx); pop(o, 0.3); } }); };
          for (const s of spots) for (const e of w.enemiesNear(s.x, s.y, op.r)) pop(e, 0.3); }
      };
    },
  },
  // 거대 시체: 떨어지며 땅이 갈라진다 → 썩은 독기를 두른다 → 4초마다 썩은 살덩이를 던진다 → 하늘에서 거대한 녹슨 톱날검을 끌어내려 땅을 가른다
  giantCorpse: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const before = new Set(w.allies);
        w.runOp(op, ctx);
        const al = newAllies(w, before, 'lich')[0]; if (!al || st < 2) return;
        w.emit({ t: 'fin', s: 'uQuake', pal: 'bone', x: al.x, y: al.y, r: 60, seed: seed(w), dur: 1.4 }); w.emit({ t: 'shake', v: 5 });
        for (const e of w.enemiesNear(al.x, al.y, 60)) { w.skillHit(e, H(0.6), ctx); w.stunE(e, stunK(e, 0.5)); }
        if (st >= 3) { w.emit({ t: 'fin', s: 'uRotAura', pal: 'poison', aid: al.id, dur: 120 }); let cd = 1; w.handLive({ dur: 120, tick: () => { if (!allyAlive(w, al)) return false; cd -= 1 / 60; if (cd > 0) return; cd = 1; for (const e of w.enemiesNear(al.x, al.y, 42)) { w.skillHit(e, H(0.15), ctx); w.applyStatus(e, 'poison', 1); } } }); }
        if (st >= 4) { let cd = 2; w.handLive({ dur: 120, tick: () => { if (!allyAlive(w, al)) return false; cd -= 1 / 60; if (cd > 0) return; const e = nearest(w, al.x, al.y, 160); if (!e) return; cd = 4; const X = e.x, Y = e.y, ft = 0.55;
          w.emit({ t: 'fin', s: 'uFlesh', pal: 'poison', x: al.x, y: al.y - 18, x2: X, y2: Y, ft, dur: ft + 1.2 });
          w.cpLater(ft, () => { for (const q of w.enemiesNear(X, Y, 36)) { w.skillHit(q, H(0.8), ctx); w.applyStatus(q, 'poison', 2); } }); } }); }
        if (st >= 5) { const cleave = (mul2, big) => { const e = nearest(w, al.x, al.y, 200) || nearest(w, w.player.x, w.player.y, 200); const X = e ? e.x : al.x + (al.dir || 1) * 40, Y = e ? e.y : al.y;
            w.emit({ t: 'fin', s: 'uCleaver', pal: 'bone', x: X, y: Y, big, seed: seed(w), dur: 1.8 });
            w.cpLater(0.45, () => { w.emit({ t: 'shake', v: big ? 8 : 5 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const q of w.enemiesNear(X, Y, big ? 52 : 40)) w.skillHit(q, H(mul2), ctx); }); };
          cleave(2.8, true); let cd = 10; w.handLive({ dur: 120, tick: () => { if (!allyAlive(w, al)) return false; cd -= 1 / 60; if (cd <= 0) { cd = 10; cleave(1.4, false); } } }); }
      };
    },
  },
  // 붙잡는 망령: 부를 때 그림자 손이 묶는다 → 끌려온 적을 할퀸다 → 한 번에 둘을 끌어온다 → 끌려가는 길에 손이 줄줄이 솟고 망령 앞에서 거대한 손이 쥐어 터뜨린다
  graspWraith: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, before = new Set(w.allies);
        w.runOp(op, ctx);
        const al = newAllies(w, before, 'grasper')[0]; if (!al || st < 2) return;
        const e0 = nearest(w, p.x, p.y, 200); if (e0) boneHand(w, e0, ctx, 0.4, 1, 'shadow');
        if (st < 3) return;
        const seen = new Map(); // 적 → 끌려가기 시작한 때
        w.handLive({ dur: 120, tick: () => { if (!allyAlive(w, al)) return false;
          for (const e of w.enemies) { if (!AT(e) || e.graspTo !== al || !(e.graspT > 0)) continue; if (seen.has(e) && w.t - seen.get(e) < 2) continue; seen.set(e, w.t);
            const x0 = e.x, y0 = e.y;
            if (st >= 4) { const e2 = w.enemies.filter((q) => AT(q) && q !== e && !q.def.boss && !(q.graspT > 0) && Math.hypot(q.x - p.x, q.y - p.y) < 200).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
              if (e2) { e2.graspT = 1.2; e2.graspTo = al; e2.graspK = 1; e2.graspX0 = e2.x; e2.graspY0 = e2.y; e2.kbx = 0; e2.kby = 0; w.aggro?.(e2); seen.set(e2, w.t); w.emit({ t: 'graspArm', x1: al.x, y1: al.y - 8, x2: e2.x, y2: e2.y - 6 }); w.cpLater(1.0, () => claw(e2)); } }
            if (st >= 5) { w.emit({ t: 'fin', s: 'uHandRow', pal: 'shadow', x: x0, y: y0, x2: al.x, y2: al.y, dur: 1.3 }); const got = new Set([e]); w.cpLater(0.2, () => hitSeg(w, x0, y0, al.x, al.y, 14, (q) => { if (got.has(q)) return; got.add(q); w.skillHit(q, H(0.5), ctx); w.stunE(q, stunK(q, 0.5)); })); }
            w.cpLater(1.0, () => claw(e)); } } });
        function claw(e) { if (!AT(e)) return; w.emit({ t: 'fin', s: st >= 5 ? 'uCrush' : 'uClaw', pal: 'shadow', id: e.id, x: e.x, y: e.y, dur: 0.7 }); w.skillHit(e, H(st >= 5 ? 1.8 : 0.6), ctx); w.applyStatus(e, 'curse', 2); if (st >= 5) { w.emit({ t: 'shake', v: 4 }); w.stunE(e, stunK(e, 0.8)); } }
      };
    },
  },
  // 죽음의 파동: 해골 얼굴이 실린 파도가 밀어낸다 → 맞은 적의 혼이 내게 돌아온다 → 묘비 여섯이 솟아 바깥으로 쓰러진다 → 썰물(어둠이 밖에서 밀려 들어와 끌어 모아 터진다)
  deathNova: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y, s0 = seed(w), L = w.enemiesNear(x, y, op.r);
        w.runOp(op, ctx);
        if (st < 2) return;
        w.emit({ t: 'fin', s: 'uSkullWave', pal: 'soul', x, y, r: op.r + 10, seed: s0, dur: 0.8 });
        for (const e of L) { pushFrom(e, x, y, 200); w.skillHit(e, H(0.3), ctx); }
        if (st >= 3) L.slice(0, 5).forEach((e, i) => w.cpLater(0.25 + i * 0.05, () => soulBack(w, e.x, e.y - 12, 0.01)));
        if (st >= 4) for (let i = 0; i < 6; i++) { const an = s0 + i * TAU / 6, tx = x + Math.cos(an) * 104, ty = y + Math.sin(an) * 72, g = w.groundPoint(tx, ty);
          if (Math.hypot(g.x - tx, g.y - ty) > 6) continue; tomb(w, g.x, g.y, { fall: 0.95, fa: an, dur: 1.9 });
          w.cpLater(0.95, () => { const fx = g.x + Math.cos(an) * 16, fy = g.y + Math.sin(an) * 11; for (const e of w.enemiesNear(fx, fy, 24)) { w.skillHit(e, H(0.8), ctx); w.stunE(e, stunK(e, 0.6)); } }); }
        if (st >= 5) { w.emit({ t: 'fin', s: 'uEbb', pal: 'curse', x, y, r: 175, seed: s0, dur: 1.9 });
          w.cpLater(0.9, () => w.handLive({ dur: 0.5, tick: () => { for (const e of w.enemiesNear(p.x, p.y, 180)) pullTo(e, p.x, p.y, 200, 4); } }));
          w.cpLater(1.45, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const e of w.enemiesNear(p.x, p.y, 84)) { w.skillHit(e, H(2.0), ctx); w.stunE(e, stunK(e, 1)); } }); }
      };
    },
  },
  // 리치 군주: 내려서며 둘레가 터진다 → 망자의 부름(해골을 두 배 빨리 일으킨다) → 6초마다 혼불 여섯을 날린다 → 둘레 적 위에 해골 낙인이 떨어져 차례로 터진다
  lichLord: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const before = new Set(w.allies);
        w.runOp(op, ctx);
        const al = newAllies(w, before, 'lichMage')[0]; if (!al || st < 2) return;
        w.emit({ t: 'fin', s: 'uDescent', pal: 'soul', x: al.x, y: al.y, seed: seed(w), dur: 1.1 }); w.emit({ t: 'shake', v: 4 });
        for (const e of w.enemiesNear(al.x, al.y, 70)) { w.skillHit(e, H(0.8), ctx); pushFrom(e, al.x, al.y, 180); }
        if (st >= 3) { w.emit({ t: 'fin', s: 'uCrown', pal: 'soul', aid: al.id, dur: 120 }); w.handLive({ dur: 120, tick: () => { if (!allyAlive(w, al)) return false; if (al.raiseT > 4) al.raiseT = 4; } }); }
        if (st >= 4) { let cd = 2; w.handLive({ dur: 120, tick: () => { if (!allyAlive(w, al)) return false; cd -= 1 / 60; if (cd > 0) return; const L = w.enemies.filter((e) => AT(e) && Math.hypot(e.x - al.x, e.y - al.y) < 180); if (!L.length) return; cd = 6;
          for (let i = 0; i < 6; i++) wispTo(w, al.x, al.y - 16, L[i % L.length], ctx, 0.5, { curl: i % 2 ? 1 : -1, speed: 200 + i * 15 }); } }); }
        if (st >= 5) { const rain = () => { const L = w.enemies.filter((e) => AT(e) && Math.hypot(e.x - al.x, e.y - al.y) < 170).slice(0, 6);
            L.forEach((e, i) => { w.emit({ t: 'fin', s: 'uSkullMark', pal: 'curse', id: e.id, x: e.x, y: e.y, at: 0.55 + i * 0.15, dur: 1.2 + i * 0.15 }); w.cpLater(0.55 + i * 0.15, () => { if (!AT(e)) return; w.emit({ t: 'shake', v: 2 }); for (const q of w.enemiesNear(e.x, e.y, 26)) w.skillHit(q, H(1.6), ctx); }); }); };
          rain(); let cd = 10; w.handLive({ dur: 120, tick: () => { if (!allyAlive(w, al)) return false; cd -= 1 / 60; if (cd <= 0) { cd = 10; rain(); } } }); }
      };
    },
  },
  // 전염: 저주가 혼불로 보이며 건너간다 → 저주받은 적이 중첩만큼 썩는다 → 쓰러지면 둘레에 저주가 터진다 → 혼불이 적에서 적으로 여덟 번 튀며 커진다
  contagion: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player;
        if (st >= 2 && !w.enemies.some((e) => AT(e) && e.st.curse)) { const e = pick(w, ctx, 200); if (e) w.applyStatus(e, 'curse', 2); }
        const src = w.enemies.filter((e) => AT(e) && e.st.curse), before = new Map(w.enemies.map((e) => [e, curseN(e)]));
        w.runOp(op, ctx);
        if (st < 2) return;
        for (const s of src) for (const o of w.enemiesNear(s.x, s.y, op.r)) if (o !== s && !src.includes(o)) wispTo(w, s.x, s.y - 10, o, ctx, 0.3, { pal: 'curse', speed: 180 });
        if (st >= 3) { let cd = 0.5; w.handLive({ dur: 4, tick: () => { cd -= 1 / 60; if (cd > 0) return; cd = 0.5; for (const e of w.enemies) if (AT(e) && e.st.curse && Math.hypot(e.x - p.x, e.y - p.y) < 220) { w.skillHit(e, H(0.03 * Math.min(10, curseN(e))), ctx); w.emit({ t: 'fin', s: 'uRot', pal: 'curse', id: e.id, x: e.x, y: e.y, dur: 0.6 }); } } }); }
        if (st >= 4) { const gone = new Set(); w.handLive({ dur: 4, tick: () => { for (const e of w.enemies) if (e.dead && !gone.has(e) && (e.st?.curse || before.get(e))) { gone.add(e); w.emit({ t: 'fin', s: 'uCurseBurst', pal: 'curse', x: e.x, y: e.y, dur: 0.7 }); for (const o of w.enemiesNear(e.x, e.y, 50)) { w.skillHit(o, H(0.8), ctx); w.applyStatus(o, 'curse', 3); } } } }); }
        if (st >= 5) { let cur = w.enemies.filter((e) => AT(e) && e.st.curse).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || pick(w, ctx, 200); if (!cur) return;
          let px = p.x, py = p.y - 10, prev = null;
          for (let k = 0; k < 8; k++) w.cpLater(k * 0.22, () => { if (!AT(cur)) { cur = nearest(w, px, py, 130, prev ? new Set([prev]) : null); if (!cur) return; }
            const tg = cur; w.emit({ t: 'fin', s: 'uLeap', pal: 'curse', x: px, y: py, x2: tg.x, y2: tg.y - 8, size: 4 + k, dur: 0.45 });
            w.cpLater(0.12, () => { if (AT(tg)) { w.skillHit(tg, H(1.0), ctx); w.applyStatus(tg, 'curse', 2); } });
            px = tg.x; py = tg.y - 8; prev = tg; cur = nearest(w, px, py, 130, new Set([tg])) || tg; }); }
      };
    },
  },
  // 응보: 맞은 적에 가시 낙인 → 가장 가까운 적을 땅에 사슬로 묶는다 → 심판의 눈이 떠 낙인 찍힌 적을 쏜다 → 거울 여섯 사이를 빛이 별 모양으로 튄다
  retribution: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), L = w.enemiesNear(c.x, c.y, op.r);
        w.runOp(op, { ...ctx, auto: true, point: c, target: null });
        if (st < 2) return;
        for (const e of L) { w.emit({ t: 'fin', s: 'uThornBrand', pal: 'curse', id: e.id, x: e.x, y: e.y, at: 2, dur: 2.5 }); w.cpLater(2, () => { if (AT(e)) w.skillHit(e, H(0.5), ctx); }); }
        if (st >= 3) { const e = L.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; if (e) { w.emit({ t: 'fin', s: 'uBind', pal: 'curse', id: e.id, x: e.x, y: e.y, dur: 1.6 }); w.skillHit(e, H(0.4), ctx); w.stunE(e, stunK(e, 1.2)); } }
        if (st >= 4) { const E = { x: c.x, y: c.y - 46 }; w.emit({ t: 'fin', s: 'uEye', pal: 'curse', x: E.x, y: E.y, dur: 4.3 }); let k = 0;
          for (let t = 0.6; t < 4.2; t += 1) w.cpLater(t, () => { const tg = w.enemies.filter((e) => AT(e) && (e.st.retrib > 0 || L.includes(e)) && Math.hypot(e.x - c.x, e.y - c.y) < 140); const e = tg[k++ % Math.max(1, tg.length)]; if (!e) return;
            w.emit({ t: 'fin', s: 'uEyeBeam', pal: 'curse', x: E.x, y: E.y, id: e.id, x2: e.x, y2: e.y - 6, dur: 0.35 }); w.skillHit(e, H(0.35), ctx); w.applyStatus(e, 'curse', 1); }); }
        if (st >= 5) { const R = 62, a0 = seed(w), M = Array.from({ length: 6 }, (_, i) => { const an = a0 + i * TAU / 6; return w.groundPoint(c.x + Math.cos(an) * R, c.y + Math.sin(an) * R * 0.7); });
          w.emit({ t: 'fin', s: 'uMirrors', pal: 'curse', x: c.x, y: c.y, pts: M.map((q) => [q.x, q.y]), dur: 2.4 });
          const order = [0, 2, 4, 1, 3, 5, 0], got = new Map();
          for (let i = 0; i < 6; i++) w.cpLater(0.6 + i * 0.16, () => { const a = M[order[i]], b = M[order[i + 1]]; hitSeg(w, a.x, a.y - 6, b.x, b.y - 6, 8, (e) => { const n = got.get(e) || 0; if (n >= 3) return; got.set(e, n + 1); w.skillHit(e, H(0.55), ctx); }); });
          w.cpLater(1.65, () => { w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(c.x, c.y, R)) w.skillHit(e, H(0.6), ctx); }); }
      };
    },
  },
};
