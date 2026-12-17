// 각인 스킬 (몬스터 부산물 각인 · 무기 부여) 핵 단계 (손으로 · 2026-12-18) — 형식은 sim/handstage.js 의 HAND_RUN
// 그림은 render/hand/engrfx.js (사건 { t: 'fin', s: 'eng…' }) · 날아가는 것은 출발점 (x, y) 과 도착점 (x2, y2) 을 따로 넘긴다
// 재료: 늪 거품 · 독김 · 진흙 손 · 녹은 땅 · 불똥 · 성에 · 얼음 결정 · 소리결 · 깃발 · 혼령 병사 · 핏줄 · 피의 창 · 그림자 분신 · 거울판 · 유령 낫 · 혼 · 번개 줄기
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const rr = (w, i) => { const v = Math.sin(w.t * 13.17 + i * 7.31) * 43758.5453; return v - Math.floor(v); };
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const emit = (w, s, o) => w.emit({ t: 'fin', s, ...o });
let OID = 1;
// 겨눈 자리 (aoe · zone 의 at: 'aim' 과 같게)
function aimC(w, ctx, r = 200) {
  let c = ctx.auto && ctx.point ? { ...ctx.point } : w.aimPoint(r);
  if (ctx.auto && AT(ctx.target) && !ctx.point) c = { x: ctx.target.x, y: ctx.target.y };
  return w.groundPoint(c.x, c.y);
}
// 바닥에 남아 0.5초마다 (밟은 적 · 느려짐 · 상태이상)
function field(w, x, y, r, T, mul, ctx, o = {}) {
  let cd = 0.2; w.handLive({ dur: T, tick: () => { if (o.slow) for (const e of w.enemiesNear(x, y, r)) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = o.every || 0.5;
    for (const e of w.enemiesNear(x, y, r)) { w.skillHit(e, H(mul), ctx); if (o.st) w.applyStatus(e, o.st, o.n || 1); } } });
}
const near = (w, x, y, r, n, skip) => w.enemies.filter((e) => AT(e) && !skip?.has(e) && Math.hypot(e.x - x, e.y - y) < r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, n);
// 번개 한 줄 (그림 engBolt) — 바로 맞는다
function zap(w, x1, y1, x2, y2, o = {}) { emit(w, 'engBolt', { x: x1, y: y1, x2, y2, sky: !!o.sky, thick: o.thick || 1, dur: o.dur || 0.3 }); }
// 무기 부여 「칠 때」: World 의 weaponExtras 를 한 번 감싼다 (부여 버프에 engHit 이 있으면 부른다)
function enchHook(w) {
  if (w._engWX) return; w._engWX = true;
  const o = w.weaponExtras;
  w.weaponExtras = function (e, ...a) { const b = this.player.buffs.enchant; o.call(this, e, ...a); if (b?.engHit && e) b.engHit(e); };
}
// 부여 스킬: onHit(w, e, ctx, st, every(key, 초)) — 칠 때마다
const enchant = (onHit, mod) => ({
  cast(w, ctx, def, opt, st) {
    ctx.handFire = () => { fire(w, def, ctx); const b = w.player.buffs.enchant; if (!b) return; mod?.(b, st); enchHook(w); const cd = {};
      b.engHit = (e) => onHit(w, e, ctx, st, (k, every) => { const now = b.max - b.t; if (now - (cd[k] ?? -99) < every) return false; cd[k] = now; return true; }); };
  },
});
// 쌓인 상태이상 수
const stk = (e, k) => e.st?.[k]?.n || 0;

export const HAND_ENGR = {
  // 독 분출: 끓는 거품 → 피어오르는 독김 → 발목을 잡는 진흙 손 → 늪이 끓어 넘친다
  ePoisonBurst: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const before = new Set(w.zones); fire(w, def, ctx);
        const z = w.zones.find((q) => !before.has(q)); if (!z) return; const { x, y } = z, r = z.r || 50;
        for (let k = 0; k < 6; k++) w.cpLater(0.4 + k * 0.7, () => { const an = rr(w, k) * TAU, d = Math.sqrt(rr(w, k + 9)) * r * 0.75, bx = x + Math.cos(an) * d, by = y + Math.sin(an) * d * 0.55;
          emit(w, 'engBubble', { x: bx, y: by, at: 0.45, big: st >= 4, dur: 0.8 });
          w.cpLater(0.45, () => { for (const e of w.enemiesNear(bx, by, 20)) { w.skillHit(e, H(0.25), ctx); w.applyStatus(e, 'poison', 1); } }); });
        if (st >= 3) { emit(w, 'engFume', { x, y, r, dur: 5 }); field(w, x, y, r, 5, 0.1, ctx, { slow: true }); }
        if (st >= 4) w.cpLater(0.6, () => { for (const e of near(w, x, y, r, 3)) { emit(w, 'engMudHand', { id: e.id, x: e.x, y: e.y, dur: 1.4 }); e.rooted = Math.max(e.rooted || 0, 1.2); w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'poison', 1); } });
        if (st >= 5) { emit(w, 'engBoil', { x, y, r, at: 4.4, dur: 5.2 });
          w.cpLater(4.4, () => { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(x, y, r)) { w.skillHit(e, H(2.0), ctx); w.applyStatus(e, 'poison', 3); }
            for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + rr(w, i) * 0.8, g = w.groundPoint(x + Math.cos(an) * (r + 24), y + Math.sin(an) * (r + 24) * 0.6);
              emit(w, 'engGlob', { x, y: y - 10, x2: g.x, y2: g.y, ft: 0.45, dur: 0.5 });
              w.cpLater(0.45, () => { emit(w, 'engPuddle', { x: g.x, y: g.y, r: 16, dur: 3 }); field(w, g.x, g.y, 16, 3, 0.15, ctx, { st: 'poison' }); }); } }); }
      };
    },
  },
  // 화염 기둥: 녹은 땅 → 튀는 불똥 → 한 번 더 솟는 기둥 → 땅을 타고 달려가는 불기둥 줄
  eFirePillar: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = aimC(w, ctx), p = w.player; fire(w, def, ctx);
        w.cpLater(0.3, () => { emit(w, 'engMelt', { x: c.x, y: c.y, r: st >= 4 ? 34 : 26, dur: 3.2 }); field(w, c.x, c.y, st >= 4 ? 30 : 24, 3, 0.2, ctx, { st: 'burn' }); });
        if (st >= 3) w.cpLater(0.35, () => { for (let i = 0; i < 3; i++) { const an = -Math.PI / 2 + (i - 1) * 1.1 + (rr(w, i) - 0.5) * 0.5, g = w.groundPoint(c.x + Math.cos(an + Math.PI / 2) * 46, c.y + Math.sin(an + Math.PI / 2) * 22 + 10);
          emit(w, 'engEmber', { x: c.x, y: c.y - 40, x2: g.x, y2: g.y, ft: 0.5, dur: 0.9 });
          w.cpLater(0.5, () => { for (const e of w.enemiesNear(g.x, g.y, 18)) { w.skillHit(e, H(0.5), ctx); w.applyStatus(e, 'burn', 1); } }); } });
        if (st >= 4) w.cpLater(1.0, () => { w.emit({ t: 'stgPillar', x: c.x, y: c.y, h: 70 }); w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(c.x, c.y, 40)) { w.skillHit(e, H(1.2), ctx); w.applyStatus(e, 'burn', 2); } });
        if (st >= 5) { const an = Math.atan2(c.y - p.y, c.x - p.x), L = w.rayLen(p.x, p.y, an, 170), n = 5;
          emit(w, 'engFireRun', { x: p.x, y: p.y + 3, x2: p.x + Math.cos(an) * L, y2: p.y + Math.sin(an) * L + 3, n, gap: 0.12, dur: 2.2 });
          for (let i = 1; i <= n; i++) { const px = p.x + Math.cos(an) * L * i / n, py = p.y + Math.sin(an) * L * i / n;
            w.cpLater(0.15 + i * 0.12, () => { if (w.solid(px, py)) return; w.emit({ t: 'stgPillar', x: px, y: py, h: 46 + i * 6, quiet: i < n }); for (const e of w.enemiesNear(px, py, 22)) { w.skillHit(e, H(0.9), ctx); w.applyStatus(e, 'burn', 1); } }); } }
      };
    },
  },
  // 서리 파동: 성에가 번지는 바닥 → 발밑에서 솟는 얼음 결정 → 꽁꽁 언 적이 깨진다 → 땅을 타고 뻗는 얼음 가지 여덟
  eFrostNova: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y; fire(w, def, ctx);
        emit(w, 'engFrost', { x, y: y + 2, r: 60, dur: 4 }); w.handLive({ dur: 4, tick: () => { for (const e of w.enemiesNear(x, y, 60)) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); } });
        if (st >= 3) for (const e of near(w, x, y, 64, 6)) w.cpLater(0.12, () => { if (!AT(e)) return; emit(w, 'engCrystal', { x: e.x, y: e.y + 2, h: 16, dur: 1.1 }); w.skillHit(e, H(0.5), ctx); w.applyStatus(e, 'chill', 1); });
        if (st >= 4) w.cpLater(0.3, () => { for (const e of near(w, x, y, 70, 6)) { if (!AT(e)) continue; w.applyStatus(e, 'chill', 2); emit(w, 'engIceTomb', { id: e.id, x: e.x, y: e.y, at: 1.3, dur: 1.7 }); w.stunE(e, stunK(e, 1.3));
          w.cpLater(1.3, () => { if (AT(e)) { w.skillHit(e, H(0.7), ctx); w.emit({ t: 'shake', v: 1 }); } }); } });
        if (st >= 5) w.cpLater(0.5, () => { const hit = new Set();
          for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, L = w.rayLen(x, y, an, 110), x2 = x + Math.cos(an) * L, y2 = y + Math.sin(an) * L * 0.7;
            emit(w, 'engIceBranch', { x, y: y + 2, x2, y2: y2 + 2, sd: i * 3.1, dur: 1.8 });
            w.cpLater(0.2, () => hitSeg(w, x, y, x2, y2, 10, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(1.2), ctx); w.applyStatus(e, 'chill', 2); })); }
          w.emit({ t: 'shake', v: 3 }); });
      };
    },
  },
  // 전쟁 나팔: 앞으로 밀려가는 소리결 → 꽂아 둔 깃발 → 쿵쿵 울리는 북 → 소리에 일어난 혼령 병사들의 돌격
  eWarHorn: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, an = Math.atan2(p.aimY, p.aimX); fire(w, def, ctx);
        const b = p.buffs.warHorn; if (b && st >= 3) { b.t *= 1.5; b.max = (b.max || b.t) * 1.5; }
        emit(w, 'engHornWave', { x: p.x, y: p.y - 8, ang: an, dur: 0.9 });
        for (const e of w.enemiesNear(p.x, p.y, 70)) { const dx = e.x - p.x, dy = e.y - p.y; if ((dx * Math.cos(an) + dy * Math.sin(an)) < -10) continue; w.skillHit(e, H(0.4), ctx);
          if (!e.def.boss) { const l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.4 : 1; e.kbx += dx / l * 150 * m; e.kby += dy / l * 150 * m; } }
        if (st >= 3) { const fx = p.x - Math.cos(an) * 20, fy = p.y - 6; emit(w, 'engFlag', { x: fx, y: fy, dur: 6 }); w.handShield(0.08);
          let cd = 0.5; w.handLive({ dur: 6, tick: () => { for (const e of w.enemiesNear(fx, fy, 64)) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.25); if ((cd -= 1 / 60) > 0) return; cd = 1; for (const e of w.enemiesNear(fx, fy, 64)) w.skillHit(e, H(0.15), ctx); } }); }
        if (st >= 4) for (let k = 1; k <= 5; k++) w.cpLater(k * 0.9, () => { const q = w.player; emit(w, 'engDrum', { x: q.x, y: q.y + 3, dur: 0.6 }); for (const e of w.enemiesNear(q.x, q.y, 58)) { w.skillHit(e, H(0.3), ctx); if (k % 2 === 0) w.stunE(e, stunK(e, 0.4)); } });
        if (st >= 5) w.cpLater(0.35, () => { const nx = -Math.sin(an), ny = Math.cos(an), hit = new Set();
          for (let i = 0; i < 5; i++) { const o = (i - 2) * 16, sx = p.x + nx * o - Math.cos(an) * 10, sy = p.y + ny * o * 0.7, L = w.rayLen(sx, sy, an, 180), ex = sx + Math.cos(an) * L, ey = sy + Math.sin(an) * L;
            emit(w, 'engCharge', { x: sx, y: sy, x2: ex, y2: ey, i, at: i * 0.06, ft: 0.55, dur: 0.95 + i * 0.06 });
            w.cpLater(i * 0.06 + 0.25, () => hitSeg(w, sx, sy, ex, ey, 12, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, H(1.4), ctx); if (!e.def.boss) { e.kbx += Math.cos(an) * 120; e.kby += Math.sin(an) * 120; } })); }
          w.emit({ t: 'shake', v: 3 }); });
      };
    },
  },
  // 피의 계약: 흘린 피가 손목으로 돌아온다 → 땅에 번지는 피의 문양 → 둘레 적에게 꽂혀 피를 빠는 핏줄 → 굳은 피의 창
  eBloodPact: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y; fire(w, def, ctx);
        emit(w, 'engBloodBack', { x, y, dur: 4 }); for (let k = 1; k <= 4; k++) w.cpLater(k, () => w.heal(w.d.maxHp * 0.015, 'skill'));
        if (st >= 3) { emit(w, 'engBloodSigil', { x, y: y + 3, r: 46, dur: 4 }); field(w, x, y, 46, 4, 0.2, ctx, { st: 'bleed' }); }
        if (st >= 4) for (const e of near(w, x, y, 110, 4)) { const id = OID++; emit(w, 'engVein', { oid: id, id: e.id, x: e.x, y: e.y, dur: 2 });
          for (let k = 1; k <= 5; k++) w.cpLater(k * 0.4, () => { if (!AT(e)) return; w.skillHit(e, H(0.15), ctx); w.applyStatus(e, 'bleed', 1); w.heal(w.d.maxHp * 0.004, 'skill'); }); }
        if (st >= 5) { const e = AT(ctx.target) ? ctx.target : nearest(w, x, y, 220); const id = OID++;
          emit(w, 'engBloodSpear', { oid: id, x, y: y - 34, at: 0.7, dur: 0.75 });
          w.cpLater(0.7, () => { const t = AT(e) ? e : nearest(w, w.player.x, w.player.y, 220); if (!t) return; const q = w.player, ft = Math.max(0.08, Math.hypot(t.x - q.x, t.y - q.y) / 600);
            emit(w, 'engSpearFly', { x: q.x, y: q.y - 34, x2: t.x, y2: t.y - 6, ft, dur: ft + 0.6 });
            w.cpLater(ft, () => { if (!AT(t)) return; w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.06 }); w.skillHit(t, H(2.2), ctx); w.applyStatus(t, 'bleed', 4); for (const o of w.enemiesNear(t.x, t.y, 30)) if (o !== t) w.skillHit(o, H(0.6), ctx); }); }); }
      };
    },
  },
  // 그림자 걸음: 떠난 자리에 남아 적을 끄는 분신 → 지나간 길을 베는 그림자 → 적의 등 뒤로 → 세 번 이어 걷는 그림자
  eShadowStep: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y, face = p.aimX >= 0 ? 1 : -1;
        let e0 = null;
        if (st >= 4) { e0 = AT(ctx.target) && Math.hypot(ctx.target.x - p.x, ctx.target.y - p.y) < 180 ? ctx.target : nearest(w, p.x, p.y, 160);
          if (e0) { const sd = e0.x >= p.x ? 1 : -1, tx = e0.x + sd * (e0.r + 10); if (!w.blocked(tx, e0.y, 5)) ctx.tp = { x: tx, y: e0.y }; } }
        fire(w, def, ctx);
        emit(w, 'engShade', { x: x0, y: y0, face, dur: 1.2 }); for (const e of w.enemiesNear(x0, y0, 120)) { if (e.def.boss || e.def.ai === 'dummy') continue; e.lureT = 1.2; e.lureX = x0; e.lureY = y0; e.windT = 0; }
        w.cpLater(1.1, () => { emit(w, 'engInk', { x: x0, y: y0, dur: 0.7 }); for (const e of w.enemiesNear(x0, y0, 32)) w.skillHit(e, H(0.5), ctx); });
        if (st >= 3) { const x1 = p.x, y1 = p.y; emit(w, 'engShadowPath', { x: x0, y: y0, x2: x1, y2: y1, dur: 0.8 }); w.cpLater(0.12, () => hitSeg(w, x0, y0, x1, y1, 14, (e) => w.skillHit(e, H(0.8), ctx))); }
        const stab = (e, mul, k) => { if (!AT(e)) return; emit(w, 'engBackstab', { id: e.id, x: e.x, y: e.y, side: e.x >= w.player.x ? -1 : 1, k, dur: 0.45 }); w.skillHit(e, H(mul), ctx); w.applyStatus(e, 'bleed', 1); };
        if (st >= 4 && e0) w.cpLater(0.05, () => stab(e0, 1.2, 0));
        if (st >= 5) { const done = new Set(e0 ? [e0] : []);
          for (let k = 1; k <= 2; k++) w.cpLater(k * 0.35, () => { const q = w.player, e = nearest(w, q.x, q.y, 160, done); if (!e) return; done.add(e); const sd = e.x >= q.x ? 1 : -1, tx = e.x + sd * (e.r + 10);
            if (w.blocked(tx, e.y, 5)) return; emit(w, 'engShade', { x: q.x, y: q.y, face: sd, dur: 0.6 }); w.emit({ t: 'blink', x1: q.x, y1: q.y, x2: tx, y2: e.y }); q.x = tx; q.y = e.y; q.invuln = Math.max(q.invuln, 0.2); w.faceTo?.(e.x, e.y); stab(e, 1.5, k); }); }
      };
    },
  },
  // 거울 방벽: 둘레를 돌다 날아가는 거울 조각 → 맞으면 되비치는 빛 → 둘레에 선 거울판 셋 → 거울 여섯 사이를 튀는 빛
  eMirrorWall: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx);
        const b = p.buffs.mirror; if (b && st >= 4) { b.t *= 1.5; b.max = (b.max || b.t) * 1.5; }
        for (let i = 0; i < 4; i++) { const id = OID++; emit(w, 'engShardOrbit', { oid: id, x: p.x, y: p.y, a0: i * TAU / 4, at: 0.6, dur: 0.6 });
          w.cpLater(0.6, () => { const q = w.player, a = i * TAU / 4 + 4.2, sx = q.x + Math.cos(a) * 18, sy = q.y - 8 + Math.sin(a) * 9, T = near(w, q.x, q.y, 140, 4), e = T[i % Math.max(1, T.length)]; if (!AT(e)) return;
            const ft = Math.max(0.06, Math.hypot(e.x - sx, e.y - sy) / 520); emit(w, 'engShardFly', { x: sx, y: sy, x2: e.x, y2: e.y - 6, ft, dur: ft + 0.3 }); w.cpLater(ft, () => { if (AT(e)) w.skillHit(e, H(0.3), ctx); }); }); }
        if (st >= 3) { let hp = p.hp, cd = 0; w.handLive({ dur: (b?.t || 4) + 0.1, tick: () => { const q = w.player; cd -= 1 / 60; if (q.hp < hp - 0.5 && cd <= 0) { const e = nearest(w, q.x, q.y, 120); if (e) { cd = 0.5; zapLight(w, q, e); w.skillHit(e, H(0.6), ctx); } } hp = q.hp; } }); }
        if (st >= 4) for (let i = 0; i < 3; i++) { const an = i * TAU / 3 - Math.PI / 2, mx = p.x + Math.cos(an) * 34, my = p.y + Math.sin(an) * 22 + 4; emit(w, 'engPane', { x: mx, y: my, dur: 4.2 });
          for (let k = 1; k <= 4; k++) w.cpLater(k, () => { const e = nearest(w, mx, my, 100); if (!e) return; emit(w, 'engGleam', { x: mx, y: my - 10, x2: e.x, y2: e.y - 6, dur: 0.3 }); w.skillHit(e, H(0.35), ctx); }); }
        if (st >= 5) w.cpLater(0.3, () => { const q = w.player, x = q.x, y = q.y, pts = []; for (let i = 0; i < 6; i++) { const an = i * TAU / 6; pts.push({ x: x + Math.cos(an) * 64, y: y + Math.sin(an) * 40 }); }
          emit(w, 'engMirrorHall', { x, y, pts, at: 0.4, dur: 1.6 }); const hit = new Map();
          for (let j = 0; j < 6; j++) w.cpLater(0.4 + j * 0.1, () => { const a = pts[(j * 2) % 6], c = pts[(j * 2 + 2) % 6]; hitSeg(w, a.x, a.y, c.x, c.y, 10, (e) => { const n = hit.get(e) || 0; if (n >= 3) return; hit.set(e, n + 1); w.skillHit(e, H(0.55), ctx); }); });
          w.cpLater(1.2, () => { for (const e of w.enemiesNear(x, y, 64)) w.skillHit(e, H(0.4), ctx); w.emit({ t: 'shake', v: 3 }); }); });
      };
    },
  },
  // 영혼 수확: 뽑혔다 되돌아가며 아픈 혼 → 둘레를 휘두르는 유령 낫 → 혼에 새긴 저주 → 모든 혼을 거둬 내려치는 큰 낫
  eSoulHarvest: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y; fire(w, def, ctx);
        const L = near(w, x, y, st >= 3 ? 82 : 64, 6);
        for (const e of L) { emit(w, 'engSoulPull', { id: e.id, x: e.x, y: e.y, at: 0.5, dur: 0.8 }); w.cpLater(0.5, () => { if (!AT(e)) return; w.skillHit(e, H(0.3), ctx); if (st >= 4) { w.applyStatus(e, 'curse', 3); emit(w, 'engCurseMark', { id: e.id, x: e.x, y: e.y, dur: 1.2 }); w.skillHit(e, H(0.3), ctx); } }); }
        if (st >= 3) { emit(w, 'engScythe', { x, y, face: p.aimX >= 0 ? 1 : -1, at: 0.05, dur: 0.55 }); w.cpLater(0.2, () => { for (const e of w.enemiesNear(w.player.x, w.player.y, 82)) w.skillHit(e, H(0.7), ctx); }); }
        if (st >= 5) w.cpLater(0.9, () => { const q = w.player, M = near(w, q.x, q.y, 110, 8); for (const e of M) emit(w, 'engSoulFly', { x: e.x, y: e.y - 8, x2: q.x, y2: q.y - 44, ft: 0.4, dur: 0.45 });
          emit(w, 'engReaper', { x: q.x, y: q.y, n: M.length, at: 0.5, dur: 1.2 });
          w.cpLater(0.75, () => { w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.07 }); for (const e of w.enemiesNear(q.x, q.y, 100)) w.skillHit(e, H(1.8), ctx); w.heal(w.d.maxHp * 0.02 * M.length, 'skill'); }); });
      };
    },
  },
  // 공명 번개: 몸에 남은 잔전류 → 마지막 적에 떨어지는 벼락 → 거꾸로 되돌아오는 번개 → 맞은 적끼리 이어지는 번개 그물
  eChainBolt: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, op = def.do[0];
        let cur = AT(ctx.target) ? ctx.target : w.nearestEnemy(170); const L = [], hit = new Set();
        for (let j = 0; j < op.jumps && cur; j++) { L.push(cur); hit.add(cur); cur = nearest(w, cur.x, cur.y, op.range, hit); }
        fire(w, def, ctx); if (!L.length) return;
        for (const e of L) { w.applyStatus(e, 'shock', 1); emit(w, 'engStatic', { id: e.id, x: e.x, y: e.y, dur: 1.2 }); w.cpLater(0.6, () => { if (AT(e)) w.skillHit(e, H(0.2), ctx); }); }
        const last = L[L.length - 1];
        if (st >= 3) w.cpLater(0.25, () => { if (!AT(last)) return; zap(w, last.x + 6, last.y - 110, last.x, last.y, { sky: true, thick: 2, dur: 0.4 }); w.emit({ t: 'shake', v: 2 }); w.skillHit(last, H(0.9), ctx); w.stunE(last, stunK(last, 0.6)); });
        if (st >= 4) for (let j = L.length - 1; j > 0; j--) { const a = L[j], c = L[j - 1]; w.cpLater(0.45 + (L.length - 1 - j) * 0.08, () => { if (!AT(a) || !AT(c)) return; zap(w, a.x, a.y - 6, c.x, c.y - 6); w.skillHit(c, H(0.6), ctx); }); }
        if (st >= 5) w.cpLater(0.9, () => { const A = L.filter(AT); if (A.length < 2) { if (A[0]) w.skillHit(A[0], H(1.4), ctx); return; } const pairs = [];
          for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) pairs.push([A[i].id, A[j].id]);
          emit(w, 'engNet', { ids: A.map((e) => e.id), pts: A.map((e) => ({ x: e.x, y: e.y })), dur: 1.6 });
          for (let k = 0; k < 6; k++) w.cpLater(k * 0.25, () => { const B = A.filter(AT), got = new Set(); for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) hitSeg(w, B[i].x, B[i].y, B[j].x, B[j].y, 6, (e) => got.add(e)); for (const e of got) w.skillHit(e, H(0.2), ctx); });
          w.cpLater(1.5, () => { for (const e of A) if (AT(e)) { zap(w, e.x + 4, e.y - 100, e.x, e.y, { sky: true, thick: 2, dur: 0.35 }); w.skillHit(e, H(0.4), ctx); } w.emit({ t: 'shake', v: 3 }); }); });
      };
    },
  },

  // ── 무기 부여 (칠 때) ──
  // 독 부여: 터지는 독 거품 → 맞은 자리에 떨어지는 독 얼룩 → 짙어진 독이 몸에서 터진다 → 땅에서 솟아 후려치는 독 덩굴
  enchantPoison: enchant((w, e, ctx, st, every) => {
    if (every('b', 1)) { emit(w, 'engBubble', { x: e.x, y: e.y + 2, at: 0.15, small: true, dur: 0.5 }); w.cpLater(0.15, () => { for (const o of w.enemiesNear(e.x, e.y, 22)) w.skillHit(o, H(0.3), ctx); }); }
    if (st >= 3 && every('p', 2)) { const g = w.groundPoint(e.x, e.y + 3); emit(w, 'engPuddle', { x: g.x, y: g.y, r: 18, dur: 2.5 }); field(w, g.x, g.y, 18, 2.5, 0.15, ctx, { st: 'poison' }); }
    if (st >= 4 && stk(e, 'poison') >= 6 && every('x', 3)) { const n = stk(e, 'poison'); emit(w, 'engVenomPop', { id: e.id, x: e.x, y: e.y, dur: 0.7 }); w.skillHit(e, H(0.15 * n), ctx); e.st.poison.n = Math.ceil(n / 2); for (const o of w.enemiesNear(e.x, e.y, 34)) if (o !== e) w.applyStatus(o, 'poison', 2); }
    if (st >= 5 && every('v', 4)) for (const o of near(w, e.x, e.y, 80, 4)) { const g = w.groundPoint(o.x + (o.x >= w.player.x ? 14 : -14), o.y + 4); emit(w, 'engVine', { x: g.x, y: g.y, x2: o.x, y2: o.y - 6, at: 0.3, dur: 0.9 });
      w.cpLater(0.3, () => { if (!AT(o)) return; w.skillHit(o, H(1.8), ctx); w.applyStatus(o, 'poison', 2); }); }
  }),
  // 화염 부여: 튀는 불티 → 번져 옮겨붙는 불 → 그 자리에 불기둥 → 칼끝에서 날아가는 불 초승달
  enchantFire: enchant((w, e, ctx, st, every) => {
    if (every('b', 1)) { emit(w, 'engSpark', { x: e.x, y: e.y - 6, pal: 'fire', dur: 0.45 }); for (const o of w.enemiesNear(e.x, e.y, 22)) w.skillHit(o, H(0.3), ctx); }
    if (st >= 3 && stk(e, 'burn') >= 3 && every('s', 1.5)) for (const o of near(w, e.x, e.y, 70, 2, new Set([e]))) { emit(w, 'engEmber', { x: e.x, y: e.y - 8, x2: o.x, y2: o.y, ft: 0.35, small: true, dur: 0.6 }); w.cpLater(0.35, () => { if (AT(o)) { w.skillHit(o, H(0.3), ctx); w.applyStatus(o, 'burn', 2); } }); }
    if (st >= 4 && every('f', 3)) { w.emit({ t: 'stgPillar', x: e.x, y: e.y, h: 48 }); emit(w, 'engMelt', { x: e.x, y: e.y, r: 24, dur: 3 }); for (const o of w.enemiesNear(e.x, e.y, 24)) w.skillHit(o, H(0.9), ctx); field(w, e.x, e.y, 24, 3, 0.2, ctx, { st: 'burn' }); }
    if (st >= 5 && every('c', 4)) { const p = w.player, an = Math.atan2(e.y - p.y, e.x - p.x), L = w.rayLen(p.x, p.y, an, 170), x2 = p.x + Math.cos(an) * L, y2 = p.y + Math.sin(an) * L, ft = L / 420;
      emit(w, 'engCrescent', { x: p.x, y: p.y - 6, x2, y2: y2 - 6, ft, dur: ft + 1.6 }); const hit = new Set();
      w.handLive({ dur: ft, tick: (h) => { const k = h.age / ft, cx = p.x + (x2 - p.x) * k, cy = p.y + (y2 - p.y) * k; for (const o of w.enemiesNear(cx, cy, 22)) if (!hit.has(o)) { hit.add(o); w.skillHit(o, H(1.6), ctx); w.applyStatus(o, 'burn', 2); } } });
      w.cpLater(ft * 0.5, () => field(w, (p.x + x2) / 2, (p.y + y2) / 2, 20, 1.5, 0.1, ctx, { st: 'burn' })); }
  }),
  // 냉기 부여: 튀는 얼음 조각 → 언 적을 치면 얼음이 깨진다 → 둘레에서 솟는 얼음 결정 → 꽃처럼 자랐다 깨지는 얼음꽃
  enchantIce: enchant((w, e, ctx, st, every) => {
    if (every('b', 1)) for (const o of [e, ...near(w, e.x, e.y, 70, 2, new Set([e]))]) { emit(w, 'engShardFly', { x: e.x, y: e.y - 6, x2: o.x + (o === e ? 14 : 0), y2: o.y - 4, ft: 0.15, ice: true, dur: 0.45 }); w.cpLater(0.15, () => { if (AT(o)) { w.skillHit(o, H(0.25), ctx); w.applyStatus(o, 'chill', 1); } }); }
    if (st >= 3 && (e.st.frozen > 0 || stk(e, 'chill') >= 4) && every('s', 1.5)) { emit(w, 'engShatter', { x: e.x, y: e.y, dur: 0.7 }); w.skillHit(e, H(0.8), ctx); }
    if (st >= 4 && every('c', 3)) for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + 0.4, px = e.x + Math.cos(an) * 20, py = e.y + Math.sin(an) * 13; w.cpLater(0.05 + i * 0.07, () => { if (w.solid(px, py)) return; emit(w, 'engCrystal', { x: px, y: py + 2, h: 18, dur: 1.2 }); for (const o of w.enemiesNear(px, py, 18)) { w.skillHit(o, H(0.7 / 2), ctx); w.applyStatus(o, 'chill', 1); } }); }
    if (st >= 5 && every('f', 4)) { const x = e.x, y = e.y; emit(w, 'engIceBloom', { x, y: y + 2, at: 0.6, dur: 1.4 });
      w.cpLater(0.6, () => { w.emit({ t: 'shake', v: 3 }); for (const o of w.enemiesNear(x, y, 50)) { w.skillHit(o, H(1.8), ctx); w.applyStatus(o, 'chill', 2); } }); }
  }),
  // 번개 부여: 튀는 불꽃 → 쌓인 전기에 굳는 몸 → 가까운 적 둘에 벼락 → 적에서 적으로 여섯 번 건너가는 번개
  enchantLightning: enchant((w, e, ctx, st, every) => {
    if (every('b', 1)) { emit(w, 'engSpark', { x: e.x, y: e.y - 6, pal: 'bolt', dur: 0.4 }); for (const o of w.enemiesNear(e.x, e.y, 22)) w.skillHit(o, H(0.3), ctx); }
    if (st >= 3 && every('s', 2)) { w.applyStatus(e, 'shock', 1); emit(w, 'engStatic', { id: e.id, x: e.x, y: e.y, dur: 0.8 }); w.stunE(e, stunK(e, 0.35)); w.skillHit(e, H(0.4), ctx); }
    if (st >= 4 && every('t', 3)) for (const o of near(w, e.x, e.y, 110, 2)) { zap(w, o.x + 5, o.y - 110, o.x, o.y, { sky: true, thick: 2, dur: 0.35 }); w.skillHit(o, H(0.8), ctx); w.stunE(o, stunK(o, 0.5)); }
    if (st >= 5 && every('h', 4)) { let cur = e, prev = null;
      for (let k = 0; k < 6; k++) { const nx = nearest(w, cur.x, cur.y, 110, new Set([cur, prev])) || nearest(w, cur.x, cur.y, 110, new Set([cur])); if (!nx) break; const a = cur, c = nx;
        w.cpLater(k * 0.09, () => { if (!AT(c)) return; zap(w, a.x, a.y - 6, c.x, c.y - 6, { thick: 2 }); w.skillHit(c, H(1.4 / 2), ctx); w.applyStatus(c, 'shock', 1); }); prev = cur; cur = nx; } }
  }),
};
// 거울빛 되비침 (그림 engGleam)
function zapLight(w, q, e) { emit(w, 'engGleam', { x: q.x, y: q.y - 10, x2: e.x, y2: e.y - 6, dur: 0.3 }); }
