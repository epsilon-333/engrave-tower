// 60층 주인 하늘 고래 (skyWhale.ownKit = 'whale' · u_skyWhale3 · 2026-12-22 사용자 · 아이디는 예전 하늘 고래 아에로 그대로)
// 하늘 층이라 밀려서 떨어지는 것이 무섭다: 몸통 박치기 · 꼬리 후리기 · 물줄기 · 노래 파동 · 솟았다 내리꽂기 · 빨아들여 삼키기 · 거품 감옥
//   · 구름 비 장판 · 바닥 무너뜨리기(잠깐 하늘) · 그림자 돌진 · 아기 고래 셋 · 미는 돌풍 띠 · 물방울 탄막 · 숨 들이쉬어 끌어당기기 · 사방 폭풍 파도(3단계) · 번개 흉터 방전 · 용오름
// 그림 · 이펙트는 render/whalefx.js ('sw…' 사건 · k2Objs 의 sw 물건)
import { DT, GROUND_RY } from './world.js';
import { TILE, T_FLOOR, T_LIQUID } from './mapgen.js';
import { makeKit, k2ang } from './kit2.js';

export const SW = {
  ram: { wind: 0.6, spd: 330, len: 170, r: 24, k: 1.3, push: 170 },
  tail: { wind: 0.5, arc: 2.2, len: 74, k: 1.2, push: 160 },
  spout: { wind: 0.7, len: 230, w: 18, t: 1.1, tick: 0.2, k: 0.4, push: 60, turn: 0.7 },
  song: { wind: 0.6, n: [2, 3, 3], gap: 0.6, spd: 120, max: 230, w: 14, arc: 0.9, k: 0.7 },
  breach: { up: 0.55, fly: 0.55, down: 0.2, h: 110, r: 46, k: 1.6, push: 130 },
  swallow: { wind: 0.45, t: 1.5, arc: 1.1, len: 200, pull: 120, mouth: 28, k: 2.0, spit: 210 },
  bubble: { wind: 0.5, n: [3, 4, 5], spd: 85, turn: 1.2, life: 4.5, r: 10, bind: 1.3, k: 0.8 },
  cloud: { wind: 0.6, n: [2, 3, 3], r: 30, life: 5, tick: 0.5, k: 0.35 },
  collapse: { wind: 1.3, r: 3.6, t: 4.5, safe: 2.5 },
  shadow: { sink: 0.4, run: 1.3, spd: 150, r: 38, k: 1.5, push: 130 },
  calves: { wind: 0.6, n: [3, 3, 4], spd: 150, turn: 2.2, life: 4, r: 10, k: 0.8, push: 60 },
  band: { wind: 0.85, n: [2, 2, 3], w: 30, span: 270, t: 2.6, push: 95, k: 0.3 },
  drops: { wind: 0.4, arms: [3, 4, 5], shots: 6, every: 0.12, spin: 0.35, spd: 150, k: 0.5 },
  inhale: { wind: 0.35, t: 2.0, pull: 72, reach: 280, r: 84, k: 0.7, push: 160 },
  thunder: { wind: 0.95, n: [5, 7, 9], every: 0.13, tele: 0.62, r: 24, k: 1.1 },
  twister: { wind: 0.9, n: [1, 2, 2], spd: 58, turn: 0.9, life: 6.5, r: 17, pull: 46, reach: 88, k: 0.9, push: 190 },
  tide: { wind: 1.1, span: 190, spd: 100, gapW: 46, w: 18, k: 1.0, push: 160 },
};
const C = SW;
const mouth = (e) => ({ x: e.x + e.dir * 19, y: e.y - 20 });
const daze = (w, e, t) => { e.mv = null; e.kDaze = t; w.k2Start(e, w.player, 'whale', 'dazed'); return true; };
const line = (w, x, y, a, L, dur, wd = 3, color = '#8fd4ff') => w.emit({ t: 'lineTele', x1: x, y1: y, x2: x + Math.cos(a) * L, y2: y + Math.sin(a) * L, dur, color, w: wd });
const center = (w, e) => w.climb?.center || { x: e.x, y: e.y };
const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
// 나를 민다: 벽이면 멈추고 하늘이면 그대로 나간다 (떨어지는 건 towerzone 이 본다)
const shove = (w, dx, dy) => { const pl = w.player; if (!w.blocked(pl.x + dx, pl.y + dy, pl.r || 5)) { pl.x += dx; pl.y += dy; } };
const swim = (w, e, mv, spd) => { const nx = e.x + Math.cos(mv.ang) * spd * DT, ny = e.y + Math.sin(mv.ang) * spd * DT; mv.left -= spd * DT; if (mv.left <= 0 || !w.k2Move(e, nx, ny)) return false;
  if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.05; w.emit({ t: 'swWake', x: e.x, y: e.y, a: mv.ang }); } return true; };

const SK = {
  ram: { cd: 5, cd0: 1.5, when: (w, e, p, d) => d > 60 && d < 220 ? 2.4 : 0.4,
    start(w, e, p, mv) { const a = w.k2Lead(e, C.ram.spd); mv.ang = a; mv.left = w.k2Ray(e, a, C.ram.len); if (mv.left < 50) return false; line(w, e.x, e.y, a, mv.left, C.ram.wind, 34); w.emit({ t: 'swHuff', id: e.id, dur: C.ram.wind }); mv.t = 3; return C.ram.wind; }, // 벽 · 기둥에 머리를 박으면 1.8초 비틀거린다
    tick(w, e, p, mv) { if (e.windT > 0) return; const pl = w.player; if (!mv.hit && dist(pl, e.x, e.y) < C.ram.r + (pl.r || 5)) { mv.hit = true; if (w.k2Hit(e, (q) => q === pl, C.ram.k, e.x, e.y)) { w.knockPlayer(e.x, e.y, C.ram.push); w.emit({ t: 'swBonk', x: pl.x, y: pl.y }); } }
      const free = mv.left > 12; if (!swim(w, e, mv, C.ram.spd)) { if (free && !mv.hit) { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'swSplash', x: e.x + Math.cos(mv.ang) * 20, y: e.y, r: 26 }); return daze(w, e, 1.8); } w.emit({ t: 'swSplash', x: e.x + Math.cos(mv.ang) * 20, y: e.y, r: 22 }); return false; } return; } },
  tail: { cd: 4, when: (w, e, p, d) => d < 80 ? 2.4 : 0,
    start(w, e, p, mv) { mv.back = mv.ang + Math.PI; w.emit({ t: 'swTailTele', x: e.x, y: e.y, ang: mv.back, arc: C.tail.arc, r: C.tail.len, dur: C.tail.wind }); return C.tail.wind; }, // 꼬리 쪽(내 반대편)까지 크게 휘두른다
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; let hit = false; for (const a of [mv.ang, mv.back]) hit = w.k2Fan(e, e.x, e.y, a, C.tail.arc, C.tail.len, C.tail.k) || hit; if (hit) w.knockPlayer(e.x, e.y, C.tail.push);
      w.emit({ t: 'swTail', x: e.x, y: e.y, ang: mv.back, r: C.tail.len, dir: e.dir }); w.emit({ t: 'shake', v: 4 }); } },
  spout: { cd: 8, when: (w, e, p, d) => d > 50 ? 1.8 : 0.5,
    start(w, e, p, mv) { mv.ang = w.k2Lead(e, 400); const m = mouth(e); line(w, m.x, m.y, mv.ang, C.spout.len, C.spout.wind, C.spout.w); w.emit({ t: 'swHuff', id: e.id, dur: C.spout.wind }); mv.t = C.spout.wind + C.spout.t; mv.cd = 0; return C.spout.wind; },
    tick(w, e, p, mv) { if (e.windT > 0) return; const pl = w.player, m = mouth(e), want = k2ang(m, pl), da = Math.atan2(Math.sin(want - mv.ang), Math.cos(want - mv.ang)); mv.ang += Math.max(-C.spout.turn * DT, Math.min(C.spout.turn * DT, da)); // 물줄기가 천천히 나를 따라 돈다
      const L = w.rayLen(m.x, m.y, mv.ang, C.spout.len), x2 = m.x + Math.cos(mv.ang) * L, y2 = m.y + Math.sin(mv.ang) * L; e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1;
      if (!mv.J) { mv.J = w.k2Obj({ kind: 'swJet', src: e, x: m.x, y: m.y, t: C.spout.t + 0.12, tick(w, o) { if (e.mv !== mv && o.t > 0.12) o.t = 0.12; } }); w.emit({ t: 'swJetOn', x: m.x, y: m.y }); } Object.assign(mv.J, { x: m.x, y: m.y, x2, y2, a: mv.ang });
      const vx = x2 - m.x, vy = y2 - m.y, l2 = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((pl.x - m.x) * vx + (pl.y - m.y) * vy) / l2)), on = Math.hypot(pl.x - m.x - vx * u, pl.y - m.y - vy * u) < C.spout.w / 2 + (pl.r || 5);
      if (on) { shove(w, Math.cos(mv.ang) * C.spout.push * DT, Math.sin(mv.ang) * C.spout.push * DT); if ((mv.cd -= DT) <= 0) { mv.cd = C.spout.tick; w.k2Hit(e, (q) => q === pl, C.spout.k, pl.x, pl.y, 'chill'); } } return; } },
  song: { cd: 9, when: () => 1.6,
    start(w, e, p, mv, ph) { const src = e, n = C.song.n[ph], x = e.x, y = e.y;
      for (let i = 0; i < n; i++) { const gap = k2ang(e, p) + w.rng.range(-1.6, 1.6); w.k2Later(e, C.song.wind + i * C.song.gap, () => {
        w.k2Obj({ kind: 'swSong', src, x, y, gap, t: C.song.max / C.song.spd, r: 10, hit: false, i,
          tick(w, o) { o.r = 10 + o.el * C.song.spd; if (o.hit) return; const pl = w.player, d = dist(pl, o.x, o.y), a = Math.atan2((pl.y - o.y) / GROUND_RY, pl.x - o.x); // 노래 물결: 빈 틈(gap)으로 지나야 한다
            if (Math.abs(d - o.r) < C.song.w / 2 + (pl.r || 5) && Math.abs(Math.atan2(Math.sin(a - o.gap), Math.cos(a - o.gap))) > C.song.arc / 2) { o.hit = true; w.k2Hit(src, (q) => q === pl, C.song.k, o.x, o.y); } } }); }); }
      w.emit({ t: 'swSing', id: e.id, dur: C.song.wind + n * C.song.gap }); return C.song.wind; }, dur: 0.6 },
  breach: { cd: 11, cd0: 4, when: (w, e, p, d) => d > 60 ? 1.8 : 0.6,
    start(w, e, p, mv) { const q = w.k2Spot(p.x, p.y, 10); if (!q) return false; mv.tx = q.x; mv.ty = q.y; mv.sx = e.x; mv.sy = e.y; const B = C.breach; mv.t = B.up + B.fly + B.down + 0.5;
      w.emit({ t: 'swBreachTele', x: q.x, y: q.y, r: B.r, dur: B.up + B.fly + B.down }); w.emit({ t: 'swSplash', x: e.x, y: e.y, r: 30 }); return 0; },
    tick(w, e, p, mv, el) { const B = C.breach; if (el < B.up) { e.jumpH = B.h * Math.sin((el / B.up) * Math.PI / 2); return; }
      if (el < B.up + B.fly) { const u = (el - B.up) / B.fly; e.x = mv.sx + (mv.tx - mv.sx) * u; e.y = mv.sy + (mv.ty - mv.sy) * u; e.jumpH = B.h; e.dir = mv.tx >= mv.sx ? 1 : -1; return; }
      if (el < B.up + B.fly + B.down) { e.x = mv.tx; e.y = mv.ty; e.jumpH = B.h * (1 - (el - B.up - B.fly) / B.down); return; }
      if (!mv.landed) { mv.landed = true; e.jumpH = 0; if (w.k2Circle(e, e.x, e.y, B.r, B.k)) w.knockPlayer(e.x, e.y, B.push); w.emit({ t: 'swCrash', x: e.x, y: e.y, r: B.r }); w.emit({ t: 'shake', v: 8 }); } return; } },
  swallow: { cd: 12, cd0: 5, when: (w, e, p, d) => d < 200 ? 1.6 : 0,
    start(w, e, p, mv) { w.emit({ t: 'swGapeTele', x: e.x, y: e.y, ang: mv.ang, arc: C.swallow.arc, r: C.swallow.len, dur: C.swallow.wind + C.swallow.t }); mv.t = C.swallow.wind + C.swallow.t; return C.swallow.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.ate) return; const pl = w.player, m = mouth(e), d = dist(pl, m.x, m.y), a = Math.atan2((pl.y - e.y) / GROUND_RY, pl.x - e.x), da = Math.atan2(Math.sin(a - mv.ang), Math.cos(a - mv.ang));
      if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.05; w.emit({ t: 'swSuck', x: m.x, y: m.y, ang: mv.ang, arc: C.swallow.arc, r: C.swallow.len }); }
      if (d < C.swallow.len && Math.abs(da) < C.swallow.arc / 2 + 0.15) { const b = k2ang(pl, m); shove(w, Math.cos(b) * C.swallow.pull * DT, Math.sin(b) * C.swallow.pull * DT); } // 입 앞 부채꼴: 거슬러 걸으면 버틴다
      if (d < C.swallow.mouth) { mv.ate = true; w.k2Hit(e, (q) => q === pl, C.swallow.k, m.x, m.y); w.knockPlayer(e.x, e.y, C.swallow.spit); w.emit({ t: 'swGulp', x: m.x, y: m.y, a: mv.ang }); w.emit({ t: 'shake', v: 6 }); mv.t = 0.55; mv.show = 'gulp'; mv.showAt = w.t; mv.showFps = 8; } return; } },
  bubble: { cd: 10, when: () => 1.4,
    start(w, e, p, mv, ph) { const src = e, n = C.bubble.n[ph], m = mouth(e);
      for (let i = 0; i < n; i++) w.k2Later(e, C.bubble.wind + i * 0.15, () => { const a = k2ang(m, w.player) + (i - (n - 1) / 2) * 0.45;
        w.k2Obj({ kind: 'swBubble', src, x: m.x, y: m.y, a, t: C.bubble.life, seed: i,
          tick(w, o) { const pl = w.player; if (o.held) { pl.x = o.x; pl.y = o.y + 6; pl.ccT = Math.max(pl.ccT || 0, 0.1); if ((o.hold -= DT) <= 0) { w.k2Hit(src, (q) => q === pl, C.bubble.k, o.x, o.y); w.emit({ t: 'swPop', x: o.x, y: o.y, big: true }); return false; } return; } // 갇히면 둥실 떠올라 → 터진다
            const want = k2ang(o, pl), da = Math.atan2(Math.sin(want - o.a), Math.cos(want - o.a)); o.a += Math.max(-C.bubble.turn * DT, Math.min(C.bubble.turn * DT, da));
            o.x += Math.cos(o.a) * C.bubble.spd * DT; o.y += Math.sin(o.a) * C.bubble.spd * DT; if (w.blocked(o.x, o.y, 3)) { w.emit({ t: 'swPop', x: o.x, y: o.y }); return false; }
            if (dist(pl, o.x, o.y) < C.bubble.r + (pl.r || 5)) { if (pl.dashT > 0 || pl.invuln > 0) { w.emit({ t: 'swPop', x: o.x, y: o.y }); return false; } o.held = true; o.hold = C.bubble.bind; o.x = pl.x; o.y = pl.y - 6; w.emit({ t: 'swTrap', x: o.x, y: o.y }); } } }); });
      w.emit({ t: 'swHuff', id: e.id, dur: C.bubble.wind }); return C.bubble.wind; }, dur: 0.5 },
  cloud: { cd: 11, when: () => 1.3,
    start(w, e, p, mv, ph) { const src = e, n = C.cloud.n[ph];
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + w.rng.range(0, 1), d = i ? w.rng.range(40, 80) : 0, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d * GROUND_RY;
        w.emit({ t: 'swCloudTele', x, y, r: C.cloud.r, dur: C.cloud.wind, seed: i });
        w.k2Later(e, C.cloud.wind, () => w.k2Obj({ kind: 'swCloud', src, x, y, r: C.cloud.r, t: C.cloud.life, cd: 0, seed: i,
          tick(w, o) { const pl = w.player; if (dist(pl, o.x, o.y) < o.r && (o.cd -= DT) <= 0) { o.cd = C.cloud.tick; w.k2Hit(src, (q) => q === pl, C.cloud.k, pl.x, pl.y, 'chill'); } } })); }
      w.emit({ t: 'swSing', id: e.id, dur: C.cloud.wind }); return C.cloud.wind; }, dur: 0.4 },
  collapse: { cd: 20, cd0: 5, ph: 1, when: (w) => w.voidZone ? 2 : 0,
    start(w, e, p) { const cx = Math.floor(p.x / TILE), cy = Math.floor(p.y / TILE), cc = center(w, e), list = []; // 내 둘레 구름이 갈라져 잠깐 하늘이 된다 (가운데는 남긴다)
      for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 5; x <= cx + 5; x++) { if (x < 0 || y < 0 || x >= w.tw || y >= w.th) continue; const i = y * w.tw + x; if (w.tiles[i] !== T_FLOOR) continue;
        if (Math.hypot(x + 0.5 - cx - 0.5, (y - cy) * 1.4) > C.collapse.r) continue; if (Math.hypot((x + 0.5) * TILE - cc.x, (y + 0.5) * TILE - cc.y) < C.collapse.safe * TILE) continue; list.push(i); }
      if (list.length < 6) return false;
      w.emit({ t: 'swCrack', tiles: list, tw: w.tw, dur: C.collapse.wind });
      w.k2Later(e, C.collapse.wind, () => { for (const i of list) if (w.tiles[i] === T_FLOOR) w.tiles[i] = T_LIQUID; w.emit({ t: 'mapChanged' }); w.emit({ t: 'swFall', tiles: list, tw: w.tw }); w.emit({ t: 'shake', v: 5 }); }, true);
      w.k2Later(e, C.collapse.wind + C.collapse.t, () => { for (const i of list) if (w.tiles[i] === T_LIQUID) w.tiles[i] = T_FLOOR; w.emit({ t: 'mapChanged' }); w.emit({ t: 'swMend', tiles: list, tw: w.tw }); }, true);
      w.emit({ t: 'swSing', id: e.id, dur: 0.8 }); return 0.7; }, dur: 0.4 },
  shadow: { cd: 13, cd0: 7, ph: 1, when: (w, e, p, d) => d > 70 ? 1.5 : 0.4,
    start(w, e, p, mv) { mv.t = 8; mv.state = 'sink'; w.emit({ t: 'swDive', x: e.x, y: e.y }); return 0; },
    tick(w, e, p, mv, el) { const pl = w.player, S = C.shadow;
      if (mv.state === 'sink') { if (el < S.sink) return; e.swGone = true; e.invulnT = S.run + 0.2; mv.state = 'run'; mv.sx = e.x; mv.sy = e.y; mv.el0 = el; return; }
      if (mv.state === 'run') { const a = k2ang(e, pl), d = Math.hypot(pl.x - e.x, pl.y - e.y), st = Math.min(d, S.spd * DT); w.k2Move(e, e.x + Math.cos(a) * st, e.y + Math.sin(a) * st); // 구름 밑 그림자가 나를 쫓는다
        if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.06; w.emit({ t: 'swShade', x: e.x, y: e.y, a }); }
        if (el - mv.el0 < S.run) return; mv.state = 'pop'; w.emit({ t: 'swPopTele', x: e.x, y: e.y, r: S.r, dur: 0.35 }); mv.wait = 0.35; return; }
      if (mv.state === 'pop') { if ((mv.wait -= DT) > 0) return; e.swGone = false; e.jumpH = 0; mv.state = 'done'; mv.show = 'erupt'; mv.showAt = w.t; mv.showFps = 11; if (w.k2Circle(e, e.x, e.y, S.r, S.k)) w.knockPlayer(e.x, e.y, S.push); w.emit({ t: 'swErupt', x: e.x, y: e.y, r: S.r }); w.emit({ t: 'shake', v: 6 }); mv.t = 0.6; return; }
      return; } },
  calves: { cd: 14, cd0: 3, when: () => 1.4,
    start(w, e, p, mv, ph) { const src = e, n = C.calves.n[ph];
      for (let i = 0; i < n; i++) w.k2Later(e, C.calves.wind + i * 0.2, () => { const a = k2ang(src, w.player) + (i - (n - 1) / 2) * 1.1;
        w.emit({ t: 'swSplash', x: src.x + Math.cos(a) * 20, y: src.y + Math.sin(a) * 12, r: 12 });
        w.k2Obj({ kind: 'swCalf', src, x: src.x + Math.cos(a) * 20, y: src.y + Math.sin(a) * 12, a, t: C.calves.life, seed: i,
          tick(w, o) { const pl = w.player, want = k2ang(o, pl), da = Math.atan2(Math.sin(want - o.a), Math.cos(want - o.a)); o.a += Math.max(-C.calves.turn * DT, Math.min(C.calves.turn * DT, da)); // 아기 고래: 휘어 헤엄쳐 와 들이받는다
            o.x += Math.cos(o.a) * C.calves.spd * DT; o.y += Math.sin(o.a) * C.calves.spd * DT * 0.8;
            if (dist(pl, o.x, o.y) < C.calves.r + (pl.r || 5)) { if (w.k2Hit(src, (q) => q === pl, C.calves.k, o.x, o.y)) w.knockPlayer(o.x, o.y, C.calves.push); w.emit({ t: 'swPop', x: o.x, y: o.y }); return false; } } }); });
      w.emit({ t: 'swSing', id: e.id, dur: C.calves.wind }); return C.calves.wind; }, dur: 0.5 },
  band: { cd: 12, cd0: 5, when: () => 1.2,
    start(w, e, p, mv, ph) { const src = e, n = C.band.n[ph], cc = center(w, e), horiz = w.rng.range(0, 1) < 0.5, dir = w.rng.range(0, 1) < 0.5 ? 1 : -1, bands = [];
      for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * C.band.w * 1.9 + (horiz ? p.y - cc.y : p.x - cc.x) * 0.6; bands.push(off); }
      w.emit({ t: 'swBandTele', cx: cc.x, cy: cc.y, horiz, dir, bands, w: C.band.w, span: C.band.span, dur: C.band.wind });
      w.k2Later(e, C.band.wind, () => w.k2Obj({ kind: 'swBand', src, cx: cc.x, cy: cc.y, horiz, dir, bands, t: C.band.t, cd: 0,
        tick(w, o) { const pl = w.player; for (const b of o.bands) { const inside = o.horiz ? Math.abs(pl.y - (o.cy + b)) < C.band.w / 2 : Math.abs(pl.x - (o.cx + b)) < C.band.w / 2; if (!inside) continue; // 띠 안이면 띠를 따라 밀려간다 (하늘 쪽으로)
            shove(w, o.horiz ? o.dir * C.band.push * DT : 0, o.horiz ? 0 : o.dir * C.band.push * DT); if ((o.cd -= DT) <= 0) { o.cd = 0.5; w.k2Hit(src, (q) => q === pl, C.band.k, pl.x, pl.y); } break; } } }));
      w.emit({ t: 'swHuff', id: e.id, dur: C.band.wind }); return C.band.wind; }, dur: 0.4 },
  drops: { cd: 7, when: () => 1.5,
    start(w, e, p, mv, ph) { mv.arms = C.drops.arms[ph]; mv.i = 0; mv.next = C.drops.wind; mv.a0 = k2ang(e, p); mv.t = C.drops.wind + C.drops.shots * C.drops.every + 0.4; w.emit({ t: 'swHuff', id: e.id, dur: C.drops.wind }); return 0; },
    tick(w, e, p, mv, el) { if (mv.i >= C.drops.shots || el < mv.next) return; mv.next += C.drops.every; const m = mouth(e); // 물방울이 바람개비처럼 돌며 뿜어진다
      for (let k = 0; k < mv.arms; k++) { const a = mv.a0 + (k / mv.arms) * 6.28 + mv.i * C.drops.spin; w.k2Shot(e, m.x, m.y, a, C.drops.spd, { k: C.drops.k, life: 1.8, rad: 4, hand: 'swDrop', seed: mv.i * 9 + k, status: 'chill' }); }
      mv.i++; return; } },
  inhale: { cd: 16, cd0: 6, when: (w, e, p, d) => d < C.inhale.reach ? 1.2 : 0,
    start(w, e, p, mv) { mv.t = C.inhale.wind + C.inhale.t + 0.5; w.emit({ t: 'swInhale', id: e.id, dur: C.inhale.wind + C.inhale.t, r: C.inhale.reach }); return C.inhale.wind; },
    tick(w, e, p, mv, el) { if (e.windT > 0) return; const pl = w.player, t = el - C.inhale.wind;
      if (t < C.inhale.t) { const d = dist(pl, e.x, e.y); if (d < C.inhale.reach && d > 20) { const b = k2ang(pl, e); shove(w, Math.cos(b) * C.inhale.pull * DT, Math.sin(b) * C.inhale.pull * DT); } return; } // 숨을 들이쉰다: 모두 끌려온다
      if (!mv.blown) { mv.blown = true; if (w.k2Circle(e, e.x, e.y, C.inhale.r, C.inhale.k)) w.knockPlayer(e.x, e.y, C.inhale.push); w.emit({ t: 'swExhale', x: e.x, y: e.y, r: C.inhale.r }); w.emit({ t: 'shake', v: 5 }); } return; } }, // → 크게 내쉬어 날려 보낸다
  thunder: { cd: 10, cd0: 4, when: (w, e, p, d) => d > 40 ? 1.6 : 0.6,
    start(w, e, p, mv, ph) { const T = C.thunder, n = T.n[ph], src = e, a0 = k2ang(e, p); // 등의 번개 흉터에 모은 번개가 고래에게서 내 쪽으로 차례로 떨어지고 끝의 셋은 내 둘레에
      w.emit({ t: 'swCharge', id: e.id, dur: T.wind });
      for (let i = 0; i < n; i++) w.k2Later(e, T.wind + i * T.every, () => { const pl = w.player, far = i < n - 3, D = Math.hypot(pl.x - src.x, pl.y - src.y), d = 34 + (D - 34) * (i / Math.max(1, n - 3)), side = (i % 2 ? 1 : -1) * 16, b = i * 2.1;
        const x = far ? src.x + Math.cos(a0) * d - Math.sin(a0) * side : pl.x + (i === n - 1 ? 0 : Math.cos(b) * 34), y = far ? src.y + Math.sin(a0) * d + Math.cos(a0) * side : pl.y + (i === n - 1 ? 0 : Math.sin(b) * 24);
        w.emit({ t: 'swBoltTele', x, y, r: T.r, dur: T.tele, seed: i }); w.k2Later(src, T.tele, () => { w.k2Circle(src, x, y, T.r, T.k, 'shock'); w.emit({ t: 'swBolt', x, y, r: T.r, seed: i }); w.emit({ t: 'shake', v: 2 }); }); });
      return T.wind; }, dur: 0.7 },
  twister: { cd: 15, cd0: 6, when: () => 1.4,
    start(w, e, p, mv, ph) { const T = C.twister, src = e, n = T.n[ph]; mv.t = T.wind + 0.3; // 용오름: 천천히 나를 따라오며 빨아들인다 · 닿으면 휘감겨 높이 날아간다
      for (let i = 0; i < n; i++) { const a = k2ang(e, p) + (n > 1 ? (i ? 1.1 : -1.1) : 0), q = w.k2Spot(e.x + Math.cos(a) * 58, e.y + Math.sin(a) * 44, 10); if (!q) continue; w.emit({ t: 'swTwistTele', x: q.x, y: q.y, r: T.r, dur: T.wind });
        w.k2Later(e, T.wind, () => w.k2Obj({ kind: 'swTwist', src, x: q.x, y: q.y, a, t: T.life, cd: 0,
          tick(w, o) { const pl = w.player, want = k2ang(o, pl), da = Math.atan2(Math.sin(want - o.a), Math.cos(want - o.a)), d = dist(pl, o.x, o.y); o.a += Math.max(-T.turn * DT, Math.min(T.turn * DT, da));
            const nx = o.x + Math.cos(o.a) * T.spd * DT, ny = o.y + Math.sin(o.a) * T.spd * 0.75 * DT; if (!w.blocked(nx, ny, 4)) { o.x = nx; o.y = ny; } else o.a += 2.2 * DT * 6; o.cd -= DT;
            if (d < T.reach && d > T.r && pl.dashT <= 0) { const b = k2ang(pl, o); shove(w, Math.cos(b) * T.pull * DT, Math.sin(b) * T.pull * DT); }
            if (d < T.r + (pl.r || 5) && o.cd <= 0) { o.cd = 1.4; if (w.k2Hit(src, (z) => z === pl, T.k, o.x, o.y)) { w.knockPlayer(o.x, o.y, T.push); w.emit({ t: 'swBonk', x: pl.x, y: pl.y }); } } } }), true); }
      w.emit({ t: 'swStir', id: e.id, dur: T.wind }); return 0; } },
  tide: { cd: 24, cd0: 2, ph: 2, when: () => 3,
    start(w, e, p, mv) { const src = e, cc = center(w, e), S = C.tide, waves = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ dx, dy, L: dx ? S.span : S.span * 0.7, side: dx ? S.span * 0.7 : S.span, gap: w.rng.range(-0.6, 0.6) * (dx ? S.span * 0.7 : S.span) })); // L: 가운데까지 거리 · side: 파도 길이의 절반 // 사방 끝에서 파도가 가운데로 · 파도마다 빈 틈 하나
      w.emit({ t: 'swTideTele', cx: cc.x, cy: cc.y, waves, span: S.span, gapW: S.gapW, dur: S.wind }); w.emit({ t: 'shake', v: 3 });
      w.k2Later(e, S.wind, () => w.k2Obj({ kind: 'swTide', src, cx: cc.x, cy: cc.y, waves, f: 1, t: S.span / S.spd, hit: false,
        tick(w, o) { o.f = Math.max(0, 1 - o.el * S.spd / S.span); if (o.hit) return; const pl = w.player;
          for (const v of o.waves) { const along = v.dx ? (pl.y - o.cy) : (pl.x - o.cx), across = v.dx ? (pl.x - o.cx) * v.dx : (pl.y - o.cy) * v.dy;
            if (Math.abs(across - o.f * v.L) < S.w / 2 + 4 && Math.abs(along - v.gap) > S.gapW / 2 && Math.abs(along) < v.side) { o.hit = true; if (w.k2Hit(src, (q) => q === pl, S.k, pl.x, pl.y)) w.knockPlayer(pl.x + v.dx * 30, pl.y + v.dy * 30, S.push); break; } } } }));
      w.emit({ t: 'swSing', id: e.id, dur: S.wind, big: true }); return S.wind; }, dur: 0.6 },
};

export const WHALE_KIT = { gap: [0.5, 0.9], melee: { r: 70, t: 1.8, use: ['tail', 'inhale', 'swallow'] }, skills: SK, extra: { dazed: { start(w, e, p, mv) { mv.t = e.kDaze || 1.8; e.takeK = 1.4; w.emit({ t: 'swDaze', id: e.id, dur: mv.t }); return 0; }, tick(w, e) { e.takeK = 1.4; } } } };
const kit = makeKit('whale', WHALE_KIT), baseTimers = kit.whaleTimers;
export const WhaleMethods = {
  ...kit,
  whaleTimers(e) { if (!e.mv && e.takeK && e.takeK !== 1) e.takeK = 1; const S = baseTimers.call(this, e); if (e.swGone && e.mv?.k !== 'shadow') { e.swGone = false; e.jumpH = 0; } return S; }, // 끊겨도 숨은 채 남지 않게
};
