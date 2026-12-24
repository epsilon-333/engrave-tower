// 55층 수호자 폭풍 새 (stormHarpy.ownKit = 'storm' · 2026-12-24 다시 씀 · 아이디는 예전 폭풍 하피 여왕 그대로): 스치고 간다 — 지나간 자리를 쫓아가 쳐라
//   나를 스치고 저 뒤까지 날아간다(1 · 2 · 3번) · 지나간 길에 바람이 남아 그 위에 서면 새 쪽으로 실려 간다 · 마지막엔 발톱으로 미끄러져 내려앉아 숨을 고른다 (가장 자주 오는 빈틈)
//   깃을 꽂으며 높이 지나갈 때는 거꾸로 — 뒤를 쫓으면 꽂힌 깃이 차례로 터진다 · 구름 위로 사라졌다 날개를 활짝 펴고 싸움터를 가로지른다(2단계~)
//   하늘에서 덮친다: 그림자가 나를 쫓다 멎은 자리에 내리꽂힌다 → 헛치면 부리째 박혀 버둥 · 맞으면 낚아채 솟구쳤다 떨어뜨린다
//   깃 부채꼴 · 돌풍 · 따라오는 회오리 · 돌며 쏘기 · 벼락을 제 몸에 맞고 땅으로 내지르기 · 폭풍의 눈(3단계: 둥지 안만 잔잔하다 → 끝나면 지쳐 쓰러진다)
// 이펙트는 render/stormfx.js ('sb…' 사건 · k2Objs 의 sb 물건) · 싸움터는 climbmap A.nest + render/skyisle.js
import { DT, TILE, GROUND_RY } from './world.js';
import { T_LIQUID } from './mapgen.js';
import { makeKit, k2ang } from './kit2.js';

export const SB = {
  dash: { wind: [0.48, 0.34], n: [1, 2, 3], spd: 470, past: 96, len: 310, r: 17, k: 1.25, push: 46 },
  wake: { T: 1.5, w: 34, v: 80 },
  carpet: { wind: 0.4, turn: 0.3, n: [1, 1, 2], spd: 265, past: 120, len: 330, h: 24, gap: 23, off: 8, lag: 0.62, step: 0.066, r: 24, k: 0.9 },
  vanish: { crouch: 0.22, up: 0.28, gone: [0.55, 0.32], n: [1, 1, 2], tele: 0.55, spd: 660, half: 250, w: 29, k: 1.4, push: 84 },
  dive: { crouch: 0.24, up: 0.26, hunt: [0.8, 0.7, 0.6], spd: 170, lock: 0.26, fall: 0.12, r: 40, core: 21, k: 0.95, ck: 0.7, stuck: [1.35, 1.25, 1.15], takeK: 1.35 },
  snatch: { up: 0.5, T: 0.95, h: 74, far: 90, fly: 0.36, k: 1.1, off: 190 },
  fan: { wind: 0.42, n: [5, 7, 9], arc: 1.15, spd: 265, k: 0.75, again: 0.22 },
  gust: { wind: 0.5, arc: 1.35, len: 150, k: 0.5, push: 150 },
  twister: { wind: 0.5, n: [1, 2, 2], spd: 76, life: 5.5, r: 23, tick: 0.45, k: 0.5, pull: 28 },
  circle: { wind: 0.28, t: 2.3, rad: 118, spd: 2.4, every: [0.36, 0.3, 0.24], k: 0.6 },
  screech: { wind: 0.78, zap: 0.15, r: 92, k: 1.2, stun: 0.55 },
  eye: { fly: 320, wind: 1.15, t: 5, r0: 62, r1: 190, tick: 0.5, k: 0.55, spin: 46, beat: 1.25, raise: 0.42, push: 44, bk: 0.2 },
};
const C = SB, PI2 = Math.PI * 2;
const only = (w) => (q) => q === w.player;
const show = (w, mv, k, fps = 11, loop = null, from = 0) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; };
const hide = (e, on) => { e.kGone = on; e.invulnT = on ? 0.3 : 0; };
const face = (e, a) => { e.dir = Math.cos(a) >= 0 ? 1 : -1; };
const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
// 땅: 벽도 허공도 아닌 곳 · 가장 가까운 땅
const land = (w, x, y, r = 8) => !w.blocked(x, y, r) && !(w.voidZone && w.tileAt(x, y + 3) === T_LIQUID);
const landNear = (w, x, y, far = 140) => { if (land(w, x, y)) return { x, y }; for (let d = 10; d <= far; d += 10) for (let i = 0; i < 16; i++) { const a = i / 16 * PI2, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (land(w, X, Y)) return { x: X, y: Y }; } return null; };
const seize = (p) => { p.castT = 0; p.castSkill = null; p.channel = null; p.charging = null; p.rush = null; p.combo = null; p.dance = null; p.windupT = 0; p.bowDraw = null; p.dashT = 0; p.kb = null; p.motion = null; p.moving = false; p.shadowWalk = null; };
const feather = (w, e, a, spd, k, seed) => w.k2Shot(e, e.x + Math.cos(a) * 10, e.y - 8, a, spd, { k, life: 1.4, rad: 5, hand: 'sbFeather', seed, status: 'bleed' });
const center = (w) => { const N = w.map.nest, c = w.map.climb?.center; return N ? { x: N.x * TILE + 8, y: N.y * TILE + 8 } : c || { x: w.player.x, y: w.player.y }; };
const turnTo = (w, e, k) => { e.mv = null; w.k2Start(e, w.player, 'storm', k); return true; };

// 곧게 가로지른다: 나를 지나 past 만큼 더 · 마지막이면 땅에서 끝나게 길이를 고른다
function lane(w, e, mv, K, T, last, lead) {
  const pl = w.player, d = Math.hypot(pl.x - e.x, pl.y - e.y), a = d < 24 ? mv.ang : lead ? w.k2Lead(e, K.spd, 0.55) : k2ang(e, pl), c = Math.cos(a), s = Math.sin(a), max = w.k2Ray(e, a, K.len); let L = Math.min(max, Math.max(150, d + K.past));
  if (last) for (const o of [0, 10, -10, 20, -20, 30, -30, 40, -40, 55, -55]) { const l = L + o; if (l <= max && l > d + 30 && land(w, e.x + c * l, e.y + s * l)) { L = l; break; } }
  mv.ang = a; mv.L = L; mv.go = 0; mv.hit = false; face(e, a); if (T) w.emit({ t: 'sbPath', id: e.id, x: e.x, y: e.y, a, len: L, w: K.r || 14, dur: T }); return L;
}
const glide = (w, e, mv, spd) => { const s = Math.min(spd * DT, mv.L - mv.go); mv.go += spd * DT; const ok = w.k2Move(e, e.x + Math.cos(mv.ang) * s, e.y + Math.sin(mv.ang) * s); if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.032; w.emit({ t: 'sbTrail', x: e.x, y: e.y, a: mv.ang, h: e.jumpH || 0 }); } return ok && mv.go < mv.L; };
// 허공 위에서 끝났으면 가장 가까운 땅으로 미끄러져 내린다 · false 면 다 왔다
const settle = (w, e, mv, spd = 280) => { mv.to ||= landNear(w, e.x, e.y); mv.sT = (mv.sT || 0) + DT; const q = mv.to; if (!q || mv.sT > 0.7) return false; const d = Math.hypot(q.x - e.x, q.y - e.y), s = spd * DT; if (d <= s) { e.x = q.x; e.y = q.y; return false; } e.x += (q.x - e.x) / d * s; e.y += (q.y - e.y) / d * s; return true; };
// 지나간 길에 남는 바람: 그 위에 서면 새가 간 쪽으로 실려 간다 (허공 쪽으로는 밀지 않는다)
const wake = (w, e, mv) => { const c = Math.cos(mv.ang), s = Math.sin(mv.ang), i = mv.i; return w.k2Obj({ kind: 'sbWake', src: e, keep: true, x: e.x, y: e.y, a: mv.ang, len: 0, t: 30, tick(_, o) {
  if (!o.done) { if (e.mv === mv && mv.i === i && mv.st === 'go') { o.len = mv.go; o.t = 30; } else { o.done = true; o.t = C.wake.T; } }
  const pl = w.player, dx = pl.x - o.x, dy = pl.y - o.y, u = dx * c + dy * s; if (u < -4 || u > o.len - 14 || Math.abs(-dx * s + dy * c) > C.wake.w / 2 || pl.held || pl.flung || pl.down || pl.kb || pl.dashT > 0) return;
  const q = C.wake.v * Math.min(1, o.t / 0.6) * DT, x = pl.x + c * q, y = pl.y + s * q; if (land(w, x + c * 7, y + s * 7, pl.r || 5)) { pl.x = x; pl.y = y; } } }); };

const SK = {
  // 스침: 웅크렸다 창처럼 날아가 나를 스치고 저 뒤에 내린다 · 단계마다 한 번씩 더 되돌아온다
  dash: { cd: 4.5, cd0: 0.6, when: (w, e, p, d) => d > 60 ? 3 : 1.4,
    start(w, e, p, mv, ph) { const K = C.dash; mv.t = 30; mv.n = K.n[ph]; mv.i = 0; lane(w, e, mv, K, K.wind[0], mv.n === 1, true); return K.wind[0]; },
    tick(w, e, p, mv) { const K = C.dash, pl = w.player; if (e.windT > 0) return true;
      if (mv.st === 'turn') { if ((mv.wait -= DT) > 0) return true; mv.st = null; }
      if (!mv.st) { mv.st = 'go'; show(w, mv, 'dash', 14, [3, 7]); w.emit({ t: 'sbGo', x: e.x, y: e.y, a: mv.ang }); wake(w, e, mv); }
      if (mv.st === 'go') {
        if (!mv.hit && dist(pl, e.x, e.y) < K.r + (pl.r || 5)) { mv.hit = true; const sd = Math.sign(-(pl.x - e.x) * Math.sin(mv.ang) + (pl.y - e.y) * Math.cos(mv.ang)) || 1; if (w.k2Hit(e, only(w), K.k, e.x, e.y)) { mv.won = true; w.knockPlayer(e.x, e.y, K.push, { ang: mv.ang + sd * 0.9 }); w.emit({ t: 'sbSlash', x: pl.x, y: pl.y, a: mv.ang }); } }
        if (glide(w, e, mv, K.spd)) return true; mv.i++;
        if (mv.i < mv.n) { mv.st = 'turn'; mv.wait = K.wind[1]; lane(w, e, mv, K, K.wind[1], mv.i === mv.n - 1, true); show(w, mv, 'dash', 9, null); return true; }
        mv.st = 'end'; show(w, mv, 'rest', 11, [0, 2]); }
      if (settle(w, e, mv)) return true; w.emit({ t: 'sbLand', x: e.x, y: e.y, a: mv.ang }); return false; } },
  // 융단 깃: 조금 높이 지나가며 깃을 꽂는다 → 처음 꽂힌 것부터 차례로 터지며 새를 쫓아온다 (이번에는 뒤를 쫓으면 맞는다)
  carpet: { cd: 9, cd0: 2.5, when: (w, e, p, d) => d > 50 ? 2.2 : 1,
    start(w, e, p, mv, ph) { const K = C.carpet; mv.t = 30; mv.n = K.n[ph]; mv.i = 0; lane(w, e, mv, K, 0, false, false); w.emit({ t: 'sbShed', id: e.id, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el) { const K = C.carpet, bob = Math.sin(el * 11) * 1.6;
      if (e.windT > 0) { e.jumpH = K.h * (1 - e.windT / K.wind); return true; }
      if (mv.st === 'turn') { e.jumpH = K.h + bob; if ((mv.wait -= DT) > 0) return true; mv.st = null; }
      if (mv.st === 'down') { e.jumpH = Math.max(0, e.jumpH - 130 * DT); return e.jumpH > 0; }
      if (!mv.st) { mv.st = 'go'; mv.q = 0; mv.j = 0; mv.t0 = w.t + K.lag; }
      e.jumpH = K.h + bob; mv.q -= K.spd * DT;
      if (mv.q <= 0) { mv.q += K.gap; const j = mv.j++, sd = j % 2 ? 1 : -1, x = e.x - Math.sin(mv.ang) * K.off * sd, y = e.y + Math.cos(mv.ang) * K.off * sd;
        if (land(w, x, y, 3)) w.k2Obj({ kind: 'sbQuill', src: e, x, y, z: K.h + 14, i: j, t: mv.t0 + j * K.step - w.t + DT, tick(_, o) { if (o.t > DT * 1.01) return; w.k2Circle(e, o.x, o.y, K.r, K.k, 'shock'); w.emit({ t: 'sbPop', x: o.x, y: o.y, r: K.r, i: j }); if (j % 3 === 0) w.emit({ t: 'shake', v: 2 }); return false; } }); }
      if (glide(w, e, mv, K.spd)) return true; mv.i++;
      if (mv.i < mv.n) { mv.st = 'turn'; mv.wait = K.turn; lane(w, e, mv, K, 0, false, false); return true; }
      mv.st = 'down'; return true; } },
  // 가로지르기: 구름 위로 사라졌다가 날개를 끝까지 펴고 싸움터를 넓게 가른다 (3단계 두 번 · 두 번째는 다른 쪽에서)
  vanish: { cd: 13, cd0: 3, ph: 1, when: () => 1.7,
    start(w, e, p, mv, ph) { mv.t = 30; mv.n = C.vanish.n[ph]; mv.i = 0; mv.base = w.rng.range(-0.3, 0.3) + (w.rng.chance(0.5) ? Math.PI : 0); show(w, mv, 'dive', 1, [0, 1]); return C.vanish.crouch; },
    tick(w, e, p, mv) { const K = C.vanish, pl = w.player; if (e.windT > 0) return true;
      if (!mv.st) { mv.st = 'up'; mv.q = 0; show(w, mv, 'dive', 9, null, 1); w.emit({ t: 'sbLift', x: e.x, y: e.y }); } mv.q += DT;
      if (mv.st === 'up') { e.jumpH = 260 * (mv.q / K.up) ** 1.7; if (mv.q < K.up) return true; mv.st = 'gone'; mv.q = 0; hide(e, true); e.jumpH = 0; w.emit({ t: 'sbGone', x: e.x, y: e.y }); return true; }
      if (mv.st === 'gone') { hide(e, true); if (mv.q < K.gone[mv.i ? 1 : 0]) return true; const a = mv.base + (mv.i ? Math.PI / 2 * (pl.y > center(w).y ? -1 : 1) : 0), c = Math.cos(a), s = Math.sin(a), x = pl.x + (pl.walkVx || 0) * 0.25, y = pl.y + (pl.walkVy || 0) * 0.25;
        e.x = x - c * K.half; e.y = y - s * K.half; mv.ang = a; mv.go = 0; mv.hit = false; face(e, a); mv.st = 'tele'; mv.q = 0; w.emit({ t: 'sbSweepTele', x: e.x, y: e.y, a, len: K.half * 2, w: K.w, dur: K.tele }); return true; }
      if (mv.st === 'tele') { hide(e, true); if (mv.q < K.tele) return true; hide(e, false); mv.st = 'go'; show(w, mv, 'soar', 12, 'all'); w.emit({ t: 'sbGo', x: e.x, y: e.y, a: mv.ang, wide: true }); }
      if (mv.st === 'go') { const v = K.spd * DT, c = Math.cos(mv.ang), s = Math.sin(mv.ang), dx = pl.x - e.x, dy = pl.y - e.y, u = dx * c + dy * s, o = -dx * s + dy * c; mv.go += v; e.x += c * v; e.y += s * v; e.moving = true; e.jumpH = 8 + Math.sin(mv.q * 20);
        if (!mv.hit && u > -16 && u < v + 18 && Math.abs(o) < K.w + (pl.r || 5)) { mv.hit = true; if (w.k2Hit(e, only(w), K.k, e.x, e.y)) { w.knockPlayer(e.x, e.y, K.push, { ang: mv.ang + (o >= 0 ? 1 : -1) * 1.15 }); w.emit({ t: 'sbSlash', x: pl.x, y: pl.y, a: mv.ang, big: true }); } }
        if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.028; w.emit({ t: 'sbTrail', x: e.x, y: e.y, a: mv.ang, h: e.jumpH, wide: true }); }
        if (mv.go < K.half * 2) return true; mv.i++; if (mv.i < mv.n) { mv.st = 'gone'; mv.q = 0; hide(e, true); return true; } mv.st = 'back'; mv.to = landNear(w, e.x, e.y, 260) || center(w); }
      e.jumpH = Math.max(0, e.jumpH - 40 * DT); show(w, mv, 'run', 12, 'all'); mv.sT = 0; return settle(w, e, mv, 300); } },
  // 덮치기: 하늘로 솟고 → 커지는 그림자가 나를 쫓다 멎은 자리에 발톱부터 내리꽂힌다
  dive: { cd: 7.5, cd0: 1.5, when: (w, e, p, d) => d > 40 ? 2.2 : 1.2,
    start(w, e, p, mv) { mv.t = 30; show(w, mv, 'dive', 1, [0, 1]); return C.dive.crouch; },
    tick(w, e, p, mv, el, ph) { const K = C.dive, pl = w.player; if (e.windT > 0) return true;
      if (!mv.st) { mv.st = 'up'; mv.q = 0; show(w, mv, 'dive', 9, null, 1); w.emit({ t: 'sbLift', x: e.x, y: e.y }); } mv.q += DT;
      if (mv.st === 'up') { e.jumpH = 260 * (mv.q / K.up) ** 1.7; if (mv.q < K.up) return true; mv.st = 'hunt'; mv.q = 0; hide(e, true); e.jumpH = 0; mv.sh = w.k2Obj({ kind: 'sbShade', src: e, x: e.x, y: e.y, dir: e.dir, t: 30, u: 0, r: K.r, tick: () => e.mv === mv && mv.st !== 'hit' }); return true; }
      const T = K.hunt[ph], S = mv.sh;
      if (mv.st === 'hunt') { hide(e, true); const dx = pl.x - e.x, dy = pl.y - e.y, d = Math.hypot(dx, dy), v = Math.min(d, K.spd * (1 + d / 160) * DT); if (d > 0.5) { e.x += dx / d * v; e.y += dy / d * v; } if (Math.abs(dx) > 5) S.dir = e.dir = dx > 0 ? 1 : -1; S.x = e.x; S.y = e.y; S.u = mv.q / (T + K.lock); if (mv.q >= T) { mv.st = 'lock'; mv.q = 0; const q = landNear(w, e.x, e.y, 60); if (q) { e.x = S.x = q.x; e.y = S.y = q.y; } S.lock = true; w.emit({ t: 'sbLock', x: e.x, y: e.y, r: K.r }); } return true; }
      if (mv.st === 'lock') { hide(e, true); S.u = (T + mv.q) / (T + K.lock); if (mv.q < K.lock) return true; hide(e, false); mv.st = 'fall'; mv.q = 0; show(w, mv, 'dive', 16, [3, 5]); }
      if (mv.st === 'fall') { e.jumpH = 230 * (1 - Math.min(1, mv.q / K.fall)); if (mv.q < K.fall) return true; mv.st = 'hit'; e.jumpH = 0; const d = dist(pl, e.x, e.y); w.emit({ t: 'sbImpact', x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.05, id: e.id });
        if (d < K.core + (pl.r || 5) && !pl.down && w.k2Hit(e, only(w), K.ck, e.x, e.y, null, { sure: true })) return turnTo(w, e, 'snatch'); // 발톱 한가운데: 낚아챈다
        if (w.k2Circle(e, e.x, e.y, K.r, K.k)) w.knockPlayer(e.x, e.y, 56); e.kStuck = K.stuck[ph]; return turnTo(w, e, 'stuck'); }
      return true; } },
  // 깃 부채꼴: 날개를 쓸어 칼깃을 뿌린다 · 2단계부터 반 칸 어긋난 두 번째가 뒤따른다
  fan: { cd: 5, cd0: 1.2, when: (w, e, p, d) => d > 56 ? 2 : 0.8,
    start(w, e, p, mv, ph) { const K = C.fan, n = K.n[ph]; mv.t = K.wind + (ph ? 0.6 : 0.4); w.emit({ t: 'sbWing', id: e.id, dur: K.wind, side: true });
      const go = (a0, m) => { for (let i = 0; i < m; i++) feather(w, e, a0 + (i / (m - 1) - 0.5) * K.arc * (m - 1) / (n - 1), K.spd, K.k, i); w.emit({ t: 'sbFlap', id: e.id, x: e.x, y: e.y, a: a0 }); };
      w.k2Later(e, K.wind, () => { if (e.mv !== mv) return; mv.a0 = w.k2Lead(e, K.spd, 0.6, { x: e.x, y: e.y - 8 }); go(mv.a0, n); }); if (ph) w.k2Later(e, K.wind + K.again, () => { if (e.mv !== mv) return; show(w, mv, 'fan', 12, null, 2); go(mv.a0, n - 1); }); return K.wind; } },
  // 돌풍: 날개를 다 젖혔다 한꺼번에 친다 — 밀려난 쪽으로 곧장 날아온다
  gust: { cd: 6, cd0: 1, when: (w, e, p, d) => d < 116 ? 2 : 0,
    start(w, e, p, mv) { const K = C.gust; mv.g = Math.atan2(Math.sin(mv.ang) / GROUND_RY, Math.cos(mv.ang)); w.emit({ t: 'sbGustTele', id: e.id, x: e.x, y: e.y, ang: mv.g, arc: K.arc, r: K.len, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.gust; mv.won = w.k2Fan(e, e.x, e.y, mv.g, K.arc, K.len, K.k); if (mv.won) w.knockPlayer(e.x, e.y, K.push); w.emit({ t: 'sbGust', x: e.x, y: e.y, ang: mv.g, r: K.len, arc: K.arc }); w.emit({ t: 'shake', v: 3 }); } },
  // 회오리: 졸졸 따라온다 · 가까우면 빨려 든다
  twister: { cd: 12, cd0: 3, when: (w) => (w.k2Objs || []).some((o) => o.kind === 'sbTwister') ? 0 : 1.5,
    start(w, e, p, mv, ph) { const K = C.twister, n = K.n[ph]; w.emit({ t: 'sbWing', id: e.id, dur: K.wind });
      w.k2Later(e, K.wind, () => { for (let i = 0; i < n; i++) { const a = k2ang(e, w.player) + (i - (n - 1) / 2) * 2.3;
        w.k2Obj({ kind: 'sbTwister', src: e, x: e.x + Math.cos(a) * 36, y: e.y + Math.sin(a) * 25, t: K.life, cd: 0.3, seed: i * 3,
          tick(_, o) { const pl = w.player, b = k2ang(o, pl), d = dist(pl, o.x, o.y), v = K.spd * Math.min(1, o.el * 1.6) * DT, x = o.x + Math.cos(b) * v, y = o.y + Math.sin(b) * v; if (!w.blocked(x, y, 4)) { o.x = x; o.y = y; }
            if (pl.held || pl.flung) return; if (d < 72 && d > 4) { const q = K.pull * DT * (1 - d / 72) * 1.6, X = pl.x - Math.cos(b) * q, Y = pl.y - Math.sin(b) * q; if (land(w, X, Y, pl.r || 5)) { pl.x = X; pl.y = Y; } }
            if ((o.cd -= DT) <= 0 && d < K.r + (pl.r || 5)) { o.cd = K.tick; w.k2Hit(e, only(w), K.k, o.x, o.y, 'shock'); } } }); } }); return K.wind; }, dur: 0.35 },
  // 돌며 쏘기: 나를 크게 감아 돌며 깃을 뿌린다
  circle: { cd: 11, cd0: 4, when: (w, e, p, d) => d < 210 ? 1.5 : 0,
    start(w, e, p, mv, ph) { const K = C.circle; mv.a = Math.atan2((e.y - p.y) / 0.7, e.x - p.x); mv.sp = w.rng.chance(0.5) ? -1 : 1; mv.fire = K.wind; mv.t = K.t; mv.i = 0; mv.every = K.every[ph]; w.emit({ t: 'sbShed', id: e.id, dur: 0.3 }); return 0; },
    tick(w, e, p, mv) { const K = C.circle, pl = w.player; mv.a += mv.sp * K.spd * DT; const dx = pl.x + Math.cos(mv.a) * K.rad - e.x, dy = pl.y + Math.sin(mv.a) * K.rad * 0.7 - e.y, d = Math.hypot(dx, dy), s = Math.min(d, 310 * DT);
      if (d > 1 && !w.k2Move(e, e.x + dx / d * s, e.y + dy / d * s)) mv.sp = -mv.sp; if (Math.abs(dx) > 1) e.dir = dx > 0 ? 1 : -1;
      if ((mv.fire -= DT) <= 0 && mv.t > 0.12) { mv.fire = mv.every; feather(w, e, w.k2Lead(e, 245, 0.35, { x: e.x, y: e.y - 8 }), 245, K.k, mv.i++); w.emit({ t: 'sbFling', x: e.x, y: e.y }); }
      if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.05; w.emit({ t: 'sbTrail', x: e.x, y: e.y, a: Math.atan2(dy, dx), h: 0, thin: true }); } } },
  // 천둥 울음: 부리를 들어 벼락을 부르고 → 제 몸에 맞은 번개를 땅으로 내지른다 · 맞으면 굳고 곧장 하늘에서 덮친다
  screech: { cd: 9, cd0: 2, when: (w, e, p, d) => d < 86 ? 1.8 : 0,
    start(w, e) { const K = C.screech; w.emit({ t: 'sbScreechTele', id: e.id, x: e.x, y: e.y, r: K.r, dur: K.wind }); return K.wind; }, dur: 0.5,
    tick(w, e, p, mv) { const K = C.screech, pl = w.player; if (e.windT <= K.zap && !mv.z) { mv.z = true; w.emit({ t: 'sbStrike', id: e.id, x: e.x, y: e.y }); w.emit({ t: 'shake', v: 3 }); } if (e.windT > 0 || mv.on) return; mv.on = true;
      mv.won = w.k2Circle(e, e.x, e.y, K.r, K.k, 'shock'); if (mv.won) pl.ccT = Math.max(pl.ccT || 0, K.stun); w.emit({ t: 'sbScreech', id: e.id, x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 7 }); } },
  // 폭풍의 눈: 둥지로 날아가 먹구름을 두른다 — 둥지 안만 잔잔하다 · 새는 그 안에서 날개를 쳐 나를 밖으로 밀어낸다
  eye: { cd: 26, cd0: 1.5, ph: 2, when: () => 3,
    start(w, e, p, mv) { mv.t = 30; mv.st = 'to'; mv.to = center(w); face(e, k2ang(e, mv.to)); show(w, mv, 'soar', 12, 'all'); return 0; },
    tick(w, e, p, mv) { const K = C.eye, pl = w.player; mv.q = (mv.q || 0) + DT;
      if (mv.st === 'to') { mv.sT = 0; if (mv.q < 1.4 && settle(w, e, mv, K.fly)) return true; mv.st = 'call'; mv.q = 0; show(w, mv, 'eye', 9, [1, 7]); w.emit({ t: 'sbEyeTele', id: e.id, x: e.x, y: e.y, r0: K.r0, r1: K.r1, dur: K.wind }); w.emit({ t: 'shake', v: 4 }); return true; }
      if (mv.st === 'call') { if (mv.q < K.wind) return true; mv.st = 'on'; mv.q = 0; mv.b = 0.5; show(w, mv, 'eye', 11, null, 7);
        w.k2Obj({ kind: 'sbEye', src: e, x: e.x, y: e.y, t: K.t, cd: 0.1, r0: K.r0, r1: K.r1, tick(_, o) { if (e.mv !== mv) o.t = Math.min(o.t, 0.4); const d = dist(pl, o.x, o.y), a = k2ang(o, pl); if (o.t < 0.35 || d < K.r0 || d > K.r1 || pl.held || pl.flung) return;
          const q = K.spin * DT, X = pl.x - Math.sin(a) * q, Y = pl.y + Math.cos(a) * q * GROUND_RY; if (land(w, X, Y, pl.r || 5)) { pl.x = X; pl.y = Y; } if ((o.cd -= DT) <= 0) { o.cd = K.tick; w.k2Hit(e, only(w), K.k, pl.x, pl.y, 'shock'); w.emit({ t: 'sbZap', x: pl.x, y: pl.y }); } } }); return true; }
      if (mv.q >= K.t) return false; mv.b -= DT; // 날갯짓: 들었다(0.42초) 친다 → 눈 밖으로 밀린다
      if (mv.b <= K.raise && !mv.up) { mv.up = true; e.dir = pl.x >= e.x ? 1 : -1; mv.turn = true; show(w, mv, 'gust', 7, null); w.emit({ t: 'sbWing', id: e.id, dur: K.raise, big: true }); }
      if (mv.b <= 0) { mv.b = K.beat; mv.up = false; show(w, mv, 'gust', 11, null, 3); w.emit({ t: 'sbBeat', x: e.x, y: e.y, r: K.r0 }); w.emit({ t: 'shake', v: 2 }); if (dist(pl, e.x, e.y) < K.r0 + 8 && !pl.held && !pl.flung) { w.k2Hit(e, only(w), K.bk, e.x, e.y); w.knockPlayer(e.x, e.y, K.push); } }
      return true; } },
};

const EXTRA = {
  // 낚아챘다: 움켜쥐고 솟구쳐 둥지 쪽으로 날다가 떨어뜨린다
  snatch: {
    start(w, e, p, mv) { const pl = w.player, K = C.snatch, c = center(w), a = k2ang(e, c), D = Math.min(K.far, Math.hypot(c.x - e.x, c.y - e.y)); mv.t = 30; mv.sx = e.x; mv.sy = e.y; for (const m of [1, 0.75, 0.5, 0.25, 0]) { mv.tx = e.x + Math.cos(a) * D * m; mv.ty = e.y + Math.sin(a) * D * m; if (land(w, mv.tx, mv.ty)) break; } mv.ang = D < 8 ? (e.dir > 0 ? 0 : Math.PI) : a; face(e, mv.ang); seize(pl); pl.air = 0; pl.held = { id: e.id, k: 'snatch' }; show(w, mv, 'snatch', 13, [0, 6]); w.emit({ t: 'sbCatch', id: e.id, x: e.x, y: e.y }); return 0; },
    tick(w, e, p, mv, el) { const K = C.snatch, pl = w.player;
      if (el < K.T) { const u = Math.min(1, el / K.up), v = el / K.T, q = v * v * (3 - 2 * v); e.jumpH = K.h * (1 - (1 - u) ** 2) + Math.sin(el * 13) * 2; e.x = mv.sx + (mv.tx - mv.sx) * q; e.y = mv.sy + (mv.ty - mv.sy) * q; pl.x = e.x; pl.y = e.y + 0.5; pl.ccT = Math.max(pl.ccT || 0, 0.06); pl.kb = null; return true; }
      if (!mv.on) { mv.on = true; pl.held = null; pl.air = 0; mv.h0 = e.jumpH; show(w, mv, 'snatch', 10, [6, 7]); const x = e.x, y = e.y; pl.flung = { t: 0, T: K.fly, x1: x, y1: y, x2: x, y2: y, h: 0, z0: K.h + 6, land: () => { pl.invuln = 0; w.k2Hit(e, only(w), K.k, x, y, null, { sure: true }); pl.invuln = Math.max(pl.invuln, 0.3); w.emit({ t: 'sbDrop', x, y }); w.emit({ t: 'shake', v: 8 }); } }; }
      const u = Math.min(1, (el - K.T) / 0.5), X = e.x + Math.cos(mv.ang) * K.off * DT, Y = e.y + Math.sin(mv.ang) * K.off * DT; if (!w.blocked(X, Y, e.r)) { e.x = X; e.y = Y; } e.jumpH = mv.h0 * (1 - u) ** 1.5; if (el > K.T + 0.16) show(w, mv, 'run', 12, 'all'); return u < 1; } },
  // 박혔다: 부리째 땅에 꽂혀 버둥댄다 → 쑥 뽑는다
  stuck: {
    start(w, e, p, mv) { mv.t = e.kStuck || 1.2; e.takeK = C.dive.takeK; e.jumpH = 0; show(w, mv, 'stuck', 9, [0, 6]); w.emit({ t: 'sbStuck', id: e.id, x: e.x, y: e.y, dir: e.dir, dur: mv.t }); return 0; },
    tick(w, e, p, mv) { e.takeK = C.dive.takeK; if (mv.t < 0.25 && !mv.up) { mv.up = true; e.takeK = 1; show(w, mv, 'stuck', 8, null, 6); w.emit({ t: 'sbPluck', x: e.x, y: e.y, dir: e.dir }); } } },
};
export const STORM_KIT = { gap: [0.4, 0.75], melee: { r: 60, t: 1.8, use: ['gust', 'screech'] }, skills: SK, extra: EXTRA };
const kit = makeKit('storm', STORM_KIT), baseTimers = kit.stormTimers;
export const StormMethods = {
  ...kit,
  stormTimers(e) { const S = baseTimers.call(this, e), k = e.mv?.k; if (e.kGone && k !== 'dive' && k !== 'vanish') hide(e, false); if (!e.mv) { if (e.jumpH > 0) e.jumpH = Math.max(0, e.jumpH - 260 * DT); if (e.takeK > 1) e.takeK = 1; } return S; }, // 끊겨도 숨은 채 · 뜬 채 남지 않게
};
