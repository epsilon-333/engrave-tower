// 공룡 수인 독창 스킬 핵 단계 (손으로 · 2026-12-18 · 스킬마다 그 스킬답게 · 단계는 진화해도 된다)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · 원래 동작(sim/origrun.js)을 그대로 돌리고 그 위에 단계를 얹는다 · 그림은 render/hand/odinofx.js (fin odn…)
// 재료: 점액 · 모래 · 흙덩이 · 바위 · 돌기둥 · 이빨 · 발톱 자국 · 얼음 조각 · 피 · 산호 · 유리 · 톱니 · 먹 · 솜털 구름 · 바람 줄 (빛기둥 · 맨 고리 · 회오리 없음)
import { TAU, AT, nearest, stunK, hitSeg } from '../handstage.js';

const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const ev = (w, s, o) => w.emit({ t: 'fin', s: 'odn' + s, ...o });
const later = (w, t, fn) => w.cpLater(t, fn);
const seed = (w) => (w.t * 7.3) % 9;

// 원래 동작이 맞힐 때마다 ctx.odnHit(e) · 쓰러뜨리면 ctx.odnKill(e) (이 파일의 피해 hit 는 다시 부르지 않는다)
function hook(w, ctx, onHit, onKill) {
  if (!w._odnHook) {
    w._odnHook = true; const base = w.skillHit;
    w.skillHit = function (e, op, c, m) { const live = AT(e), r = base.call(this, e, op, c, m);
      if (live && c && !c.odnIn) { c.odnIn = true; try { if (e.dead) c.odnKill?.(e); else c.odnHit?.(e, op); } finally { c.odnIn = false; } } return r; };
  }
  ctx.odnHit = onHit; ctx.odnKill = onKill;
}
// 단계의 피해 한 번 (st: [상태, 중첩])
function hit(w, e, mul, ctx, st) { if (!AT(e)) return; const was = ctx.odnIn; ctx.odnIn = true; try { w.skillHit(e, { mul }, ctx); if (st && AT(e)) w.applyStatus(e, st[0], st[1]); } finally { ctx.odnIn = was; } }
const area = (w, x, y, r, mul, ctx, st, skip) => { for (const e of w.enemiesNear(x, y, r)) if (e !== skip) hit(w, e, mul, ctx, st); };
// 바닥: 0.5초마다 피해 (slow: 밟으면 느려진다)
function field(w, x, y, r, T, mul, ctx, o = {}) {
  let cd = 0.25; w.handLive({ dur: T, tick: () => { if (o.slow) for (const e of w.enemiesNear(x, y, r)) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; area(w, x, y, r, mul, ctx, o.st); } });
}
// 날아가는 것 하나 (출발점 · 도착점을 따로 · 닿으면 피해) — 그림 odnFly kind
function fly(w, x, y, e, mul, ctx, kind, o = {}) {
  if (!AT(e)) return; const ft = Math.max(0.08, Math.hypot(e.x - x, e.y - y) / (o.sp || 260));
  ev(w, 'Fly', { kind, x, y, x2: e.x, y2: e.y, id: e.id, ft, arc: o.arc ?? 10, dur: ft + 0.3 });
  later(w, ft, () => { hit(w, e, mul, ctx, o.st); o.then?.(e); });
}
const others = (w, x, y, r, skip, n) => w.enemiesNear(x, y, r).filter((e) => !skip.has(e)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, n);
const front = (w, ctx, r) => (AT(ctx.target) && Math.hypot(ctx.target.x - w.player.x, ctx.target.y - w.player.y) < r + 30 ? ctx.target : w.nearestEnemy(r, false));
const aimA = (w) => Math.atan2(w.player.aimY, w.player.aimX);
const gp = (w, x, y) => w.groundPoint(x, y);
const pullTo = (e, x, y, k = 5) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.4 : 1; e.kbx += dx / l * Math.min(260, l * k) * m; e.kby += dy / l * Math.min(260, l * k) * m; };
const stun = (w, e, t) => { if (AT(e)) w.stunE(e, stunK(e, t)); };
// 땅 금 하나의 점들 (벽 앞에서 끊는다 · 점이 둘 미만이면 그리지 않는다)
function crackPath(w, x, y, ang, len, step = 12) { const o = [[x, y]]; for (let d = step; d <= len; d += step) { const X = x + Math.cos(ang) * d, Y = y + Math.sin(ang) * d * 0.8; if (w.solid(X, Y)) break; o.push([X, Y]); } return o; }

export const HAND_ODINO = {
  // 끈적 방울: 튀는 방울 → 부푸는 점액 주머니 → 끈적 바닥 → 점액 끈으로 묶어 한 덩이로
  o_stickyGlob: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    let got = false;
    hook(w, ctx, (e) => { if (got) return; got = true; const t = e;
      if (st >= 3) ev(w, 'Swell', { id: t.id, x: t.x, y: t.y, dur: 1.55 });
      later(w, 1.65, () => { const x = t.x, y = t.y, g = gp(w, x, y + 2);
        if (st >= 2) { const L = others(w, x, y, 110, new Set([t]), 4); for (let i = 0; i < 5; i++) { const o = L[i % Math.max(1, L.length)]; if (o) fly(w, x, y - 6, o, 0.3, ctx, 'slime', { st: ['poison', 1], arc: 14 + i * 3, sp: 200 + i * 20 }); else { const a = i / 5 * TAU; ev(w, 'Fly', { kind: 'slime', x, y: y - 6, x2: x + Math.cos(a) * 40, y2: y + Math.sin(a) * 26, ft: 0.3, arc: 16, dur: 0.6 }); } } }
        if (st >= 3) area(w, x, y, 50, 0.45, ctx, ['poison', 1]);
        if (st >= 4) { ev(w, 'Goo', { kind: 'slime', x: g.x, y: g.y, r: 46, seed: seed(w), dur: 3 }); field(w, g.x, g.y, 46, 3, 0.2, ctx, { slow: true }); }
        if (st >= 5) later(w, 0.3, () => { const L = [t, ...others(w, x, y, 90, new Set([t]), 4)].filter(AT); if (!L.length) return;
          ev(w, 'GooBind', { ids: L.map((e) => e.id), pts: L.map((e) => [e.x, e.y]), x, y, at: 1.2, dur: 1.8 });
          w.handLive({ dur: 1.2, tick: () => { for (const e of L) pullTo(e, x, y, 1.2); } });
          later(w, 1.2, () => { w.emit({ t: 'shake', v: 4 }); for (const e of L) { hit(w, e, 2.2, ctx, ['poison', 2]); stun(w, e, 0.6); } ev(w, 'Goo', { kind: 'slime', x: g.x, y: g.y, r: 60, seed: seed(w) + 3, dur: 2.5 }); }); });
      }); });
    fire(w, def, ctx); }; } },

  // 모래 뿌리고 찌르기: 모래 낀 눈 → 칼끝의 모래 줄기 → 발자국 모래 분수 → 모래 무덤
  o_sandStab: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x0 = p.x, y0 = p.y, a = aimA(w); let stabbed = null;
    hook(w, ctx, (e) => { if (Math.hypot(e.x - x0, e.y - y0) < 70 && !e.odnSand) { e.odnSand = true; later(w, 3, () => { e.odnSand = false; });
      if (st >= 2) { e.st.weak = Math.max(e.st.weak || 0, 3); e.st.weakK = Math.max(e.st.weakK || 0, 1.2); ev(w, 'SandEyes', { id: e.id, x: e.x, y: e.y, dur: 3 }); } } });
    fire(w, def, ctx);
    if (st >= 2) for (const e of w.enemiesNear(x0 + Math.cos(a) * 30, y0 + Math.sin(a) * 30, 34)) hit(w, e, 0.25, ctx);
    later(w, 0.2, () => { const t = w.nearestEnemy(50, false); if (!t) return; stabbed = t; const ang = Math.atan2(t.y - p.y, t.x - p.x);
      if (st >= 3) { const L = Math.min(80, w.rayLen(t.x, t.y, ang, 80)), x2 = t.x + Math.cos(ang) * L, y2 = t.y + Math.sin(ang) * L; ev(w, 'SandJet', { x: t.x, y: t.y - 6, x2, y2: y2 - 4, dur: 0.6 });
        hitSeg(w, t.x, t.y, x2, y2, 10, (o) => { if (o !== t) hit(w, o, 0.5, ctx); }); }
      if (st >= 4) { for (let i = 1; i <= 3; i++) { const q = gp(w, x0 + (p.x - x0) * i / 4, y0 + (p.y - y0) * i / 4); later(w, 0.1 * i, () => { ev(w, 'Spout', { kind: 'sand', x: q.x, y: q.y, dur: 0.9 }); area(w, q.x, q.y, 26, 0.4, ctx); }); } }
      if (st >= 5) later(w, 0.25, () => { if (!AT(t)) return; ev(w, 'Tomb', { id: t.id, x: t.x, y: t.y, at: 1.2, dur: 1.9 }); stun(w, t, 1.3);
        later(w, 1.2, () => { const x = t.x, y = t.y; w.emit({ t: 'shake', v: 4 }); hit(w, t, 2.4, ctx); area(w, x, y, 40, 0.6, ctx, null, t); }); });
    }); }; } },

  // 등껍질 구르기: 튀는 흙덩이 → 가시 돋친 껍질 → 되굴러 와 쿵 → 거대한 등껍질
  o_rollBack: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x0 = p.x, y0 = p.y, a = aimA(w), seen = new Set(); let n = 0;
    hook(w, ctx, (e) => { if (st >= 2 && n < 4) { n++; const o = others(w, e.x, e.y, 90, new Set([e]), 1)[0]; ev(w, 'Dust', { kind: 'earth', x: e.x, y: e.y + 3, dur: 0.6 }); if (o) fly(w, e.x, e.y - 4, o, 0.3, ctx, 'clod', { arc: 16 }); }
      if (st >= 3 && !seen.has(e)) { seen.add(e); hit(w, e, 0.35, ctx, ['bleed', 1]); } });
    if (st >= 3) { ev(w, 'ShellSpikes', { dur: 1.2 }); w.handShield(0.06); }
    fire(w, def, ctx);
    if (st >= 4) later(w, 0.62, () => { const g = gp(w, p.x, p.y + 2); ev(w, 'Cracks', { kind: 'earth', x: g.x, y: g.y, n: 5, len: 34, seed: seed(w), dur: 1.2 }); ev(w, 'Dust', { kind: 'earth', x: g.x, y: g.y, big: true, dur: 0.8 }); w.emit({ t: 'shake', v: 3 }); area(w, g.x, g.y, 40, 0.7, ctx); });
    if (st >= 5) later(w, 0.75, () => { const L = Math.max(40, w.rayLen(x0, y0, a, 200)), x2 = x0 + Math.cos(a) * L, y2 = y0 + Math.sin(a) * L, T = L / 260;
      ev(w, 'Shell', { x: x0, y: y0, x2, y2, ft: T, dur: T + 0.5 }); const done = new Set();
      w.handLive({ dur: T, tick: (h) => { const k = Math.min(1, h.age / T), X = x0 + (x2 - x0) * k, Y = y0 + (y2 - y0) * k; for (const e of w.enemiesNear(X, Y, 26)) if (!done.has(e)) { done.add(e); hit(w, e, 1.6, ctx); stun(w, e, 0.5); if (!e.def.boss) { e.kbx += Math.cos(a + (e.y > Y ? 1.3 : -1.3)) * 160; e.kby += Math.sin(a + (e.y > Y ? 1.3 : -1.3)) * 160; } } } });
      later(w, T, () => { w.emit({ t: 'shake', v: 4 }); ev(w, 'Cracks', { kind: 'earth', x: x2, y: y2, n: 6, len: 40, seed: seed(w) + 2, dur: 1.4 }); area(w, x2, y2, 44, 0.8, ctx); }); });
  }; } },

  // 맴돌며 물기: 서리 이빨 자국 → 얼음 송곳니 → 반원 얼음 가시 → 서리 늑대 무리
  o_circleBite: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player; let n = 0, t0 = null;
    hook(w, ctx, (e) => { n++; t0 ||= e; const i = n;
      if (st >= 2) { ev(w, 'BiteMark', { kind: 'ice', id: e.id, x: e.x, y: e.y, ang: Math.atan2(e.y - p.y, e.x - p.x), dur: 1.1 }); later(w, 0.6, () => hit(w, e, 0.25, ctx, ['chill', 1])); }
      if (st >= 3 && i === 3) later(w, 0.1, () => { if (!AT(e)) return; ev(w, 'Fang', { id: e.id, x: e.x, y: e.y, dur: 0.9 }); later(w, 0.22, () => hit(w, e, 0.6, ctx, ['chill', 2])); }); });
    const t = front(w, ctx, 60); fire(w, def, ctx); if (!t) return;
    if (st >= 4) later(w, 0.45, () => { if (!AT(t)) return; const a0 = Math.atan2(p.y - t.y, p.x - t.x), pts = [];
      for (let i = 0; i <= 6; i++) { const a = a0 + Math.PI * i / 6 - Math.PI / 2, q = gp(w, t.x + Math.cos(a) * 30, t.y + Math.sin(a) * 20); if (!w.solid(q.x, q.y)) pts.push([q.x, q.y]); }
      ev(w, 'Spikes', { kind: 'ice', pts, at: 0.05, gap: 0.05, dur: 1.4 }); later(w, 0.2, () => { for (const [x, y] of pts) for (const e of w.enemiesNear(x, y, 16)) { hit(w, e, 0.2, ctx); e.st.slowZ = Math.max(e.st.slowZ || 0, 2); } }); });
    if (st >= 5) later(w, 0.7, () => { if (!AT(t)) return; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, x1 = t.x + Math.cos(a) * 70, y1 = t.y + Math.sin(a) * 50;
      later(w, i * 0.18, () => { if (!AT(t)) return; ev(w, 'Ghost', { kind: 'frost', x: x1, y: y1, x2: t.x - Math.cos(a) * 30, y2: t.y - Math.sin(a) * 22, ft: 0.22, dur: 0.6 });
        later(w, 0.14, () => { if (!AT(t)) return; ev(w, 'BiteMark', { kind: 'ice', id: t.id, x: t.x, y: t.y, ang: a + Math.PI, big: true, dur: 0.9 }); hit(w, t, 0.9, ctx, ['chill', 2]); area(w, t.x, t.y, 30, 0.3, ctx, null, t); }); }); } w.emit({ t: 'shake', v: 3 }); });
  }; } },

  // 눈덩이 굴리기: 언 눈길 → 실린 적에게서 튀는 얼음 조각 → 남는 얼음 덩이 → 쏟아지는 눈덩이
  o_snowball: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x0 = p.x, y0 = p.y, a = aimA(w), L = w.rayLen(x0, y0, a, 160), xe = x0 + Math.cos(a) * L, ye = y0 + Math.sin(a) * L, hitE = new Set();
    hook(w, ctx, (e) => hitE.add(e));
    fire(w, def, ctx);
    if (st >= 2) { const pts = []; for (let d = 14; d <= L; d += 12) pts.push([x0 + Math.cos(a) * d, y0 + Math.sin(a) * d + 2]); ev(w, 'Trail', { kind: 'snow', pts, ft: L / 300, dur: 3.2 });
      w.handLive({ dur: 3.2, tick: () => { for (const [x, y] of pts) for (const e of w.enemiesNear(x, y, 12)) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); } }); }
    const tEnd = Math.max(2, Math.floor(L / 12)) * 0.04 + 0.05;
    later(w, tEnd, () => { const c = { x: xe, y: ye };
      if (st >= 3) { const L2 = [...hitE].filter(AT).slice(0, 4); for (const e of L2) { const o = others(w, e.x, e.y, 120, new Set([e]), 1)[0] || e; fly(w, c.x, c.y - 6, o, 0.3, ctx, 'ice', { arc: 12, sp: 280 }); } }
      if (st >= 4) { const g = gp(w, c.x, c.y); ev(w, 'IceBlock', { x: g.x, y: g.y, at: 1.5, dur: 2 }); later(w, 1.5, () => { w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(g.x, g.y, 40)) { hit(w, e, 0.8, ctx, ['chill', 2]); stun(w, e, 0.5); } }); }
      if (st >= 5) for (let i = 0; i < 5; i++) later(w, 0.25 + i * 0.16, () => { const q = gp(w, x0 + Math.cos(a) * (40 + i * 30) + Math.sin(a) * (i % 2 ? 14 : -14), y0 + Math.sin(a) * (40 + i * 30) - Math.cos(a) * (i % 2 ? 14 : -14));
        if (w.solid(q.x, q.y)) return; ev(w, 'Fall', { kind: 'snow', x: q.x, y: q.y, h: 110, ft: 0.35, dur: 1.0 }); later(w, 0.35, () => { w.emit({ t: 'shake', v: 2 }); area(w, q.x, q.y, 30, 0.7, ctx, ['chill', 1]); }); });
    }); }; } },

  // 무리 몰이 물기: 튀는 핏방울 → 찢긴 상처 → 끌려오는 무리 → 닫히는 큰 턱
  o_packBite: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    let main = null, n = 0;
    hook(w, ctx, (e) => { main ||= e; if (e !== main) return; n++;
      if (st >= 2) { const o = others(w, e.x, e.y, 90, new Set([e]), 1)[0]; if (o) fly(w, e.x, e.y - 6, o, 0.15, ctx, 'blood', { st: ['bleed', 1], arc: 12, sp: 300 }); }
      if (st >= 3 && !e.odnTorn && (e.st.bleed?.n || e.st.bleed || 0) >= 3) { e.odnTorn = true; later(w, 2, () => { e.odnTorn = false; }); ev(w, 'Tear', { id: e.id, x: e.x, y: e.y, dur: 0.7 }); hit(w, e, 0.4, ctx); } });
    const t = front(w, ctx, 60);
    if (st >= 4 && t) { for (const o of others(w, t.x, t.y, 110, new Set([t]), 5)) { ev(w, 'Drag', { x: o.x, y: o.y, x2: t.x, y2: t.y, dur: 1.2 }); pullTo(o, t.x, t.y, 4); later(w, 0.25, () => hit(w, o, 0.2, ctx, ['bleed', 1])); } }
    fire(w, def, ctx); if (!t) return;
    if (st >= 5) later(w, 0.5, () => { if (!AT(t)) return; ev(w, 'Jaw', { kind: 'bone', id: t.id, x: t.x, y: t.y, at: 0.4, dur: 1.0 }); later(w, 0.4, () => { w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.06 }); hit(w, t, 2.8, ctx, ['bleed', 3]); area(w, t.x, t.y, 32, 0.6, ctx, null, t); }); });
  }; } },

  // 매달려 할퀴기: 쌓이는 갈고리 자국 → 매달려 물기 → 할퀴며 착지 → 다음 먹이로 덮치기
  o_latch: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, t = front(w, ctx, 60); let marks = 0;
    hook(w, ctx, (e) => { if (e !== t) return; if (st >= 2 && marks < 6) { marks++; ev(w, 'Claws', { kind: 'blood', id: e.id, x: e.x, y: e.y, ang: 0.6 + marks * 0.9, stay: true, dur: 1.6 - marks * 0.2 }); } });
    fire(w, def, ctx); if (!t) return;
    if (st >= 3) for (let i = 1; i <= 3; i++) later(w, i * 0.35, () => { if (!AT(t)) return; ev(w, 'BiteMark', { kind: 'blood', id: t.id, x: t.x, y: t.y, ang: -Math.PI / 2, dur: 0.6 }); hit(w, t, 0.25, ctx, ['bleed', 1]); });
    later(w, 1.25, () => {
      if (st >= 2 && AT(t)) { ev(w, 'Tear', { id: t.id, x: t.x, y: t.y, dur: 0.7 }); hit(w, t, 0.1 * marks, ctx); }
      later(w, 0.05, () => { if (st >= 4) { const g = gp(w, p.x, p.y + 2); ev(w, 'Claws', { kind: 'earth', x: g.x, y: g.y, ang: Math.PI / 2, ground: true, dur: 1.5 }); ev(w, 'Dust', { kind: 'earth', x: g.x, y: g.y, dur: 0.6 }); area(w, g.x, g.y, 40, 0.5, ctx, ['bleed', 1]); }
        if (st >= 5) { let x = p.x, y = p.y; const L = others(w, x, y, 140, new Set([t]), 2); L.forEach((o, i) => later(w, 0.15 + i * 0.32, () => { if (!AT(o)) return; ev(w, 'Ghost', { kind: 'raptor', x, y, x2: o.x, y2: o.y, ft: 0.2, arc: 18, dur: 0.5 });
          later(w, 0.2, () => { if (!AT(o)) return; ev(w, 'Claws', { kind: 'blood', id: o.id, x: o.x, y: o.y, ang: 0.8, big: true, dur: 0.6 }); hit(w, o, 0.9, ctx, ['bleed', 2]); x = o.x; y = o.y; }); })); } }); });
  }; } },

  // 무리를 부르는 포효: 흙먼지 땅울림 → 발톱 자국 → 쓰러지면 이어 달리는 잔영 → 둘러싸 덮치는 무리
  o_alphaRoar: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, scared = w.enemiesNear(p.x, p.y, 120), chained = new Set();
    const chase = (x, y) => { const o = others(w, x, y, 140, chained, 1)[0]; if (!o) return; chained.add(o); ev(w, 'Ghost', { kind: 'raptor', x, y, x2: o.x, y2: o.y, ft: 0.22, dur: 0.5 }); later(w, 0.22, () => { if (!AT(o)) return; ev(w, 'Claws', { kind: 'blood', id: o.id, x: o.x, y: o.y, ang: 0.7, dur: 0.6 }); hit(w, o, 1.2, ctx, ['bleed', 2]); }); };
    hook(w, ctx, (e, op) => { if (st >= 3 && op.mul > 1) { ev(w, 'Claws', { kind: 'blood', id: e.id, x: e.x, y: e.y, ang: 2.2, dur: 0.9 }); hit(w, e, 0.3, ctx, ['bleed', 2]); } },
      (e) => { if (st >= 4 && chained.size < 3) chase(e.x, e.y); });
    fire(w, def, ctx);
    if (st >= 2) { for (const e of scared) { ev(w, 'Dust', { kind: 'earth', x: e.x, y: e.y + 3, dur: 0.7 }); hit(w, e, 0.2, ctx); if (AT(e) && !e.def.boss) { e.kbx += (e.x - p.x) * 1.5; e.kby += (e.y - p.y) * 1.5; } }
      ev(w, 'Cracks', { kind: 'earth', x: p.x, y: p.y + 3, n: 7, len: 44, seed: seed(w), dur: 1.2 }); }
    if (st >= 4) later(w, 1.9, () => { if (chained.size < 1) chase(p.x, p.y); });
    if (st >= 5) later(w, 2.3, () => { const L = w.enemiesNear(p.x, p.y, 140); if (!L.length) return; const cx = L.reduce((s, e) => s + e.x, 0) / L.length, cy = L.reduce((s, e) => s + e.y, 0) / L.length;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x1 = cx + Math.cos(a) * 90, y1 = cy + Math.sin(a) * 60; ev(w, 'Ghost', { kind: 'raptor', x: x1, y: y1, x2: cx - Math.cos(a) * 20, y2: cy - Math.sin(a) * 14, hold: 0.45, ft: 0.18, dur: 1.0 }); }
      later(w, 0.63, () => { w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const e of w.enemiesNear(cx, cy, 70)) { ev(w, 'Claws', { kind: 'blood', id: e.id, x: e.x, y: e.y, ang: 0.4, big: true, dur: 0.7 }); hit(w, e, 2.6, ctx, ['bleed', 3]); } }); });
  }; } },

  // 산호 가시 껍질: 물보라 → 박힌 가시에서 자라는 산호 → 맞받아 쏘는 가시 → 산호 숲
  o_spineShell: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, grown = new Set();
    hook(w, ctx, (e) => { if (st >= 3 && !grown.has(e)) { grown.add(e); ev(w, 'Coral', { id: e.id, x: e.x, y: e.y, at: 0.8, dur: 1.2 }); later(w, 0.8, () => hit(w, e, 0.45, ctx, ['bleed', 1])); } });
    fire(w, def, ctx); const g0 = p.origGuard;
    if (st >= 4 && g0) { let seen = g0.n; w.handLive({ dur: 2, tick: () => { if (g0.n <= seen) return; seen = g0.n; const o = w.nearestEnemy(90, false); if (o) fly(w, p.x, p.y - 6, o, 0.5, ctx, 'spine', { sp: 340, arc: 4 }); } }); }
    later(w, 2, () => { const g = gp(w, p.x, p.y + 2);
      if (st >= 2) { ev(w, 'Splash', { x: g.x, y: g.y, r: 50, seed: seed(w), dur: 0.9 }); area(w, g.x, g.y, 50, 0.4, ctx); }
      if (st >= 5) { const pts = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, q = gp(w, g.x + Math.cos(a) * 40, g.y + Math.sin(a) * 28); if (!w.solid(q.x, q.y)) pts.push([q.x, q.y]); }
        ev(w, 'CoralBed', { pts, seed: seed(w), dur: 3.2 }); w.emit({ t: 'shake', v: 3 }); area(w, g.x, g.y, 60, 0.6, ctx);
        let cd = 0.5; w.handLive({ dur: 3, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; const hitN = new Set(); for (const [x, y] of pts) for (const e of w.enemiesNear(x, y, 20)) if (!hitN.has(e)) { hitN.add(e); hit(w, e, 0.4, ctx, ['bleed', 1]); } } }); }
    }); }; } },

  // 씹고 뱉기: 튀는 침 → 떨어지는 쿵 → 끈적한 침 자국 → 땅에서 솟는 상자 아가리
  o_chewSpit: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, t = front(w, ctx, 60); let chews = 0;
    hook(w, ctx, (e) => { if (e !== t || chews >= 4) return; chews++; if (st >= 2) { const o = others(w, e.x, e.y, 90, new Set([e]), 1)[0]; if (o) fly(w, e.x, e.y - 8, o, 0.2, ctx, 'spit', { arc: 10, sp: 300 }); } });
    fire(w, def, ctx); if (!t) return;
    if (st >= 3 || st >= 4) later(w, 1.2, () => { if (!AT(t) || t.def.elite) return; const a = aimA(w), x1 = t.x, y1 = t.y;
      later(w, 0.32, () => { const x2 = AT(t) ? t.x : x1 + Math.cos(a) * 100, y2 = AT(t) ? t.y : y1 + Math.sin(a) * 100, g = gp(w, x2, y2 + 2);
        if (st >= 3) { ev(w, 'Dust', { kind: 'earth', x: g.x, y: g.y, big: true, dur: 0.8 }); ev(w, 'Cracks', { kind: 'earth', x: g.x, y: g.y, n: 4, len: 26, seed: seed(w), dur: 1 }); w.emit({ t: 'shake', v: 3 }); area(w, g.x, g.y, 40, 0.6, ctx); }
        if (st >= 4) { const pts = []; const L = Math.hypot(x2 - x1, y2 - y1); for (let d = 0; d <= L; d += 12) pts.push([x1 + (x2 - x1) * d / Math.max(1, L), y1 + (y2 - y1) * d / Math.max(1, L) + 2]); ev(w, 'Trail', { kind: 'drool', pts, ft: 0.1, dur: 3 });
          let cd = 0.3; w.handLive({ dur: 3, tick: () => { const s = new Set(); for (const [x, y] of pts) for (const e of w.enemiesNear(x, y, 12)) s.add(e); for (const e of s) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of s) hit(w, e, 0.15, ctx); } }); }
      }); });
    if (st >= 5) later(w, 1.9, () => { const c = w.handAim(ctx, 120), L = w.enemiesNear(c.x, c.y, 50); ev(w, 'Mimic', { x: c.x, y: c.y, at: 0.35, chew: 1.0, dur: 1.8 });
      later(w, 0.35, () => { for (const e of L) stun(w, e, 1.1); }); for (let k = 0; k < 4; k++) later(w, 0.4 + k * 0.25, () => { for (const e of L) if (AT(e)) hit(w, e, 0.7, ctx); if (k === 3) w.emit({ t: 'shake', v: 3 }); }); });
  }; } },

  // 솜털 구름 몸: 흩날리는 솜털 → 비구름 → 튕겨 부딪히기 → 천둥 구름
  o_fluff: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, last = new Map();
    hook(w, ctx, (e) => { if ((last.get(e) || -9) > w.t - 0.35) return; last.set(e, w.t);
      if (st >= 2) { ev(w, 'Fluff', { id: e.id, x: e.x, y: e.y, dur: 1.2 }); e.st.slowZ = Math.max(e.st.slowZ || 0, 2); hit(w, e, 0.15, ctx); }
      if (st >= 4) { const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1; w.handFling(e, dx / l, dy / l, { mul: 1 }, ctx, { wall: 0.5, bowl: 0.5 }); } });
    fire(w, def, ctx);
    if (st >= 3) later(w, 2, () => { const x = p.x, y = p.y; ev(w, 'Cloud', { x, y, r: 46, storm: st >= 5, seed: seed(w), dur: st >= 5 ? 2.6 : 2.2 }); let cd = 0.2; w.handLive({ dur: 2, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.4; area(w, x, y, 46, 0.2, ctx); } });
      if (st >= 5) for (let i = 0; i < 4; i++) later(w, 0.4 + i * 0.4, () => { const e = others(w, x, y, 120, new Set(), 4)[i % 4] || w.nearestEnemy(120, false); if (!e) return; ev(w, 'Bolt', { x, y: y - 50, x2: e.x, y2: e.y, id: e.id, seed: seed(w) + i, dur: 0.4 }); w.emit({ t: 'shake', v: 2 }); hit(w, e, 0.7, ctx, ['shock', 1]); }); });
  }; } },

  // 유리 발자국: 깨지는 유리 껍질 → 금 간 유리 길 → 등 뒤에 솟는 유리 칼날 → 유리 판 거울
  o_glassTrail: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, path = [[p.x, p.y + 2]];
    fire(w, def, ctx);
    w.handLive({ dur: 2, tick: () => { const [lx, ly] = path[path.length - 1]; if (Math.hypot(p.x - lx, p.y + 2 - ly) > 12 && path.length < 16) path.push([p.x, p.y + 2]); } });
    later(w, 2, () => { const x = p.x, y = p.y;
      if (st >= 2) { ev(w, 'GlassBurst', { x, y, seed: seed(w), dur: 0.8 }); area(w, x, y, 56, 0.45, ctx, ['bleed', 1]); }
      if (st >= 3 && path.length >= 2) { const pts = path.slice(); ev(w, 'Link', { kind: 'glass', pts, dur: 4 }); let cd = 0.3;
        w.handLive({ dur: 4, tick: () => { const s = new Set(); for (const [px, py] of pts) for (const e of w.enemiesNear(px, py, 12)) s.add(e); for (const e of s) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of s) hit(w, e, 0.15, ctx, ['bleed', 1]); } }); }
      if (st >= 4) { const e = w.nearestEnemy(120, false); if (e) { const side = e.x >= x ? 1 : -1, q = gp(w, e.x + side * 10, e.y + 2); ev(w, 'GlassSpike', { x: q.x, y: q.y, lean: -side, dur: 1 }); later(w, 0.12, () => hit(w, e, 0.8, ctx, ['bleed', 2])); } }
      if (st >= 5) later(w, 0.3, () => { const pts = []; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4, q = gp(w, x + Math.cos(a) * 44, y + Math.sin(a) * 30); pts.push([q.x, q.y]); }
        ev(w, 'Panes', { x, y, pts, at: 0.6, dur: 1.4 }); later(w, 0.6, () => { w.emit({ t: 'shake', v: 3 }); const used = new Set(); for (const [qx, qy] of pts) { const e = others(w, qx, qy, 100, used, 1)[0]; if (!e) continue; used.add(e); ev(w, 'Fly', { kind: 'glass', x: qx, y: qy - 10, x2: e.x, y2: e.y, id: e.id, ft: 0.12, arc: 0, dur: 0.4 }); later(w, 0.12, () => hit(w, e, 0.9, ctx, ['bleed', 2])); } area(w, x, y, 50, 0.5, ctx); }); });
    }); }; } },

  // 톱니 바퀴 다리: 증기 새는 홈 → 톱니 자국이 다시 갈아낸다 → 날아가는 톱날 → 큰 톱니바퀴
  o_sawOrbit: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, bitten = new Set();
    hook(w, ctx, (e) => { if (st >= 3 && !bitten.has(e)) { bitten.add(e); ev(w, 'Gear', { id: e.id, x: e.x, y: e.y, at: 0.8, dur: 1.1 }); later(w, 0.8, () => hit(w, e, 0.35, ctx, ['bleed', 1])); } });
    fire(w, def, ctx);
    if (st >= 2) later(w, 0.3, () => { const x = p.x, y = p.y + 2; ev(w, 'Vent', { x, y, r: 34, seed: seed(w), dur: 3 }); field(w, x, y, 36, 2.8, 0.15, ctx); });
    if (st >= 4) later(w, 2.5, () => { for (let i = 0; i < 3; i++) { const a = aimA(w) + (i - 1) * 0.5, L = w.rayLen(p.x, p.y, a, 150), x2 = p.x + Math.cos(a) * L, y2 = p.y + Math.sin(a) * L;
      ev(w, 'Fly', { kind: 'saw', x: p.x, y: p.y - 4, x2, y2: y2 - 4, ft: L / 320, arc: 0, dur: L / 320 + 0.3 }); hitSeg(w, p.x, p.y, x2, y2, 10, (e) => later(w, Math.hypot(e.x - p.x, e.y - p.y) / 320, () => hit(w, e, 0.6, ctx, ['bleed', 1]))); } });
    if (st >= 5) later(w, 2.8, () => { const x = p.x, y = p.y + 2; ev(w, 'BigGear', { x, y, r: 46, dur: 2.2 }); w.emit({ t: 'shake', v: 3 }); let cd = 0.1; w.handLive({ dur: 2, tick: () => { for (const e of w.enemiesNear(x, y, 60)) pullTo(e, x, y, 0.4); if ((cd -= 1 / 60) > 0) return; cd = 0.2; area(w, x, y, 50, 0.35, ctx); } }); });
  }; } },

  // 갉아먹기: 튀는 먹방울 → 지워진 글자 구멍 → 종이 부스러기 바닥 → 덮치는 책
  o_gnaw: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const t = front(w, ctx, 60); let n = 0;
    hook(w, ctx, (e) => { if (e !== t) return; n++; if (st >= 2 && n % 3 === 1) { const o = others(w, e.x, e.y, 90, new Set([e]), 1)[0]; if (o) fly(w, e.x, e.y - 6, o, 0.15, ctx, 'ink', { st: ['curse', 1], arc: 12 }); }
      if (st >= 3 && n % 3 === 0) ev(w, 'Holes', { id: e.id, x: e.x, y: e.y, i: n / 3, dur: 1.6 }); });
    fire(w, def, ctx); if (!t) return;
    later(w, 1.55, () => { if (!AT(t)) return; const c = t.st.curse?.n || t.st.curse || 0;
      if (st >= 3) hit(w, t, 0.15 * Math.min(10, typeof c === 'number' ? c : 5), ctx);
      if (st >= 4) { const g = gp(w, t.x, t.y + 2); ev(w, 'Paper', { x: g.x, y: g.y, r: 40, seed: seed(w), dur: 3 }); field(w, g.x, g.y, 40, 3, 0.15, ctx, { slow: true, st: ['curse', 1] }); }
      if (st >= 5) later(w, 0.2, () => { if (!AT(t)) return; ev(w, 'Book', { id: t.id, x: t.x, y: t.y, at: 0.45, dur: 1.1 }); later(w, 0.45, () => { w.emit({ t: 'shake', v: 4 }); hit(w, t, 2.8, ctx, ['curse', 3]); area(w, t.x, t.y, 30, 0.5, ctx, null, t); }); });
    }); }; } },

  // 말랑 튀어 오르기: 튀어 오르는 점액 자국 → 왕관 조각 → 출렁이는 땅 → 왕의 낙하
  o_bounce3: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player;
    fire(w, def, ctx);
    [0.22, 0.44, 0.66].forEach((t, i) => later(w, t + 0.02, () => { const g = gp(w, p.x, p.y + 2);
      if (st >= 2) { ev(w, 'Goo', { kind: 'gold', x: g.x, y: g.y, r: 18, seed: seed(w) + i, pop: 1.5, dur: 1.9 }); later(w, 1.5, () => area(w, g.x, g.y, 24, 0.3, ctx)); }
      if (st >= 4) { ev(w, 'Wobble', { x: g.x, y: g.y, r: 40 - i * 4, dur: 0.7 }); for (const e of w.enemiesNear(g.x, g.y, 44)) { hit(w, e, 0.3, ctx); stun(w, e, 0.4); } }
      if (st >= 3 && i === 2) { const used = new Set(); for (let k = 0; k < 5; k++) { const e = others(w, g.x, g.y, 110, used, 1)[0]; if (e) { used.add(e); if (used.size >= 3) used.clear(); fly(w, g.x, g.y - 8, e, 0.3, ctx, 'gold', { arc: 20 + k * 4, sp: 240 }); } } }
    }));
    if (st >= 5) later(w, 0.95, () => { const c = gp(w, p.x + p.aimX * 50, p.y + p.aimY * 50); const q = w.solid(c.x, c.y) ? { x: p.x, y: p.y } : c; p.invuln = Math.max(p.invuln, 0.8);
      ev(w, 'Fall', { kind: 'king', x: q.x, y: q.y, h: 120, ft: 0.55, dur: 1.4 }); later(w, 0.55, () => { if (!w.blocked(q.x, q.y, 5)) { p.x = q.x; p.y = q.y; } w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.07 });
        ev(w, 'Goo', { kind: 'gold', x: q.x, y: q.y + 2, r: 54, seed: seed(w), dur: 2 }); ev(w, 'Cracks', { kind: 'gold', x: q.x, y: q.y + 2, n: 8, len: 50, seed: seed(w), dur: 1.4 }); for (const e of w.enemiesNear(q.x, q.y, 70)) { hit(w, e, 2.4, ctx); stun(w, e, 0.6); } }); });
  }; } },

  // 되감기 발톱: 남는 바람 발톱 → 쓸려 오는 길 → 표식 자리 돌풍 → 세 번 되감기
  o_returnSlash: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, mx = p.x, my = p.y, a = aimA(w), cx = p.x + Math.cos(a) * 30, cy = p.y + Math.sin(a) * 30;
    fire(w, def, ctx);
    if (st >= 2) { ev(w, 'Claws', { kind: 'wind', x: cx, y: cy, ang: a + Math.PI / 2, stay: true, dur: 0.8 }); later(w, 0.5, () => area(w, cx, cy, 34, 0.25, ctx)); }
    later(w, 0.85, () => { const x1 = p.x, y1 = p.y;
      if (st >= 3) { ev(w, 'Streaks', { x: x1, y: y1 - 6, x2: mx, y2: my - 6, n: 1, dur: 0.6 }); for (const e of w.enemies) if (AT(e) && Math.hypot(e.x - (x1 + mx) / 2, e.y - (y1 + my) / 2) < 60) { pullTo(e, (x1 + mx) / 2, (y1 + my) / 2, 3); later(w, 0.1, () => hit(w, e, 0.3, ctx)); } }
      later(w, 0.08, () => { if (st >= 4) { ev(w, 'Gust', { x: mx, y: my, seed: seed(w), dur: 0.7 }); for (const e of w.enemiesNear(mx, my, 40)) { hit(w, e, 0.7, ctx); if (!e.def.boss) { const l = Math.hypot(e.x - mx, e.y - my) || 1; e.kbx += (e.x - mx) / l * 200; e.kby += (e.y - my) / l * 200; } } }
        if (st >= 5) for (let k = 0; k < 3; k++) later(w, 0.25 + k * 0.22, () => { const fx = mx + Math.cos(a) * 70, fy = my + Math.sin(a) * 70, A = k % 2 ? [fx, fy, mx, my] : [mx, my, fx, fy];
          ev(w, 'Streaks', { x: A[0], y: A[1] - 6, x2: A[2], y2: A[3] - 6, n: 3, dur: 0.5 }); hitSeg(w, A[0], A[1], A[2], A[3], 18, (e) => { hit(w, e, 0.75, ctx); ev(w, 'Claws', { kind: 'wind', id: e.id, x: e.x, y: e.y, ang: a + 1.2 + k, dur: 0.45 }); }); }); }); });
  }; } },

  // 등 뒤 꼬리 쓸기: 튀는 흙덩이 → 퍼 넘긴 적이 떨어지는 쿵 → 솟는 꼬리 가시 → 땅을 가르는 큰 꼬리
  o_rearSweep: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, a = aimA(w), back = a + Math.PI, tossed = [];
    hook(w, ctx, (e, op) => { if (op.mul >= 1) tossed.push(e); });
    fire(w, def, ctx);
    if (st >= 2) { const used = new Set(); for (let i = 0; i < 3; i++) { const q = { x: p.x + Math.cos(back + (i - 1) * 0.8) * 50, y: p.y + Math.sin(back + (i - 1) * 0.8) * 34 }; const e = others(w, q.x, q.y, 120, used, 1)[0]; ev(w, 'Dust', { kind: 'earth', x: q.x, y: q.y + 3, dur: 0.6 }); if (e) { used.add(e); fly(w, q.x, q.y - 2, e, 0.3, ctx, 'clod', { arc: 18 }); } } }
    if (st >= 3) later(w, 0.3, () => { for (const e of tossed.filter(AT).slice(0, 4)) { const g = gp(w, e.x, e.y + 2); ev(w, 'Dust', { kind: 'earth', x: g.x, y: g.y, big: true, dur: 0.8 }); ev(w, 'Cracks', { kind: 'earth', x: g.x, y: g.y, n: 3, len: 22, seed: seed(w) + e.id, dur: 0.9 }); area(w, g.x, g.y, 30, 0.5, ctx); stun(w, e, 0.4); } });
    if (st >= 4) { const pts = []; for (let i = 0; i < 5; i++) { const b = back + (i - 2) * 0.55, q = gp(w, p.x + Math.cos(b) * 56, p.y + Math.sin(b) * 40); if (!w.solid(q.x, q.y)) pts.push([q.x, q.y]); }
      ev(w, 'Spikes', { kind: 'bone', pts, at: 0.1, gap: 0.06, dur: 1.2 }); later(w, 0.25, () => { const s = new Set(); for (const [x, y] of pts) for (const e of w.enemiesNear(x, y, 18)) s.add(e); for (const e of s) hit(w, e, 0.4, ctx, ['bleed', 1]); }); }
    if (st >= 5) later(w, 0.55, () => { const x = p.x, y = p.y; ev(w, 'TailArc', { x, y, ang: back, r: 80, at: 0.35, seed: seed(w), dur: 1.5 });
      later(w, 0.35, () => { w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(x, y, 95)) { hit(w, e, 2.4, ctx); if (!e.def.boss) { const l = Math.hypot(e.x - x, e.y - y) || 1; e.kbx += (e.x - x) / l * 180; e.kby += (e.y - y) / l * 180; } } }); });
  }; } },

  // 뿔로 넘기기: 뿔에 찔린 상처 → 떨어진 자리의 금 → 다시 들이받기 → 솟는 돌뿔
  o_hornToss: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, t = front(w, ctx, 60); if (t) ctx.target = t; // 앞 적을 표적으로 (원래 동작은 50 안쪽만 본다)
    fire(w, def, ctx); if (!t) return;
    if (st >= 2 && AT(t)) { ev(w, 'Horn', { id: t.id, x: t.x, y: t.y, dur: 0.9 }); hit(w, t, 0.3, ctx, ['bleed', 3]); }
    later(w, 0.3, () => { if (!AT(t)) return; const g = gp(w, t.x, t.y + 2);
      if (st >= 3) { const a0 = seed(w); for (let i = 0; i < 3; i++) { const an = a0 + i * TAU / 3, pts = crackPath(w, g.x, g.y, an, 60); if (pts.length < 2) continue; ev(w, 'Link', { kind: 'earth', pts, dur: 1.2 }); const [x2, y2] = pts[pts.length - 1]; hitSeg(w, g.x, g.y, x2, y2, 8, (e) => { if (e !== t) hit(w, e, 0.6, ctx); }); } }
      if (st >= 4) later(w, 0.35, () => { if (!AT(t)) return; const dx = t.x - p.x, dy = t.y - p.y, l = Math.hypot(dx, dy) || 1; const ux = -dx / l, uy = -dy / l;
        ev(w, 'Ghost', { kind: 'horn', x: p.x, y: p.y, x2: t.x, y2: t.y, ft: 0.15, dur: 0.45 }); later(w, 0.15, () => { if (!AT(t)) return; hit(w, t, 0.6, ctx); ev(w, 'Horn', { id: t.id, x: t.x, y: t.y, dur: 0.6 }); w.handFling(t, -ux, -uy, { mul: 1 }, ctx, { wall: 0.6, bowl: 0.4 }); if (!t.def.boss) { t.kbx -= ux * 320; t.kby -= uy * 320; } }); });
      if (st >= 5) later(w, 0.75, () => { const c = w.handAim(ctx, 110), a = Math.atan2(c.y - p.y, c.x - p.x);
        ev(w, 'StoneHorns', { x: c.x, y: c.y, ang: a, at: 0.3, dur: 1.5 }); later(w, 0.3, () => { w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const e of w.enemiesNear(c.x, c.y, 46)) { hit(w, e, 2.4, ctx); stun(w, e, 0.8); } }); });
    }); }; } },

  // 차례로 솟는 돌기둥: 튀는 돌 조각 → 서 있다 무너지는 기둥 → 기둥을 잇는 금 → 겨눈 쪽으로 커지는 기둥 줄
  o_pillars: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, L = w.enemiesNear(p.x, p.y, 100).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 8), spots = [];
    fire(w, def, ctx);
    L.forEach((e, i) => later(w, 0.12 * (i + 1) + 0.02, () => { if (!AT(e)) return; const g = gp(w, e.x, e.y + 3); spots.push([g.x, g.y]);
      if (st >= 2) { const o = others(w, g.x, g.y, 90, new Set([e]), 2); o.forEach((q, k) => fly(w, g.x, g.y - 20, q, 0.3, ctx, 'rock', { arc: 14 + k * 6 })); }
      if (st >= 3) { ev(w, 'Pillar', { x: g.x, y: g.y, h: 30, stand: 1.5, seed: seed(w) + i, dur: 2.1 }); later(w, 1.5, () => area(w, g.x, g.y, 30, 0.5, ctx)); } }));
    if (st >= 4) later(w, 0.12 * L.length + 0.25, () => { if (spots.length < 2) return; const pts = spots.slice(); ev(w, 'Link', { kind: 'earth', pts, glow: true, dur: 1.2 });
      for (let i = 0; i < pts.length - 1; i++) hitSeg(w, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 8, (e) => hit(w, e, 0.4, ctx)); });
    if (st >= 5) later(w, 0.12 * L.length + 0.55, () => { const a = aimA(w); for (let i = 0; i < 5; i++) { const d = 30 + i * 26; if (w.solid(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d)) break; const q = gp(w, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d + 2);
      later(w, i * 0.1, () => { ev(w, 'Pillar', { x: q.x, y: q.y, h: 24 + i * 9, stand: 0.6, seed: seed(w) + i * 3, dur: 1.2 }); w.emit({ t: 'shake', v: 2 + i * 0.5 }); for (const e of w.enemiesNear(q.x, q.y, 22 + i * 2)) { hit(w, e, 2.0, ctx); stun(w, e, 0.5); } }); } });
  }; } },

  // 받아 넘기기: 껍질의 돌 조각 → 갈라지는 땅 → 막는 동안 맞받아 굳히기 → 바위 물결
  o_absorbWave: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player;
    fire(w, def, ctx); const g0 = p.origGuard;
    if (st >= 4 && g0) { w.handShield(0.1); let seen = g0.n; w.handLive({ dur: 1.2, tick: () => { if (g0.n <= seen) return; seen = g0.n; const o = w.nearestEnemy(60, false); if (o) { stun(w, o, 0.5); ev(w, 'Dust', { kind: 'earth', x: o.x, y: o.y + 3, dur: 0.5 }); hit(w, o, 0.3, ctx); } } }); }
    later(w, 1.22, () => { const a = aimA(w);
      if (st >= 2) { for (const e of others(w, p.x, p.y, 110, new Set(), 4)) fly(w, p.x + Math.cos(a) * 10, p.y - 6, e, 0.3, ctx, 'rock', { arc: 12, sp: 300 }); }
      if (st >= 3) for (let i = -1; i <= 1; i++) { const pts = crackPath(w, p.x + Math.cos(a) * 12, p.y + Math.sin(a) * 12 + 3, a + i * 0.45, 84); if (pts.length < 2) continue; ev(w, 'Link', { kind: 'earth', pts, glow: true, dur: 1.4 });
        const [x2, y2] = pts[pts.length - 1], x1 = pts[0][0], y1 = pts[0][1]; later(w, 1, () => { ev(w, 'Spikes', { kind: 'rock', pts: pts.filter((q, k) => k % 2), at: 0, gap: 0.03, dur: 0.8 }); hitSeg(w, x1, y1, x2, y2, 10, (e) => hit(w, e, 0.5, ctx)); }); }
      if (st >= 5) later(w, 0.2, () => { for (let i = 0; i < 6; i++) { const d = 24 + i * 22; if (w.solid(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d)) break; const q = gp(w, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d + 2);
        later(w, i * 0.07, () => { ev(w, 'Pillar', { x: q.x, y: q.y, h: 14 + i * 3, wide: 2.2, ang: a, stand: 0.3, seed: seed(w) + i, dur: 0.9 }); w.emit({ t: 'shake', v: 2 }); for (const e of w.enemiesNear(q.x, q.y, 28)) { if (e.odnWave === w.t) continue; hit(w, e, 0.6, ctx); if (!e.def.boss) { e.kbx += Math.cos(a) * 90; e.kby += Math.sin(a) * 90; } } }); } });
    }); }; } },

  // 사방 할퀴기: 벌어지는 땅 발톱 자국 → 찢긴 상처 → 피 웅덩이 → 하나로 모인 큰 발톱
  o_crossRake: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, a0 = aimA(w);
    hook(w, ctx, (e) => { if (st >= 3 && !e.odnTorn && (e.st.bleed?.n || e.st.bleed || 0) >= 3) { e.odnTorn = true; later(w, 2, () => { e.odnTorn = false; }); ev(w, 'Tear', { id: e.id, x: e.x, y: e.y, dur: 0.7 }); hit(w, e, 0.4, ctx); } });
    fire(w, def, ctx);
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((d, i) => later(w, 0.1 * i + 0.02, () => { const a = a0 + d, q = gp(w, p.x + Math.cos(a) * 34, p.y + Math.sin(a) * 26 + 2);
      if (st >= 2) { ev(w, 'Claws', { kind: 'earth', x: q.x, y: q.y, ang: a + Math.PI / 2, ground: true, dur: 1.4 }); later(w, 0.5, () => area(w, q.x, q.y, 26, 0.25, ctx, ['bleed', 1])); }
      if (st >= 4) { const z = gp(w, p.x + Math.cos(a) * 46, p.y + Math.sin(a) * 34 + 2); ev(w, 'Goo', { kind: 'blood', x: z.x, y: z.y, r: 20, seed: seed(w) + i, dur: 3 }); field(w, z.x, z.y, 20, 3, 0.12, ctx, { st: ['bleed', 1] }); } }));
    if (st >= 5) later(w, 0.55, () => { const t = w.nearestEnemy(90, false); if (!t) return; ev(w, 'BigClaw', { id: t.id, x: t.x, y: t.y, at: 0.3, dur: 1.0 });
      later(w, 0.3, () => { w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.06 }); hit(w, t, 2.6, ctx, ['bleed', 3]); area(w, t.x, t.y, 30, 0.6, ctx, null, t); }); });
  }; } },

  // 쪼개지는 바위: 끝에서 한 번 더 부서지는 조각 → 구덩이 → 조각 길의 금이 솟는다 → 쏟아지는 바위
  o_boulderSplit: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const c = w.handAim(ctx, 140);
    fire(w, def, ctx);
    later(w, 0.72, () => {
      if (st >= 3) { ev(w, 'Crater', { x: c.x, y: c.y + 2, r: 30, seed: seed(w), dur: 2.4 }); for (const e of w.enemiesNear(c.x, c.y, 40)) { hit(w, e, 0.3, ctx); stun(w, e, 1); } }
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, L = w.rayLen(c.x, c.y, a, 90), x2 = c.x + Math.cos(a) * L, y2 = c.y + Math.sin(a) * L;
        if (st >= 2) later(w, L / 160, () => { const g = gp(w, x2, y2); ev(w, 'Dust', { kind: 'earth', x: g.x, y: g.y, dur: 0.6 }); ev(w, 'Spikes', { kind: 'rock', pts: [[g.x, g.y]], at: 0, gap: 0, small: true, dur: 0.6 }); area(w, g.x, g.y, 22, 0.2, ctx); });
        if (st >= 4) { const pts = crackPath(w, c.x, c.y + 2, a, L, 14); if (pts.length >= 2) { later(w, 0.2, () => ev(w, 'Link', { kind: 'earth', pts, dur: 2.6 })); later(w, 2, () => { ev(w, 'Spikes', { kind: 'rock', pts: pts.slice(1), at: 0, gap: 0.04, dur: 0.9 }); const [ex, ey] = pts[pts.length - 1]; hitSeg(w, c.x, c.y, ex, ey, 10, (e) => hit(w, e, 0.4, ctx)); }); } } }
    });
    if (st >= 5) for (let i = 0; i < 3; i++) later(w, 1.0 + i * 0.35, () => { const a = seed(w) + i * 2.1, q = gp(w, c.x + Math.cos(a) * 46, c.y + Math.sin(a) * 32); if (w.solid(q.x, q.y)) return;
      ev(w, 'Fall', { kind: 'rock', x: q.x, y: q.y, h: 130, ft: 0.4, dur: 1.2 }); later(w, 0.4, () => { w.emit({ t: 'shake', v: 4 }); ev(w, 'Crater', { x: q.x, y: q.y + 2, r: 22, seed: seed(w) + i, dur: 2 }); for (const e of w.enemiesNear(q.x, q.y, 36)) hit(w, e, 1.2, ctx);
        for (let k = 0; k < 3; k++) { const e = others(w, q.x, q.y, 90, new Set(), 3)[k]; if (e) fly(w, q.x, q.y - 6, e, 0.2, ctx, 'rock', { arc: 16 }); } }); });
  }; } },
};
