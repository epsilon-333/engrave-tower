// 오크 스킬 핵 단계 (손으로 · 2026-12-16 사용자: 스킬마다 그 스킬답게 · 단계는 진화해도 된다)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · proj(w, pr, op, ctx, st) · 그림은 render/hand/orcfx.js
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const pullTo = (e, x, y, cap = 300, k = 6) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const pushFrom = (e, x, y, v) => { if (!AT(e) || e.def.boss) return; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * v * m; e.kby += dy / l * v * m; };
const lift = (e, T, H) => { if (!AT(e) || e.def.boss) return; e.flyT = e.flyMax = T; e.flyH = H; };
const seed = (w) => (w.t * 7.3) % 9;
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const bleed = (w, e, n) => { if (AT(e)) w.applyStatus(e, 'bleed', n); };
const ang0 = (w) => Math.atan2(w.player.aimY, w.player.aimX);
// 바위가 포물선으로 떨어진다 (그림 rockArc) · 떨어진 자리 피해
function rockFall(w, x, y, x2, y2, ft, r, op, ctx, mul, big) { w.emit({ t: 'fin', s: 'rockArc', pal: 'earth', x, y, x2, y2, ft, big, dur: ft + 0.6 }); w.cpLater(ft, () => { for (const e of w.enemiesNear(x2, y2, r)) w.skillHit(e, op, ctx, mul); }); }
// 땅에서 솟는 돌가시 (그림 stoneSpike)
function spike(w, x, y, at, h, op, ctx, mul, stun = 0) { w.emit({ t: 'fin', s: 'stoneSpike', pal: 'earth', x, y, at, h, dur: at + 1.1 }); w.cpLater(at, () => { for (const e of w.enemiesNear(x, y, 16 + h * 0.2)) { w.skillHit(e, op, ctx, mul); if (stun) w.stunE(e, stunK(e, stun)); lift(e, 0.35, 10); } }); }

export const HAND_ORC = {
  // 피의 회전: 핏방울이 곁의 적에게 튄다 → 넓어지고 바닥에 피 → 벤 만큼 피를 마신다 → 피의 폭풍(끝에 핏빛 칼날 여덟이 소용돌이로 날아간다)
  bloodSpin: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, r = op.r * (st >= 3 ? 1.25 : 1);
        w.runOp(st >= 3 ? { ...op, r } : op, ctx);
        const hop = { mul: op.mul };
        if (st >= 2) w.handLive({ dur: op.dur, tick: (o) => { o.k = (o.k || 0) + 1 / 60; if (o.k < 0.5) return; o.k = 0; const e = nearest(w, p.x, p.y, 110); if (!e) return; const ft = 0.22;
          w.emit({ t: 'fin', s: 'bloodDrop', pal: 'blood', x: p.x, y: p.y - 8, x2: e.x, y2: e.y - 4, ft, dur: ft + 0.5 }); w.cpLater(ft, () => { if (AT(e)) { w.skillHit(e, hop, ctx, 2); bleed(w, e, 1); } }); } });
        if (st >= 3) w.handLive({ dur: op.dur, tick: (o) => { o.k = (o.k || 0) + 1 / 60; if (o.k < 0.35) return; o.k = 0; w.emit({ t: 'fin', s: 'bloodPool', pal: 'blood', x: p.x + (Math.random() - 0.5) * r * 1.2, y: p.y + (Math.random() - 0.5) * r * 0.6, r: 4 + Math.random() * 3, seed: Math.random() * 9, dur: 3 }); } });
        if (st >= 4) w.handLive({ dur: op.dur, tick: (o) => { o.k = (o.k || 0) + 1 / 60; if (o.k < 0.5) return; o.k = 0; const n = Math.min(4, w.enemiesNear(p.x, p.y, r).length); if (!n) return; w.heal(w.d.maxHp * 0.01 * n, 'skill'); w.emit({ t: 'fin', s: 'bloodDrink', pal: 'blood', n, dur: 0.5 }); } });
        if (st >= 5) w.cpLater(op.dur, () => { const a0 = seed(w);
          w.emit({ t: 'fin', s: 'bloodStorm', pal: 'blood', x: p.x, y: p.y, a0, n: 8, R: 130, dur: 0.75 }); w.emit({ t: 'shake', v: 5 });
          const got = new Set(); for (let k = 1; k <= 5; k++) w.cpLater(k * 0.12, () => { const rr = 26 * k; for (const e of w.enemiesNear(p.x, p.y, rr)) if (!got.has(e)) { got.add(e); w.skillHit(e, hop, ctx, 6); bleed(w, e, 3); } }); });
      };
    },
  },
  // 돌진 강타: 흙먼지 꼬리 → 내려찍으면 땅이 갈라진다 → 앞의 적을 짊어지고 달린다 → 멧돼지 돌격(더 멀리 달려 크게 내려찍고 바위가 튀어 떨어진다)
  chargeSmash: {
    cast(w, ctx, def, opt, st) {
      const [op0, op1] = def.do;
      ctx.handFire = () => {
        const p = w.player, x1 = p.x, y1 = p.y, a = ang0(w), s0 = seed(w);
        const D = st >= 5 ? { ...op0, dist: op0.dist * 1.5 } : op0;
        const carried = st >= 4 ? w.enemies.filter((e) => AT(e) && !e.def.boss && Math.hypot(e.x - x1, e.y - y1) < 26 + e.r && Math.cos(Math.atan2(e.y - y1, e.x - x1) - a) > 0.3) : [];
        w.runOp(D, ctx);
        w.runOp(st >= 5 ? { ...op1, r: op1.r * 1.4 } : op1, ctx);
        if (st >= 2) { w.emit({ t: 'fin', s: 'dirtTrail', pal: 'earth', x: x1, y: y1, a, len: D.dist, dur: 1.2 }); w.cpLater(0.1, () => hitSeg(w, x1, y1, p.x, p.y, 16, (e) => { w.skillHit(e, op1, ctx, 0.25); const s = Math.sign(-(e.x - x1) * Math.sin(a) + (e.y - y1) * Math.cos(a)) || 1; if (!e.def.boss) { e.kbx += -Math.sin(a) * s * 160; e.kby += Math.cos(a) * s * 160; } })); }
        if (carried.length) w.handLive({ dur: 0.18, tick: () => { for (const e of carried) if (AT(e)) { e.x = p.x + Math.cos(a) * (e.r + 6); e.y = p.y + Math.sin(a) * (e.r + 6); } } });
        if (carried.length) w.cpLater(0.19, () => { for (const e of carried) { w.skillHit(e, op1, ctx, 0.5); w.stunE(e, stunK(e, 0.6)); } });
        if (st >= 3) w.cpLater(op1.delay, () => { const n = st >= 5 ? 5 : 3; for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * (st >= 5 ? 0.75 : 0.6), L = st >= 5 ? 90 : 70;
          w.emit({ t: 'fin', s: 'groundCrack', pal: 'earth', x: p.x, y: p.y, a: b, len: L, seed: s0 + i, dur: 1.4 }); hitSeg(w, p.x, p.y, p.x + Math.cos(b) * L, p.y + Math.sin(b) * L * 0.7, 10, (e) => w.skillHit(e, op1, ctx, 0.3)); } });
        if (st >= 5) w.cpLater(op1.delay, () => { w.emit({ t: 'fin', s: 'bigSlam', pal: 'earth', x: p.x, y: p.y, r: 76, seed: s0, dur: 0.9 }); w.emit({ t: 'shake', v: 7 }); for (const e of w.enemiesNear(p.x, p.y, 76)) { w.skillHit(e, op1, ctx, 0.9); lift(e, 0.45, 16); }
          for (let i = 0; i < 4; i++) { const b = s0 + i * TAU / 4, d = 60 + i * 9; rockFall(w, p.x, p.y - 4, p.x + Math.cos(b) * d, p.y + Math.sin(b) * d * 0.7, 0.5 + i * 0.06, 22, op1, ctx, 0.35, true); } });
      };
    },
  },
  // 분쇄 연타: 칠 때마다 돌 조각이 앞으로 튄다 → 한 번 더 친다 → 마지막에 돌가시가 앞으로 솟는다 → 산 부수기(앞에 솟은 바위를 내려쳐 부채꼴로 산산이 날린다)
  crushingBlows: {
    cast(w, ctx, def, opt, st) {
      const [op0, op1] = def.do, sub = op0.sub;
      ctx.handFire = () => {
        const p = w.player, a = ang0(w), s0 = seed(w);
        w.runOp(st >= 3 ? { ...op0, dur: op0.dur + 0.2 } : op0, ctx);
        const fin = (st >= 3 ? 0.65 : 0.45);
        w.runOp(st >= 5 ? { ...op1, delay: fin + 0.35 } : { ...op1, delay: fin }, ctx);
        if (st >= 2) for (let i = 0; i < (st >= 3 ? 3 : 2); i++) w.cpLater(0.05 + i * 0.2, () => { const fx = p.x + Math.cos(a) * 26, fy = p.y + Math.sin(a) * 26; for (let j = 0; j < 3; j++) { const b = a + (j - 1) * 0.45, d = 40 + j * 8; rockFall(w, fx, fy - 2, fx + Math.cos(b) * d, fy + Math.sin(b) * d * 0.7, 0.25, 14, sub, ctx, 0.2); } });
        if (st >= 4 && st < 5) w.cpLater(fin, () => { for (let i = 1; i <= 3; i++) spike(w, p.x + Math.cos(a) * (26 + i * 22), p.y + Math.sin(a) * (26 + i * 22) * 0.8, 0.06 * i, 18 + i * 3, op1, ctx, 0.45); });
        if (st >= 5) {
          const bx = p.x + Math.cos(a) * 46, by = p.y + Math.sin(a) * 46;
          w.emit({ t: 'fin', s: 'boulderRise', pal: 'earth', x: bx, y: by, at: fin + 0.35, seed: s0, dur: fin + 0.45 });
          w.cpLater(fin, () => { for (const e of w.enemiesNear(bx, by, 28)) { w.skillHit(e, op1, ctx, 0.5); lift(e, 0.4, 14); } });
          w.cpLater(fin + 0.35, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.06 }); w.emit({ t: 'fin', s: 'rockBlast', pal: 'earth', x: bx, y: by, a, arc: 1.4, len: 130, seed: s0, dur: 0.8 });
            for (const e of w.enemies) { if (!AT(e)) continue; const dx = e.x - bx, dy = e.y - by, d = Math.hypot(dx, dy); if (d < 130 && (d < 20 || Math.cos(Math.atan2(dy, dx) - a) > Math.cos(0.75))) { w.skillHit(e, op1, ctx, 1.4); pushFrom(e, bx, by, 220); } } });
        }
      };
    },
  },
  // 맞받기: 버티며 발을 구른다 → 끝에 받아친다 → 바위 피부(보호막) → 산의 반격(더 오래 버티고 끝에 둘레 땅에서 바위가 솟아 받아친다)
  braceForIt: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], hop = { mul: 1.6 };
      ctx.handFire = () => {
        const p = w.player, T = op.dur * (st >= 5 ? 1.5 : 1);
        w.runOp(st >= 5 ? { ...op, dur: T } : op, ctx);
        if (st >= 2) { w.emit({ t: 'fin', s: 'stomp', pal: 'earth', x: p.x, y: p.y, r: 54, dur: 0.6 }); w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(p.x, p.y, 54)) { w.skillHit(e, hop, ctx, 0.5); pushFrom(e, p.x, p.y, 200); } }
        if (st >= 3 && st < 5) w.cpLater(T, () => { w.emit({ t: 'fin', s: 'stomp', pal: 'earth', x: p.x, y: p.y, r: 72, big: 1, dur: 0.7 }); w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(p.x, p.y, 72)) { w.skillHit(e, hop, ctx, 1); pushFrom(e, p.x, p.y, 240); } });
        if (st >= 4) { w.handShield(0.15); w.emit({ t: 'fin', s: 'stoneSkin', pal: 'earth', dur: T }); }
        if (st >= 5) w.cpLater(T, () => { const s0 = seed(w); w.emit({ t: 'shake', v: 6 }); for (let i = 0; i < 10; i++) { const b = s0 + i * TAU / 10, d = 40 + (i % 2) * 22; spike(w, p.x + Math.cos(b) * d, p.y + Math.sin(b) * d * 0.62, 0.03 * i, 26, hop, ctx, 0.9, 1); } });
      };
    },
  },
  // 작살: 쇠사슬이 보인다 · 출혈 → 끌려온 적에게 미늘이 박힌다 → 끌어온 적을 휘둘러 곁의 적을 친다 → 고래잡이(셋까지 꿰어 한꺼번에 끌어와 앞에 내리꽂는다)
  harpoon: {
    proj(w, pr, op, ctx, st) {
      const p = w.player; pr.hand = 'harpoon'; pr.hst = st;
      if (st >= 5) pr.pierce = Math.max(pr.pierce || 0, 2);
      const hits = [], h0 = pr.skillHit;
      pr.skillHit = (e, q) => { if (st >= 5 && hits.length) { hits.push(e); w.stunE(e, stunK(e, 0.6)); w.skillHit(e, op, ctx, 0.5); return; } h0(e, q); hits.push(e); if (st >= 2) bleed(w, e, 2); };
      const e0 = pr.onEnd;
      pr.onEnd = (q) => { e0?.(q); if (!hits.length) return;
        w.emit({ t: 'fin', s: 'chainReel2', pal: 'metal', ids: hits.map((e) => e.id), dur: 0.4 });
        if (st >= 5) { for (const e of hits) pullTo(e, p.x + p.aimX * 30, p.y + p.aimY * 30, 400, 9);
          w.cpLater(0.4, () => { const x = p.x + p.aimX * 30, y = p.y + p.aimY * 30; w.emit({ t: 'fin', s: 'bigSlam', pal: 'earth', x, y, r: 40, seed: seed(w), dur: 0.8 }); w.emit({ t: 'shake', v: 6 }); for (const e of w.enemiesNear(x, y, 44)) { w.skillHit(e, op, ctx, 1.6); w.stunE(e, stunK(e, 1)); lift(e, 0.3, 12); } }); return; }
        const e = hits[0];
        if (st >= 3) w.cpLater(0.35, () => { if (!AT(e)) return; w.skillHit(e, op, ctx, 0.5); w.stunE(e, stunK(e, 0.6)); w.emit({ t: 'fin', s: 'barbHit', pal: 'blood', x: e.x, y: e.y - 6, dur: 0.4 }); });
        if (st >= 4 && !e.def.boss) w.cpLater(0.45, () => { if (!AT(e)) return; const cx = p.x, cy = p.y, R = 38, a0 = Math.atan2(e.y - cy, e.x - cx); w.emit({ t: 'fin', s: 'swingFoe', pal: 'metal', id: e.id, x: cx, y: cy, a0, R, dur: 0.45 }); const got = new Set([e]);
          w.handLive({ dur: 0.4, tick: (o) => { if (!AT(e)) return false; const an = a0 + (o.age / 0.4) * TAU; e.x = cx + Math.cos(an) * R; e.y = cy + Math.sin(an) * R * 0.7; for (const q of w.enemiesNear(e.x, e.y, 16)) if (!got.has(q)) { got.add(q); w.skillHit(q, op, ctx, 0.5); pushFrom(q, cx, cy, 220); } } });
          w.cpLater(0.4, () => { if (AT(e)) { w.skillHit(e, op, ctx, 0.3); w.stunE(e, stunK(e, 0.5)); } }); });
      };
    },
  },
  // 지면 분쇄 (서리): 얼음 금이 사방으로 → 얼음 결정이 둥글게 → 얼어붙은 땅 → 빙하 내려찍기(얼음 가시가 세 겹 물결로 차례로 솟는다)
  groundSmash: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y, s0 = seed(w);
        w.runOp(op, ctx);
        if (st >= 2) for (let i = 0; i < 6; i++) { const b = s0 + i * TAU / 6, L = 62; w.emit({ t: 'fin', s: 'groundCrack', pal: 'ice', x, y, a: b, len: L, seed: s0 + i, ice: 1, dur: 1.6 }); hitSeg(w, x, y, x + Math.cos(b) * L, y + Math.sin(b) * L * 0.62, 9, (e) => { if (Math.hypot(e.x - x, e.y - y) > op.r * 0.8) w.skillHit(e, op, ctx, 0.3); }); }
        if (st >= 3 && st < 5) { w.emit({ t: 'fin', s: 'iceSpikes', pal: 'ice', x, y, r: op.r * 0.75, n: 7, at: 0.05, seed: s0, ring: 1, dur: 1.4 }); w.cpLater(0.08, () => { for (const e of w.enemiesNear(x, y, op.r)) w.skillHit(e, op, ctx, 0.3); }); }
        if (st >= 4) { w.emit({ t: 'fin', s: 'iceSheet', pal: 'ice', x, y, r: op.r, seed: s0, dur: 3 }); w.handField(x, y, op.r, 3, 0.5, { mul: op.mul, stacks: 1 }, ctx, 0.06); }
        if (st >= 5) for (let k = 0; k < 3; k++) w.cpLater(0.12 + k * 0.22, () => { const R = 40 + k * 40; w.emit({ t: 'fin', s: 'iceSpikes', pal: 'ice', x, y, r: R, n: 6 + k * 3, at: 0, seed: s0 + k, ring: 1, dur: 1.2 }); w.emit({ t: 'shake', v: 3 + k });
          for (const e of w.enemiesNear(x, y, R + 18)) if (Math.hypot(e.x - x, (e.y - y) / 0.62) > R - 30) { w.skillHit(e, { ...op, stacks: 2 }, ctx, 0.6); w.stunE(e, stunK(e, 0.5)); lift(e, 0.3, 10); } });
      };
    },
  },
  // 전투 함성: 소리 물결이 밀어낸다 → 겁에 질려 달아난다 → 북소리 셋 → 전쟁의 함성(붉은 혼 전사 여섯이 사방으로 돌격한다)
  warCry: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], hop = { mul: 1.2 };
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y;
        w.runOp(op, ctx);
        if (st >= 2) { w.emit({ t: 'fin', s: 'shoutWave', pal: 'earth', x, y, r: 120, dur: 0.7 }); w.cpLater(0.15, () => { for (const e of w.enemiesNear(x, y, 120)) { w.skillHit(e, hop, ctx, 0.35); pushFrom(e, x, y, 180); } }); }
        if (st >= 3) w.cpLater(1.5, () => { for (const e of w.enemiesNear(x, y, op.r)) if (!e.def.boss) { w.fearE(e, 1.6); w.emit({ t: 'fin', s: 'fearMark', pal: 'earth', id: e.id, x: e.x, y: e.y, dur: 1.4 }); } });
        if (st >= 4) for (let k = 0; k < 3; k++) w.cpLater(0.5 + k * 0.5, () => { w.emit({ t: 'fin', s: 'drumBeat', pal: 'earth', x: p.x, y: p.y, r: 80, k, dur: 0.5 }); for (const e of w.enemiesNear(p.x, p.y, 80)) w.skillHit(e, hop, ctx, 0.3); });
        if (st >= 5) { const a0 = seed(w); for (let i = 0; i < 6; i++) { const b = a0 + i * TAU / 6, L = 130; w.emit({ t: 'fin', s: 'warGhost', pal: 'blood', x, y, a: b, len: L, at: 0.1 + i * 0.05, dur: 1.1 });
          const got = new Set(); w.cpLater(0.35 + i * 0.05, () => hitSeg(w, x, y, x + Math.cos(b) * L, y + Math.sin(b) * L * 0.7, 14, (e) => { if (got.has(e)) return; got.add(e); w.skillHit(e, hop, ctx, 0.9); pushFrom(e, x, y, 200); w.stunE(e, stunK(e, 0.4)); })); } }
      };
    },
  },
  // 광전사화: 포효하며 붉은 김 → 1초마다 피의 맥동 → 오래간다 → 피의 거인(켜는 순간 땅이 부서지고 · 끝날 때 쌓인 분노가 터진다)
  berserkSkill: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], hop = { mul: 1.5 };
      ctx.handFire = () => {
        const p = w.player, T = op.dur * (st >= 4 ? 1.5 : 1);
        w.runOp(op, ctx); if (p.buffs.berserk) p.buffs.berserk.t = p.buffs.berserk.max = T;
        w.emit({ t: 'fin', s: 'rageSteam', pal: 'blood', dur: T });
        if (st >= 2) { w.emit({ t: 'fin', s: 'stomp', pal: 'blood', x: p.x, y: p.y, r: 60, dur: 0.6 }); for (const e of w.enemiesNear(p.x, p.y, 60)) { w.skillHit(e, hop, ctx, 0.5); pushFrom(e, p.x, p.y, 160); } }
        if (st >= 3) for (let k = 1; k <= Math.floor(T); k++) w.cpLater(k, () => { if (!p.buffs.berserk) return; const L = w.enemiesNear(p.x, p.y, 54); if (!L.length) return; w.emit({ t: 'fin', s: 'bloodPulse', pal: 'blood', x: p.x, y: p.y, r: 54, dur: 0.4 }); for (const e of L) { w.skillHit(e, hop, ctx, 0.22); bleed(w, e, 1); } });
        if (st >= 5) { w.emit({ t: 'fin', s: 'bigSlam', pal: 'blood', x: p.x, y: p.y, r: 80, seed: seed(w), dur: 0.9 }); w.emit({ t: 'shake', v: 6 }); for (const e of w.enemiesNear(p.x, p.y, 80)) { w.skillHit(e, hop, ctx, 0.8); lift(e, 0.4, 14); }
          w.cpLater(T, () => { w.emit({ t: 'fin', s: 'bloodStorm', pal: 'blood', x: p.x, y: p.y, a0: seed(w), n: 10, R: 110, dur: 0.75 }); w.emit({ t: 'shake', v: 6 }); for (const e of w.enemiesNear(p.x, p.y, 110)) { w.skillHit(e, hop, ctx, 1.4); bleed(w, e, 3); } }); }
      };
    },
  },
  // 대지 쪼개기: 갈라진 틈에서 돌이 튄다 → 틈이 용암으로 3초 남는다 → 양옆으로 두 갈래 더 → 대지 가르기(땅이 크게 벌어져 위의 적을 삼켰다가 닫히며 짓이긴다)
  earthSplitter: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, x1 = p.x, y1 = p.y, a = ang0(w), L = w.rayLen(x1, y1, a, op.len), x2 = x1 + Math.cos(a) * L, y2 = y1 + Math.sin(a) * L, s0 = seed(w), D = op.delay;
        if (st >= 5) {
          w.emit({ t: 'fin', s: 'chasm', pal: 'earth', x: x1, y: y1, x2, y2, at: D, hold: 0.9, seed: s0, dur: D + 1.6 });
          const caught = new Set();
          w.cpLater(D, () => { w.emit({ t: 'shake', v: 6 }); hitSeg(w, x1, y1, x2, y2, op.w / 2 + 10, (e) => { caught.add(e); w.skillHit(e, op, ctx, 0.6); w.stunE(e, stunK(e, 1.1)); }); });
          w.handLive({ dur: D + 0.9, tick: (o) => { if (o.age < D) return; hitSeg(w, x1, y1, x2, y2, 40, (e) => { if (!e.def.boss) { const t = Math.max(0, Math.min(L, (e.x - x1) * Math.cos(a) + (e.y - y1) * Math.sin(a))); pullTo(e, x1 + Math.cos(a) * t, y1 + Math.sin(a) * t, 90, 3); } }); } });
          w.cpLater(D + 0.9, () => { w.emit({ t: 'shake', v: 9 }); w.emit({ t: 'hitstop', v: 0.07 }); hitSeg(w, x1, y1, x2, y2, op.w / 2 + 8, (e) => { w.skillHit(e, op, ctx, 1.5); lift(e, 0.35, 14); }); });
          return;
        }
        w.runOp(op, ctx);
        if (st >= 2) w.cpLater(D, () => { for (let i = 1; i <= 6; i++) { const k = i / 7, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k, b = a + (i % 2 ? 1.6 : -1.6) + (Math.random() - 0.5) * 0.6, d = 24 + (i % 3) * 8; rockFall(w, x, y - 2, x + Math.cos(b) * d, y + Math.sin(b) * d * 0.7, 0.35, 14, op, ctx, 0.08); } });
        if (st >= 3) w.cpLater(D + 0.1, () => { w.emit({ t: 'fin', s: 'lavaSeam', pal: 'lava', x: x1, y: y1, x2, y2, seed: s0, dur: 3 }); w.handLive({ dur: 3, tick: (o) => { o.k = (o.k || 0) + 1 / 60; if (o.k < 0.5) return; o.k = 0; hitSeg(w, x1, y1, x2, y2, 12, (e) => { w.skillHit(e, op, ctx, 0.04); w.applyStatus(e, 'burn', 1); }); } }); });
        if (st >= 4) for (const s of [1, -1]) { const b = a + s * 0.42, L2 = w.rayLen(x1, y1, b, op.len * 0.75), bx = x1 + Math.cos(b) * L2, by = y1 + Math.sin(b) * L2;
          w.emit({ t: 'fin', s: 'groundCrack', pal: 'earth', x: x1, y: y1, a: b, len: L2, seed: s0 + s, wide: 1, at: D + 0.12, dur: D + 1.4 }); w.cpLater(D + 0.15, () => hitSeg(w, x1, y1, bx, by, 14, (e) => w.skillHit(e, op, ctx, 0.35))); }
      };
    },
  },
  // 분노 폭발: 핏빛 조각이 사방으로 → 땅이 꺼진다 → 한 번 더 터진다 → 분노의 분화(땅을 깨고 솟은 바위가 하늘로 튀어 둘레에 쏟아진다)
  rageBurst: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y, s0 = seed(w);
        w.runOp(op, ctx);
        if (st >= 2) { w.emit({ t: 'fin', s: 'bloodStorm', pal: 'blood', x, y, a0: s0, n: 8, R: 120, straight: 1, dur: 0.6 }); w.cpLater(0.12, () => { for (const e of w.enemiesNear(x, y, 120)) { w.skillHit(e, op, ctx, 0.12); bleed(w, e, 2); } }); }
        if (st >= 3) { w.emit({ t: 'fin', s: 'crater', pal: 'earth', x, y, r: 52, seed: s0, dur: 3 }); w.handField(x, y, 60, 3, 0.5, { mul: op.mul }, ctx, 0.03); }
        if (st >= 4) w.cpLater(0.6, () => { w.emit({ t: 'fin', s: 'stomp', pal: 'blood', x, y, r: op.r, big: 1, dur: 0.7 }); w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(x, y, op.r)) { w.skillHit(e, op, ctx, 0.3); pushFrom(e, x, y, 200); } });
        if (st >= 5) for (let i = 0; i < 12; i++) { const b = s0 + i * 2.4, d = 40 + (i * 37 % 90), gx = x + Math.cos(b) * d, gy = y + Math.sin(b) * d * 0.7; w.cpLater(0.2 + i * 0.07, () => rockFall(w, x, y - 6, gx, gy, 0.55, 22, op, ctx, 0.22, true)); }
      };
    },
  },
  // 연속 투척: 도끼에 피가 묻는다 → 하나 더 던진다 → 돌아오는 도끼가 둘로 갈라진다 → 도끼 폭풍(여덟 도끼가 나선으로 퍼졌다가 모두 돌아온다)
  rapidThrow: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], sub = op.sub;
      if (st < 3) return;
      ctx.handFire = () => {
        const p = w.player;
        if (st >= 5) { const a0 = ang0(w); for (let i = 0; i < 8; i++) w.cpLater(i * 0.05, () => { const b = a0 + (i - 3.5) * 0.11; const save = [p.aimX, p.aimY]; p.aimX = Math.cos(b); p.aimY = Math.sin(b); w.runOp({ ...sub, mul: sub.mul, range: sub.range * 1.15 }, ctx); [p.aimX, p.aimY] = save; }); return; }
        w.runOp({ ...op, dur: op.dur + op.every }, ctx);
      };
    },
    proj(w, pr, op, ctx, st) {
      pr.hand = 'orcAxe'; pr.hst = st;
      const h0 = pr.skillHit; if (st >= 2) pr.skillHit = (e, q) => { h0(e, q); bleed(w, e, 1); };
      if (st === 4) { let split = false; const f0 = pr.onFly; pr.onFly = (q) => { f0?.(q); if (split || !q.back) return; split = true;
        for (const s of [1, -1]) { const a = Math.atan2(q.vy, q.vx) + s * 0.5, sp = Math.hypot(q.vx, q.vy);
          w.projs.push({ ...q, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, hit: new Set(), life: 0.5, maxLife: 0.5, boomerang: false, back: false, onFly: null, onEnd: null, hand: 'orcAxe', hst: 2, skillHit: (e) => { w.skillHit(e, op, ctx, 0.4); bleed(w, e, 1); } }); } }; }
    },
  },
  // 거대 도끼: 땅을 긁으며 금을 남긴다 → 끝에서 떨어져 박히며 땅울림 → 박힌 도끼가 끌려 돌아온다 → 거인의 도끼(두 배로 커져 돌다가 끝에서 세로로 내리찍어 땅을 가른다)
  greatAxe: {
    proj(w, pr, op, ctx, st) {
      pr.hand = 'orcAxe'; pr.hst = st; pr.giant = st >= 5 ? 1.5 : 1.1;
      const x0 = pr.x, y0 = pr.y, s0 = seed(w);
      if (st >= 2) { let acc = 0; const f0 = pr.onFly; pr.onFly = (q) => { f0?.(q); if ((acc += 1 / 60) < 0.03) return; acc = 0; w.emit({ t: 'fin', s: 'scrape', pal: 'earth', x: q.x, y: q.y + 4, a: Math.atan2(q.vy, q.vx), dur: 1.4 }); }; }
      const e0 = pr.onEnd;
      pr.onEnd = (q) => { e0?.(q); const x = q.x, y = q.y + 4, a = Math.atan2(q.vy, q.vx);
        if (st >= 5) { w.emit({ t: 'fin', s: 'axeChop', pal: 'metal', x, y, a, big: 1, seed: s0, dur: 1.2 }); w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.06 });
          for (const s of [1, -1]) { const b = a + s * Math.PI / 2; w.emit({ t: 'fin', s: 'groundCrack', pal: 'earth', x, y, a: b, len: 70, seed: s0 + s, wide: 1, dur: 1.4 }); hitSeg(w, x, y, x + Math.cos(b) * 70, y + Math.sin(b) * 70 * 0.7, 14, (e) => w.skillHit(e, op, ctx, 0.6)); }
          for (const e of w.enemiesNear(x, y, 50)) { w.skillHit(e, op, ctx, 1.4); w.stunE(e, stunK(e, 0.8)); } }); }
        if (st >= 3 && st < 5) { w.emit({ t: 'fin', s: 'axeChop', pal: 'metal', x, y, a, seed: s0, dur: st >= 4 ? 1.5 : 1 }); w.cpLater(0.15, () => { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(x, y, 46)) { w.skillHit(e, op, ctx, 0.35); w.stunE(e, stunK(e, 0.4)); } }); }
        if (st >= 4) w.cpLater(st >= 5 ? 1.2 : 1, () => { const p = w.player; w.emit({ t: 'fin', s: 'axeReturn', big: st >= 5 ? 1 : 0, pal: 'metal', x, y, ft: 0.35, dur: 0.4 }); w.cpLater(0.05, () => hitSeg(w, x, y, p.x, p.y, 14, (e) => w.skillHit(e, op, ctx, 0.4))); });
      };
    },
  },
  // 도약: 착지 흙먼지가 넓어진다 → 바위 조각이 튄다 → 가까운 적에게 한 번 더 뛴다 → 운석 착지(높이 솟았다가 운석처럼 떨어져 땅을 깨고 돌가시가 솟는다)
  leap: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, s0 = seed(w);
        const O = st >= 5 ? { ...op, air: op.air * 1.6, r: op.r * 1.5, mul: op.mul * 1.6 } : st >= 2 ? { ...op, r: op.r * 1.2 } : op;
        w.runOp(O, ctx);
        const lp = p.leap; if (!lp) return; const at = O.air, x = lp.x2, y = lp.y2;
        if (st >= 5) { w.emit({ t: 'fin', s: 'meteorLand', pal: 'earth', x, y, at, seed: s0, dur: at + 1.6 });
          w.cpLater(at, () => { w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.06 }); for (let i = 0; i < 8; i++) { const b = s0 + i * TAU / 8; spike(w, x + Math.cos(b) * 52, y + Math.sin(b) * 52 * 0.62, 0.05 + (i % 2) * 0.05, 24, op, ctx, 0.5, 0.6); } }); return; }
        if (st >= 2) w.cpLater(at, () => w.emit({ t: 'fin', s: 'stomp', pal: 'earth', x, y, r: O.r, dur: 0.6 }));
        if (st >= 3) w.cpLater(at, () => { for (let i = 0; i < 6; i++) { const b = s0 + i * TAU / 6, d = O.r + 14; rockFall(w, x, y - 4, x + Math.cos(b) * d, y + Math.sin(b) * d * 0.7, 0.35, 16, op, ctx, 0.3); } });
        if (st >= 4) w.cpLater(at + 0.12, () => { const e = nearest(w, p.x, p.y, 120); if (!e) return; const lx = p.x, ly = p.y; p.x = e.x - Math.cos(Math.atan2(e.y - ly, e.x - lx)) * 10; p.y = e.y - Math.sin(Math.atan2(e.y - ly, e.x - lx)) * 10; if (w.blocked(p.x, p.y, 5)) { p.x = lx; p.y = ly; return; }
          w.emit({ t: 'fin', s: 'hopArc', pal: 'earth', x: lx, y: ly, x2: p.x, y2: p.y, dur: 0.3 }); w.cpLater(0.02, () => { w.emit({ t: 'fin', s: 'stomp', pal: 'earth', x: p.x, y: p.y, r: 44, dur: 0.5 }); for (const q of w.enemiesNear(p.x, p.y, 44)) w.skillHit(q, op, ctx, 0.55); }); });
      };
    },
  },
  // 회전 도끼: 피를 흘린다 → 끝에서 돌아온다 → 지나간 자리에 칼자국이 남아 벤다 → 피의 원반(끝에서 멈춰 2초 동안 갈아 대다 돌아온다)
  whirlingAxe: {
    proj(w, pr, op, ctx, st) {
      pr.hand = 'orcAxe'; pr.hst = st; pr.giant = st >= 5 ? 1.5 : 1.2;
      if (st >= 5) { const c = w.handAim(ctx, 260), d = Math.hypot(c.x - pr.x, c.y - pr.y); pr.life = Math.min(pr.life, Math.max(60, d) / Math.hypot(pr.vx, pr.vy)); } // 피의 원반은 겨눈 자리에 멈춘다
      const h0 = pr.skillHit; if (st >= 2) pr.skillHit = (e, q) => { h0(e, q); bleed(w, e, 2); };
      if (st >= 4) { let acc = 0; const f0 = pr.onFly; pr.onFly = (q) => { f0?.(q); if ((acc += 1 / 60) < 0.1) return; acc = 0; const x = q.x, y = q.y; w.emit({ t: 'fin', s: 'slashMark', pal: 'blood', x, y, a: Math.atan2(q.vy, q.vx), dur: 0.8 }); w.cpLater(0.5, () => { for (const e of w.enemiesNear(x, y, 18)) w.skillHit(e, op, ctx, 0.08); }); }; }
      const e0 = pr.onEnd;
      pr.onEnd = (q) => { e0?.(q); const x = q.x, y = q.y, p = w.player;
        const back = (at) => w.cpLater(at, () => { const ft = Math.hypot(p.x - x, p.y - y) / 300; w.emit({ t: 'fin', s: 'axeFly', pal: 'metal', x, y, ft, big: 1.2, dur: ft + 0.05 }); w.cpLater(ft * 0.5, () => hitSeg(w, x, y, p.x, p.y, 14, (e) => { w.skillHit(e, op, ctx, 0.3); bleed(w, e, 1); })); });
        if (st >= 5) { w.emit({ t: 'fin', s: 'grindDisc', pal: 'blood', x, y, dur: 2 }); w.handLive({ dur: 2, tick: (o) => { o.k = (o.k || 0) + 1 / 60; if (o.k < 0.2) return; o.k = 0; for (const e of w.enemiesNear(x, y, 34)) { w.skillHit(e, op, ctx, 0.16); bleed(w, e, 1); pullTo(e, x, y, 60, 2); } } }); back(2); return; }
        if (st >= 3) back(0.05);
      };
    },
  },
  // 도끼 군단: 도는 도끼에 피 → 끝나면 도끼가 사방으로 날아간다 → 도끼 둘 더 → 도끼 사냥(돌던 도끼가 1.5초마다 가까운 적에게 날아갔다 돌아온다)
  axeLegion: {
    cast(w, ctx, def, opt, st) {
      const [op0, op1] = def.do, hop = { mul: op1.mul * 1.5 };
      ctx.handFire = () => {
        const p = w.player, n = op1.n + (st >= 4 ? 2 : 0);
        w.runOp(op0, ctx); w.runOp({ ...op1, n }, ctx);
        if (st >= 2) { const axes = w.allies.filter((a) => a.kind === 'orbitAxe'); for (const a of axes) a.bleed = st >= 2; w.handLive({ dur: op1.dur, tick: (o) => { o.k = (o.k || 0) + 1 / 60; if (o.k < 0.5) return; o.k = 0; for (const a of axes) if (a.t > 0) for (const e of w.enemiesNear(a.x, a.y, 12)) bleed(w, e, 1); } }); }
        if (st >= 3) w.cpLater(op1.dur, () => { for (let i = 0; i < n; i++) { const b = i * TAU / n, x2 = p.x + Math.cos(b) * 120, y2 = p.y + Math.sin(b) * 120 * 0.7, ft = 0.35;
          w.emit({ t: 'fin', s: 'axeFly', pal: 'metal', x: p.x + Math.cos(b) * 30, y: p.y + Math.sin(b) * 18, x2, y2, ft, dur: ft + 0.05 }); const got = new Set(); w.cpLater(ft * 0.6, () => hitSeg(w, p.x, p.y, x2, y2, 12, (e) => { if (got.has(e)) return; got.add(e); w.skillHit(e, hop, ctx, 0.8); bleed(w, e, 1); })); } });
        if (st >= 5) for (let k = 1; k * 1.5 < op1.dur; k++) w.cpLater(k * 1.5, () => { const used = new Set(); for (let i = 0; i < 3; i++) { const e = nearest(w, p.x, p.y, 150, used); if (!e) break; used.add(e); const sx = p.x + Math.cos(i * 2.1) * 30, sy = p.y + Math.sin(i * 2.1) * 18, ft = Math.hypot(e.x - sx, e.y - sy) / 320;
          w.emit({ t: 'fin', s: 'axeFly', pal: 'metal', x: sx, y: sy, x2: e.x, y2: e.y - 4, ft, back: 1, dur: ft * 2 + 0.05 }); w.cpLater(ft, () => { if (AT(e)) { w.skillHit(e, hop, ctx, 0.9); bleed(w, e, 2); } }); } });
      };
    },
  },
  // 도끼 비: 떨어진 도끼가 땅에 박힌다 → 네 번째 큰 도끼 → 박힌 도끼가 터진다 → 도끼 소나기(넓게 쏟아지는 도끼 열여섯 · 마지막에 거대한 도끼가 내리꽂힌다)
  tomahawkRain: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), s0 = seed(w), op = def.do[2];
        const drop = (x, y, at, big, mul, r) => { w.emit({ t: 'fin', s: 'axeDrop', pal: 'metal', x, y, at, big, stick: st >= 2 ? 2.4 : 0, dur: at + (st >= 2 ? 2.6 : 0.6) }); w.cpLater(at, () => { for (const e of w.enemiesNear(x, y, r)) w.skillHit(e, op, ctx, mul); if (big) w.emit({ t: 'shake', v: big > 2 ? 7 : 4 }); }); };
        if (st >= 5) { for (let i = 0; i < 16; i++) { const b = s0 + i * 2.4, d = Math.sqrt((i + 0.5) / 16) * 90; drop(c.x + Math.cos(b) * d, c.y + Math.sin(b) * d * 0.7, 0.15 + i * 0.06, 0, 0.7, 24); }
          drop(c.x, c.y, 1.25, 2.4, 3.1, 60); w.cpLater(1.25, () => { for (const e of w.enemiesNear(c.x, c.y, 60)) { w.stunE(e, stunK(e, 1)); lift(e, 0.35, 14); } }); return; }
        for (const [i, o] of def.do.entries()) { const ox = (rnd(s0 + i) - 0.5) * 30, oy = (rnd(s0 + i * 3) - 0.5) * 20; drop(c.x + ox, c.y + oy, o.delay, 0, 0, 0); w.runOp(o, { ...ctx, auto: true, point: c, target: null }); } // 피해는 원래 자리 · 도끼만 조금씩 흩어져 보인다
        if (st >= 3) drop(c.x, c.y, 1.0, 1.7, 0.8, 50);
        if (st >= 4) w.cpLater(1.4, () => { w.emit({ t: 'fin', s: 'stomp', pal: 'metal', x: c.x, y: c.y, r: 70, big: 1, dur: 0.6 }); for (const e of w.enemiesNear(c.x, c.y, 70)) w.skillHit(e, op, ctx, 0.6); });
      };
    },
  },
};
