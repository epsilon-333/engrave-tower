// 스킬 핵 단계 (2026-12-15 사용자: 1~5단계 이펙트 · 기술이 확실히 달라야 모을 맛이 난다 · 정형화하지 말고 스킬마다 하나하나)
// 스킬마다 손으로 짠 단계 — 글은 data/skillstage.js · 여기는 실제 동작. 그림은 render/hornfx.js 의 stg… 사건
// World.prototype 에 붙는다 — this 는 World
import { STAGES } from '../data/skillstage.js';
import { engravingSkillFor } from '../data/skills.js';

const TAU = Math.PI * 2;

// 스킬마다: proj(pr, op, ctx, st) — 탄을 만든 뒤 · onFly / onEnd 를 단다
const RUN = {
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

export const SkillStageMethods = {
  // 이 스킬을 준 핵의 단계 (끼운 각인 중 가장 높은 것 · 각인 없이 쓰면 1)
  coreStage(id) {
    const lo = this.b.lo || {}; let s = 0;
    for (const eid of Object.values(lo.engravings || {})) if (eid && engravingSkillFor(eid, this.b.race) === id) s = Math.max(s, lo.coreLv?.[eid] || 1);
    return s || 1;
  },
  stageProj(pr, op, ctx) {
    const st = ctx.cs || 1, R = RUN[ctx.id];
    if (st < 2 || !R?.proj || !STAGES[ctx.id]) return;
    R.proj(this, pr, op, ctx, st);
  },
  // 바닥에 남아 0.5초마다 치는 자리 (불씨 · 불바다)
  stgZone(x, y, r, dur, every, op, ctx) {
    (this.stgZones ||= []).push({ x, y, r, t: dur, every, tick: 0, op, ctx, hitT: new Map() });
  },
  updateStgZones() {
    const L = this.stgZones; if (!L?.length) return;
    for (const z of L) {
      z.t -= 1 / 60;
      for (const e of this.enemiesNear(z.x, z.y, z.r)) {
        const last = z.hitT.get(e.id) ?? -9;
        if (this.t - last < z.every) continue;
        z.hitT.set(e.id, this.t); this.skillHit(e, z.op, z.ctx);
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
      const a0 = Math.random() * TAU, n = st >= 5 ? 5 : 3, d = st >= 5 ? 34 : 24;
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
        const a = (i / 3) * TAU + Math.random() * 0.6, sp = 220;
        Object.assign(k, { ghost: false, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.3, maxLife: 0.3, pierce: 0, fast: 1, stgKid: false,
          skillHit: () => {}, onEnd: (kk) => { this.emit({ t: 'stgBurst', x: kk.x, y: kk.y, r: 14, field: true }); hitAround(kk.x, kk.y, 26, 0.5, 1); } });
      }
    }
  },
};
