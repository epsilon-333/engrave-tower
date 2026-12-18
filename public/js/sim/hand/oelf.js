// 엘프 독창 스킬 핵 단계 (손으로 · 2026-12-18) — 원래 동작은 sim/origrun.js 그대로 두고 단계마다 덧붙인다
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · 그림은 render/hand/oelffx.js (사건 이름은 모두 oel…)
// 재료: 깃털 · 낙엽 · 덩굴 · 꽃잎 · 바람 결 · 매 · 벼락 · 먹구름 · 우박 · 환영 궁수 · 화살 · 음표 · 종 · 핏방울 (맨 원 · 회오리 없음)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const fx = (w, s, o) => w.emit({ t: 'fin', s: 'oel' + s, ...o });
const pick = (w, ctx, r) => (AT(ctx.target) && Math.hypot(ctx.target.x - w.player.x, ctx.target.y - w.player.y) < r + 30 ? ctx.target : w.nearestEnemy(r, false));
const pullTo = (e, x, y, cap = 260) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * 6) * m; e.kby += dy / l * Math.min(cap, l * 6) * m; };
const push = (e, ux, uy, f) => { if (!AT(e) || e.def.boss || e.def.elite) return; e.kbx += ux * f; e.kby += uy * f; };
// 원래 동작이 맞힐 때 알려 준다 (ctx.oelHit) — 단계가 주는 피해(hx)는 다시 알리지 않는다
function hook(w) {
  if (w.__oelHook) return; w.__oelHook = 1; const base = w.skillHit;
  w.skillHit = function (e, op, c, m) { const r = base.call(this, e, op, c, m); if (c?.oelHit && !this.__oelIn && e && !e.dead) { this.__oelIn = 1; try { c.oelHit(e); } finally { this.__oelIn = 0; } } return r; };
}
function hx(w, e, mul, ctx, st) { if (!AT(e)) return; const was = w.__oelIn; w.__oelIn = 1; try { w.skillHit(e, H(mul), ctx); if (st && AT(e)) w.applyStatus(e, st[0], st[1]); } finally { w.__oelIn = was; } }
const area = (w, x, y, r, mul, ctx, st, skip) => { for (const e of w.enemiesNear(x, y, r)) if (e !== skip) hx(w, e, mul, ctx, st); };
// 깃털 탄 (원래 칼깃과 같은 그림)
function quill(w, x, y, a, sp, range, ctx, onHit, o = {}) {
  w.projs.push({ owner: 'p', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: range / sp, maxLife: range / sp, dmg: 0, type: 'mag', pierce: o.pierce || 0, hit: new Set(), splash: 0,
    color: '#e8f6ff', kind: 'skill', skind: 'knife', elem: ctx.elem, big: true, rot: a, ox: x, oy: y, skillHit: (e) => { const was = w.__oelIn; w.__oelIn = 1; try { onHit(e); } finally { w.__oelIn = was; } }, oskin: 'feather', opal: 'wind' });
}
const moveP = (w, x, y) => { const p = w.player; if (w.blocked(x, y, 5)) return false; w.emit({ t: 'afterimage', x1: p.x, y1: p.y, x2: x, y2: y }); p.x = x; p.y = y; return true; };
const later = (w, t, fn) => w.cpLater(t, fn);

export const HAND_OELF = {
  // 깃털 세 번 도약: 세 줄 발톱 → 떨군 깃이 벤다 → 네 번째 도약 → 하늘로 솟았다 내리꽂는 하피의 급강하
  o_hop3: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { hook(w); const p = w.player, raked = new Map();
    const rake = (e, big) => { fx(w, 'Rake', { id: e.id, x: e.x, y: e.y, ang: Math.atan2(e.y - p.y, e.x - p.x), big, dur: big ? 0.7 : 0.5 }); };
    ctx.oelHit = (e) => { raked.set(e, (raked.get(e) || 0) + 1); rake(e); hx(w, e, 0.2, ctx, ['bleed', 1]);
      if (st >= 3) { const x = p.x, y = p.y; for (const s of [-1, 1]) { const g = w.groundPoint(x + s * 9, y + 5); fx(w, 'Feather', { x: x - s * 4, y: y - 18, x2: g.x, y2: g.y, drift: s, stick: true, ft: 0.6, dur: 1.4 }); later(w, 0.6, () => area(w, g.x, g.y, 22, 0.25, ctx, ['bleed', 1])); } } };
    fire(w, def, ctx);
    if (st >= 4) later(w, 0.56, () => { let e = null, b = 1e9; for (const o of w.enemiesNear(p.x, p.y, 110)) { const k = (raked.get(o) || 0) * 1000 + Math.hypot(o.x - p.x, o.y - p.y); if (k < b) { b = k; e = o; } } if (!e) return;
      const a = Math.atan2(p.y - e.y, p.x - e.x) + 1.2; moveP(w, e.x + Math.cos(a) * (e.r + 8), e.y + Math.sin(a) * (e.r + 8)); p.invuln = Math.max(p.invuln, 0.2); w.faceTo(e.x, e.y); rake(e); hx(w, e, 0.7, ctx, ['bleed', 1]); raked.set(e, (raked.get(e) || 0) + 1); });
    if (st >= 5) later(w, 0.8, () => { let t = null; for (const [e, n] of raked) if (AT(e) && (!t || n > raked.get(t))) t = e; t ||= nearest(w, p.x, p.y, 140); if (!t) return;
      p.invuln = Math.max(p.invuln, 0.6); fx(w, 'Dive', { x: p.x, y: p.y, id: t.id, x2: t.x, y2: t.y, at: 0.4, dur: 0.6 });
      later(w, 0.4, () => { if (!AT(t)) return; moveP(w, t.x - (t.x >= p.x ? 1 : -1) * (t.r + 6), t.y); rake(t, true); w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.06 }); hx(w, t, 1.8, ctx, ['bleed', 2]);
        for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3, g = w.groundPoint(t.x + Math.cos(a) * 26, t.y + Math.sin(a) * 16); fx(w, 'Feather', { x: t.x, y: t.y - 10, x2: g.x, y2: g.y, stick: true, ft: 0.25, dur: 1.2 }); }
        area(w, t.x, t.y, 30, 0.5, ctx, ['bleed', 1], t); }); });
  }; } },

  // 옆바람 몰이: 낙엽 바람 → 몰린 끝을 낙엽이 벤다 → 맞바람 → 바람 칼날 셋
  o_crossWind: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { const p = w.player, ang = Math.atan2(p.aimY, p.aimX), c = w.handAim(ctx, 100), sx = -Math.sin(ang), sy = Math.cos(ang), wa = Math.atan2(sy, sx);
    fire(w, def, ctx); fx(w, 'Leaves', { x: c.x, y: c.y, ang: wa, r: 70, dur: 1.1 });
    for (let k = 0; k < 4; k++) later(w, 0.15 + k * 0.25, () => area(w, c.x, c.y, 70, 0.12, ctx, ['bleed', 1]));
    if (st >= 3) later(w, 1.0, () => { const x = c.x + sx * 50, y = c.y + sy * 50; fx(w, 'LeafSlash', { x, y, ang: wa, dur: 0.6 }); area(w, x, y, 40, 0.6, ctx, ['bleed', 1]); });
    if (st >= 4) { later(w, 1.05, () => fx(w, 'Leaves', { x: c.x, y: c.y, ang: wa + Math.PI, r: 70, dur: 0.7 }));
      for (let k = 0; k < 3; k++) later(w, 1.1 + k * 0.2, () => { for (const e of w.enemiesNear(c.x, c.y, 70)) { push(e, -sx, -sy, 90); hx(w, e, 0.25, ctx); } }); }
    if (st >= 5) for (let i = -1; i <= 1; i++) later(w, 1.7 + (i + 1) * 0.12, () => { const ox = c.x + Math.cos(ang) * i * 26, oy = c.y + Math.sin(ang) * i * 26, x1 = ox - sx * 80, y1 = oy - sy * 80, x2 = ox + sx * 80, y2 = oy + sy * 80;
      fx(w, 'Blade', { x: x1, y: y1, x2, y2, ft: 0.3, dur: 0.4 }); later(w, 0.15, () => hitSeg(w, x1, y1, x2, y2, 14, (e) => { hx(w, e, 1.2, ctx, ['bleed', 1]); push(e, sx, sy, 120); })); });
  }; } },

  // 칼깃 내려앉기: 갈라지는 착지 → 칼깃이 되돌아온다 → 솟은 동안 깃 비 → 두 번째 내려앉기
  o_featherNova: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { const p = w.player, c = w.handAim(ctx, 90); fire(w, def, ctx);
    const land = (mul, r) => { fx(w, 'Crack', { x: p.x, y: p.y, r, dur: 1.4 }); w.emit({ t: 'shake', v: 3 }); area(w, p.x, p.y, r, mul, ctx); };
    later(w, 0.5, () => land(0.4, 36));
    if (st >= 3) later(w, 1.2, () => { const x0 = p.x, y0 = p.y; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, L = w.rayLen(x0, y0, a, 100), ex = x0 + Math.cos(a) * L, ey = y0 + Math.sin(a) * L - 4, d = Math.hypot(p.x - ex, p.y - 4 - ey);
      if (d > 12) quill(w, ex, ey, Math.atan2(p.y - 4 - ey, p.x - ex), 300, d, ctx, (e) => hx(w, e, 0.25, ctx, ['bleed', 1]), { pierce: 9 }); } });
    if (st >= 4) for (let i = 0; i < 6; i++) later(w, 0.08 + i * 0.06, () => { const a = i * 2.4, g = w.groundPoint(c.x + Math.cos(a) * 30 * (0.4 + (i % 3) * 0.3), c.y + Math.sin(a) * 18); fx(w, 'Feather', { x: g.x + 10, y: g.y - 90, x2: g.x, y2: g.y, stick: true, ft: 0.3, dur: 1.3 }); later(w, 0.3, () => area(w, g.x, g.y, 16, 0.3, ctx, ['bleed', 1])); });
    if (st >= 5) later(w, 1.0, () => { const t = nearest(w, p.x, p.y, 130); const g = t ? w.groundPoint(t.x, t.y + 6) : w.groundPoint(p.x + p.aimX * 60, p.y + p.aimY * 60); p.invuln = Math.max(p.invuln, 0.55); w.emit({ t: 'soarUp', x: p.x, y: p.y });
      later(w, 0.45, () => { moveP(w, g.x, g.y); land(1.2, 40); for (let i = 0; i < 8; i++) quill(w, p.x, p.y - 4, i / 8 * TAU + 0.2, 260, 100, ctx, (e) => hx(w, e, 0.45, ctx, ['bleed', 1])); }); });
  }; } },

  // 매 내리꽂기: 날개 바람 → 네 번째 할퀴기 → 둘째 매 → 움켜쥐어 들어 올렸다 떨어뜨린다
  o_hawk: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { const p = w.player; fire(w, def, ctx);
    let t = null, t2 = null; const find = () => { const L = w.enemiesNear(p.x, p.y, 220).sort((a, b) => b.hp - a.hp); t = L[0]; t2 = L[1]; };
    later(w, 0.9, () => { find(); if (!t) return; later(w, 0.15, () => { if (!AT(t)) return; fx(w, 'WingGust', { x: t.x, y: t.y, dur: 0.6 }); for (const e of w.enemiesNear(t.x, t.y, 50)) { if (e === t) continue; const a = Math.atan2(e.y - t.y, e.x - t.x); push(e, Math.cos(a), Math.sin(a), 200); hx(w, e, 0.3, ctx); } }); });
    if (st >= 3) later(w, 2.45, () => { if (!AT(t)) return; fx(w, 'Rake', { id: t.id, x: t.x, y: t.y, ang: 1.2, dur: 0.5 }); hx(w, t, 0.4, ctx, ['bleed', 2]); });
    if (st >= 4) later(w, 1.3, () => { const e = AT(t2) ? t2 : t; if (!AT(e)) return; fx(w, 'Hawk', { x: p.x + 40, y: p.y - 70, id: e.id, x2: e.x, y2: e.y, ft: 0.3, dur: 0.6 });
      later(w, 0.3, () => { if (!AT(e)) return; fx(w, 'Rake', { id: e.id, x: e.x, y: e.y, ang: 1.57, big: true, dur: 0.6 }); hx(w, e, 1, ctx, ['bleed', 2]); }); });
    if (st >= 5) later(w, 2.7, () => { if (!AT(t)) return; const lift = !t.def.boss; fx(w, 'Hawk', { x: t.x - 50, y: t.y - 80, id: t.id, x2: t.x, y2: t.y, ft: 0.25, grab: 0.7, dur: 1.0 }); if (lift) w.stunE(t, stunK(t, 1.2));
      later(w, 0.95, () => { if (!AT(t)) return; fx(w, 'Crack', { x: t.x, y: t.y, r: 34, dur: 1.4 }); w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.06 }); hx(w, t, 2.2, ctx, ['bleed', 2]); area(w, t.x, t.y, 34, 0.5, ctx, null, t); }); });
  }; } },

  // 폭풍의 눈: 갈래 벼락 → 먹구름 우박 → 마지막 천둥 → 번개 울타리
  o_stormEye: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { hook(w); const p = w.player; let last = -9;
    ctx.oelHit = (e) => { if (w.t - last < 0.25) return; last = w.t; const o = nearest(w, e.x, e.y, 70, new Set([e])); if (!o) return; fx(w, 'Arc', { x: e.x, y: e.y - 6, x2: o.x, y2: o.y - 6, dur: 0.3 }); hx(w, o, 0.3, ctx, ['shock', 1]); };
    fire(w, def, ctx); const T = 3;
    if (st >= 3) { fx(w, 'Cloud', { dur: T }); for (let k = 0.5; k < T; k += 0.6) later(w, k, () => { const L = w.enemiesNear(p.x, p.y, 120); if (!L.length) return; const e = L[Math.floor(w.rng.range(0, L.length)) % L.length]; fx(w, 'Hail', { x: e.x, y: e.y, ft: 0.3, dur: 0.6 }); later(w, 0.3, () => { if (!AT(e)) return; hx(w, e, 0.3, ctx); e.st.slowZ = Math.max(e.st.slowZ || 0, 1); }); }); }
    if (st >= 4) later(w, T, () => { for (const e of w.enemiesNear(p.x, p.y, 120).slice(0, 3)) { fx(w, 'Arc', { x: e.x + 6, y: e.y - 110, x2: e.x, y2: e.y, big: true, dur: 0.4 }); fx(w, 'Crack', { x: e.x, y: e.y, r: 20, scorch: true, dur: 1.2 }); hx(w, e, 1, ctx, ['shock', 2]); } w.emit({ t: 'shake', v: 4 }); });
    if (st >= 5) later(w, T + 0.1, () => { const L = []; let q = nearest(w, p.x, p.y, 140); const seen = new Set(); while (q && L.length < 4) { L.push(q); seen.add(q); q = nearest(w, q.x, q.y, 100, seen); } if (L.length < 2) { if (L[0]) hx(w, L[0], 1.2, ctx, ['shock', 2]); return; }
      for (let i = 1; i < L.length; i++) fx(w, 'Arc', { id: L[i - 1].id, id2: L[i].id, x: L[i - 1].x, y: L[i - 1].y - 6, x2: L[i].x, y2: L[i].y - 6, fence: true, dur: 1.5 });
      for (let k = 0; k < 5; k++) later(w, 0.15 + k * 0.3, () => { const A = L.filter(AT); for (let i = 1; i < A.length; i++) hitSeg(w, A[i - 1].x, A[i - 1].y, A[i].x, A[i].y, 8, (e) => hx(w, e, 0.25, ctx, ['shock', 1])); for (const e of A) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.4); }); });
  }; } },

  // 양옆의 환영 궁수: 그림자 촉 → 셋째 궁수 → 표적을 사이에 둔 교차 사격 → 환영 대궁
  o_flankArchers: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { hook(w); const p = w.player, sx = -p.aimY, sy = p.aimX, face = p.aimX >= 0 ? 1 : -1;
    ctx.oelHit = (e) => { fx(w, 'ShadowPin', { id: e.id, x: e.x, y: e.y, dur: 1.2 }); e.st.slowZ = Math.max(e.st.slowZ || 0, 1); hx(w, e, 0.1, ctx); };
    for (const s of [-1, 1]) { const g = w.groundPoint(p.x + sx * 30 * s, p.y + sy * 30 * s); fx(w, 'Archer', { x: g.x, y: g.y, face, dur: 1.4 }); }
    fire(w, def, ctx); const arrow = { mul: 1 };
    if (st >= 3) { const g = w.groundPoint(p.x - p.aimX * 22, p.y - p.aimY * 22); fx(w, 'Archer', { x: g.x, y: g.y, face, dur: 1.5 });
      for (let k = 0; k < 4; k++) later(w, 0.3 + k * 0.3, () => { const e = nearest(w, g.x, g.y, 220); if (e) w.handArrow(g.x, g.y - 6, e, arrow, ctx, 0.35, { pal: 'shadow' }); }); }
    if (st >= 4) later(w, 1.45, () => { const t = nearest(w, p.x, p.y, 200); if (!t) return; const a = Math.atan2(t.y - p.y, t.x - p.x) + Math.PI / 2;
      for (const s of [-1, 1]) { const g = w.groundPoint(t.x + Math.cos(a) * 44 * s, t.y + Math.sin(a) * 30 * s); fx(w, 'Archer', { x: g.x, y: g.y, face: t.x >= g.x ? 1 : -1, dur: 0.9 });
        for (let i = 0; i < 2; i++) later(w, 0.2 + i * 0.15, () => w.handArrow(g.x, g.y - 6, t, arrow, ctx, 0.6, { pal: 'shadow' })); } });
    if (st >= 5) later(w, 2.0, () => { const a = Math.atan2(p.aimY, p.aimX), L = w.rayLen(p.x, p.y, a, 200), x2 = p.x + Math.cos(a) * L, y2 = p.y + Math.sin(a) * L, g = w.groundPoint(p.x - p.aimX * 16, p.y - p.aimY * 16);
      fx(w, 'Archer', { x: g.x, y: g.y, face, big: true, dur: 1.0 }); fx(w, 'Lance', { x: g.x, y: g.y - 10, x2, y2: y2 - 8, at: 0.5, dur: 1.0 });
      later(w, 0.5, () => { w.emit({ t: 'shake', v: 4 }); hitSeg(w, g.x, g.y, x2, y2, 14, (e) => hx(w, e, 2, ctx)); }); });
  }; } },

  // 정령의 자장가: 음표 막 → 깊은 꿈 → 잠든 숨이 나를 채운다 → 깨우는 종
  o_lullaby: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { const p = w.player; if (st >= 3) ctx.bonus *= 1.3; fire(w, def, ctx);
    const sleepers = () => w.enemiesNear(p.x, p.y, 160).filter((e) => (e.st.stun || 0) > 0);
    fx(w, 'Notes', { x: p.x, y: p.y - 12, n: 6, dur: 1.4 }); w.handShield(0.06);
    if (st >= 3) { later(w, 0.2, () => { for (const e of sleepers()) fx(w, 'Notes', { id: e.id, x: e.x, y: e.y - 14, n: 3, slow: true, dur: 2.6 }); });
      later(w, 2.9, () => { for (const e of sleepers()) w.stunE(e, stunK(e, 1.5)); }); }
    if (st >= 4) for (let k = 0; k < 6; k++) later(w, 0.4 + k * 0.5, () => { const L = sleepers(); if (!L.length) return; for (const e of L.slice(0, 3)) fx(w, 'Motes', { id: e.id, x: e.x, y: e.y - 8, dur: 0.5 }); w.heal(w.d.maxHp * 0.01, 'skill'); });
    if (st >= 5) later(w, 3.2, () => { fx(w, 'Bell', { x: p.x, y: p.y, dur: 1.0 }); w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(p.x, p.y, 150)) { e.st.stun = 0; fx(w, 'Notes', { x: e.x, y: e.y - 14, n: 4, dur: 0.7 }); hx(w, e, 1.2, ctx); } });
  }; } },

  // 생기 들이켜기: 핏방울이 줄을 타고 온다 → 갈래 줄 → 마지막 한 모금 → 마신 생기가 꽃으로 터진다
  o_lifeSip: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { const p = w.player, t = pick(w, ctx, 120); fire(w, def, ctx); if (!AT(t)) return;
    const near = () => AT(t) && Math.hypot(t.x - p.x, t.y - p.y) < 140;
    fx(w, 'Sip', { id: t.id, x: t.x, y: t.y, dur: 1.6 }); later(w, 1.6, () => { if (near()) w.heal(w.d.maxHp * 0.03, 'skill'); });
    if (st >= 3) { const o = nearest(w, t.x, t.y, 90, new Set([t])); if (o) { fx(w, 'Sip', { id: o.id, x: o.x, y: o.y, thin: true, dur: 1.6 });
      for (let k = 0; k < 4; k++) later(w, 0.3 + k * 0.4, () => { if (!AT(o) || Math.hypot(o.x - p.x, o.y - p.y) > 160) return; const h = o.hp; hx(w, o, 0.15, ctx); w.heal(Math.max(0, h - o.hp) * 0.3, 'skill'); }); } }
    if (st >= 4) later(w, 1.65, () => { if (!near()) return; fx(w, 'Yank', { id: t.id, x: t.x, y: t.y, dur: 0.5 }); const h = t.hp; hx(w, t, 0.9, ctx); w.heal(Math.max(0, h - t.hp) * 0.3, 'skill'); pullTo(t, p.x, p.y, 160); });
    if (st >= 5) later(w, 1.9, () => { if (!AT(t)) return; fx(w, 'Bloom', { x: t.x, y: t.y, dur: 1.2 }); w.emit({ t: 'shake', v: 3 }); area(w, t.x, t.y, 50, 1.6, ctx); w.heal(w.d.maxHp * 0.05, 'skill'); });
  }; } },

  // 꿰어 박는 화살: 끌린 자국 → 박힌 쐐기가 튄다 → 둘째 화살 → 박힌 화살에서 덩굴이 뻗어 둘레를 끌어다 묶는다
  o_skewer: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { hook(w); const p = w.player; let first = null;
    ctx.oelHit = (e) => { if (first) return; first = e; const pts = [[e.x, e.y]];
      w.handLive({ dur: 0.6, tick: (o) => { if (!AT(e)) return false; const l = pts[pts.length - 1]; if (Math.hypot(e.x - l[0], e.y - l[1]) > 6) pts.push([e.x, e.y]); } });
      later(w, 0.62, () => { if (pts.length >= 2) fx(w, 'Drag', { pts, dur: 2.5 }); if (!AT(e)) return; hx(w, e, 0.3, ctx, ['bleed', 2]);
        if (st >= 3) { fx(w, 'Nail', { id: e.id, x: e.x, y: e.y, ang: Math.atan2(p.aimY, p.aimX), dur: 2.6 }); area(w, e.x, e.y, 30, 0.4, ctx, ['bleed', 1], e); }
        if (st >= 4) later(w, 0.3, () => w.handArrow(p.x, p.y - 6, e, { mul: 1 }, ctx, 1, { pal: 'metal', speed: 600 }));
        if (st >= 5) later(w, 0.6, () => { if (!AT(e)) return; for (const o of w.enemiesNear(e.x, e.y, 80).filter((o) => o !== e).slice(0, 4)) { fx(w, 'Vine', { id: e.id, id2: o.id, x: e.x, y: e.y, x2: o.x, y2: o.y, dur: 1.3 });
          later(w, 0.2, () => { if (!AT(o)) return; pullTo(o, e.x, e.y, 220); o.rooted = Math.max(o.rooted || 0, 1); hx(w, o, 1, ctx); }); } hx(w, e, 0.8, ctx); }); }); };
    fire(w, def, ctx);
  }; } },

  // 들숨 날숨: 빨려 드는 숨 · 막 → 깃털 날숨 → 꽃가루 숨 → 앞을 꿰뚫는 폭풍 날숨
  o_inhale: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { const p = w.player; fire(w, def, ctx); w.handShield(0.06); fx(w, 'Inflow', { dur: 0.8 });
    const a = () => Math.atan2(p.aimY, p.aimX);
    if (st >= 3) later(w, 0.82, () => { for (let i = 0; i < 6; i++) quill(w, p.x, p.y - 6, a() + (i - 2.5) * 0.18, 300, 120, ctx, (e) => hx(w, e, 0.35, ctx, ['bleed', 1])); });
    if (st >= 4) later(w, 0.9, () => { const g = w.groundPoint(p.x + p.aimX * 60, p.y + p.aimY * 60); fx(w, 'Pollen', { x: g.x, y: g.y, r: 50, dur: 2.2 });
      for (let k = 0; k < 4; k++) later(w, 0.3 + k * 0.5, () => { for (const e of w.enemiesNear(g.x, g.y, 50)) { e.st.slowZ = Math.max(e.st.slowZ || 0, 0.6); hx(w, e, 0.15, ctx, ['poison', 1]); } }); });
    if (st >= 5) later(w, 1.0, () => { const an = a(), L = w.rayLen(p.x, p.y, an, 200), x2 = p.x + Math.cos(an) * L, y2 = p.y + Math.sin(an) * L; fx(w, 'Gale', { x: p.x, y: p.y - 6, x2, y2: y2 - 6, dur: 0.7 }); w.emit({ t: 'shake', v: 4 });
      hitSeg(w, p.x, p.y, x2, y2, 16, (e) => { hx(w, e, 2.2, ctx); push(e, Math.cos(an), Math.sin(an), 260); }); });
  }; } },

  // 휘어 도는 깃털: 꽂히며 깃이 흩어진다 → 갈라져 곁의 적에게 휜다 → 반대쪽에서 되감아 꽂힌다 → 하늘에서 휘어 떨어지는 깃 다섯
  o_curveArrow: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { const p = w.player, t = pick(w, ctx, 200); fire(w, def, ctx);
    const curve = (x, y, e, bend, ft, mul, sp) => { if (!AT(e)) return; fx(w, 'Curve', { x, y, id: e.id, x2: e.x, y2: e.y, bend, ft, dur: ft + 0.1 }); later(w, ft, () => { if (!AT(e)) return; fx(w, 'Burst', { x: e.x, y: e.y, dur: 0.5 }); hx(w, e, mul, ctx, sp); }); };
    later(w, 0.52, () => { const x = AT(t) ? t.x : p.x + p.aimX * 150, y = AT(t) ? t.y : p.y + p.aimY * 150; fx(w, 'Burst', { x, y, big: true, dur: 0.6 }); area(w, x, y, 26, 0.3, ctx);
      if (st >= 3 && AT(t)) { const seen = new Set([t]); for (let i = 0; i < 2; i++) { const o = nearest(w, t.x, t.y, 110, seen); if (!o) break; seen.add(o); curve(t.x, t.y - 6, o, i ? 30 : -30, 0.3, 0.4); } } });
    if (st >= 4) later(w, 0.9, () => { if (!AT(t)) return; const a = Math.atan2(t.y - p.y, t.x - p.x); curve(t.x + Math.cos(a) * 70, t.y + Math.sin(a) * 70 - 6, t, 45, 0.35, 0.6); });
    if (st >= 5) later(w, 1.3, () => { fx(w, 'Curve', { x: p.x, y: p.y - 8, x2: p.x + 10, y2: p.y - 110, bend: 20, ft: 0.25, dur: 0.3 }); const L = w.enemiesNear(p.x, p.y, 150); if (!L.length) return;
      for (let i = 0; i < 5; i++) later(w, 0.3 + i * 0.08, () => curve(p.x + 10, p.y - 110, L[i % L.length], (i % 2 ? 1 : -1) * 40, 0.3, 0.7, ['bleed', 1])); });
  }; } },

  // 이어 감는 덩굴: 가시가 돋는다 → 뿌리가 땅에 묶는다 → 감긴 적마다 꽃이 터진다 → 땅에서 솟은 줄기가 후려친다
  o_tether: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { const p = w.player, first = pick(w, ctx, 140); fire(w, def, ctx); if (!AT(first)) return;
    const L = [first], seen = new Set([first]); while (L.length < 4) { const n = nearest(w, L[L.length - 1].x, L[L.length - 1].y, 110, seen); if (!n) break; seen.add(n); L.push(n); }
    for (let k = 0; k < 3; k++) later(w, 0.5 + k * 0.5, () => { for (const e of L) if (AT(e)) { fx(w, 'Thorns', { id: e.id, x: e.x, y: e.y, dur: 0.5 }); hx(w, e, 0.15, ctx, ['poison', 1]); } });
    if (st >= 3) later(w, 2.0, () => { for (const e of L) if (AT(e)) { fx(w, 'Roots', { id: e.id, x: e.x, y: e.y, dur: 1.6 }); e.rooted = Math.max(e.rooted || 0, 1.5); hx(w, e, 0.25, ctx); } });
    if (st >= 4) later(w, 2.1, () => { for (const e of L) if (AT(e)) { fx(w, 'Bloom', { x: e.x, y: e.y, small: true, dur: 0.9 }); area(w, e.x, e.y, 22, 0.5, ctx, ['poison', 1]); } });
    if (st >= 5) later(w, 2.4, () => { const A = L.filter(AT); if (!A.length) return; const cx = A.reduce((s, e) => s + e.x, 0) / A.length, cy = A.reduce((s, e) => s + e.y, 0) / A.length, g = w.groundPoint(cx, cy + 4);
      for (const e of A) { fx(w, 'Stalk', { x: g.x, y: g.y, id: e.id, x2: e.x, y2: e.y, at: 0.3, dur: 0.9 }); later(w, 0.3, () => { if (!AT(e)) return; hx(w, e, 1.2, ctx); w.stunE(e, stunK(e, 0.6)); }); } w.cpLater(0.3, () => w.emit({ t: 'shake', v: 3 })); });
  }; } },

  // 쓸고 가는 깃 장막: 박힌 화살밭 → 장막을 따라 쓰는 바람 → 반대로 되쓸기 → 가운데 꽂히는 큰 화살
  o_sweepRain: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { const p = w.player, ang = Math.atan2(p.aimY, p.aimX), c = w.handAim(ctx, 130), sx = -Math.sin(ang), sy = Math.cos(ang); fire(w, def, ctx);
    const Q = (i) => w.groundPoint(c.x + sx * (i - 3) * 18, c.y + sy * (i - 3) * 18);
    for (let i = 0; i < 7; i++) later(w, 0.27 + i * 0.12, () => { const q = Q(i); fx(w, 'Stuck', { x: q.x, y: q.y, seed: i, dur: 2.6 }); });
    later(w, 1.1, () => w.handField(c.x, c.y, 60, 2, 0.5, H(0.1), ctx, 1));
    if (st >= 3) later(w, 1.15, () => { const a = Q(0), b = Q(6); fx(w, 'Gale', { x: a.x, y: a.y - 4, x2: b.x, y2: b.y - 4, thin: true, dur: 0.6 }); hitSeg(w, a.x, a.y, b.x, b.y, 26, (e) => { push(e, sx, sy, 160); hx(w, e, 0.4, ctx); }); });
    if (st >= 4) for (let i = 0; i < 7; i++) later(w, 1.35 + i * 0.12, () => { const q = Q(6 - i); fx(w, 'ArrowFall', { x: q.x, y: q.y, ft: 0.2, dur: 1.4 }); later(w, 0.2, () => area(w, q.x, q.y, 22, 0.3, ctx)); });
    if (st >= 5) later(w, 2.4, () => { fx(w, 'ArrowFall', { x: c.x, y: c.y, ft: 0.35, big: true, dur: 2.2 }); later(w, 0.35, () => { fx(w, 'Crack', { x: c.x, y: c.y, r: 40, dur: 1.6 }); w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.06 }); area(w, c.x, c.y, 40, 2, ctx); }); });
  }; } },

  // 밀어붙이는 질풍탄: 바닥이 긁힌다 → 깃이 박혀 묶는다 → 밀린 몸에 부딪힌 적도 → 눌린 바람이 터진다
  o_pushBlast: { cast(w, ctx, def, opt, st) { ctx.handFire = () => { hook(w); const p = w.player, ang = Math.atan2(p.aimY, p.aimX), done = new Set();
    ctx.oelHit = (e) => { if (done.has(e) || done.size >= 3) return; done.add(e); const pts = [[e.x, e.y]];
      w.handLive({ dur: 0.35, tick: () => { if (!AT(e)) return false; const l = pts[pts.length - 1]; if (Math.hypot(e.x - l[0], e.y - l[1]) > 5) pts.push([e.x, e.y]); } });
      later(w, 0.36, () => { if (pts.length >= 2) fx(w, 'Drag', { pts, dust: true, dur: 2 }); if (!AT(e)) return; hx(w, e, 0.3, ctx);
        if (st >= 3) { for (let i = 0; i < 3; i++) { const g = w.groundPoint(e.x + (i - 1) * 7, e.y + 4); fx(w, 'Feather', { x: g.x - 20, y: g.y - 40, x2: g.x, y2: g.y, stick: true, ft: 0.15, dur: 1.2 }); } e.rooted = Math.max(e.rooted || 0, 0.8); hx(w, e, 0.3, ctx); }
        if (st >= 4) for (const o of w.enemiesNear(e.x, e.y, 30)) { if (o === e) continue; fx(w, 'Burst', { x: o.x, y: o.y, dur: 0.4 }); push(o, Math.cos(ang), Math.sin(ang), 220); hx(w, o, 0.6, ctx); }
        if (st >= 5) later(w, 0.05, () => { if (!AT(e)) return; const x = e.x, y = e.y; fx(w, 'Burst', { x, y, big: true, dur: 0.8 }); w.emit({ t: 'shake', v: 4 });
          for (const o of w.enemiesNear(x, y, 50)) { const a = Math.atan2(o.y - y, o.x - x); if (o !== e) push(o, Math.cos(a), Math.sin(a), 220); hx(w, o, 1.5, ctx); } }); }); };
    fire(w, def, ctx);
  }; } },
};
