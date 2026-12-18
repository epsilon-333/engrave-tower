// 손으로 짠 스킬 핵 단계 (2026-12-16 사용자: 질풍 사격처럼 스킬마다 그 스킬답게 · 다 쑤셔 넣지 말고 · 단계는 진화해도 된다)
// RUN 항목: proj(w, pr, op, ctx, st) — 탄을 만든 뒤 / cast(w, ctx, def, opt, st) — 쓸 때 (ctx.handFire 를 두면 스킬 동작을 통째로 바꾼다)
// 그림은 render/handfx.js 의 fin_… (사건 { t: 'fin', s: 이름 })
import { distToSeg } from './world.js';
import { SPIRIT_ELEMS } from '../data/spirits.js';
import { HAND_WIZ } from './hand/wizard.js';
import { HAND_ORC } from './hand/orc.js';
import { HAND_KNIGHT } from './hand/knight.js';
import { HAND_UNDEAD } from './hand/undead.js';
import { HAND_ASSASSIN } from './hand/assassin.js';
import { HAND_DINO } from './hand/dino.js';
import { HAND_DRAGON } from './hand/dragon.js';
import { HAND_WILD } from './hand/wild.js';
import { HAND_COMMON1 } from './hand/common1.js';
import { HAND_COMMON2 } from './hand/common2.js';
import { HAND_COMMON3 } from './hand/common3.js';
import { HAND_OASSASSIN } from './hand/oassassin.js';
import { HAND_ENGR } from './hand/engr.js';
import { HAND_ODINO } from './hand/odino.js';
import { HAND_COMMON4 } from './hand/common4.js';
import { HAND_OELF } from './hand/oelf.js';
import { HAND_OKNIGHT } from './hand/oknight.js';
import { HAND_OUNDEAD } from './hand/oundead.js';
import { HAND_OORC } from './hand/oorc.js';
import { HAND_OWIZARD } from './hand/owizard.js';
import { HAND_OWILD } from './hand/owild.js';

export const TAU = Math.PI * 2;
export const AT = (e) => e && !e.dead && !e.hidden;
export const hitSeg = (w, x1, y1, x2, y2, wd, fn) => { for (const e of w.enemies) if (AT(e) && distToSeg(e.x, e.y, x1, y1, x2, y2) < e.r + wd) fn(e); };
export const nearest = (w, x, y, r, skip) => { let b = null, bd = r; for (const e of w.enemies) { if (!AT(e) || skip?.has(e)) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; b = e; } } return b; };
export const stunK = (e, t) => (e.def.boss ? t * 0.25 : e.def.elite ? t * 0.4 : t);

export const HandStageMethods = {
  // 움직이는 것 (끌려가는 적 · 날아가는 몸 · 달리는 비) — tick(o, dt) 가 false 를 주면 끝
  handLive(o) { (this.hand ||= []).push(o); return o; },
  updateHand() {
    const L = this.hand; if (!L?.length) return;
    for (const o of L) { o.age = (o.age || 0) + 1 / 60; if (o.age >= o.dur || o.tick(o, 1 / 60) === false) o.done = true; }
    this.hand = L.filter((o) => !o.done);
  },
  // 겨눈 자리 (자동 조준이면 표적 · 아니면 마우스 · r 까지)
  handAim(ctx, r) {
    const p = this.player;
    const c = ctx.auto && AT(ctx.target) ? { x: ctx.target.x, y: ctx.target.y } : ctx.auto && ctx.point ? { ...ctx.point } : this.aimPoint(r);
    const d = Math.hypot(c.x - p.x, c.y - p.y); if (d > r) { c.x = p.x + (c.x - p.x) * r / d; c.y = p.y + (c.y - p.y) * r / d; }
    return this.groundPoint(c.x, c.y);
  },
  // 날아가는 화살 하나 (그림은 fin quickArrow · 닿을 때 피해)
  handArrow(x, y, e, op, ctx, mul, o = {}) {
    if (!AT(e)) return;
    const d = Math.hypot(e.x - x, e.y - y), ft = Math.max(0.06, d / (o.speed || 520));
    this.emit({ t: 'fin', s: 'quickArrow', pal: o.pal || 'wind', x, y, x2: e.x, y2: e.y - 4, ft, dur: ft + 0.05, glow: o.glow });
    this.cpLater(ft, () => { if (AT(e)) { this.skillHit(e, op, ctx, mul); this.emit({ t: 'fin', s: 'pierceHit', pal: o.pal || 'wind', x: e.x, y: e.y - 6, ang: Math.atan2(e.y - y, e.x - x), dur: 0.25 }); } });
  },
  // 맞고 날아가는 몸: 벽에 박히면 · 다른 적에 부딪히면
  handFling(e, ux, uy, op, ctx, o) {
    if (!AT(e) || e.def.boss) return;
    const hitO = new Set([e]);
    this.handLive({ dur: 0.5, tick: () => {
      if (!AT(e)) return false;
      if (o.wall && this.solid(e.x + ux * (e.r + 5), e.y + uy * (e.r + 5))) {
        this.skillHit(e, op, ctx, o.wall); this.stunE(e, stunK(e, 1.2)); e.kbx = 0; e.kby = 0;
        this.emit({ t: 'fin', s: 'wallSlam', pal: 'wind', x: e.x + ux * e.r, y: e.y + uy * e.r, ang: Math.atan2(uy, ux), dur: 0.7 }); this.emit({ t: 'shake', v: 3 });
        return false;
      }
      if (o.bowl) for (const q of this.enemies) if (AT(q) && !hitO.has(q) && Math.hypot(q.x - e.x, q.y - e.y) < q.r + e.r + 4) {
        hitO.add(q); this.skillHit(q, op, ctx, o.bowl); if (!q.def.boss) { q.kbx += ux * 260; q.kby += uy * 260; }
        this.emit({ t: 'fin', s: 'airBurst', pal: 'wind', x: q.x, y: q.y - 6, ang: Math.atan2(uy, ux), r: 12, dur: 0.3 });
        this.handFling(q, ux, uy, op, ctx, { wall: o.wall });
      }
    } });
  },
};

export const HAND_RUN = {
  // ── 엘프 · 정령사 ──
  // 덩굴 속박: 가시 돋친 덩굴 → 끝에 조여 터진다 → 뿌리가 곁의 적에게 번진다 → 세계수 뿌리(거대한 뿌리가 솟아 들어 올렸다 내리꽂는다)
  vineSnare: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200);
        if (st >= 5) {
          w.runOp(op, { ...ctx, auto: true, point: c, target: null }); // 먼저 묶고
          w.emit({ t: 'fin', s: 'greatRoots', pal: 'petal', x: c.x, y: c.y, r: 84, seed: (w.t * 7) % 9, dur: 3.2 });
          w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(c.x, c.y, 84)) { w.skillHit(e, op, ctx, 1.6); w.stunE(e, stunK(e, 2.6)); } });
          for (let k = 1; k <= 3; k++) w.cpLater(k * 0.5, () => { for (const e of w.enemiesNear(c.x, c.y, 84)) w.skillHit(e, op, ctx, 0.3); }); // 뿌리가 조인다
          w.cpLater(1.95, () => { for (const e of w.enemiesNear(c.x, c.y, 84)) w.skillHit(e, op, ctx, 1.4); w.emit({ t: 'shake', v: 4 }); });
          return;
        }
        const list = w.enemiesNear(c.x, c.y, op.r);
        w.runOp(op, { ...ctx, auto: true, point: c, target: null });
        for (const e of list) {
          w.emit({ t: 'fin', s: 'thornCoil', pal: 'petal', id: e.id, x: e.x, y: e.y, crush: st >= 3, dur: 2.1 });
          if (st >= 2) for (let k = 1; k <= 3; k++) w.cpLater(k * 0.5, () => { if (AT(e)) w.skillHit(e, op, ctx, 0.25); });
          if (st >= 3) w.cpLater(1.95, () => { if (AT(e)) { w.skillHit(e, op, ctx, 1.0); w.emit({ t: 'shake', v: 2 }); } });
        }
        if (st >= 4) { const used = new Set(list); for (const e of list) { const o = nearest(w, e.x, e.y, 80, used); if (!o) continue; used.add(o);
          w.emit({ t: 'fin', s: 'rootCrawl', pal: 'petal', x: e.x, y: e.y + 3, x2: o.x, y2: o.y + 3, ft: 0.3, dur: 1.6 });
          w.cpLater(0.3, () => { if (!AT(o)) return; w.skillHit(o, op, ctx, 0.6); w.stunE(o, stunK(o, 1.2)); w.emit({ t: 'fin', s: 'thornCoil', pal: 'petal', id: o.id, x: o.x, y: o.y, dur: 1.2 }); }); } }
      };
    },
  },
  // 자연의 분노: 가시 덤불이 남는다 → 바깥으로 번지는 가시 → 꽃이 터져 독 → 가시나무(거대한 가시나무가 솟아 가지로 사방을 꿰뚫는다)
  natureWrath: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200);
        if (st >= 5) {
          const a0 = Math.atan2(c.y - w.player.y, c.x - w.player.x);
          w.emit({ t: 'fin', s: 'thornTree', pal: 'petal', x: c.x, y: c.y, a0, n: 8, len: 110, dur: 3.4 });
          w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 6 }); for (const e of w.enemiesNear(c.x, c.y, 34)) w.skillHit(e, op, ctx, 1.7); });
          w.cpLater(0.55, () => { const hit = new Set(); for (let i = 0; i < 8; i++) { const a = a0 + i * TAU / 8, L = w.rayLen(c.x, c.y, a, 110); hitSeg(w, c.x, c.y, c.x + Math.cos(a) * L, c.y + Math.sin(a) * L * 0.7, 10, (e) => { if (hit.has(e)) return; hit.add(e); w.skillHit(e, { ...op, status: 'poison', stacks: 3 }, ctx, 1.5); w.stunE(e, stunK(e, 1.5)); }); } w.emit({ t: 'shake', v: 4 }); });
          w.cpLater(0.6, () => w.handField(c.x, c.y, 60, 2.6, 0.5, op, ctx, 0.12));
          return;
        }
        w.runOp(op, { ...ctx, auto: true, point: c, target: null });
        if (st >= 2) { w.emit({ t: 'fin', s: 'thornBush', pal: 'petal', x: c.x, y: c.y, r: op.r * 0.85, at: 0.3, dur: 3.4 }); w.cpLater(0.3, () => w.handField(c.x, c.y, op.r * 0.85, 3, 0.5, op, ctx, 0.12)); }
        if (st >= 3) { w.emit({ t: 'fin', s: 'thornRing', pal: 'petal', x: c.x, y: c.y, r0: op.r, r1: op.r + 50, at: 0.6, dur: 1.5 }); w.cpLater(0.7, () => { for (const e of w.enemiesNear(c.x, c.y, op.r + 50)) if (Math.hypot(e.x - c.x, e.y - c.y) > op.r * 0.7) w.skillHit(e, op, ctx, 0.6); }); }
        if (st >= 4) w.cpLater(0.3, () => { let n = 0; for (const e of w.enemiesNear(c.x, c.y, op.r)) { if (n++ >= 6) break;
          w.emit({ t: 'fin', s: 'pollenBloom', pal: 'petal', id: e.id, x: e.x, y: e.y, at: 0.7, dur: 1.4 });
          w.cpLater(0.7, () => { const x = AT(e) ? e.x : 0, y = AT(e) ? e.y : 0; if (!AT(e)) return; for (const o of w.enemiesNear(x, y, 32)) { w.skillHit(o, { ...op, status: 'poison', stacks: 3 }, ctx, 0.45); } }); } });
      };
    },
  },
  // 정령 폭발: 정령 셋이 튀어 나가 적을 쫓는다 → 터지기 전에 끌어모은다 → 정령 물결 → 네 정령 강림(불 · 물 · 바람 · 숲 정령이 사방에서 달려와 부딪친다)
  spiritBurst: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200);
        if (st >= 5) {
          const a0 = (w.t * 1.7) % TAU;
          w.emit({ t: 'fin', s: 'fourSpirits', pal: 'holy', x: c.x, y: c.y, a0, d: 120, run: 0.5, dur: 1.9 });
          const hit = new Set();
          for (let i = 0; i < 4; i++) { const a = a0 + i * TAU / 4, sx = c.x + Math.cos(a) * 120, sy = c.y + Math.sin(a) * 120 * 0.7;
            w.cpLater(0.45, () => hitSeg(w, sx, sy, c.x, c.y, 12, (e) => { w.skillHit(e, op, ctx, 0.45); })); }
          w.cpLater(0.55, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const e of w.enemiesNear(c.x, c.y, 70)) w.skillHit(e, op, ctx, 1.9); });
          return;
        }
        if (st >= 3) { w.emit({ t: 'fin', s: 'spiritPull', pal: 'holy', x: c.x, y: c.y, r: 90, dur: 0.3 }); for (const e of w.enemiesNear(c.x, c.y, 90)) if (!e.def.boss) { const dx = c.x - e.x, dy = c.y - e.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * Math.min(260, l * 6); e.kby += dy / l * Math.min(260, l * 6); } }
        const k = st >= 3 ? 1.15 : 1; ctx.bonus *= k;
        w.runOp(op, { ...ctx, auto: true, point: c, target: null });
        if (st >= 2) w.cpLater(op.delay || 0.2, () => { const used = new Set(); for (let i = 0; i < 3; i++) { const e = nearest(w, c.x, c.y, 170, used) || [...used][i % Math.max(1, used.size)]; if (!e) break; used.add(e); w.handWisp(c.x, c.y - 6, e, op, ctx, 0.35, i); } });
        if (st >= 4) { w.emit({ t: 'fin', s: 'wispWave', pal: 'holy', x: c.x, y: c.y, r0: 20, r1: 110, at: 0.3, dur: 0.9 }); w.cpLater(0.55, () => { for (const e of w.enemiesNear(c.x, c.y, 110)) w.skillHit(e, op, ctx, 0.6); }); }
      };
    },
  },
  // 정령의 화살: 정령 꼬리 → 곁을 나는 정령이 한 번 더 친다 → 끝에서 정령 셋으로 갈라진다 → 날개 단 정령 화살(끝에서 되돌아와 다시 꿰뚫는다)
  spiritArrow: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        if (st >= 2) ctx.bonus *= st >= 5 ? 1.25 : 1.15;
        w.runOp(op, ctx);
        const pr = w.projs[w.projs.length - 1]; if (!pr || pr.skind !== 'spiritArrow') return;
        pr.hand = 'spiritArrow'; pr.hst = st;
        const h0 = pr.skillHit;
        if (st >= 3 && st < 5) pr.skillHit = (e, q) => { h0(e, q); w.cpLater(0.12, () => { if (AT(e)) { w.skillHit(e, { mul: op.mul, stacks: 1 }, ctx, 0.35); w.emit({ t: 'fin', s: 'wispHit', pal: 'wind', col: q.color, x: e.x, y: e.y - 8, dur: 0.35 }); } }); };
        if (st === 4) pr.onEnd = (q) => { const used = new Set(); for (let i = 0; i < 3; i++) { const e = nearest(w, q.x, q.y, 180, used); if (!e) break; used.add(e); w.handWisp(q.x, q.y, e, { mul: op.mul }, ctx, 0.6, i, q.color); } };
        if (st >= 5) { // 끝에서 되돌아와 다시 꿰뚫는다
          pr.vx *= 1.1; pr.vy *= 1.1; pr.life /= 1.1; pr.maxLife = pr.life;
          pr.onEnd = (q) => {
            const p = w.player, back = { ...q, x: q.x, y: q.y, vx: 0, vy: 0, life: 9, maxLife: 9, hit: new Set(), ended: false, onEnd: null, pierce: 99, hand: 'spiritArrow', hst: 5, back: true, ghostWall: true }; // 정령은 벽을 지나 돌아온다
            back.skillHit = (e) => w.skillHit(e, { mul: op.mul, stacks: 2 }, ctx, 1.3);
            back.onFly = (b) => { const dx = p.x - b.x, dy = p.y - 6 - b.y, l = Math.hypot(dx, dy); if (l < 12) { b.life = 0; w.emit({ t: 'fin', s: 'wispHit', pal: 'wind', col: q.color, x: p.x, y: p.y - 8, big: true, dur: 0.4 }); return; } const sp = 420; b.vx = dx / l * sp; b.vy = dy / l * sp; };
            w.projs.push(back);
          };
        }
      };
    },
  },
  // 생기 흡수: 생기 실이 보인다 · 조금씩 낫는다 → 넓게 끌어당긴다 → 거둔 생기가 터진다 → 세계수의 숨(뿌리가 번져 묶고 크게 빨아들인다)
  spiritAbsorb: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], sub = op.sub;
      ctx.handFire = () => {
        const p = w.player;
        if (st >= 5) {
          w.emit({ t: 'fin', s: 'lifeRoots', pal: 'petal', x: p.x, y: p.y, r: 140, dur: 2.1, ts: w.enemiesNear(p.x, p.y, 140).slice(0, 8).map((e) => [e.x, e.y, e.id]) });
          w.cpLater(0.25, () => { for (const e of w.enemiesNear(p.x, p.y, 140)) { w.stunE(e, stunK(e, 1.2)); w.skillHit(e, sub, ctx, 0.8); } });
          for (let k = 1; k <= 5; k++) w.cpLater(0.25 + k * 0.3, () => { let n = 0; for (const e of w.enemiesNear(p.x, p.y, 140)) { w.skillHit(e, sub, ctx, 1.0); n++; w.emit({ t: 'fin', s: 'lifeMote', pal: 'petal', x: e.x, y: e.y - 6, id: e.id, dur: 0.5 }); } if (n) w.heal(w.d.maxHp * 0.02 * Math.min(4, n), 'skill'); });
          return;
        }
        const r = st >= 3 ? sub.r * 1.3 : sub.r;
        w.runOp({ ...op, sub: { ...sub, r } }, ctx);
        if (st >= 2) for (let k = 0; k < 4; k++) w.cpLater(k * 0.3 + 0.05, () => { let n = 0; for (const e of w.enemiesNear(p.x, p.y, r)) { if (n++ >= 6) break; w.emit({ t: 'fin', s: 'lifeMote', pal: 'petal', x: e.x, y: e.y - 6, id: e.id, dur: 0.5 }); if (st >= 3 && !e.def.boss) { const dx = p.x - e.x, dy = p.y - e.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * 70; e.kby += dy / l * 70; } } if (n) w.heal(w.d.maxHp * 0.005 * n, 'skill'); });
        if (st >= 4) w.cpLater(1.25, () => { w.emit({ t: 'fin', s: 'lifeBurst', pal: 'petal', x: p.x, y: p.y, r: r, dur: 0.6 }); for (const e of w.enemiesNear(p.x, p.y, r)) w.skillHit(e, sub, ctx, 0.9); });
      };
    },
  },
  // 정령 부르기: 정령이 적 사이를 꿰뚫으며 온다 → (오래) → 계약 문양이 발밑에서 터진다 → 정령왕이 내려와 땅을 친다
  summonSpirit: {
    cast(w, ctx, def, opt, st) {
      w.cpLater(0.05, () => {
        const p = w.player, f = p.familiar; if (!f) return;
        const E = SPIRIT_ELEMS[f.elem] || SPIRIT_ELEMS.wind, sop = { mul: 1 }, pal = E.pal;
        const zap = (e, mul) => { w.skillHit(e, sop, ctx, mul); if (!e.dead && E.status) w.applyStatus(e, E.status, 2); };
        if (st >= 5) {
          const c = w.handAim(ctx, 160);
          w.emit({ t: 'fin', s: 'spiritDescend', pal: 'holy', x: c.x, y: c.y, sid: `${f.elem}3`, cols: pal, fall: 0.55, dur: 1.6 });
          w.cpLater(0.55, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.05 }); for (const e of w.enemiesNear(c.x, c.y, 76)) { zap(e, 1.9); w.stunE(e, stunK(e, 0.8)); if (!e.def.boss) { const dx = e.x - c.x, dy = e.y - c.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * 200; e.kby += dy / l * 200; } } });
          w.cpLater(1.0, () => { for (const e of w.enemiesNear(c.x, c.y, 76)) zap(e, 0.9); });
          return;
        }
        const used = new Set(); for (let i = 0; i < 3; i++) { const e = nearest(w, p.x, p.y, 170, used); if (!e) break; used.add(e); w.handWisp(f.x, f.y, e, sop, ctx, st >= 3 ? 0.6 : 0.5, i, null, f.id); if (E.status) w.cpLater(0.4, () => AT(e) && w.applyStatus(e, E.status, 1)); }
        if (st >= 4) { w.emit({ t: 'fin', s: 'pactSigil', pal: 'holy', x: p.x, y: p.y, r: 66, cols: pal, at: 0.55, dur: 1.0 }); w.cpLater(0.55, () => { for (const e of w.enemiesNear(p.x, p.y, 66)) { zap(e, 0.8); if (!e.def.boss) { const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * 180; e.kby += dy / l * 180; } } }); }
      });
    },
  },
  // 정령 강화 (물): 물의 장막 → (길게) → 정령이 물줄기 셋을 뿜는다 → 정령의 샘(땅이 지그재그로 차례차례 뿜어 오른다)
  spiritEmpower: {
    cast(w, ctx, def, opt, st) {
      w.cpLater(0.05, () => {
        const p = w.player, f = p.familiar, sop = { mul: 1 };
        if (st >= 2) w.handShield(st >= 5 ? 0.12 : 0.1);
        if (st >= 2) w.emit({ t: 'fin', s: 'waterVeil', pal: 'water', x: p.x, y: p.y, follow: true, dur: 1.4 });
        if (st >= 4) { const used = new Set(), fx = f ? f.x : p.x, fy = f ? f.y : p.y - 16; for (let i = 0; i < 3; i++) { const e = nearest(w, p.x, p.y, 170, used); if (!e) break; used.add(e); const ft = 0.22 + i * 0.08; w.emit({ t: 'fin', s: 'waterJet', pal: 'water', x: fx, y: fy, id: e.id, x2: e.x, y2: e.y - 5, at: i * 0.08, ft, dur: ft + 0.35 }); w.cpLater(ft, () => { if (!AT(e)) return; w.skillHit(e, sop, ctx, 0.7); if (!e.def.boss) { const dx = e.x - fx, dy = e.y - fy, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * 160; e.kby += dy / l * 160; } }); } }
        if (st >= 5) {
          const c = w.handAim(ctx, 170), dx = c.x - p.x, dy = c.y - p.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
          for (let i = 0; i < 7; i++) { const d = 24 + i * 24, sd = (i % 2 ? 1 : -1) * 16, gx = p.x + ux * d - uy * sd, gy = p.y + uy * d + ux * sd, pt = w.groundPoint(gx, gy), t0 = 0.1 + i * 0.11;
            w.emit({ t: 'fin', s: 'waterGeyser', pal: 'water', x: pt.x, y: pt.y, at: t0, h: 44 + i * 3, dur: t0 + 0.9 });
            w.cpLater(t0 + 0.08, () => { for (const e of w.enemiesNear(pt.x, pt.y, 26)) { w.skillHit(e, sop, ctx, 0.75); w.stunE(e, stunK(e, 0.6)); } if (i === 6) w.emit({ t: 'shake', v: 4 }); }); }
        }
      });
    },
  },
  // 정령의 품 (숲): 잎이 감싼다 → (길게) → 품이 풀릴 때 잎이 사방으로 밀어낸다 → 정령의 고치(꽃잎 고치가 열리며 꽃잎 칼날이 나선으로)
  spiritGuard: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], T = op.dur * (st >= 3 ? 1.4 : 1), sop = { mul: 1 };
      w.cpLater(0.05, () => {
        const p = w.player;
        if (st >= 2) w.handShield(st >= 5 ? 0.15 : 0.1);
        if (st >= 2) w.emit({ t: 'fin', s: 'leafWrap', pal: 'petal', x: p.x, y: p.y, follow: true, cocoon: st >= 5, dur: st >= 5 ? T : 1.3 });
        if (st >= 5) { w.emit({ t: 'fin', s: 'leafBurst', pal: 'petal', x: p.x, y: p.y, r: 70, follow: true, dur: 0.6 }); for (const e of w.enemiesNear(p.x, p.y, 70)) { w.skillHit(e, sop, ctx, 0.8); if (!e.def.boss) { const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * 220; e.kby += dy / l * 220; } } }
        if (st >= 4) w.cpLater(T, () => {
          w.emit({ t: 'fin', s: st >= 5 ? 'petalStorm' : 'leafBurst', pal: 'petal', x: p.x, y: p.y, r: st >= 5 ? 130 : 72, a0: w.t % TAU, dur: st >= 5 ? 1.1 : 0.6 });
          if (st >= 5) { const hit = new Map(); for (let k = 0; k < 4; k++) w.cpLater(k * 0.18, () => { const rr = 40 + k * 28; for (const e of w.enemiesNear(p.x, p.y, rr + 14)) { const n = hit.get(e) || 0; if (n >= 3) continue; hit.set(e, n + 1); w.skillHit(e, sop, ctx, 0.5); } }); w.cpLater(0.05, () => { for (const e of w.enemiesNear(p.x, p.y, 50)) w.skillHit(e, sop, ctx, 1.2); }); }
          else for (const e of w.enemiesNear(p.x, p.y, 72)) { w.skillHit(e, sop, ctx, 0.8); if (!e.def.boss) { const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * 220; e.kby += dy / l * 220; } }
        });
      });
    },
  },
  // 조준 (사수): 매의 눈(표식 → 한 발) → (길게) → 표식 셋 · 화살 셋 → 필중(표식 다섯에 굵은 화살이 박힌다)
  aimedShot: {
    cast(w, ctx, def, opt, st) {
      if (st < 2) return;
      w.cpLater(0.05, () => {
        const p = w.player, n = st >= 5 ? 5 : st >= 4 ? 3 : 1, used = new Set(), sop = { mul: 1 }, wait = st >= 5 ? 0.9 : 1.1;
        for (let i = 0; i < n; i++) { const e = nearest(w, p.x, p.y, 230, used); if (!e) break; used.add(e);
          w.emit({ t: 'fin', s: 'sightMark', pal: 'wind', id: e.id, x: e.x, y: e.y - 6, big: st >= 5, at: i * 0.08, lock: wait, dur: wait + 0.25 });
          w.cpLater(wait + i * 0.06, () => { if (!AT(e)) return;
            if (st >= 5) { const ft = 0.1; w.emit({ t: 'fin', s: 'quickArrow', pal: 'wind', x: p.x, y: p.y - 8, x2: e.x, y2: e.y - 4, ft, heavy: true, dur: ft + 0.05 }); w.cpLater(ft, () => { if (!AT(e)) return; w.skillHit(e, sop, ctx, 1.6); w.stunE(e, stunK(e, 0.5)); w.emit({ t: 'fin', s: 'pinned', pal: 'wind', id: e.id, x: e.x, y: e.y, ang: Math.atan2(e.y - p.y, e.x - p.x), dur: 1.0 }); w.emit({ t: 'hitstop', v: 0.03 }); }); }
            else w.handArrow(p.x, p.y - 8, e, sop, ctx, st >= 4 ? 0.7 : 0.6, { speed: 640 }); }); }
      });
    },
  },
  // ── 엘프 · 숲의 사수 ──
  // 관통 화살: 쇠 화살촉(빠르게 · 꿰뚫을 때 충격) → 꿰뚫을수록 세진다 → 꿰인 적을 끌고 간다 → 거대 쇠뇌살(끌고 가 끝에 박는다 · 박힌 살이 남는다)
  pierceArrow: {
    proj(w, pr, op, ctx, st) {
      if (!ctx.hk) { ctx.hk = 1; ctx.bonus *= [1, 1, 1.2, 1.2, 1.25, 1.4][st]; }
      const sp = st >= 5 ? 1.1 : 1.3; pr.vx *= sp; pr.vy *= sp; pr.life /= sp; pr.maxLife /= sp;
      pr.hand = st >= 5 ? 'ballista' : 'pierce'; pr.hst = st; pr.pn = 0;
      const ang = Math.atan2(pr.vy, pr.vx), ux = Math.cos(ang), uy = Math.sin(ang), carry = [], h0 = pr.skillHit;
      pr.skillHit = (e, q) => {
        const b0 = ctx.bonus; if (st >= 3) ctx.bonus *= 1 + 0.3 * q.pn; h0(e, q); ctx.bonus = b0;
        q.pn++;
        w.emit({ t: 'fin', s: 'pierceHit', pal: 'metal', x: e.x, y: e.y - 6, ang, big: st >= 5, n: q.pn, dur: 0.3 });
        if (st >= 4 && AT(e) && !e.def.boss) carry.push({ e, off: 5 + carry.length * 7 });
      };
      if (st < 4) return;
      pr.onFly = (q) => { for (const c of carry) if (AT(c.e)) { const nx = q.x - ux * c.off, ny = q.y + 4 - uy * c.off; if (!w.solid(nx, ny)) { c.e.x = nx; c.e.y = ny; } c.e.kbx = 0; c.e.kby = 0; } };
      pr.onEnd = (q) => {
        const big = st >= 5;
        for (const c of carry) if (AT(c.e)) { w.skillHit(c.e, op, ctx, big ? 0.9 : 0.5); w.stunE(c.e, stunK(c.e, big ? 1.5 : 0.6)); }
        if (big) {
          for (const e of w.enemiesNear(q.x, q.y + 4, 40)) if (!carry.some((c) => c.e === e)) w.skillHit(e, op, ctx, 0.8);
          w.emit({ t: 'fin', s: 'boltStuck', pal: 'metal', x: q.x, y: q.y + 4, ang, dur: 2.6 }); w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.05 });
        } else if (carry.length) w.emit({ t: 'fin', s: 'wallSlam', pal: 'wind', x: q.x, y: q.y, ang, dur: 0.5 });
      };
    },
  },
  // 화살비: 꽂히는 화살 → 화살밭(밟으면 느려지고 찔린다) → 무거운 넷째 비 → 하늘을 덮는 비(그림자가 지나가며 쏟아진다)
  arrowRain: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), p = w.player, a = Math.atan2(c.y - p.y, c.x - p.x);
        if (st >= 5) { w.handSkyRain(c, a, op, ctx); return; }
        const b0 = ctx.bonus * 1.15, r = op.r;
        [0.3, 0.5, 0.7].forEach((d, i) => {
          w.emit({ t: 'fin', s: 'volley', pal: 'metal', x: c.x, y: c.y, r, n: 13, at: d - 0.22, fall: 0.22, stick: st >= 3 ? 3.4 - d : 1.8, seed: i * 17 + 3, ang: a, dur: d + (st >= 3 ? 3.4 - d : 1.8) });
          w.cpLater(d, () => { ctx.bonus = b0; for (const e of w.enemiesNear(c.x, c.y, r)) w.skillHit(e, op, ctx); });
        });
        if (st >= 3) w.handField(c.x, c.y, r, 2.7, 0.7, op, ctx, 0.15);
        if (st >= 4) {
          w.emit({ t: 'fin', s: 'volley', pal: 'metal', x: c.x, y: c.y, r: r * 0.8, n: 7, at: 0.78, fall: 0.3, stick: 2.4, seed: 91, heavy: true, ang: a, dur: 3.5 });
          w.cpLater(1.08, () => { ctx.bonus = b0; w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(c.x, c.y, r * 0.8)) { w.skillHit(e, op, ctx, 0.85); w.stunE(e, stunK(e, 0.4)); } });
        }
      };
    },
  },
  // 밀쳐내기 화살: 맞은 자리에서 바람이 터진다 → 벽에 박으면 기절 → 날아간 적이 다른 적을 친다 → 공성 화살(앞의 적을 모두 밀고 가 벽에 처박는다)
  pushArrow: {
    proj(w, pr, op, ctx, st) {
      if (!ctx.hk) { ctx.hk = 1; ctx.bonus *= [1, 1, 1.1, 1.15, 1.2, 1.3][st]; }
      const ang = Math.atan2(pr.vy, pr.vx), ux = Math.cos(ang), uy = Math.sin(ang);
      pr.hand = st >= 5 ? 'ram' : 'push'; pr.hst = st;
      if (st >= 5) { // 공성 화살: 꿰뚫고 · 맞은 적은 화살 앞에 붙어 함께 간다 · 끝에서 모두 처박힌다
        pr.pierce = 99; const h0 = pr.skillHit, plow = [];
        pr.skillHit = (e, q) => { const k0 = op.knock; h0(e, q); if (AT(e) && !e.def.boss) plow.push(e); };
        pr.onFly = (q) => { plow.forEach((e, i) => { if (!AT(e)) return; const side = ((i % 3) - 1) * 9, nx = q.x + ux * (8 + (i / 3 | 0) * 6) - uy * side, ny = q.y + 4 + uy * (8 + (i / 3 | 0) * 6) + ux * side; if (!w.solid(nx, ny)) { e.x = nx; e.y = ny; } e.kbx = 0; e.kby = 0; }); };
        pr.onEnd = (q) => {
          for (const e of plow) if (AT(e)) { w.skillHit(e, op, ctx, 1.6); w.stunE(e, stunK(e, 1.4)); }
          for (const e of w.enemiesNear(q.x, q.y, 34)) if (!plow.includes(e)) w.skillHit(e, op, ctx, 0.8);
          w.emit({ t: 'fin', s: 'ramCrash', pal: 'wind', x: q.x + ux * 10, y: q.y + 4, ang, dur: 1.4 }); w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.06 });
        };
        return;
      }
      const h0 = pr.skillHit;
      pr.skillHit = (e, q) => {
        h0(e, q);
        if (st >= 2) {
          w.emit({ t: 'fin', s: 'airBurst', pal: 'wind', x: e.x, y: e.y - 6, ang, r: 20, dur: 0.35 });
          for (const o of w.enemiesNear(e.x, e.y, 38)) if (o !== e) { w.skillHit(o, op, ctx, 0.4); if (!o.def.boss) { o.kbx += ux * 160; o.kby += uy * 160; } }
        }
        if (st >= 3) w.handFling(e, ux, uy, op, ctx, { wall: 1.0, bowl: st >= 4 ? 0.6 : 0 });
      };
    },
  },
  // 천공의 한 발: 별빛 흉터(지나간 땅이 탄다) → 뒤따르는 화살 셋 → 줄 위로 하늘에서 화살 → 천공 낙하(하늘로 쏘고 거대한 화살이 떨어진다)
  skyPiercer: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player;
        if (st >= 5) {
          const c = w.handAim(ctx, 220);
          w.emit({ t: 'fin', s: 'heavenArrow', pal: 'holy', x: c.x, y: c.y, px: p.x, py: p.y, fall: 0.75, dur: 3.2 });
          p.slowT = Math.max(p.slowT || 0, 0.4);
          w.cpLater(0.75, () => {
            w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.08 });
            for (const e of w.enemiesNear(c.x, c.y, 72)) { w.skillHit(e, op, ctx, 1.5); w.stunE(e, stunK(e, 0.8)); }
            for (const e of w.enemiesNear(c.x, c.y, 30)) w.skillHit(e, op, ctx, 0.9);
          });
          return;
        }
        w.runOp(op, ctx); // 원래 한 발 (줄)
        const a = Math.atan2(p.aimY, p.aimX), len = w.rayLen(p.x, p.y, a, op.len), x1 = p.x, y1 = p.y, x2 = x1 + Math.cos(a) * len, y2 = y1 + Math.sin(a) * len;
        if (st >= 2) {
          w.emit({ t: 'fin', s: 'lightScar', pal: 'holy', x: x1, y: y1 + 4, x2, y2: y2 + 4, dur: 2.8 });
          for (let k = 1; k <= 5; k++) w.cpLater(k * 0.5, () => hitSeg(w, x1, y1, x2, y2, 10, (e) => w.skillHit(e, op, ctx, 0.06)));
        }
        if (st >= 3) for (let i = 0; i < 3; i++) w.cpLater(0.1 + i * 0.1, () => {
          w.emit({ t: 'fin', s: 'quickArrow', pal: 'holy', x: x1 + Math.cos(a) * 10, y: y1 - 6, x2, y2: y2 - 6, ft: 0.22, dur: 0.3, glow: true, line: true });
          hitSeg(w, x1, y1, x2, y2, 10, (e) => w.skillHit(e, op, ctx, 0.1));
        });
        if (st >= 4) for (let i = 0; i < 7; i++) { const k = (i + 0.7) / 7.2, sx = x1 + (x2 - x1) * k + Math.sin(i * 2.3) * 8, sy = y1 + (y2 - y1) * k + Math.cos(i * 1.7) * 6, gp = w.groundPoint(sx, sy);
          w.emit({ t: 'fin', s: 'skyArrow', pal: 'holy', x: gp.x, y: gp.y, at: 0.25 + i * 0.07, fall: 0.22, dur: 0.25 + i * 0.07 + 1.4 });
          w.cpLater(0.47 + i * 0.07, () => { for (const e of w.enemiesNear(gp.x, gp.y, 20)) w.skillHit(e, op, ctx, 0.12); }); }
      };
    },
  },
  // 바람 걸음: 떠난 자리에 돌풍 → 남긴 잔상이 화살을 쏜다 → 내리며 셋을 겨눠 쏜다 → 질풍 잔상(지나온 길의 잔상 셋이 일제히 쏜다)
  windStep: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], arrowOp = { mul: 0.75 };
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y;
        w.runOp(op, ctx);
        const x1 = p.x + p.dvx * 0.18, y1 = p.y + p.dvy * 0.18; // 내릴 자리 (돌진 0.18초)
        if (st >= 2 && st < 5) {
          w.emit({ t: 'fin', s: 'gust', pal: 'wind', x: x0, y: y0, r: 30, dur: 0.6 });
          for (const e of w.enemiesNear(x0, y0, 46)) { w.skillHit(e, arrowOp, ctx, 0.55); if (!e.def.boss) { const d = Math.hypot(e.x - x0, e.y - y0) || 1; e.kbx += (e.x - x0) / d * 220; e.kby += (e.y - y0) / d * 220; } }
        }
        if (st === 3 || st === 4) w.cpLater(0.22, () => { w.emit({ t: 'fin', s: 'ghostShot', pal: 'wind', x: x0, y: y0, dir: x1 > x0 ? -1 : 1, dur: 0.45 }); w.handArrow(x0, y0 - 6, nearest(w, x0, y0, 220), arrowOp, ctx, 1.0); });
        if (st === 4) w.cpLater(0.2, () => { const used = new Set(); for (let i = 0; i < 3; i++) { const e = nearest(w, p.x, p.y, 220, used); if (!e) break; used.add(e); w.cpLater(i * 0.06, () => w.handArrow(p.x, p.y - 6, e, arrowOp, ctx, 0.85)); } });
        if (st >= 5) {
          w.emit({ t: 'fin', s: 'gust', pal: 'wind', x: x0, y: y0, r: 36, dur: 0.7 });
          for (let g = 0; g < 3; g++) { const k = (g + 0.5) / 3, gx = x0 + (x1 - x0) * k, gy = y0 + (y1 - y0) * k;
            w.cpLater(0.2 + g * 0.05, () => { w.emit({ t: 'fin', s: 'ghostShot', pal: 'wind', x: gx, y: gy, dir: x1 > x0 ? -1 : 1, dur: 0.6, burst: true });
              const used = new Set(); for (let i = 0; i < 2; i++) { const e = nearest(w, gx, gy, 240, used) || [...used][0]; if (!e) break; used.add(e); w.cpLater(0.08 + i * 0.07, () => w.handArrow(gx, gy - 6, e, arrowOp, ctx, 0.8)); } }); }
          w.cpLater(0.75, () => { w.emit({ t: 'fin', s: 'gust', pal: 'wind', x: x0 + (x1 - x0) * 0.5, y: y0 + (y1 - y0) * 0.5, r: 40, dur: 0.6 }); for (const e of w.enemiesNear(x0 + (x1 - x0) * 0.5, y0 + (y1 - y0) * 0.5, 50)) w.skillHit(e, arrowOp, ctx, 0.5); });
        }
      };
    },
  },
};
Object.assign(HAND_RUN, HAND_COMMON1); // 누구나 쓰는 스킬 1~15 (sim/hand/common1.js)
Object.assign(HAND_RUN, HAND_WIZ, HAND_ORC, HAND_KNIGHT, HAND_UNDEAD, HAND_ASSASSIN); // 마법사 (sim/hand/wizard.js)
Object.assign(HAND_RUN, HAND_DINO); // 공룡 (sim/hand/dino.js)
Object.assign(HAND_RUN, HAND_DRAGON); // 용족 (sim/hand/dragon.js)
Object.assign(HAND_RUN, HAND_WILD); // 거인 갈래 (sim/hand/wild.js)
Object.assign(HAND_RUN, HAND_COMMON2); // 누구나 쓰는 스킬 둘째 묶음 (sim/hand/common2.js)
Object.assign(HAND_RUN, HAND_COMMON3); // common.js 31~45 (sim/hand/common3.js)
Object.assign(HAND_RUN, HAND_OASSASSIN); // 암살자 독창 (sim/hand/oassassin.js)
Object.assign(HAND_RUN, HAND_ENGR); // 각인 스킬 (sim/hand/engr.js)
Object.assign(HAND_RUN, HAND_ODINO); // 공룡 수인 독창 (sim/hand/odino.js)
Object.assign(HAND_RUN, HAND_COMMON4); // 누구나 쓰는 스킬 46~59 (sim/hand/common4.js)
Object.assign(HAND_RUN, HAND_WIZ, HAND_ORC, HAND_KNIGHT, HAND_UNDEAD, HAND_ASSASSIN);
Object.assign(HAND_RUN, HAND_OELF); // 엘프 독창 (sim/hand/oelf.js) // 마법사 (sim/hand/wizard.js)
Object.assign(HAND_RUN, HAND_OKNIGHT); // 기사 갈래 독창 스킬 (sim/hand/oknight.js)
Object.assign(HAND_RUN, HAND_OORC); // 오크 독창 (sim/hand/oorc.js)
Object.assign(HAND_RUN, HAND_OWIZARD); // 마법사 독창 스킬 (sim/hand/owizard.js)
Object.assign(HAND_RUN, HAND_OWILD); // 야생 · 각인 독창 (sim/hand/owild.js)

Object.assign(HandStageMethods, {
  // 적을 쫓아가는 작은 정령 (그림 fin wisp)
  handWisp(x, y, e, op, ctx, mul, i = 0, col, sid) {
    if (!AT(e)) return;
    const ft = 0.32 + i * 0.06;
    this.emit({ t: 'fin', s: 'wisp', pal: 'holy', col, sid, x, y, id: e.id, x2: e.x, y2: e.y - 6, ft, side: i % 2 ? 1 : -1, dur: ft + 0.05 });
    this.cpLater(ft, () => { if (AT(e)) { this.skillHit(e, op, ctx, mul); this.emit({ t: 'fin', s: 'wispHit', pal: 'holy', col, x: e.x, y: e.y - 6, dur: 0.35 }); } });
  },
  handShield(v) { const p = this.player; p.shield = Math.min(this.d.maxHp * 0.8, (p.shield || 0) + this.d.maxHp * v); this.emit({ t: 'text', x: p.x, y: p.y - 26, text: `보호막 ${Math.round(v * 100)}%`, color: '#cfe8ff' }); },
  // 밟으면 느려지고 찔리는 자리 (화살밭 · 가시)
  handField(x, y, r, dur, every, op, ctx, mul) {
    const last = new Map();
    this.handLive({ dur, tick: () => { for (const e of this.enemiesNear(x, y, r)) { e.st.slowZ = Math.max(e.st.slowZ || 0, 0.2); const t0 = last.get(e.id) ?? -9; if (this.t - t0 >= every) { last.set(e.id, this.t); this.skillHit(e, op, ctx, mul); } } } });
  },
  // 하늘을 덮는 비: 그림자가 넓게 드리우고 · 비의 앞줄이 뒤에서 앞으로 지나가며 쏟아진다 · 화살밭이 남는다
  handSkyRain(c, a, op, ctx) {
    const R = 92, ux = Math.cos(a), uy = Math.sin(a), T = 1.1, at = 0.45;
    this.emit({ t: 'fin', s: 'arrowSky', pal: 'metal', x: c.x, y: c.y, r: R, ang: a, at, sweep: T, dur: at + T + 3.2 });
    const done = new Set();
    this.handLive({ dur: at + T + 0.1, tick: (o) => {
      if (o.age < at) return;
      const front = -R + 2 * R * Math.min(1, (o.age - at) / T);
      for (const e of this.enemiesNear(c.x, c.y, R)) { if (done.has(e.id)) continue; const s = (e.x - c.x) * ux + (e.y - c.y) * uy; if (s > front) continue; done.add(e.id);
        for (let i = 0; i < 5; i++) this.cpLater(i * 0.07, () => { if (AT(e)) this.skillHit(e, op, ctx, 0.85); }); }
      if (o.age > at + 0.3 && !o.sh) { o.sh = 1; this.emit({ t: 'shake', v: 3 }); }
    } });
    this.cpLater(at + T, () => this.handField(c.x, c.y, R * 0.85, 3, 0.5, op, ctx, 0.25));
  },
});
Object.assign(HAND_RUN, HAND_OUNDEAD); // 언데드 독창 스킬 (sim/hand/oundead.js)
