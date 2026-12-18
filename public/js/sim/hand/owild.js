// 야생 · 각인 독창 스킬 핵 단계 (손으로 · 2026-12-18 · data/skillstage/orig_wild.js 스무 개 · 스킬마다 그 스킬답게)
// 형식은 sim/handstage.js 의 HAND_RUN — 원래 동작(sim/origrun.js)을 그대로 돌리고 그 위에 단계를 얹는다 · 그림은 render/hand/owildfx.js (fin owl…)
// 재료: 용암 덩이 · 굳은 용암 껍질 · 얼음 조각 · 물방울 · 물마루 · 바위 · 돌 손 · 유리 · 빛 조각 · 혀 · 촉수 · 포자 · 버섯 · 균사 · 불씨 · 점액 · 먹 · 해골 (맨 원 · 빛기둥 · 회오리 없음)
import { TAU, AT, stunK, hitSeg } from '../handstage.js';

const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const ev = (w, s, o) => w.emit({ t: 'fin', s: 'owl' + s, ...o });
const later = (w, t, fn) => w.cpLater(t, fn);
const seed = (w) => (w.t * 7.3) % 9;

// 원래 동작이 맞힐 때마다 ctx.owlHit(e, op) · 쓰러뜨리면 ctx.owlKill(e) (단계의 피해 hit 는 다시 부르지 않는다) — skillHit 감싸기는 한 번만
function hook(w, ctx, onHit, onKill) {
  if (!w._owlHook) {
    w._owlHook = true; const base = w.skillHit;
    w.skillHit = function (e, op, c, m) { const live = AT(e), r = base.call(this, e, op, c, m);
      if (live && c && !c.owlIn && (c.owlHit || c.owlKill)) { c.owlIn = true; try { if (e.dead) c.owlKill?.(e); else c.owlHit?.(e, op); } finally { c.owlIn = false; } } return r; };
  }
  ctx.owlHit = onHit; ctx.owlKill = onKill;
}
function hit(w, e, mul, ctx, st) { if (!AT(e)) return; const was = ctx.owlIn; ctx.owlIn = true; try { w.skillHit(e, { mul }, ctx); if (st && AT(e)) w.applyStatus(e, st[0], st[1]); } finally { ctx.owlIn = was; } }
const area = (w, x, y, r, mul, ctx, st, skip) => { for (const e of w.enemiesNear(x, y, r)) if (e !== skip) hit(w, e, mul, ctx, st); };
// 바닥: 0.5초마다 피해 (slow: 밟으면 느려진다)
function field(w, x, y, r, T, mul, ctx, o = {}) {
  let cd = 0.25; w.handLive({ dur: T, tick: () => { if (o.slow) for (const e of w.enemiesNear(x, y, r)) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; area(w, x, y, r, mul, ctx, o.st); } });
}
// 날아가는 것 하나 (출발점 · 도착점을 따로 · 닿으면 피해) — 그림 owlFly kind
function fly(w, x, y, e, mul, ctx, kind, o = {}) {
  if (!AT(e)) return; const ft = Math.max(0.08, Math.hypot(e.x - x, e.y - y) / (o.sp || 260));
  ev(w, 'Fly', { kind, x, y, x2: e.x, y2: e.y, id: e.id, ft, arc: o.arc ?? 10, dur: ft + 0.3 });
  later(w, ft, () => { hit(w, e, mul, ctx, o.st); o.then?.(e); });
}
// 하늘에서 떨어지는 것 (그림 owlFall kind) — ft 뒤에 둘레 r 피해
function fall(w, x, y, ft, r, mul, ctx, kind, o = {}) { ev(w, 'Fall', { kind, x, y, ft, h: o.h || 120, big: o.big, dur: ft + 0.8 }); later(w, ft, () => { w.emit({ t: 'shake', v: o.big ? 4 : 2 }); for (const e of w.enemiesNear(x, y, r)) { hit(w, e, mul, ctx, o.st); if (o.stun) stun(w, e, o.stun); } o.then?.(); }); }
const others = (w, x, y, r, skip, n) => w.enemiesNear(x, y, r).filter((e) => !skip.has(e)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, n);
const front = (w, ctx, r) => (AT(ctx.target) && Math.hypot(ctx.target.x - w.player.x, ctx.target.y - w.player.y) < r + 30 ? ctx.target : w.nearestEnemy(r, false));
const aimA = (w) => Math.atan2(w.player.aimY, w.player.aimX);
const gp = (w, x, y) => w.groundPoint(x, y);
const pullTo = (e, x, y, k = 5) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.4 : 1; e.kbx += dx / l * Math.min(260, l * k) * m; e.kby += dy / l * Math.min(260, l * k) * m; };
const stun = (w, e, t) => { if (AT(e)) w.stunE(e, stunK(e, t)); };
// 고르지 않은 땅 점 (벽 · 허공은 뺀다)
const jit = (w, x, y, i, d) => { const q = gp(w, x + Math.sin(i * 12.9 + w.t) * d, y + Math.cos(i * 7.7 + w.t) * d * 0.6); return w.solid(q.x, q.y) ? null : q; };
// 땅 금 한 줄의 점들 (벽 앞에서 끊는다)
function crackPath(w, x, y, ang, len, step = 10) { const o = [[x, y]]; for (let d = step, i = 0; d <= len; d += step, i++) { const b = ang + Math.sin(i * 3.1 + x) * 0.35, X = o[o.length - 1][0] + Math.cos(b) * step, Y = o[o.length - 1][1] + Math.sin(b) * step * 0.7; if (w.solid(X, Y)) break; o.push([X, Y]); } return o; }

export const HAND_OWILD = {
  // 흘러가는 용암: 튀는 용암 방울 → 식으며 갈라지는 껍질 → 두 갈래로 갈라지는 흐름 → 끝이 분화구가 되어 용암탄을 뿜는다
  o_lavaFlow: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x0 = p.x, y0 = p.y, a = aimA(w), L = w.rayLen(x0, y0, a, 150), n = Math.max(1, Math.min(6, Math.floor(L / 25))), cells = [];
    for (let i = 1; i <= n; i++) cells.push(gp(w, x0 + Math.cos(a) * 25 * i, y0 + Math.sin(a) * 25 * i));
    const end = cells[cells.length - 1], tEnd = 0.22 * n;
    fire(w, def, ctx);
    if (st >= 2) cells.forEach((q, i) => later(w, 0.22 * (i + 1) + 0.05, () => { const o = others(w, q.x, q.y, 80, new Set(), 1)[0]; if (o) fly(w, q.x, q.y - 3, o, 0.25, ctx, 'lava', { st: ['burn', 1], arc: 18, sp: 220 }); }));
    if (st >= 3) later(w, tEnd + 0.9, () => { ev(w, 'Crust', { pts: cells.map((q) => [q.x, q.y]), seed: seed(w), dur: 1.6 }); for (const q of cells) area(w, q.x, q.y, 22, 0.25, ctx); });
    if (st >= 4) later(w, tEnd, () => { for (const s of [-0.7, 0.7]) { const pts = crackPath(w, end.x, end.y, a + s, 75, 25).slice(1);
      pts.forEach(([x, y], i) => later(w, 0.2 * (i + 1), () => { ev(w, 'Pool', { kind: 'lava', x, y, r: 15, seed: seed(w) + i, dur: 2.5 }); area(w, x, y, 22, 0.35, ctx, ['burn', 1]); })); } });
    if (st >= 5) later(w, tEnd + 0.2, () => { ev(w, 'Vent', { x: end.x, y: end.y, dur: 2.4 });
      for (let i = 0; i < 3; i++) later(w, 0.45 + i * 0.55, () => { const L2 = others(w, end.x, end.y, 140, new Set(), 3); (L2.length ? L2 : [null]).forEach((o, j) => { const q = o ? { x: o.x, y: o.y } : jit(w, end.x, end.y, i * 3 + j, 50); if (!q) return;
        ev(w, 'Arc', { kind: 'lava', x: end.x, y: end.y - 4, x2: q.x, y2: q.y, ft: 0.5, dur: 0.9 }); later(w, 0.5, () => { w.emit({ t: 'shake', v: 2 }); area(w, q.x, q.y, 26, 0.55, ctx, ['burn', 2]); ev(w, 'Pool', { kind: 'lava', x: q.x, y: q.y, r: 12, seed: seed(w) + j, dur: 1.6 }); }); }); }); });
  }; } },

  // 얼음길 미끄럼: 밀려난 적에 박히는 얼음 → 길에 돋는 서리 결정 → 멈춘 자리의 얼음 벽 → 얼음길이 통째로 가시 줄기로 솟는다
  o_iceSlide: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x0 = p.x, y0 = p.y, a = aimA(w), seen = new Set();
    hook(w, ctx, (e) => { if (seen.has(e)) return; seen.add(e); if (st >= 2) { ev(w, 'Stuck', { kind: 'ice', id: e.id, x: e.x, y: e.y, dur: 1.4 }); later(w, 0.3, () => hit(w, e, 0.25, ctx, ['chill', 1])); } });
    fire(w, def, ctx);
    later(w, 0.32, () => { const x1 = p.x, y1 = p.y, d = Math.hypot(x1 - x0, y1 - y0);
      if (st >= 3) { const pts = []; for (let i = 1; i <= 3; i++) { const q = jit(w, x0 + (x1 - x0) * i / 4, y0 + (y1 - y0) * i / 4, i, 8); if (q) pts.push([q.x, q.y]); }
        ev(w, 'Spikes', { kind: 'ice', pts, at: 0.1, gap: 0.08, h: 12, dur: 1.4 }); later(w, 0.25, () => { for (const [x, y] of pts) area(w, x, y, 20, 0.35, ctx, ['chill', 1]); }); }
      if (st >= 4) { const nx = -Math.sin(a), ny = Math.cos(a), pts = []; for (let i = -2; i <= 2; i++) { const q = jit(w, x1 + Math.cos(a) * 26 + nx * i * 13, y1 + Math.sin(a) * 26 + ny * i * 13, i + 5, 3); if (q) pts.push([q.x, q.y]); }
        ev(w, 'Spikes', { kind: 'ice', pts, at: 0.05, gap: 0.04, h: 22, wide: true, dur: 2.2 }); later(w, 0.2, () => { const hitW = new Set(); for (const [x, y] of pts) for (const e of w.enemiesNear(x, y, 18)) if (!hitW.has(e)) { hitW.add(e); hit(w, e, 0.6, ctx); stun(w, e, 0.5); } }); }
      if (st >= 5) later(w, 0.45, () => { const pts = []; for (let k = 0; k <= Math.max(1, d / 16); k++) { const t = k / Math.max(1, d / 16), q = jit(w, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, k * 2.3, 7); if (q) pts.push([q.x, q.y]); }
        ev(w, 'Spikes', { kind: 'ice', pts, at: 0, gap: 0.05, h: 30, wide: true, big: true, dur: 2.4 }); w.emit({ t: 'shake', v: 3 });
        pts.forEach(([x, y], i) => later(w, 0.05 * i + 0.12, () => { for (const e of w.enemiesNear(x, y, 22)) if (!e._owlSl) { e._owlSl = true; later(w, 1, () => { e._owlSl = false; }); hit(w, e, 1.4, ctx, ['chill', 2]); stun(w, e, 0.6); } })); });
    }); }; } },

  // 눈 속 잠행: 지나간 땅 밑의 서리 금 → 솟은 자리에 얼음 송곳 → 둘레를 눈 속으로 빨아들임 → 머리 위로 쏟아지는 눈덩이
  o_burrow: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x0 = p.x, y0 = p.y, c = w.handAim(ctx, 110);
    fire(w, def, ctx);
    if (st >= 2) { ev(w, 'Crack', { kind: 'ice', pts: crackPath(w, x0, y0 + 2, Math.atan2(c.y - y0, c.x - x0), Math.hypot(c.x - x0, c.y - y0), 8), dur: 1.6 }); hitSeg(w, x0, y0, c.x, c.y, 10, (e) => later(w, 0.4, () => hit(w, e, 0.25, ctx, ['chill', 1]))); }
    later(w, 0.92, () => { const x = p.x, y = p.y;
      if (st >= 3) { const pts = []; for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + 0.4, q = jit(w, x + Math.cos(an) * 34, y + Math.sin(an) * 22, i, 6); if (q) pts.push([q.x, q.y]); }
        ev(w, 'Spikes', { kind: 'ice', pts, at: 0, gap: 0.03, h: 16, dur: 1.3 }); later(w, 0.12, () => area(w, x, y, 50, 0.45, ctx, ['chill', 1])); }
      if (st >= 4) { const L = w.enemiesNear(x, y, 90); ev(w, 'Sink', { x, y, r: 60, seed: seed(w), dur: 1.2 }); w.handLive({ dur: 0.5, tick: () => { for (const e of L) pullTo(e, x, y, 1.6); } }); later(w, 0.5, () => area(w, x, y, 46, 0.5, ctx)); }
      if (st >= 5) for (let i = 0; i < 4; i++) later(w, 0.4 + i * 0.18, () => { const o = others(w, x, y, 120, new Set(), 4)[i]; const q = o ? { x: o.x, y: o.y } : jit(w, x, y, i * 5, 60); if (q) fall(w, q.x, q.y, 0.4, 30, 1.1, ctx, 'snow', { st: ['chill', 2], stun: 0.4 }); });
    }); }; } },

  // 밀물과 썰물: 맞은 적에서 튀는 물보라 → 썰물이 남기는 물웅덩이 → 끌려온 적 밑에서 솟는 물기둥 → 등 뒤에서 덮쳐 오는 큰 물마루
  o_tide: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, sprayed = new Set(), ebb = new Set();
    hook(w, ctx, (e) => { if (w.t - t0 < 0.5) { if (st >= 2 && !sprayed.has(e)) { sprayed.add(e); const o = others(w, e.x, e.y, 80, new Set([e]), 1)[0]; ev(w, 'Splash', { kind: 'water', x: e.x, y: e.y, dur: 0.6 }); if (o) fly(w, e.x, e.y - 6, o, 0.25, ctx, 'water', { arc: 14 }); } } else ebb.add(e); });
    const t0 = w.t; fire(w, def, ctx);
    later(w, 1.05, () => { const a = aimA(w);
      if (st >= 3) { const g = gp(w, p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 40); ev(w, 'Pool', { kind: 'water', x: g.x, y: g.y, r: 40, seed: seed(w), dur: 3 }); field(w, g.x, g.y, 40, 3, 0.15, ctx, { slow: true }); }
      if (st >= 4) [...ebb].filter(AT).slice(0, 4).forEach((e, i) => later(w, 0.1 * i, () => { if (!AT(e)) return; ev(w, 'Spout', { x: e.x, y: e.y, dur: 1.0 }); later(w, 0.15, () => { hit(w, e, 0.6, ctx); stun(w, e, 0.4); }); }));
      if (st >= 5) later(w, 0.3, () => { const x0 = p.x - Math.cos(a) * 30, y0 = p.y - Math.sin(a) * 30, L = Math.max(60, w.rayLen(p.x, p.y, a, 170)) + 30, T = 1.0, done = new Set();
        ev(w, 'Crest', { x: x0, y: y0, ang: a, len: L, ft: T, dur: T + 0.6 });
        w.handLive({ dur: T, tick: (h) => { const k = h.age / T, X = x0 + Math.cos(a) * L * k, Y = y0 + Math.sin(a) * L * k;
          for (const e of w.enemiesNear(X, Y, 50)) { if (!done.has(e)) { done.add(e); hit(w, e, 1.0, ctx, ['chill', 1]); } if (!e.def.boss) { e.kbx += Math.cos(a) * 30; e.kby += Math.sin(a) * 30; } } } });
        later(w, T, () => { const X = x0 + Math.cos(a) * L, Y = y0 + Math.sin(a) * L; w.emit({ t: 'shake', v: 3 }); for (const e of done) if (AT(e) && Math.hypot(e.x - X, e.y - Y) < 90) hit(w, e, 1.0, ctx); }); });
    }); }; } },

  // 맺힌 물방울: 떨어진 방울이 둘로 튄다 → 방울이 고드름으로 언다 → 떨어진 자리마다 웅덩이 → 웅덩이가 모여 하늘로 솟았다 빗줄기로 쏟아진다
  o_dewDrops: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, spots = [];
    hook(w, ctx, (e) => { if (spots.length >= 3) return; spots.push([e.x, e.y]);
      if (st >= 2) for (const o of others(w, e.x, e.y, 80, new Set([e]), 2)) fly(w, e.x, e.y - 4, o, 0.25, ctx, 'water', { arc: 12, sp: 200 });
      if (st >= 3) { ev(w, 'Stuck', { kind: 'icicle', id: e.id, x: e.x, y: e.y, dur: 1.2 }); later(w, 0.25, () => hit(w, e, 0.3, ctx, ['chill', 1])); }
      if (st >= 4) { const g = gp(w, e.x, e.y + 2); ev(w, 'Pool', { kind: 'water', x: g.x, y: g.y, r: 26, seed: seed(w) + spots.length, dur: 3 }); field(w, g.x, g.y, 26, 3, 0.15, ctx, { slow: true }); } });
    fire(w, def, ctx);
    if (st >= 5) later(w, 1.9, () => { const c = spots.length ? { x: spots.reduce((s, q) => s + q[0], 0) / spots.length, y: spots.reduce((s, q) => s + q[1], 0) / spots.length } : { x: p.x + 60, y: p.y };
      ev(w, 'Rise', { pts: spots.length ? spots : [[c.x, c.y]], x: c.x, y: c.y, dur: 0.7 });
      for (let i = 0; i < 9; i++) later(w, 0.6 + i * 0.12, () => { const L = others(w, c.x, c.y, 140, new Set(), 9), o = L[i % Math.max(1, L.length)]; const q = o ? { x: o.x + Math.sin(i * 5) * 6, y: o.y } : jit(w, c.x, c.y, i, 60); if (q) fall(w, q.x, q.y, 0.25, 18, 0.45, ctx, 'rain', { h: 140, st: ['chill', 1] }); }); });
  }; } },

  // 핵의 박동: 돌 막 → 박동마다 갈라지는 땅 → 박동마다 튀어 나가는 돌 → 마지막 박동에 돌기둥이 솟았다 무너진다
  o_corePulse: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player;
    if (st >= 2) { w.handShield(0.08); ev(w, 'Shell', { dur: 4 }); }
    fire(w, def, ctx);
    for (let i = 0; i < 4; i++) later(w, 1 * (i + 1) + 0.02, () => { const x = p.x, y = p.y, r = 40 + i * 20;
      if (st >= 3) { const lines = []; for (let j = 0; j < 4 + i; j++) lines.push(crackPath(w, x, y + 2, j / (4 + i) * TAU + i, r, 8)); ev(w, 'Crack', { kind: 'earth', lines, dur: 1.2 }); area(w, x, y, r, 0.12, ctx); }
      if (st >= 4) for (const o of others(w, x, y, r + 40, new Set(), 2)) fly(w, x, y - 4, o, 0.3, ctx, 'rock', { arc: 22, sp: 220 });
      if (st >= 5 && i === 3) { const pts = []; for (let j = 0; j < 6; j++) { const an = j / 6 * TAU + 0.3, q = jit(w, x + Math.cos(an) * 60, y + Math.sin(an) * 40, j, 10); if (q) pts.push([q.x, q.y]); }
        ev(w, 'Spikes', { kind: 'rock', pts, at: 0.05, gap: 0.05, h: 28, wide: true, big: true, crumble: 1.3, dur: 1.9 }); w.emit({ t: 'shake', v: 4 });
        later(w, 0.15, () => { for (const [X, Y] of pts) area(w, X, Y, 24, 0.8, ctx); }); later(w, 1.3, () => { for (const [X, Y] of pts) area(w, X, Y, 30, 0.6, ctx, null); for (const e of w.enemiesNear(x, y, 100)) stun(w, e, 0.6); }); } });
  }; } },

  // 돌이 되었다 깨기: 돌 막 → 깨진 껍질이 적에게 날아간다 → 깨지며 사방으로 달리는 금 → 날개를 펴 올랐다 돌덩이째 내리꽂힌다
  o_petrify: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player;
    if (st >= 2) w.handShield(0.1);
    fire(w, def, ctx);
    later(w, 1.02, () => { const x = p.x, y = p.y;
      if (st >= 3) for (const o of others(w, x, y, 130, new Set(), 4)) fly(w, x, y - 8, o, 0.4, ctx, 'rock', { arc: 18, sp: 240 });
      if (st >= 4) { const lines = []; for (let j = 0; j < 5; j++) lines.push(crackPath(w, x, y + 2, j / 5 * TAU + aimA(w), 90, 9)); ev(w, 'Crack', { kind: 'earth', lines, dur: 1.5 });
        later(w, 0.15, () => { const done = new Set(); for (const L of lines) for (let k = 1; k < L.length; k++) hitSeg(w, L[k - 1][0], L[k - 1][1], L[k][0], L[k][1], 8, (e) => { if (!done.has(e)) { done.add(e); hit(w, e, 0.5, ctx); } }); }); }
      if (st >= 5) later(w, 0.5, () => { const t = w.nearestEnemy(140, false) || null, q = t ? { x: t.x, y: t.y } : gp(w, x + Math.cos(aimA(w)) * 60, y + Math.sin(aimA(w)) * 60);
        fall(w, q.x, q.y, 0.55, 44, 2.0, ctx, 'statue', { big: true, h: 150, stun: 0.8, then: () => ev(w, 'Crack', { kind: 'earth', lines: [0, 1, 2, 3, 4, 5].map((j) => crackPath(w, q.x, q.y + 2, j + 0.4, 40, 8)), dur: 1.4 }) }); });
    }); }; } },

  // 되비추는 거울: 비친 적에 박히는 유리 → 끝에 깨진 거울 조각이 날아간다 → 앞 적을 거울 판이 가두었다 깨진다 → 저주받은 적마다 거울 속 그림자가 베고 나온다
  o_handMirror: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, seen = new Set();
    hook(w, ctx, (e) => { if (seen.has(e) || seen.size > 5) return; seen.add(e); if (st >= 2) { ev(w, 'Stuck', { kind: 'glass', id: e.id, x: e.x, y: e.y, dur: 1.2 }); hit(w, e, 0.25, ctx, ['bleed', 1]); } });
    const t = front(w, ctx, 90); fire(w, def, ctx);
    if (st >= 4 && t) later(w, 0.2, () => { if (!AT(t)) return; ev(w, 'Panes', { id: t.id, x: t.x, y: t.y, at: 1.0, dur: 1.5 }); stun(w, t, 1.0); later(w, 1.0, () => { hit(w, t, 0.7, ctx, ['curse', 1]); area(w, t.x, t.y, 34, 0.3, ctx, null, t); }); });
    later(w, 1.55, () => { const x = p.x, y = p.y;
      if (st >= 3) { ev(w, 'Splash', { kind: 'glass', x: x + Math.cos(aimA(w)) * 14, y: y - 8, dur: 0.6 }); for (const o of others(w, x, y, 130, new Set(), 4)) fly(w, x + Math.cos(aimA(w)) * 14, y - 10, o, 0.45, ctx, 'glass', { arc: 8, sp: 320, st: ['curse', 1] }); }
      if (st >= 5) later(w, 0.35, () => { const L = w.enemiesNear(x, y, 150).filter((e) => (e.st.curse?.n || e.st.curse || 0) > 0).slice(0, 5); (L.length ? L : w.enemiesNear(x, y, 150).slice(0, 3)).forEach((e, i) => later(w, i * 0.12, () => { if (!AT(e)) return;
        ev(w, 'Double', { id: e.id, x: e.x, y: e.y, side: i % 2 ? 1 : -1, dur: 0.8 }); later(w, 0.3, () => hit(w, e, 1.5, ctx, ['bleed', 2])); })); });
    }); }; } },

  // 무릎 꿇어라: 꿇은 적을 움켜쥐는 돌 손 → 꿇은 자리마다 금 → 꿇은 적을 끌어오는 돌 사슬 → 거대한 돌 왕관이 무리 한가운데 내려앉는다
  o_kneel: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, knelt = w.enemiesNear(p.x, p.y, 140).slice(0, 8);
    fire(w, def, ctx);
    if (st >= 2) knelt.forEach((e, i) => later(w, 0.08 + i * 0.04, () => { if (!AT(e)) return; ev(w, 'Hand', { kind: 'stone', id: e.id, x: e.x, y: e.y, dur: 1.1 }); later(w, 0.25, () => hit(w, e, 0.25, ctx)); }));
    if (st >= 3) later(w, 0.95, () => { for (const e of knelt) if (AT(e)) { ev(w, 'Crack', { kind: 'earth', lines: [0, 1, 2].map((j) => crackPath(w, e.x, e.y + 2, j * 2.1 + e.x, 26, 6)), dur: 1.1 }); hit(w, e, 0.4, ctx); } });
    if (st >= 4) later(w, 1.2, () => { for (const e of knelt.filter(AT).slice(0, 5)) { ev(w, 'Tether', { kind: 'chain', id: e.id, x: p.x, y: p.y - 6, x2: e.x, y2: e.y - 6, dur: 0.7 }); pullTo(e, p.x, p.y, 3); later(w, 0.3, () => hit(w, e, 0.5, ctx)); } });
    if (st >= 5) later(w, 1.6, () => { const L = knelt.filter(AT); const c = L.length ? { x: L.reduce((s, e) => s + e.x, 0) / L.length, y: L.reduce((s, e) => s + e.y, 0) / L.length } : { x: p.x + 50, y: p.y }, g = gp(w, c.x, c.y);
      fall(w, g.x, g.y, 0.6, 60, 2.2, ctx, 'crown', { big: true, h: 160, stun: 1.0, then: () => ev(w, 'Crack', { kind: 'earth', lines: [0, 1, 2, 3, 4, 5, 6].map((j) => crackPath(w, g.x, g.y + 2, j * 0.9, 60, 9)), dur: 1.6 }) }); });
  }; } },

  // 얼어붙는 심장: 박동마다 적에 서리꽃 → 나에서 적으로 뻗는 얼음 핏줄 → 터진 뒤 언 땅 → 얼린 적 몸에서 얼음 가시가 터져 나온다
  o_frozenHeart: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player;
    hook(w, ctx, (e, op) => { if (op.mul < 0.5 && st >= 2) { ev(w, 'Rime', { id: e.id, x: e.x, y: e.y, dur: 0.8 }); hit(w, e, 0.1, ctx); } });
    fire(w, def, ctx);
    if (st >= 3) later(w, 0.3, () => { const L = w.enemiesNear(p.x, p.y, 90).slice(0, 5); for (const e of L) ev(w, 'Tether', { kind: 'vein', id: e.id, x: p.x, y: p.y - 8, x2: e.x, y2: e.y - 6, dur: 1.9 }); later(w, 1.75, () => { for (const e of L) hit(w, e, 0.4, ctx, ['chill', 1]); }); });
    later(w, 2.05, () => { const x = p.x, y = p.y;
      if (st >= 4) { const g = gp(w, x, y + 2); ev(w, 'Pool', { kind: 'ice', x: g.x, y: g.y, r: 70, seed: seed(w), dur: 3 }); field(w, g.x, g.y, 70, 3, 0.15, ctx, { slow: true, st: ['chill', 1] }); }
      if (st >= 5) later(w, 0.25, () => { for (const e of w.enemiesNear(x, y, 100).slice(0, 6)) { const pts = []; for (let j = 0; j < 5; j++) { const an = j / 5 * TAU + e.x, q = jit(w, e.x + Math.cos(an) * 16, e.y + Math.sin(an) * 10, j, 3); if (q) pts.push([q.x, q.y]); }
        ev(w, 'Spikes', { kind: 'ice', pts, at: 0, gap: 0.02, h: 20, lean: true, cx: e.x, dur: 1.4 }); hit(w, e, 1.2, ctx, ['chill', 2]); } w.emit({ t: 'shake', v: 3 }); });
    }); }; } },

  // 얼음 실 감기: 실 끝에 맺히는 결정 → 가운데 적을 묶는 실 → 얼음 고치 → 둘레 적에게 거미줄처럼 실을 쏘아 가운데로 끌어 얼린다
  o_spiralIce: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const c = w.handAim(ctx, 150);
    fire(w, def, ctx);
    if (st >= 2) [70, 48, 26].forEach((r, i) => later(w, 0.3 * i + 0.1, () => { const an = i * 2.2 + c.x, q = jit(w, c.x + Math.cos(an) * r, c.y + Math.sin(an) * r * 0.6, i, 2); if (!q) return; ev(w, 'Spikes', { kind: 'ice', pts: [[q.x, q.y]], at: 0, gap: 0, h: 14, dur: 1.2 }); area(w, q.x, q.y, 22, 0.25, ctx); }));
    later(w, 0.75, () => { const mid = w.enemiesNear(c.x, c.y, 30);
      if (st >= 3) for (const e of mid) { ev(w, 'Wrap', { id: e.id, x: e.x, y: e.y, dur: 1.5 }); e.st.slowZ = Math.max(e.st.slowZ || 0, 1.5); hit(w, e, 0.35, ctx); }
      if (st >= 4) for (const e of mid.slice(0, 2)) { ev(w, 'Block', { id: e.id, x: e.x, y: e.y, at: 1.0, dur: 1.3 }); stun(w, e, 1.0); later(w, 1.0, () => hit(w, e, 0.8, ctx, ['chill', 2])); }
      if (st >= 5) later(w, 0.3, () => { const L = others(w, c.x, c.y, 150, new Set(mid), 5); for (const e of L) { ev(w, 'Tether', { kind: 'thread', id: e.id, x: c.x, y: c.y - 4, x2: e.x, y2: e.y - 6, dur: 1.0 }); w.handLive({ dur: 0.6, tick: () => pullTo(e, c.x, c.y, 1.4) }); }
        later(w, 0.65, () => { ev(w, 'Spikes', { kind: 'ice', pts: [0, 1, 2, 3, 4, 5, 6, 7].map((j) => jit(w, c.x + Math.cos(j * 0.8) * 26, c.y + Math.sin(j * 0.8) * 16, j, 4)).filter(Boolean).map((q) => [q.x, q.y]), at: 0, gap: 0.02, h: 24, wide: true, big: true, dur: 1.6 }); w.emit({ t: 'shake', v: 3 }); area(w, c.x, c.y, 50, 1.4, ctx, ['chill', 2]); }); });
    }); }; } },

  // 떨어지는 새벽: 떠 있는 동안 떨어지는 빛 조각 → 떨어진 자리의 빛 바닥 → 땅에 닿아 사방으로 박히는 빛 창 → 땅을 따라 갈래로 달리는 햇살 금
  o_dawnFall: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const c = w.handAim(ctx, 140);
    fire(w, def, ctx);
    if (st >= 2) for (let i = 0; i < 4; i++) later(w, 0.4 + i * 0.45, () => { const o = others(w, c.x, c.y, 120, new Set(), 4)[i % 4] || w.nearestEnemy(120, false); if (o) ev(w, 'Arc', { kind: 'light', x: c.x, y: c.y - 50, x2: o.x, y2: o.y, ft: 0.3, dur: 0.6 }), later(w, 0.3, () => hit(w, o, 0.25, ctx)); });
    later(w, 2.02, () => {
      if (st >= 3) { ev(w, 'Pool', { kind: 'light', x: c.x, y: c.y, r: 60, seed: seed(w), dur: 3 }); field(w, c.x, c.y, 60, 3, 0.15, ctx); }
      if (st >= 4) for (let j = 0; j < 6; j++) { const an = j / 6 * TAU + 0.3, q = jit(w, c.x + Math.cos(an) * 70, c.y + Math.sin(an) * 46, j, 8); if (!q) continue; later(w, 0.1 + j * 0.05, () => { ev(w, 'Arc', { kind: 'lance', x: c.x, y: c.y - 30, x2: q.x, y2: q.y, ft: 0.18, stay: true, dur: 1.4 }); later(w, 0.18, () => area(w, q.x, q.y, 22, 0.45, ctx, ['weak', 1])); }); }
      if (st >= 5) later(w, 0.35, () => { const lines = []; for (let j = 0; j < 7; j++) lines.push(crackPath(w, c.x, c.y + 2, j / 7 * TAU + 0.2, 130, 10)); ev(w, 'Crack', { kind: 'light', lines, grow: 0.5, dur: 1.8 }); w.emit({ t: 'shake', v: 3 });
        later(w, 0.3, () => { const done = new Set(); for (const L of lines) for (let k = 1; k < L.length; k++) hitSeg(w, L[k - 1][0], L[k - 1][1], L[k][0], L[k][1], 10, (e) => { if (!done.has(e)) { done.add(e); hit(w, e, 1.5, ctx, ['weak', 2]); } }); }); });
    }); }; } },

  // 혀 낚아채기: 문 자리에 독침 웅덩이 → 혀가 다음 먹이도 낚는다 → 문 적을 삼켰다 독 덩이로 뱉는다 → 혀를 채찍처럼 세 번 휘둘러 앞을 쓴다
  o_tongue: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player; let t = null, n = 0;
    hook(w, ctx, (e) => { n++; if (!t) t = e; if (e !== t || n !== 2) return; const x = e.x, y = e.y;
      if (st >= 2) { const g = gp(w, x, y + 2); ev(w, 'Pool', { kind: 'poison', x: g.x, y: g.y, r: 24, seed: seed(w), dur: 3 }); field(w, g.x, g.y, 24, 3, 0.15, ctx, { st: ['poison', 1] }); }
      if (st >= 3) { const o = others(w, p.x, p.y, 120, new Set([e]), 1)[0]; if (o) { ev(w, 'Tether', { kind: 'tongue', id: o.id, x: p.x, y: p.y - 7, x2: o.x, y2: o.y - 6, dur: 0.4 }); later(w, 0.15, () => { pullTo(o, p.x, p.y, 3); hit(w, o, 0.5, ctx, ['poison', 1]); }); } }
      if (st >= 4) later(w, 0.3, () => { const o = others(w, p.x, p.y, 150, new Set([e]), 2).pop(); if (o) fly(w, p.x, p.y - 8, o, 0.7, ctx, 'venom', { arc: 16, sp: 240, st: ['poison', 2], then: (q) => area(w, q.x, q.y, 30, 0.3, ctx, null, q) }); }); });
    fire(w, def, ctx);
    if (st >= 5) later(w, 0.8, () => { const a = aimA(w); for (let i = 0; i < 3; i++) later(w, i * 0.22, () => { const s = (i % 2 ? 1 : -1), a0 = a - s * 0.9, a1 = a + s * 0.9;
      ev(w, 'Lash', { x: p.x, y: p.y - 7, a0, a1, r: 110, ft: 0.18, dur: 0.4 }); later(w, 0.1, () => { for (const e of w.enemiesNear(p.x, p.y, 115)) { let da = Math.atan2(e.y - p.y, e.x - p.x) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 1.0) { hit(w, e, 0.55, ctx, ['poison', 1]); pullTo(e, p.x, p.y, 0.8); } } }); }); });
  }; } },

  // 포자 버섯 심기: 터지며 떠가는 포자 → 터진 자리에 다시 돋는 버섯 → 버섯 사이를 잇는 균사 → 한가운데 거대 버섯이 자라 터진다
  o_sporeMines: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, c = w.handAim(ctx, 120), nx = -p.aimY, ny = p.aimX, spots = [-1, 0, 1].map((i) => [c.x + nx * i * 30, c.y + ny * i * 30]), popped = new Set();
    hook(w, ctx, (e) => { for (const [x, y] of spots) if (Math.hypot(e.x - x, e.y - y) < 44 && !popped.has(x)) { popped.add(x);
      if (st >= 2) for (const o of others(w, x, y, 110, new Set(), 2)) fly(w, x, y - 6, o, 0.25, ctx, 'spore', { arc: 20, sp: 110, st: ['poison', 1] });
      if (st >= 3) { ev(w, 'Grow', { kind: 'shroom', x, y, at: 1.2, dur: 1.6 }); later(w, 1.2, () => { area(w, x, y, 34, 0.45, ctx, ['poison', 1]); ev(w, 'Splash', { kind: 'spore', x, y, dur: 0.7 }); }); } } });
    fire(w, def, ctx);
    if (st >= 4) { ev(w, 'Crack', { kind: 'myc', lines: [[spots[0], spots[1]], [spots[1], spots[2]]].map(([a, b]) => { const o = []; for (let k = 0; k <= 6; k++) o.push([a[0] + (b[0] - a[0]) * k / 6 + Math.sin(k * 2.7) * 3, a[1] + (b[1] - a[1]) * k / 6 + Math.cos(k * 2.1) * 2]); return o; }), dur: 4.5 });
      let cd = 0.5; w.handLive({ dur: 4.5, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; hitSeg(w, spots[0][0], spots[0][1], spots[2][0], spots[2][1], 10, (e) => hit(w, e, 0.15, ctx, ['poison', 1])); } }); }
    if (st >= 5) { ev(w, 'Grow', { kind: 'giant', x: c.x, y: c.y, at: 1.6, dur: 2.2 }); later(w, 1.6, () => { w.emit({ t: 'shake', v: 4 }); ev(w, 'Splash', { kind: 'spore', big: true, x: c.x, y: c.y, dur: 1.0 }); area(w, c.x, c.y, 80, 1.8, ctx, ['poison', 3]); ev(w, 'Pool', { kind: 'poison', x: c.x, y: c.y, r: 60, seed: seed(w), dur: 2.5 }); }); }
  }; } },

  // 불씨 뿌리며 달리기: 터지는 불씨마다 튀는 불티 → 달린 고랑이 불탄다 → 마지막 불씨가 앞으로 튀어 나간다 → 불씨에서 불도마뱀이 태어나 적을 물며 달린다
  o_emberTrail: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x0 = p.x, y0 = p.y;
    fire(w, def, ctx);
    later(w, 0.22, () => { const x1 = p.x, y1 = p.y, pts = [1, 2, 3, 4, 5].map((i) => gp(w, x0 + (x1 - x0) * i / 5, y0 + (y1 - y0) * i / 5));
      if (st >= 2) pts.forEach((q, i) => later(w, 1.0 + i * 0.08, () => { const o = others(w, q.x, q.y, 80, new Set(), 1)[0]; if (o) fly(w, q.x, q.y - 3, o, 0.25, ctx, 'spark', { arc: 14, sp: 260, st: ['burn', 1] }); }));
      if (st >= 3) { ev(w, 'Crack', { kind: 'fire', lines: [[[x0, y0 + 2], ...pts.map((q) => [q.x, q.y + 2])]], dur: 3.2 }); let cd = 0.5; w.handLive({ dur: 3.2, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; hitSeg(w, x0, y0, x1, y1, 12, (e) => hit(w, e, 0.15, ctx, ['burn', 1])); } }); }
      if (st >= 4) later(w, 1.45, () => { const q = pts[4], o = w.nearestEnemy(160, false); if (o) fly(w, q.x, q.y - 4, o, 0.8, ctx, 'ember', { arc: 26, sp: 220, st: ['burn', 2], then: (e) => area(w, e.x, e.y, 30, 0.3, ctx, null, e) }); });
      if (st >= 5) later(w, 1.5, () => { let x = pts[2].x, y = pts[2].y; const L = others(w, x, y, 170, new Set(), 4); L.forEach((o, i) => later(w, i * 0.3, () => { if (!AT(o)) return;
        ev(w, 'Lizard', { x, y, x2: o.x, y2: o.y, ft: 0.28, dur: 0.6 }); const X = x, Y = y; later(w, 0.28, () => { if (!AT(o)) return; ev(w, 'Crack', { kind: 'fire', lines: [[[X, Y + 2], [(X + o.x) / 2, (Y + o.y) / 2 + 3], [o.x, o.y + 2]]], dur: 1.2 }); hit(w, o, 1.0, ctx, ['burn', 2]); }); x = o.x; y = o.y; })); });
    }); }; } },

  // 촉수 다발: 찌를 때마다 독 바늘 → 촉수 독에 저린다 → 끝에 촉수로 끌어온다 → 꽂힌 적끼리 촉수로 이어 독 전기를 흘린다
  o_tendrils: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, list = w.enemiesNear(p.x, p.y, 80).slice(0, 4);
    hook(w, ctx, (e) => { if (st >= 2) hit(w, e, 0.1, ctx, ['poison', 1]); if (st >= 3) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.5); });
    fire(w, def, ctx);
    if (st >= 3) later(w, 1.55, () => { for (const e of list) if (AT(e)) { ev(w, 'Rime', { kind: 'numb', id: e.id, x: e.x, y: e.y, dur: 0.8 }); hit(w, e, 0.3, ctx); } });
    if (st >= 4) later(w, 1.6, () => { for (const e of list.filter(AT)) { ev(w, 'Tether', { kind: 'tendril', id: e.id, x: p.x, y: p.y - 6, x2: e.x, y2: e.y - 6, dur: 0.5 }); pullTo(e, p.x, p.y, 3); later(w, 0.25, () => hit(w, e, 0.4, ctx)); } });
    if (st >= 5) later(w, 2.0, () => { const L = list.filter(AT); if (!L.length) return; const pts = [[p.x, p.y - 6], ...L.map((e) => [e.x, e.y - 6])];
      ev(w, 'Net', { ids: L.map((e) => e.id), x: p.x, y: p.y - 6, pts, dur: 1.2 }); for (let i = 0; i < 3; i++) later(w, 0.2 + i * 0.3, () => { for (const e of L) hit(w, e, 0.5, ctx, ['shock', 1]); }); });
  }; } },

  // 흩어졌다 모이는 점액: 방울이 돌아선 자리에 점액 자국 → 돌아오는 방울에 적이 붙어 끌려온다 → 다 모인 방울이 하늘로 튀어 적에게 떨어진다 → 여섯 방울이 한 덩이로 뭉쳐 던져진다
  o_slimeReturn: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, back = new Set();
    hook(w, ctx, (e, op) => { if (op.mul > 0.5 && st >= 3 && !back.has(e)) { back.add(e); ev(w, 'Stuck', { kind: 'slime', id: e.id, x: e.x, y: e.y, dur: 0.8 }); pullTo(e, p.x, p.y, 1.6); hit(w, e, 0.3, ctx); } });
    fire(w, def, ctx);
    if (st >= 2) later(w, 0.55, () => { for (let i = 0; i < 6; i++) { const an = i / 6 * TAU, q = jit(w, p.x + Math.cos(an) * 90, p.y + Math.sin(an) * 90, i, 4); if (!q) continue; ev(w, 'Pool', { kind: 'slime', x: q.x, y: q.y, r: 14, seed: seed(w) + i, dur: 3 }); field(w, q.x, q.y, 16, 3, 0.12, ctx, { slow: true }); } });
    if (st >= 4) later(w, 1.6, () => { for (let i = 0; i < 6; i++) later(w, i * 0.1, () => { const L = others(w, p.x, p.y, 130, new Set(), 6), o = L[i % Math.max(1, L.length)]; if (o) fly(w, p.x, p.y - 10, o, 0.35, ctx, 'slime', { arc: 60, sp: 160, then: (e) => ev(w, 'Splash', { kind: 'slime', x: e.x, y: e.y, dur: 0.5 }) }); }); });
    if (st >= 5) later(w, 2.4, () => { const o = w.nearestEnemy(160, false); ev(w, 'Gather', { x: p.x, y: p.y - 10, dur: 0.5 }); if (!o) return;
      later(w, 0.45, () => fly(w, p.x, p.y - 14, o, 1.6, ctx, 'bigslime', { arc: 40, sp: 200, st: ['slowZ', 2], then: (e) => { w.emit({ t: 'shake', v: 3 }); area(w, e.x, e.y, 46, 0.6, ctx, null, e); ev(w, 'Pool', { kind: 'slime', x: e.x, y: e.y + 2, r: 44, seed: seed(w), dur: 2.5 }); field(w, e.x, e.y, 44, 2.5, 0.1, ctx, { slow: true }); } })); });
  }; } },

  // 별빛 프리즘: 첫 적에서 튀는 별 조각 → 갈래 끝이 한 번 더 꺾인다 → 첫 적 자리에 남는 프리즘 결정 → 세 갈래가 불 · 얼음 · 독 빛으로 갈라진다
  o_prism: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, a = aimA(w); let first = null;
    hook(w, ctx, (e) => { if (first) return; first = e; const x = e.x, y = e.y;
      if (st >= 2) for (const o of others(w, x, y, 90, new Set([e]), 2)) fly(w, x, y - 6, o, 0.25, ctx, 'star', { arc: 6, sp: 380 });
      if (st >= 3) [-0.5, 0, 0.5].forEach((s) => { const an = a + s, L = w.rayLen(x, y, an, 110), ex = x + Math.cos(an) * L, ey = y + Math.sin(an) * L, o = others(w, ex, ey, 100, new Set([e]), 1)[0]; if (!o) return;
        later(w, 0.15, () => { ev(w, 'Beam', { kind: 'white', x: ex, y: ey - 6, x2: o.x, y2: o.y - 6, dur: 0.35 }); hit(w, o, 0.5, ctx); }); });
      if (st >= 4) { ev(w, 'Grow', { kind: 'prism', x, y, dur: 3 }); for (let i = 0; i < 4; i++) later(w, 0.6 + i * 0.6, () => { const o = others(w, x, y, 120, new Set(), 1)[0]; if (o) { ev(w, 'Beam', { kind: 'white', x, y: y - 14, x2: o.x, y2: o.y - 6, dur: 0.3 }); hit(w, o, 0.35, ctx); } }); }
      if (st >= 5) later(w, 0.25, () => { [['burn', 'fire', -0.45], ['chill', 'ice', 0], ['poison', 'venom', 0.45]].forEach(([s, k, d]) => { const an = a + d, L = w.rayLen(x, y, an, 150), ex = x + Math.cos(an) * L, ey = y + Math.sin(an) * L;
        ev(w, 'Beam', { kind: k, big: true, x, y: y - 6, x2: ex, y2: ey - 6, dur: 0.6 }); hitSeg(w, x, y, ex, ey, 12, (o) => hit(w, o, 1.2, ctx, [s, 2])); }); w.emit({ t: 'shake', v: 2 }); }); });
    fire(w, def, ctx);
  }; } },

  // 등불 끄기: 눈먼 적 머리 위의 꺼진 심지 연기 → 어둠 속에서 붙잡는 그림자 손 → 끝에 남는 먹물 바닥 → 적마다 혼불 등이 피어올랐다 꺼지며 터진다
  o_darkSnuff: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, L = w.enemiesNear(p.x, p.y, 140).slice(0, 8);
    fire(w, def, ctx);
    if (st >= 2) for (const e of L) { ev(w, 'Mark', { kind: 'smoke', id: e.id, x: e.x, y: e.y, dur: 2.5 }); later(w, 0.4, () => hit(w, e, 0.3, ctx)); }
    if (st >= 3) for (let i = 0; i < 4; i++) later(w, 0.4 + i * 0.5, () => { const e = L.filter(AT)[i % Math.max(1, L.filter(AT).length)]; if (!e) return; ev(w, 'Hand', { kind: 'shadow', id: e.id, x: e.x, y: e.y, dur: 0.9 }); later(w, 0.3, () => { hit(w, e, 0.35, ctx, ['curse', 1]); stun(w, e, 0.3); }); });
    later(w, 2.6, () => {
      if (st >= 4) { const g = gp(w, p.x, p.y + 2); ev(w, 'Pool', { kind: 'ink', x: g.x, y: g.y, r: 80, seed: seed(w), dur: 3 }); field(w, g.x, g.y, 80, 3, 0.15, ctx, { slow: true }); }
      if (st >= 5) L.filter(AT).slice(0, 6).forEach((e, i) => later(w, 0.2 + i * 0.1, () => { if (!AT(e)) return; ev(w, 'Mark', { kind: 'lantern', id: e.id, x: e.x, y: e.y, dur: 1.2 }); later(w, 0.9, () => { hit(w, e, 1.3, ctx, ['curse', 2]); area(w, e.x, e.y, 30, 0.3, ctx, null, e); }); }));
    }); }; } },

  // 주술 방울 흔들기: 표식마다 튀는 뼛조각 → 터지는 해골이 이웃을 문다 → 끝에 해골 토템이 선다 → 표식 받은 적들을 거대한 해골 턱이 덮친다
  o_skullRattle: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, marked = new Set();
    hook(w, ctx, (e, op) => { marked.add(e); if (op.mul < 0.5) { if (st >= 2) { ev(w, 'Splash', { kind: 'bone', x: e.x, y: e.y, dur: 0.5 }); hit(w, e, 0.15, ctx); } }
      else if (st >= 3) for (const o of others(w, e.x, e.y, 100, new Set([e]), 2)) fly(w, e.x, e.y - 8, o, 0.45, ctx, 'skull', { arc: 14, sp: 200, st: ['curse', 1] }); });
    fire(w, def, ctx);
    if (st >= 4) later(w, 1.9, () => { const g = gp(w, p.x + Math.cos(aimA(w)) * 30, p.y + Math.sin(aimA(w)) * 30); ev(w, 'Grow', { kind: 'totem', x: g.x, y: g.y, dur: 3.2 }); field(w, g.x, g.y, 70, 3, 0.2, ctx, { st: ['curse', 1] }); });
    if (st >= 5) later(w, 2.2, () => { const Lm = [...marked].filter(AT); if (!Lm.length) return; const c = { x: Lm.reduce((s, e) => s + e.x, 0) / Lm.length, y: Lm.reduce((s, e) => s + e.y, 0) / Lm.length };
      ev(w, 'Jaw', { x: c.x, y: c.y, at: 0.55, dur: 1.2 }); later(w, 0.55, () => { w.emit({ t: 'shake', v: 4 }); for (const e of Lm) if (AT(e) && Math.hypot(e.x - c.x, e.y - c.y) < 90) { hit(w, e, 1.8, ctx, ['curse', 2]); stun(w, e, 0.5); } }); });
  }; } },
};
