// 50층 주인 사령술사 (engraveKing.ownKit = 'necro' · 아이디는 예전 각인의 왕 그대로) — 2026-12-24 다시 짬: 부하가 방패이고 무기다
//   부하를 앞에 세우고 그 뒤에 숨어 부린다 → 부하가 다 쓰러지면 지팡이 불이 꺼지며 주저앉는다(가장 큰 빈틈 broken) → 다시 일으킨다
//   쓰러진 부하는 뼈 더미로 남는다: 터지거나(boom) · 도로 일어서거나(raise) · 한데 뭉쳐 뼈 거인이 된다(giant · 3단계)
// 기술 열하나: raise 해골 벽 · archers 뒤쪽 궁수 · order 가라(부하가 차례로 뛰어든다) · lance 꽂힌 자리에서 해골이 일어나는 뼈 창 · wraith 벽을 지나는 망령
//   · hands 무덤 손(붙잡히면 order) · swipe 지팡이 후리기 · boom 뼈 더미 터뜨리기 · chain 영혼 사슬(2단계~ 받는 피해 절반) · sac 부하를 끌어다 들이마신다 · giant
// 그림 · 이펙트는 render/necrofx.js ('nm…' 사건 · k2Objs 의 nm 물건)
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const NM = {
  max: 4,
  raise: { wind: 0.55, climb: 0.55, n: [2, 3, 3], front: 48, gap: 38, atk: 0.42, hp: 0.034 },
  archers: { wind: 0.55, climb: 0.5, n: [1, 2, 2], atk: 0.36, hp: 0.022 },
  order: { wind: 0.42, step: 0.17, leap: 0.34, h: 20, r: 21, k: 0.95, reach: 210, far: 150, stun: 0.6, free: 2.2 },
  lance: { wind: 0.5, n: [1, 2, 3], gap: 0.32, spd: 420, len: 260, past: 60, w: 14, k: 1.15, root: 0.6 },
  wraith: { wind: 0.5, n: [2, 3, 4], gap: 0.16, spd: 66, life: 6, r: 12, k: 0.85 },
  hands: { wind: 0.55, r: 34, k: 0.9, bind: 1.15 },
  swipe: { wind: 0.34, arc: 1.9, len: 54, k: 1.15, push: 85 },
  boom: { wind: 0.62, step: 0.1, r: 48, n: [2, 3, 4], k: 1.35 },
  chain: { wind: 0.45, t: 9, cut: 0.5 },
  sac: { wind: 0.4, drag: 0.65, heal: 0.06, cut: 0.04, reach: 230, lost: 1.1 },
  giant: { wind: 0.7, rise: 1.15, hp: 0.11, atk: 0.8, spd: 42 },
  slam: { wind: 0.72, reach: 60, front: 32, r: 42, k: 1.5, rest: 0.9, cd: 1.1 },
  broken: [2.1, 1.9, 1.7],
  body: 14,
};
const C = NM, D2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mins = (w, e) => w.k2Minions(e), room = (w, e) => C.max - mins(w, e).length;
const bodies = (w, e, age = 0) => (w.k2Objs || []).filter((o) => o.kind === 'nmBody' && o.src === e && o.t > 0 && !o.armed && (o.el || 0) >= age);
const ready = (m) => !(m.riseT > 0) && !m.nm?.leap && !m.nm?.slam && !m.nm?.drag;
const cast = (w, e, k, dur) => { w.emit({ t: 'nmCast', id: e.id, k, dur }); return dur; };
// 무덤 하나에서 부하 하나: 지팡이에서 금이 달려가(run) 땅이 벌어지고 → 기어 올라와(climb) 제자리에 선다
function dig(w, e, id, q, o) {
  w.emit({ t: 'nmGrave', x0: e.x + e.dir * 8, y0: e.y + 2, x: q.x, y: q.y, run: o.run, body: !!o.body, dry: !!o.dry });
  w.k2Later(e, o.run, () => { if (room(w, e) <= 0) return; const m = w.k2Summon(e, id, q.x, q.y, o); m.nm = { boss: e, role: o.role, slot: o.slot }; m.riseT = m.riseMax = o.climb; m.invulnT = o.climb; m.atkCd = 0.4; m.shotCd = 0.9; m.dir = w.player.x > m.x ? 1 : -1; w.emit({ t: 'nmOpen', x: q.x, y: q.y, dur: o.climb, body: !!o.body }); });
}
const row = (w, e, p, n, i, front, gap) => { const a = k2ang(e, p), s = (i - (n - 1) / 2) * gap; return w.k2Spot(e.x + Math.cos(a) * front - Math.sin(a) * s, e.y + (Math.sin(a) * front + Math.cos(a) * s) * 0.8, 6); };

const SK = {
  raise: { cd: 8, cd0: 0.1, when: (w, e) => { const n = mins(w, e).filter((m) => m.nm?.role === 'wall' || m.nm?.giant).length; return room(w, e) <= 0 || n >= 2 ? 0 : n ? 1.6 : 7; },
    start(w, e, p, mv) { mv.t = C.raise.wind + C.raise.climb + 0.3; return cast(w, e, 'raise', C.raise.wind); },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.done) return; mv.done = true; const n = Math.min(C.raise.n[ph], room(w, e)), B = bodies(w, e, 0.6).filter((b) => !b.big && D2(b, e) < 220).sort((a, b) => D2(a, e) - D2(b, e)).slice(0, n); w.emit({ t: 'nmPlant', x: e.x + e.dir * 8, y: e.y + 2 });
      for (let i = 0; i < n; i++) { const b = B[i], q = b ? { x: b.x, y: b.y } : row(w, e, p, n, i, C.raise.front, C.raise.gap); if (!q) continue; if (b) b.t = 0; dig(w, e, 'skeleton', q, { role: 'wall', slot: i - (n - 1) / 2, run: 0.1 + i * 0.07, climb: C.raise.climb, atk: C.raise.atk, hp: C.raise.hp, body: !!b }); } } },
  archers: { cd: 13, cd0: 4, when: (w, e) => { const L = mins(w, e); return room(w, e) > 0 && L.length && !L.some((m) => m.nm?.role === 'arch') ? 1.8 : 0; },
    start(w, e, p, mv) { mv.t = C.archers.wind + C.archers.climb + 0.2; return cast(w, e, 'archers', C.archers.wind); },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.done) return; mv.done = true; const n = Math.min(C.archers.n[ph], room(w, e)); for (let i = 0; i < n; i++) { const s = n > 1 ? (i ? 1 : -1) : 0.8, q = row(w, e, p, 1, s * 1.25, 16, 40); if (q) dig(w, e, 'boneArcher', q, { role: 'arch', slot: s * 1.45, run: 0.08 + i * 0.08, climb: C.archers.climb, atk: C.archers.atk, hp: C.archers.hp }); } } },
  // 가라: 지팡이로 나를 가리키면 부하의 눈에 불이 붙고 차례로 뛰어든다 · 궁수는 부채꼴로 쏘고 · 거인은 내리친다 (헛디딘 해골은 잠깐 엎드려 있다)
  order: { cd: 5.2, cd0: 3, when: (w, e, p) => { const n = mins(w, e).filter((m) => ready(m) && D2(m, p) < C.order.reach).length; return n ? 1.6 + n : 0; },
    start(w, e, p, mv) { const L = mins(w, e).filter((m) => ready(m) && D2(m, p) < C.order.reach).sort((a, b) => D2(a, p) - D2(b, p)); if (!L.length) return false;
      L.forEach((m, i) => { const at = C.order.wind + i * C.order.step; if (m.nm.giant) return void (m.nm.slam = { st: 'wind', t: Math.max(at, C.slam.wind) + 0.1, ang: k2ang(m, p), dash: 90 }); m.nm.leap = { st: 'aim', t: at, max: at, arch: m.nm.role === 'arch' }; });
      for (const m of L) if (m.nm.slam) w.emit({ t: 'nmSlamTele', id: m.id, dur: m.nm.slam.t }); w.emit({ t: 'nmOrder', id: e.id, to: L.map((m) => m.id), dur: C.order.wind }); mv.t = C.order.wind + 0.5 + L.length * C.order.step; cast(w, e, 'order', C.order.wind); return C.order.wind; } },
  // 뼈 창: 머리 위에서 뼈가 모여 창이 되고 하나씩 날아온다 → 꽂힌 마지막 창에서 해골이 일어난다 (등 뒤를 막는다)
  lance: { cd: 6, cd0: 2, when: (w, e, p, d) => d > 74 ? 2.2 : 0.6,
    start(w, e, p, mv, ph) { const n = C.lance.n[ph], src = e; mv.t = C.lance.wind + (n - 1) * C.lance.gap + 0.5;
      for (let i = 0; i < n; i++) w.k2Obj({ kind: 'nmSpear', src, i, n, st: 'form', at: C.lance.wind + i * C.lance.gap, x: e.x, y: e.y, z: 54, a: k2ang(e, p), t: 9, seed: i,
        tick(w, o) { const pl = w.player;
          if (o.st === 'form') { o.x = src.x - src.dir * 7 + (i - (n - 1) / 2) * 17; o.y = src.y; o.z = 54 + (i % 2) * 7; if (!src.mv || src.mv.k !== 'lance') return false; if (o.at - o.el > 0.12) o.a = w.k2Lead(src, C.lance.spd, 0.6, o); if (o.el < o.at) return;
            o.st = 'fly'; o.ft = 0; o.go = 0; o.len = Math.min(w.rayLen(o.x, o.y, o.a, C.lance.len), D2(o, pl) + C.lance.past); w.emit({ t: 'nmThrow', x: o.x, y: o.y - o.z, a: o.a }); return; }
          if (o.st === 'fly') { o.ft += DT; const x0 = o.x, y0 = o.y, s = C.lance.spd * DT; o.go += s; o.x += Math.cos(o.a) * s; o.y += Math.sin(o.a) * s; o.z = Math.max(7, o.z - 280 * DT); if (!o.hit && w.k2Seg(src, x0, y0, o.x, o.y, C.lance.w, C.lance.k)) o.hit = true;
            if (o.go < o.len - 6) return; o.st = 'stuck'; o.z = 0; o.t = C.lance.root + (i === n - 1 ? 0.5 : 0.35); o.max = o.t; w.emit({ t: 'nmStick', x: o.x, y: o.y, a: o.a }); const q = i === n - 1 && room(w, src) > 0 && w.k2Spot(o.x, o.y, 6); if (q) dig(w, src, 'skeleton', q, { role: 'rear', slot: 0, run: C.lance.root, climb: 0.45, atk: C.raise.atk, hp: C.raise.hp, dry: true }); } } });
      return cast(w, e, 'lance', C.lance.wind); } },
  // 여민 망토를 확 펼치면 망령이 쏟아져 나와 벽을 지나 쫓아온다
  wraith: { cd: 11, cd0: 5, when: () => 1.5,
    start(w, e, p, mv, ph) { mv.n = C.wraith.n[ph]; mv.t = C.wraith.wind + mv.n * C.wraith.gap + 0.4; return cast(w, e, 'wraith', C.wraith.wind); },
    tick(w, e, p, mv, el) { if (e.windT > 0) return; const i = Math.floor((el - C.wraith.wind) / C.wraith.gap); mv.i ??= 0; if (i < mv.i || mv.i >= mv.n) return; const k = mv.i++, src = e, a = k2ang(e, p) + (k - (mv.n - 1) / 2) * 0.75;
      if (!k) w.emit({ t: 'nmCloak', id: e.id }); w.k2Obj({ kind: 'nmWraith', src, x: e.x + Math.cos(a) * 12, y: e.y - 2 + Math.sin(a) * 9, a, t: C.wraith.life, seed: k * 3,
        tick(w, o) { const pl = w.player, want = k2ang(o, pl), da = Math.atan2(Math.sin(want - o.a), Math.cos(want - o.a)); o.a += Math.max(-2 * DT, Math.min(2 * DT, da)); const sp = C.wraith.spd * (o.el < 0.35 ? 2.4 : Math.min(1.25, 0.8 + o.el * 0.1)); o.x += Math.cos(o.a) * sp * DT; o.y += Math.sin(o.a) * sp * DT * 0.8;
          if (Math.hypot(pl.x - o.x, (pl.y - o.y) / GROUND_RY) < C.wraith.r) { w.k2Hit(src, (q) => q === pl, C.wraith.k, o.x, o.y, 'curse'); w.emit({ t: 'nmWraithPop', x: o.x, y: o.y }); return false; } } }); } },
  // 무덤 손: 땅속에 손을 찔러 넣으면 내 발밑이 갈라지고 뼈손이 움켜쥔다 → 붙잡히면 부하가 뛰어든다 (sim/flow.js)
  hands: { cd: 8, cd0: 5, when: () => 1.7,
    start(w, e, p, mv) { const v = Math.hypot(p.walkVx || 0, p.walkVy || 0) || 1, k = Math.min(20, v * 0.24) / v; mv.x = p.x + (p.walkVx || 0) * k; mv.y = p.y + (p.walkVy || 0) * k; mv.t = C.hands.wind + 0.4; w.emit({ t: 'nmHandsTele', x: mv.x, y: mv.y, r: C.hands.r, dur: C.hands.wind }); return cast(w, e, 'hands', C.hands.wind); },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; w.emit({ t: 'nmHands', x: mv.x, y: mv.y, r: C.hands.r }); if (w.k2Circle(e, mv.x, mv.y, C.hands.r, C.hands.k)) { mv.won = true; const pl = w.player; pl.ccT = Math.max(pl.ccT || 0, C.hands.bind); pl.bindT = Math.max(pl.bindT || 0, C.hands.bind); w.emit({ t: 'nmGrip', dur: C.hands.bind }); } } },
  swipe: { cd: 2.4, when: (w, e, p, d) => d < 60 ? 3 : 0,
    start(w, e, p, mv) { mv.t = C.swipe.wind + 0.4; w.emit({ t: 'nmMist', x: e.x, y: e.y, ang: mv.ang, arc: C.swipe.arc, r: C.swipe.len, dur: C.swipe.wind }); return C.swipe.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; if (w.k2Fan(e, e.x, e.y, mv.ang, C.swipe.arc, C.swipe.len, C.swipe.k, 'curse')) { mv.won = true; w.knockPlayer(e.x, e.y, C.swipe.push); } w.emit({ t: 'nmSwipe', x: e.x, y: e.y - 14, ang: mv.ang, r: C.swipe.len, dir: e.dir }); } },
  // 뼈 더미 터뜨리기: 지팡이 불이 더미로 이어지고 · 더미가 떨며 둘레 땅이 갈라진다 → 갈라진 끝까지 터진다
  boom: { cd: 7, cd0: 3, when: (w, e, p) => { const B = bodies(w, e, 0.7); return !B.length ? 0 : B.some((b) => D2(b, p) < 84) ? 4 : B.length > 1 ? 1.2 : 0.4; },
    start(w, e, p, mv, ph) { const B = bodies(w, e, 0.5).sort((a, b) => D2(a, p) - D2(b, p)).slice(0, C.boom.n[ph]); if (!B.length) return false; mv.t = C.boom.wind + B.length * C.boom.step + 0.35;
      B.forEach((b, i) => { const at = C.boom.wind + i * C.boom.step, r = C.boom.r * (b.big ? 1.4 : 1); b.armed = at; b.t = Math.max(b.t, at + 0.2); b.arm0 = w.t; b.r = r; w.emit({ t: 'nmBoomTele', id: e.id, x: b.x, y: b.y, r, dur: at });
        w.k2Later(e, at, () => { b.t = 0; w.k2Circle(e, b.x, b.y, r, C.boom.k); w.emit({ t: 'nmBoom', x: b.x, y: b.y, r }); w.emit({ t: 'shake', v: 4 }); }); }); return cast(w, e, 'boom', C.boom.wind); } },
  chain: { cd: 15, ph: 1, when: (w, e) => mins(w, e).length >= 2 && !(e.nmChainT > 0) ? 3 : 0,
    start(w, e, p, mv) { mv.t = C.chain.wind + 0.4; return cast(w, e, 'chain', C.chain.wind); }, tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; e.nmChainT = C.chain.t; w.emit({ t: 'nmChainOn', id: e.id }); } },
  // 부하를 허공에 띄워 끌어다 들이마신다 (끌려가는 부하를 쓰러뜨리거나 세게 때리면 휘청인다)
  sac: { cd: 15, cd0: 8, when: (w, e) => e.hp < e.maxHp * 0.8 && mins(w, e).some((m) => ready(m) && !m.nm?.giant && D2(m, e) < C.sac.reach) ? 2.6 : 0,
    start(w, e, p, mv) { const m = mins(w, e).filter((q) => ready(q) && !q.nm?.giant).sort((a, b) => D2(a, e) - D2(b, e))[0]; if (!m || D2(m, e) > C.sac.reach) return false; mv.m = m; mv.x0 = m.x; mv.y0 = m.y; mv.hp0 = e.hp; m.nm.drag = true; mv.t = C.sac.wind + C.sac.drag + 0.6; mv.end = () => { m.nm.drag = false; if (!m.dead) m.flyT = 0; };
      e.dir = m.x > e.x ? 1 : -1; mv.ang = k2ang(e, m); w.emit({ t: 'nmSacTele', id: e.id, mid: m.id, dur: C.sac.wind + C.sac.drag }); return cast(w, e, 'sac', C.sac.wind); },
    tick(w, e, p, mv, el) { const m = mv.m; if (mv.ate) return; const q = Math.max(0, Math.min(1, (el - C.sac.wind) / C.sac.drag));
      if (m.dead || mv.hp0 - e.hp > e.maxHp * C.sac.cut) { mv.end(); w.emit({ t: 'nmSacCut', id: e.id, x: m.x, y: m.y }); e.mv = null; e.kRest = C.sac.lost; e.kRestRow = null; w.k2Start(e, w.player, 'necro', 'rest'); return true; }
      const k = q * q; m.moving = false; m.x = mv.x0 + (e.x + e.dir * 15 - mv.x0) * k; m.y = mv.y0 + (e.y + 1 - mv.y0) * k; m.flyMax = 1; m.flyT = 0.5; m.flyH = 26 * Math.min(1, el / C.sac.wind); if (q < 1) return;
      mv.ate = true; m.nmEaten = true; m.dead = true; m.hp = 0; const h = e.maxHp * C.sac.heal; e.hp = Math.min(e.maxHp, e.hp + h); w.emit({ t: 'nmSac', x: m.x, y: m.y - 24, id: e.id }); w.emit({ t: 'text', x: e.x, y: e.y - 44, text: `+${Math.round(h)}`, color: '#7be38a' }); } },
  // 뼈 거인: 서 있던 부하와 뼈 더미가 모두 날아가 하나로 맞춰진다
  giant: { cd: 26, cd0: 0.5, ph: 2, when: (w, e) => mins(w, e).some((m) => m.nm?.giant) ? 0 : 6,
    start(w, e, p, mv) { const a = k2ang(e, p), q = w.k2Spot(e.x + Math.cos(a) * 62, e.y + Math.sin(a) * 46, 14) || { x: e.x, y: e.y }, from = []; mv.q = q; mv.t = C.giant.wind + C.giant.rise + 0.15; e.nmHold = w.t + C.giant.wind + 0.3;
      for (const m of mins(w, e)) { from.push([m.x, m.y - 8]); m.nmEaten = true; m.dead = true; m.hp = 0; } for (const b of bodies(w, e)) { from.push([b.x, b.y - 4]); b.t = 0; } w.emit({ t: 'nmGather', x: q.x, y: q.y, from, dur: C.giant.wind }); w.emit({ t: 'shake', v: 4 }); return cast(w, e, 'giant', C.giant.wind); },
    tick(w, e, p, mv, el) { if (e.windT > 0) return; if (!mv.done) { mv.done = true; const m = w.k2Summon(e, 'boneGiant', mv.q.x, mv.q.y, { atk: C.giant.atk, hp: C.giant.hp }); m.nm = { boss: e, giant: true, cd: 0.6 }; m.riseT = m.riseMax = C.giant.rise; m.invulnT = C.giant.rise; m.row = ['rise', w.t, 6.4 / C.giant.rise, false]; m.dir = p.x > m.x ? 1 : -1; mv.g = m; w.emit({ t: 'nmGiantUp', x: m.x, y: m.y, dur: C.giant.rise }); w.emit({ t: 'shake', v: 6 }); }
      if (!mv.roar && el > C.giant.wind + C.giant.rise * 0.8) { mv.roar = true; w.emit({ t: 'nmRoar', x: mv.q.x, y: mv.q.y }); w.emit({ t: 'shake', v: 8 }); } } },
};
const EXTRA = {
  // 부하를 모두 잃었다: 지팡이 불이 꺼지고 주저앉는다
  broken: { start(w, e, p, mv, ph) { mv.t = C.broken[ph]; e.takeK = 1.4; w.emit({ t: 'nmBroken', id: e.id, x: e.x, y: e.y, dur: mv.t }); w.emit({ t: 'shake', v: 6 }); return 0; }, tick(w, e) { e.takeK = 1.4; } },
};
const snap = (w, e) => { e.nmBreak = false; e.k2Next = null; e.mv?.end?.(); e.mv = null; e.windT = 0; e.jumpH = 0; w.k2Start(e, w.player, 'necro', 'broken'); const S = e.necroK; S.cd.raise = Math.max(1.5, S.cd.raise); S.cd.giant = Math.max(9, S.cd.giant); e.mvCd = 0.25; };
export const NECRO_KIT = { gap: [0.4, 0.75], melee: { r: 58, t: 1.6, use: ['swipe', 'hands', 'boom'] }, skills: SK, extra: EXTRA, idle: (w, e) => { if (!e.nmBreak) return false; snap(w, e); return true; } };

const kit = makeKit('necro', NECRO_KIT), baseTimers = kit.necroTimers, baseTick = kit.necroTick;
export const NecroMethods = {
  ...kit,
  necroTimers(e) {
    const S = baseTimers.call(this, e), L = this.k2Minions(e), seen = (e.nmSeen ||= new Map()); let had = 0;
    for (const m of L) { seen.set(m.id, m); had += m.nm?.giant ? 3 : 1; } S.had = Math.max(S.had || 0, had);
    // 쓰러진 부하는 뼈 더미로 남는다 (들이마신 것 · 거인이 된 것은 빼고)
    for (const [id, m] of seen) if (m.dead) { seen.delete(id); if (m.nmEaten) { S.had = Math.min(S.had, 1); continue; } this.k2Obj({ kind: 'nmBody', src: e, x: m.x, y: m.y, t: C.body, big: !!m.nm?.giant, seed: id % 3, flip: m.dir || 1 }); this.emit({ t: 'nmFall', x: m.x, y: m.y, big: !!m.nm?.giant }); const B = bodies(this, e); if (B.length > 6) B[0].t = Math.min(B[0].t, 0.3); }
    if (!L.length && S.had >= 2 && !(e.nmHold > this.t)) { S.had = 0; e.nmBreak = true; }
    // 영혼 사슬: 부하가 살아 있는 동안 받는 피해 절반
    if (e.nmChainT > 0) { e.nmChainT -= DT; if (!L.length || e.nmChainT <= 0) { e.nmChainT = 0; e.takeK = 1; this.emit({ t: 'nmChainOff', id: e.id, x: e.x, y: e.y }); } else e.takeK = C.chain.cut; }
    return S;
  },
  necroTick(e, p, mv, ...a) { if (e.nmBreak && mv.k !== 'broken') { snap(this, e); return true; } return baseTick.call(this, e, p, mv, ...a); },
  // 부하의 움직임 (sim/enemyai.js 가 부른다 · true면 여기서 다 했다): 기어오르기 · 뛰어들기 · 벽으로 서기 · 거인
  nmTick(m, p, dist, frozen) {
    const N = m.nm, e = N.boss;
    if (m.riseT > 0) { m.riseT = Math.max(0, m.riseT - DT); m.moving = false; if (!m.riseT) m.row = null; return true; }
    if (N.drag) return true;
    if (frozen) { if (N.leap && N.leap.st !== 'fly') N.leap = null; if (!N.leap) return false; }
    if (N.giant) return this.nmGiant(m, p, dist);
    const L = N.leap; if (L) {
      L.t -= DT; m.moving = false; m.windT = 0;
      if (L.st === 'aim') { m.windT = Math.max(0.01, L.t); m.windMax = L.max; m.dir = p.x > m.x ? 1 : -1; if (L.t > 0) return true; m.windT = 0; if (L.arch) { this.enemyShot(m, k2ang(m, p), 3, 0.17); m.shotCd = 2; N.leap = null; return true; }
        const a = k2ang(m, p), d = Math.min(C.order.far, D2(m, p)), v = 0.22, q = this.k2Spot(m.x + Math.cos(a) * d + (d < C.order.far ? (p.walkVx || 0) * v : 0), m.y + Math.sin(a) * d + (d < C.order.far ? (p.walkVy || 0) * v : 0), 6) || { x: m.x, y: m.y };
        Object.assign(L, { st: 'fly', t: C.order.leap, x0: m.x, y0: m.y, x1: q.x, y1: q.y }); m.flyT = m.flyMax = C.order.leap; m.flyH = C.order.h; m.dir = q.x > m.x ? 1 : -1; this.emit({ t: 'nmLeap', id: m.id, x: m.x, y: m.y, x1: q.x, y1: q.y, r: C.order.r, dur: C.order.leap }); return true; }
      if (L.st === 'fly') { const k = 1 - Math.max(0, L.t) / C.order.leap; m.x = L.x0 + (L.x1 - L.x0) * k; m.y = L.y0 + (L.y1 - L.y0) * k; m.shotAt = this.t - 0.02; if (L.t > 0) return true; const hit = this.k2Circle(e, L.x1, L.y1, C.order.r, C.order.k); this.emit({ t: 'nmLand', x: L.x1, y: L.y1 }); L.st = 'down'; L.t = hit ? 0.25 : C.order.stun; return true; }
      if (L.t <= 0) { N.leap = null; N.free = C.order.free; } return true; }
    if (N.free > 0) { N.free -= DT; return false; } if (N.role === 'rear' || dist < 54) return false; // 가까이 오면 제 손으로 싸운다
    const a = Math.atan2(p.y - e.y, p.x - e.x), f = N.role === 'arch' ? 15 : C.raise.front, s = N.slot * C.raise.gap, tx = e.x + Math.cos(a) * f - Math.sin(a) * s - m.x, ty = e.y + (Math.sin(a) * f + Math.cos(a) * s) * 0.8 - m.y, l = Math.hypot(tx, ty);
    if (l > 150) return false; const sp = l < 7 ? 0 : Math.min(150, 46 + l * 1.5); m.moving = sp > 0; if (sp) { this.move(m, tx / l * sp * DT, ty / l * sp * DT); m.walkT += DT; } m.dir = p.x > m.x ? 1 : -1;
    if (N.role === 'arch' && m.shotCd <= 0 && dist < 230) { m.shotCd = 2.1; this.enemyShot(m, k2ang(m, p), 1, 0); } return true;
  },
  nmGiant(m, p, dist) {
    const N = m.nm, S = N.slam; m.moving = false; if (N.cd > 0) N.cd -= DT;
    if (S) { S.t -= DT;
      if (S.st === 'wind') { m.windT = Math.max(0.01, S.t); m.windMax ||= C.slam.wind; if (S.dash > 0 && dist > 46) { const v = Math.min(S.dash * DT / 0.5, dist - 46); this.move(m, Math.cos(k2ang(m, p)) * v, Math.sin(k2ang(m, p)) * v); } if (S.t > 0.16) { S.ang = k2ang(m, p); m.dir = Math.cos(S.ang) >= 0 ? 1 : -1; } if (S.t > 0) return true;
        m.windT = 0; const x = m.x + Math.cos(S.ang) * C.slam.front, y = m.y + Math.sin(S.ang) * C.slam.front * 0.7; if (this.k2Circle(N.boss, x, y, C.slam.r, C.slam.k)) this.knockPlayer(m.x, m.y, 70); this.emit({ t: 'nmSlam', x, y, r: C.slam.r }); this.emit({ t: 'shake', v: 7 }); S.st = 'rest'; S.t = C.slam.rest; return true; }
      if (S.t < C.slam.rest - 0.3 && !m.row) m.row = ['stuck', this.t, 7, true]; if (S.t <= 0) { N.slam = null; N.cd = C.slam.cd; m.row = null; } return true; }
    if (dist < C.slam.reach && !(N.cd > 0)) { N.slam = { st: 'wind', t: C.slam.wind, ang: k2ang(m, p) }; m.windMax = C.slam.wind; this.emit({ t: 'nmSlamTele', id: m.id, dur: C.slam.wind }); return true; }
    if (dist < 34) return true; const [ux, uy] = this.chaseDir(m), u = (m.walkT * 1.5) % 1, sp = C.giant.spd * (0.45 + 1.1 * Math.abs(Math.sin(u * Math.PI))); m.moving = true; m.walkT += DT; this.move(m, ux * sp * DT, uy * sp * DT); if (Math.abs(ux) > 0.15) m.dir = ux > 0 ? 1 : -1; return true;
  },
};
