// 언데드 독창 스킬 핵 단계 (손으로 · data/skillstage/orig_undead.js · 원래 동작은 sim/origrun.js)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · 그림은 render/hand/oundeadfx.js (oud…) + 언데드 재료(uHand · uWisp · uSigil …)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const seed = (w) => (w.t * 7.3) % 9;
const pick = (w, ctx, r) => (AT(ctx.target) && Math.hypot(ctx.target.x - w.player.x, ctx.target.y - w.player.y) < r + 30 ? ctx.target : w.nearestEnemy(r));
const curseN = (e) => e.st?.curse?.n || 0;
const pullTo = (e, x, y, cap = 200, k = 5) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const others = (w, e, r, n = 9) => w.enemiesNear(e.x, e.y, r).filter((o) => o !== e).slice(0, n);
const hand = (w, e, ctx, mul, stun, pal = 'curse') => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'uHand', pal, id: e.id, x: e.x, y: e.y, hold: Math.max(0.5, stun), dur: Math.max(0.5, stun) + 0.45 }); w.skillHit(e, H(mul), ctx); if (stun) w.stunE(e, stunK(e, stun)); };
function wispTo(w, x, y, e, ctx, mul, o = {}) {
  if (!AT(e)) return; const ft = Math.max(0.15, Math.hypot(e.x - x, e.y - y) / (o.speed || 230));
  w.emit({ t: 'fin', s: 'uWisp', pal: o.pal || 'curse', x, y, id: e.id, x2: e.x, y2: e.y, ft, curl: o.curl ?? 1, dur: ft + 0.3 });
  w.cpLater(ft, () => { if (!AT(e)) return; w.skillHit(e, H(mul), ctx); if (o.curse) w.applyStatus(e, 'curse', o.curse); if (o.heal) w.heal(w.d.maxHp * o.heal, 'skill'); });
}
const thread = (w, a, b, T) => w.emit({ t: 'fin', s: 'oudThread', pal: 'curse', id: a.id, id2: b.id, x: a.x, y: a.y, x2: b.x, y2: b.y, seed: seed(w), dur: T });
function needle(w, x, y, e, ctx, mul) {
  if (!AT(e)) return; const ft = Math.max(0.1, Math.hypot(e.x - x, e.y - y) / 320);
  w.emit({ t: 'fin', s: 'oudNeedle', pal: 'curse', x, y, id: e.id, x2: e.x, y2: e.y, ft, dur: ft + 0.6 });
  w.cpLater(ft, () => { if (AT(e)) w.skillHit(e, H(mul), ctx); });
}
function pool(w, x, y, r, T, mul, ctx, kind = 'plague', psn = 1) {
  w.emit({ t: 'fin', s: 'uPool', pal: 'poison', x, y, r, kind, seed: seed(w) + x * 0.01, dur: T });
  let cd = 0.25; w.handLive({ dur: T, tick: () => { cd -= 1 / 60; if (cd > 0) return; cd = 0.5; for (const e of w.enemiesNear(x, y, r)) { w.skillHit(e, H(mul), ctx); if (psn) w.applyStatus(e, 'poison', psn); } } });
}
function boneArrow(w, x, y, e, ctx, mul) {
  if (!AT(e)) return; const ft = Math.max(0.12, Math.hypot(e.x - x, e.y - y) / 300);
  w.emit({ t: 'fin', s: 'uBoneArrow', pal: 'bone', x, y, id: e.id, x2: e.x, y2: e.y - 6, ft, dur: ft + 0.3 });
  w.cpLater(ft, () => { if (AT(e)) w.skillHit(e, H(mul), ctx); });
}
// 원래 동작을 그대로 돌리고(표적을 같게) 단계를 붙인다
const base = (w, ctx, def, e) => w.runOp(def.do[0], { ...ctx, auto: true, target: e || null });

export const HAND_OUNDEAD = {
  // 저주 나눠 주기: 고통의 실 → 실 끝의 손 → 옮는 낙인 → 끊어지는 그물
  o_hexShare: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const t = pick(w, ctx, 150); base(w, ctx, def, t); if (st < 2 || !AT(t)) return;
    const L = others(w, t, 80, 5);
    for (const o of L) thread(w, t, o, 3);
    for (let k = 1; k <= 2; k++) w.cpLater(k, () => { for (const o of L) if (AT(o) && AT(t)) w.skillHit(o, H(0.2), ctx); });
    let cur = t, jumped = false;
    if (st >= 4) w.handLive({ dur: 3, tick: () => { if (jumped || !cur.dead) return; jumped = true; const n = nearest(w, cur.x, cur.y, 120); if (!n) return false;
      w.emit({ t: 'fin', s: 'uSigil', pal: 'curse', x: n.x, y: n.y, r: 20, seed: seed(w), burst: 0, dur: 1.2 }); wispTo(w, cur.x, cur.y - 8, n, ctx, 0.8, { curse: 2 }); for (const o of others(w, n, 80, 5)) thread(w, n, o, 1.5); cur = n; } });
    w.cpLater(3, () => {
      const hold = L.filter(AT); if (st >= 3) for (const o of hold) hand(w, o, ctx, 0.5, 0.6);
      if (st >= 5) { const c = AT(cur) ? cur : t; w.emit({ t: 'shake', v: 4 });
        for (const o of [c, ...hold]) if (AT(o)) { w.emit({ t: 'fin', s: 'oudSnap', pal: 'curse', x: c.x, y: c.y, x2: o.x, y2: o.y, dur: 0.6 }); w.emit({ t: 'fin', s: 'uCurseBurst', pal: 'curse', x: o.x, y: o.y, dur: 0.7 }); w.skillHit(o, H(1.6), ctx); w.applyStatus(o, 'curse', 3); } }
    });
  }; } },
  // 혼 구슬 거두기: 끌려 나온 혼 → 돌아오는 혼 → 다음 적으로 → 혼불 비
  o_soulOrbs: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, L = w.enemiesNear(p.x, p.y, 120).slice(0, 3); base(w, ctx, def); if (st < 2 || !L.length) return;
    for (const e of L) { w.emit({ t: 'fin', s: 'uSoulOut', pal: 'soul', id: e.id, x: e.x, y: e.y, reap: true, dur: 1.1 }); w.cpLater(0.8, () => { if (AT(e)) w.skillHit(e, H(0.3), ctx); }); }
    if (st >= 3) w.cpLater(1.0, () => { for (const e of L) if (AT(e)) w.emit({ t: 'fin', s: 'uSoulBack', pal: 'soul', x: e.x, y: e.y - 12, ft: 0.4, dur: 0.65 }); w.cpLater(0.4, () => w.heal(w.d.maxHp * 0.01 * L.length, 'skill')); });
    if (st >= 4) w.cpLater(1.7, () => { const used = new Set(L); for (const e of L) { if (!AT(e)) continue; const n = nearest(w, e.x, e.y, 140, used) || e; used.add(n); wispTo(w, e.x, e.y - 10, n, ctx, 0.6, { pal: 'soul', curl: -1 }); } });
    if (st >= 5) w.cpLater(1.3, () => { const pool = w.enemiesNear(p.x, p.y, 160); if (!pool.length) return;
      for (let i = 0; i < L.length * 3; i++) w.cpLater(i * 0.09, () => { const e = pool[i % pool.length]; if (!AT(e)) return; wispTo(w, e.x + (i % 2 ? 26 : -26), e.y - 70, e, ctx, 0.7, { pal: 'soul', speed: 260, curl: i % 2 ? 1 : -1 }); }); });
  }; } },
  // 옮겨붙는 금주: 이어진 실 → 글자 터짐 → 한 번 더 옮는다 → 줄줄이 터지는 저주
  o_curseSpread: { cast(w, ctx, def, opt, st) {
    if (st < 2) return; const op = def.do[0];
    ctx.handFire = () => {
      w.runOp(op, ctx); const pr = w.projs[w.projs.length - 1]; if (!pr || pr.owner !== 'p') return; const h0 = pr.skillHit;
      pr.skillHit = (e, q) => { h0(e, q); const L = [e, ...others(w, e, 80, 6)];
        for (const o of L.slice(1)) thread(w, e, o, 1.6);
        w.cpLater(1.0, () => { for (const o of L.slice(1)) if (AT(o)) w.skillHit(o, H(0.3), ctx); });
        if (st >= 3) w.cpLater(0.8, () => { for (const o of L) if (AT(o)) { w.emit({ t: 'fin', s: 'uCurseBurst', pal: 'curse', x: o.x, y: o.y, dur: 0.7 }); w.skillHit(o, H(0.4), ctx); } });
        if (st >= 4) w.cpLater(1.2, () => { const used = new Set(L); for (const o of L.slice(1)) { if (!AT(o)) continue; const n = nearest(w, o.x, o.y, 110, used); if (!n) continue; used.add(n); wispTo(w, o.x, o.y - 8, n, ctx, 0.5, { curse: 2 }); } });
        if (st >= 5) w.cpLater(1.6, () => { const order = L.filter(AT).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y));
          order.forEach((o, i) => w.cpLater(i * 0.15, () => { if (!AT(o)) return; w.emit({ t: 'fin', s: 'oudRot', pal: 'curse', x: o.x, y: o.y, seed: seed(w) + i, dur: 0.8 }); w.emit({ t: 'shake', v: 2 });
            for (const q of w.enemiesNear(o.x, o.y, 40)) w.skillHit(q, H(1.2 + 0.1 * Math.min(6, curseN(q))), ctx); })); });
      };
    };
  } },
  // 그림자 기도: 두 번째 손 → 끌어내림 → 기도의 응답 → 그림자 성소
  o_prayer: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player; base(w, ctx, def); if (st < 2) return;
    w.cpLater(1.2, () => { for (const e of w.enemiesNear(p.x, p.y, 200)) { hand(w, e, ctx, 0.4, 0, 'shadow'); if (st >= 3) { pullTo(e, p.x, p.y, 120, 2); w.stunE(e, stunK(e, 0.4)); } } });
    if (st >= 4) w.cpLater(2.2, () => { for (const e of w.enemiesNear(p.x, p.y, 200)) { w.emit({ t: 'fin', s: 'uClaw', pal: 'shadow', id: e.id, x: e.x, y: e.y, dur: 0.4 }); w.skillHit(e, H(0.8), ctx); } });
    if (st >= 5) { const x = p.x, y = p.y; w.emit({ t: 'fin', s: 'oudSanct', pal: 'shadow', x, y, r: 110, seed: seed(w), dur: 3.4 });
      for (let k = 0; k < 4; k++) w.cpLater(1.0 + k * 0.5, () => { const L = w.enemiesNear(x, y, 120); const e = L[k % Math.max(1, L.length)]; if (!e) return; w.emit({ t: 'fin', s: 'uHandRow', pal: 'shadow', x, y, x2: e.x, y2: e.y, dur: 1.1 }); w.cpLater(0.3, () => { if (AT(e)) w.skillHit(e, H(0.6), ctx); }); });
      w.cpLater(3.1, () => { const L = w.enemiesNear(x, y, 130); if (!L.length) return; const e = L.reduce((a, b) => (b.hp > a.hp ? b : a)); w.emit({ t: 'fin', s: 'uCrush', pal: 'shadow', id: e.id, x: e.x, y: e.y, dur: 0.8 }); w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 5 }); for (const q of w.enemiesNear(e.x, e.y, 40)) w.skillHit(q, H(2.0), ctx); }); }); }
  }; } },
  // 왕의 봉인 주먹: 주먹 낙인 → 봉인 사슬 → 저주가 옮는다 → 왕의 문장
  o_sealFist: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const t = pick(w, ctx, 60); base(w, ctx, def, t); if (st < 2 || !AT(t)) return;
    for (let i = 0; i < 3; i++) w.cpLater(0.14 * i + 0.02, () => { if (!AT(t)) return; w.emit({ t: 'fin', s: 'oudSeal', pal: 'curse', id: t.id, x: t.x, y: t.y, n: i, small: true, dur: 0.5 }); w.skillHit(t, H(0.2), ctx); });
    if (st >= 3) w.cpLater(0.6, () => { if (!AT(t)) return; w.emit({ t: 'fin', s: 'uBind', pal: 'curse', id: t.id, x: t.x, y: t.y, dur: 1.4 }); w.stunE(t, stunK(t, 1)); w.skillHit(t, H(0.3), ctx); });
    if (st >= 4) w.cpLater(0.75, () => { if (!AT(t)) return; const n = Math.min(6, curseN(t)); for (const o of others(w, t, 90, 4)) wispTo(w, t.x, t.y - 10, o, ctx, 0.4, { curse: Math.max(1, n >> 1) }); });
    if (st >= 5) w.cpLater(1.1, () => { if (!AT(t)) return; const n = Math.min(10, curseN(t)); w.emit({ t: 'fin', s: 'oudSeal', pal: 'curse', id: t.id, x: t.x, y: t.y, n: 3, dur: 1.0 });
      w.cpLater(0.3, () => { const x = AT(t) ? t.x : 0, y = AT(t) ? t.y : 0; if (!AT(t)) return; w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.05 }); for (const q of w.enemiesNear(x, y, 60)) w.skillHit(q, H(2.2 + 0.15 * n), ctx); }); });
  }; } },
  // 두 성표 잇기: 성표 손 → 조이는 줄 → 세 번째 성표 → 성표 붕괴
  o_sigilLine: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, a = w.groundPoint(p.x, p.y + 2), b = w.handAim(ctx, 140); w.runOp(def.do[0], { ...ctx, auto: true, point: b, target: null }); if (st < 2) return;
    w.cpLater(0.3, () => { for (const c of [a, b]) for (const e of w.enemiesNear(c.x, c.y, 30)) hand(w, e, ctx, 0.5, 0.4); });
    if (st >= 3) for (let k = 1; k <= 3; k++) w.cpLater(k * 0.5, () => { w.emit({ t: 'fin', s: 'oudThread', pal: 'curse', x: a.x, y: a.y - 10, x2: b.x, y2: b.y - 10, seed: k, taut: true, dur: 0.3 });
      for (const e of w.enemiesNear((a.x + b.x) / 2, (a.y + b.y) / 2, 110)) { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1, q = Math.max(0, Math.min(1, ((e.x - a.x) * dx + (e.y - a.y) * dy) / l2)); pullTo(e, a.x + dx * q, a.y + dy * q, 90, 3); } });
    let c3 = null;
    if (st >= 4) { const e3 = nearest(w, b.x, b.y, 130, new Set(w.enemiesNear(b.x, b.y, 12))); if (e3) { c3 = w.groundPoint(e3.x, e3.y); w.emit({ t: 'fin', s: 'uSigil', pal: 'curse', x: c3.x, y: c3.y, r: 14, seed: seed(w), burst: 0, dur: 2.1 });
      for (let k = 0; k < 8; k++) w.cpLater(0.25 * k + 0.25, () => { for (const [u, v] of [[a, c3], [b, c3]]) { w.emit({ t: 'fin', s: 'oudThread', pal: 'curse', x: u.x, y: u.y - 10, x2: v.x, y2: v.y - 10, seed: k + 3, taut: true, dur: 0.24 }); hitSeg(w, u.x, u.y, v.x, v.y, 10, (e) => w.skillHit(e, H(0.25), ctx)); } }); } }
    if (st >= 5) w.cpLater(2.1, () => { w.emit({ t: 'fin', s: 'oudCollapse', pal: 'curse', x: a.x, y: a.y, x2: b.x, y2: b.y, dur: 0.9 }); w.cpLater(0.4, () => { w.emit({ t: 'shake', v: 5 }); for (const c of [b, c3].filter(Boolean)) { w.emit({ t: 'fin', s: 'uCurseBurst', pal: 'curse', x: c.x, y: c.y, dur: 0.7 }); for (const e of w.enemiesNear(c.x, c.y, 50)) w.skillHit(e, H(2.4), ctx); } }); });
  }; } },
  // 뼈 우리 잠그기: 안에서 찌르는 뼈 → 갈비뼈가 끌어들인다 → 튀는 창살 → 이웃 우리
  o_boneCage: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const t = pick(w, ctx, 140); base(w, ctx, def, t); if (st < 2 || !AT(t)) return;
    for (let k = 0; k < 4; k++) w.cpLater(0.25 + k * 0.5, () => { if (!AT(t)) return; w.emit({ t: 'fin', s: 'uBoneSpike', pal: 'bone', x: t.x + (k % 2 ? 6 : -6), y: t.y + 3, lean: k % 2 ? -0.3 : 0.3, dur: 0.5 }); w.skillHit(t, H(0.2), ctx); });
    if (st >= 3) { w.emit({ t: 'fin', s: 'uRibCage', pal: 'bone', id: t.id, x: t.x, y: t.y, dur: 2.0 }); w.handLive({ dur: 1.8, tick: () => { if (!AT(t)) return false; for (const o of others(w, t, 70)) pullTo(o, t.x, t.y, 60, 2); } }); w.cpLater(1.9, () => { for (const o of AT(t) ? others(w, t, 40) : []) w.skillHit(o, H(0.4), ctx); }); }
    if (st >= 4) w.cpLater(2.05, () => { const x = t.x, y = t.y, a0 = seed(w); w.emit({ t: 'fin', s: 'uShards', pal: 'bone', x, y, n: 8, len: 90, a0, dur: 0.55 });
      for (let i = 0; i < 8; i++) { const an = a0 + i * TAU / 8; hitSeg(w, x, y, x + Math.cos(an) * 90, y + Math.sin(an) * 63, 8, (e) => w.skillHit(e, H(0.4), ctx)); } });
    if (st >= 5) { const L = others(w, t, 110, 2); for (const o of L) { w.emit({ t: 'fin', s: 'uRibCage', pal: 'bone', id: o.id, x: o.x, y: o.y, dur: 2.0 }); w.stunE(o, stunK(o, 2)); w.skillHit(o, H(0.5), ctx); }
      w.cpLater(2.1, () => { w.emit({ t: 'shake', v: 6 }); for (const o of [t, ...L]) if (AT(o)) { w.emit({ t: 'fin', s: 'uCorpsePop', pal: 'bone', x: o.x, y: o.y, dur: 0.7 }); for (const q of w.enemiesNear(o.x, o.y, 45)) w.skillHit(q, H(1.6), ctx); } }); }
  }; } },
  // 튀어 오르는 뼛조각: 뼈 터짐 → 솟는 가시 → 되튀는 뼈 → 뼈 소나기
  o_boneShrapnel: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, c = w.handAim(ctx, 110); w.emit({ t: 'fin', s: 'oudBag', pal: 'bone', x: p.x, y: p.y - 8, x2: c.x, y2: c.y, ft: 0.3, dur: 0.6 });
    w.cpLater(0.3, () => { w.runOp(def.do[0], { ...ctx, auto: true, point: c, target: null }); if (st < 2) return;
      const a0 = seed(w); w.emit({ t: 'fin', s: 'uShards', pal: 'bone', x: c.x, y: c.y, n: 6, len: 60, a0, dur: 0.55 }); for (const e of w.enemiesNear(c.x, c.y, 60)) w.skillHit(e, H(0.3), ctx);
      if (st >= 3) w.cpLater(1.0, () => { for (let i = 0; i < 6; i++) { const q = w.groundPoint(c.x + Math.cos(i * 1.047) * 30, c.y + Math.sin(i * 1.047) * 30); w.emit({ t: 'fin', s: 'uBoneSpike', pal: 'bone', x: q.x, y: q.y, lean: (i % 3 - 1) * 0.25, dur: 0.9 }); for (const e of w.enemiesNear(q.x, q.y, 16)) w.skillHit(e, H(0.3), ctx); } });
      if (st >= 4) w.cpLater(1.5, () => { const used = new Set(); for (const e of w.enemiesNear(c.x, c.y, 150).slice(0, 6)) { const n = nearest(w, e.x, e.y, 120, new Set([e, ...used])); if (!n) continue; used.add(n); boneArrow(w, e.x, e.y - 6, n, ctx, 0.4); } });
      if (st >= 5) w.cpLater(1.8, () => { const L = w.enemiesNear(c.x, c.y, 140); if (!L.length) return; for (let i = 0; i < 10; i++) w.cpLater(i * 0.08, () => { const e = L[i % L.length]; if (!AT(e)) return; boneArrow(w, e.x + (i % 2 ? 30 : -30) + (i % 3) * 6, e.y - 80, e, ctx, 0.6); }); });
    });
  }; } },
  // 발목 잡아 끌기: 끌린 자국의 손 → 두 손 → 내동댕이 → 땅속 손아귀
  o_ankleDrag: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, t = pick(w, ctx, 160); if (!AT(t)) { base(w, ctx, def); return; } const x0 = t.x, y0 = t.y; base(w, ctx, def, t); if (st < 2) return;
    w.cpLater(1.5, () => { if (!AT(t)) return; w.emit({ t: 'fin', s: 'uHandRow', pal: 'shadow', x: x0, y: y0, x2: t.x, y2: t.y, dur: 1.2 }); hitSeg(w, x0, y0, t.x, t.y, 14, (e) => w.skillHit(e, H(0.3), ctx)); });
    if (st >= 3) { const e2 = nearest(w, t.x, t.y, 90, new Set([t])); if (e2) { hand(w, e2, ctx, 0.25, 0, 'shadow'); for (let k = 1; k <= 4; k++) w.cpLater(k * 0.3, () => { if (!AT(e2)) return; pullTo(e2, p.x, p.y, 80, 2); w.skillHit(e2, H(0.25), ctx); w.applyStatus(e2, 'chill', 1); }); } }
    if (st >= 4) w.cpLater(1.6, () => { if (!AT(t)) return; if (!t.def.boss) { t.flyT = t.flyMax = 0.45; t.flyH = 22; } w.cpLater(0.45, () => { if (!AT(t)) return; w.emit({ t: 'fin', s: 'uQuake', pal: 'bone', x: t.x, y: t.y, r: 40, seed: seed(w), dur: 1.0 }); for (const q of w.enemiesNear(t.x, t.y, 34)) w.skillHit(q, H(0.8), ctx); }); });
    if (st >= 5) w.cpLater(2.3, () => { if (!AT(t)) return; w.emit({ t: 'fin', s: 'uCrush', pal: 'shadow', id: t.id, x: t.x, y: t.y, dur: 0.8 }); w.cpLater(0.3, () => { if (!AT(t)) return; w.emit({ t: 'shake', v: 5 }); w.skillHit(t, H(2.2), ctx); w.stunE(t, stunK(t, 1.2)); }); });
  }; } },
  // 움직이면 찔리는 인형: 저주 인형 → 옮는 바늘 → 인형 둘 → 바늘 폭풍
  o_moveHurt: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const t = pick(w, ctx, 150); base(w, ctx, def, t); if (st < 2 || !AT(t)) return;
    const doll = (e, mine) => { w.emit({ t: 'fin', s: 'oudDoll', pal: 'curse', id: e.id, x: e.x, y: e.y, dur: 2.6 });
      for (let k = 0; k < 5; k++) w.cpLater(0.5 * k + 0.3, () => { if (!AT(e)) return; const an = k * 1.3 + 0.4; needle(w, e.x + Math.cos(an) * 40, e.y - 24 + Math.sin(an) * 14, e, ctx, mine ? 0.1 : 0.15);
        if (st >= 3) w.cpLater(0.35, () => { const o = nearest(w, e.x, e.y, 90, new Set([e])); if (o) needle(w, e.x, e.y - 10, o, ctx, 0.12); }); }); };
    doll(t, true);
    let t2 = null; if (st >= 4) { t2 = nearest(w, t.x, t.y, 110, new Set([t])); if (t2) { w.skillHit(t2, H(0.4), ctx); w.applyStatus(t2, 'curse', 2); doll(t2, false); } }
    if (st >= 5) w.cpLater(2.6, () => { for (const d of [t, t2].filter(AT)) { w.emit({ t: 'fin', s: 'oudDollTear', pal: 'curse', x: d.x, y: d.y, dur: 0.6 }); w.skillHit(d, H(1.2), ctx); const L = others(w, d, 130, 6); L.forEach((o, i) => w.cpLater(i * 0.05, () => needle(w, d.x, d.y - 20, o, ctx, 0.5))); } });
  }; } },
  // 부풀어 터지는 주머니: 보이는 주머니 → 흐르는 독 → 새끼 주머니 → 역병 주머니
  o_bloatSac: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const t = pick(w, ctx, 140); base(w, ctx, def, t); if (st < 2 || !AT(t)) return;
    w.emit({ t: 'fin', s: 'oudSac', pal: 'poison', id: t.id, x: t.x, y: t.y, big: st >= 5, dur: 3.1 });
    w.cpLater(3.05, () => { const x = t.x, y = t.y; pool(w, x, y, 34, 3, 0.15, ctx);
      if (st >= 4) { const L = others(w, t, 120, 3); for (const o of L) { w.emit({ t: 'fin', s: 'uFlesh', pal: 'poison', x, y: y - 10, id: o.id, x2: o.x, y2: o.y, ft: 0.35, dur: 0.7 }); w.cpLater(0.35, () => { if (!AT(o)) return; w.emit({ t: 'fin', s: 'oudSac', pal: 'poison', id: o.id, x: o.x, y: o.y, small: true, dur: 1.0 });
        w.cpLater(1.0, () => { if (!AT(o)) return; for (const q of w.enemiesNear(o.x, o.y, 34)) { w.skillHit(q, H(0.6), ctx); w.applyStatus(q, 'poison', 2); } }); }); } }
      if (st >= 5) { w.emit({ t: 'fin', s: 'uCorpsePop', pal: 'bone', x, y, dur: 0.7 }); w.emit({ t: 'shake', v: 5 }); for (const q of w.enemiesNear(x, y, 70)) { w.skillHit(q, H(1.6), ctx); w.applyStatus(q, 'poison', 4); } pool(w, x, y, 60, 5, 0.15, ctx, 'bog'); } });
    if (st >= 3) for (let k = 1; k <= 5; k++) w.cpLater(k * 0.5, () => { if (!AT(t)) return; for (const o of others(w, t, 40)) { w.skillHit(o, H(0.12), ctx); w.applyStatus(o, 'poison', 1); } });
  }; } },
};
