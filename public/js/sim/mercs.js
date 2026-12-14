// 용병 (2026-12-03 · data/guild.js): 탑을 함께 오르는 AI 동료. 동료(allies) 목록에 kind 'merc'로 들어가 적이 노리고 · 때리고 · 지원 각인이 닿는다
// - 능력치는 플레이어와 같은 계산(computeBuild): 종족 · 레벨 · 포지션 배분 · 장비 · 핵(각인)의 능력치
// - 포지션 AI: 방패 = 내 둘레의 적에게 붙어 끌어당김 · 근접 = 소환체 · 가까운 적부터 · 원거리 = 거리를 두고 쏜다 · 지원 = 다친 쪽 회복 · 보호막
// - 핵 스킬: 용병이 가진 핵의 스킬을 몬스터 핵 스킬과 같은 모양(돌진 · 일직선 · 원 · 둘레 · 강화)으로 적에게 쓴다 (sim/moncores.js 모양표)
// - 쓰러지면 그 등반에서 빠진다
import { DT } from './world.js';
import { computeBuild } from './build.js';
import { T_LIQUID } from './mapgen.js';
import { pointsAt } from '../data/races.js';
import { ROLES, mercAlloc, GUILD } from '../data/guild.js';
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
export const MERC_K = { revive: 0.3, skill: 1.8, sup: { heal: 0.12, shield: 0.15 }, skillCd: [6, 9] };

// 쉴 때 설 자리: 내 등 뒤 (x는 내가 보는 쪽의 반대로)
const MERC_FORM = [[26, -12], [26, 12], [42, 0], [12, -22]];

export const MercMethods = {
  // 등반의 용병들을 이 층에 세운다 (snap: { ...용병, hpFrac, down }) · 용병 수만큼 적이 많아지고 세진다 (GUILD.perMerc)
  addMercs(snaps, per = GUILD.perMerc) {
    const p = this.player, list = snaps.filter((m) => !m.down);
    list.forEach((m, i) => {
      const b = mercBuild(m), d = b.derived, R = ROLES[m.role] || ROLES.melee;
      const ang = Math.PI * (0.6 + i * 0.27), x = p.x + Math.cos(ang) * 22, y = p.y + Math.sin(ang) * 14;
      const mag = m.role === 'support' || (d.magAtk > d.physAtk);
      // 이동 속도: moveSpeed는 배율이 아니라 실제 속도(약 80) — 예전엔 62를 곱해 한 프레임에 수십 칸씩 튀었다 (지지직 · 순간이동 · 분열 버그, 2026-12-04)
      const al = {
        id: this.nextId++, kind: 'merc', perm: true, t: 1e9, max: 1e9, mid: m.id, name: m.name, race: m.race, role: m.role, lv: m.lv, color: R.color,
        x: this.blocked(x, y, 5) ? p.x : x, y: this.blocked(x, y, 5) ? p.y : y, r: 6, dir: 1, moving: false,
        maxHp: d.maxHp, hp: Math.max(1, d.maxHp * (m.hpFrac ?? 1)), shield: 0, st: {},
        atk: (mag ? d.magAtk : Math.max(d.physAtk, d.dexAtk || 0)) * (d.dmgMul || 1), type: mag ? 'mag' : 'phys',
        dr: { phys: d.physDR || 0, mag: d.magDR || 0 }, speed: (d.moveSpeed || 80) * 0.95, period: R.period / Math.max(0.5, d.atkSpeed || 1), range: R.range,
        atkCd: 0.5 + i * 0.2, skills: mercSkills(m), skCd: 2 + i, tauntCd: 1.5, healCd: 1, shieldCd: 3,
        held: { id: m.weapon, toward: 0, swingT: 0, swingMax: 0 }, raceLook: m.race,
      };
      this.allies.push(al);
    });
    this.mercN = list.length; this.mercRoster = snaps; // HUD 이름표 (쓰러진 용병도)
    if (!list.length) return;
    const n = list.length;
    this.mercHpMul = 1 + per.hp * n; this.mercAtkMul = 1 + per.atk * n;
    for (const e of this.enemies) if (!e.dead) this.mercScale(e);
    // 적 수: 아직 안 나온 물결에 같은 몬스터를 더 세운다 (보스 층은 보스 하나 그대로)
    const C = this.climb;
    if (C?.waves && !C.waves.some((wv) => wv.some((s) => s.boss))) {
      const k = 1 + per.count * n;
      C.waves = C.waves.map((wv) => { const out = [...wv], add = Math.round(wv.length * k) - wv.length; for (let i = 0; i < add; i++) { const s = wv[i % wv.length], a = this.rng.range(0, Math.PI * 2), x = s.x + Math.cos(a) * 14, y = s.y + Math.sin(a) * 14; out.push({ id: s.id, x: this.blocked(x, y, 7) ? s.x : x, y: this.blocked(x, y, 7) ? s.y : y }); } return out; });
      C.total = C.waves.reduce((a, wv) => a + wv.length, 0);
    }
  },
  mercScale(e) { // 용병과 함께: 적 체력 · 공격력 (한 번만)
    if (!this.mercHpMul || e.mercScaled) return;
    e.mercScaled = true; e.maxHp *= this.mercHpMul; e.hp *= this.mercHpMul; e.atk *= this.mercAtkMul || 1;
  },
  // 용병이 걷는 곳: 벽 · 그리고 하늘 층의 낭떠러지 가장자리(8 안)는 피한다 (2026-12-14 사용자: 동료가 하늘을 날아다닌다)
  mercBlocked(x, y, r) {
    if (this.blocked(x, y, r)) return true;
    if (!this.voidZone) return false;
    const v = (px, py) => this.tileAt(px, py) === T_LIQUID;
    return v(x, y + 3) || v(x - 8, y + 3) || v(x + 8, y + 3) || v(x, y - 5) || v(x, y + 11);
  },
  // 쓰러진 동료를 일으킨다 (야영지 · 쉼터 · 혼의 촛불) · 탑 안에서는 안 된다. 일으킨 수
  reviveMercs() {
    const r = this.mercRoster; if (!r?.length || this.climb) return 0;
    const snaps = this.mercSnapshot(r), n = snaps.filter((m) => m.down).length;
    if (!n) return 0;
    const keep = new Map(this.mercList().filter((a) => a.hp > 0).map((a) => [a.mid, a]));
    this.allies = this.allies.filter((a) => a.kind !== 'merc');
    this.addMercs(snaps.map((m) => ({ ...m, down: false, hpFrac: m.down ? 1 : m.hpFrac })));
    for (const a of this.mercList()) { const o = keep.get(a.mid); if (o) { a.x = o.x; a.y = o.y; } this.emit({ t: 'buff', x: a.x, y: a.y, color: '#9ad8ff' }); }
    this.emit({ t: 'text', x: this.player.x, y: this.player.y - 30, text: '동료가 일어났다', color: '#9ad8ff' });
    return n;
  },
  mercList() { return this.allies.filter((a) => a.kind === 'merc'); },
  // 층을 나갈 때: 체력 비율 · 쓰러짐을 다음 층으로
  mercSnapshot(snaps) {
    const live = new Map(this.mercList().map((a) => [a.mid, a]));
    // 쓰러진 용병은 이번 등반 동안 일어나지 않는다 (2026-12-14 사용자: 탑을 나갔다 다시 들어와야 함께한다)
    return snaps.map((m) => { if (m.down) return m; const a = live.get(m.id); return a && a.hp > 0 ? { ...m, hpFrac: Math.max(0.05, a.hp / a.maxHp), down: false } : { ...m, hpFrac: 0, down: true }; });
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
    if (al.dashT > 0) { // 돌진: 순간이동하지 않고 0.18초 동안 달려 들어간다
      al.dashT -= DT; const nx = al.x + al.dashV.x * DT, ny = al.y + al.dashV.y * DT;
      if (!this.mercBlocked(nx, ny, 4)) { al.x = nx; al.y = ny; } else al.dashT = 0;
      al.moving = true; if (al.dashT <= 0) al.dashDone?.(); return;
    }
    if (this.mercDodge(al)) return; // 예고가 보이면 먼저 피한다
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
    // 먼저 나선다: 내가 싸움을 시작하지 않아도 둘레(내 곁 300 · 제 곁 240)의 적에게 간다
    if (al.role === 'melee') tgt = nearest(p.x, p.y, 260, (e) => e.summoned) || nearest(al.x, al.y, 240) || nearest(p.x, p.y, 300);
    else if (al.role === 'tank') tgt = nearest(p.x, p.y, 220, (e) => e.tgt === p) || nearest(al.x, al.y, 240) || nearest(p.x, p.y, 300);
    else tgt = nearest(al.x, al.y, 280) || nearest(p.x, p.y, 300);
    // 도발 (방패): 둘레의 적이 4초 동안 이 용병을 노린다
    if (al.role === 'tank' && al.tauntCd <= 0 && tgt && Math.hypot(tgt.x - al.x, tgt.y - al.y) < 90) {
      al.tauntCd = 8; al.tauntT = 4; let n = 0;
      for (const e of this.enemies) if (ok(e) && !e.def.boss && Math.hypot(e.x - al.x, e.y - al.y) < 100) { e.taunt = al; e.tauntT = 4; e.tgt = al; n++; }
      if (n) { this.emit({ t: 'skillAoe', x: al.x, y: al.y, r: 40, elem: 'dark', fx: 'taunt' }); this.emit({ t: 'text', x: al.x, y: al.y - 24, text: '이쪽이다!', color: '#7ab0ff', small: true }); }
    }
    // 핵 스킬
    // 핵 스킬: 지금 상황에 가장 맞는 것을 고른다 (mercPickSkill · 쓸 만한 게 없으면 아껴 둔다)
    if (al.skCd <= 0 && al.skills.length) { const plan = this.mercPickSkill(al, tgt); if (plan && this.mercSkill(al, plan.S, plan.tgt || tgt)) return; }
    // 움직임: 적이 없으면 내 곁으로
    let gx, gy, want;
    if (!tgt) { // 싸움이 없으면 내 뒤에 줄지어 선다 (예전엔 내 몸 위에 겹쳐 섰다) · 자리가 벽이면 내 곁으로
      const L = (this.mercLead ??= { x: p.x, y: p.y, d: 1 }); // 내가 걸어간 쪽 (조준 방향은 마우스로 자꾸 바뀌어 줄이 좌우로 뒤집혔다)
      if (Math.hypot(p.x - L.x, p.y - L.y) > 24) { if (Math.abs(p.x - L.x) > 8) L.d = p.x > L.x ? 1 : -1; L.x = p.x; L.y = p.y; }
      const idx = Math.max(0, this.mercList().indexOf(al)), [ox, oy] = MERC_FORM[idx % MERC_FORM.length], fd = L.d;
      const cand = [[-fd * ox, oy], [fd * ox, oy], [-fd * ox * 0.6, oy * 1.8], [0, oy ? Math.sign(oy) * 26 : 26], [fd * ox * 0.6, -oy * 1.8]]; // 자리가 벽이면 거울 자리 · 옆자리
      const ok2 = ([cx, cy]) => !this.blocked(p.x + cx, p.y + cy, 5) && this.clearLine(p.x, p.y, p.x + cx, p.y + cy);
      const [cx, cy] = cand.find(ok2) || [0, 0]; gx = p.x + cx; gy = p.y + cy; want = 5;
    }
    else if (al.role === 'ranged' || al.role === 'support') { // 거리를 두고: 적에게서 range의 80% 자리 (너무 가까우면 물러선다)
      const dx = al.x - tgt.x, dy = al.y - tgt.y, d = Math.hypot(dx, dy) || 1, k = al.range * 0.8;
      if (d < al.range * 0.55 || d > al.range) { gx = tgt.x + dx / d * k; gy = tgt.y + dy / d * k; want = 8; } else { gx = al.x; gy = al.y; want = 99; }
    } else { gx = tgt.x; gy = tgt.y; want = al.range - 2 + (tgt.r || 6); }
    const mx = gx - al.x, my = gy - al.y, md = Math.hypot(mx, my);
    // 다른 용병과 겹치지 않게 살짝 비켜선다
    let sx = 0, sy = 0; for (const o of [...this.mercList(), p]) { if (o === al || o.hp <= 0) continue; const ox = al.x - o.x, oy = al.y - o.y, od = Math.hypot(ox, oy); if (od > 0.01 && od < 14) { sx += ox / od * (14 - od); sy += oy / od * (14 - od); } } // 나와도 겹치지 않게
    if (sx || sy) { const nx = al.x + sx * 4 * DT, ny = al.y + sy * 4 * DT; if (!this.mercBlocked(nx, ny, 4)) { al.x = nx; al.y = ny; } }
    // 넘치게 가지 않는다 (제자리에서 떨리지 않게)
    if (md > want) { // 벽을 돌아서 간다 (칸 단위 길찾기 · 몸이 걸리면 잠깐 길찾기로만) · 실제로 움직였을 때만 걷는 그림
      const sp = Math.min(md - want, al.speed * (md > 120 ? 1.5 : 1) * DT), [ux, uy] = this.pathDir(al, gx, gy), nx = al.x + ux * sp, ny = al.y + uy * sp, x0 = al.x, y0 = al.y;
      if (al.forcePath > 0) al.forcePath -= DT;
      if (this.mercInDanger(nx, ny) && !this.mercInDanger(al.x, al.y)) { al.moving = false; } else {
        if (!this.mercBlocked(nx, al.y, 4)) al.x = nx; if (!this.mercBlocked(al.x, ny, 4)) al.y = ny;
        const moved = Math.hypot(al.x - x0, al.y - y0);
        if (moved < sp * 0.25) { al.stuckT = (al.stuckT || 0) + DT; if (al.stuckT > 0.25) al.forcePath = 1.2; } else al.stuckT = Math.max(0, (al.stuckT || 0) - DT * 2);
        if (al.stuckT > 2.5 && !tgt) { al.x = p.x; al.y = p.y; al.stuckT = 0; } // 오래 끼면 (싸움 밖에서만) 내 곁으로
        if (moved > 0.05) { al.moving = true; al.moveHold = 0.25; } else al.moving = (al.moveHold = (al.moveHold || 0) - DT) > 0;
        if (Math.abs(mx) > 0.5 && md > want + 4) al.dir = mx > 0 ? 1 : -1;
      } }
    else al.moving = (al.moveHold = (al.moveHold || 0) - DT) > 0; // 잠깐 멈췄다 다시 걷는 사이엔 걷기 그림을 이어 간다 (달리기 ↔ 서기 깜빡임 없이)
    if (Math.hypot(p.x - al.x, p.y - al.y) > 560) { al.x = p.x; al.y = p.y; this.emit({ t: 'buff', x: al.x, y: al.y, color: al.color }); } // 아주 멀리 떨어져 길을 잃으면 곁으로 (화면 밖에서)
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
        } else { // 근접: 휘두르기(좌우 번갈아) → 칼이 지나가는 순간에 맞는다
          H.swingAng = ang; H.swingDir = (H.swingDir || 1) * -1; H.atkPeriod = al.period;
          this.emit({ t: 'swing', x: al.x, y: al.y, ang, range: al.range + 6, arc: 1.6, type: al.type, dir: H.swingDir, dur: H.swingMax });
          const e0 = tgt; this.delayed.push({ t: H.swingMax * 0.45, run: () => { if (al.hp <= 0 || e0.dead || Math.hypot(e0.x - al.x, e0.y - al.y) > reach + 10) return; this.damageEnemy(e0, al.atk, al.type, { src: 'merc' }); this.emit({ t: 'allyHit', x: e0.x, y: e0.y, kind: 'merc' }); } });
        }
      }
    }
  },

  // 예고(원 · 선) 안에 서 있으면 밖으로 달려 나간다 · true면 피하는 중
  mercInDanger(x, y) { // 이 자리가 아직 터지지 않은 예고 안인가 (피한 뒤 다시 걸어 들어가지 않게)
    for (const z of this.mercDanger || []) {
      if (z.end <= this.t) continue;
      if (z.c) { const d = Math.hypot(x - z.x, y - z.y); if (d < z.r + 6 && !(z.inner && d < z.inner)) return true; }
      else { const vx = z.x2 - z.x1, vy = z.y2 - z.y1, L2 = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((x - z.x1) * vx + (y - z.y1) * vy) / L2)); if (Math.hypot(x - (z.x1 + vx * t), y - (z.y1 + vy * t)) < z.w + 6) return true; }
    }
    return false;
  },
  mercDodge(al) {
    const L = this.mercDanger; if (!L?.length) return false;
    if (this.mercDangerT !== this.t) { this.mercDangerT = this.t; this.mercDanger = L.filter((z) => z.end > this.t); }
    let ex = 0, ey = 0;
    for (const z of this.mercDanger) {
      if (z.c) { let ox = al.x - z.x, oy = al.y - z.y, d = Math.hypot(ox, oy); if (z.inner && d < z.inner) continue; if (d < z.r + 6) { if (d < 0.5) { const a = (al.id * 2.4) % (Math.PI * 2); ox = Math.cos(a); oy = Math.sin(a); d = 1; } ex += ox / d; ey += oy / d; } } // 한가운데면 저마다 다른 쪽으로
      else { const vx = z.x2 - z.x1, vy = z.y2 - z.y1, L2 = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((al.x - z.x1) * vx + (al.y - z.y1) * vy) / L2)), px = z.x1 + vx * t, py = z.y1 + vy * t, d = Math.hypot(al.x - px, al.y - py);
        if (d < z.w + 6) { let nx = al.x - px, ny = al.y - py; if (d < 0.5) { nx = -vy; ny = vx; } const n = Math.hypot(nx, ny) || 1; ex += nx / n; ey += ny / n; } }
    }
    if (!ex && !ey) return false;
    const sp = al.speed * 1.4 * DT, a0 = Math.atan2(ey, ex);
    for (const da of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8, Math.PI]) { // 벽에 막히면 옆으로 비껴 나간다
      const nx = al.x + Math.cos(a0 + da) * sp, ny = al.y + Math.sin(a0 + da) * sp;
      if (!this.mercBlocked(nx, ny, 4)) { al.x = nx; al.y = ny; break; }
    }
    al.moving = true; if (Math.abs(ex) > 0.1) al.dir = ex > 0 ? 1 : -1;
    return true;
  },
  // 스킬 고르기 (2026-12-05 · 사용자: 적재적소에): 스킬마다 제 쿨타임 · 지금 쓰면 얼마나 좋은지 점수를 매겨 가장 좋은 것 하나 · 1점이 안 되면 아낀다
  //  - 둘레 치기(nova): 내 곁 50 안의 적 수 (정예 · 보스는 +1) — 하나뿐이면 아낀다
  //  - 내 자리 원(circle): 사거리 안에서 둘레에 적이 가장 많이 모인 적을 겨눈다
  //  - 일직선(ray): 그 줄 위에 서는 적 수
  //  - 돌진(dash): 근접 · 방패는 떨어진 적에게 붙을 때 · 원거리 · 지원은 쓰지 않는다(물러서 있어야 하니까)
  //  - 몸 강화(buff): 싸움이 붙었을 때만(둘레 120 안에 적 둘 이상이거나 보스 · 정예) · 켜져 있으면 다시 안 켠다
  //  - 지원: 회복은 누가 다쳤을 때(많이 다칠수록 높게) · 보호막은 적이 몰려오거나 예고가 깔렸을 때 · 정화는 상태이상이 걸렸을 때
  mercPickSkill(al, tgt) {
    const p = this.player, ok = (e) => this.targetable(e), big = (e) => e.def?.boss || e.def?.elite || e.champion;
    const near = (x, y, r) => { let n = 0; for (const e of this.enemies) if (ok(e) && Math.abs(e.x - x) < r + 8 && Math.abs(e.y - y) < r + 8 && Math.hypot(e.x - x, e.y - y) < r + (e.r || 6)) n += big(e) ? 2 : 1; return n; };
    const team = [p, ...this.mercList().filter((m) => m.hp > 0)], hpOf = (u) => (u === p ? p.hp / this.d.maxHp : u.hp / u.maxHp);
    const lowest = Math.min(...team.map(hpOf)), hurt = team.filter((u) => hpOf(u) < 0.7).length;
    const BAD = ['burn', 'poison', 'bleed', 'chill', 'frozen', 'stun', 'slow', 'curse', 'weak', 'shock'];
    const afflicted = team.filter((u) => u.st && BAD.some((k) => u.st[k] > 0 || (u.st[k] && typeof u.st[k] === 'object'))).length;
    const threat = near(p.x, p.y, 120) + near(al.x, al.y, 100), danger = (this.mercDanger || []).some((z) => z.end > this.t);
    let best = null, bs = 0.99;
    for (const S of al.skills) {
      if ((S.cdT || 0) > this.t) continue;
      let sc = 0, aim = tgt;
      if (S.shape === 'sup') {
        const sk = S.sk;
        if (sk === 'firstAid') sc = lowest < 0.45 ? 4 : lowest < 0.6 ? 2 : 0;
        else if (sk === 'mendHand' || sk === 'healSpring') sc = hurt >= 2 ? 3 : lowest < 0.65 ? 2 : 0;
        else if (sk === 'wardShell') sc = threat >= 3 || danger ? 2.5 : threat >= 1 && lowest < 0.6 ? 1.5 : 0;
        else if (sk === 'purify') sc = afflicted ? 1 + afflicted : 0;
        else if (sk === 'bulwark') sc = hpOf(al) < 0.5 && near(al.x, al.y, 80) >= 1 ? 3 : 0;
        else sc = lowest < 0.6 ? 1.5 : 0;
      } else if (!tgt) continue;
      else if (S.shape === 'buff') sc = !(al.buffT > this.t) && (threat >= 2 || big(tgt)) ? 1.6 : 0;
      else if (S.shape === 'nova') { const n = near(al.x, al.y, 50); sc = n >= 2 ? n : 0; }
      else if (S.shape === 'circle') { // 사거리 190 안에서 가장 많이 모인 곳
        let bn = 0; for (const e of this.enemies) { if (!ok(e) || Math.hypot(e.x - al.x, e.y - al.y) > 190) continue; const n = near(e.x, e.y, 36); if (n > bn) { bn = n; aim = e; } }
        sc = bn >= 2 ? bn : bn && big(aim) ? 1.5 : 0;
      } else if (S.shape === 'ray') {
        const d = Math.hypot(tgt.x - al.x, tgt.y - al.y); if (d > 190) continue;
        const dx = (tgt.x - al.x) / (d || 1), dy = (tgt.y - al.y) / (d || 1); let n = 0;
        for (const e of this.enemies) { if (!ok(e)) continue; const s = (e.x - al.x) * dx + (e.y - al.y) * dy; if (s < 0 || s > 200) continue; if (Math.hypot(e.x - (al.x + dx * s), e.y - (al.y + dy * s)) < 10 + (e.r || 6)) n += big(e) ? 2 : 1; }
        sc = n >= 2 ? n : n && (big(tgt) || this.enemies.filter(ok).length <= 2) ? 1.2 : 0;
      } else if (S.shape === 'dash') {
        const d = Math.hypot(tgt.x - al.x, tgt.y - al.y);
        sc = (al.role === 'melee' || al.role === 'tank') && d > 50 && d < 150 ? 1.5 + (big(tgt) ? 0.5 : 0) : 0;
      }
      if (sc > bs) { bs = sc; best = { S, tgt: aim }; }
    }
    return best;
  },
  // 용병 핵 스킬 (몬스터판 모양을 적에게) · true면 쓰는 중
  mercSkill(al, S, tgt) {
    tgt ||= al; // 지원 스킬은 적이 없어도 (싸움 사이 회복)
    const [a, b] = MERC_K.skillCd, k = al.atk * MERC_K.skill, el = S.elem, type = el && el !== 'phys' ? 'mag' : al.type, d = Math.hypot(tgt.x - al.x, tgt.y - al.y);
    const ang = Math.atan2(tgt.y - al.y, tgt.x - al.x), dx = Math.cos(ang), dy = Math.sin(ang), H = al.held;
    if (S.shape === 'sup') { // 지원 각인 스킬: 회복 · 보호막 · 정화 (나와 용병 모두에게)
      const p = this.player, team = [p, ...this.mercList().filter((m) => m.hp > 0)], sk = S.sk;
      if (sk === 'bulwark' || sk === 'firstAid' || sk === 'mendHand' || sk === 'healSpring') { if (!team.some((u) => (u === p ? p.hp / this.d.maxHp : u.hp / u.maxHp) < 0.7)) return false; }
      al.skCd = 1.2; S.cdT = this.t + this.rng.range(a, b) + 2;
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
    const near = S.shape === 'nova' ? this.enemiesNear(al.x, al.y, 50).length > 0 : S.shape === 'dash' ? d > 30 && d < 150 : S.shape === 'buff' ? true : d < 190;
    if (!near) return false;
    al.skCd = 1.2; S.cdT = this.t + this.rng.range(a, b); // 스킬 사이 1.2초 · 스킬마다 제 쿨타임
    this.emit({ t: 'text', x: al.x, y: al.y - 24, text: S.name, color: al.color, small: true });
    H.toward = ang; al.dir = dx >= 0 ? 1 : -1; H.swingMax = 0.35; H.swingT = 0.35;
    if (S.shape === 'buff') { al.atk *= 1.25; al.buffT = this.t + 6; this.delayed.push({ t: 6, run: () => (al.atk /= 1.25) }); this.emit({ t: 'buff', x: al.x, y: al.y, color: al.color }); al.busyT = 0.3; return true; }
    if (S.shape === 'nova') { this.emit({ t: 'skillAoe', x: al.x, y: al.y, r: 50, elem: el || 'phys', fx: 'quake' }); for (const e of this.enemiesNear(al.x, al.y, 50)) this.damageEnemy(e, k, type, { src: 'merc' }); al.busyT = 0.35; return true; }
    if (S.shape === 'circle') { const x = tgt.x, y = tgt.y; this.emit({ t: 'skillAoe', x, y, r: 36, elem: el || 'phys', fx: 'burst' }); for (const e of this.enemiesNear(x, y, 36)) this.damageEnemy(e, k, type, { src: 'merc' }); al.busyT = 0.35; return true; }
    if (S.shape === 'ray') {
      const len = this.rayLen(al.x, al.y, ang, 200);
      this.emit({ t: 'skillLine', x1: al.x, y1: al.y, x2: al.x + dx * len, y2: al.y + dy * len, w: 10, elem: el || 'phys' });
      for (const e of this.enemies) { if (!this.targetable(e)) continue; const t = Math.max(0, Math.min(len, (e.x - al.x) * dx + (e.y - al.y) * dy)); if (Math.hypot(e.x - (al.x + dx * t), e.y - (al.y + dy * t)) < 10 + e.r) this.damageEnemy(e, k, type, { src: 'merc' }); }
      al.busyT = 0.35; return true;
    }
    // 돌진: 적까지 뚫고 들어가 친다
    const x0 = al.x, y0 = al.y, len = Math.min(150, d + 20), T = 0.18;
    al.dashT = T; al.dashV = { x: dx * len / T, y: dy * len / T }; H.dash = true;
    al.dashDone = () => {
      H.dash = false; al.dashDone = null;
      this.emit({ t: 'swing', x: al.x, y: al.y, ang, range: 30, arc: 0.6, type, dir: 1, dur: 0.14, thrust: true });
      for (const e of this.enemiesNear((x0 + al.x) / 2, (y0 + al.y) / 2, Math.hypot(al.x - x0, al.y - y0) / 2 + 10)) this.damageEnemy(e, k, type, { src: 'merc' });
      al.busyT = 0.25;
    };
    return true;
  },
};
