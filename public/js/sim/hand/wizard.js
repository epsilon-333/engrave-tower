// 마법사 스킬 핵 단계 (손으로 · 2026-12-16 사용자: 스킬마다 그 스킬답게 · 단계는 진화해도 된다)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) 에서 ctx.handFire 로 스킬 동작을 바꾼다 · 그림은 render/hand/wizardfx.js
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const pullTo = (e, x, y, cap = 300, k = 6) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const pushFrom = (e, x, y, v) => { if (!AT(e) || e.def.boss) return; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * v * m; e.kby += dy / l * v * m; };
const lift = (e, T, H) => { if (!AT(e) || e.def.boss) return; e.flyT = e.flyMax = T; e.flyH = H; };
const aimOp = (w, op, ctx, c, extra) => w.runOp(extra ? { ...op, ...extra } : op, { ...ctx, auto: true, point: c, target: null });
const seed = (w) => (w.t * 7.3) % 9;

export const HAND_WIZ = {
  // 점멸: 도착한 자리에도 잔상 → 지나간 길이 비전 균열로 갈라진다 → 잔상이 둘레를 빨아들인다 → 공간 접기(길 양쪽이 지퍼처럼 닫히며 길 위 모두를 벤다)
  blinkBlast: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], ec = op.echo;
      ctx.handFire = () => {
        const p = w.player, x1 = p.x, y1 = p.y;
        w.runOp(op, ctx);
        const x2 = p.x, y2 = p.y, D = ec.delay, s0 = seed(w);
        if (st >= 2) {
          w.emit({ t: 'fin', s: 'arcGhost', pal: 'curse', x: x2, y: y2, dir: p.dir, at: D, dur: D + 0.5 });
          w.cpLater(D, () => { w.emit({ t: 'fin', s: 'arcBurst', pal: 'curse', x: x2, y: y2, r: 44, seed: s0, dur: 0.5 }); for (const e of w.enemiesNear(x2, y2, 44)) w.skillHit(e, ec, ctx, st >= 4 ? 0.55 : 0.45); });
        }
        if (st >= 3 && st < 5) {
          w.emit({ t: 'fin', s: 'arcSeam', pal: 'curse', x: x1, y: y1, x2, y2, at: D, seed: s0, dur: D + 0.55 });
          w.cpLater(D, () => { hitSeg(w, x1, y1, x2, y2, 12, (e) => w.skillHit(e, ec, ctx, 0.45)); w.emit({ t: 'shake', v: 2 }); });
        }
        if (st >= 4) w.cpLater(D - 0.5, () => { for (const [x, y] of [[x1, y1], [x2, y2]]) { w.emit({ t: 'fin', s: 'arcPull', pal: 'curse', x, y, r: 84, dur: 0.5 }); for (const e of w.enemiesNear(x, y, 84)) pullTo(e, x, y, 240, 5); } });
        if (st >= 5) { // 공간 접기: 길 양쪽이 벌어졌다가 닫힌다
          const L = Math.hypot(x2 - x1, y2 - y1); if (L < 8) return;
          w.emit({ t: 'fin', s: 'arcFold', pal: 'curse', x: x1, y: y1, x2, y2, at: 0.75, seed: s0, dur: 1.4 });
          w.cpLater(0.35, () => hitSeg(w, x1, y1, x2, y2, 56, (e) => { // 길 쪽으로 끌려온다
            const ux = (x2 - x1) / L, uy = (y2 - y1) / L, t = Math.max(0, Math.min(L, (e.x - x1) * ux + (e.y - y1) * uy));
            pullTo(e, x1 + ux * t, y1 + uy * t, 260, 8);
          }));
          w.cpLater(0.75, () => { hitSeg(w, x1, y1, x2, y2, 22, (e) => { w.skillHit(e, ec, ctx, 1.35); w.stunE(e, stunK(e, 0.7)); }); w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.05 }); });
        }
      };
    },
  },
  // 거대 화염구: 불탄 땅 → 녹은 돌이 튄다 → 불 물결 → 떨어지는 태양(하늘이 붉어지고 해 같은 불덩이가 천천히 내려와 용암 웅덩이를 남긴다)
  grandFireball: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], T = op.delay;
      ctx.handFire = () => {
        const c = w.handAim(ctx, 220), s0 = seed(w);
        if (st >= 5) {
          const F = 1.15, Rr = 120;
          w.emit({ t: 'fin', s: 'fallingSun', pal: 'fire', x: c.x, y: c.y, at: F, r: Rr, seed: s0, dur: F + 2.2 });
          w.cpLater(F, () => {
            w.emit({ t: 'shake', v: 9 }); w.emit({ t: 'hitstop', v: 0.08 });
            for (const e of w.enemiesNear(c.x, c.y, Rr)) { w.skillHit(e, op, ctx, 1.25); pushFrom(e, c.x, c.y, 260); }
            w.handField(c.x, c.y, 80, 3, 0.5, op, ctx, 0.06);
            for (let i = 0; i < 8; i++) { const a = s0 + i * TAU / 8, d = 90 + (i % 3) * 18, gx = c.x + Math.cos(a) * d, gy = c.y + Math.sin(a) * d * 0.7;
              w.emit({ t: 'fin', s: 'lavaChunk', pal: 'fire', x: c.x, y: c.y - 8, x2: gx, y2: gy, ft: 0.55 + (i % 3) * 0.08, big: 1, dur: 1.2 });
              w.cpLater(0.55 + (i % 3) * 0.08, () => { for (const e of w.enemiesNear(gx, gy, 24)) w.skillHit(e, op, ctx, 0.12); }); }
          });
          return;
        }
        aimOp(w, op, ctx, c);
        if (st >= 2) w.cpLater(T, () => { w.emit({ t: 'fin', s: 'scorch', pal: 'fire', x: c.x, y: c.y, r: 66, seed: s0, dur: 3.2 }); w.handField(c.x, c.y, 66, 3, 0.5, op, ctx, 0.04); });
        if (st >= 3) w.cpLater(T + 0.05, () => { for (let i = 0; i < 6; i++) { const a = s0 + i * TAU / 6, d = 70 + (i % 2) * 30, gx = c.x + Math.cos(a) * d, gy = c.y + Math.sin(a) * d * 0.7, ft = 0.45 + (i % 2) * 0.1;
          w.emit({ t: 'fin', s: 'lavaChunk', pal: 'fire', x: c.x, y: c.y - 6, x2: gx, y2: gy, ft, dur: ft + 0.7 });
          w.cpLater(ft, () => { for (const e of w.enemiesNear(gx, gy, 22)) w.skillHit(e, op, ctx, 0.1); }); } });
        if (st >= 4) { w.emit({ t: 'fin', s: 'fireWave', pal: 'fire', x: c.x, y: c.y, r0: 40, r1: 150, at: T + 0.1, dur: T + 0.9 });
          w.cpLater(T + 0.4, () => { for (const e of w.enemiesNear(c.x, c.y, 150)) { w.skillHit(e, op, ctx, 0.14); pushFrom(e, c.x, c.y, 160); } }); }
      };
    },
  },
  // 서리 사슬: 진짜 사슬이 날아간다(갈고리 끝) → 끝에서 되감겨 끌어온다 → 얼음 감옥 → 서리 그물(맞은 적에서 곁의 적들로 사슬이 뻗어 모두 묶고 한데 모아 깨뜨린다)
  frostChain: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player;
        w.runOp(op, ctx);
        const pr = w.projs[w.projs.length - 1]; if (!pr || pr.skind !== op.kind) return;
        if (st >= 2) { pr.hand = 'frostChain'; pr.hst = st; pr.ox = p.x; pr.oy = p.y; }
        const hits = [], h0 = pr.skillHit;
        pr.skillHit = (e, q) => { h0(e, q); hits.push(e);
          if (st >= 2) w.cpLater(0.1, () => AT(e) && w.skillHit(e, { ...op, stacks: 2, stun: 0 }, ctx, 0.15)); // 사슬이 감긴다
          if (st >= 4 && st < 5) { w.emit({ t: 'fin', s: 'iceBlock', pal: 'ice', id: e.id, x: e.x, y: e.y, dur: 1.6 }); w.cpLater(1.5, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'iceShatter', pal: 'ice', x: e.x, y: e.y - 6, r: 30, dur: 0.6 }); for (const o of w.enemiesNear(e.x, e.y, 30)) w.skillHit(o, op, ctx, 0.45); }); }
        };
        const e0 = pr.onEnd;
        pr.onEnd = (q) => { e0?.(q);
          if (st >= 3 && st < 5) { w.emit({ t: 'fin', s: 'chainReel', pal: 'ice', x: q.x, y: q.y, ids: hits.map((e) => e.id), dur: 0.35 }); for (const e of hits) { pullTo(e, w.player.x, w.player.y, 280, 2.2); w.skillHit(e, op, ctx, 0.3); } }
          if (st >= 5) {
            const net = [...hits]; const used = new Set(net);
            for (const h of hits) for (let k = 0; k < 3 && net.length < 7; k++) { const o = nearest(w, h.x, h.y, 110, used); if (!o) break; used.add(o); net.push(o); w.emit({ t: 'fin', s: 'iceLink', pal: 'ice', a: h.id, b: o.id, dur: 1.2 }); }
            if (!net.length) { for (const o of w.enemiesNear(q.x, q.y, 60)) net.push(o); }
            for (const e of net) { w.stunE(e, stunK(e, 1.2)); w.emit({ t: 'fin', s: 'iceBlock', pal: 'ice', id: e.id, x: e.x, y: e.y, dur: 1.15 }); }
            const cx = net.length ? net.reduce((s, e) => s + e.x, 0) / net.length : q.x, cy = net.length ? net.reduce((s, e) => s + e.y, 0) / net.length : q.y;
            w.cpLater(0.55, () => { for (const e of net) pullTo(e, cx, cy, 300, 7); });
            w.cpLater(1.05, () => { w.emit({ t: 'fin', s: 'iceShatter', pal: 'ice', x: cx, y: cy - 6, r: 64, big: 1, dur: 0.8 }); w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(cx, cy, 64)) w.skillHit(e, { ...op, stacks: 5 }, ctx, 1.6); });
          }
        };
      };
    },
  },
  // 얼음 혜성: 둘레에 얼음 결정이 돋는다 → 얼음판 → 꼬리 혜성 둘 → 빙하(커다란 얼음 바위가 떨어져 박혀 있다가 사방으로 깨진다)
  iceComet: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], T = op.delay;
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), s0 = seed(w);
        if (st >= 5) {
          const F = 0.55;
          w.emit({ t: 'fin', s: 'glacier', pal: 'ice', x: c.x, y: c.y, at: F, hold: 1.5, seed: s0, dur: F + 2.3 });
          w.cpLater(F, () => { w.emit({ t: 'shake', v: 6 }); for (const e of w.enemiesNear(c.x, c.y, 64)) { w.skillHit(e, op, ctx, 1.05); w.stunE(e, stunK(e, 1.2)); pushFrom(e, c.x, c.y, 180); } });
          w.cpLater(F + 1.5, () => { w.emit({ t: 'shake', v: 4 });
            for (const e of w.enemiesNear(c.x, c.y, 100)) w.skillHit(e, { ...op, stacks: 3 }, ctx, 0.75); });
          return;
        }
        aimOp(w, op, ctx, c);
        if (st >= 2) { w.emit({ t: 'fin', s: 'iceSpikes', pal: 'ice', x: c.x, y: c.y, r: 40, n: 7, at: T, seed: s0, dur: T + 1.3 }); w.cpLater(T + 0.05, () => { for (const e of w.enemiesNear(c.x, c.y, 62)) w.skillHit(e, op, ctx, 0.2); }); }
        if (st >= 3) w.cpLater(T, () => { w.emit({ t: 'fin', s: 'iceSheet', pal: 'ice', x: c.x, y: c.y, r: 58, seed: s0, dur: 4 }); w.handField(c.x, c.y, 58, 4, 0.5, { ...op, stacks: 1 }, ctx, 0.04); });
        if (st >= 4) for (const s of [1, -1]) { const a = Math.atan2(c.y - w.player.y, c.x - w.player.x) + s * 1.9, gx = c.x + Math.cos(a) * 46, gy = c.y + Math.sin(a) * 32;
          w.emit({ t: 'fin', s: 'iceFall', pal: 'ice', x: gx, y: gy, at: T + 0.25 + (s > 0 ? 0 : 0.12), sz: 0.6, dur: T + 1 });
          w.cpLater(T + 0.25 + (s > 0 ? 0 : 0.12), () => { for (const e of w.enemiesNear(gx, gy, 32)) w.skillHit(e, op, ctx, 0.3); }); }
      };
    },
  },
  // 시간 정지: 멈춘 적마다 작은 시계 → 초침이 한 바퀴 쓸며 벤다 → 풀릴 때 종이 울려 1초 더 → 깨지는 시간(멈춘 세상이 유리처럼 금 가 산산이 부서진다)
  timeStop: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y, R0 = def.do[0].r, op = def.do[1];
        const frozen = w.enemiesNear(x, y, R0);
        for (const o of def.do) w.runOp(o, ctx);
        if (st >= 2) for (const e of frozen.slice(0, 8)) { w.emit({ t: 'fin', s: 'clockMark', pal: 'glass', id: e.id, x: e.x, y: e.y, dur: 3.1 }); w.cpLater(3, () => { if (AT(e)) { w.skillHit(e, op, ctx, 0.2); w.emit({ t: 'fin', s: 'glassPop', pal: 'glass', x: e.x, y: e.y - 14, dur: 0.4 }); } }); }
        if (st >= 3) {
          w.emit({ t: 'fin', s: 'clockDial', pal: 'glass', x, y, r: R0, spin: 2.4, big: st >= 5, dur: 3.2 });
          const N = 24, hit = new Map();
          for (let i = 0; i < N; i++) w.cpLater(0.25 + i * 2.4 / N, () => { const a0 = -Math.PI / 2 + i / N * TAU, a1 = a0 + TAU / N;
            for (const e of w.enemiesNear(x, y, R0)) { let a = Math.atan2((e.y - y) / 0.62, e.x - x); while (a < a0) a += TAU; if (a <= a1 + 0.02 && !hit.has(e.id)) { hit.set(e.id, 1); w.skillHit(e, op, ctx, 0.16); } } });
        }
        if (st >= 4) w.cpLater(3, () => { w.emit({ t: 'fin', s: 'bellToll', pal: 'glass', x, y: y - 30, r: R0, dur: 1.1 }); for (const e of w.enemiesNear(x, y, R0)) { w.skillHit(e, op, ctx, 0.18); w.stunE(e, stunK(e, 1)); } });
        if (st >= 5) w.cpLater(3.05, () => { w.emit({ t: 'fin', s: 'timeShatter', pal: 'glass', x, y, r: R0, seed: seed(w), dur: 1.1 }); w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.07 }); for (const e of w.enemiesNear(x, y, R0)) w.skillHit(e, op, ctx, 0.7); });
      };
    },
  },
  // 특이점: 둘레를 빨아들인다 → 강착 원반이 터지며 흩어진다 → 터진 뒤 작은 구멍이 남는다 → 사건의 지평선(검은 구가 머물며 모두 빨아들이다 하얗게 터진다)
  singularity: {
    cast(w, ctx, def, opt, st) {
      const [op0, op1] = def.do;
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), s0 = seed(w);
        if (st >= 5) {
          const H = 2.4;
          w.emit({ t: 'fin', s: 'blackHole', pal: 'curse', x: c.x, y: c.y, r: 18, rr: 150, hold: H, seed: s0, dur: H + 0.7 });
          w.handLive({ dur: H, tick: (o) => { o.k = (o.k || 0) + 1 / 60; for (const e of w.enemiesNear(c.x, c.y, 150)) pullTo(e, c.x, c.y, 140, 3); if (o.k >= 0.3) { o.k = 0; for (const e of w.enemiesNear(c.x, c.y, 54)) w.skillHit(e, op1, ctx, 0.12); } } });
          w.cpLater(H, () => { w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.07 }); for (const e of w.enemiesNear(c.x, c.y, 96)) { w.skillHit(e, op1, ctx, 1.15); pushFrom(e, c.x, c.y, 300); } });
          return;
        }
        aimOp(w, op0, ctx, c); aimOp(w, op1, ctx, c);
        if (st >= 2) { w.emit({ t: 'fin', s: 'voidPull', pal: 'curse', x: c.x, y: c.y, r: 140, dur: 0.6 }); w.handLive({ dur: 0.55, tick: () => { for (const e of w.enemiesNear(c.x, c.y, 140)) pullTo(e, c.x, c.y, 120, 2.5); } }); }
        if (st >= 3) { w.emit({ t: 'fin', s: 'accretion', pal: 'curse', x: c.x, y: c.y, r: 40, at: op1.delay, seed: s0, dur: op1.delay + 0.6 });
          w.cpLater(op1.delay, () => { for (const e of w.enemiesNear(c.x, c.y, 110)) if (Math.hypot(e.x - c.x, e.y - c.y) > 40) w.skillHit(e, op1, ctx, 0.16); }); }
        if (st >= 4) w.cpLater(op1.delay + 0.1, () => { w.emit({ t: 'fin', s: 'blackHole', pal: 'curse', x: c.x, y: c.y, r: 8, rr: 80, hold: 2, seed: s0, small: 1, dur: 2.4 });
          w.handLive({ dur: 2, tick: (o) => { o.k = (o.k || 0) + 1 / 60; for (const e of w.enemiesNear(c.x, c.y, 80)) pullTo(e, c.x, c.y, 80, 2); if (o.k >= 0.4) { o.k = 0; for (const e of w.enemiesNear(c.x, c.y, 40)) w.skillHit(e, op1, ctx, 0.06); } } }); });
      };
    },
  },
  // 번개 사슬: 마디마다 잔가지 → 마지막 적에게 하늘 벼락 → 맞은 적이 방전한다 → 번개 그물(이어진 줄이 2초 남아 그물이 되고 마디마다 벼락이 떨어진다)
  lightningChain: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0];
      ctx.handFire = () => {
        const p = w.player, ang = Math.atan2(p.aimY, p.aimX);
        let cur = ctx.target && AT(ctx.target) ? ctx.target : w.nearestEnemy(170);
        const pts = [w.castPt(ang)], chain = [], hit = new Set();
        for (let j = 0; j < op.jumps && cur; j++) {
          hit.add(cur); chain.push(cur); pts.push({ x: cur.x, y: cur.y - 6 });
          w.skillHit(cur, op, ctx, j === 0 ? 1 : 0.85);
          cur = nearest(w, cur.x, cur.y, op.range, hit);
        }
        if (!chain.length) { const c = w.aimPoint(150); pts.push({ x: c.x, y: c.y - 6 }); }
        w.emit({ t: 'fin', s: 'chainBolt', pal: 'bolt', pts, dur: 0.3 });
        if (st >= 2) for (const e of chain) { const o = nearest(w, e.x, e.y, 70, hit); if (!o) continue; hit.add(o); w.emit({ t: 'fin', s: 'chainBolt', pal: 'bolt', pts: [{ x: e.x, y: e.y - 6 }, { x: o.x, y: o.y - 6 }], thin: 1, dur: 0.22 }); w.skillHit(o, op, ctx, 0.3); }
        const last = chain[chain.length - 1];
        if (st >= 3 && st < 5 && last) w.cpLater(0.25, () => { if (!AT(last)) return; w.emit({ t: 'fin', s: 'skyBolt', pal: 'bolt', x: last.x, y: last.y, seed: seed(w), dur: 0.45 }); w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(last.x, last.y, 30)) w.skillHit(e, op, ctx, 0.75); });
        if (st >= 4) for (const e of chain) w.cpLater(0.4, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'discharge', pal: 'bolt', x: e.x, y: e.y - 6, r: 40, seed: e.id % 9, dur: 0.35 }); for (const o of w.enemiesNear(e.x, e.y, 40)) if (o !== e) { w.skillHit(o, op, ctx, 0.2); w.stunE(o, stunK(o, 0.25)); } });
        if (st >= 5 && chain.length) {
          w.emit({ t: 'fin', s: 'boltNet', pal: 'bolt', ids: chain.map((e) => e.id), dur: 2.1 });
          w.handLive({ dur: 2, tick: (o) => { o.k = (o.k || 0) + 1 / 60; if (o.k < 0.4) return; o.k = 0; const L = chain.filter(AT); const got = new Set();
            for (let i = 0; i < L.length - 1; i++) hitSeg(w, L[i].x, L[i].y, L[i + 1].x, L[i + 1].y, 8, (e) => { if (!got.has(e)) { got.add(e); w.skillHit(e, op, ctx, 0.18); } }); } });
          w.cpLater(2, () => { for (const e of chain) if (AT(e)) { w.emit({ t: 'fin', s: 'skyBolt', pal: 'bolt', x: e.x, y: e.y, seed: e.id % 9, dur: 0.45 }); for (const o of w.enemiesNear(e.x, e.y, 28)) w.skillHit(o, op, ctx, 0.55); } w.emit({ t: 'shake', v: 6 }); });
        }
      };
    },
  },
  // 원소 폭주: 불 · 서리 · 번개 고리가 차례로 → 원소 구슬 셋이 둘레를 돈다 → 끝나면 구슬이 날아가 터진다 · 폭주가 길어진다 → 원소 강림(발밑 삼각 문양 · 1초마다 불 · 서리 · 번개가 적에게 떨어진다)
  elemSurge: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], hop = { mul: 1.2, stacks: 1 };
      const hitEl = (e, s, mul, n = 1) => { w.skillHit(e, hop, ctx, mul); if (AT(e)) w.applyStatus(e, s, n); };
      ctx.handFire = () => {
        const p = w.player;
        w.runOp(op, ctx);
        const T = op.dur * (st >= 4 ? 1.5 : 1); if (p.buffs.surge) p.buffs.surge.t = p.buffs.surge.max = T;
        const EL = [['fire', 'burn'], ['ice', 'chill'], ['bolt', 'shock']];
        if (st >= 2 && st < 5) EL.forEach(([k, s], i) => w.cpLater(i * 0.18, () => { w.emit({ t: 'fin', s: 'elemRing', pal: k, el: k, x: p.x, y: p.y, r: 56 + i * 12, dur: 0.5 }); for (const e of w.enemiesNear(p.x, p.y, 56 + i * 12)) hitEl(e, s, 0.5); }));
        if (st >= 3 && st < 5) {
          w.emit({ t: 'fin', s: 'elemOrbs', pal: 'fire', r: 30, dur: T });
          const last = new Map();
          w.handLive({ dur: T, tick: () => { for (let i = 0; i < 3; i++) { const a = w.t * 3.2 + i * TAU / 3, ox = p.x + Math.cos(a) * 30, oy = p.y - 6 + Math.sin(a) * 30 * 0.62;
            for (const e of w.enemiesNear(ox, oy, 12)) { const k = e.id * 3 + i; if (w.t - (last.get(k) ?? -9) < 0.5) continue; last.set(k, w.t); hitEl(e, EL[i][1], 0.3); w.emit({ t: 'fin', s: 'elemPop', pal: EL[i][0], el: EL[i][0], x: ox, y: oy, dur: 0.3 }); } } } });
          if (st >= 4) w.cpLater(T, () => { const used = new Set(); for (let i = 0; i < 3; i++) { const a = w.t * 3.2 + i * TAU / 3, ox = p.x + Math.cos(a) * 30, oy = p.y - 6 + Math.sin(a) * 18; const e = nearest(w, ox, oy, 200, used); if (!e) continue; used.add(e);
            const ft = Math.hypot(e.x - ox, e.y - oy) / 300; w.emit({ t: 'fin', s: 'elemShot', pal: EL[i][0], el: EL[i][0], x: ox, y: oy, x2: e.x, y2: e.y - 6, ft, dur: ft + 0.05 });
            w.cpLater(ft, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'elemRing', pal: EL[i][0], el: EL[i][0], x: e.x, y: e.y, r: 30, dur: 0.45 }); for (const o of w.enemiesNear(e.x, e.y, 30)) hitEl(o, EL[i][1], 0.6); }); } });
        }
        if (st >= 5) {
          w.emit({ t: 'fin', s: 'elemSigil', pal: 'fire', r: 34, dur: T });
          const n = Math.floor(T / 0.75);
          for (let i = 0; i < n; i++) w.cpLater(0.35 + i * 0.75, () => { const e = nearest(w, p.x, p.y, 190); if (!e) return; const [k, s] = EL[i % 3];
            w.emit({ t: 'fin', s: k === 'fire' ? 'emberFall' : k === 'ice' ? 'iceSpikes' : 'skyBolt', pal: k, x: e.x, y: e.y, r: 22, n: 5, at: k === 'fire' ? 0.3 : 0, seed: i, dur: 0.9 });
            w.cpLater(k === 'fire' ? 0.3 : 0.02, () => { for (const o of w.enemiesNear(e.x, e.y, 30)) { hitEl(o, s, 0.8, 2); if (k === 'ice') w.stunE(o, stunK(o, 0.4)); } }); });
        }
      };
    },
  },
  // 천둥 폭풍: 먹구름이 끼고 벼락 둘 더 → 벼락 자리가 전기 웅덩이 → 벼락이 곁의 적에게 튄다 → 뇌우(먹구름이 머물며 적을 골라 쉴 새 없이 내리치고 마지막에 큰 벼락)
  thunderStorm: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), s0 = seed(w), op = def.do[2];
        if (st >= 5) {
          const H = 3.6;
          for (const o of def.do) aimOp(w, o, ctx, c);
          w.emit({ t: 'fin', s: 'stormCloud', pal: 'bolt', x: c.x, y: c.y, r: 120, dur: H + 0.8 });
          for (let i = 0; i < 12; i++) w.cpLater(0.25 + i * 0.28, () => { const list = w.enemiesNear(c.x, c.y, 130); const e = list.length ? list[i % list.length] : null;
            const x = e ? e.x : c.x + Math.cos(s0 + i * 2.4) * 60, y = e ? e.y : c.y + Math.sin(s0 + i * 2.4) * 40;
            w.emit({ t: 'fin', s: 'skyBolt', pal: 'bolt', x, y, seed: i, dur: 0.45 }); for (const o of w.enemiesNear(x, y, 26)) w.skillHit(o, op, ctx, 0.32); });
          w.cpLater(H, () => { w.emit({ t: 'fin', s: 'skyBolt', pal: 'bolt', x: c.x, y: c.y, big: 1, seed: s0, dur: 0.7 }); w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const e of w.enemiesNear(c.x, c.y, 90)) w.skillHit(e, { ...op, stacks: 3 }, ctx, 1.3); });
          return;
        }
        for (const o of def.do) aimOp(w, o, ctx, c);
        if (st >= 2) { w.emit({ t: 'fin', s: 'stormCloud', pal: 'bolt', x: c.x, y: c.y, r: 90, dur: 1.4 });
          w.cpLater(0.9, () => { for (let i = 0; i < 2; i++) { const list = w.enemiesNear(c.x, c.y, 110), e = list[i]; const x = e ? e.x : c.x + (i ? 40 : -40), y = e ? e.y : c.y + 10;
            w.emit({ t: 'fin', s: 'skyBolt', pal: 'bolt', x, y, seed: i + 3, dur: 0.45 }); for (const o of w.enemiesNear(x, y, 28)) w.skillHit(o, op, ctx, 0.45); } }); }
        if (st >= 3) w.cpLater(0.65, () => { w.emit({ t: 'fin', s: 'shockPool', pal: 'bolt', x: c.x, y: c.y, r: 62, seed: s0, dur: 3 }); w.handField(c.x, c.y, 62, 3, 0.5, op, ctx, 0.05); });
        if (st >= 4) for (const d of [0.02, 0.32, 0.62]) w.cpLater(d, () => { const src = w.enemiesNear(c.x, c.y, 70); const used = new Set(src);
          for (const e of src.slice(0, 3)) { const o = nearest(w, e.x, e.y, 80, new Set([e])); if (!o) continue; w.emit({ t: 'fin', s: 'chainBolt', pal: 'bolt', pts: [{ x: e.x, y: e.y - 6 }, { x: o.x, y: o.y - 6 }], thin: 1, dur: 0.22 }); w.skillHit(o, op, ctx, 0.2); } });
      };
    },
  },
  // 시간 감속장: 가운데 모래시계가 끝에 뒤집혀 터진다 → 톱니가 가장자리를 돌며 벤다 → 더 넓고 길게 · 모래가 내린다 → 멈춘 모래(공중에 멈춰 있던 모래가 끝에 한꺼번에 쏟아져 짓누른다)
  slowField: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], hop = { mul: 1.2, stacks: 1 };
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), big = st >= 4 ? 1.3 : 1, T = op.dur * (st >= 4 ? 1.4 : 1), r = op.r * big, s0 = seed(w);
        aimOp(w, op, ctx, c, { r, dur: T });
        w.emit({ t: 'fin', s: 'hourglass', pal: 'sand', x: c.x, y: c.y, r, T, flip: st >= 2, hang: st >= 5, seed: s0, dur: T + 0.6 });
        if (st >= 2 && st < 5) w.cpLater(T, () => { w.emit({ t: 'fin', s: 'sandBurst', pal: 'sand', x: c.x, y: c.y, r, seed: s0, dur: 0.7 }); for (const e of w.enemiesNear(c.x, c.y, r)) w.skillHit(e, hop, ctx, 0.9); });
        if (st >= 3) { w.emit({ t: 'fin', s: 'gearRing', pal: 'sand', x: c.x, y: c.y, r, dur: T });
          w.handLive({ dur: T, tick: (o) => { o.k = (o.k || 0) + 1 / 60; if (o.k < 0.5) return; o.k = 0; for (const e of w.enemiesNear(c.x, c.y, r + 6)) if (Math.hypot(e.x - c.x, (e.y - c.y) / 0.62) > r * 0.68) w.skillHit(e, hop, ctx, 0.15); } }); }
        if (st >= 4) w.handLive({ dur: T, tick: (o) => { o.k = (o.k || 0) + 1 / 60; if (o.k < 0.6) return; o.k = 0; for (const e of w.enemiesNear(c.x, c.y, r)) w.skillHit(e, hop, ctx, 0.06); } });
        if (st >= 5) w.cpLater(T, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'fin', s: 'sandBurst', pal: 'sand', x: c.x, y: c.y, r, big: 1, seed: s0, dur: 0.9 }); for (const e of w.enemiesNear(c.x, c.y, r)) { w.skillHit(e, hop, ctx, 2.2); w.stunE(e, stunK(e, 0.9)); } });
      };
    },
  },
  // 중력 붕괴: 끌려온 적끼리 부딪힌다 → 땅이 꺼진다 → 무거운 땅이 남는다 → 중력 역전(둘레 적과 돌이 떠올랐다가 한꺼번에 내리꽂힌다)
  gravityCollapse: {
    cast(w, ctx, def, opt, st) {
      const [op0, op1] = def.do;
      ctx.handFire = () => {
        const c = w.handAim(ctx, 200), s0 = seed(w);
        if (st >= 5) {
          const L = 0.95, list = w.enemiesNear(c.x, c.y, 110);
          w.emit({ t: 'fin', s: 'gravLift', pal: 'curse', x: c.x, y: c.y, r: 110, at: L, seed: s0, dur: L + 1.1 });
          for (const e of list) { lift(e, L, 30); w.stunE(e, stunK(e, L + 0.3)); w.skillHit(e, op0, ctx, 1); }
          w.cpLater(L, () => { w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.06 }); const m = 1.65 * (1 + 0.15 * Math.min(5, list.length - 1)); for (const e of list) if (AT(e)) { w.skillHit(e, op1, ctx, m); w.emit({ t: 'fin', s: 'slamDust', pal: 'curse', x: e.x, y: e.y, dur: 0.6 }); } for (const e of w.enemiesNear(c.x, c.y, 110)) if (!list.includes(e)) w.skillHit(e, op1, ctx, 0.6); });
          return;
        }
        const list = w.enemiesNear(c.x, c.y, op0.r);
        aimOp(w, op0, ctx, c); aimOp(w, op1, ctx, c);
        if (st >= 2) w.cpLater(op1.delay, () => { const L = list.filter((e) => AT(e) && Math.hypot(e.x - c.x, e.y - c.y) < 50); if (L.length < 2) { for (const e of L) w.skillHit(e, op1, ctx, 0.15); return; }
          w.emit({ t: 'fin', s: 'crunch', pal: 'curse', x: c.x, y: c.y, n: L.length, dur: 0.4 }); for (const e of L) w.skillHit(e, op1, ctx, 0.08 * Math.min(5, L.length)); });
        if (st >= 3) { w.emit({ t: 'fin', s: 'gravCrater', pal: 'curse', x: c.x, y: c.y, r: 60, at: op1.delay, seed: s0, dur: op1.delay + 3 });
          w.cpLater(op1.delay + 0.35, () => { for (const e of w.enemiesNear(c.x, c.y, 70)) w.skillHit(e, op1, ctx, 0.2); }); }
        if (st >= 4) w.cpLater(op1.delay, () => w.handField(c.x, c.y, 60, 3, 0.5, op1, ctx, 0.05));
      };
    },
  },
  // 되감기: 떠난 자리의 잔상이 터진다 → 돌아오면 보호막 → 되감은 길을 시곗바늘 칼날이 지나며 벤다 → 되돌린 시간(지나온 길에 잔상 넷이 서고 하나씩 터진 뒤 · 돌아온 자리에서 시간 물결이 밀어낸다)
  rewind: {
    cast(w, ctx, def, opt, st) {
      const op = def.do[0], hop = { mul: 1.2 };
      ctx.handFire = () => {
        const p = w.player, x1 = p.x, y1 = p.y, dir = p.dir, pts = p.hist.slice(-Math.round(op.sec * 10)).map((q) => ({ x: q.x, y: q.y }));
        w.runOp(op, ctx);
        if (st >= 2) { w.emit({ t: 'fin', s: 'arcGhost', pal: 'steam', x: x1, y: y1, dir, at: 0.8, gear: 1, dur: 1.3 }); w.cpLater(0.8, () => { w.emit({ t: 'fin', s: 'arcBurst', pal: 'steam', x: x1, y: y1, r: 40, gear: 1, dur: 0.5 }); for (const e of w.enemiesNear(x1, y1, 40)) w.skillHit(e, hop, ctx, 0.8); }); }
        if (st >= 3) { w.handShield(st >= 5 ? 0.2 : 0.15); w.emit({ t: 'fin', s: 'gearShield', pal: 'steam', dur: 1.2 }); }
        if (st >= 4 && pts.length > 2) { w.emit({ t: 'fin', s: 'handTrace', pal: 'steam', pts: [{ x: x1, y: y1 }, ...pts.slice().reverse()], dur: 0.7 });
          const got = new Set(); for (let i = 0; i < pts.length - 1; i += 2) { const a = pts[i], b = pts[Math.min(pts.length - 1, i + 2)]; hitSeg(w, a.x, a.y, b.x, b.y, 14, (e) => { if (!got.has(e)) { got.add(e); w.cpLater(0.2, () => AT(e) && w.skillHit(e, hop, ctx, 0.6)); } }); } }
        if (st >= 5) {
          for (let i = 1; i <= 4; i++) { const q = pts[Math.floor(pts.length * i / 5)]; if (!q) continue; w.emit({ t: 'fin', s: 'arcGhost', pal: 'steam', x: q.x, y: q.y, dir, at: 0.3 + i * 0.15, gear: 1, dur: 0.8 + i * 0.15 });
            w.cpLater(0.3 + i * 0.15, () => { w.emit({ t: 'fin', s: 'arcBurst', pal: 'steam', x: q.x, y: q.y, r: 36, gear: 1, dur: 0.5 }); for (const e of w.enemiesNear(q.x, q.y, 36)) w.skillHit(e, hop, ctx, 0.6); }); }
          w.emit({ t: 'fin', s: 'timeRipple', pal: 'steam', x: p.x, y: p.y, r: 80, dur: 0.7 }); for (const e of w.enemiesNear(p.x, p.y, 80)) { w.skillHit(e, hop, ctx, 0.8); pushFrom(e, p.x, p.y, 260); }
        }
      };
    },
  },
};
