// World — 핵 단계 능력 (data/coreasc.js). 메서드 안의 this 는 World
// 스킬 핵: 그 스킬을 쓸 때(cast) · 그 스킬이 맞힐 때(skHit · 한 번 쓸 때 셋까지) · 그 스킬로 쓰러뜨릴 때(skKill) · 5단계 메아리(0.5초 뒤 한 번 더 · 범위 ×1.3)
// 패시브 핵: 원래 효과가 깨어나는 때(hit · crit · kill · hurt · dash → b.triggers) · 늘(always) · 걸을 때(move) · N초마다(tick) · 위험할 때(low) · 쓰러질 때(lethal)
// 그림은 모두 독창 스킬 그림(ofx: 외곽선 · 조각 · 테마 색) — 맨 도형 없음 · 바닥 그림은 땅에만(groundPoint)
import { DT, distToSeg } from './world.js';
import { KINDS } from '../data/coreasc.js';

const AT = (e) => e && !e.dead && !e.hidden;
const ELEM_OF = { fire: 'fire', lava: 'fire', ice: 'ice', water: 'ice', poison: 'poison', slime: 'poison', shadow: 'dark', curse: 'dark', ink: 'dark', holy: 'light', bolt: 'lightning', steam: 'fire', petal: 'poison' };
const ZONE_OF = { fire: 'fire', lava: 'fire', steam: 'fire', ice: 'frost', water: 'frost', poison: 'poison', petal: 'poison', slime: 'poison', shadow: 'fog', curse: 'fog', ink: 'fog' };

const GROUNDY = new Set(['earth', 'sand', 'metal', 'bone', 'fire', 'lava', 'gold']); // 땅을 치는 것만 금 · 돌 조각 (저주 · 그림자 폭발에 흙빛 돌이 튀었다)
const WET = new Set(['blood', 'slime', 'poison', 'lava', 'ink', 'water']); // 물기 있는 것만 웅덩이
export const CorePerkMethods = {
  // 빌드가 바뀔 때 (setBuild): 스킬마다 · 늘 · N초마다 목록
  corePerkSetup() {
    const L = this.b.corePerks || [];
    this.cpSk = {}; this.cpTick = []; this.cpAlways = []; this.cpMove = []; this.cpLow = []; this.cpLethal = [];
    for (const P of L) {
      if (P.sk) (this.cpSk[P.sk] ||= []).push(P);
      else if (P.on === 'tick') this.cpTick.push({ P, t: P.cd * 0.5 });
      else if (P.on === 'always') this.cpAlways.push(P);
      else if (P.on === 'move') this.cpMove.push({ P, acc: 0 });
      else if (P.on === 'low') this.cpLow.push({ P, cd: 0, was: false });
      else if (P.on === 'lethal') this.cpLethal.push({ P, cd: 0 });
    }
    for (const al of this.allies) if (al.perk === 'orbitP') al.t = 0; // 늘 도는 것은 다시 만든다
    for (const P of this.cpAlways) this.cpOrbit(P, 1e9);
  },
  // ── 스킬에 붙은 것 ──
  corePerkCast(id, ctx, def, opt) {
    const L = this.cpSk?.[id]; if (!L) return;
    ctx.cpHits = 0; ctx.cpList = L;
    for (const P of L) {
      if (P.k === 'echo') { ctx.sizeK = 1.3; if (!opt.echo) this.delayed.push({ t: 0.5, run: () => { if (this.state === 'play') this.execSkill(def, 0, id, { ...opt, echo: P.kk, slot: opt.slot }); } }); continue; }
      if (P.k === 'more' || P.k === 'horde') { ctx.moreSum = (ctx.moreSum || 0) + P.n; if (P.k === 'horde') ctx.sumBoom = P; continue; }
      if (P.k === 'bigger') { ctx.sumScale = P.v; continue; }
      if (P.on === 'cast' && !opt.echo) this.corePerk(P, null, { x: this.player.x, y: this.player.y });
    }
  },
  corePerkSkillHit(e, ctx) {
    if (!ctx.cpList) return;
    if (e.dead) { for (const P of ctx.cpList) if (P.on === 'skKill') this.corePerk(P, e, e); return; }
    if ((ctx.cpHits = (ctx.cpHits || 0) + 1) > 3) return;
    for (const P of ctx.cpList) if (P.on === 'skHit') this.corePerk(P, e, e);
  },
  // ── 늘 · 걸을 때 · N초마다 · 위험할 때 ──
  updateCorePerks() {
    if (this.b.corePerks !== this._cpSrc) { this._cpSrc = this.b.corePerks; const key = (this.b.corePerks || []).map((P) => P.key).join(','); if (key !== this.cpKey) { this.cpKey = key; this.corePerkSetup(); } } // 빌드가 바뀌었을 때만 다시 세운다
    if (!this.cpSk) return;
    const p = this.player, fight = this.enemies.some((e) => AT(e) && Math.abs(e.x - p.x) < 220 && Math.abs(e.y - p.y) < 180);
    for (const T of this.cpTick) { T.t -= DT; if (T.t <= 0 && fight) { T.t = T.P.cd; this.corePerk(T.P, null, { x: p.x, y: p.y }); } }
    for (const M of this.cpMove) { if (p.moving) { M.acc += DT; if (M.acc >= M.P.cd) { M.acc = 0; this.cpZone(M.P, p.x, p.y + 2, M.P.r, M.P.dur, true); } } }
    for (const W of this.cpLow) { W.cd -= DT; const low = p.hp < this.d.maxHp * 0.4; if (low && !W.was && W.cd <= 0) { W.cd = 20; this.corePerk(W.P, null, { x: p.x, y: p.y }); } W.was = low; }
    for (const L of this.cpLethal) L.cd -= DT;
    // 웅덩이 · 비 · 벌레 · 폭풍 (초당 피해)
    if (this.cpZones?.length) {
      for (const z of this.cpZones) {
        if (z.on) { if (!AT(z.on)) z.t = 0; else { z.x = z.on.x; z.y = z.on.y; } }
        if (z.follow) { z.x = p.x; z.y = p.y; } // 폭풍: 나를 따라온다 (예전엔 도는 구슬이 있을 때만 따라왔다)
        z.t -= DT; z.tick -= DT; if (z.tick > 0) continue; z.tick = 0.5;
        if (z.rain) for (let i = z.P.skin === 'axe' || z.P.skin === 'knife' || z.P.skin === 'arrow' ? 3 : 1; i > 0; i--) { const a = this.rng.range(0, Math.PI * 2), d = this.rng.range(0, z.r); const x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d * 0.7; this.emit({ t: 'ofx', s: z.P.k === 'storm' ? 'rock' : z.P.skin === 'axe' || z.P.skin === 'knife' || z.P.skin === 'arrow' ? 'fall' : 'rays', pal: z.P.pal, x, y, r: 10, h: 40, tier: z.P.lv, ...(z.P.skin === 'knife' || z.P.skin === 'arrow' ? { sword: true, img: z.P.skin === 'arrow' ? 'weapon_arrow' : 'weapon_knife', sc: 1.5, h: 70, fallT: 0.2, dur: 0.6 } : null) }); } // 도끼 비는 한 번에 셋 · 칼비는 칼끝이 아래로
        for (const e of this.enemiesNear(z.x, z.y, z.r)) this.cpDmg(z.P, e, z.mul * 0.5, true);
      }
      this.cpZones = this.cpZones.filter((z) => z.t > 0);
    }
    if (this.cpMarks?.length) { for (const m of this.cpMarks) { m.t -= DT; if (m.t <= 0 && !m.done) { m.done = true; const e = m.e, x = e.x, y = e.y; this.cpF(m.P, 'burst', { x, y: y - 4, r: 18 }); this.emit({ t: 'skillAoe', x, y, r: 26, elem: ELEM_OF[m.P.pal], fx: 'burst', lite: true, quiet: true }); for (const o of this.enemiesNear(x, y, 26)) this.cpDmg(m.P, o, m.mul / 1.2); } } this.cpMarks = this.cpMarks.filter((m) => !m.done); }
    if (this.cpStone?.length) { for (const s of this.cpStone) { s.t -= DT; if (s.t <= 0 && !s.done) { s.done = true; s.e.tintX = null; if (AT(s.e)) { this.emit({ t: 'shatter', x: s.e.x, y: s.e.y }); this.cpDmg(s.P, s.e, s.P.mul); } } } this.cpStone = this.cpStone.filter((s) => !s.done); }
    if (this.cpWalls?.length) { // 방벽: 적 탄을 막는다
      for (const w of this.cpWalls) { w.t -= DT; for (const pr of this.projs) if (pr.owner !== 'p' && pr.life > 0 && distToSeg(pr.x, pr.y, w.x1, w.y1, w.x2, w.y2) < 6) { pr.life = 0; this.emit({ t: 'deflect', x: pr.x, y: pr.y }); } }
      this.cpWalls = this.cpWalls.filter((w) => w.t > 0);
    }
    if (p.cpPlates && p.cpPlates.t > 0) { p.cpPlates.t -= DT; if (p.cpPlates.t <= 0) p.cpPlates.n = 0; }
    // 생명 구슬: 쓰러진 자리에서 나에게 날아온다
    for (const al of this.allies) if (al.perk === 'orb') { const dx = p.x - al.x, dy = p.y - 6 - al.y, l = Math.hypot(dx, dy) || 1, sp = Math.min(l, (60 + al.age * 260) * DT); al.x += dx / l * sp; al.y += dy / l * sp; if (l < 8) { al.t = 0; this.heal(this.d.maxHp * al.v, 'support'); this.cpF(al.P, 'rays', { x: p.x, y: p.y - 6, r: 10, n: 6 }); } }
    // 폭탄
    for (const al of this.allies) if (al.perk === 'bomb' && al.t <= DT * 1.5 && !al.boom) { al.boom = true; this.cpBlast(al.P, al.x, al.y, al.P.r, al.P.mul); }
  },
  // 쓰러질 피해 (「죽은 척」): checkDeath 에서
  corePerkLethal() {
    const L = this.cpLethal?.find((x) => x.cd <= 0); if (!L) return false;
    const p = this.player; L.cd = L.P.cd;
    p.hp = this.d.maxHp * L.P.v; p.invuln = 2.2; p.feignT = 1.6;
    this.emit({ t: 'text', x: p.x, y: p.y - 24, text: '…죽은 척', color: '#c8c0b0' }); this.cpF(L.P, 'ghost', { x: p.x, y: p.y - 10, r: 14, ang: -Math.PI / 2 });
    for (const e of this.enemies) if (AT(e) && Math.hypot(e.x - p.x, e.y - p.y) < 160) { e.atkCd = Math.max(e.atkCd || 0, 1.6); e.windT = 0; }
    return true;
  },
  // 맞을 때 받는 피해 (갑각): hurtPlayer 에서
  corePerkTaken(dmg) { const c = this.player.cpPlates; return c?.n ? dmg * (1 - c.n * c.v) : dmg; },

  // ── 능력 하나를 일으킨다 (target: 적 · pos: 자리) ──
  corePerk(P, target, pos) {
    if (this.state !== 'play' && this.state !== 'dead') return;
    const W = this, p = this.player, x = pos?.x ?? p.x, y = pos?.y ?? p.y, tg = AT(target) ? target : null;
    const near = (x0, y0, r, skip) => { let b = null, bd = r; for (const e of W.enemies) { if (!AT(e) || skip?.has(e.id)) continue; const d = Math.hypot(e.x - x0, e.y - y0); if (d < bd) { bd = d; b = e; } } return b; };
    const foe = tg || near(p.x, p.y, 220);
    const n = P.n || 1;
    switch (P.k) {
      case 'bolt': {
        if (P.pat === 'laser') { this.cpBeam(P, foe, 150); break; }
        const skip = new Set();
        for (let i = 0; i < n; i++) {
          const t = near(p.x, p.y, 240, skip) || foe; if (t) skip.add(t.id);
          const a = t ? Math.atan2(t.y - p.y, t.x - p.x) : Math.atan2(p.aimY, p.aimX) + (i - (n - 1) / 2) * 0.3;
          const fan = P.pat === 'split' ? [-0.25, 0, 0.25] : P.pat === 'helix' ? [-0.08, 0.08] : [0];
          for (const da of fan) this.cpShot(P, p.x, p.y - 6, a + da + (i - (n - 1) / 2) * 0.12, 240, 220, P.mul / fan.length * (P.pat === 'split' ? 1.5 : P.pat === 'helix' ? 1.2 : 1), { homing: P.pat !== 'split', burst: P.pat === 'burst', pierce: P.pat === 'bounce' ? 2 : 0 });
        }
        break;
      }
      case 'nova': case 'coin': {
        const a0 = this.rng.range(0, Math.PI * 2);
        for (let i = 0; i < n; i++) this.cpShot(P, x, y - 4, a0 + (i / n) * Math.PI * 2, 220, 110, P.mul, { skin: P.k === 'coin' ? 'shard' : null, skip: tg ? [tg.id] : null });
        this.cpF(P, 'rays', { x, y: y - 4, r: 14, n });
        if (P.k === 'coin') { this.loot.gold += n; /* 예전엔 this.s(빌드 능력치)에 더해 금화가 들어오지 않았다 */ this.emit({ t: 'text', x, y: y - 20, text: `+${n}`, color: '#f0c040' }); }
        break;
      }
      case 'blast': this.cpBlast(P, x, y, P.r, P.mul); break;
      case 'pillar': { const t = foe; if (!t) break; const gx = t.x, gy = t.y; this.cpF(P, 'crack', { x1: gx - 8, y1: gy + 2, x2: gx + 8, y2: gy + 2, dur: 0.35 }); this.cpLater(0.3, () => { this.cpF(P, 'pillar', { x: gx, y: gy + 2, r: P.r, h: 40 + P.lv * 6 }); for (const o of this.enemiesNear(gx, gy, P.r)) { this.cpDmg(P, o, P.mul); o.kbx += 0; } }); break; }
      case 'zone': this.cpZone(P, x, y, P.r, P.dur); break;
      case 'trail': this.cpZone(P, p.x, p.y + 2, P.r, 4, false, true); break;
      case 'orbit': case 'ring': this.cpOrbit(P, 6); break;
      case 'chain': {
        let cur = foe, last = { x: p.x, y: p.y - 6 }; const seen = new Set();
        for (let i = 0; i < n && cur; i++) { seen.add(cur.id); this.cpF(P, P.pal === 'bolt' ? 'bolt' : 'tether', { x1: last.x, y1: last.y, x2: cur.x, y2: cur.y - 6, w: 2 }); this.cpDmg(P, cur, P.mul); last = { x: cur.x, y: cur.y - 6 }; cur = near(cur.x, cur.y, 90, seen); }
        break;
      }
      case 'beam': this.cpBeam(P, foe, P.len); break;
      case 'meteor': { const t = foe; if (!t) break; const gx = t.x, gy = t.y; this.cpF(P, 'rock', { x: gx, y: gy, r: 10, h: 90, dur: 0.6 }); this.cpLater(0.6, () => this.cpBlast(P, gx, gy, P.r, P.mul, true)); break; }
      case 'spikes': { this.cpF(P, 'spikes', { x, y: y + 2, r: P.r, n: 8 + P.lv * 2, h: 12 }); for (const o of this.enemiesNear(x, y, P.r)) this.cpDmg(P, o, P.mul); break; }
      case 'wave': {
        this.cpF(P, 'rays', { x: p.x, y: p.y - 4, r: P.r * 0.6, n: 10 }); let g = 0; // 빛살 하나 + 밀려난 적 쪽으로만 바람결 (여럿 겹치면 낙서처럼 보인다)
        for (const o of this.enemiesNear(p.x, p.y, P.r)) { this.cpDmg(P, o, P.mul); const dx = o.x - p.x, dy = o.y - p.y, l = Math.hypot(dx, dy) || 1; if (g++ < 3) this.cpF(P, 'gust', { x: o.x, y: o.y - 4, r: 18, ang: Math.atan2(dy, dx) }); if (!o.def.elite && !o.def.boss) { o.kbx += dx / l * 260; o.kby += dy / l * 260; } }
        this.emit({ t: 'shake', v: 2 }); break;
      }
      case 'vortex': {
        const c = foe ? { x: foe.x, y: foe.y } : { x, y }; this.cpF(P, 'swirl', { x: c.x, y: c.y, r: P.r, n: 4, dur: 0.9 });
        for (const o of this.enemiesNear(c.x, c.y, P.r)) if (!o.def.boss) { const dx = c.x - o.x, dy = c.y - o.y, l = Math.hypot(dx, dy) || 1; o.kbx += dx / l * Math.min(300, l * 6); o.kby += dy / l * Math.min(300, l * 6); }
        this.cpLater(0.8, () => this.cpBlast(P, c.x, c.y, P.r * 0.6, P.mul)); break;
      }
      case 'mark': { const t = foe; if (!t) break; this.cpF(P, 'mark', { x: t.x, y: t.y - (t.r || 6) * 2 - 6, icon: 'brand', dur: 2 }); (this.cpMarks ||= []).push({ e: t, t: 2, P, mul: P.mul }); break; }
      case 'cage': { const t = foe; if (!t) break; this.cpF(P, P.pal === 'bone' || P.pal === 'ice' ? 'cage' : 'web', { x: t.x, y: t.y + 2, r: (t.r || 6) + 8, dur: P.dur }); this.stunE(t, t.def.elite || t.def.boss ? P.dur * 0.35 : P.dur); this.cpDmg(P, t, P.mul); break; }
      case 'clone': { const t = foe; if (!t) break; const a = this.rng.range(0, Math.PI * 2), sx = t.x + Math.cos(a) * 26, sy = t.y + Math.sin(a) * 18; this.emit({ t: 'afterimage', x1: sx, y1: sy, x2: t.x - Math.cos(a) * 10, y2: t.y - Math.sin(a) * 8 }); this.cpF(P, 'slash', { x: t.x, y: t.y - 6, r: 14, ang: a + Math.PI }); this.cpDmg(P, t, P.mul); break; }
      case 'shell': {
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, cx = p.x + Math.cos(a) * 12, cy = p.y + Math.sin(a) * 9; this.cpF(P, 'wall', { x1: cx - Math.sin(a) * 6, y1: cy + Math.cos(a) * 4, x2: cx + Math.sin(a) * 6, y2: cy - Math.cos(a) * 4, h: 10, dur: 1.2 }); }
        p.shield = Math.min(this.d.maxHp * 0.8, (p.shield || 0) + this.d.maxHp * P.v); this.emit({ t: 'text', x: p.x, y: p.y - 26, text: `보호막 ${Math.round(P.v * 100)}%`, color: '#cfe8ff' }); break;
      }
      case 'bell': { const t = foe || { x, y }; this.cpF(P, 'bell', { x: t.x, y: t.y - 30, r: 10, dur: 1 }); for (const o of this.enemiesNear(t.x, t.y, P.r)) { this.cpDmg(P, o, P.mul); this.stunE(o, o.def.elite || o.def.boss ? P.stun * 0.35 : P.stun); } break; }
      case 'ghost': { const t = near(x, y, 200, new Set([target?.id])); if (!t) break; this.cpF(P, 'ghost', { x, y: y - 8, r: 12, ang: Math.atan2(t.y - y, t.x - x) }); this.cpShot(P, x, y - 8, Math.atan2(t.y - y, t.x - x), 160, 220, P.mul, { homing: true, skin: 'wisp' }); break; }
      case 'bugs': { const t = foe; if (!t) break; this.cpF(P, 'bugs', { x: t.x, y: t.y - 8, r: 12, dur: P.dur }); this.cpZone(P, t.x, t.y, 16, P.dur, false, false, true, t); break; }
      case 'fist': { const t = foe; if (!t) break; const gx = t.x, gy = t.y; this.cpF(P, 'fist', { x: gx, y: gy - 30, r: 18, ang: Math.PI / 2 }); this.cpLater(0.2, () => { this.cpBlast(P, gx, gy, P.r, P.mul, true); this.emit({ t: 'shake', v: 4 }); }); break; }
      case 'blade': { const a = foe ? Math.atan2(foe.y - p.y, foe.x - p.x) : Math.atan2(p.aimY, p.aimX), L = this.rayLen(p.x, p.y, a, 120); this.cpF(P, 'blade', { x: p.x + Math.cos(a) * L * 0.5, y: p.y + Math.sin(a) * L * 0.5, r: 12, ang: a, dur: 0.6 }); for (const o of this.enemies) if (AT(o) && distToSeg(o.x, o.y, p.x, p.y, p.x + Math.cos(a) * L, p.y + Math.sin(a) * L) < o.r + 12) this.cpDmg(P, o, P.mul); break; }
      case 'star': { const skip = new Set(); for (let i = 0; i < n; i++) { const t = near(x, y, 200, skip); if (!t) break; skip.add(t.id); const gx = t.x, gy = t.y; this.cpF(P, 'star', { x: gx, y: gy - 40, r: 6, dur: 0.5 }); this.cpLater(0.35 + i * 0.12, () => { this.cpF(P, 'rays', { x: gx, y: gy - 4, r: 12, n: 6 }); for (const o of this.enemiesNear(gx, gy, 14)) this.cpDmg(P, o, P.mul); }); } break; }
      case 'glyph': { const c = this.groundPoint(x, y); this.cpF(P, 'sigil', { x: c.x, y: c.y + 2, r: P.r * 0.7, dur: 6 }); (this.cpTraps ||= []).push({ x: c.x, y: c.y, t: 6, P }); this.cpTrapLoop(); break; }
      case 'crack': { const a = foe ? Math.atan2(foe.y - p.y, foe.x - p.x) : Math.atan2(p.aimY, p.aimX), L = this.rayLen(p.x, p.y, a, P.len); const x2 = p.x + Math.cos(a) * L, y2 = p.y + Math.sin(a) * L; this.cpF(P, 'crack', { x1: p.x, y1: p.y + 2, x2, y2: y2 + 2 }); for (const o of this.enemies) if (AT(o) && distToSeg(o.x, o.y, p.x, p.y, x2, y2) < o.r + 8) this.cpDmg(P, o, P.mul); break; }
      case 'rain': { const c = foe ? { x: foe.x, y: foe.y } : { x, y }; (this.cpZones ||= []).push({ x: c.x, y: c.y, r: P.r, t: P.dur, tick: 0, mul: P.mul, P, rain: true }); break; }
      case 'storm': (this.cpZones ||= []).push({ follow: true, x: p.x, y: p.y, r: 70, t: P.dur, tick: 0, mul: P.mul, P, rain: true }); this.emit({ t: 'text', x: p.x, y: p.y - 30, text: KINDS.storm.name(P.th), color: '#ffe08a' }); break;
      case 'healorb': { const a = this.rng.range(0, Math.PI * 2); this.allies.push({ id: this.nextId++, perk: 'orb', kind: 'perkFx', P, v: P.v, x, y: y - 6, t: 4, max: 4, age: 0, phase: a, cd: 0, dir: 1 }); break; }
      case 'mend': { this.cpF(P, 'pillar', { x: p.x, y: p.y + 2, r: 10, h: 30 }); this.heal(this.d.maxHp * P.v, 'support'); for (const m of this.mates()) this.healMate(m, m.maxHp * P.v); this.emit({ t: 'text', x: p.x, y: p.y - 26, text: `+${Math.round(P.v * 100)}%`, color: '#8aff9a' }); break; }
      case 'petrify': { const t = foe; if (!t || t.def.boss) break; t.tintX = 'grayscale(1) brightness(0.95) contrast(1.2)'; this.stunE(t, t.def.elite ? P.dur * 0.4 : P.dur); this.emit({ t: 'crackHit', x: t.x, y: t.y }); (this.cpStone ||= []).push({ e: t, t: P.dur, P }); break; }
      case 'burrow': { const t = near(p.x, p.y, 160); if (!t) break; this.emit({ t: 'shadowBlink', x1: p.x, y1: p.y, x2: t.x, y2: t.y + 8 }); if (!this.blocked(t.x, t.y + 10, 5)) { p.x = t.x; p.y = t.y + 10; } p.invuln = Math.max(p.invuln, 0.4); this.emit({ t: 'emerge', x: t.x, y: t.y }); this.cpBlast(P, t.x, t.y, P.r, P.mul, true); break; }
      case 'split': { const a0 = this.rng.range(0, Math.PI * 2); for (let i = 0; i < n; i++) this.cpShot(P, x, y - 4, a0 + i * Math.PI, 150, 200, P.mul, { homing: true, skin: 'glob', skip: target ? [target.id] : null }); this.cpF(P, 'splat', { x, y: y + 2, r: 12, dur: 1 }); break; }
      case 'rammer': { const a = Math.atan2(p.aimY, p.aimX); this.cpLater(0.18, () => { const bx = p.x, by = p.y; const L = this.rayLen(p.x, p.y, a, P.len); if (!this.blocked(p.x + Math.cos(a) * L, p.y + Math.sin(a) * L, 5)) { p.x += Math.cos(a) * L; p.y += Math.sin(a) * L; } this.emit({ t: 'afterimage', x1: bx, y1: by, x2: p.x, y2: p.y }); this.emit({ t: 'rushDust', x: p.x, y: p.y }); for (const o of this.enemies) if (AT(o) && distToSeg(o.x, o.y, bx, by, p.x, p.y) < o.r + 10) { this.cpDmg(P, o, P.mul); if (!o.def.elite) { o.kbx += Math.cos(a) * 240; o.kby += Math.sin(a) * 240; } } }); break; }
      case 'bomb': { const c = this.groundPoint(x, y); this.allies.push({ id: this.nextId++, perk: 'bomb', kind: 'perkFx', P, x: c.x, y: c.y, t: 1.2, max: 1.2, age: 0, phase: 0, cd: 0, dir: 1 }); break; }
      case 'stealth': { p.stealthT = Math.max(p.stealthT || 0, 2); p.cpAmbush = P.mulK; this.emit({ t: 'stealthOn', x: p.x, y: p.y }); this.cpF(P, 'mirage', { x: p.x, y: p.y, r: 12, dur: 1 }); break; }
      case 'plates': { const c = (p.cpPlates ||= { n: 0, v: P.v, max: P.n, t: 0 }); c.v = P.v; c.max = P.n; c.n = Math.min(c.max, c.n + 1); c.t = 6; this.cpF(P, 'rock', { x: p.x + this.rng.range(-8, 8), y: p.y - 6, r: 5, h: 10, dur: 0.3 }); this.emit({ t: 'text', x: p.x, y: p.y - 26, text: `갑각 ${c.n}`, color: '#d8c8a0' }); break; }
      case 'frontwall': { const a = Math.atan2(p.aimY, p.aimX), cx = p.x + Math.cos(a) * 16, cy = p.y + Math.sin(a) * 12, ox = -Math.sin(a) * 16, oy = Math.cos(a) * 12; const w = { x1: cx - ox, y1: cy - oy, x2: cx + ox, y2: cy + oy, t: P.dur }; (this.cpWalls ||= []).push(w); this.cpF(P, 'wall', { ...w, h: 16, dur: P.dur }); for (const o of this.enemiesNear(cx, cy, 20)) { this.cpDmg(P, o, P.mul); if (!o.def.elite) { o.kbx += Math.cos(a) * 200; o.kby += Math.sin(a) * 200; } } break; }
    }
  },

  // ── 재료 ──
  cpF(P, s, o) { this.emit({ t: 'ofx', s, pal: P.pal, tier: Math.min(5, P.lv + 1), foe: false, ...o }); },
  cpLater(t, fn) { this.delayed.push({ t, run: () => { if (this.state === 'play' || this.state === 'dead') fn(); } }); },
  cpDmg(P, e, mul, dot) {
    if (!AT(e) || !(mul > 0)) return;
    let k = 1; const p = this.player; if (p.cpAmbush && !dot) { k = p.cpAmbush; p.cpAmbush = 0; }
    this.damageEnemy(e, this.skillAtk(P.type === 'phys' ? 'phys' : 'mag') * mul * k, P.type, { src: dot ? 'dot' : 'aoe', elem: ELEM_OF[P.pal] });
    if (!e.dead && P.st && !dot) { if (P.st === 'slow') e.st.slowZ = Math.max(e.st.slowZ || 0, 1.5); else if (P.st === 'weak') e.st.weak = Math.max(e.st.weak || 0, 2); else this.applyStatus(e, P.st, 1); }
  },
  cpBlast(P, x, y, r, mul, big) {
    this.cpF(P, 'burst', { x, y: y - 4, r: r * 0.7 }); if (WET.has(P.pal)) this.cpF(P, 'splat', { x, y: y + 2, r: r * 0.6, dur: 0.9 }); // 웅덩이는 물기 있는 것만 (쇠 · 빛 · 번개가 땅에 고이지 않게)
    this.emit({ t: 'skillAoe', x, y, r, elem: ELEM_OF[P.pal], fx: !P.pal || GROUNDY.has(P.pal) ? (big ? 'smash' : 'burst') : 'pop', lite: true, quiet: true });
    for (const o of this.enemiesNear(x, y, r)) this.cpDmg(P, o, mul);
  },
  cpBeam(P, foe, len) {
    const p = this.player, a = foe ? Math.atan2(foe.y - p.y, foe.x - p.x) : Math.atan2(p.aimY, p.aimX), L = this.rayLen(p.x, p.y, a, len);
    const x2 = p.x + Math.cos(a) * L, y2 = p.y + Math.sin(a) * L;
    this.cpF(P, 'beam', { x1: p.x, y1: p.y - 6, x2, y2: y2 - 6, w: 3 + P.lv * 0.5 });
    for (const o of this.enemies) if (AT(o) && distToSeg(o.x, o.y, p.x, p.y, x2, y2) < o.r + 7) this.cpDmg(P, o, P.mul);
  },
  cpShot(P, x, y, a, speed, range, mul, o = {}) {
    this.projs.push({ owner: 'p', x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: range / speed, maxLife: range / speed, dmg: 0, type: P.type, pierce: o.pierce || 0, hit: new Set(o.skip || []), splash: 0,
      kind: 'skill', skind: 'perk', big: true, rot: a, ox: x, oy: y, homing: !!o.homing, straight: !o.homing, noTrigger: true, oskin: o.skin || P.skin, opal: P.pal,
      skillHit: (e, pr) => { this.cpDmg(P, e, mul); if (o.burst) this.cpBlast(P, pr.x, pr.y, 20, mul * 0.5); } });
  },
  cpZone(P, x, y, r, dur, small, trail, bug, follow) {
    const c = this.groundPoint(x, y);
    if (!bug) this.cpF(P, trail || small ? 'path' : 'splat', trail || small ? { x1: c.x - 4, y1: c.y, x2: c.x + 4, y2: c.y, dur } : { x: c.x, y: c.y, r, dur, bubble: true });
    const z = { x: c.x, y: c.y, r, t: dur, tick: 0, mul: P.mul, P, on: follow };
    (this.cpZones ||= []).push(z);
  },
  cpOrbit(P, dur) {
    const n = P.n || 2, p = this.player;
    for (const al of this.allies) if (al.perk === 'orbitP' && al.P === P) al.t = 0; // 다시 깨어나면 새로 (겹쳐 쌓이지 않게)
    for (let i = 0; i < n; i++) this.allies.push({ id: this.nextId++, perk: 'orbitP', kind: 'perkFx', P, x: p.x, y: p.y, t: dur, max: dur, age: 0, phase: (i / n) * Math.PI * 2, r: P.r || 26, hitCd: {}, cd: 0, dir: 1 });
  },
  cpTrapLoop() { if (this._cpTrapOn) return; this._cpTrapOn = true; const go = () => { const L = this.cpTraps || []; for (const tr of L) { tr.t -= 0.1; if (tr.t > 0 && this.enemiesNear(tr.x, tr.y, 14).length) { tr.t = 0; this.cpBlast(tr.P, tr.x, tr.y, tr.P.r, tr.P.mul, true); } } this.cpTraps = L.filter((t) => t.t > 0); if (this.cpTraps.length) this.delayed.push({ t: 0.1, run: go }); else this._cpTrapOn = false; }; this.delayed.push({ t: 0.1, run: go }); },
  // 늘 도는 것 · 구슬 · 폭탄 (allies.js 가 kind 'perkFx' 를 부른다)
  perkAllyTick(al) {
    const p = this.player;
    if (al.perk === 'orbitP') {
      al.phase += DT * (al.P.k === 'ring' ? 2.6 : 3.4); al.x = p.x + Math.cos(al.phase) * al.r; al.y = p.y - 5 + Math.sin(al.phase) * al.r * 0.7;
      for (const e of this.enemiesNear(al.x, al.y, 9)) { if ((al.hitCd[e.id] || 0) > this.t) continue; al.hitCd[e.id] = this.t + 0.5; this.cpDmg(al.P, e, al.P.mul); this.emit({ t: 'ofx', s: 'rays', pal: al.P.pal, x: e.x, y: e.y - 6, r: 8, n: 4, tier: 2 }); }
    }
  },
};
