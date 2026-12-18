// 몬스터가 자기 핵의 스킬을 쓴다 (2026-12-03 · 핵 체계)
// - 그 몬스터가 떨구는 핵(MONSTER_CORES) 중 스킬을 주는 것 하나를 몬스터판으로: 예고(원 · 선 · 겨눔)를 보고 피할 수 있게
// - 보통 몬스터는 셋 중 하나쯤만(35%) · 정예 · 이름난 적은 언제나 · 탑의 수호자 · 주인 · 탑 보스 기술(kit)이 있는 적은 쓰지 않는다(자기 기술이 있다)
// - 플레이어판보다 세다: 몬스터 공격력 × 1.4~1.7 (한 대 약 14~17%) · 대신 예고가 분명하다
// - 모양은 스킬 그림(fx)으로 고른다: 돌진(dash · blink · claws · bite …) · 일직선(arrow · bolt · dart · throw …) · 내 자리 원(rune · meteor · skyfall …) · 제 둘레 원(quake · spin · roar …) · 몸 강화(buff · enchant · parry …)
import { DT } from './world.js';
import { MONSTER_CORES, coreOwner } from '../data/cores.js';
import { ENGRAVING_SKILLS, SKILLS } from '../data/skills.js';

export const SHAPE_OF = {
  dash: 'dash', blink: 'dash', claws: 'dash', bite: 'dash', charge: 'dash', pounce: 'dash',
  arrow: 'ray', bolt: 'ray', dart: 'ray', throw: 'ray', wind: 'ray', ice: 'ray', beam: 'ray', lance: 'ray',
  rune: 'circle', meteor: 'circle', skyfall: 'circle', doom: 'circle', burst: 'circle', splash: 'circle', holy: 'circle', fog: 'circle', trap: 'circle', bubble: 'circle',
  quake: 'nova', spin: 'nova', roar: 'nova', slam: 'nova', smash: 'nova',
  buff: 'buff', enchant: 'buff', parry: 'buff', summon: 'buff', smoke: 'buff',
};
const BUFF_ROLES = new Set(['방어', '강화', '준비', '소환']);
export const MON_CORE = { normalChance: 0.35, cd: [7, 11], eliteCd: [5, 8], k: { dash: 1.5, ray: 1.4, circle: 1.7, nova: 1.6 }, wind: { dash: 0.7, ray: 0.75, circle: 0.9, nova: 0.8 } };

// 이 몬스터가 쓸 수 있는 핵 스킬 목록 (스킬 id · 모양 · 성질)
const CACHE = {};
export function monCoreSkills(defId) {
  const o = coreOwner(defId); if (CACHE[o]) return CACHE[o];
  const out = [];
  for (const eid of MONSTER_CORES[o] || []) {
    const sk = ENGRAVING_SKILLS[eid], d = sk && SKILLS[sk]; if (!d) continue;
    const shape = d.role === '소환' || d.fx === 'summon' ? 'summon' : BUFF_ROLES.has(d.role) ? 'buff' : SHAPE_OF[d.fx] || (d.kind === 'spell' ? 'circle' : d.kind === 'shoot' || d.kind === 'throw' ? 'ray' : 'nova');
    if (shape === 'buff') continue; // 몬스터가 써도 의미 없는 스킬(강화 · 방어)은 안 쓴다 — 핵은 떨구기만 · 소환은 제 동족을 부른다 (2026-12-13 사용자)
    out.push({ eid, sk, name: d.name, shape, elem: d.elem || null });
  }
  return (CACHE[o] = out);
}

export const MonCoreMethods = {
  // true면 이번 틱은 기술 중 (걷기 · 평타를 쉰다)
  monCoreTick(e, p, dist, frozen) {
    const def = e.def;
    if (e.mc === undefined) { // 처음 한 번: 쓸지 · 무엇을 쓸지 정한다
      const L = def.boss || e.kit || e.summoned || def.townsfolk || this.trial ? [] : monCoreSkills(e.defId);
      const strong = def.elite || e.champion || e.lair;
      e.mc = L.length && (strong || this.rng.chance(MON_CORE.normalChance)) ? { s: this.rng.pick(L), cd: this.rng.range(2, 4), t: 0, strong: !!strong } : null;
    }
    const M = e.mc; if (!M) return false;
    if (e.mcBuffT > 0 && (e.mcBuffT -= DT) <= 0) { e.atk /= 1.3; e.mcBuffT = 0; } // 몸 강화가 끝났다
    if (M.t > 0) { M.t -= DT; return true; } // 기술 동작 중
    if (frozen || e.silenceT > 0 || e.st.flee > 0) return false;
    if ((M.cd -= DT) > 0) return false;
    const S = M.s, sh = S.shape;
    const near = sh === 'nova' ? dist < 46 : sh === 'dash' ? dist > 40 && dist < 150 : sh === 'buff' ? dist < 120 : dist < 170;
    if (!near) { M.cd = 0.3; return false; }
    const [a, b] = M.strong ? MON_CORE.eliteCd : MON_CORE.cd; M.cd = this.rng.range(a, b);
    const k = (MON_CORE.k[sh] || 1.5) * e.atk, w = MON_CORE.wind[sh] || 0.8, el = S.elem, type = el && el !== 'phys' ? 'mag' : 'phys';
    // 기술 이름은 띄우지 않는다 (2026-12-13 사용자)
    this.emit({ t: 'windup', id: e.id });
    if (Math.abs(p.x - e.x) > 1) e.dir = p.x > e.x ? 1 : -1;
    if (sh === 'summon') { // 제 동족을 둘까지 부른다 (해골이 아니라 고블린이면 고블린) · 소환체 한도 그대로
      const n = Math.min(2, this.summonRoom(e)); M.t = 0.6;
      for (let i = 0; i < n; i++) { const a = this.rng.range(0, Math.PI * 2); let x = e.x + Math.cos(a) * 24, y = e.y + Math.sin(a) * 24; if (this.blocked(x, y, 6)) { x = e.x; y = e.y; }
        const m = this.makeEnemy(def.summon || def.adds || e.defId, x, y, { summoned: true, noAffix: true }); m.summoner = e.id; m.state = 'chase'; m.home = { ...(e.home || { x: e.x, y: e.y }) }; m.noLoot = true; m.mc = null; this.enemies.push(m); this.emit({ t: 'summon', x, y }); }
      return true;
    }
    if (sh === 'buff') { // 몸 강화: 6초 동안 공격 +30%
      M.t = 0.5; if (!(e.mcBuffT > 0)) e.atk *= 1.3; e.mcBuffT = 6;
      this.emit({ t: 'buff', x: e.x, y: e.y, color: '#ffcf7a' });
      return true;
    }
    if (sh === 'nova') { // 제 둘레를 친다
      const r = 52; M.t = w + 0.3;
      this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r, dur: w });
      const cx = e.x, cy = e.y; // 예고를 그린 자리에서
      this.delayed.push({ t: w, run: () => { if (e.dead) return; this.emit({ t: 'skillAoe', x: cx, y: cy, r, elem: el || 'phys', fx: 'quake' }); this.emit({ t: 'shake', v: 2 }); this.enemyArea(e, cx, cy, r, k, type); } });
      return true;
    }
    if (sh === 'circle') { // 내 자리에 떨어진다 (예고 동안 비키면 된다)
      const r = 38, x = p.x, y = p.y; M.t = 0.5;
      this.emit({ t: 'telegraphCircle', x, y, r, dur: w });
      this.delayed.push({ t: w, run: () => { if (e.dead) return; this.emit({ t: 'skillAoe', x, y, r, elem: el || 'phys', fx: 'burst' }); this.enemyArea(e, x, y, r, k, type); } });
      return true;
    }
    const ang = Math.atan2(p.y - e.y, p.x - e.x), dx = Math.cos(ang), dy = Math.sin(ang);
    if (sh === 'ray') { // 일직선: 예고 선 → 그 줄에 있으면 맞는다 (벽에서 끊긴다)
      const len = this.rayLen(e.x, e.y, ang, 190), wd = 12, x0 = e.x, y0 = e.y; M.t = w + 0.2;
      this.emit({ t: 'telegraph', id: e.id, x: x0, y: y0, dx, dy, len, w: wd * 2 }); // w = 온 굵기 (맞는 반폭 wd)
      this.delayed.push({ t: w, run: () => {
        if (e.dead) return;
        this.emit({ t: 'shoot', x: x0, y: y0, ang, type });
        this.emit({ t: 'skillLine', x1: x0, y1: y0, x2: x0 + dx * len, y2: y0 + dy * len, w: wd, elem: el || 'phys', foe: true });
        for (const q of this.coTargets()) { const t = Math.max(0, Math.min(len, (q.x - x0) * dx + (q.y - y0) * dy)); if (Math.hypot(q.x - (x0 + dx * t), q.y - (y0 + dy * t)) < wd + (q.r || 5)) { const pv = this.coTgt; this.coTgt = q === this.player ? null : q; this.hurtPlayer(k, type, e, { fromX: x0, fromY: y0 }); this.coTgt = pv; } }
      } });
      return true;
    }
    // 돌진: 겨눴다가 뚫고 지나간다 (지나간 길에 있으면 맞는다)
    const len = Math.min(170, dist + 50); M.t = w + 0.35;
    this.emit({ t: 'telegraph', id: e.id, x: e.x, y: e.y, dx, dy, len: len + e.r + 4, w: (e.r + 4) * 2 }); // 몸(반폭 e.r + 4)이 len 달린 길
    // 한 장면에 건너뛰면 순간이동처럼 보였다 (2026-12-15 사용자) → 0.22초 동안 실제로 달린다
    const N = 11, step = 0.02; let hit = false, stop = false;
    for (let i = 1; i <= N; i++) this.delayed.push({ t: w + step * i, run: () => {
      if (e.dead || stop) return;
      const nx = e.x + dx * len / N, ny = e.y + dy * len / N;
      if (this.blocked(nx, ny, e.r)) { stop = true; return; }
      e.x = nx; e.y = ny; e.face = dx < 0 ? -1 : 1;
      if (i === 1) this.emit({ t: 'swing', x: e.x, y: e.y, ang, range: 34, arc: 0.5, type, dir: 1, dur: 0.2, thrust: true });
      for (const q of this.coTargets()) if (!hit && Math.hypot(q.x - e.x, q.y - e.y) < e.r + (q.r || 5) + 4) { const pv = this.coTgt; this.coTgt = q === this.player ? null : q; this.hurtPlayer(k, type, e, { fromX: e.x - dx * 20, fromY: e.y - dy * 20 }); this.coTgt = pv; hit = q === this.player; }
    } });
    return true;
  },
};
