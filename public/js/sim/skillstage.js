import { StageSeeMethods } from './stagesee.js';
import { createRng } from './rng.js';
// 스킬 핵 단계 (2026-12-15 사용자: 1~5단계 이펙트 · 기술이 확실히 달라야 모을 맛이 난다 · 정형화하지 말고 스킬마다 하나하나)
// 스킬마다 손으로 짠 단계 — 글은 data/skillstage.js · 여기는 실제 동작. 그림은 render/hornfx.js 의 stg… 사건
// World.prototype 에 붙는다 — this 는 World
import { STAGES, stageSpec } from '../data/skillstage.js';
import { engravingSkillFor } from '../data/skills.js';
import { THEMES } from '../data/coreasc.js';
import { distToSeg } from './world.js';
import { FINALES } from './finale.js';
import { HAND_RUN, HandStageMethods } from './handstage.js';

const TAU = Math.PI * 2;

// 스킬마다: proj(pr, op, ctx, st) — 탄을 만든 뒤 · onFly / onEnd 를 단다
const RUN = {
  // 질풍 사격 (2026-12-16 사용자: 바람 하나로 · 알맹이 · 꽃잎 없이 · 4단계부터 진화)
  // 2 바람 꼬리(빠르게) · 3 화살을 도는 바람 칼날이 곁의 적도 벤다 · 4 화살 다섯이 꼬여 굵은 바람 화살 하나 · 5 굵은 바람 줄기 + 둘레를 도는 회오리 + 파인 땅
  galeShot: {
    proj(w, pr, op, ctx, st) {
      if (!ctx.galeK) { ctx.galeK = 1; ctx.bonus *= [1, 1, 1.15, 1.2, 1, 1][st]; }
      if (st >= 4) { const i = w.projs.indexOf(pr); if (i >= 0) w.projs.splice(i, 1); if (!ctx.galeDone) { ctx.galeDone = true; st >= 5 ? w.galeBeam(op, ctx) : w.galeSpear(op, ctx); } return; }
      const k = st >= 3 ? 1.35 : 1.25; pr.gale = st; pr.vx *= k; pr.vy *= k; pr.life /= k; pr.maxLife /= k;
      if (st >= 3) { // 바람 칼날: 화살 둘레를 돌며 곁을 지나는 적을 벤다
        const cut = new Set();
        pr.onFly = (q) => { for (const e of w.enemies) if (AT(e) && !cut.has(e.id) && !q.hit.has(e.id) && Math.hypot(e.x - q.x, e.y - q.y) < e.r + 20) { cut.add(e.id); w.skillHit(e, op, ctx, 0.45); w.emit({ t: 'fin', s: 'galeCut', pal: 'wind', x: e.x, y: e.y - 8, ang: Math.atan2(q.vy, q.vx), dur: 0.22 }); } };
      }
    },
  },
  // 화염 작렬: 불덩이 → 불씨 꼬리 → 불기둥 셋 → 불바다 → 작은 태양
  flameBurst: {
    proj(w, pr, op, ctx, st) {
      const big = [1, 1, 1.3, 1.45, 1.6, 2.1][st];
      pr.pxScale = big; pr.stg = st;
      if (st >= 2) { // 지나간 길에 불씨: 바닥에 작은 불길이 남아 밟은 적을 태운다
        let acc = 0;
        pr.onFly = (q) => {
          if ((acc += 1 / 60) < 0.035) return; acc = 0;
          if (w.solid(q.x, q.y)) return;
          w.emit({ t: 'stgScorch', x: q.x, y: q.y + 4, r: 6 + st, dur: 1.2 });
          w.stgZone(q.x, q.y + 4, 8 + st, 1.2, 0.5, { mul: 0.06 * st, stacks: 1 }, ctx);
        };
      }
      if (st >= 5) { // 작은 태양: 불덩이 셋이 둘레를 돈다
        const kids = [];
        for (let i = 0; i < 3; i++) {
          const k = { owner: 'p', ghost: true, x: pr.x, y: pr.y, vx: pr.vx, vy: pr.vy, life: 9, maxLife: 9, dmg: 0, hit: new Set(), kind: 'skill', skind: 'fireball', elem: 'fire', color: pr.color, big: true, pxScale: 0.55, ph: (i / 3) * TAU, stgKid: true };
          kids.push(k); w.projs.push(k);
        }
        const fly0 = pr.onFly;
        let t = 0;
        pr.onFly = (q) => {
          fly0?.(q); t += 1 / 60;
          for (const k of kids) { const a = k.ph + t * 11; k.x = q.x + Math.cos(a) * 24; k.y = q.y - 4 + Math.sin(a) * 14; k.vx = q.vx; k.vy = q.vy; }
        };
        pr.stgKids = kids;
      }
      pr.onEnd = (q) => w.stgFlameEnd(q, op, ctx, st);
    },
  },
};

Object.assign(RUN, HAND_RUN);
// 자리를 정해 일으키는 기술 (corePerk 는 가까운 적을 찾아가는 것이 많아서) — 그림은 독창 스킬 그림(ofx) · 보스 불 그림
const AT = (e) => e && !e.dead && !e.hidden;
const ZK = { ice: ['frost', 0.15], water: ['frost', 0.15], poison: ['poison', 0.25], petal: ['poison', 0.25], slime: ['poison', 0.25], shadow: ['fog', 0.22], curse: ['fog', 0.22], ink: ['fog', 0.22], sand: ['sand', 0.2], earth: ['sand', 0.2] };
// 단계 기술의 무작위는 따로 굴린다 (World 의 rng 를 흔들지 않고 · 같은 seed 면 같은 결과)
const SR = (w) => (w._stgRng ||= createRng(7331)).next();
const EARTHY = new Set(['earth', 'sand']); // 흙 · 모래: 돌기둥 · 바위 그림 (거북 · 골렘 그림)
const HARD = new Set(['earth', 'sand', 'metal']); // 뼈는 땅을 깨지 않는다 (2026-12-15) // 단단한 것: 터지는 빛 대신 쇳조각 · 흙먼지 · 금
const pullIn = (w, x, y, r) => { for (const e of w.enemiesNear(x, y, r)) if (!e.def.boss) { const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * Math.min(160, l * 4); e.kby += dy / l * Math.min(160, l * 4); } };
const STG_KINDS = {
  // 둘레에서 기둥이 차례로 솟는다
  // 갈래 (n 이 둘 넘을 때): 0 둘레를 돌며 차례로 · 1 가운데서 바깥으로 소용돌이 · 2 한꺼번에 · 3 겨눈 쪽으로 엇갈린 줄
  pillars(w, P, x, y, tg, o) {
    const n = o.n || 3, d = o.d ?? 24, a0 = SR(w) * TAU, h = o.h || 48, v = n > 2 ? o.var || 0 : 0, pp = w.player, aa = Math.atan2(y - pp.y, x - pp.x) || 0;
    for (let i = 0; i < n; i++) {
      let a = a0 + (i / n) * TAU, dd = d, at = (o.at || 0.1) + i * (o.gap ?? 0.08);
      if (v === 1) { a = a0 + i * 2.1; dd = d * (0.35 + 0.9 * i / (n - 1)); }
      if (v === 2) at = (o.at || 0.1) + 0.12;
      let px = n === 1 ? x : x + Math.cos(a) * dd, py = n === 1 ? y : y + Math.sin(a) * dd * 0.7;
      if (v === 3) { const al = (i - (n - 1) / 2) * d * 0.9, pe = (i % 2 ? 1 : -1) * d * 0.4; px = x + Math.cos(aa) * al - Math.sin(aa) * pe; py = y + Math.sin(aa) * al + Math.cos(aa) * pe * 0.7; }
      if (v === 2 && i === 0) w.cpLater(at, () => w.emit({ t: 'shake', v: 3 }));
      w.delayed.push({ t: at, run: () => {
        if (w.state !== 'play' || w.solid(px, py)) return;
        if (P.pal === 'fire' || P.pal === 'lava') w.emit({ t: 'stgPillar', x: px, y: py, h, quiet: i > 0 });
        else if (EARTHY.has(P.pal)) w.emit({ t: 'stgRock', x: px, y: py, hold: o.hold ?? 0.6, seed: (SR(w) * 6) | 0 });
        else if (P.pal === 'curse' || P.pal === 'shadow' || P.pal === 'ink') { w.cpF(P, 'spikes', { x: px, y: py + 2, r: o.r || 16, n: 4, h: h * 0.4, dur: (o.hold ?? 0.6) + 0.3 }); } /* 저주 · 그림자는 빛기둥 대신 그 갈래의 터짐 (저주 글자 · 먹물) */
        else if (P.pal === 'bolt') { w.cpF(P, 'bolt', { x1: px + 4, y1: py - 80, x2: px, y2: py, w: 2 + P.lv * 0.4 }); w.cpF(P, 'rays', { x: px, y: py - 2, r: 10, n: 6 }); } /* 번개는 기둥 대신 하늘에서 내리꽂는 벼락 */
        else if (P.pal === 'petal' || P.pal === 'bone' || P.pal === 'ice' || P.pal === 'glass') { w.cpF(P, 'crack', { x1: px - 7, y1: py + 2, x2: px + 7, y2: py + 2, dur: 0.3 }); w.cpF(P, 'spikes', { x: px, y: py + 2, r: (o.r || 14) * 0.55, n: P.pal === 'petal' ? 3 : 4, h: h * (P.pal === 'petal' ? 0.32 : 0.42), dur: (o.hold ?? 0.6) + 0.4 }); } /* 덩굴 · 뼈 · 얼음은 빛기둥 대신 굵은 가시 무더기 */
        else { w.cpF(P, 'crack', { x1: px - 7, y1: py + 2, x2: px + 7, y2: py + 2, dur: 0.3 }); w.cpF(P, 'pillar', { x: px, y: py + 2, r: o.r || 14, h }); }
        for (const e of w.enemiesNear(px, py, o.r || 16)) { w.cpDmg(P, e, P.mul); if (o.stun) w.stunE(e, e.def.elite ? o.stun * 0.35 : o.stun); }
      } });
    }
  },
  // 겨눈 쪽으로 줄지어 기둥 · 바위가 차례로 솟는다 (내 자리부터)
  row(w, P, x, y, tg, o) {
    const p = w.player, a = AT(tg) ? Math.atan2(tg.y - p.y, tg.x - p.x) : Math.atan2(p.aimY, p.aimX), n = o.n || 4, step = o.step || 34;
    for (let i = 1; i <= n; i++) { const px = p.x + Math.cos(a) * step * i, py = p.y + Math.sin(a) * step * i; if (o.as) { w.delayed.push({ t: (o.at || 0.05) + i * (o.gap ?? 0.08), run: () => { if (w.state === 'play' && !w.solid(px, py)) STG_KINDS[o.as](w, P, px, py, null, { ...o, n: 1 }); } }); continue; } STG_KINDS.pillars(w, P, px, py, null, { ...o, n: 1, at: (o.at || 0.05) + i * (o.gap ?? 0.08), gap: 0 }); }
  },
  // 내 자리에서 부채꼴로 땅이 갈라진다
  fan(w, P, x, y, tg, o) {
    const p = w.player, a0 = AT(tg) ? Math.atan2(tg.y - p.y, tg.x - p.x) : Math.atan2(p.aimY, p.aimX), n = o.n || 3, hit = new Set();
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * (o.spread || 0.35), L = w.rayLen(p.x, p.y, a, o.len || 140), x2 = p.x + Math.cos(a) * L, y2 = p.y + Math.sin(a) * L;
      w.cpF(P, o.beam ? 'beam' : 'crack', o.beam ? { x1: p.x, y1: p.y - 6, x2, y2: y2 - 6, w: 3 + P.lv * 0.5 } : { x1: p.x, y1: p.y + 2, x2, y2: y2 + 2 });
      if (!o.beam && (P.pal === 'ice' || P.pal === 'glass')) for (let d = 30, k = 0; d < L; d += 44, k++) { const sx = p.x + Math.cos(a) * d, sy = p.y + Math.sin(a) * d; w.delayed.push({ t: 0.04 + k * 0.05, run: () => { if (w.state === 'play') w.cpF(P, 'spikes', { x: sx, y: sy + 2, r: 5, n: 2, h: 10, dur: 0.7 }); } }); } // 얼음 금은 결정이 따라 솟는다
      for (const e of w.enemies) if (AT(e) && !hit.has(e.id) && distToSeg(e.x, e.y, p.x, p.y, x2, y2) < e.r + 10) { hit.add(e.id); w.cpDmg(P, e, P.mul); if (o.stun) w.stunE(e, e.def.elite ? o.stun * 0.35 : o.stun); } }
    w.emit({ t: 'shake', v: 2 });
  },
  // 하늘에서 떨어진다 (그 자리)
  meteor(w, P, x, y, tg, o) {
    const n = o.n || 1;
    for (let i = 0; i < n; i++) {
      const gx = x + (i ? (SR(w) - 0.5) * (o.spread || 60) : 0), gy = y + (i ? (SR(w) - 0.5) * (o.spread || 60) * 0.7 : 0);
      w.delayed.push({ t: i * 0.14, run: () => { if (w.state !== 'play') return; if (P.pal === 'fire' || P.pal === 'lava') w.emit({ t: 'hornMeteor', x: gx, y: gy, fall: 0.55 }); else if (EARTHY.has(P.pal)) w.emit({ t: 'golemMeteor', x: gx, y: gy, r: Math.min(22, (o.r || 28) * 0.6), dur: 0.55 }); else if (P.skin === 'arrow') w.cpF(P, 'fall', { x: gx, y: gy, sword: true, img: 'weapon_arrow', sc: 2, h: 120, fallT: 0.55, dur: 0.9 }); /* 하늘에서 큰 화살이 꽂힌다 */ else w.cpF(P, 'rock', { x: gx, y: gy, r: 8 + P.lv, h: 90, dur: 0.55 }); w.cpLater(0.55, () => { if (P.pal === 'fire' || P.pal === 'lava') w.emit({ t: 'stgBurst', x: gx, y: gy, r: o.r || 24, field: true }); else if (EARTHY.has(P.pal)) w.emit({ t: 'golemMeteorHit', x: gx, y: gy, r: Math.min(22, (o.r || 28) * 0.6) }); w.cpBlast(P, gx, gy, o.r || 28, P.mul, true); w.emit({ t: 'shake', v: 2 + P.lv * 0.4 }); }); } });
    }
  },
  // 하늘에서 칼이 떨어져 꽂힌다 (성검 낙하): 칼끝이 닿는 순간 둘레 피해 · 금빛 조각 · 땅 금
  sword(w, P, x, y, tg, o) {
    const n = o.n || 1, img = o.img || (P.pal === 'holy' || P.pal === 'gold' ? 'weapon_golden_sword' : P.pal === 'curse' || P.pal === 'shadow' || P.pal === 'blood' ? 'weapon_red_gem_sword' : P.pal === 'bolt' ? 'weapon_lavish_sword' : 'weapon_knight_sword');
    for (let i = 0; i < n; i++) {
      const sp = o.spread || 60, gx = x + (i ? (SR(w) - 0.5) * sp : 0), gy = y + (i ? (SR(w) - 0.5) * sp * 0.6 : 0), c = w.groundPoint(gx, gy);
      w.delayed.push({ t: i * (o.gap ?? 0.12), run: () => {
        if (w.state !== 'play') return;
        w.cpF(P, 'fall', { x: c.x, y: c.y, sword: true, img, sc: o.sc || 2, h: 110, fallT: 0.28, dur: o.stay || 1.1 });
        w.cpLater(0.28, () => { w.cpF(P, 'rays', { x: c.x, y: c.y - 6, r: (o.r || 26) * 0.6, n: 10 }); w.cpF(P, 'crack', { x1: c.x - 10, y1: c.y + 2, x2: c.x + 10, y2: c.y + 3, dur: 0.6 }); w.emit({ t: 'shake', v: 2 + P.lv * 0.3 });
          for (const e of w.enemiesNear(c.x, c.y, o.r || 26)) { w.cpDmg(P, e, P.mul); if (o.stun) w.stunE(e, e.def.elite || e.def.boss ? o.stun * 0.35 : o.stun); } });
      } });
    }
  },
  // 그 자리로 빨아들였다 터진다
  vortex(w, P, x, y, tg, o) {
    const r = o.r || 56; w.cpF(P, 'swirl', { x, y, r, n: 4, dur: 0.9, twist: true });
    for (const e of w.enemiesNear(x, y, r)) if (!e.def.boss) { const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * Math.min(300, l * 6); e.kby += dy / l * Math.min(300, l * 6); }
    w.cpLater(0.8, () => w.cpBlast(P, x, y, r * 0.6, P.mul, true));
  },
  // 그 자리가 터진다 (크게)
  // 갈래: 0 터짐 · 1 오므렸다 터짐 · 2 터지고 가까운 적에게 옮겨붙음 · 3 터지며 땅 물결이 번짐
  blast(w, P, x, y, tg, o) {
    const v = o.var || 0;
    if (v === 1 && !o.inner) { w.cpF(P, 'swirl', { x, y, r: (o.r || 30) * 0.9, n: 3, dur: 0.3, twist: true }); pullIn(w, x, y, (o.r || 30) * 1.3); w.cpLater(0.25, () => STG_KINDS.blast(w, P, x, y, tg, { ...o, var: 0 })); return; }
    if (v === 2 && !o.inner) { const r = o.r || 30; STG_KINDS.blast(w, P, x, y, tg, { ...o, var: 0, r: r * 0.85 }); const nx = w.stgNear(x, y, 90 + r); if (nx && Math.hypot(nx.x - x, nx.y - y) > r * 0.6) { const ex = nx.x, ey = nx.y; w.cpF(P, 'tether', { x1: x, y1: y - 6, x2: ex, y2: ey - 6, dur: 0.25 }); w.cpLater(0.18, () => STG_KINDS.blast(w, { ...P, mul: P.mul * 0.6 }, ex, ey, null, { ...o, var: 0, r: r * 0.6, inner: true })); } return; }
    if (v === 3 && !o.inner) { const r = o.r || 30; STG_KINDS.blast(w, P, x, y, tg, { ...o, var: 0, r: r * 0.7 }); FINALES.ripple(w, { ...P, mul: P.mul * 0.45 }, x, y, null, { n: 1, r: r * 1.5 }); return; }
    STG_KINDS.blast0(w, P, x, y, tg, o);
  },
  blast0(w, P, x, y, tg, o) { const r = o.r || 30; if (P.pal === 'fire' || P.pal === 'lava') w.emit({ t: 'stgBurst', x, y, r: r * 0.6, field: r > 34 }); if (HARD.has(P.pal)) { w.emit({ t: 'golemImpact', x, y }); w.emit({ t: 'golemSlam', x, y, r: r * 0.7 }); w.cpF(P, 'rays', { x, y: y - 4, r: r * 0.5, n: 8 }); for (const e of w.enemiesNear(x, y, r)) w.cpDmg(P, e, P.mul); } else w.cpBlast(P, x, y, r, P.mul, r > 34); if (o.stun) for (const e of w.enemiesNear(x, y, r)) w.stunE(e, e.def.elite ? o.stun * 0.35 : o.stun); },
  // 사방 불줄기 (불) · 사방 빛살 (그 밖)
  flare(w, P, x, y, tg, o) {
    const r = o.r || 56;
    if (P.pal === 'fire' || P.pal === 'lava') w.emit({ t: 'hornFlare', x, y, r }); else if (HARD.has(P.pal)) { w.emit({ t: 'golemLand', x, y, r: r * 0.9 }); w.emit({ t: 'golemRepairBreak', x, y: y + 6 }); if (!EARTHY.has(P.pal)) w.cpF(P, 'rays', { x, y: y - 4, r: r * 0.6, n: 12 }); } else { w.cpF(P, 'rays', { x, y: y - 4, r: r * 0.8, n: 12 }); w.cpF(P, 'burst', { x, y: y - 4, r: r * 0.6 }); }
    for (const e of w.enemiesNear(x, y, r)) { w.cpDmg(P, e, P.mul); if (o.knock && !e.def.elite) { const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * o.knock; e.kby += dy / l * o.knock; } }
    w.emit({ t: 'shake', v: 3 });
  },
  // 타는 땅 · 웅덩이 (그 자리에 남는다)
  // 갈래: 0 한 웅덩이 · 1 셋으로 흩어져 차례로 · 2 겨눈 쪽으로 이어진 셋 · 3 작게 생겼다 크게 번진다
  field(w, P, x, y, tg, o) {
    const v = o.inner ? 0 : o.var || 0, r = o.r || 30;
    if (v === 1) { const a0 = SR(w) * TAU; for (let i = 0; i < 3; i++) { const a = a0 + i * TAU / 3, d = r * 0.75; w.cpLater(i * 0.15, () => STG_KINDS.field(w, P, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, tg, { ...o, r: r * 0.62, inner: true })); } return; }
    if (v === 2) { const p = w.player, a = Math.atan2(y - p.y, x - p.x) || 0; for (let i = 0; i < 3; i++) { const d = (i - 1) * r * 1.05, gx = x + Math.cos(a) * d, gy = y + Math.sin(a) * d; w.cpLater(i * 0.12, () => { if (!w.solid(gx, gy)) STG_KINDS.field(w, P, gx, gy, tg, { ...o, r: r * 0.6, inner: true }); }); } return; }
    if (v === 3) { STG_KINDS.field(w, { ...P, mul: P.mul * 0.5 }, x, y, tg, { ...o, r: r * 0.55, dur: (o.dur || 3) * 0.35, inner: true }); w.cpLater((o.dur || 3) * 0.3, () => STG_KINDS.field(w, P, x, y, tg, { ...o, r: r * 1.12, dur: (o.dur || 3) * 0.75, inner: true })); return; }
    STG_KINDS.field0(w, P, x, y, tg, o);
  },
  field0(w, P, x, y, tg, o) {
    const r = o.r || 30, dur = o.dur || 3, c = w.groundPoint(x, y);
    if (P.pal === 'fire' || P.pal === 'lava') { w.emit({ t: 'stgScorch', x: c.x, y: c.y + 4, r, dur }); w.stgZone(c.x, c.y + 4, r, dur, 0.5, { mul: P.mul }, null, P); }
    else if (ZK[P.pal]) { const [kind, k] = ZK[P.pal]; w.zones.push({ kind, x: c.x, y: c.y, r, t: dur, max: dur, tick: 0, atk: w.skillAtk(P.type === 'phys' ? 'phys' : 'mag') * P.mul / k }); } // 서리 · 독 · 안개 바닥 (점묘 그림 · 0.5초마다)
    else { w.cpF(P, 'splat', { x: c.x, y: c.y + 2, r: r * 0.6, dur, bubble: true }); w.stgZone(c.x, c.y, r, dur, 0.5, { mul: P.mul }, null, P); }
  },
  // 갈라져 흩어지는 작은 탄
  // 갈래 (o.var, data/skillstage.js 가 고르게 나눈다): 0 한꺼번에 사방 · 1 바람개비(돌아가며 하나씩) · 2 두 겹(엇갈린 두 바퀴) · 3 던져 올려 둘레에 떨어진다 · 4 잠깐 멈췄다 적을 찾아간다
  split(w, P, x, y, tg, o) {
    const n = o.n || 4, a0 = SR(w) * TAU, sk = o.skin || P.skin, sp = o.speed || 200, rg = o.range || 90, v = o.var || 0;
    if (v === 1) { for (let i = 0; i < n; i++) w.cpLater(i * 0.05, () => w.cpShot(P, x, y - 4, a0 + i * 2.4, sp, rg, P.mul, { skin: sk, homing: !!o.homing })); w.cpF(P, 'swirl', { x, y, r: 14, n: 3, dur: 0.4 + n * 0.05, twist: true }); return; }
    if (v === 2) { const h = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const b = i < h, k = b ? i : i - h, m = b ? h : n - h; w.cpLater(b ? 0 : 0.16, () => w.cpShot(P, x, y - 4, a0 + (k + (b ? 0 : 0.5)) / m * TAU, b ? sp : sp * 0.75, rg, P.mul, { skin: sk, homing: !!o.homing })); } w.cpF(P, 'rays', { x, y: y - 4, r: 10, n: h }); return; }
    if (v === 3) { for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, d = rg * (0.45 + SR(w) * 0.4), c = w.groundPoint(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7); w.cpLater(i * 0.03, () => { w.emit({ t: 'fin', s: 'mortar', pal: P.pal, skin: P.skin, x, y: y - 8, x2: c.x, y2: c.y, h: 26 + SR(w) * 12, dur: 0.4, small: true }); w.cpLater(0.4, () => { for (const e of w.enemiesNear(c.x, c.y, 16)) w.cpDmg(P, e, P.mul); }); }); } return; }
    if (v === 4) { for (let i = 0; i < n; i++) w.cpShot(P, x, y - 4, a0 + (i / n) * TAU, sp * 0.55, rg * 1.6, P.mul, { skin: sk, homing: true }); w.cpF(P, 'glyph', { x, y: y + 2, r: 14, dur: 0.5 }); return; }
    for (let i = 0; i < n; i++) w.cpShot(P, x, y - 4, a0 + (i / n) * TAU, sp, rg, P.mul, { skin: sk, homing: !!o.homing }); w.cpF(P, 'rays', { x, y: y - 4, r: 12, n });
  },
  // 땅이 사방으로 갈라진다
  // 갈래: 0 사방으로 갈라짐 · 1 적에서 적으로 이어 달리는 금
  quake(w, P, x, y, tg, o) {
    const n = o.n || 4, L = o.len || 60, a0 = SR(w) * TAU, hit = new Set();
    if ((o.var || 0) === 1) { let cx = x, cy = y; const seen = new Set(); for (let i = 0; i < Math.max(3, Math.ceil(n * 0.75)); i++) { let e = null, bd = L * 1.6; for (const q of w.enemies) { if (!AT(q) || seen.has(q.id)) continue; const dd = Math.hypot(q.x - cx, q.y - cy); if (dd < bd) { bd = dd; e = q; } } let x2, y2; if (e) { seen.add(e.id); x2 = e.x; y2 = e.y; } else { const a = a0 + i * 1.9; x2 = cx + Math.cos(a) * L * 0.7; y2 = cy + Math.sin(a) * L * 0.5; } const X1 = cx, Y1 = cy, X2 = x2, Y2 = y2; w.cpLater(i * 0.08, () => { w.cpF(P, 'crack', { x1: X1, y1: Y1 + 2, x2: X2, y2: Y2 + 2 }); for (const q of w.enemies) if (AT(q) && !hit.has(q.id) && distToSeg(q.x, q.y, X1, Y1, X2, Y2) < q.r + 8) { hit.add(q.id); w.cpDmg(P, q, P.mul); } }); cx = x2; cy = y2; } return; }
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L * 0.7; w.cpF(P, 'crack', { x1: x, y1: y + 2, x2, y2: y2 + 2 }); for (const e of w.enemies) if (AT(e) && !hit.has(e.id) && distToSeg(e.x, e.y, x, y, x2, y2) < e.r + 8) { hit.add(e.id); w.cpDmg(P, e, P.mul); } }
    w.emit({ t: 'shake', v: 3 });
  },
  // 하늘에서 벼락 (그 자리 · 가까운 적 여럿)
  strike(w, P, x, y, tg, o) {
    const n = o.n || 1, skip = new Set();
    for (let i = 0; i < n; i++) { let t = i === 0 && tg ? tg : null; if (!t) { let bd = o.r || 110; for (const e of w.enemies) { if (!e || e.dead || e.hidden || skip.has(e.id)) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; t = e; } } } if (!t && i) continue; /* 벼락마다 다른 적 (예전엔 늘 가장 가까운 하나라 n이 먹지 않았다) */ const gx = t ? t.x : x, gy = t ? t.y : y; if (t) skip.add(t.id);
      w.delayed.push({ t: i * 0.1, run: () => { if (w.state !== 'play') return; w.cpF(P, 'bolt', { x1: gx + 4, y1: gy - 80, x2: gx, y2: gy - 2, w: 2 + P.lv * 0.4 }); w.cpF(P, 'rays', { x: gx, y: gy - 2, r: 10, n: 6 }); for (const e of w.enemiesNear(gx, gy, 14)) { w.cpDmg(P, e, P.mul); if (o.stun) w.stunE(e, e.def.elite ? o.stun * 0.35 : o.stun); } } }); }
  },
  // 그 자리에 문양 · 종 · 감옥 · 주먹: 가까운 적에게
  bell(w, P, x, y, tg, o) { w.cpF(P, 'bell', { x, y: y - 30, r: 10, dur: 1 }); for (const e of w.enemiesNear(x, y, o.r || 50)) { w.cpDmg(P, e, P.mul); w.stunE(e, e.def.elite || e.def.boss ? (o.stun || 1) * 0.35 : o.stun || 1); } },
  rain(w, P, x, y, tg, o) { (w.cpZones ||= []).push({ x, y, r: o.r || 40, t: o.dur || 3, tick: 0, mul: P.mul, P, rain: true }); },
  // 내 둘레로 퍼지는 고리
  // 갈래: 0 그 자리 터짐 · 1 물결로 번져 나간다 (지나갈 때 맞는다)
  ring(w, P, x, y, tg, o) { if ((o.var || 0) === 1) { FINALES.ripple(w, P, x, y, tg, { n: 1, r: (o.r || 50) * 1.1 }); for (const e of w.enemiesNear(x, y, (o.r || 50) * 1.1)) { if (o.knock && !e.def.elite && !e.def.boss) { const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * o.knock; e.kby += dy / l * o.knock; } if (o.stun) w.stunE(e, e.def.elite ? o.stun * 0.35 : o.stun); } return; } STG_KINDS.ring0(w, P, x, y, tg, o); },
  ring0(w, P, x, y, tg, o) { const r = o.r || 50; if (HARD.has(P.pal)) { w.emit({ t: 'golemLand', x, y, r: r * 0.8 }); if (!EARTHY.has(P.pal)) w.cpF(P, 'rays', { x, y: y - 4, r: r * 0.5, n: 10 }); } else { w.cpF(P, 'burst', { x, y: y - 4, r: r * 0.5 }); w.cpF(P, 'rays', { x, y: y - 4, r: r * 0.9, n: 14 }); } for (const e of w.enemiesNear(x, y, r)) { w.cpDmg(P, e, P.mul); if (o.knock && !e.def.elite && !e.def.boss) { const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * o.knock; e.kby += dy / l * o.knock; } if (o.stun) w.stunE(e, e.def.elite ? o.stun * 0.35 : o.stun); } },
  // 잔상이 그 적을 한 번 더 벤다
  clone(w, P, x, y, tg, o) { const n = o.n || 1; for (let i = 0; i < n; i++) w.cpLater(i * 0.12, () => { const t = AT(tg) ? tg : w.stgNear(x, y, 120); if (t) w.corePerk(P, t, t); }); },
  // 나에게: 보호막 · 회복
  guard(w, P, x, y, tg, o) { const p = w.player; p.shield = Math.min(w.d.maxHp * 0.8, (p.shield || 0) + w.d.maxHp * (o.v || 0.1)); if ((o.var || 0) === 1) w.cpF(P, 'swirl', { x: p.x, y: p.y - 4, r: 18, n: 3, dur: 0.6, twist: true }); /* 갈래 1: 몸을 감도는 바람 */ else w.cpF(P, 'rays', { x: p.x, y: p.y - 10, r: 16, n: 10 }); /* 보호막은 몸 테두리 빛으로 (석판으로 몸을 가리지 않게) */ w.emit({ t: 'text', x: p.x, y: p.y - 26, text: `보호막 ${Math.round((o.v || 0.1) * 100)}%`, color: '#cfe8ff' }); },
  mend(w, P, x, y, tg, o) { const p = w.player; w.cpF(P, 'pillar', { x: p.x, y: p.y + 2, r: 10, h: 30 }); w.heal(w.d.maxHp * (o.v || 0.05), 'support'); for (const m of w.mates()) w.healMate(m, m.maxHp * (o.v || 0.05)); },
};

Object.assign(STG_KINDS, FINALES); // 5단계 마무리 (sim/finale.js)

export const SkillStageMethods = {
  // 이 스킬을 준 핵의 단계 (끼운 각인 중 가장 높은 것 · 각인 없이 쓰면 1)
  coreStage(id) {
    const lo = this.b.lo || {}; let s = 0;
    for (const eid of Object.values(lo.engravings || {})) if (eid && engravingSkillFor(eid, this.b.race) === id) s = Math.max(s, lo.coreLv?.[eid] || 1);
    return s || 1;
  },
  // 질풍 사격 4단계: 굵은 바람 화살 하나 · 곁의 적을 줄 쪽으로 끌어당기며 꿰뚫는다
  galeSpear(op, ctx) {
    const p = this.player, a = this.aimFix(Math.atan2(p.aimY, p.aimX)), mz = this.muzzle(a), sp = 560, rg = (op.range || 280) * 1.15;
    const pr = { owner: 'p', x: mz.x, y: mz.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rg / sp, maxLife: rg / sp, dmg: 0, type: 'phys', pierce: 99, hit: new Set(), splash: 0,
      color: '#86dcc8', kind: 'skill', skind: 'arrow', elem: ctx.elem, big: true, rot: a, ox: mz.x, oy: mz.y, gale: 4, straight: true,
      skillHit: (e) => { this.skillHit(e, op, ctx, 4.2); this.emit({ t: 'fin', s: 'galeCut', pal: 'wind', x: e.x, y: e.y - 8, ang: a, dur: 0.26, big: true }); } };
    pr.onFly = (q) => { const c = Math.cos(a), s = Math.sin(a); for (const e of this.enemiesNear(q.x, q.y, 54)) { if (q.hit.has(e.id)) continue; if (Math.hypot(e.x - q.x, e.y - q.y) < e.r + 18) { q.hit.add(e.id); q.skillHit(e, q); continue; } if (e.def.boss) continue; const rx = e.x - q.x, ry = e.y - q.y, side = -rx * s + ry * c; e.kbx += s * side * 9; e.kby -= c * side * 9; } };
    this.projs.push(pr);
    this.emit({ t: 'shake', v: 2 });
  },
  // 질풍 사격 5단계: 굵은 바람 줄기가 쫙 뻗고 · 둘레를 도는 회오리가 줄 쪽으로 빨아들이며 여러 번 벤다 · 지나간 땅이 파인다
  galeBeam(op, ctx) {
    const p = this.player, a = this.aimFix(Math.atan2(p.aimY, p.aimX)), mz = this.muzzle(a), len = this.rayLen(mz.x, mz.y, a, 320);
    const x2 = mz.x + Math.cos(a) * len, y2 = mz.y + Math.sin(a) * len, at = 0.16, spin = 0.75, c = Math.cos(a), s = Math.sin(a);
    this.emit({ t: 'fin', s: 'galeBeam', pal: 'wind', x: mz.x, y: mz.y, x2, y2, gx: p.x, gy: p.y + 4, at, spin, dur: 3.2 });
    p.slowT = Math.max(p.slowT || 0, at + 0.2);
    const onLine = (e, wd) => distToSeg(e.x, e.y, mz.x, mz.y, x2, y2) < e.r + wd;
    this.cpLater(at, () => { this.emit({ t: 'shake', v: 5 }); this.emit({ t: 'hitstop', v: 0.06 }); for (const e of this.enemies) if (AT(e) && onLine(e, 14)) this.skillHit(e, op, ctx, 4); });
    for (let k = 1; k <= 5; k++) this.cpLater(at + k * spin / 5, () => { // 회오리: 줄 쪽으로 빨아들이고 벤다
      for (const e of this.enemies) { if (!AT(e) || !onLine(e, 64)) continue; if (!e.def.boss) { const side = -(e.x - mz.x) * s + (e.y - mz.y) * c; e.kbx += s * side * 7; e.kby -= c * side * 7; } if (onLine(e, 30)) this.skillHit(e, op, ctx, 0.8); }
    });
  },
  stageProj(pr, op, ctx) {
    const st = ctx.cs || 1, R = RUN[ctx.id];
    if (st < 2 || !STAGES[ctx.id]) return;
    if (R?.proj) { R.proj(this, pr, op, ctx, st); return; }
    const S = ctx.stg; if (!S) return;
    if (S.big) pr.pxScale = (pr.pxScale || 1) * S.big;
    if (S.has.trail) { const acc = S.byT.trail.map(() => 0); const f0 = pr.onFly; pr.onFly = (q) => { f0?.(q); S.byT.trail.forEach((f, i) => { if ((acc[i] += 1 / 60) < (f[2]?.every || 0.06)) return; acc[i] = 0; this.stgDo(f, ctx, q.x, q.y, null); }); }; }
    if (S.has.end && !pr.stgMain) { pr.stgMain = true; ctx.stgProjLed = true; const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); if (ctx.stgEnded) return; ctx.stgEnded = true; for (const f of S.byT.end) this.stgDo(f, ctx, q.x, q.y, null); }; }
  },
  // ── 일반 단계 (data/skillstage.js 의 fx 목록) ──
  // 스킬을 쓸 때: 크기 · 세기 · 수 · 중첩 · 메아리를 ctx 에 싣고 「쓸 때」 기술을 일으킨다
  stageCast(ctx, def, opt) {
    const st = ctx.cs || 1; if (st < 2 || opt.weapon) return;
    if (!opt.stgEcho) this.seeCast(ctx); // 단계마다 눈에 띄는 한 가지 (sim/stagesee.js)
    if (RUN[ctx.id]) { if (RUN[ctx.id].cast && !opt.stgEcho) RUN[ctx.id].cast(this, ctx, def, opt, st); return; } // 손으로 짠 단계 (sim/handstage.js)
    const S = stageSpec(ctx.id, st); if (!S) return;
    if (!opt.stgEcho) { ctx.stg = S; ctx.stgHits = 0; ctx.stgFirst = false; }
    if (S.big) ctx.sizeK = (ctx.sizeK || 1) * S.big;
    if (S.pow) ctx.bonus *= opt.stgEcho ? 1 : S.pow;
    if (S.more) ctx.moreN = S.more;
    if (S.stk) ctx.stkAdd = S.stk;
    if (S.dur) ctx.durK = S.dur;
    if (opt.stgEcho) return; // 메아리는 기술을 다시 일으키지 않는다
    const p = this.player, a = Math.atan2(p.aimY, p.aimX);
    const tp = ctx.target && !ctx.target.dead ? { x: ctx.target.x, y: ctx.target.y } : ctx.point || { x: p.x + Math.cos(a) * 90, y: p.y + Math.sin(a) * 90 };
    for (const f of S.byT.cast) this.stgDo(f, ctx, p.x, p.y, null);
    for (const f of S.byT.aim) this.stgDo(f, ctx, tp.x, tp.y, ctx.target);
    if (S.echo) this.delayed.push({ t: S.echo[0], run: () => { if (this.state === 'play') this.execSkill(def, 0, ctx.id, { ...opt, stgEcho: true, echo: S.echo[1], slot: opt.slot }); } });
    const dl = Math.max(0, ...def.do.map((o) => o.delay || 0)) + 0.6;
    if (S.has.end || S.has.first) this.delayed.push({ t: dl, run: () => { if (ctx.stgFirst || ctx.stgEnded || this.state !== 'play') return; ctx.stgEnded = true; for (const f of S.byT.end) this.stgDo(f, ctx, tp.x, tp.y, null); } }); // 아무도 못 맞혔으면 겨눈 자리에서
  },
  // 스킬이 맞혔을 때 (skillHit) · 쓰러뜨렸을 때
  stageHit(e, ctx) {
    const S = ctx.stg; if (!S) return;
    if (e.dead) { if (!ctx.stgKills) ctx.stgKills = 0; if (ctx.stgKills++ < 3) for (const f of S.byT.kill) this.stgDo(f, ctx, e.x, e.y, e); return; }
    if (!ctx.stgFirst) { ctx.stgFirst = true; for (const f of S.byT.first) this.stgDo(f, ctx, e.x, e.y, e); if (!ctx.stgEnded && !ctx.stgProjLed) { ctx.stgEnded = true; for (const f of S.byT.end) this.stgDo(f, ctx, e.x, e.y, e); } }
    if ((ctx.stgHits = (ctx.stgHits || 0) + 1) <= 3) for (const f of S.byT.hit) this.stgDo(f, ctx, e.x, e.y, e);
  },
  // 기술 하나: [깨어나는 때, 종류, { mul · r · n · dur · len · stun · v · pal · delay }]
  stgDo(f, ctx, x, y, e) {
    const [, k, o = {}] = f, st = ctx.cs || 2, S = ctx.stg;
    const th = THEMES[o.pal || S.th] || THEMES.metal;
    const elemType = ctx.def.scale === 'mag' || (ctx.elem && ctx.elem !== 'phys') ? 'mag' : 'phys';
    const P = { k, pal: th.pal, skin: o.skin || th.skin, st: o.st === undefined ? th.st : o.st, type: elemType, lv: st, th,
      mul: (o.mul ?? 0.3) * ctx.bonus / (ctx.bal || 1), r: o.r, n: o.n, dur: o.dur, len: o.len, stun: o.stun, v: o.v, pat: o.pat, key: ctx.id + k };
    const run = () => {
      if (o.me) { x = this.player.x; y = this.player.y; } // 그때의 내 자리 (순간이동 · 돌진한 뒤)
      const tg = e && !e.dead ? e : this.stgNear(x, y, 120);
      const fn = STG_KINDS[k];
      if (fn) fn(this, P, x, y, tg, o, ctx); else this.corePerk(P, tg, { x, y });
    };
    if (o.delay) this.delayed.push({ t: o.delay, run: () => { if (this.state === 'play') run(); } }); else run();
  },
  stgNear(x, y, r) { let b = null, bd = r; for (const e of this.enemies) { if (!e || e.dead || e.hidden) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; b = e; } } return b; },
  // 바닥에 남아 0.5초마다 치는 자리 (불씨 · 불바다)
  stgZone(x, y, r, dur, every, op, ctx, P) {
    (this.stgZones ||= []).push({ x, y, r, t: dur, every, tick: 0, op, ctx, P, hitT: new Map() });
  },
  updateStgZones() {
    this.updateHand(); // 손으로 짠 단계의 움직이는 것들 (sim/handstage.js)
    const L = this.stgZones; if (!L?.length) return;
    for (const z of L) {
      z.t -= 1 / 60;
      for (const e of this.enemiesNear(z.x, z.y, z.r)) {
        const last = z.hitT.get(e.id) ?? -9;
        if (this.t - last < z.every) continue;
        z.hitT.set(e.id, this.t); if (z.P) this.cpDmg(z.P, e, z.op.mul); else this.skillHit(e, z.op, z.ctx);
      }
    }
    this.stgZones = L.filter((z) => z.t > 0);
  },
  // 화염 작렬이 터진 자리
  stgFlameEnd(q, op, ctx, st) {
    const x = q.x, y = q.y;
    const hitAround = (cx, cy, r, mul, stacks) => { for (const e of this.enemiesNear(cx, cy, r)) this.skillHit(e, { mul, stacks }, ctx); };
    if (st === 2) this.emit({ t: 'stgBurst', x, y, r: 16 });
    if (st >= 3) { // 겹불: 둘레 세 곳에서 불기둥이 차례로 솟는다
      this.emit({ t: 'stgBurst', x, y, r: 18 + (st - 3) * 4, field: st >= 4 });
      const a0 = SR(this) * TAU, n = st >= 5 ? 5 : 3, d = st >= 5 ? 34 : 24;
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * TAU, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.7;
        this.delayed.push({ t: 0.12 + i * 0.09, run: () => { if (this.solid(px, py)) return; this.emit({ t: 'stgPillar', x: px, y: py, h: st >= 5 ? 84 : 56, quiet: i > 0 }); hitAround(px, py, 16, 0.45, 1); } });
      }
    }
    if (st >= 4) { // 불바다: 3초 동안 타는 땅
      const r = st >= 5 ? 50 : 38;
      this.emit({ t: 'stgScorch', x, y: y + 4, r, dur: 3 });
      this.stgZone(x, y + 4, r, 3, 0.5, { mul: 0.14, stacks: 1 }, ctx);
    }
    if (st >= 5) { // 작은 태양: 사방 불줄기 · 돌던 불덩이 셋이 흩어져 터진다
      this.emit({ t: 'hornFlare', x, y, r: 62 });
      hitAround(x, y, 62, 1.1, 2);
      for (const [i, k] of (q.stgKids || []).entries()) {
        const a = (i / 3) * TAU + SR(this) * 0.6, sp = 220;
        Object.assign(k, { ghost: false, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.3, maxLife: 0.3, pierce: 0, fast: 1, stgKid: false,
          skillHit: () => {}, onEnd: (kk) => { this.emit({ t: 'stgBurst', x: kk.x, y: kk.y, r: 14, field: true }); hitAround(kk.x, kk.y, 26, 0.5, 1); } });
      }
    }
  },
};
Object.assign(SkillStageMethods, HandStageMethods, StageSeeMethods, { isHandStage(id) { return !!HAND_RUN[id]; } });
