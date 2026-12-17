// 누구나 쓰는 스킬 핵 단계 둘째 묶음 (data/skillstage/common.js 의 16~30번째 · 망자 부르기 ~ 광란) — 손으로 하나씩
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · proj(w, pr, op, ctx, st) · 그림은 render/hand/common2fx.js (fin 이름 · 탄 이름은 cB 접두)
// 재료: 뼈 손 · 뼈 창 · 납골 더미 · 뼈 종 · 망령 · 부적 · 쇠 추 · 얼음 줄 · 돌판 · 땅 금 · 주먹 · 그림자 분신 · 바람 칼 · 공허의 틈 · 귀신 칼 · 피 (빛기둥 · 맨 고리 없음)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const seed = (w) => (w.t * 7.3) % 9;
const ang0 = (w) => Math.atan2(w.player.aimY, w.player.aimX);
const F = (w, s, o) => w.emit({ t: 'fin', s: 'cB' + s, ...o });
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const pick = (w, ctx, r) => (AT(ctx.target) && Math.hypot(ctx.target.x - w.player.x, ctx.target.y - w.player.y) < r + 40 ? ctx.target : w.nearestEnemy(r, false));
const pullTo = (e, x, y, cap = 300, k = 6) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const pushFrom = (e, x, y, v) => { if (!AT(e) || e.def.boss) return; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * v * m; e.kby += dy / l * v * m; };
const lift = (e, T, Hh) => { if (!AT(e) || e.def.boss) return; e.flyT = e.flyMax = T; e.flyH = Hh; };
const weaken = (e, T, k) => { e.st.weak = Math.max(e.st.weak || 0, T); e.st.weakK = Math.max(e.st.weakK || 0, k); };
const allyOk = (w, al) => al && al.t > 0 && (!al.maxHp || al.hp > 0) && w.allies.includes(al);
const hpSnap = (w) => new Map(w.enemies.map((e) => [e, e.hp]));
const hitSince = (w, m) => w.enemies.filter((e) => AT(e) && m.has(e) && e.hp < m.get(e));
// 방금 끝난 돌진 한 번의 길 (dash 는 0.18초 동안 p.dvx · p.dvy 로 간다)
const dashPath = (w) => { const p = w.player; return { x1: p.x, y1: p.y, x2: p.x + (p.dvx || 0) * 0.18, y2: p.y + (p.dvy || 0) * 0.18 }; };
const onPath = (w, P, wd) => { const o = []; hitSeg(w, P.x1, P.y1, P.x2, P.y2, wd, (e) => o.push(e)); return o; };
// 바닥의 금 한 줄 위의 적 (금 그림은 fx 쪽 · 여기는 곧은 줄로 잰다)
const crackHit = (w, x, y, an, len, wd, fn) => { const L = w.rayLen(x, y, an, len); hitSeg(w, x, y, x + Math.cos(an) * L, y + Math.sin(an) * L * 0.7, wd, fn); return L; };

export const HAND_COMMON2 = {
  // 망자 부르기: 솟는 해골이 땅에서 뼈 손으로 붙잡는다 → 방패병이 방패로 밀친다 → 해골 전사가 뼈 창을 던진다 → 부른 자리에 납골 더미가 솟아 손을 뻗는다
  raiseSouls: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, before = new Set(w.allies); fire(w, def, ctx);
        const mine = w.allies.filter((a) => !before.has(a)), used = new Set();
        for (const al of mine) { const e = nearest(w, al.x, al.y, 110, used); if (!e) continue; used.add(e); F(w, 'Hand', { id: e.id, x: e.x, y: e.y, hold: 0.6, dur: 1.1 }); w.skillHit(e, H(0.5), ctx); e.rooted = Math.max(e.rooted || 0, 0.6); }
        if (st >= 3) { const gd = mine.find((a) => a.defId === 'boneGuard') || p, an = ang0(w), c = Math.cos(an), s = Math.sin(an);
          F(w, 'ShieldBash', { aid: gd === p ? null : gd.id, x: gd.x, y: gd.y, ang: an, dur: 0.75 });
          w.cpLater(0.22, () => { const x = gd.x, y = gd.y; hitSeg(w, x, y, x + c * 46, y + s * 46, 16, (e) => { w.skillHit(e, H(0.6), ctx); pushFrom(e, x, y, 220); }); w.emit({ t: 'shake', v: 2 }); }); }
        if (st >= 4) { const war = mine.filter((a) => a.defId === 'skeleton'); (war.length ? war : [p, p]).forEach((al, i) => w.cpLater(0.35 + i * 0.18, () => {
          const x = al.x, y = al.y - 8, e = nearest(w, x, y, 200); if (!e) return; const ft = Math.max(0.12, Math.hypot(e.x - x, e.y - y) / 360);
          F(w, 'BoneSpear', { sx: x, sy: y, id: e.id, x2: e.x, y2: e.y - 6, ft, dur: ft + 0.5 }); w.cpLater(ft, () => { if (AT(e)) w.skillHit(e, H(0.8), ctx); }); })); }
        if (st >= 5) { const x = p.x, y = p.y + 6; F(w, 'Ossuary', { x, y, seed: seed(w), dur: 6.4 }); let cd = 0.6;
          w.handLive({ dur: 6.2, tick: () => { cd -= 1 / 60; if (cd > 0) return; cd = 1; const L = w.enemiesNear(x, y, 80).slice(0, 2);
            for (const e of L) { F(w, 'Hand', { id: e.id, x: e.x, y: e.y, hold: 0.5, big: true, dur: 1.0 }); w.skillHit(e, H(0.9), ctx); e.rooted = Math.max(e.rooted || 0, 0.5); } } }); }
      };
    },
  },
  // 망자의 부름: 뼈 실이 적을 부하 앞으로 끌어온다 → 부하 발밑에서 뼈 가시 → 적 목에 뼈 칼을 채운다 → 하늘에 뼈 종이 걸려 세 번 운다
  deathCall: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx);
        const mine = w.allies.filter((a) => a.hp > 0 && a.kind !== 'merc'), hubs = mine.length ? mine : [p], L = w.enemiesNear(p.x, p.y, 110);
        for (const e of L.slice(0, 6)) { let hb = hubs[0], bd = 1e9; for (const h of hubs) { const d = Math.hypot(h.x - e.x, h.y - e.y); if (d < bd) { bd = d; hb = h; } }
          F(w, 'Thread', { id: e.id, x: e.x, y: e.y, x2: hb.x, y2: hb.y, dur: 0.8 }); w.cpLater(0.12, () => { if (!AT(e)) return; pullTo(e, hb.x, hb.y, 200, 4); w.skillHit(e, H(0.3), ctx); }); }
        if (st >= 3) for (const h of hubs.slice(0, 5)) { const x = h.x, y = h.y; F(w, 'Spikes', { x, y, n: 7, r: 30, at: 0.3, dur: 1.2 }); w.cpLater(0.3, () => { for (const e of w.enemiesNear(x, y, 40)) w.skillHit(e, H(0.6), ctx); }); }
        if (st >= 4) for (const e of L.slice(0, 6)) w.cpLater(0.35, () => { if (!AT(e)) return; weaken(e, 6, 1.25); w.skillHit(e, H(0.3), ctx); F(w, 'Cangue', { id: e.id, x: e.x, y: e.y, dur: 6 }); });
        if (st >= 5) { F(w, 'Bell', { x: p.x, y: p.y, dur: 2.4 });
          for (const t of [0.45, 1.05, 1.65]) w.cpLater(t, () => { w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(p.x, p.y, 110)) { w.skillHit(e, H(1.0), ctx); w.stunE(e, stunK(e, 1)); } }); }
      };
    },
  },
  // 망령 소환: 망령이 1초마다 흐느껴 저주한다 → 지나간 자리에 서늘한 안개 → 사라질 때 가까운 적에게 씌었다 터진다 → 망령 행렬이 앞으로 지나간다(한 마리 더)
  wraiths: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, before = new Set(w.allies); fire(w, def, ctx);
        if (st >= 5) w.runOp({ ...def.do[0], n: 1 }, ctx);
        const mine = w.allies.filter((a) => !before.has(a) && a.kind === 'ghost');
        for (const al of mine) { let cd = 1, md = 0.4, lx = al.x, ly = al.y, gone = false;
          w.handLive({ dur: 30, tick: () => {
            if (!allyOk(w, al)) { if (gone || st < 4) return false; gone = true; const e = nearest(w, lx, ly, 140); if (!e) return false;
              F(w, 'Possess', { id: e.id, sx: lx, sy: ly - 10, x2: e.x, y2: e.y, at: 0.3, dur: 1.9 }); w.cpLater(1.8, () => { if (!AT(e)) return; w.emit({ t: 'shake', v: 2 }); for (const o of w.enemiesNear(e.x, e.y, 30)) { w.skillHit(o, H(1.2), ctx); w.applyStatus(o, 'curse', 2); } }); return false; }
            lx = al.x; ly = al.y; cd -= 1 / 60; md -= 1 / 60;
            if (cd <= 0) { cd = 1; const L = w.enemiesNear(al.x, al.y, 28); if (L.length) { F(w, 'Wail', { aid: al.id, x: al.x, y: al.y, dur: 0.6 }); for (const e of L) { w.skillHit(e, H(0.15), ctx); w.applyStatus(e, 'curse', 1); } } }
            if (st >= 3 && md <= 0) { md = 0.4; const x = al.x, y = al.y + 6; F(w, 'Mist', { x, y, seed: seed(w) + x * 0.01, dur: 1.6 }); let k = 0.25;
              w.handLive({ dur: 1.5, tick: () => { k -= 1 / 60; if (k > 0) return; k = 0.5; for (const e of w.enemiesNear(x, y, 16)) w.skillHit(e, H(0.1), ctx); } }); }
          } }); }
        if (st >= 5) { const an = ang0(w), c = Math.cos(an), s = Math.sin(an), Ln = w.rayLen(p.x, p.y, an, 170), got = new Map();
          F(w, 'Procession', { x: p.x, y: p.y, ang: an, len: Ln, dur: 1.6 });
          w.handLive({ dur: 1.4, tick: (o) => { for (let i = 0; i < 5; i++) { const d = (o.age - i * 0.12) * 160; if (d < 0 || d > Ln) continue; const x = p.x + c * d, y = p.y + s * d + Math.sin(i * 2.1) * 14;
            for (const e of w.enemiesNear(x, y, 20)) { const k = got.get(e) || 0; if (k & (1 << i)) continue; got.set(e, k | (1 << i)); w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'curse', 1); } } } }); }
      };
    },
  },
  // 뼈 감옥: 갈비 창살이 조여든다 → 창살 안쪽에 가시 → 곁의 적에게도 작은 감옥 → 감옥이 안으로 무너져 내리찍는다
  boneCage: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const m = hpSnap(w); fire(w, def, ctx); const caged = hitSince(w, m); if (!caged.length) return;
        for (const t of [1, 2]) w.cpLater(t, () => { for (const e of caged) if (AT(e)) { F(w, 'Squeeze', { id: e.id, x: e.x, y: e.y, dur: 0.45 }); w.skillHit(e, H(0.25), ctx); } });
        if (st >= 3) for (const e of caged) { F(w, 'Thorns', { id: e.id, x: e.x, y: e.y, dur: 2.5 }); w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 2); }
        if (st >= 4) { const set = new Set(caged), o = nearest(w, caged[0].x, caged[0].y, 100, set);
          if (o) { F(w, 'Toss', { sx: caged[0].x, sy: caged[0].y - 10, id: o.id, x2: o.x, y2: o.y, dur: 0.35 }); w.cpLater(0.3, () => { if (!AT(o)) return; F(w, 'MiniCage', { id: o.id, x: o.x, y: o.y, dur: 1.6 }); w.skillHit(o, H(0.6), ctx); w.stunE(o, stunK(o, 1.5)); }); } }
        if (st >= 5) { const e0 = caged[0], cx = e0.x, cy = e0.y; F(w, 'Collapse', { id: e0.id, x: cx, y: cy, at: 2.3, dur: 3.2 });
          w.cpLater(2.3, () => { const x = AT(e0) ? e0.x : cx, y = AT(e0) ? e0.y : cy; w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const e of w.enemiesNear(x, y, 44)) { w.skillHit(e, H(2.2), ctx); w.stunE(e, stunK(e, 0.6)); } }); }
      };
    },
  },
  // 기절 일격: 맞은 적이 날아가 뒤의 적과 부딪친다 → 투구가 우그러져 받는 피해 +30% → 되돌려 한 번 더 → 머리 위에서 내려쳐 땅에 박는다
  stunStrike: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, e = pick(w, ctx, 60); if (e) { ctx.target = e; w.faceTo?.(e.x, e.y); } fire(w, def, ctx); if (!AT(e)) return;
        const an = Math.atan2(e.y - p.y, e.x - p.x), ux = Math.cos(an), uy = Math.sin(an);
        F(w, 'Fling', { id: e.id, x: e.x, y: e.y, ang: an, dur: 0.5 }); w.handFling(e, ux, uy, def.do[0], ctx, { bowl: 0.4 });
        if (st >= 3) { weaken(e, 1.3, 1.3); F(w, 'Dent', { id: e.id, x: e.x, y: e.y, dur: 1.3 }); }
        if (st >= 4) w.cpLater(0.35, () => { if (!AT(e)) return; F(w, 'Back', { id: e.id, x: e.x, y: e.y, ang: an + Math.PI, dur: 0.45 }); w.skillHit(e, H(0.8), ctx); w.stunE(e, stunK(e, 1.3)); });
        if (st >= 5) w.cpLater(0.7, () => { if (!AT(e)) return; F(w, 'Pound', { id: e.id, x: e.x, y: e.y, seed: seed(w), dur: 2.4 }); w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.08 });
          w.skillHit(e, H(2.5), ctx); w.stunE(e, stunK(e, 2.2)); for (const o of w.enemiesNear(e.x, e.y, 42)) if (o !== e) { w.skillHit(o, H(0.5), ctx); w.stunE(o, stunK(o, 0.8)); } });
      };
    },
  },
  // 올가미: 줄이 곁의 적과 함께 묶어 서로 부딪친다 → 서리 추가 몸에 서리꽃을 피운다 → 언 줄이 깨지며 얼음 조각 → 얼음 줄이 둘레 넷을 함께 감아 한 점으로 끌어 부순다
  bolas: {
    proj(w, pr, op, ctx, st) {
      pr.hand = 'cBBolas'; pr.hst = st; const h0 = pr.skillHit; let done = false;
      pr.skillHit = (e, q) => { h0(e, q); if (done) return; done = true;
        const o = nearest(w, e.x, e.y, 90, new Set([e]));
        if (o) { F(w, 'Tie', { id: e.id, id2: o.id, x: e.x, y: e.y, x2: o.x, y2: o.y, dur: 1.0 }); const mx = (e.x + o.x) / 2, my = (e.y + o.y) / 2; pullTo(e, mx, my, 160, 5); pullTo(o, mx, my, 160, 5);
          w.cpLater(0.2, () => { for (const t of [e, o]) if (AT(t)) w.skillHit(t, H(0.4), ctx); o.rooted = Math.max(o.rooted || 0, 0.8); }); }
        if (st >= 3) { w.applyStatus(e, 'chill', 2); F(w, 'FrostBloom', { id: e.id, x: e.x, y: e.y, dur: 1.4 }); for (const t of w.enemiesNear(e.x, e.y, 22)) w.skillHit(t, H(0.3), ctx); }
        if (st >= 4) w.cpLater(1.2, () => { if (!AT(e)) return; F(w, 'Shatter', { x: e.x, y: e.y, dur: 0.7 }); for (const t of w.enemiesNear(e.x, e.y, 32)) { w.skillHit(t, H(0.6), ctx); w.applyStatus(t, 'chill', 1); } });
        if (st >= 5) { const L = w.enemies.filter((t) => AT(t) && t !== e && Math.hypot(t.x - e.x, t.y - e.y) < 110).slice(0, 4);
          F(w, 'IceWeb', { id: e.id, x: e.x, y: e.y, ids: L.map((t) => t.id), pts: L.map((t) => [t.x, t.y]), at: 0.5, dur: 1.2 });
          for (const t of L) { t.rooted = Math.max(t.rooted || 0, 0.5); w.cpLater(0.5, () => pullTo(t, e.x, e.y, 320, 7)); }
          w.cpLater(0.75, () => { const x = AT(e) ? e.x : q.x, y = AT(e) ? e.y : q.y; F(w, 'IceCrush', { x, y, dur: 0.9 }); w.emit({ t: 'shake', v: 4 }); for (const t of w.enemiesNear(x, y, 34)) { w.skillHit(t, H(1.8), ctx); w.applyStatus(t, 'chill', 2); } }); }
      };
    },
  },
  // 발 구르기: 여섯 갈래 금이 뻗는다 → 땅에서 돌이 튀어 올라 적에게 떨어진다 → 한 번 더 넓게 구른다 → 앞으로 땅판이 차례로 들려 뒤집힌다
  quakeStomp: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y, a0 = seed(w); fire(w, def, ctx);
        const lens = []; const got = new Set();
        for (let i = 0; i < 6; i++) { const an = a0 + i * TAU / 6; lens.push(crackHit(w, x, y + 2, an, 64, 8, (e) => { if (got.has(e)) return; got.add(e); w.skillHit(e, H(0.35), ctx); })); }
        F(w, 'Cracks', { x, y: y + 2, a0, lens, dur: 2.2 });
        if (st >= 3) { const L = w.enemiesNear(x, y, 110).slice(0, 4); L.forEach((e, i) => { const sx = x + Math.cos(a0 + i * 1.6) * 18, sy = y + 2 + Math.sin(a0 + i * 1.6) * 10, ft = 0.45 + i * 0.06;
          F(w, 'Pebble', { sx, sy, id: e.id, x2: e.x, y2: e.y, ft, seed: i + a0, dur: ft + 0.4 }); w.cpLater(ft, () => { if (AT(e)) { w.skillHit(e, H(0.4), ctx); w.stunE(e, stunK(e, 0.3)); } }); }); }
        if (st >= 4) w.cpLater(0.5, () => { F(w, 'Stomp', { x: p.x, y: p.y + 2, seed: seed(w), dur: 1.0 }); w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(p.x, p.y, 76)) { w.skillHit(e, H(0.6), ctx); w.stunE(e, stunK(e, 0.5)); } });
        if (st >= 5) { const an = ang0(w), c = Math.cos(an), s = Math.sin(an), hit = new Set();
          for (let i = 0; i < 5; i++) { const d = 30 + i * 26; if (w.rayLen(x, y, an, d + 4) < d) break; const sx = x + c * d, sy = y + s * d, t = 0.75 + i * 0.13;
            F(w, 'Slab', { x: sx, y: sy, ang: an, at: t, seed: i + a0, dur: t + 1.3 });
            w.cpLater(t, () => { w.emit({ t: 'shake', v: 2 }); for (const e of w.enemiesNear(sx, sy, 22)) { if (hit.has(e)) continue; hit.add(e); w.skillHit(e, H(1.4), ctx); lift(e, 0.5, 18); } }); } }
      };
    },
  },
  // 공포의 외침: 겁먹은 다리가 떨려 느려지고 쑤신다 → 등에 공포가 새겨져 받는 피해 +30% → 외침이 두 번 메아리친다 → 내 뒤로 거대한 해골 얼굴이 울부짖는다
  fearShout: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); const L = w.enemiesNear(p.x, p.y, 80 * (ctx.sizeK || 1));
        for (const e of L) { F(w, 'Shiver', { id: e.id, x: e.x, y: e.y, dur: 2.5 }); let cd = 1;
          w.handLive({ dur: 2.5, tick: () => { if (!AT(e)) return false; e.st.slowZ = Math.max(e.st.slowZ || 0, 0.2); cd -= 1 / 60; if (cd > 0) return; cd = 1; w.skillHit(e, H(0.15), ctx); } });
          if (st >= 3) { weaken(e, 2.5, 1.3); F(w, 'Brand', { id: e.id, x: e.x, y: e.y, dur: 2.5 }); } }
        if (st >= 4) for (const t of [0.6, 1.2]) w.cpLater(t, () => { F(w, 'Echo', { x: p.x, y: p.y, r: 92, seed: seed(w), dur: 0.6 }); for (const e of w.enemiesNear(p.x, p.y, 92)) { w.skillHit(e, H(0.4), ctx); w.fearE(e, 0.6); } });
        if (st >= 5) { F(w, 'Skull', { x: p.x, y: p.y, at: 0.35, dur: 1.5 }); w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(p.x, p.y, 110)) { w.skillHit(e, H(1.6), ctx); w.fearE(e, 3.5); } }); }
      };
    },
  },
  // 침묵의 인장: 입에 봉인 부적 → 끝날 때 터진다 → 부적이 사슬로 묶어 받는 피해 +20% → 둘레에 부적 여덟이 박혀 결계 → 하늘에서 부적 일곱이 내려 박혀 한꺼번에 탄다
  silenceSeal: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); const L = w.enemiesNear(p.x, p.y, 90).slice(0, 6);
        for (const e of L) { F(w, 'Mouth', { id: e.id, x: e.x, y: e.y, dur: 3.2 }); w.cpLater(3, () => { if (!AT(e)) return; F(w, 'Burn', { id: e.id, x: e.x, y: e.y, dur: 0.6 }); w.skillHit(e, H(0.5), ctx); });
          if (st >= 3) { e.rooted = Math.max(e.rooted || 0, 0.5); weaken(e, 3, 1.2); F(w, 'Bind', { id: e.id, x: e.x, y: e.y, dur: 0.8 }); } }
        if (st >= 4) { const x = p.x, y = p.y; F(w, 'Ward', { x, y, r: 60, dur: 4.2 }); let cd = 0.3;
          w.handLive({ dur: 4, tick: () => { cd -= 1 / 60; if (cd > 0) return; cd = 0.5; for (const e of w.enemiesNear(x, y, 60)) { w.skillHit(e, H(0.2), ctx); if (e.def.ai !== 'dummy') e.silenceT = Math.max(e.silenceT || 0, 0.6); } } }); }
        if (st >= 5) { const T = w.enemiesNear(p.x, p.y, 130).slice(0, 7);
          T.forEach((e, i) => { F(w, 'Talisman', { id: e.id, x: e.x, y: e.y, fall: 0.25 + i * 0.07, at: 1.1, dur: 1.7 }); });
          w.cpLater(1.1, () => { w.emit({ t: 'shake', v: 4 }); const got = new Set(); for (const e of T) if (AT(e)) for (const o of w.enemiesNear(e.x, e.y, 20)) if (!got.has(o)) { got.add(o); w.skillHit(o, H(1.8), ctx); } }); }
      };
    },
  },
  // 백열권: 주먹마다 바람 주먹이 날아간다 → 주먹 잔상이 사이사이 끼어든다 → 마지막 일격이 앞으로 꿰뚫는다 → 하늘에서 거대한 바람 주먹이 내리꽂힌다
  hFistStorm: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); const an = ang0(w), c = Math.cos(an), s = Math.sin(an);
        for (let i = 0; i < 8; i++) w.cpLater(0.1 + i * 0.1, () => { const x = p.x + c * 14, y = p.y - 6 + s * 14, sd = i % 2 ? 1 : -1, ox = -s * sd * 4, oy = c * sd * 4;
          F(w, 'AirFist', { x: x + ox, y: y + oy, ang: an, len: 70, dur: 0.3 }); const got = new Set(); hitSeg(w, x, y + 6, x + c * 70, y + 6 + s * 70, 8, (e) => { if (got.size < 2 && !got.has(e)) { got.add(e); w.skillHit(e, H(0.15), ctx); } });
          if (st >= 3) w.cpLater(0.05, () => { const fx = p.x + c * 30, fy = p.y + s * 30; F(w, 'Phantom', { x: fx + (Math.sin(i * 3.1) * 10) * -s, y: fy - 8 + Math.sin(i * 3.1) * 10 * c, ang: an, dur: 0.25 }); for (const e of w.enemiesNear(fx, fy, 28)) w.skillHit(e, H(0.2), ctx); }); });
        if (st >= 4) w.cpLater(0.88, () => { const Ln = w.rayLen(p.x, p.y, an, 140); F(w, 'Bore', { x: p.x + c * 16, y: p.y + s * 16, ang: an, len: Ln, dur: 0.7 }); w.emit({ t: 'shake', v: 3 });
          hitSeg(w, p.x, p.y, p.x + c * Ln, p.y + s * Ln, 14, (e) => { w.skillHit(e, H(1.5), ctx); pushFrom(e, p.x, p.y, 160); }); });
        if (st >= 5) { const x = p.x + c * 44, y = p.y + s * 44, g = w.groundPoint(x, y); F(w, 'SkyFist', { x: g.x, y: g.y, ang: an, at: 1.25, seed: seed(w), dur: 2.3 });
          w.cpLater(1.25, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.1 }); for (const e of w.enemiesNear(g.x, g.y, 52)) { w.skillHit(e, H(3), ctx); w.stunE(e, stunK(e, 1)); } }); }
      };
    },
  },
  // 무영보: 지나간 발자국이 늦게 터진다 → 지나간 적의 그림자에 칼이 꽂혀 묶인다 → 잔상이 되돌아 달리며 다시 벤다 → 끝에서 가까운 적을 잔상 여섯이 둘러 꿰뚫는다
  hShadowless: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        fire(w, def, ctx); const P = dashPath(w), L = Math.hypot(P.x2 - P.x1, P.y2 - P.y1), n = Math.max(2, Math.floor(L / 20)), passed = onPath(w, P, 12), hit = new Set();
        F(w, 'Steps', { ...P, n, at: 0.6, dur: 1.3 });
        w.cpLater(0.6, () => { for (let i = 0; i <= n; i++) { const x = P.x1 + (P.x2 - P.x1) * i / n, y = P.y1 + (P.y2 - P.y1) * i / n; for (const e of w.enemiesNear(x, y, 16)) if (!hit.has(e)) { hit.add(e); w.skillHit(e, H(0.4), ctx); } } });
        if (st >= 3) for (const e of passed) { F(w, 'Pin', { id: e.id, x: e.x, y: e.y, dur: 1.2 }); e.rooted = Math.max(e.rooted || 0, 1); w.skillHit(e, H(0.3), ctx); }
        if (st >= 4) { F(w, 'Return', { x: P.x2, y: P.y2, x2: P.x1, y2: P.y1, at: 0.3, dur: 0.75 }); w.cpLater(0.42, () => { for (const e of onPath(w, P, 12)) { w.skillHit(e, H(1.2), ctx); F(w, 'Cut', { id: e.id, x: e.x, y: e.y, ang: Math.atan2(P.y1 - P.y2, P.x1 - P.x2), dur: 0.35 }); } }); }
        if (st >= 5) w.cpLater(0.7, () => { const e = nearest(w, P.x2, P.y2, 140); if (!e) return; F(w, 'Ring6', { id: e.id, x: e.x, y: e.y, at: 0.45, dur: 1.2 });
          w.cpLater(0.45, () => { if (!AT(e)) return; w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.08 }); for (const o of w.enemiesNear(e.x, e.y, 30)) w.skillHit(o, H(o === e ? 2.6 : 1.3), ctx); }); });
      };
    },
  },
  // 질풍참: 지나간 길의 바람 자국이 한 번 더 긋는다 → 두 번째 질주 전에 둘레를 길로 빨아들인다 → 되돌아 세 번째 질주 → 끝에서 초승달 넷이 휘어 날아가 엇갈린다
  hGaleCut: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); const paths = [dashPath(w)];
        w.cpLater(0.27, () => paths.push(dashPath(w)));
        const scar = (P, t) => { F(w, 'Scar', { ...P, at: 0.4, dur: 1.0 }); w.cpLater(0.4, () => { for (const e of onPath(w, P, 12)) w.skillHit(e, H(0.5), ctx); }); };
        scar(paths[0]); w.cpLater(0.28, () => scar(paths[1]));
        if (st >= 3) w.cpLater(0.16, () => { const P0 = paths[0], an = Math.atan2(P0.y2 - P0.y1, P0.x2 - P0.x1), c = Math.cos(an), s = Math.sin(an), ox = P0.x1, oy = P0.y1, ex = ox + c * 240, ey = oy + s * 240;
          F(w, 'Suck', { x1: ox, y1: oy, x2: ex, y2: ey, dur: 0.5 });
          for (const e of w.enemies) { if (!AT(e)) continue; const dx = e.x - ox, dy = e.y - oy, along = dx * c + dy * s, side = -dx * s + dy * c; if (along < -10 || along > 250 || Math.abs(side) > 70) continue;
            pullTo(e, ox + c * along, oy + s * along, 200, 5); w.skillHit(e, H(0.25), ctx); } });
        if (st >= 4) w.cpLater(0.55, () => { p.aimX = -p.aimX; p.aimY = -p.aimY; w.runOp({ op: 'dash', dist: 120, mul: 1.2 }, ctx); p.aimX = -p.aimX; p.aimY = -p.aimY; const P = dashPath(w); paths.push(P); F(w, 'Scar', { ...P, at: 0, dur: 0.6 }); });
        if (st >= 5) w.cpLater(0.8, () => { const x = p.x, y = p.y - 6, an = ang0(w);
          for (let i = 0; i < 4; i++) { const id = w.nextId++, a = an + (i < 2 ? -1 : 1) * (0.5 + (i % 2) * 0.35), bend = (i < 2 ? 1 : -1) * 2.2, got = new Set(), hb = (w.hobj ||= {});
            F(w, 'Crescent', { oid: id, x, y, dur: 0.75 });
            w.handLive({ dur: 0.7, tick: (o) => { const k = o.age / 0.7, d = 170 * k, aa = a + bend * k * 0.6; const X = x + Math.cos(aa) * d, Y = y + Math.sin(aa) * d * 0.8; hb[id] = { x: X, y: Y, ang: aa + Math.PI / 2 * Math.sign(bend) };
              for (const e of w.enemiesNear(X, Y + 6, 18)) if (!got.has(e)) { got.add(e); w.skillHit(e, H(1.6), ctx); } if (o.age > 0.68) delete hb[id]; } }); } });
      };
    },
  },
  // 공허 일격: 친 자리 땅이 공허로 갈라진다 → 갈라진 틈이 열려 둘레를 끌어당긴다 → 틈에서 공허의 손이 다시 친다 → 틈이 닫히며 한 점으로 빨아들여 터진다
  hVoidStrike: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, e = pick(w, ctx, 80); if (e) ctx.target = e; fire(w, def, ctx);
        const x = AT(e) ? e.x : p.x + p.aimX * 40, y = AT(e) ? e.y : p.y + p.aimY * 40, a0 = seed(w), got = new Set();
        for (let i = 0; i < 4; i++) crackHit(w, x, y + 2, a0 + i * TAU / 4, 52, 8, (o) => { if (!got.has(o)) { got.add(o); w.skillHit(o, H(0.5), ctx); } });
        F(w, 'VCrack', { x, y: y + 2, a0, dur: 2.0 });
        if (st >= 3) { F(w, 'Rift', { x, y, close: st >= 5 ? 1.7 : 0, dur: st >= 5 ? 2.4 : 1.6 }); let cd = 0.2;
          w.handLive({ dur: 1.5, tick: () => { for (const o of w.enemiesNear(x, y, 60)) pullTo(o, x, y, 60, 1.2); cd -= 1 / 60; if (cd > 0) return; cd = 0.5; for (const o of w.enemiesNear(x, y, 50)) w.skillHit(o, H(0.3), ctx); } }); }
        if (st >= 4) w.cpLater(0.6, () => { const t = AT(e) ? e : nearest(w, x, y, 60); if (!t) return; F(w, 'VHand', { id: t.id, x: t.x, y: t.y, dur: 0.6 }); w.cpLater(0.2, () => { if (AT(t)) { w.skillHit(t, H(1.5), ctx); w.emit({ t: 'shake', v: 3 }); } }); });
        if (st >= 5) { w.cpLater(1.5, () => { for (const o of w.enemiesNear(x, y, 90)) pullTo(o, x, y, 360, 8); });
          w.cpLater(1.75, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.1 }); for (const o of w.enemiesNear(x, y, 60)) w.skillHit(o, H(2.6), ctx); }); }
      };
    },
  },
  // 귀참: 참격이 지나간 자리에 칼자국이 남았다 벌어진다 → 땅이 갈라져 쑤신다 → 엇갈린 두 번째 참격 → 하늘의 큰 귀신 칼이 떨어져 땅을 가른다
  hGhostCut: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, an = ang0(w), c = Math.cos(an), s = Math.sin(an), x = p.x, y = p.y; fire(w, def, ctx);
        const Ln = w.rayLen(x, y, an, 220), x2 = x + c * Ln, y2 = y + s * Ln, line = (wd, fn) => hitSeg(w, x, y, x2, y2, wd, fn);
        F(w, 'Wound', { x, y, x2, y2, at: 0.6, dur: 1.2 }); w.cpLater(0.6, () => line(17, (e) => w.skillHit(e, H(0.5), ctx)));
        if (st >= 3) { F(w, 'Rend', { x, y: y + 3, x2, y2: y2 + 3, seed: seed(w), dur: 2.0 }); let cd = 0.4; w.handLive({ dur: 1.6, tick: () => { cd -= 1 / 60; if (cd > 0) return; cd = 0.5; line(10, (e) => w.skillHit(e, H(0.25), ctx)); } }); }
        if (st >= 4) w.cpLater(0.45, () => { const mx = x + c * Ln * 0.5, my = y + s * Ln * 0.5; for (const sd of [-1, 1]) { const b = an + sd * 0.9, bc = Math.cos(b) * 65, bs = Math.sin(b) * 65;
          F(w, 'XCut', { x: mx - bc, y: my - bs, x2: mx + bc, y2: my + bs, d: sd > 0 ? 0.06 : 0, dur: 0.5 }); hitSeg(w, mx - bc, my - bs, mx + bc, my + bs, 14, (e) => w.skillHit(e, H(1.0), ctx)); } w.emit({ t: 'shake', v: 3 }); });
        if (st >= 5) { const mx = x + c * Ln * 0.55, my = y + s * Ln * 0.55; F(w, 'Guillo', { x, y, x2, y2, mx, my, ang: an, at: 0.9, dur: 2.2 });
          w.cpLater(0.9, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.1 }); line(20, (e) => w.skillHit(e, H(3.6), ctx)); }); }
      };
    },
  },
  // 광란: 켤 때 피가 둘레 적에게 튄다 → 1초마다 피 칼날이 가까운 적을 벤다 → 끝날 때 끓던 피가 터진다 → 피 잔상이 둘레 적 넷을 차례로 베고 돌아온다
  hFrenzy: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx);
        const L = w.enemiesNear(p.x, p.y, 80).slice(0, 6); F(w, 'Spray', { x: p.x, y: p.y, pts: L.map((e) => [e.x, e.y]), dur: 0.7 });
        for (const e of L) w.cpLater(0.15, () => { if (AT(e)) { w.skillHit(e, H(0.5), ctx); w.applyStatus(e, 'bleed', 1); } });
        F(w, 'Steam', { dur: 6 });
        if (st >= 3) { let cd = 0.8; w.handLive({ dur: 6, tick: () => { cd -= 1 / 60; if (cd > 0) return; cd = 1; const e = nearest(w, p.x, p.y, 90); if (!e) return;
          const ft = Math.max(0.1, Math.hypot(e.x - p.x, e.y - p.y) / 320); F(w, 'Blade', { sx: p.x, sy: p.y - 8, id: e.id, x2: e.x, y2: e.y - 6, ft, dur: ft + 0.3 }); w.cpLater(ft, () => { if (AT(e)) { w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 1); } }); } }); }
        if (st >= 4) w.cpLater(6, () => { F(w, 'Burst', { x: p.x, y: p.y, dur: 0.9 }); w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(p.x, p.y, 80)) { w.skillHit(e, H(1.5), ctx); w.applyStatus(e, 'bleed', 2); } });
        if (st >= 5) { const T = w.enemiesNear(p.x, p.y, 150).slice(0, 4); const pts = T.map((e) => [e.x, e.y]); F(w, 'Raid', { x: p.x, y: p.y, pts, ids: T.map((e) => e.id), dur: 0.35 + T.length * 0.16 + 0.4 });
          T.forEach((e, i) => w.cpLater(0.3 + i * 0.16, () => { if (!AT(e)) return; w.skillHit(e, H(1.2), ctx); w.applyStatus(e, 'bleed', 2); w.emit({ t: 'shake', v: 2 }); })); }
      };
    },
  },
};
