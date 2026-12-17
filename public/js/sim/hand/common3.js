// 누구나 쓰는 스킬 (common.js 31~45번째 · 숨은 각인 스킬) 핵 단계 — 손으로 하나씩 (2026-12-17)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · 그림은 render/hand/common3fx.js (fin 이름은 모두 cC…)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const aim = (w) => Math.atan2(w.player.aimY, w.player.aimX);
const ease = (u) => 1 - (1 - u) ** 3;
const sd = (w) => (w.t * 7.3) % 9;
const inCone = (e, x, y, a, r, half) => { const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy); if (d > r + e.r) return false; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.abs(da) <= half || d < e.r + 8; };
const push = (e, x, y, v) => { if (!AT(e) || e.def.boss) return; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * v * m; e.kby += dy / l * v * m; };
const foes = (w, x, y, r) => w.enemies.filter((e) => AT(e) && Math.hypot(e.x - x, e.y - y) < r + e.r);
const fin = (w, s, o) => w.emit({ t: 'fin', s, ...o });
// 일직선 끝 (벽 앞에서 끊긴다)
const lineEnd = (w, x, y, a, L) => { const l = w.rayLen(x, y, a, L); return { x: x + Math.cos(a) * l, y: y + Math.sin(a) * l, l }; };

export const HAND_COMMON3 = {
  // 도륙: 피 튀는 바퀴 → 고기 갈고리 → 뼈 발라내기 → 도살장의 큰 식칼
  hButcher: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, hits = new Map();
        if (st >= 3) { const e = w.enemies.filter((q) => AT(q) && !q.def.boss).map((q) => ({ q, d: Math.hypot(q.x - p.x, q.y - p.y) })).filter((o) => o.d > 60 && o.d < 150).sort((a, b) => a.d - b.d)[0]?.q;
          if (e) { fin(w, 'cCHook', { id: e.id, x: e.x, y: e.y, dur: 0.6 }); w.cpLater(0.12, () => { if (!AT(e)) return; const dx = p.x - e.x, dy = p.y - e.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * Math.min(260, l * 5); e.kby += dy / l * Math.min(260, l * 5); w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'bleed', 1); }); } }
        ctx.onSpin = (i, cx, cy, last) => {
          if (st >= 2) for (const e of w.enemiesNear(cx, cy, 70)) { w.applyStatus(e, 'bleed', 1); fin(w, 'cCGore', { x: e.x, y: e.y, ang: Math.atan2(e.y - cy, e.x - cx), seed: sd(w) + e.id, dur: 2.4 }); hits.set(e, (hits.get(e) || 0) + 1); }
          if (!last) return;
          if (st >= 4) for (const [e, n] of hits) if (n >= 2 && AT(e)) { fin(w, 'cCBones', { id: e.id, x: e.x, y: e.y, dur: 0.7 });
            for (const o of foes(w, e.x, e.y, 46)) w.skillHit(o, H(o === e ? 0.6 : 0.3), ctx); }
          if (st >= 5) { const t = [...hits.keys()].filter(AT).sort((a, b) => b.hp - a.hp)[0] || w.nearestEnemy(120, false); if (!t) return; const x = t.x, y = t.y;
            fin(w, 'cCCleaver', { x, y, ang: (w.t * 3) % 1 > 0.5 ? 0.35 : -0.35, at: 0.45, dur: 1.6 });
            w.cpLater(0.45, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.08 }); for (const o of foes(w, x, y, 34)) { w.skillHit(o, H(2.5), ctx); w.applyStatus(o, 'bleed', 3); w.stunE(o, stunK(o, 0.8)); } }); }
        };
        fire(w, def, ctx);
      };
    },
  },
  // 반격의 벽: 되받는 금 → 쌓이는 분노 → 터뜨리는 반격 → 거울 성벽
  hCounterWall: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const p = w.player, B = p.buffs.ironWall; if (!B) return; const T = def.do[0].dur;
        let stacks = 0, cd = 0; const sid = Math.random();
        fin(w, 'cCWallRise', { mirror: st >= 5, dur: T, sid });
        B.onBlock = (att) => { if (w.t - cd < 0.3) return; cd = w.t;
          if (st >= 3 && stacks < 5) { stacks++; fin(w, 'cCWallNotch', { n: stacks, sid, dur: 0.5 }); }
          if (st >= 2 && AT(att)) { fin(w, 'cCCounterCrack', { x: p.x, y: p.y, id: att.id, x2: att.x, y2: att.y, seed: sd(w), dur: 0.6 }); w.cpLater(0.2, () => { if (!AT(att)) return; w.skillHit(att, H(0.6), ctx); w.stunE(att, stunK(att, 0.4)); }); } };
        if (st >= 5) w.handLive({ dur: T, tick: () => { if (!p.buffs.ironWall) return false; const a = aim(w), ax = Math.cos(a), ay = Math.sin(a);
          for (const pr of w.projs) if (pr.owner === 'e' && pr.life > 0 && !pr.cCRef && Math.hypot(pr.x - p.x - ax * 16, pr.y - p.y - ay * 12) < 20) { pr.cCRef = true; pr.life = 0; fin(w, 'cCGlint', { x: pr.x, y: pr.y, dur: 0.35 });
            const e = nearest(w, p.x, p.y, 220); if (e) { fin(w, 'cCMirrorRay', { x: pr.x, y: pr.y, id: e.id, x2: e.x, y2: e.y, dur: 0.35 }); w.skillHit(e, H(1), ctx); } } } });
        if (st >= 4) w.cpLater(T - 0.05, () => { const a = aim(w), n = stacks;
          fin(w, st >= 5 ? 'cCMirrorBurst' : 'cCWallBurst', { x: p.x, y: p.y, a, n, seed: sd(w), dur: 0.9 }); w.emit({ t: 'shake', v: 3 + n });
          for (const e of w.enemies) if (AT(e) && inCone(e, p.x, p.y, a, st >= 5 ? 110 : 80, st >= 5 ? 0.8 : 0.6)) { w.skillHit(e, H((st >= 5 ? 1.5 : 0.6) + 0.3 * n), ctx); push(e, p.x, p.y, 180); } });
      };
    },
  },
  // 반역의 낙인: 타는 낙인 → 끊어진 족쇄 → 번지는 낙인 → 깨지는 왕관
  hRebelBrand: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, list = foes(w, p.x, p.y, 90); fire(w, def, ctx);
        const brand = (e, k = 1) => { if (!AT(e) || e.cCBrand > w.t) return; e.cCBrand = w.t + 2; fin(w, 'cCBrand', { id: e.id, x: e.x, y: e.y, dur: 2 });
          w.cpLater(2, () => { if (!AT(e)) return; fin(w, 'cCBrandBurn', { x: e.x, y: e.y, dur: 0.6 }); w.skillHit(e, H(0.4 * k), ctx); w.applyStatus(e, 'curse', 2); if (st >= 4 && k >= 1) brand(nearest(w, e.x, e.y, 120, new Set([e])), 0.7); }); };
        if (st >= 2) for (const e of list) brand(e);
        if (st >= 3) list.slice(0, 4).forEach((e, i) => { fin(w, 'cCShackle', { x: p.x, y: p.y - 8, id: e.id, x2: e.x, y2: e.y, i, dur: 0.5 }); w.cpLater(0.3, () => { if (AT(e)) { w.skillHit(e, H(0.35), ctx); w.stunE(e, stunK(e, 0.5)); } }); });
        if (st >= 5) { const t = list.filter(AT).sort((a, b) => b.maxHp - a.maxHp)[0]; if (t) { fin(w, 'cCCrown', { id: t.id, x: t.x, y: t.y, at: 0.8, dur: 1.4 });
          w.cpLater(0.8, () => { if (!AT(t)) return; w.emit({ t: 'shake', v: 4 }); w.skillHit(t, H(2.2), ctx); t.st.weak = Math.max(t.st.weak || 0, 6); t.st.weakK = Math.max(t.st.weakK || 0, 1.25); for (const o of foes(w, t.x, t.y, 40)) if (o !== t) w.skillHit(o, H(0.6), ctx); }); } }
      };
    },
  },
  // 영혼 소집: 땅에서 뻗는 손 → 혼의 곡소리 → 터지는 혼 → 망자의 행렬
  hSoulCall: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, before = new Set(w.allies); fire(w, def, ctx); const souls = w.allies.filter((a) => !before.has(a));
        if (st >= 2) w.enemies.filter(AT).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 3).forEach((e, i) => {
          w.cpLater(0.15 * i, () => { if (!AT(e)) return; fin(w, 'cCGraveHand', { id: e.id, x: e.x, y: e.y, seed: sd(w) + i, dur: 1.5 }); w.skillHit(e, H(0.4), ctx); e.st.slowZ = Math.max(e.st.slowZ || 0, 1.5); e.rooted = Math.max(e.rooted || 0, 1); }); });
        if (st >= 3) { let k = 0; w.handLive({ dur: 20, tick: () => { if (!souls.some((a) => a.t > 0 && a.hp > 0)) return false; if ((k -= 1 / 60) > 0) return; k = 3;
          fin(w, 'cCWail', { x: p.x, y: p.y, dur: 0.9 }); for (const e of foes(w, p.x, p.y, 80)) { w.skillHit(e, H(0.25), ctx); e.st.slowZ = Math.max(e.st.slowZ || 0, 1); } } }); }
        if (st >= 4) for (const s of souls) { let done = false; w.handLive({ dur: 21, tick: () => { if (done) return false; if (s.t > 0.05 && s.hp > 0 && w.allies.includes(s)) { s.cCx = s.x; s.cCy = s.y; return; } done = true;
          const x = s.cCx ?? s.x, y = s.cCy ?? s.y; fin(w, 'cCSoulPop', { x, y, dur: 0.8 }); for (const e of foes(w, x, y, 40)) { w.skillHit(e, H(0.8), ctx); w.applyStatus(e, 'curse', 1); } } }); }
        if (st >= 5) { const a = aim(w), E = lineEnd(w, p.x, p.y, a, 170);
          fin(w, 'cCProcession', { x: p.x, y: p.y, x2: E.x, y2: E.y, n: 5, dur: 2.2 }); const hit = new Map();
          w.handLive({ dur: 2.2, tick: (h) => { const k = Math.min(1, h.age / 1.6); for (let i = 0; i < 5; i++) { const q = Math.max(0, Math.min(1, k * 1.25 - i * 0.06)), nx = -Math.sin(a), ny = Math.cos(a), off = (i - 2) * 9;
            const gx = h.x0 + (E.x - h.x0) * q + nx * off, gy = h.y0 + (E.y - h.y0) * q + ny * off;
            for (const e of foes(w, gx, gy, 12)) { const key = e.id * 10 + i; if (hit.has(key)) continue; hit.set(key, 1); w.skillHit(e, H(0.6), ctx); w.applyStatus(e, 'curse', 1); } } }, x0: p.x, y0: p.y }); }
      };
    },
  },
  // 물풍선: 터지는 풍선 → 옮겨 가는 거품 → 조여 드는 물 → 들어 올려 내리꽂기
  hBubble: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const op = def.do[0], p = w.player, e = AT(ctx.target) && Math.hypot(ctx.target.x - p.x, ctx.target.y - p.y) < op.range + 30 ? ctx.target : w.nearestEnemy(op.range);
        fire(w, def, ctx); if (!AT(e)) return;
        const big = !!(e.def.boss || e.def.elite), T = big ? op.bossDur : op.dur;
        fin(w, 'cCBubble', { id: e.id, x: e.x, y: e.y, squeeze: st >= 4, lift: st >= 5, dur: T });
        if (st >= 5 && !e.def.boss) w.cpLater(Math.max(0, T - 0.5), () => w.handLive({ dur: 0.5, tick: (h) => { if (!AT(e)) return false; e.jumpH = h.age >= 0.48 ? 0 : ease(h.age / 0.5) * 20; } }));
        if (st >= 4) for (let k = 0.5; k < T; k += 0.5) w.cpLater(k, () => { if (AT(e)) { w.skillHit(e, H(0.2), ctx); fin(w, 'cCDrips', { x: e.x, y: e.y - 6, dur: 0.4 }); } });
        if (st >= 3) { const o = nearest(w, e.x, e.y, 120, new Set([e])); if (o) w.cpLater(0.4, () => { if (!AT(o)) return; fin(w, 'cCBubbleHop', { x: e.x, y: e.y - 8, id: o.id, x2: o.x, y2: o.y, dur: 0.4 });
          w.cpLater(0.35, () => { if (!AT(o)) return; const t2 = (o.def.boss || o.def.elite) ? 0.5 : T / 2; o.st.stun = Math.max(o.st.stun || 0, t2); o.rooted = Math.max(o.rooted || 0, t2); fin(w, 'cCBubble', { id: o.id, x: o.x, y: o.y, small: true, dur: t2 }); w.cpLater(t2, () => { if (AT(o)) { fin(w, 'cCPop', { x: o.x, y: o.y, dur: 0.6 }); w.skillHit(o, H(0.3), ctx); } }); }); }); }
        w.cpLater(T, () => { if (!AT(e) && st < 5) return; const x = e.x, y = e.y;
          if (st >= 5) { fin(w, 'cCSlam', { x, y, dur: 1.0 }); w.emit({ t: 'shake', v: 5 }); for (const o of foes(w, x, y, 52)) { w.skillHit(o, H(o === e ? 2 : 1.2), ctx); w.stunE(o, stunK(o, 0.6)); } }
          else if (st >= 2) { fin(w, 'cCPop', { x, y, dur: 0.6 }); for (const o of foes(w, x, y, 40)) w.skillHit(o, H(0.5), ctx); } });
      };
    },
  },
  // 독룡의 숨: 독 이슬 → 녹아내리는 갑옷 → 독 송곳니 → 독룡의 머리
  hVenomBreath: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, a = aim(w), op = def.do[0], list = w.enemies.filter((e) => AT(e) && inCone(e, p.x, p.y, a, op.range, op.angle / 2)); fire(w, def, ctx);
        if (st >= 2) for (let i = 0; i < 3; i++) { const an = a + (i - 1) * 0.32, d = 40 + i % 2 * 28, g = w.groundPoint(p.x + Math.cos(an) * d, p.y + Math.sin(an) * d);
          fin(w, 'cCDew', { x: g.x, y: g.y, seed: sd(w) + i, dur: 2.6 }); let k = 0.3; w.handLive({ dur: 2.5, tick: () => { if ((k -= 1 / 60) > 0) return; k = 0.5; for (const e of foes(w, g.x, g.y, 14)) { w.skillHit(e, H(0.15), ctx); w.applyStatus(e, 'poison', 1); } } }); }
        if (st >= 3) for (const e of list) { e.st.weak = Math.max(e.st.weak || 0, 5); e.st.weakK = Math.max(e.st.weakK || 0, 1.2); fin(w, 'cCCorrode', { id: e.id, x: e.x, y: e.y, dur: 5 }); }
        if (st >= 4) { const t = list.sort((q, r) => Math.hypot(q.x - p.x, q.y - p.y) - Math.hypot(r.x - p.x, r.y - p.y))[0]; if (t) { fin(w, 'cCFangs', { id: t.id, x: t.x, y: t.y, at: 0.35, dur: 0.8 });
          w.cpLater(0.35, () => { if (!AT(t)) return; w.skillHit(t, H(1.2), ctx); w.applyStatus(t, 'poison', 3); w.emit({ t: 'hitstop', v: 0.05 }); }); } }
        if (st >= 5) { const E = lineEnd(w, p.x, p.y, a, 150); fin(w, 'cCWyrm', { x: p.x, y: p.y, x2: E.x, y2: E.y, a, dur: 1.5 });
          const hit = new Set(); w.handLive({ dur: 0.6, tick: (h) => { const k = Math.min(1, h.age / 0.5); hitSeg(w, p.x, p.y, p.x + (E.x - p.x) * k, p.y + (E.y - p.y) * k, 14, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(1.2), ctx); w.applyStatus(e, 'poison', 2); }); } });
          w.cpLater(0.6, () => { fin(w, 'cCWyrmBreath', { x: E.x, y: E.y, a, dur: 0.9 }); for (const e of w.enemies) if (AT(e) && inCone(e, E.x, E.y, a, 70, 0.6)) { w.skillHit(e, H(0.8), ctx); w.applyStatus(e, 'poison', 2); } }); }
      };
    },
  },
  // 피의 축제: 핏줄기 → 잔칫상 → 피의 송곳니 → 심장 뽑기
  hBloodFeast: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, list = foes(w, p.x, p.y, 90); fire(w, def, ctx);
        if (st >= 2) for (const e of list) { fin(w, 'cCBloodStream', { id: e.id, x: e.x, y: e.y, dur: 0.9 }); w.skillHit(e, H(0.2), ctx); w.applyStatus(e, 'bleed', 1); }
        if (st >= 3) { const x = p.x, y = p.y; fin(w, 'cCFeastPool', { x, y, r: 50, seed: sd(w), dur: 3 }); let k = 0.3; w.handLive({ dur: 3, tick: () => { if ((k -= 1 / 60) > 0) return; k = 0.5; for (const e of foes(w, x, y, 46)) { w.skillHit(e, H(0.12), ctx); w.applyStatus(e, 'bleed', 1); } } }); }
        if (st >= 4) list.forEach((e, i) => w.cpLater(0.45 + i * 0.06, () => { if (!AT(e)) return; fin(w, 'cCBloodFang', { id: e.id, x: e.x, y: e.y, dur: 0.5 }); w.skillHit(e, H(0.5), ctx); w.applyStatus(e, 'bleed', 2); }));
        if (st >= 5) { const t = list.filter(AT).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp || Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (t) {
          fin(w, 'cCHeart', { id: t.id, x: t.x, y: t.y, at: 0.5, dur: 1.3 });
          w.cpLater(0.5, () => { if (!AT(t)) return; w.emit({ t: 'hitstop', v: 0.08 }); w.emit({ t: 'shake', v: 4 }); w.skillHit(t, H(3), ctx); w.applyStatus(t, 'bleed', 3); });
          w.cpLater(1.1, () => w.heal(w.d.maxHp * 0.1, 'skill')); } }
      };
    },
  },
  // 발도: 늦게 벌어지는 금 → 번개 걸음 → 엇갈린 칼 → 일섬
  hIaido: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, a = aim(w), op = def.do[0], x1 = p.x, y1 = p.y, E = lineEnd(w, x1, y1, a, op.len);
        if (st >= 5) { // 일섬: 줄 위의 적이 굳고 · 칼을 넣으면 한꺼번에 갈라진다
          const L = w.enemies.filter((e) => AT(e) && hitTest(e, x1, y1, E.x, E.y, 15)); for (const e of L) w.stunE(e, stunK(e, 1.2));
          fin(w, 'cCIssen', { x: x1, y: y1, x2: E.x, y2: E.y, ids: L.map((e) => e.id), at: 0.9, dur: 1.5 });
          w.cpLater(0.9, () => { w.emit({ t: 'hitstop', v: 0.12 }); w.emit({ t: 'shake', v: 6 }); for (const e of L) if (AT(e)) { w.skillHit(e, H(3), ctx); w.applyStatus(e, 'bleed', 3); } });
        }
        fire(w, def, ctx);
        w.cpLater(op.delay, () => {
          const L = w.enemies.filter((e) => AT(e) && hitTest(e, x1, y1, E.x, E.y, 15));
          if (st >= 2) { fin(w, 'cCSeam', { x: x1, y: y1, x2: E.x, y2: E.y, at: 0.5, dur: 0.9 }); w.cpLater(0.5, () => { for (const e of L) if (AT(e)) { w.skillHit(e, H(0.6), ctx); w.applyStatus(e, 'bleed', 1); } }); }
          if (st >= 3) L.slice(0, 3).forEach((e, i) => w.cpLater(0.1 + i * 0.08, () => { if (!AT(e)) return; fin(w, 'cCSpark', { x: e.x, y: e.y, seed: sd(w) + i, dur: 0.4 }); w.skillHit(e, H(0.5), ctx); w.stunE(e, stunK(e, 0.3)); }));
          if (st >= 4 && L[0]) { const t = L[0], b = a + Math.PI / 2; fin(w, 'cCCrossCut', { x: t.x, y: t.y, a: b, at: 0.3, dur: 0.7 });
            w.cpLater(0.3, () => { hitSeg(w, t.x - Math.cos(b) * 50, t.y - Math.sin(b) * 50, t.x + Math.cos(b) * 50, t.y + Math.sin(b) * 50, 10, (e) => w.skillHit(e, H(1.2), ctx)); }); }
        });
      };
    },
  },
  // 대족장의 외침: 전쟁 북 → 꽂힌 깃창 → 날아가 돌아오는 도끼 → 조상의 혼
  hChiefCall: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y; fire(w, def, ctx);
        if (st >= 2) for (let k = 0; k < 3; k++) w.cpLater(0.2 + k * 1, () => { fin(w, 'cCDrum', { x: p.x, y: p.y, i: k, dur: 0.7 }); w.emit({ t: 'shake', v: 2 }); for (const e of foes(w, p.x, p.y, 100)) w.skillHit(e, H(0.25), ctx); });
        if (st >= 3) { const sp = [0, 1, 2].map((i) => { const an = aim(w) + i * TAU / 3, g = w.groundPoint(x + Math.cos(an) * 36, y + Math.sin(an) * 26); return g; });
          sp.forEach((g, i) => fin(w, 'cCBanner', { x: g.x, y: g.y, i, dur: 6 })); const last = new Map();
          w.handLive({ dur: 6, tick: () => { for (const g of sp) for (const e of foes(w, g.x, g.y, 18)) { const t0 = last.get(e.id) ?? -9; if (w.t - t0 < 0.5) continue; last.set(e.id, w.t); w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 1); } } }); }
        if (st >= 4) w.cpLater(0.5, () => { const t = foes(w, p.x, p.y, 160).sort((a, b) => Math.hypot(b.x - p.x, b.y - p.y) - Math.hypot(a.x - p.x, a.y - p.y))[0]; if (!t) return; const tx = t.x, ty = t.y, hit = new Set();
          fin(w, 'cCAxe', { x: p.x, y: p.y, x2: tx, y2: ty, dur: 1.0 });
          w.handLive({ dur: 1.0, tick: (h) => { const k = h.age < 0.5 ? h.age / 0.5 : 1 - (h.age - 0.5) / 0.5, ax = p.x + (tx - p.x) * k, ay = p.y + (ty - p.y) * k; for (const e of foes(w, ax, ay, 12)) { const key = e.id + (h.age < 0.5 ? 0 : 0.5); if (hit.has(key)) continue; hit.add(key); w.skillHit(e, H(0.5), ctx); } } }); });
        if (st >= 5) for (const s of [-1, 1]) { const g = w.groundPoint(p.x + s * 26, p.y - 4); fin(w, 'cCAncestor', { x: g.x, y: g.y, face: -s, dur: 6 });
          for (let k = 0.8; k < 6; k += 1.5) w.cpLater(k, () => { fin(w, 'cCAncestorSlam', { x: g.x - s * 14, y: g.y + 2, seed: sd(w), dur: 0.6 }); w.emit({ t: 'shake', v: 2 }); for (const e of foes(w, g.x - s * 14, g.y, 38)) w.skillHit(e, H(0.6), ctx); }); }
      };
    },
  },
  // 마력 폭주: 넘치는 방울 → 마력 역류 → 마력 낙뢰 → 폭주의 끝
  hManaSurge: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); const T = def.do[0].dur;
        fin(w, 'cCSurgeAura', { dur: T, st });
        if (st >= 3) { fin(w, 'cCBackflow', { x: p.x, y: p.y, seed: sd(w), dur: 0.8 }); for (const e of foes(w, p.x, p.y, 80)) { w.skillHit(e, H(0.6), ctx); push(e, p.x, p.y, 160); } }
        let k1 = 1, k2 = 2;
        w.handLive({ dur: T, tick: () => { if (!p.buffs.hSurge) return false;
          if (st >= 2 && (k1 -= 1 / 60) <= 0) { k1 = 1; const e = nearest(w, p.x, p.y, 170); if (e) { fin(w, 'cCManaDrop', { x: p.x, y: p.y - 12, id: e.id, x2: e.x, y2: e.y, dur: 0.4 }); w.cpLater(0.3, () => { if (AT(e)) w.skillHit(e, H(0.25), ctx); }); } }
          if (st >= 4 && (k2 -= 1 / 60) <= 0) { k2 = 2; const L = foes(w, p.x, p.y, 180); const e = L[Math.floor(Math.random() * L.length)]; if (e) { const x = e.x, y = e.y; fin(w, 'cCArcBolt', { x, y, seed: sd(w), at: 0.25, dur: 0.7 }); w.cpLater(0.25, () => { for (const o of foes(w, x, y, 22)) w.skillHit(o, H(0.6), ctx); }); } } } });
        if (st >= 5) w.cpLater(T - 0.4, () => { fin(w, 'cCSurgeEnd', { x: p.x, y: p.y, seed: sd(w), dur: 1.1 }); w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.08 }); for (const e of foes(w, p.x, p.y, 100)) { w.skillHit(e, H(2.5), ctx); push(e, p.x, p.y, 220); } });
      };
    },
  },
  // 망자의 낫: 거두는 혼 → 등 뒤의 사신 → 죽음의 표식 → 세 자루의 낫
  hReaper: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, a = aim(w), op = def.do[0], list = w.enemies.filter((e) => AT(e) && inCone(e, p.x, p.y, a, op.range, op.angle / 2)); fire(w, def, ctx);
        if (st >= 2) for (const e of list) { fin(w, 'cCSoulReap', { id: e.id, x: e.x, y: e.y, dur: 0.8 }); w.applyStatus(e, 'curse', 1); w.cpLater(0.6, () => w.heal(w.d.maxHp * 0.01, 'skill')); }
        if (st >= 3) { fin(w, 'cCReaperShade', { x: p.x, y: p.y, a, at: 0.35, dur: 0.8 }); w.cpLater(0.35, () => { for (const e of w.enemies) if (AT(e) && inCone(e, p.x, p.y, a, op.range * 1.1, op.angle / 2)) w.skillHit(e, H(1.0), ctx); }); }
        if (st >= 4) for (const e of list) { fin(w, 'cCDeathMark', { id: e.id, x: e.x, y: e.y, at: 2, dur: 2.4 }); w.cpLater(2, () => { if (!AT(e)) return; w.skillHit(e, H(e.hp < e.maxHp * 0.3 ? 1.6 : 0.8), ctx); }); }
        if (st >= 5) { const c = w.groundPoint(p.x + Math.cos(a) * 70, p.y + Math.sin(a) * 70); fin(w, 'cCScythes', { x: c.x, y: c.y, at: 0.5, dur: 1.4 });
          w.cpLater(0.5, () => { w.emit({ t: 'shake', v: 4 }); for (const e of foes(w, c.x, c.y, 56)) { w.skillHit(e, H(1.6), ctx); w.applyStatus(e, 'curse', 2); } });
          w.cpLater(0.8, () => { for (const e of foes(w, c.x, c.y, 56)) w.skillHit(e, H(0.6), ctx); }); }
      };
    },
  },
  // 그림자 손: 먹물 손자국 → 움켜쥔 손 → 끌려온 그림자 길 → 심연의 손
  hShadowHands: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, op = def.do[0], L = w.enemiesNear(p.x, p.y, op.r).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, op.n), from = L.map((e) => ({ e, x: e.x, y: e.y }));
        fire(w, def, ctx);
        if (st >= 2) for (const e of L) if (AT(e)) { fin(w, 'cCInkPrint', { x: e.x, y: e.y, seed: sd(w) + e.id, dur: 2.5 }); w.skillHit(e, H(0.3), ctx); e.st.slowZ = Math.max(e.st.slowZ || 0, 2); }
        if (st >= 3) for (const e of L) if (AT(e)) { fin(w, 'cCGrip', { id: e.id, x: e.x, y: e.y, dur: 1.5 }); for (let k = 1; k <= 3; k++) w.cpLater(k * 0.45, () => { if (AT(e)) w.skillHit(e, H(0.2), ctx); }); }
        if (st >= 4) for (const o of from) { if (Math.hypot(o.e.x - o.x, o.e.y - o.y) < 12) continue; fin(w, 'cCDragPath', { x: o.x, y: o.y, x2: o.e.x, y2: o.e.y, at: 0.6, seed: sd(w), dur: 1.1 });
          const x1 = o.x, y1 = o.y, x2 = o.e.x, y2 = o.e.y; w.cpLater(0.6, () => hitSeg(w, x1, y1, x2, y2, 10, (e) => w.skillHit(e, H(0.4), ctx))); }
        if (st >= 5 && L.length) { let cx = 0, cy = 0; for (const e of L) { cx += e.x; cy += e.y; } cx /= L.length; cy /= L.length; const g = w.groundPoint(cx, cy);
          fin(w, 'cCAbyssHand', { x: g.x, y: g.y, at: 0.8, dur: 1.6 });
          w.cpLater(0.8, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.08 }); for (const e of foes(w, g.x, g.y, 46)) { w.skillHit(e, H(2.5), ctx); w.stunE(e, stunK(e, 0.8)); } }); }
      };
    },
  },
  // 천궁의 화살비: 꽂힌 빛살 → 별자리 표적 → 하늘 활 → 천궁 개방
  hLightRain: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, c = w.handAim(ctx, 200); fire(w, def, ctx);
        if (st >= 2) w.cpLater(0.95, () => { for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + sd(w), d = 20 + (i % 3) * 14, x = c.x + Math.cos(an) * d, y = c.y + Math.sin(an) * d * 0.6;
          fin(w, 'cCStuckLight', { x, y, i, at: 1, dur: 1.3 }); w.cpLater(1, () => { for (const e of foes(w, x, y, 16)) w.skillHit(e, H(0.2), ctx); }); } });
        if (st >= 3) { const t = nearest(w, c.x, c.y, 90); if (t) { fin(w, 'cCStarMark', { id: t.id, x: t.x, y: t.y, at: 1.3, dur: 1.6 }); w.cpLater(1.3, () => { if (!AT(t)) return; fin(w, 'cCLightLance', { x: t.x, y: t.y, dur: 0.6 }); for (const e of foes(w, t.x, t.y, 24)) w.skillHit(e, H(1), ctx); }); } }
        if (st >= 4) { const a = Math.atan2(c.y - p.y, c.x - p.x); fin(w, 'cCSkyBow', { x: p.x, y: p.y, a, at: 0.5, dur: 1.0 });
          w.cpLater(0.5, () => { const E = lineEnd(w, p.x, p.y, a, 220); fin(w, 'cCBowShot', { x: p.x, y: p.y - 10, x2: E.x, y2: E.y, dur: 0.5 }); hitSeg(w, p.x, p.y, E.x, E.y, 12, (e) => w.skillHit(e, H(1.5), ctx)); }); }
        if (st >= 5) { fin(w, 'cCConstel', { x: c.x, y: c.y, seed: sd(w), at: 1.4, dur: 2.1 });
          w.cpLater(1.4, () => { w.emit({ t: 'shake', v: 5 }); for (const e of foes(w, c.x, c.y, 80)) w.skillHit(e, H(3), ctx); }); }
      };
    },
  },
  // 원시의 돌진: 발굽 자국 → 뿔로 띄우기 → 돌가루 파도 → 태고의 짐승
  hRam: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, a = aim(w), x1 = p.x, y1 = p.y, op = def.do[0], E = lineEnd(w, x1, y1, a, op.dist), ux = Math.cos(a), uy = Math.sin(a);
        const first = w.enemies.filter(AT).map((e) => ({ e, t: (e.x - x1) * ux + (e.y - y1) * uy })).filter((o) => o.t > 0 && o.t < E.l + 10 && Math.hypot(o.e.x - (x1 + ux * o.t), o.e.y - (y1 + uy * o.t)) < o.e.r + 12).sort((q, r) => q.t - r.t)[0]?.e;
        fire(w, def, ctx);
        if (st >= 2) { fin(w, 'cCHoof', { x: x1, y: y1, x2: E.x, y2: E.y, seed: sd(w), dur: 2.5 }); w.cpLater(0.1, () => hitSeg(w, x1, y1, E.x, E.y, 14, (e) => { if (e !== first) w.skillHit(e, H(0.3), ctx); })); }
        if (st >= 3 && first) w.cpLater(0.24, () => { if (!AT(first)) return; fin(w, 'cCToss', { id: first.id, x: first.x, y: first.y, at: 0.55, dur: 0.9 }); w.stunE(first, stunK(first, 0.9));
          if (!first.def.boss) w.handLive({ dur: 0.55, tick: (h) => { first.jumpH = h.age >= 0.53 ? 0 : Math.sin(Math.PI * h.age / 0.55) * 26; } });
          w.cpLater(0.55, () => { if (!AT(first)) return; w.emit({ t: 'shake', v: 3 }); for (const o of foes(w, first.x, first.y, 30)) w.skillHit(o, H(o === first ? 0.6 : 0.3), ctx); }); });
        if (st >= 4) w.cpLater(0.26, () => { fin(w, 'cCRubble', { x: p.x, y: p.y, a, seed: sd(w), dur: 0.9 }); for (const e of w.enemies) if (AT(e) && inCone(e, p.x, p.y, a, 75, 0.55)) { w.skillHit(e, H(0.8), ctx); push(e, p.x, p.y, 200); } });
        if (st >= 5) w.cpLater(0.4, () => { const hit = new Set(); fin(w, 'cCBeast', { x: x1, y: y1, x2: E.x + ux * 40, y2: E.y + uy * 40, a, dur: 1.1 });
          w.handLive({ dur: 0.7, tick: (h) => { const k = Math.min(1, h.age / 0.55), bx = x1 + (E.x + ux * 40 - x1) * k, by = y1 + (E.y + uy * 40 - y1) * k; for (const e of foes(w, bx, by, 24)) { if (hit.has(e)) continue; hit.add(e); w.skillHit(e, H(2.5), ctx); w.stunE(e, stunK(e, 1)); push(e, bx - ux * 10, by - uy * 10, 260); } } });
          w.emit({ t: 'shake', v: 6 }); });
      };
    },
  },
  // 용암 균열: 끓어오르는 방울 → 흑요석 가시 → 갈라지는 끝 → 분화
  hLavaRift: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, a = aim(w), x1 = p.x, y1 = p.y, E = lineEnd(w, x1, y1, a, def.do[0].len);
        fire(w, def, ctx);
        const at = (q) => w.groundPoint(x1 + (E.x - x1) * q, y1 + (E.y - y1) * q);
        if (st >= 2) [0.3, 0.55, 0.8].forEach((q, i) => { const g = at(q); w.cpLater(0.3 + i * 0.25, () => { fin(w, 'cCMagmaPop', { x: g.x, y: g.y, seed: sd(w) + i, dur: 0.7 }); for (const e of foes(w, g.x, g.y, 18)) { w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'burn', 1); } }); });
        if (st >= 3) { fin(w, 'cCObsidian', { x: x1, y: y1, x2: E.x, y2: E.y, seed: sd(w), dur: 2.4 }); w.cpLater(0.25, () => hitSeg(w, x1, y1, E.x, E.y, 26, (e) => w.skillHit(e, H(0.4), ctx))); }
        if (st >= 4) for (const s of [-1, 1]) { const b = a + s * 0.6, F = lineEnd(w, E.x, E.y, b, 80); fin(w, 'cCFork', { x: E.x, y: E.y, x2: F.x, y2: F.y, seed: sd(w) + s, at: 0.35, dur: 2 });
          w.cpLater(0.35, () => hitSeg(w, E.x, E.y, F.x, F.y, 14, (e) => { w.skillHit(e, H(0.7), ctx); w.applyStatus(e, 'burn', 1); })); }
        if (st >= 5) { for (let i = 0; i < 4; i++) { const g = at(0.2 + i * 0.22); w.cpLater(0.6 + i * 0.15, () => { fin(w, 'cCGeyser', { x: g.x, y: g.y, seed: sd(w) + i, dur: 1.2 }); w.emit({ t: 'shake', v: 3 }); for (const e of foes(w, g.x, g.y, 24)) { w.skillHit(e, H(1.1), ctx); w.applyStatus(e, 'burn', 2); } }); }
          for (let i = 0; i < 6; i++) { const an = a + (Math.random() - 0.5) * 2.4, d = 30 + Math.random() * 60, m = at(0.3 + Math.random() * 0.6), g = w.groundPoint(m.x + Math.cos(an + Math.PI / 2) * d * 0.5, m.y + Math.sin(an + Math.PI / 2) * d * 0.4);
            w.cpLater(1.1 + i * 0.08, () => { fin(w, 'cCLavaBomb', { x: g.x, y: g.y, dur: 0.6 }); for (const e of foes(w, g.x, g.y, 14)) w.skillHit(e, H(0.4), ctx); }); } }
      };
    },
  },
};

// 줄 위에 있나 (몸 반지름 + 너비)
function hitTest(e, x1, y1, x2, y2, wd) { const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((e.x - x1) * dx + (e.y - y1) * dy) / l2)); return Math.hypot(e.x - x1 - dx * t, e.y - y1 - dy * t) < e.r + wd; }
