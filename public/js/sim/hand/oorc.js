// 오크 독창 스킬 핵 단계 (손으로 · 스킬마다 그 스킬답게 · 단계는 진화해도 된다)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · 그림은 render/hand/oorcfx.js (사건 이름은 모두 oor…)
// 재료: 흙 · 바위 · 갈라진 땅 · 쇠사슬 · 쇠붙이(볼트 · 톱니 · 모루 · 피스톤) · 증기 · 이끼 · 칼 · 금화
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const pick = (w, ctx, r) => (AT(ctx.target) && Math.hypot(ctx.target.x - w.player.x, ctx.target.y - w.player.y) < r + 30 ? ctx.target : w.nearestEnemy(r, false));
const pullTo = (e, x, y, cap = 260, k = 6) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const knock = (e, x, y, f) => { if (!AT(e) || e.def.boss || e.def.elite) return; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * f; e.kby += dy / l * f; };
const area = (w, x, y, r, mul, ctx, fn) => { for (const e of w.enemiesNear(x, y, r)) { w.skillHit(e, H(mul), ctx); fn?.(e); } };
const sd = (w) => (w.t * 7.3) % 9;
function shoot(w, x, y, ang, sp, range, hand, hit, o = {}) {
  const pr = { owner: 'p', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: range / sp, maxLife: range / sp, dmg: 0, type: 'phys', pierce: o.pierce || 0, hit: new Set(), splash: 0,
    color: '#d8dce8', kind: 'skill', skind: 'knife', rot: ang, fast: 1, straight: true, skillHit: hit, hand };
  w.projs.push(pr); return pr;
}
// 바위가 포물선으로 떨어진다 (그림은 오크의 rockArc)
function rockFall(w, x, y, x2, y2, ft, r, mul, ctx, big) { w.emit({ t: 'fin', s: 'rockArc', pal: 'earth', x, y, x2, y2, ft, big, dur: ft + 0.6 }); w.cpLater(ft, () => area(w, x2, y2, r, mul, ctx)); }
// 플레이어를 (x, y) 로 dur 동안 옮긴다 (벽이면 멈춘다)
function moveP(w, x, y, dur) { const p = w.player, x0 = p.x, y0 = p.y; p.invuln = Math.max(p.invuln || 0, dur + 0.05);
  w.handLive({ dur, tick: (h) => { const k = Math.min(1, h.age / dur), nx = x0 + (x - x0) * k, ny = y0 + (y - y0) * k; if (w.blocked(nx, ny, 5)) return false; p.x = nx; p.y = ny; } }); }

export const HAND_OORC = {
  // 걷어차 굴리기: 파인 고랑 → 볼링 핀 → 멈춘 자리 바위 파편 → 바위에 싸여 끝까지 굴러간다
  o_bowling: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, t = pick(w, ctx, 120), tx = t?.x, ty = t?.y; fire(w, def, ctx); if (!t) return;
    const a = Math.atan2(ty - p.y, tx - p.x), L = w.rayLen(tx, ty, a, 130), x2 = tx + Math.cos(a) * L, y2 = ty + Math.sin(a) * L;
    w.emit({ t: 'fin', s: 'oorFurrow', x: tx, y: ty, x2, y2, at: 0.45, burst: st >= 2, dur: 1.6 });
    if (st >= 2) w.cpLater(0.45, () => hitSeg(w, tx, ty, x2, y2, 14, (e) => w.skillHit(e, H(0.3), ctx)));
    if (st >= 3) w.cpLater(0.2, () => { let n = 0; hitSeg(w, tx, ty, x2, y2, 22, (e) => { if (e === t || n >= 4) return; n++;
      const s = -(e.x - tx) * Math.sin(a) + (e.y - ty) * Math.cos(a) >= 0 ? 1 : -1, nx = -Math.sin(a) * s, ny = Math.cos(a) * s;
      w.emit({ t: 'fin', s: 'oorBonk', id: e.id, x: e.x, y: e.y, a: Math.atan2(ny, nx), dur: 0.5 }); w.skillHit(e, H(0.4), ctx); if (!e.def.boss && !e.def.elite) { e.kbx += nx * 220; e.kby += ny * 220; }
      for (const o of w.enemiesNear(e.x + nx * 18, e.y + ny * 18, 20)) if (o !== e && o !== t) w.skillHit(o, H(0.25), ctx); }); });
    if (st >= 4) w.cpLater(0.42, () => { w.emit({ t: 'shake', v: 3 }); for (let i = 0; i < 4; i++) { const b = a + (i - 1.5) * 0.38, g = w.groundPoint(x2 - Math.cos(a) * 60 + Math.cos(b) * 70, y2 - Math.sin(a) * 60 + Math.sin(b) * 50); rockFall(w, x2, y2 - 6, g.x, g.y, 0.3, 18, 0.45, ctx, false); } });
    if (st >= 5) { const D = w.rayLen(tx, ty, a, 220), id = Math.random(), hit = new Set(), sp = 340;
      w.emit({ t: 'fin', s: 'oorBoulder', oid: id, x: tx, y: ty, a, len: D, sp, dur: D / sp + 0.9 });
      w.handLive({ dur: D / sp, tick: (h) => { const d = h.age * sp, x = tx + Math.cos(a) * d, y = ty + Math.sin(a) * d; for (const e of w.enemiesNear(x, y, 20)) if (!hit.has(e)) { hit.add(e); w.skillHit(e, H(1), ctx); knock(e, x, y, 160); } } });
      w.cpLater(D / sp, () => { const x = tx + Math.cos(a) * D, y = ty + Math.sin(a) * D; w.emit({ t: 'fin', s: 'bigSlam', pal: 'earth', x, y, r: 50, seed: sd(w), dur: 0.9 }); w.emit({ t: 'shake', v: 6 }); area(w, x, y, 50, 1.2, ctx); }); }
  }; } },

  // 약탈 돌격: 짓밟은 길 → 갈고리 사슬로 끌고 간다 → 되돌아 한 번 더 → 금화 소나기
  o_plunder: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x1 = p.x, y1 = p.y, a = Math.atan2(p.aimY, p.aimX); fire(w, def, ctx);
    w.cpLater(0.23, () => { const x2 = p.x, y2 = p.y, len = Math.hypot(x2 - x1, y2 - y1); if (len < 8) return;
      if (st >= 2) { w.emit({ t: 'fin', s: 'dirtTrail', pal: 'earth', x: x1, y: y1, a, len, dur: 1.4 }); hitSeg(w, x1, y1, x2, y2, 18, (e) => w.skillHit(e, H(0.3), ctx)); }
      if (st >= 3) { const L = w.enemies.filter((e) => AT(e) && Math.hypot(e.x - x2, e.y - y2) < 130).sort((m, n) => Math.hypot(m.x - x2, m.y - y2) - Math.hypot(n.x - x2, n.y - y2)).slice(0, 3);
        for (const e of L) { w.emit({ t: 'fin', s: 'oorHook', id: e.id, x: x2, y: y2, x2: e.x, y2: e.y, dur: 0.6 }); w.cpLater(0.15, () => { if (!AT(e)) return; pullTo(e, x2 - Math.cos(a) * 20, y2 - Math.sin(a) * 20); w.skillHit(e, H(0.4), ctx); }); } }
      if (st >= 4) w.cpLater(0.3, () => { const bx = p.x, by = p.y; w.emit({ t: 'danceDash', x1: bx, y1: by, x2: x1, y2: y1 }); w.emit({ t: 'fin', s: 'dirtTrail', pal: 'earth', x: bx, y: by, a: a + Math.PI, len, dur: 1.2 }); moveP(w, x1, y1, 0.18);
        w.cpLater(0.1, () => hitSeg(w, bx, by, x1, y1, 18, (e) => w.skillHit(e, H(0.7), ctx))); });
      if (st >= 5) w.cpLater(0.55, () => { let got = 0; for (let i = 0; i < 8; i++) { const k = (i + 0.5) / 8, g = w.groundPoint(x1 + (x2 - x1) * k + (Math.random() - 0.5) * 26, y1 + (y2 - y1) * k + (Math.random() - 0.5) * 18), at = i * 0.07;
        w.emit({ t: 'fin', s: 'oorCoin', x: g.x, y: g.y, at, seed: i, dur: at + 0.9 });
        w.cpLater(at + 0.3, () => { for (const e of w.enemiesNear(g.x, g.y, 18)) { w.skillHit(e, H(0.25), ctx); if (got < 10) { got++; w.addRes(4); } } }); } });
    });
  }; } },

  // 압력 배출: 끓는 물방울 → 튀는 볼트 → 고이는 김 → 길게 뿜는 증기 줄기
  o_steamVent: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player; fire(w, def, ctx);
    const A = () => Math.atan2(p.aimY, p.aimX);
    if (st >= 2) for (let i = 0; i < 6; i++) w.cpLater(0.82 + i * 0.1, () => { const a = A() + (Math.random() - 0.5) * 0.9, d = 40 + Math.random() * 50, g = w.groundPoint(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d);
      w.emit({ t: 'fin', s: 'oorDroplet', x: p.x + Math.cos(a) * 8, y: p.y - 8, x2: g.x, y2: g.y, ft: 0.28, dur: 1.4 });
      w.cpLater(0.28, () => area(w, g.x, g.y, 14, 0.12, ctx, (e) => w.applyStatus(e, 'burn', 1))); });
    if (st >= 3) for (const t0 of [0.85, 1.05, 1.25]) w.cpLater(t0, () => { const e = nearest(w, p.x, p.y, 140), a = e ? Math.atan2(e.y - p.y, e.x - p.x) : A();
      w.emit({ t: 'fin', s: 'oorPop', x: p.x, y: p.y - 10, dur: 0.3 }); shoot(w, p.x, p.y - 8, a, 380, 150, 'oorBolt', (q) => w.skillHit(q, H(0.3), ctx)); });
    if (st >= 4) w.cpLater(1.4, () => { const a = A(), g = w.groundPoint(p.x + Math.cos(a) * 55, p.y + Math.sin(a) * 55), T = 3;
      w.emit({ t: 'fin', s: 'oorSteamCloud', x: g.x, y: g.y, r: 44, dur: T });
      let cd = 0; w.handLive({ dur: T, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; area(w, g.x, g.y, 44, 0.15, ctx, (e) => w.applyStatus(e, 'burn', 1)); } }); });
    if (st >= 5) w.cpLater(1.5, () => { const a = A(), len = w.rayLen(p.x, p.y, a, 170), x0 = p.x, y0 = p.y, x2 = x0 + Math.cos(a) * len, y2 = y0 + Math.sin(a) * len;
      w.emit({ t: 'fin', s: 'oorJet', x: x0, y: y0 - 6, x2, y2: y2 - 6, dur: 1.1 }); w.emit({ t: 'shake', v: 4 });
      for (let k = 0; k < 4; k++) w.cpLater(0.08 + k * 0.2, () => hitSeg(w, x0, y0, x2, y2, 18, (e) => { w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'burn', 1); knock(e, x0, y0, 60); })); });
  }; } },

  // 고쳐 놓는 손: 렌치 휘두르기 → 튀는 리벳 → 덧댄 쇠판 → 땅에서 솟아 갈아 대는 톱니바퀴
  o_repair: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player; fire(w, def, ctx);
    if (st >= 2) for (const t0 of [0.5, 1.5, 2.5]) w.cpLater(t0, () => { w.emit({ t: 'fin', s: 'oorWrench', x: p.x, y: p.y, face: p.aimX >= 0 ? 1 : -1, dur: 0.4 }); area(w, p.x, p.y, 46, 0.25, ctx); });
    if (st >= 3) w.cpLater(3, () => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; shoot(w, p.x, p.y - 6, a, 340, 110, 'oorRivet', (q) => w.skillHit(q, H(0.3), ctx)); } });
    if (st >= 4) w.cpLater(3, () => { w.handShield(0.08); w.emit({ t: 'fin', s: 'oorPlates', dur: 4 }); });
    if (st >= 5) w.cpLater(3.05, () => { const e = nearest(w, p.x, p.y, 140), g = e ? w.groundPoint(e.x, e.y) : w.groundPoint(p.x + p.aimX * 60, p.y + p.aimY * 60);
      w.emit({ t: 'fin', s: 'oorGear', x: g.x, y: g.y, dur: 1.7 }); w.emit({ t: 'shake', v: 4 });
      let tk = 0.2; w.handLive({ dur: 1.4, tick: () => { if ((tk -= 1 / 60) > 0) return; tk = 0.15; area(w, g.x, g.y, 30, 0.3, ctx, (q) => { q.st.slowZ = Math.max(q.st.slowZ || 0, 0.3); }); } }); });
  }; } },

  // 증기 발사 내려찍기: 떨어지는 증기 덩이 → 녹은 쇳물 자국 → 한 번 더 튀어 찍기 → 증기 피스톤 셋
  o_launchSlam: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x0 = p.x, y0 = p.y, c = w.handAim(ctx, 160); fire(w, def, ctx);
    if (st >= 2) for (let i = 1; i <= 3; i++) { const k = i / 4, g = w.groundPoint(x0 + (c.x - x0) * k, y0 + (c.y - y0) * k), at = 0.6 * k;
      w.emit({ t: 'fin', s: 'oorSteamDrop', x: g.x, y: g.y, h: Math.sin(Math.PI * k) * 60 + 10, at, dur: at + 1 }); w.cpLater(at + 0.2, () => area(w, g.x, g.y, 22, 0.25, ctx)); }
    if (st >= 3) w.cpLater(0.62, () => { const T = 3; w.emit({ t: 'fin', s: 'oorSlag', x: p.x, y: p.y, r: 36, dur: T }); let cd = 0;
      const gx = p.x, gy = p.y; w.handLive({ dur: T, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; area(w, gx, gy, 36, 0.15, ctx, (e) => w.applyStatus(e, 'burn', 1)); } }); });
    if (st >= 5) w.cpLater(0.75, () => { const e0 = nearest(w, p.x, p.y, 80), cx = p.x, cy = p.y;
      const pts = [0, 1, 2].map((i) => (i === 0 && e0 ? { x: e0.x, y: e0.y } : w.groundPoint(cx + Math.cos(i * TAU / 3 + 0.5) * 44, cy + Math.sin(i * TAU / 3 + 0.5) * 30)));
      pts.forEach((q, i) => { const at = 0.12 + i * 0.16; w.emit({ t: 'fin', s: 'oorPiston', x: q.x, y: q.y, at, dur: at + 0.9 }); w.cpLater(at, () => { w.emit({ t: 'shake', v: 4 }); area(w, q.x, q.y, 30, 1, ctx, (e) => w.applyStatus(e, 'burn', 1)); }); }); });
    if (st >= 4) w.cpLater(st >= 5 ? 1.35 : 1.0, () => { const e = nearest(w, p.x, p.y, 90), a = e ? Math.atan2(e.y - p.y, e.x - p.x) : Math.atan2(p.aimY, p.aimX), d = e ? Math.min(50, Math.hypot(e.x - p.x, e.y - p.y)) : 40;
      const g = w.groundPoint(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d); w.emit({ t: 'fin', s: 'hopArc', pal: 'earth', x: p.x, y: p.y, x2: g.x, y2: g.y, dur: 0.3 }); moveP(w, g.x, g.y, 0.2);
      w.cpLater(0.2, () => { w.emit({ t: 'fin', s: 'bigSlam', pal: 'earth', x: p.x, y: p.y, r: 50, seed: sd(w), dur: 0.8 }); w.emit({ t: 'shake', v: 6 }); area(w, p.x, p.y, 50, 1, ctx); }); });
  }; } },

  // 이끼 가면의 외침: 포자 → 이어지는 이끼 줄 → 발밑 버섯 → 땅에서 솟는 숲의 탈
  o_mossMask: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, L = w.enemiesNear(p.x, p.y, 110).filter(AT); fire(w, def, ctx);
    if (st >= 2) for (const t0 of [1, 2, 3]) w.cpLater(t0, () => { for (const e of L) if (AT(e)) { w.emit({ t: 'fin', s: 'oorSpore', id: e.id, x: e.x, y: e.y, dur: 0.8 }); area(w, e.x, e.y, 22, 0.15, ctx); } });
    if (st >= 3 && L.length > 1) w.cpLater(3.6, () => { const S = L.filter(AT).sort((m, n) => Math.atan2(m.y - p.y, m.x - p.x) - Math.atan2(n.y - p.y, n.x - p.x)); if (S.length < 2) return;
      w.emit({ t: 'fin', s: 'oorMossLine', ids: S.map((e) => e.id), pts: S.map((e) => [e.x, e.y]), dur: 1 }); const hit = new Set();
      w.cpLater(0.4, () => { for (let i = 0; i < S.length - 1; i++) hitSeg(w, S[i].x, S[i].y, S[i + 1].x, S[i + 1].y, 10, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(0.4), ctx); }); }); });
    if (st >= 4) w.cpLater(4, () => { for (const e of L) if (AT(e)) { const g = w.groundPoint(e.x, e.y); w.emit({ t: 'fin', s: 'oorShroom', x: g.x, y: g.y, at: 0.4, dur: 1 }); w.cpLater(0.4, () => area(w, g.x, g.y, 22, 0.5, ctx, (q) => w.applyStatus(q, 'poison', 1))); } });
    if (st >= 5) w.cpLater(4.5, () => { const x = p.x, y = p.y; w.emit({ t: 'fin', s: 'oorMask', x, y, at: 0.55, dur: 2 }); w.emit({ t: 'fin', s: 'oorMossWave', x, y, r: 130, at: 0.55, dur: 1.9 });
      w.cpLater(0.55, () => { w.emit({ t: 'shake', v: 5 }); area(w, x, y, 130, 1.6, ctx, (e) => { e.rooted = Math.max(e.rooted || 0, 1.5); }); }); });
  }; } },

  // 모여라 외침: 끌려온 고랑 → 전쟁 깃발 → 쇠 갈고리 → 뛰어올라 두 주먹으로 짓찧기
  o_rallyPull: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x = p.x, y = p.y, L = w.enemiesNear(x, y, 150).filter(AT).map((e) => ({ e, x: e.x, y: e.y })); fire(w, def, ctx);
    if (st >= 2) for (const q of L) { const d = Math.hypot(q.x - x, q.y - y); if (d < 30) continue; const a = Math.atan2(y - q.y, x - q.x);
      w.emit({ t: 'fin', s: 'dirtTrail', pal: 'earth', x: q.x, y: q.y, a, len: d - 20, dur: 1.3 }); w.cpLater(0.5, () => hitSeg(w, q.x, q.y, x, y, 10, (e) => { if (e === q.e) w.skillHit(e, H(0.25), ctx); })); }
    if (st >= 3) { const g = w.groundPoint(x - (p.aimX >= 0 ? 6 : -6), y + 2); w.emit({ t: 'fin', s: 'oorBanner', x: g.x, y: g.y, dur: 3 }); w.cpLater(0.8, () => { w.emit({ t: 'fin', s: 'stomp', pal: 'earth', x: g.x, y: g.y, r: 60, dur: 0.6 }); area(w, g.x, g.y, 60, 0.5, ctx); }); }
    if (st >= 4) L.slice().sort((m, n) => Math.hypot(n.x - x, n.y - y) - Math.hypot(m.x - x, m.y - y)).slice(0, 3).forEach((q) => {
      w.emit({ t: 'fin', s: 'oorHook', id: q.e.id, x, y, x2: q.x, y2: q.y, dur: 0.6 }); w.cpLater(0.15, () => { if (!AT(q.e)) return; pullTo(q.e, x, y); w.skillHit(q.e, H(0.4), ctx); }); });
    if (st >= 5) w.cpLater(1.1, () => { w.emit({ t: 'fin', s: 'oorFistSlam', x: p.x, y: p.y, at: 0.3, r: 70, seed: sd(w), dur: 1.4 }); p.invuln = Math.max(p.invuln || 0, 0.35);
      w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.06 }); area(w, p.x, p.y, 70, 2, ctx, (e) => w.stunE(e, stunK(e, 1))); }); });
  }; } },

  // 네 갈래 금: 금 끝에서 튀는 돌 → 금 사이 땅이 들린다 → 금 끝이 두 갈래로 → 별 모양으로 무너지는 땅
  o_crackStar: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x = p.x, y = p.y, ang = Math.atan2(p.aimY, p.aimX); fire(w, def, ctx);
    const ends = [0, 1, 2, 3].map((d) => { const a = ang + d * Math.PI / 2, L = w.rayLen(x, y, a, 100); return { a, x: x + Math.cos(a) * L, y: y + Math.sin(a) * L }; });
    if (st >= 2) w.cpLater(0.33, () => { for (const q of ends) { const g = w.groundPoint(q.x + Math.cos(q.a) * 30, q.y + Math.sin(q.a) * 30); rockFall(w, q.x, q.y - 4, g.x, g.y, 0.28, 18, 0.3, ctx); } });
    if (st >= 3) w.cpLater(0.4, () => { for (const q of ends) w.emit({ t: 'fin', s: 'oorWedge', x, y, a: q.a + Math.PI / 4, r: 60, seed: q.a, dur: 1.2 }); w.emit({ t: 'shake', v: 3 }); area(w, x, y, 70, 0.3, ctx); });
    if (st >= 4) w.cpLater(0.36, () => { const hit = new Set(); for (const q of ends) for (const s of [-0.55, 0.55]) { const b = q.a + s, L = w.rayLen(q.x, q.y, b, 50);
      w.emit({ t: 'fin', s: 'groundCrack', pal: 'earth', x: q.x, y: q.y, a: b, len: L, seed: q.a + s * 3, wide: 1, dur: 1.4 });
      hitSeg(w, q.x, q.y, q.x + Math.cos(b) * L, q.y + Math.sin(b) * L * 0.7, 10, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(0.4), ctx); }); } });
    if (st >= 5) w.cpLater(0.85, () => { w.emit({ t: 'fin', s: 'oorStarPit', x, y, r: 72, a: ang, seed: sd(w), dur: 1.8 }); w.emit({ t: 'shake', v: 8 });
      area(w, x, y, 72, 2.2, ctx, (e) => { pullTo(e, x, y, 140, 3); w.stunE(e, stunK(e, 0.8)); }); });
  }; } },

  // 작살 타고 날기: 미늘 → 남은 밧줄이 채찍처럼 → 두 번째 작살로 끌어오기 → 작살을 축으로 한 바퀴 휩쓸기
  o_grapple: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, x1 = p.x, y1 = p.y, ang = Math.atan2(p.aimY, p.aimX), L = w.rayLen(x1, y1, ang, 140), ex = x1 + Math.cos(ang) * L, ey = y1 + Math.sin(ang) * L; fire(w, def, ctx);
    if (st >= 2) w.cpLater(0.05, () => { w.emit({ t: 'fin', s: 'oorBarb', x: ex, y: ey, a: ang, dur: 0.5 }); area(w, ex, ey, 22, 0.3, ctx, (e) => w.applyStatus(e, 'bleed', 2)); });
    if (st >= 3) w.cpLater(0.3, () => { w.emit({ t: 'fin', s: 'oorRopeWhip', x: x1, y: y1 - 4, x2: ex, y2: ey - 4, dur: 0.5 }); w.cpLater(0.14, () => hitSeg(w, x1, y1, ex, ey, 16, (e) => w.skillHit(e, H(0.5), ctx))); });
    if (st >= 4) w.cpLater(0.45, () => { const e = nearest(w, p.x, p.y, 150); if (!e) return; w.emit({ t: 'fin', s: 'oorHook', id: e.id, x: p.x, y: p.y, x2: e.x, y2: e.y, dur: 0.6 });
      w.cpLater(0.15, () => { if (!AT(e)) return; pullTo(e, p.x, p.y); w.skillHit(e, H(0.7), ctx); }); });
    if (st >= 5) w.cpLater(0.75, () => { const ax = ex, ay = ey, R = 46, a0 = Math.atan2(p.y - ay, p.x - ax) || Math.PI, T = 0.45, hit = new Set();
      w.emit({ t: 'fin', s: 'oorSwing', x: ax, y: ay, r: R, a0, T, dur: T + 0.6 }); p.invuln = Math.max(p.invuln || 0, T + 0.05);
      w.handLive({ dur: T, tick: (h) => { const b = a0 + TAU * h.age / T, x = ax + Math.cos(b) * R, y = ay + Math.sin(b) * R * 0.7; if (!w.blocked(x, y, 5)) { p.x = x; p.y = y; }
        for (const e of w.enemiesNear(x, y, 24)) if (!hit.has(e)) { hit.add(e); w.skillHit(e, H(1.8), ctx); knock(e, ax, ay, 150); } } });
      w.cpLater(T, () => { w.emit({ t: 'fin', s: 'stomp', pal: 'metal', x: ax, y: ay, r: 40, dur: 0.6 }); area(w, ax, ay, 40, 0.8, ctx); }); });
  }; } },

  // 부채 뿌리기: 박히는 칼 → 멈춘 자리에 꽂힌다 → 되돌아 뿌리기 → 꽂힌 칼이 모두 일어나 날아간다
  o_sweepKnives: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, planted = [];
    const sweep = (from, to, mul, t0) => { for (let i = 0; i < 7; i++) w.cpLater(t0 + 0.05 * i, () => { const a = Math.atan2(p.aimY, p.aimX) + from + (to - from) * i / 6, mz = w.muzzle(a);
      const pr = shoot(w, mz.x, mz.y, a, 330, 170, 'oorKnife', (e) => { w.skillHit(e, H(mul), ctx);
        if (st >= 2) { w.emit({ t: 'fin', s: 'oorStuck', id: e.id, x: e.x, y: e.y, a, dur: 1.1 }); w.cpLater(1, () => { if (!AT(e)) return; w.skillHit(e, H(0.2), ctx); w.applyStatus(e, 'bleed', 1); }); } });
      if (st >= 3) pr.onEnd = (q) => { const g = w.groundPoint(q.x, q.y + 4), k = { x: g.x, y: g.y, a, used: false, oid: Math.random() }; planted.push(k);
        w.emit({ t: 'fin', s: 'oorPlanted', oid: k.oid, x: g.x, y: g.y, a, dur: st >= 5 ? Math.max(0.3, 1.72 - (w.t - T0)) : 2.5 });
        w.handLive({ dur: 2.5, tick: () => { if (k.used) return false; const e = w.enemiesNear(g.x, g.y, 12)[0]; if (e) { k.used = true; w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 1); return false; } } }); };
      if (i === 3) w.emit({ t: 'ofx', s: 'slash', x: p.x, y: p.y, r: 20, ang: a, spread: 1.6, pal: 'metal', dur: 0.3 }); }); };
    const T0 = w.t; sweep(-0.6, 0.6, 0.35, 0);
    if (st >= 4) sweep(0.6, -0.6, 0.2, 0.45);
    if (st >= 5) w.cpLater(1.7, () => { const L = planted.filter((k) => !k.used); w.emit({ t: 'shake', v: 3 });
      L.forEach((k, i) => { k.used = true; const e = nearest(w, k.x, k.y, 170); const a = e ? Math.atan2(e.y - k.y, e.x - k.x) : k.a;
        w.cpLater(i * 0.03, () => shoot(w, k.x, k.y - 4, a, 420, 180, 'oorKnife', (q) => { w.skillHit(q, H(0.45), ctx); w.applyStatus(q, 'bleed', 1); })); }); });
  }; } },

  // 세 걸음 망치: 쇳소리 땅 물결 → 발자국 금 → 네 번째 걸음 → 하늘에서 떨어지는 모루
  o_hammerSteps: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player; fire(w, def, ctx);
    for (let i = 0; i < 3; i++) w.cpLater(0.28 * i + 0.02, () => { const a = Math.atan2(p.aimY, p.aimX), cx = p.x + p.aimX * 26, cy = p.y + p.aimY * 26;
      if (st >= 2) { const L = w.rayLen(cx, cy, a, 50); w.emit({ t: 'fin', s: 'oorRipple', x: cx, y: cy, a, len: L, dur: 0.6 }); w.cpLater(0.1, () => hitSeg(w, cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L, 12, (e) => w.skillHit(e, H(0.2), ctx))); }
      if (st >= 3) { const g = w.groundPoint(cx, cy); w.emit({ t: 'fin', s: 'oorPrint', x: g.x, y: g.y, at: 0.6, seed: i + sd(w), dur: 1.3 }); w.cpLater(0.6, () => area(w, g.x, g.y, 22, 0.25, ctx)); } });
    if (st >= 4) w.cpLater(0.9, () => { const g = w.groundPoint(p.x + p.aimX * 30, p.y + p.aimY * 30); w.emit({ t: 'fin', s: 'hopArc', pal: 'earth', x: p.x, y: p.y, x2: g.x, y2: g.y, dur: 0.3 }); moveP(w, g.x, g.y, 0.18);
      w.cpLater(0.18, () => { const cx = p.x + p.aimX * 22, cy = p.y + p.aimY * 22; w.emit({ t: 'fin', s: 'bigSlam', pal: 'earth', x: cx, y: cy, r: 40, seed: sd(w), dur: 0.8 }); w.emit({ t: 'shake', v: 6 }); area(w, cx, cy, 40, 1.5, ctx, (e) => w.stunE(e, stunK(e, 1))); }); });
    if (st >= 5) w.cpLater(1.3, () => { const e = nearest(w, p.x + p.aimX * 40, p.y + p.aimY * 40, 80), g = e ? w.groundPoint(e.x, e.y) : w.groundPoint(p.x + p.aimX * 40, p.y + p.aimY * 40);
      w.emit({ t: 'fin', s: 'oorAnvil', x: g.x, y: g.y, at: 0.45, dur: 1.6 }); w.cpLater(0.45, () => { w.emit({ t: 'shake', v: 9 }); w.emit({ t: 'hitstop', v: 0.07 }); area(w, g.x, g.y, 44, 2.5, ctx, (q) => w.stunE(q, stunK(q, 0.8))); }); });
  }; } },

  // 땅판 뒤집기: 판에서 쏟아지는 흙 → 굴러떨어지는 바위 → 양옆 판 둘 더 → 내 앞에서부터 도미노처럼 뒤집히는 판
  o_liftSlab: { cast(w, ctx, def, opt, st) { ctx.handFire = () => {
    const p = w.player, c = w.handAim(ctx, 120), a = Math.atan2(c.y - p.y, c.x - p.x) || 0; fire(w, def, ctx);
    if (st >= 2) { w.emit({ t: 'fin', s: 'oorDirtRain', x: c.x, y: c.y, r: 50, dur: 0.8 }); w.cpLater(0.4, () => area(w, c.x, c.y, 60, 0.2, ctx)); }
    if (st >= 3) w.cpLater(0.5, () => { for (let i = 0; i < 3; i++) { const b = a + (i - 1) * 1.6 + Math.PI * (i === 1 ? 0 : 0), g = w.groundPoint(c.x + Math.cos(b) * 48, c.y + Math.sin(b) * 34); rockFall(w, c.x, c.y - 14, g.x, g.y, 0.3, 16, 0.3, ctx, true); } });
    if (st >= 4) for (const s of [-1, 1]) { const g = w.groundPoint(c.x - Math.sin(a) * 55 * s, c.y + Math.cos(a) * 40 * s); w.emit({ t: 'fin', s: 'oorSlab', x: g.x, y: g.y, a: a + s * 1.2, at: 0.8, w: 36, dur: 1.6 });
      w.cpLater(1.1, () => area(w, g.x, g.y, 40, 0.8, ctx)); }
    if (st >= 5) w.cpLater(1.0, () => { for (let i = 0; i < 5; i++) { const g = w.groundPoint(c.x - Math.cos(a) * (80 - i * 36), c.y - Math.sin(a) * (80 - i * 36)), at = i * 0.12;
      w.emit({ t: 'fin', s: 'oorSlab', x: g.x, y: g.y, a, at: at + 0.22, w: 26, flip: 1, dur: at + 1.3 });
      w.cpLater(at + 0.22, () => { w.emit({ t: 'shake', v: 3 }); area(w, g.x, g.y, 26, 0.9, ctx, (e) => knock(e, g.x - Math.cos(a) * 20, g.y - Math.sin(a) * 20, 90)); }); } });
  }; } },
};
