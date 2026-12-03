// 용병 (2026-12-03 · data/guild.js): 탑을 함께 오르는 AI 동료. 동료(allies) 목록에 kind 'merc'로 들어가 적이 노리고 · 때리고 · 지원 각인이 닿는다
// - 능력치는 플레이어와 같은 계산(computeBuild): 종족 · 레벨 · 포지션 배분 · 장비 · 핵(각인)의 능력치
// - 포지션 AI: 방패 = 내 둘레의 적에게 붙어 끌어당김 · 근접 = 소환체 · 가까운 적부터 · 원거리 = 거리를 두고 쏜다 · 지원 = 다친 쪽 회복 · 보호막
// - 핵 스킬: 용병이 가진 핵의 스킬을 몬스터 핵 스킬과 같은 모양(돌진 · 일직선 · 원 · 둘레 · 강화)으로 적에게 쓴다 (sim/moncores.js 모양표)
// - 쓰러지면 그 등반에서 빠진다
import { DT } from './world.js';
import { computeBuild } from './build.js';
import { pointsAt } from '../data/races.js';
import { ROLES, mercAlloc } from '../data/guild.js';
import { ENGRAVING_SKILLS, SKILLS } from '../data/skills.js';
import { ENGRAVINGS } from '../data/engravings.js';
import { SHAPE_OF } from './moncores.js';
import { SUP_SKILLS } from '../data/supporteng.js';

const SLOT_KEYS = ['head', 'arm', 'heart', 'leg', 'back'];
export function mercBuild(m) {
  const slots = {}; (m.cores || []).filter((id) => ENGRAVINGS[id]).slice(0, 5).forEach((id, i) => (slots[SLOT_KEYS[i]] = id));
  return computeBuild({ race: m.race, level: m.lv, alloc: mercAlloc(m.role, pointsAt(m.lv)), engravings: slots, gear: { weapon: m.weapon, ...(m.off ? { off: m.off } : {}), ...(m.armor ? { armor: m.armor } : {}) } });
}
// 용병의 핵 스킬: 스킬 그림(fx)으로 모양을 고른다 (지원 각인 스킬은 지원 행동)
export function mercSkills(m) {
  const out = [];
  for (const eid of m.cores || []) {
    const sk = ENGRAVING_SKILLS[eid], d = sk && SKILLS[sk]; if (!d) continue;
    if (SUP_SKILLS[sk]) { out.push({ eid, name: d.name, shape: 'sup', sk, cd: 2 + out.length }); continue; }
    const shape = ['방어', '강화', '준비', '소환'].includes(d.role) ? 'buff' : SHAPE_OF[d.fx] || (d.kind === 'spell' ? 'circle' : d.kind === 'shoot' || d.kind === 'throw' ? 'ray' : 'nova');
    out.push({ eid, name: d.name, shape, elem: d.elem || null, cd: 3 + out.length * 1.5 });
  }
  return out;
}
export const MERC_K = { skill: 1.8, sup: { heal: 0.12, shield: 0.15 }, skillCd: [6, 9] };

export const MercMethods = {
  // 등반의 용병들을 이 층에 세운다 (snap: { ...용병, hpFrac, down }) · 적 체력 ×(1 + 0.6 × 용병 수)
  addMercs(snaps, hpPer = 0.6) {
    const p = this.player, list = snaps.filter((m) => !m.down);
    list.forEach((m, i) => {
      const b = mercBuild(m), d = b.derived, R = ROLES[m.role] || ROLES.melee;
      const ang = Math.PI * (0.6 + i * 0.27), x = p.x + Math.cos(ang) * 22, y = p.y + Math.sin(ang) * 14;
      const mag = m.role === 'support' || (d.magAtk > d.physAtk);
      const al = {
        id: this.nextId++, kind: 'merc', perm: true, t: 1e9, max: 1e9, mid: m.id, name: m.name, race: m.race, role: m.role, lv: m.lv, color: R.color,
        x: this.blocked(x, y, 5) ? p.x : x, y: this.blocked(x, y, 5) ? p.y : y, r: 6, dir: 1, moving: false,
        maxHp: d.maxHp, hp: Math.max(1, d.maxHp * (m.hpFrac ?? 1)), shield: 0, st: {},
        atk: (mag ? d.magAtk : Math.max(d.physAtk, d.dexAtk || 0)) * (d.dmgMul || 1), type: mag ? 'mag' : 'phys',
        dr: { phys: d.physDR || 0, mag: d.magDR || 0 }, speed: 62 * (d.moveSpeed || 1), period: R.period / Math.max(0.5, d.atkSpeed || 1), range: R.range,
        atkCd: 0.5 + i * 0.2, skills: mercSkills(m), skCd: 2 + i, tauntCd: 1.5, healCd: 1, shieldCd: 3,
        held: { id: m.weapon, toward: 0, swingT: 0, swingMax: 0 }, raceLook: m.race,
      };
      this.allies.push(al);
    });
    this.mercN = list.length;
    if (list.length) { const k = 1 + hpPer * list.length; this.mercHpMul = k; for (const e of this.enemies) if (!e.dead && !e.mercScaled) { e.mercScaled = true; e.maxHp *= k; e.hp *= k; } }
  },
  mercList() { return this.allies.filter((a) => a.kind === 'merc'); },
  // 층을 나갈 때: 체력 비율 · 쓰러짐을 다음 층으로
  mercSnapshot(snaps) {
    const live = new Map(this.mercList().map((a) => [a.mid, a]));
    return snaps.map((m) => { const a = live.get(m.id); return a ? { ...m, hpFrac: Math.max(0.05, a.hp / a.maxHp), down: a.hp <= 0 } : { ...m, down: true }; });
  },
  // 용병이 맞았다: 방어 · 보호막 (hurtPlayer · 도발 평타가 부른다)
  mercHurt(al, amount, type) {
    if (al.purifyT > 0 && false) return;
    let v = amount * (1 - (type === 'mag' ? al.dr.mag : al.dr.phys));
    if (al.shield > 0) { const a = Math.min(al.shield, v); al.shield -= a; v -= a; }
    al.hp -= v; al.hitFlash = 0.15;
    this.emit({ t: 'allyHurt', x: al.x, y: al.y, v });
    if (al.hp <= 0) { al.hp = 0; al.t = 0; this.emit({ t: 'text', x: al.x, y: al.y - 22, text: `${al.name} 쓰러짐`, color: '#ff8a7a' }); this.emit({ t: 'death', x: al.x, y: al.y, color: '#c8c0d0', big: false }); }
  },

  mercTick(al) {
    const p = this.player;
    if (al.hitFlash > 0) al.hitFlash -= DT;
    if (al.shield > 0) al.shield = Math.max(0, al.shield - al.maxHp * 0.01 * DT); // 보호막은 1초에 1%씩
    if (al.hot) { al.hp = Math.min(al.maxHp, al.hp + al.maxHp * al.hot.rate * DT); if ((al.hot.t -= DT) <= 0) al.hot = null; }
    if (al.purifyT > 0) al.purifyT -= DT;
    if (al.tauntT > 0) al.tauntT -= DT;
    for (const k of ['atkCd', 'skCd', 'tauntCd', 'healCd', 'shieldCd']) al[k] -= DT;
    const H = al.held; if (H.swingT > 0) H.swingT = Math.max(0, H.swingT - DT);
    if (al.busyT > 0) { al.busyT -= DT; al.moving = false; return; }
    const ok = (e) => this.targetable(e);
    const nearest = (x, y, r, f = () => true) => { let best = null, bd = r; for (const e of this.enemies) { if (!ok(e) || !f(e)) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } } return best; };
    // 지원: 다친 쪽을 먼저
    if (al.role === 'support') {
      const team = [p, ...this.mercList().filter((m) => m.hp > 0)], hpOf = (u) => (u === p ? p.hp / this.d.maxHp : u.hp / u.maxHp);
      const low = team.filter((u) => !(u === p && p.down)).sort((a, b) => hpOf(a) - hpOf(b))[0];
      if (low && hpOf(low) < 0.75 && al.healCd <= 0 && Math.hypot(low.x - al.x, low.y - al.y) < 150) {
        al.healCd = 4; const v = (low === p ? this.d.maxHp : low.maxHp) * MERC_K.sup.heal;
        if (low === p) this.heal(v, 'support'); else this.healMate(low, v);
        this.emit({ t: 'buff', x: low.x, y: low.y, color: '#9dffd8' }); this.emit({ t: 'text', x: low.x, y: low.y - 24, text: `+${Math.round(v)}`, color: '#9dffd8', small: true });
        H.swingMax = 0.35; H.swingT = 0.35; H.toward = Math.atan2(low.y - al.y, low.x - al.x); al.busyT = 0.3; return;
      }
      if (al.shieldCd <= 0 && this.enemies.some((e) => ok(e) && Math.hypot(e.x - p.x, e.y - p.y) < 160)) {
        al.shieldCd = 10;
        for (const u of team) { const M = u === p ? this.d.maxHp : u.maxHp; u.shield = Math.min(M * 0.6, (u.shield || 0) + M * MERC_K.sup.shield); this.emit({ t: 'buff', x: u.x, y: u.y, color: '#bfe0ff', bubble: true }); }
        al.busyT = 0.3; return;
      }
    }
    // 고를 적: 근접은 소환체 먼저 · 방패는 나를 노리는 적 · 나머지는 내 둘레의 가까운 적
    let tgt = null;
    if (al.role === 'melee') tgt = nearest(p.x, p.y, 220, (e) => e.summoned) || nearest(al.x, al.y, 200);
    else if (al.role === 'tank') tgt = nearest(p.x, p.y, 200, (e) => e.tgt === p) || nearest(p.x, p.y, 220);
    else tgt = nearest(al.x, al.y, 260);
    // 도발 (방패): 둘레의 적이 4초 동안 이 용병을 노린다
    if (al.role === 'tank' && al.tauntCd <= 0 && tgt && Math.hypot(tgt.x - al.x, tgt.y - al.y) < 90) {
      al.tauntCd = 8; al.tauntT = 4; let n = 0;
      for (const e of this.enemies) if (ok(e) && !e.def.boss && Math.hypot(e.x - al.x, e.y - al.y) < 100) { e.taunt = al; e.tauntT = 4; e.tgt = al; n++; }
      if (n) { this.emit({ t: 'skillAoe', x: al.x, y: al.y, r: 40, elem: 'dark', fx: 'taunt' }); this.emit({ t: 'text', x: al.x, y: al.y - 24, text: '이쪽이다!', color: '#7ab0ff', small: true }); }
    }
    // 핵 스킬
    if (tgt && al.skCd <= 0 && al.skills.length) { const S = al.skills[Math.floor(this.rng.range(0, al.skills.length)) % al.skills.length]; if (this.mercSkill(al, S, tgt)) return; }
    // 움직임: 적이 없으면 내 곁으로
    let gx, gy, want;
    if (!tgt) { const ang = (al.id * 1.7) % (Math.PI * 2); gx = p.x + Math.cos(ang) * 26; gy = p.y + Math.sin(ang) * 16; want = 6; }
    else if (al.role === 'ranged' || al.role === 'support') { // 거리를 두고: 적에게서 range의 80% 자리 (너무 가까우면 물러선다)
      const dx = al.x - tgt.x, dy = al.y - tgt.y, d = Math.hypot(dx, dy) || 1, k = al.range * 0.8;
      if (d < al.range * 0.55 || d > al.range) { gx = tgt.x + dx / d * k; gy = tgt.y + dy / d * k; want = 8; } else { gx = al.x; gy = al.y; want = 99; }
    } else { gx = tgt.x; gy = tgt.y; want = al.range - 2 + (tgt.r || 6); }
    const mx = gx - al.x, my = gy - al.y, md = Math.hypot(mx, my);
    if (md > want) { const sp = al.speed * (md > 120 ? 1.6 : 1) * DT; const nx = al.x + mx / md * sp, ny = al.y + my / md * sp; if (!this.blocked(nx, al.y, 4)) al.x = nx; if (!this.blocked(al.x, ny, 4)) al.y = ny; al.moving = true; if (Math.abs(mx) > 0.5) al.dir = mx > 0 ? 1 : -1; }
    else al.moving = false;
    if (Math.hypot(p.x - al.x, p.y - al.y) > 420) { al.x = p.x; al.y = p.y; } // 너무 떨어지면 곁으로 (길을 잃지 않게)
    // 평타
    if (tgt && al.atkCd <= 0) {
      const d = Math.hypot(tgt.x - al.x, tgt.y - al.y), reach = al.range + (tgt.r || 6);
      if (d <= reach + 2) {
        al.atkCd = al.period; const ang = Math.atan2(tgt.y - al.y, tgt.x - al.x); H.toward = ang; al.dir = Math.cos(ang) >= 0 ? 1 : -1;
        H.swingMax = Math.min(0.3, al.period * 0.4); H.swingT = H.swingMax;
        if (al.range > 60) { // 원거리 · 지원: 탄
          const sp = 300, dx = Math.cos(ang), dy = Math.sin(ang);
          this.projs.push({ owner: 'p', x: al.x, y: al.y - 6, vx: dx * sp, vy: dy * sp, life: d / sp + 0.25, dmg: al.atk, type: al.type, pierce: 0, hit: new Set(), color: al.role === 'support' ? '#9dffd8' : '#e8e0c8', kind: al.role === 'support' ? 'skill' : 'arrow', noTrigger: true, merc: true,
            skillHit: (e) => this.damageEnemy(e, al.atk, al.type, { src: 'merc' }) });
          this.emit({ t: 'shoot', x: al.x, y: al.y, ang, type: al.type });
        } else {
          this.damageEnemy(tgt, al.atk, al.type, { src: 'merc' });
          this.emit({ t: 'allyHit', x: tgt.x, y: tgt.y, kind: 'merc' });
        }
      }
    }
  },

  // 용병 핵 스킬 (몬스터판 모양을 적에게) · true면 쓰는 중
  mercSkill(al, S, tgt) {
    const [a, b] = MERC_K.skillCd, k = al.atk * MERC_K.skill, el = S.elem, type = el && el !== 'phys' ? 'mag' : al.type, d = Math.hypot(tgt.x - al.x, tgt.y - al.y);
    const ang = Math.atan2(tgt.y - al.y, tgt.x - al.x), dx = Math.cos(ang), dy = Math.sin(ang), H = al.held;
    if (S.shape === 'sup') { // 지원 각인 스킬: 회복 · 보호막 · 정화 (나와 용병 모두에게)
      const p = this.player, team = [p, ...this.mercList().filter((m) => m.hp > 0)], sk = S.sk;
      if (sk === 'bulwark' || sk === 'firstAid' || sk === 'mendHand' || sk === 'healSpring') { if (!team.some((u) => (u === p ? p.hp / this.d.maxHp : u.hp / u.maxHp) < 0.7)) return false; }
      al.skCd = this.rng.range(a, b) + 2;
      for (const u of team) {
        const M = u === p ? this.d.maxHp : u.maxHp, heal = (v) => (u === p ? this.heal(v, 'support') : this.healMate(u, v));
        if (sk === 'firstAid') heal(M * 0.15); else if (sk === 'mendHand' || sk === 'healSpring') u.hot = { t: 4, rate: 0.05 };
        else if (sk === 'wardShell') u.shield = Math.min(M * 0.6, (u.shield || 0) + M * 0.15);
        else if (sk === 'purify') { u.st = {}; u.purifyT = 2; }
        else if (sk === 'bulwark' && u === al) { al.tauntT = 2.5; }
      }
      this.emit({ t: 'buff', x: al.x, y: al.y, color: '#9dffd8' }); this.emit({ t: 'text', x: al.x, y: al.y - 24, text: S.name, color: '#9dffd8', small: true });
      al.busyT = 0.4; return true;
    }
    const near = S.shape === 'nova' ? d < 50 : S.shape === 'dash' ? d > 30 && d < 150 : S.shape === 'buff' ? true : d < 190;
    if (!near) return false;
    al.skCd = this.rng.range(a, b);
    this.emit({ t: 'text', x: al.x, y: al.y - 24, text: S.name, color: al.color, small: true });
    H.toward = ang; al.dir = dx >= 0 ? 1 : -1; H.swingMax = 0.35; H.swingT = 0.35;
    if (S.shape === 'buff') { al.atk *= 1.25; this.delayed.push({ t: 6, run: () => (al.atk /= 1.25) }); this.emit({ t: 'buff', x: al.x, y: al.y, color: al.color }); al.busyT = 0.3; return true; }
    if (S.shape === 'nova') { this.emit({ t: 'skillAoe', x: al.x, y: al.y, r: 50, elem: el || 'phys', fx: 'quake' }); for (const e of this.enemiesNear(al.x, al.y, 50)) this.damageEnemy(e, k, type, { src: 'merc' }); al.busyT = 0.35; return true; }
    if (S.shape === 'circle') { const x = tgt.x, y = tgt.y; this.emit({ t: 'skillAoe', x, y, r: 36, elem: el || 'phys', fx: 'burst' }); for (const e of this.enemiesNear(x, y, 36)) this.damageEnemy(e, k, type, { src: 'merc' }); al.busyT = 0.35; return true; }
    if (S.shape === 'ray') {
      const len = this.rayLen(al.x, al.y, ang, 200);
      this.emit({ t: 'skillLine', x1: al.x, y1: al.y, x2: al.x + dx * len, y2: al.y + dy * len, w: 10, elem: el || 'phys' });
      for (const e of this.enemies) { if (!this.targetable(e)) continue; const t = Math.max(0, Math.min(len, (e.x - al.x) * dx + (e.y - al.y) * dy)); if (Math.hypot(e.x - (al.x + dx * t), e.y - (al.y + dy * t)) < 10 + e.r) this.damageEnemy(e, k, type, { src: 'merc' }); }
      al.busyT = 0.35; return true;
    }
    // 돌진: 적까지 뚫고 들어가 친다
    const x0 = al.x, y0 = al.y, len = Math.min(150, d + 20);
    for (let i = 1; i <= 10; i++) { const nx = x0 + dx * len * i / 10, ny = y0 + dy * len * i / 10; if (this.blocked(nx, ny, 4)) break; al.x = nx; al.y = ny; }
    this.emit({ t: 'swing', x: al.x, y: al.y, ang, range: 30, arc: 0.6, type, dir: 1, dur: 0.14, thrust: true });
    for (const e of this.enemiesNear((x0 + al.x) / 2, (y0 + al.y) / 2, len / 2 + 6)) this.damageEnemy(e, k, type, { src: 'merc' });
    al.busyT = 0.3; return true;
  },
};
