// 평타 둘 (2026-12-06): 무기 스킬(우클릭)을 없애고 우클릭도 평타 — 갈래마다 좌클릭(L) · 우클릭(R)이 다른 동작이고 이어 붙이면 콤보가 된다
// L 쿨타임 = 공격 속도 그대로(world.js) · R 쿨타임은 갈래마다 다르다(R_ATK[].cd) · L 뒤 0.4초 안에 R을 누르면 끊김 없이 이어진다(준비 없이 바로)
// 탑 무기의 고유 우클릭 기술 데이터(weapons.js sk · SKILLS[].weaponSkill)는 지우지 않고 남겨 둔다 (쓰지 않는다)
// 실행은 World 메서드 묶음(RAttackMethods) — world.js 끝에서 붙는다
import { WPN_BAL } from '../data/wpnbal.js';
export const BOW_DRAW = { full: 0.9, max: 2.4 }; // 활 우클릭 차지: 0.9초면 다 당긴다 · 다 당기면 ×2.4 (2026-12-16 사용자: 좌클릭은 일반)

// 갈래: 좌클릭 · 우클릭 동작이 같은 무리
export function rFam(b) {
  const w = b?.weapon, c = b?.wcat, id = b?.weaponId || '';
  if (!w) return 'fist';
  if (c === 'fist') return 'fist';
  if (c === 'hammer' || c === 'shield') return c; // 새 갈래 (2026-12-06 · 족쇄 철퇴는 2026-12-11에 없앴다)
  if (c === 'whip' || w.shape === 'whip') return 'whip';
  if (c === 'scythe') return 'scythe';
  if (c === 'tome') return 'tome';
  if (c === 'tube') return 'tube';
  if (c === 'throw' || w.boomerang) return 'throw';
  if (w.kind === 'proj' && (c === 'bow' || w.projKind === 'arrow')) return 'bow'; // 2026-12-22: 마법 피해 활(정령의 활)이 지팡이로 잡혀 우클릭이 땅 내려치기였다
  if (w.kind === 'proj') return w.dmg === 'mag' ? 'staff' : w.projKind === 'bolt' || /crossbow/i.test(id) ? 'crossbow' : 'bow';
  if (w.great || c === 'great') return 'great';
  if (c === 'blunt') return 'blunt';
  if (c === 'axe') return 'axe';
  if (c === 'polearm' || w.shape === 'thrust') return 'spear';
  if (w.hits === 2) return 'dual';
  if (b.weaponItem?.hands === 2 || w.hands === 2) return 'long';
  if (w.scale === 'agi') return 'dagger';
  return 'blade';
}

// 우클릭 평타: 이름 · 쿨타임(초) · 몸 동작 — 피해는 그 무기 평타 한 방(1초 평균 피해를 맞춘 값) × mul
// 한손 칼 · 장검은 우클릭이 없다 (2026-12-11 사용자: 좌클릭과 비슷한 우클릭은 없앤다 — 올려 베기 · 길게 찌르기는 좌클릭 콤보에 있다)
export const R_ATK = {
  fist: { name: '어깨 밀치기', desc: '둘레의 적을 밀어낸다', cd: 1.2, mo: ['shove', 0.34] },
  dagger: { name: '등 뒤 찌르기', desc: '아주 가까운 적의 등 뒤로 · 0.5초 경직 · 치명타', cd: 2, pose: ['drop', 0.36, 0.45], mo: ['thrust', 0.26] },
  dual: { name: '회전 베기', desc: '두 바퀴 돌며 두 번 벤다', cd: 1.8, pose: ['twirl', 0.5, 0.6], mo: ['spin', 0.38] },
  great: { name: '회전 베기', desc: '칼을 메고 한 바퀴 돌며 둘레를 벤다', cd: 2.2, pose: ['wheel', 0.6, 0.5], mo: ['spin', 0.45] },
  blade: { name: '돌진 찌르기', desc: '앞으로 미끄러져 들어가며 찌른다', cd: 1.6, pose: ['skewer', 0.42, 0.5], mo: ['thrust', 0.3] },
  long: { name: 'X자 베기', desc: '엇갈려 두 번 벤다', cd: 1.8, pose: ['twirl', 0.5, 0.35], mo: ['sweep', 0.45] },
  axe: { name: '어깨 쳐 내기', desc: '어깨로 들이받고 도끼 등으로 쳐 내 밀어낸다', cd: 1.8, pose: ['ram', 0.42, 0.36], mo: ['sweep', 0.4] },
  blunt: { name: '돌려치기', desc: '몸을 한 바퀴 돌려 후려쳐 날려 보낸다', cd: 2, pose: ['wheel', 0.55, 0.45], mo: ['sweep', 0.4] },
  spear: { name: '창대 쓸기', desc: '머리 위로 창을 돌려 둘레를 쓸어 밀어낸다', cd: 1.8, pose: ['helix', 0.45, 0.5], mo: ['spin', 0.38] },
  scythe: { name: '걸어 끌기', desc: '걸어서 내 앞으로 끌어온다', cd: 2.2, pose: ['hook', 0.44, 0.5], mo: ['sweep', 0.42] },
  whip: { name: '묶어 내리꽂기', desc: '묶어 반대쪽 바닥에 내리꽂는다', cd: 3, mo: ['lashOver', 0.6] },
  bow: { name: '차지 사격', desc: '누르고 있으면 시위를 당겨 세진다 · 다 당기면 꿰뚫는다', cd: 0.6, mo: ['hopShot', 0.38] },
  crossbow: { name: '일제 사격', desc: '장전된 화살을 한꺼번에', cd: 0.5, mo: ['volley', 0.4] },
  throw: { name: '흩뿌리기', desc: '다섯 갈래로 흩어 던진다', cd: 2.5, mo: ['scatter', 0.42] },
  staff: { name: '땅 짚기', desc: '지팡이를 땅에 내리꽂아 둘레를 밀어낸다', cd: 5, mo: ['plant', 0.5] },
  tome: { name: '끌어당기기', desc: '겨눈 자리로 적을 끌어온다', cd: 6, mo: ['pull', 0.45] },
  hammer: { name: '모아 치기', desc: '누르고 있으면 3단까지 모았다가 놓으면 내려친다 · 3단은 1.2초 경직', cd: 2.5, mo: ['overhead', 0.5] },
  shield: { name: '막기', desc: '누르는 동안 앞에서 오는 피해 -70% · 막 들었을 때 맞으면 받아쳐 1초 경직', cd: 0.8, mo: ['guard', 0.5] },
  tube: { name: '관통 침', desc: '숨을 크게 모아 모든 적을 꿰뚫는 침', cd: 3, mo: ['gulp', 0.4] },
};
// 좌클릭이 하는 일 (장비 창 · 2026-12-14 사용자: 기능을 다 써 둔다)
export const L_ATK = {
  fist: '잽 · 잽 · 스트레이트 · 훅 · 어퍼컷 연타 · 가까운 적에게 붙으며 친다',
  blade: '내려 베기 · 가로 베기 · 올려 베기를 번갈아',
  long: '대각 베기 · 가로 베기 · 올려 베기 · 찌르기를 번갈아',
  dagger: '빠른 찌르기 둘 · 베기',
  dual: '두 자루로 찌르고 긋는다',
  great: '느리지만 크게 휘둘러 내리친다 (피해 ×1.6)',
  axe: '내리찍기 · 허리를 돌려 옆으로 베기',
  blunt: '천천히 들어 빠르게 내려친다 · 맞은 적이 밀려난다',
  spear: '높게 · 낮게 · 몸을 던져 깊게 찌른다',
  scythe: '거두기 · 반대로 거두기 · 머리 위로 한 바퀴',
  whip: '멀리 휘감아 후려친다',
  bow: '화살 한 발',
  crossbow: '장전된 화살 한 발 (최대 3발 · 1.2초마다 장전)',
  throw: '던지고 돌아온다',
  staff: '마력 탄 한 발',
  tome: '누른 자리에 마력구가 떨어져 넓게 탄다',
  hammer: '내려찍기 · 옆으로 후려치기 · 맞은 적 0.35초 경직',
  shield: '방패로 후려친다',
  tube: '침 한 발',
};
export function lAtkOf(it, id = '') {
  if (!it?.weapon) return L_ATK.fist;
  const w = it.weapon, c = w.cat || it.cat || (w.kind === 'proj' ? (w.dmg === 'mag' ? 'staff' : 'bow') : 'blade');
  return L_ATK[rFam({ weapon: w, wcat: c, weaponId: id, weaponItem: it })] || '';
}
// 무기 하나의 우클릭 (장비 창 · HUD 글)
export function rAtkOf(it, id = '') {
  if (!it?.weapon) return R_ATK.fist;
  const w = it.weapon, c = w.cat || it.cat || (w.kind === 'proj' ? (w.dmg === 'mag' ? 'staff' : 'bow') : 'blade');
  return R_ATK[rFam({ weapon: w, wcat: c, weaponId: id, weaponItem: it })] || null; // 없는 갈래는 우클릭 없음
}
export const CHAIN_T = 0.4; // L 뒤 이만큼 안에 누른 R은 바로 이어진다
export const XBOW = { max: 3, reload: 1.2, speed: 1.6, pierce: 3 }; // 석궁: 장전 최대 3발 · 쏘지 않으면 1.2초마다 한 발 (2026-12-08 · 1.5배) · 화살은 활보다 빠르고 관통
export const LUNGE = { range: 42, t: 0.09, mul: 1.3 }; // 주먹 붙기: 사거리 안의 적 바로 앞까지 (구르기의 1/3쯤) · 붙으며 치면 ×1.3

export const RAttackMethods = {
  rFam() { return rFam(this.b); },
  // 그 무기 평타 한 방의 기준 피해 (world.attack0과 같은 계산 · 몰아치기 같은 평타 전용 배율은 뺀다)
  rBase() {
    const d = this.d, w = this.b.weapon;
    let type = w.dmg; if (type === 'phys' && this.f.has('physToMag')) type = 'mag';
    const atk = (type === 'phys' ? (w.scale === 'agi' ? d.dexAtk : d.physAtk) : d.magAtk) * (this.b.wScale?.dmg ?? 1);
    return { base: atk * w.mul * (this.wpnBalOff ? 1 : WPN_BAL[this.b.weaponId] ?? 1), type };
  },
  rHit(e, dmg, type, opt = {}) { return this.hitEnemy(e, dmg, type, !!opt.heavy, !!opt.proj, { weapon: true, skill: true, ...opt }); },
  // 넉백: 점(x, y)에서 멀어지게 · 보스는 1/4 · 허수아비는 안 밀린다
  rKnock(e, x, y, power) {
    if (e.dead || e.def.ai === 'dummy' || e.stoneT) return;
    const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1, k = power * (e.def.boss || e.lair ? 0.25 : 1);
    e.kbx += (dx / l) * k; e.kby += (dy / l) * k;
  },
  // 앞쪽 부채꼴 안의 적
  rCone(range, arc, ang) {
    const p = this.player, out = [];
    for (const e of this.enemies) {
      if (e.dead || e.hidden) continue;
      const dx = e.x - p.x, dy = e.y - p.y, dist = Math.hypot(dx, dy);
      if (dist > range + e.r) continue;
      let da = Math.atan2(dy, dx) - ang; da = Math.atan2(Math.sin(da), Math.cos(da));
      if (Math.abs(da) <= arc / 2 || dist < e.r + 6) out.push(e);
    }
    return out;
  },
  // 조준 쪽에서 가장 가까운 적 (부채꼴 안)
  rTarget(range, arc = 1.4) {
    const p = this.player, ang = Math.atan2(p.aimY, p.aimX);
    let best = null, bd = 1e9;
    for (const e of this.rCone(range, arc, ang)) { const dd = Math.hypot(e.x - p.x, e.y - p.y) - e.r; if (dd < bd) { bd = dd; best = e; } }
    return best;
  },
  rStep(ang, dist, t = 0.08) { const p = this.player; p.dashT = t; p.dvx = Math.cos(ang) * dist / t; p.dvy = Math.sin(ang) * dist / t; },
  rStand(x, y) { return !this.blocked(x, y, 4) && !this.isWaterAt(x, y); },

  // 우클릭
  rAttack() {
    const p = this.player, F = this.rFam(), R = R_ATK[F];
    if (!R || p.skillCd > 0) return;
    if (F === 'bow') { // 누르고 있는 동안 시위를 당긴다 (world.js · 놓으면 bowRelease)
      if (p.bowDraw || p.castT > 0 || p.swim || p.combo || p.riding || p.atkCd > 0.3) return;
      this.breakStealth(); p.lastFight = this.t; p.bowDraw = { t: 0, tier: 0 }; return;
    }
    if (F === 'hammer' || F === 'shield') { // 누르고 있는 동안 (tickRHold)
      if (p.hCharge || p.rBlock || p.castT > 0 || p.swim || p.combo) return;
      this.breakStealth(); p.lastFight = this.t;
      if (F === 'hammer') { p.hCharge = { t: 0, tier: 0 }; this.rPose('heave', 0.6, 0.6); }
      else { p.rBlock = { t0: this.t }; p.motion = null; p.rMove = null; p.swingT = 0; }
      return;
    }
    if (p.castT > 0 || p.channel || p.charging || p.rush || p.leap || p.windupT > 0 || p.combo || p.fallInto || p.drop || p.hop || p.swim) return;
    if (F === 'crossbow' && !(p.ammo > 0)) { this.emit({ t: 'text', x: p.x, y: p.y - 22, text: '장전 중', color: '#c8b8a0' }); p.skillCd = 0.2; return; }
    const chained = this.t - (p.lastL || -9) < CHAIN_T; // L 바로 뒤: 끊김 없이 이어진다
    this.breakStealth();
    const cd = R.cd * (this.d.skillCdMul || 1) * (1 - (this.d.cdr || 0)) ** 0.5; // 쿨타임 줄이기는 반만 받는다 (평타라서)
    p.skillCd = cd; p.skillMax = cd; p.lastR = this.t; p.lastFight = this.t;
    p.atkCd = Math.max(p.atkCd, Math.min(0.25, R.mo[1] * 0.6)); // R을 쓰는 동안은 L을 바로 못 누른다
    if (chained) p.swingT = 0;
    const { base, type } = this.rBase(), ang = Math.atan2(p.aimY, p.aimX), w = this.b.weapon, rg = w.range || 26;
    if (R.pose) this.rPose(R.pose[0], R.pose[1], R.pose[2]); // 몸 동작: 좌클릭 콤보와 같은 자세표 (renderer CPOSE)
    else this.motion(R.mo[0], R.mo[1]);
    p.swingAng = ang;
    this.emit({ t: 'rAttack', fam: F, x: p.x, y: p.y, ang });
    const hitList = (list, mul, opt = {}) => { for (const e of list) this.rHit(e, base * mul, type, opt); return list.length; };
    const swing = (range, arc, extra = {}) => this.emit({ t: 'swing', x: p.x, y: p.y, ang, range, arc, heavy: true, type, dir: p.swingDir || 1, dur: R.mo[1], ...extra });
    const later = (t, run) => this.delayed.push({ t: chained ? t * 0.6 : t, run: () => { if (!p.dead) run(); } });
    switch (F) {
      case 'fist': { // 둘레의 적을 어깨로 밀어낸다 → 다시 붙으며 치기(L)
        later(0.08, () => {
          const r = 34; this.emit({ t: 'skillAoe', x: p.x, y: p.y, r, elem: 'phys', fx: 'burst', lite: true });
          for (const e of this.enemiesNear(p.x, p.y, r)) { this.rHit(e, base * 0.7, type); this.rKnock(e, p.x, p.y, 260); }
          this.emit({ t: 'shake', v: 1.5 });
        });
        break;
      }
      case 'dagger': { // 아주 가까운 적의 등 뒤로 돌아 들어가 찌른다 · 그 적은 0.5초 경직 · 등이라 치명타
        const e = this.rTarget(30, 2.2);
        if (!e) { this.rStep(ang, 8, 0.06); later(0.16, () => { swing(rg, 0.4, { thrust: true }); hitList(this.rCone(rg, 0.5, ang), 1); }); break; }
        const a = Math.atan2(e.y - p.y, e.x - p.x), bx = e.x + Math.cos(a) * (e.r + 9), by = e.y + Math.sin(a) * (e.r + 9);
        if (this.rStand(bx, by)) { const ox = p.x, oy = p.y; p.x = bx; p.y = by; this.emit({ t: 'blink', x1: ox, y1: oy, x2: bx, y2: by }); }
        p.aimX = -Math.cos(a); p.aimY = -Math.sin(a); this.faceTo(e.x, e.y);
        if (!e.def.boss) this.stunE(e, 0.5);
        later(0.16, () => { if (e.dead) return; swing(rg, 0.4, { thrust: true, ang: a + Math.PI }); this.rHit(e, base * 1.8, type, { forceCrit: true, heavy: true }); this.emit({ t: 'hitstop', v: 0.06 }); });
        break;
      }
      case 'dual': { // 한 바퀴 돌며 둘레 베기 두 번
        const r = rg + 10;
        for (const k of [0.2, 0.3]) later(k, () => { swing(r, 6.3); hitList(this.enemiesNear(p.x, p.y, r), 0.75); });
        break;
      }
      case 'great': { // 칼을 메고 한 바퀴 돌며 둘레를 벤다 (2026-12-14 사용자)
        const r = rg + 12;
        later(0.3, () => { swing(r, 6.3, { dur: 0.25 }); this.emit({ t: 'hitstop', v: 0.06 }); this.emit({ t: 'shake', v: 3 }); for (const e of this.enemiesNear(p.x, p.y, r)) { this.rHit(e, base * 2, type, { heavy: true }); this.rKnock(e, p.x, p.y, 160); } });
        break;
      }
      case 'blade': { // 앞으로 미끄러져 들어가며 찌른다 · 대시 절반 거리 (2026-12-14 사용자)
        this.rStep(ang, 32, 0.1);
        later(0.12, () => { swing(rg + 8, 0.4, { thrust: true }); hitList(this.rCone(rg + 8, 0.6, Math.atan2(p.aimY, p.aimX)), 1.6, { heavy: true }); });
        break;
      }
      case 'long': { // 엇갈려 두 번 벤다 (X자)
        for (const [k, dir] of [[0.12, 1], [0.3, -1]]) later(k, () => { swing(rg + 4, 1.8, { dir, dur: 0.12 }); hitList(this.rCone(rg + 4, 1.8, ang), 0.95); });
        break;
      }
      case 'axe': { // 허리를 돌려 옆으로 쳐 낸다 (밀려남)
        later(0.14, () => { swing(rg + 6, 2.6, { dir: -(p.swingDir || 1) }); for (const e of this.rCone(rg + 6, 2.6, ang)) { this.rHit(e, base * 1.5, type); this.rKnock(e, p.x, p.y, 300); if (!e.def.boss) { e.flyT = e.flyMax = 0.42; e.flyH = e.def.elite ? 6 : 11;  } /* 살짝 떠서 날아간다 (2026-12-14 사용자) */ } this.emit({ t: 'shake', v: 2 }); });
        break;
      }
      case 'blunt': { // 몸을 한 바퀴 돌려 후려치며 날려 보낸다 (넉백)
        later(0.25, () => { swing(rg + 6, 1.8, { dir: -1 }); for (const e of this.rCone(rg + 6, 1.8, ang)) { this.rHit(e, base * 1.6, type, { heavy: true }); this.rKnock(e, p.x - Math.cos(ang) * 10, p.y - Math.sin(ang) * 10 + 8, 420); } this.emit({ t: 'hitstop', v: 0.06 }); this.emit({ t: 'shake', v: 3 }); });
        break;
      }
      case 'spear': { // 창대를 휘둘러 둘레를 쓸어 밀어낸다 → 창끝 거리에서 찌르기(L)
        const r = rg * 0.8 + 6;
        later(0.2, () => { swing(r, 6.3); for (const e of this.enemiesNear(p.x, p.y, r)) { this.rHit(e, base * 1.1, type); this.rKnock(e, p.x, p.y, 240); } });
        break;
      }
      case 'scythe': { // 낫을 걸어 내 쪽으로 끌어온다
        const L = rg * 1.25;
        later(0.2, () => { swing(L, 1.7, { dir: -1 }); for (const e of this.rCone(L, 1.7, ang)) { this.rHit(e, base * 1.0, type); if (!e.def.boss && e.def.ai !== 'dummy') { const a = Math.atan2(e.y - p.y, e.x - p.x), dd = Math.hypot(e.x - p.x, e.y - p.y), to = e.r + 14; if (dd > to) { const nx = p.x + Math.cos(a) * to, ny = p.y + Math.sin(a) * to; if (this.rStand(nx, ny)) { e.x = nx; e.y = ny; } } } } });
        break;
      }
      case 'whip': { // 감아 묶고 → 머리 위로 넘겨 반대쪽 바닥에 내리꽂는다
        const e = this.rTarget(rg + 6, 1.2);
        if (!e) { later(0.15, () => swing(rg, 0.3, { thrust: true })); break; }
        this.emit({ t: 'text', x: e.x, y: e.y - 20, text: '묶었다', color: '#e8c070' });
        if (!e.def.boss) this.stunE(e, 0.6);
        later(0.32, () => {
          if (e.dead) return;
          const heavyFoe = e.def.boss || e.def.ai === 'dummy';
          if (!heavyFoe) { const nx = p.x - Math.cos(ang) * (e.r + 16), ny = p.y - Math.sin(ang) * (e.r + 16); if (this.rStand(nx, ny)) { e.x = nx; e.y = ny; } }
          this.emit({ t: 'slam', x: e.x, y: e.y, r: 26 }); this.emit({ t: 'hitstop', v: 0.1 }); this.emit({ t: 'shake', v: 5 });
          this.rHit(e, base * 2.6, type, { heavy: true });
          for (const o of this.enemiesNear(e.x, e.y, 26)) if (o !== e) this.rHit(o, base * 0.8, type);
        });
        break;
      }
      case 'crossbow': { // 장전된 화살을 한꺼번에 (장전 수만큼)
        const n = p.ammo; p.ammo = 0; p.ammoT = XBOW.reload;
        for (let i = 0; i < n; i++) { const a = ang + (i - (n - 1) / 2) * 0.12; this.rShoot(a, base, type, { pierce: XBOW.pierce, speedMul: XBOW.speed, bolt: true }); }
        this.emit({ t: 'shake', v: 1.5 });
        break;
      }
      case 'throw': { // 부채꼴로 흩어 던진다
        later(0.13, () => { for (let i = -2; i <= 2; i++) this.rShoot(ang + i * 0.22, base * 0.75, type, {}); });
        break;
      }
      case 'staff': { // 땅을 짚어 내 둘레 폭발 (밀려남)
        later(0.24, () => { const r = 52; this.emit({ t: 'skillAoe', x: p.x, y: p.y, r, elem: 'arcane', fx: 'burst' }); this.emit({ t: 'shake', v: 3 }); for (const e of this.enemiesNear(p.x, p.y, r)) { this.rHit(e, base * 1.6, type); this.rKnock(e, p.x, p.y, 260); } });
        break;
      }
      case 'tome': { // 겨눈 자리로 둘레의 적이 살짝 끌려온다
        const D = Math.min(170, this.aimDist || 120), cx = p.x + p.aimX * D, cy = p.y + p.aimY * D, r = 76;
        later(0.2, () => {
          this.emit({ t: 'skillAoe', x: cx, y: cy, r: r * 0.6, elem: 'dark', fx: 'arcane' });
          for (const e of this.enemiesNear(cx, cy, r)) {
            this.rHit(e, base * 0.6, type);
            if (e.def.boss || e.def.ai === 'dummy') continue;
            const nx = e.x + (cx - e.x) * 0.45, ny = e.y + (cy - e.y) * 0.45; if (this.rStand(nx, ny)) { e.x = nx; e.y = ny; }
          }
        });
        break;
      }
      case 'tube': { // 숨을 크게 모아 관통 침
        later(0.16, () => this.rShoot(ang, base * 2.2, type, { pierce: 99, speedMul: 1.5, heavy: true }));
        break;
      }
    }
  },

  // 무기 탄 한 발 (평타 탄과 같은 모양 · 속도 · 사거리는 무기에서)
  rShoot(a, dmg, type, o = {}) {
    a = this.aimFix(a);
    const p = this.player, d = this.d, w = this.b.weapon, sp = (w.projSpeed || 260) * d.projMul * (o.speedMul || 1), mz = this.muzzle(a), life = ((w.range || 200) * d.projMul * (o.rangeMul || 1)) / sp;
    this.projs.push({ owner: 'p', x: mz.x, y: mz.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life, maxLife: life, dmg, type, pierce: o.pierce ?? (w.pierce || 0), hit: new Set(), heavy: !!o.heavy, splash: w.splash || 0,
      color: type === 'mag' ? '#b58cff' : '#e8e2cf', kind: o.bolt ? 'bolt' : w.projKind || (w.boomerang ? 'axe' : type === 'phys' ? 'arrow' : 'orb'), ox: p.x, oy: p.y, boomerang: !!w.boomerang, weaponHit: true, focusShot: !!o.heavy });
    this.emit({ t: 'shoot', type, x: p.x, y: p.y });
  },

  // 우클릭 몸 동작을 자세표(CPOSE)의 한 동작으로: 준비 → 휘두름 → 거두기 (renderer comboPose)
  rPose(m, dur, hit) {
    const p = this.player;
    p.motion = null; p.rMove = { m, hit, t: 1 }; p.swingMove = m; p.swingMax = p.swingT = dur; p.cmbDur = dur; p.swingAng = Math.atan2(p.aimY, p.aimX);
  },
  // 활 차지 사격: 당긴 만큼(0~1) 세고 빠르다 · 다 당기면 꿰뚫는다
  bowRelease(k) {
    const p = this.player, { base, type } = this.rBase(), ang = Math.atan2(p.aimY, p.aimX), full = k >= 1;
    const cd = R_ATK.bow.cd * (this.d.skillCdMul || 1); p.skillCd = cd; p.skillMax = cd; p.lastR = this.t;
    p.atkCd = Math.max(p.atkCd, 0.25); this.motion('hopShot', 0.3); p.swingAng = ang;
    this.emit({ t: 'rAttack', fam: 'bow', x: p.x, y: p.y, ang });
    this.rShoot(ang, base * (1 + (BOW_DRAW.max - 1) * k), type, { pierce: full ? 5 : 0, speedMul: 1 + 0.4 * k, heavy: full });
  },
  // 우클릭을 누르고 있는 동작 · 원심력 회전 (매 프레임 world.js가 부른다)
  tickRHold(inp, dt) {
    const p = this.player;
    if (p.hCharge) { // 두 손 망치: 모으기 → 놓으면 내려친다
      const H = p.hCharge; H.t += dt; p.slowT = Math.max(p.slowT || 0, 0.05);
      p.swingT = Math.max(p.swingT, p.swingMax * 0.64); // 뒤 땅에 끌어 둔 채로 (자세표 'heave'의 준비 끝 · 힘이 들어가 떨린다)
      const tier = H.t >= 1.6 ? 3 : H.t >= 1.0 ? 2 : H.t >= 0.45 ? 1 : 0;
      if (tier > H.tier) { H.tier = tier; this.emit({ t: 'text', x: p.x, y: p.y - 26, text: tier + '단', color: ['', '#e8d8b0', '#ffd070', '#ff9a50'][tier] }); this.emit({ t: 'shake', v: tier }); }
      if (!inp.wHeld || H.t >= 2.4 || p.dead) {
        p.hCharge = null;
        const T = Math.max(1, H.tier), ang = Math.atan2(p.aimY, p.aimX), { base, type } = this.rBase();
        const r = [0, 34, 46, 62][T], mul = [0, 1.6, 2.6, 4][T], stun = [0, 0.3, 0.6, 1.2][T], cx = p.x + Math.cos(ang) * 22, cy = p.y + Math.sin(ang) * 22;
        const cd = R_ATK.hammer.cd * (this.d.skillCdMul || 1); p.skillCd = cd; p.skillMax = cd;
        p.swingT = p.swingMax * 0.47; p.swingAng = ang; // 그대로 내려친다
        this.delayed.push({ t: 0.12, run: () => {
          if (p.dead) return;
          this.emit({ t: 'slam', x: cx, y: cy, r }); this.emit({ t: 'hitstop', v: 0.05 + 0.03 * T }); this.emit({ t: 'shake', v: 3 + 3 * T });
          if (T >= 2) this.emit({ t: 'skillAoe', x: cx, y: cy, r, elem: 'earth', fx: 'burst', lite: T < 3 });
          for (const e of this.enemiesNear(cx, cy, r)) { this.rHit(e, base * mul, type, { heavy: true }); if (!e.dead) { this.stunE(e, e.def.boss ? stun * 0.3 : stun); this.rKnock(e, cx, cy, 60 * T); } }
        } });
      }
    }
    if (p.rBlock) { // 방패: 누르는 동안 막는다
      p.slowT = Math.max(p.slowT || 0, 0.05); p.offShowT = this.t + 0.2;
      if (!inp.wHeld || this.t - p.rBlock.t0 > 3 || p.dead) { p.rBlock = null; const cd = R_ATK.shield.cd; p.skillCd = cd; p.skillMax = cd; }
    }
  },
  // 방패를 든 채 앞에서 맞았다: 막 들었으면(0.25초) 받아친다 · 아니면 피해 -70% (world.hurtPlayer)
  rBlockHit(attacker, fx, fy) {
    const p = this.player;
    if (!p.rBlock || fx == null) return 0;
    const vx = fx - p.x, vy = fy - p.y, l = Math.hypot(vx, vy) || 1;
    if ((vx * p.aimX + vy * p.aimY) / l <= 0.25) return 0;
    this.emit({ t: 'block', x: p.x + p.aimX * 8, y: p.y - 6 + p.aimY * 8 });
    if (this.t - p.rBlock.t0 < 0.25) {
      this.emit({ t: 'parry', x: p.x, y: p.y }); this.emit({ t: 'hitstop', v: 0.1 });
      if (attacker && !attacker.dead && attacker.def) { this.stunE(attacker, attacker.def.boss ? 0.3 : 1); this.rKnock(attacker, p.x, p.y, 120); }
      p.invuln = 0.3; return 2;
    }
    return 1;
  },
  // 새 갈래의 좌클릭 (world.attack0이 부른다 · 처리했으면 true)
  lSpecial(F, ang, base, type, heavy) {
    const p = this.player, w = this.b.weapon, rg = w.range || 28;
    if (F === 'hammer') { // 천천히 들어 내려찍는다 · 맞은 적은 0.35초 경직
      const dur = Math.max(0.55, p.atkPeriod || 0.55), side = (p.hamN = (p.hamN || 0) + 1) % 2 === 0; p.swingMax = p.swingT = dur; p.swingAng = ang; p.swingDir = 1;
      this.rPose(side ? 'side' : 'down', dur, side ? 0.6 : 0.75); // 내려찍기 ↔ 허리를 돌려 옆으로 후려치기 (2026-12-11 · 매번 다른 방향)
      this.delayed.push({ t: dur * (side ? 0.6 : 0.75), run: () => {
        if (p.dead) return; const cx = p.x + Math.cos(ang) * 16, cy = p.y + Math.sin(ang) * 16, arc = side ? Math.max(w.arc || 1.4, 2.6) : w.arc;
        this.emit({ t: 'swing', x: p.x, y: p.y, ang, range: rg, arc, heavy: true, type, dir: side ? -1 : 1, dur: 0.1 });
        let n = 0; for (const e of this.rCone(rg, arc, ang)) { n++; this.hitEnemy(e, base, type, true, false, { weapon: true }); if (!e.dead && e.def.ai !== 'dummy') this.stunE(e, e.def.boss ? 0.1 : 0.35); }
        if (!n) this.relentMiss(); this.emit({ t: 'shake', v: 3 }); this.emit({ t: 'hitstop', v: 0.05 }); if (!side) this.emit({ t: 'slam', x: cx, y: cy, r: 20 });
      } });
      return true;
    }
    if (F === 'shield') { // 방패 가장자리로 후려친다 (조금 밀려남)
      p.swingDir = p.atkCount % 2 ? 1 : -1; p.swingMax = p.swingT = 0.2; p.swingAng = ang;
      p.motion = null; p.rMove = null;
      this.delayed.push({ t: 0.08, run: () => {
        if (p.dead) return; this.emit({ t: 'swing', x: p.x, y: p.y, ang, range: rg, arc: w.arc, heavy, type, dir: p.swingDir, dur: 0.16 });
        let n = 0; for (const e of this.rCone(rg, w.arc, ang)) { n++; this.hitEnemy(e, base, type, heavy, false, { weapon: true }); this.rKnock(e, p.x, p.y, 110); }
        if (!n) this.relentMiss();
      } });
      return true;
    }
    return false;
  },
  // 좌클릭 앞뒤 (world.attack0이 부른다)
  // 주먹: 사거리 안에 적이 있으면 그 적 바로 앞까지 붙어 친다(×1.3) · 바로 앞에 적이 없으면 짧게 내딛는다 · 이미 닿는 거리면 그 자리
  fistLunge(ang) {
    const p = this.player, reach = (this.b.weapon.range || 24) + 2, e = this.rTarget(LUNGE.range + reach, 1.3);
    if (!e) { this.rStep(ang, 10, LUNGE.t); return { t: LUNGE.t, mul: 1 }; }
    const dd = Math.hypot(e.x - p.x, e.y - p.y) - e.r;
    if (dd <= reach - 6) return { t: 0, mul: 1 };
    const a = Math.atan2(e.y - p.y, e.x - p.x), go = Math.max(0, dd - (reach - 8));
    this.rStep(a, go, LUNGE.t); p.aimX = Math.cos(a); p.aimY = Math.sin(a);
    return { t: LUNGE.t, mul: LUNGE.mul };
  },
  // 석궁: 저절로 장전 (쏘지 않는 동안 0.8초마다 한 발 · 최대 3)
  tickAmmo(dt) {
    const p = this.player;
    if (this.rFam() !== 'crossbow') { p.ammo = undefined; return; }
    if (p.ammo == null) { p.ammo = XBOW.max; p.ammoT = XBOW.reload; }
    if (p.ammo >= XBOW.max) { p.ammoT = XBOW.reload; return; }
    p.ammoT -= dt; if (p.ammoT <= 0) { p.ammo++; p.ammoT = XBOW.reload; this.emit({ t: 'reload', x: p.x, y: p.y, n: p.ammo }); }
  },
};
