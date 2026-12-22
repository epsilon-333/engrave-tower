// 50층 사령술사 이펙트 (sim/necro.js 의 'nm…' 사건 · w.k2Objs 의 nm 물건) — 다른 보스 그림을 돌려쓰지 않는다 (2026-12-22 사용자)
// 재료: 청록 혼불 · 보라 문양 글자 · 상아빛 뼈 · 해골 · 망령 · 무덤 손. 모양은 도트(작은 비트맵 · 글자 고리 · 디더 덩이)로만
import { hexA } from './color.js';
import { ditherShape } from './dither.js';
import { sfx } from '../audio.js';

const R = Math.round, TAU = Math.PI * 2;
const SOUL = ['#0c2a2c', '#1e6e6a', '#4ad8c0', '#c4fff0']; // 혼불
const VIO = ['#1a0a2a', '#4a2280', '#9a5ae8', '#e2ccff'];  // 문양
const BON = ['#3a3226', '#8a7e66', '#d8ccb0', '#fff4dc'];  // 뼈
const GRV = ['#0e0a10', '#2a1e28', '#4a3a44'];             // 무덤 흙
const hs = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const px = (g, x, y, c, a = 1, s = 1) => { g.fillStyle = a >= 1 ? c : hexA(c, a); g.fillRect(R(x), R(y), s, s); };
const blob = (x, y, r, sd, sy = 0.6, n = 12) => (k) => { const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = r * k * (0.72 + hs(i, sd) * 0.5); o.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy]); } return o; };
function bmp(g, rows, x, y, rot, P, a = 1, s = 1, flip = 1) {
  const W = rows[0].length, H = rows.length, c = Math.cos(rot), sn = Math.sin(rot);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ch = rows[j][i]; if (ch === '.') continue; const u = (i - W / 2 + 0.5) * s * flip, v = (j - H / 2 + 0.5) * s;
    g.fillStyle = hexA(P[ch] || '#ff00ff', a); g.fillRect(R(x + u * c - v * sn - s / 2), R(y + u * sn + v * c - s / 2), s, s); }
}
// 문양 글자 넷 (5×5) · 해골 · 망령 · 뼈 손 · 뼈 창 · 갈비뼈 · 망자 병사
const GLYPHS = [['.vvv.', 'v...v', '..v..', '.v.v.', 'v...v'], ['v...v', '.v.v.', '..v..', '..v..', '.vvv.'], ['vvvvv', 'v.v..', 'v.v..', '..v.v', 'vvvvv'], ['..v..', '.vvv.', 'v.v.v', '..v..', '.v.v.']];
const SKULL = ['.bbb.', 'bkbkb', 'bbbbb', '.b.b.'];
const GHOST = ['...oooo...', '..olllio..', '.ollllllo.', '.olkllkio.', '.olkllklo.', 'oolllllloo', 'ollllllllo', '.olllllll.', '.ollllll..', '..ol.oll..', '..o...ol..', '.......o..']; // 두건 쓴 혼 · 빈 눈 · 흩어지는 아랫자락
const HANDB = ['b.b.b', 'b.b.b', 'bbbbb', '.bbb.', '..b..', '..b..'];
const LANCE = ['oo..........', 'bbbbbbbbbbhw', 'oo..........'];
const SOLDIER = ['...o...', '..olo..', '..ele.s', '.olllos', 'oollllS', '.ollll.', '.ol.lo.', '.l...l.'];
const PG = { o: SOUL[0], l: SOUL[1], i: SOUL[2], e: '#ffffff', k: '#04100e' };
const PB = { b: BON[2], k: '#1a0a2a', o: BON[0], h: BON[3], w: VIO[3] };
const PS = { o: SOUL[0], l: SOUL[2], e: SOUL[3], s: BON[2], S: BON[3] };

export const NecroFxMethods = {
  nmP(o) { (this.nmfx ||= []).push({ ...o, t: o.max ?? 0.5, max: o.max ?? 0.5 }); },
  // 혼불 조각: 위로 흔들리며 오르다 꺼진다
  nmSouls(x, y, n, sp, P = SOUL, up = 40) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * Math.random(); this.nmP({ k: 'soul', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - up * (0.5 + Math.random()), max: 0.5 + Math.random() * 0.5, P, seed: (Math.random() * 99) | 0 }); } },
  // 뼈 조각: 튀어 떨어진다 (가로 · 세로 2칸 막대)
  nmShards(x, y, n, sp, up) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.7); this.nmP({ k: 'shard', x, y, z: 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * (0.5 + Math.random() * 0.7), rot: Math.random() * 3, max: 0.7 + Math.random() * 0.4 }); } },
  necroEvent(w, ev) {
    const E = (id) => w.enemies.find((z) => z.id === id);
    switch (ev.t) {
      case 'nmRune': this.nmP({ k: 'rune', x: ev.x, y: ev.y, r: ev.big ? 26 : 15, max: ev.dur, seed: (Math.random() * 99) | 0 }); return true;
      case 'nmRise': this.nmShards(ev.x, ev.y, ev.big ? 20 : 9, 50, 120); this.nmSouls(ev.x, ev.y, ev.big ? 18 : 8, 20); this.nmP({ k: 'pit', x: ev.x, y: ev.y, r: ev.big ? 18 : 10, max: 2.2, seed: (Math.random() * 99) | 0 });
        sfx('crack', { vol: ev.big ? 0.9 : 0.5, rate: ev.big ? 0.5 : 0.9 }); return true;
      case 'nmCall': case 'nmCast': this.nmP({ k: 'gather', id: ev.id, max: ev.dur, col: ev.col || 'soul', big: ev.big }); if (ev.t === 'nmCall' || ev.big) sfx('lore', { vol: 0.6, rate: 0.6 }); return true;
      case 'nmWraithOut': this.nmSouls(ev.x, ev.y, 6, 30, SOUL, 10); sfx('echo', { vol: 0.4, rate: 1.2 }); return true;
      case 'nmWraithPop': this.nmSouls(ev.x, ev.y, 12, 60, SOUL, 20); this.nmP({ k: 'wail', x: ev.x, y: ev.y, max: 0.35 }); sfx('hit', { vol: 0.5, rate: 0.7 }); return true;
      case 'nmSwipe': this.nmP({ k: 'swipe', x: ev.x, y: ev.y, ang: ev.ang, r: ev.r, dir: ev.dir, max: 0.3 }); sfx('heavySwing', { vol: 0.6, rate: 1.1 }); return true;
      case 'nmWispPop': this.nmSouls(ev.x, ev.y, 9, 50, SOUL, 10); sfx('hit', { vol: 0.4, rate: 1.3 }); return true;
      case 'nmLanceOut': this.nmShards(ev.x, ev.y, 3, 30, 40); sfx('shoot', { vol: 0.5, rate: 0.7 }); return true;
      case 'nmGlyph': this.nmP({ k: 'glyph', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: (Math.random() * 99) | 0 }); return true;
      case 'nmGlyphHit': this.nmP({ k: 'glyphHit', x: ev.x, y: ev.y, r: ev.r, max: 0.5, seed: (Math.random() * 99) | 0 }); this.nmSouls(ev.x, ev.y, 14, 30, VIO, 50); sfx('reaction', { vol: 0.6, rate: 0.7 }); return true;
      case 'nmBoomTele': this.nmP({ k: 'bones', x: ev.x, y: ev.y, r: ev.r, big: ev.big, max: ev.dur, seed: (Math.random() * 99) | 0 }); return true;
      case 'nmBoom': this.nmShards(ev.x, ev.y, 22, 130, 110); this.nmSouls(ev.x, ev.y, 16, 50, SOUL, 30); this.nmP({ k: 'boom', x: ev.x, y: ev.y, r: ev.r, max: 0.4, seed: (Math.random() * 99) | 0 }); this.nmP({ k: 'scorch', x: ev.x, y: ev.y, r: ev.r * 0.7, max: 3, seed: (Math.random() * 99) | 0 });
        sfx('hitHeavy', { vol: 0.8, rate: 0.8 }); sfx('crack', { vol: 0.5, rate: 1.1 }); return true;
      case 'nmEvolve': this.nmSouls(ev.x, ev.y - 16, 40, 70, SOUL, 50); this.nmSouls(ev.x, ev.y - 16, 20, 50, VIO, 40); this.nmShards(ev.x, ev.y, 12, 70, 90); // 단계: 혼불이 터져 오르고 발밑에 큰 문양
        this.nmP({ k: 'glyph', x: ev.x, y: ev.y, r: 46, max: 1.2, seed: (Math.random() * 99) | 0 }); sfx('lore', { vol: 0.9, rate: 0.5 }); sfx('crack', { vol: 0.6, rate: 0.6 }); return true;
      case 'nmChainOn': sfx('chest', { vol: 0.6, rate: 0.6 }); return true;
      case 'nmChainOff': for (const m of w.enemies) if (m.summoner === ev.id) this.nmShards(m.x, m.y - 8, 4, 40, 50); this.nmShards(ev.x, ev.y - 20, 10, 60, 60); sfx('crack', { vol: 0.7, rate: 1.3 }); return true;
      case 'nmRingTele': this.nmP({ k: 'ringTele', x: ev.x, y: ev.y, r0: ev.r0, r1: ev.r1, a0: ev.a0, gw: ev.gw, max: ev.dur }); return true;
      case 'nmHandsTele': this.nmP({ k: 'handsTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: (Math.random() * 99) | 0 }); return true;
      case 'nmHands': this.nmP({ k: 'hands', x: ev.x, y: ev.y, r: ev.r, max: 0.7, seed: (Math.random() * 99) | 0 }); this.nmShards(ev.x, ev.y, 8, 40, 70); sfx('crack', { vol: 0.7, rate: 0.7 }); return true;
      case 'nmGrip': this.nmP({ k: 'grip', max: ev.dur }); return true;
      case 'nmSacTele': this.nmP({ k: 'thread', id: ev.id, mid: ev.mid, max: ev.dur }); sfx('echo', { vol: 0.5, rate: 0.6 }); return true;
      case 'nmSac': this.nmP({ k: 'orb', x: ev.x, y: ev.y - 12, tx: ev.tx, ty: ev.ty, max: 0.45 }); this.nmShards(ev.x, ev.y, 12, 60, 80); sfx('levelup', { vol: 0.4, rate: 0.6 }); return true;
      case 'nmSacCut': this.nmSouls(ev.x, ev.y - 24, 10, 40); sfx('crack', { vol: 0.5, rate: 1.4 }); return true;
      case 'nmCageTele': this.nmP({ k: 'cageTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur }); return true;
      case 'nmCage': this.nmShards(ev.x, ev.y, 14, 50, 60); sfx('crack', { vol: 0.8, rate: 0.6 }); return true;
      case 'nmCageSpear': this.nmP({ k: 'spearTele', x: ev.x, y: ev.y, max: 0.35 }); return true;
      case 'nmCageHit': this.nmP({ k: 'spear', x: ev.x, y: ev.y, max: 0.5, seed: (Math.random() * 99) | 0 }); this.nmShards(ev.x, ev.y, 10, 70, 90); sfx('hitHeavy', { vol: 0.7, rate: 1 }); return true;
      case 'nmMarchTele': this.nmP({ k: 'marchTele', x0: ev.x0, x1: ev.x1, lanes: ev.lanes, lw: ev.lw, max: ev.dur }); sfx('echo', { vol: 0.7, rate: 0.5 }); return true;
    }
    return false;
  },
  hp_nmLance(pr) { const g = this.g, a = Math.atan2(pr.vy, pr.vx); // 뼈 창: 끝에 보라 빛 · 꼬리에 혼불
    for (let i = 1; i < 7; i++) px(g, pr.x - Math.cos(a) * (12 + i * 3), pr.y - Math.sin(a) * (6 + i * 3) + Math.sin(i + this.world.t * 30), i % 2 ? SOUL[2] : VIO[2], 0.8 - i * 0.15, 1);
    bmp(g, LANCE, pr.x, pr.y, a, PB, 1, 2); },

  drawNecroFx(w, dt, ground) {
    const g = this.g;
    // 영혼 사슬: 사령술사와 부하를 잇는 고리 사슬 (부하가 살아 있는 동안)
    if (!ground) for (const e of w.enemies) { if (!(e.nmChainT > 0) || e.dead) continue;
      for (const m of w.enemies) { if (m.dead || m.summoner !== e.id) continue; const x1 = e.x, y1 = e.y - 26, x2 = m.x, y2 = m.y - 8, L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, R(L / 5)), sag = Math.min(14, L * 0.12);
        for (let i = 0; i <= n; i++) { const u = i / n, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag + Math.sin(w.t * 6 + i) * 0.6;
          if (i % 2) { px(g, x - 1, y, SOUL[0]); px(g, x + 1, y, SOUL[0]); px(g, x, y, SOUL[2]); } else { px(g, x, y - 1, SOUL[0]); px(g, x, y + 1, SOUL[0]); px(g, x, y, SOUL[3]); } }
        if (Math.random() < 0.08) this.nmSouls(x2, y2 - 4, 1, 6, SOUL, 18); }
      for (let i = 0; i < 6; i++) { const a = w.t * 2 + (i / 6) * TAU; px(g, e.x + Math.cos(a) * 14, e.y - 22 + Math.sin(a) * 5, i % 2 ? SOUL[2] : SOUL[3], 0.8, 1); } } // 몸에 감긴 사슬 끝
    for (const o of w.k2Objs || []) {
      if (o.kind === 'nmWraith' && !ground) { const fade = Math.min(1, o.t / 0.5, o.el / 0.4), fl = Math.cos(o.a) >= 0 ? 1 : -1, bob = Math.sin(w.t * 5 + o.seed) * 2;
        for (let i = 1; i <= 5; i++) px(g, o.x - Math.cos(o.a) * i * 3, o.y - 14 + bob - Math.sin(o.a) * i * 3 + Math.sin(w.t * 9 + i) * 1.5, SOUL[i < 3 ? 2 : 1], fade * (0.7 - i * 0.12), i < 3 ? 2 : 1); // 꼬리
        bmp(g, GHOST, o.x, o.y - 20 + bob, Math.sin(w.t * 3 + o.seed) * 0.12, PG, 0.85 * fade, 1, fl); px(g, o.x - fl * 2, o.y - 26 + bob, '#ffffff', fade * (0.5 + 0.5 * Math.sin(w.t * 9)), 1); this.shadow?.(o.x, o.y + 2, 4); }
      else if (o.kind === 'nmWisp' && !ground) { const f = (R(w.t * 18) + o.i) % 3, h = 5 + f; // 혼불: 물방울 꼴 불꽃 (위가 뾰족) · 흔들린다
        for (let j = 0; j < h; j++) { const wd = Math.max(1, R((1 - j / h) * 4)); g.fillStyle = hexA(j < 2 ? SOUL[3] : j < h - 2 ? SOUL[2] : SOUL[1], 0.95); g.fillRect(R(o.x - wd / 2 + Math.sin(w.t * 20 + j) * (j / h)), R(o.y + 2 - j), wd, 1); }
        px(g, o.x, o.y, '#ffffff'); if (Math.random() < 0.4) this.nmP({ k: 'soul', x: o.x, y: o.y, vx: 0, vy: -10, max: 0.35, P: SOUL, seed: 1 }); }
      else if (o.kind === 'nmRing') { const gap = o.a0 + o.sp * o.el, fade = Math.min(1, o.t / 0.4, o.el / 0.2), n = 34;
        for (let ring = 0; ring < 2; ring++) { const rr = ring ? 76 : 52; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + (ring ? 0.09 : 0); if (Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < o.gw / 2 + 0.05) continue;
            const x = o.x + Math.cos(a) * rr, y = o.y + Math.sin(a) * rr * 0.6;
            if (ground) { px(g, x - 2, y, VIO[1], 0.5 * fade, 4); continue; } // 땅에 비친 보라 자국
            const fl = (R(w.t * 12) + i) % 3; for (let j = 0; j < 4 + fl; j++) px(g, x + Math.sin(w.t * 15 + i + j) * 0.7, y - 3 - j, j < 2 ? SOUL[2] : SOUL[3], fade * (1 - j / 7), j < 2 ? 2 : 1); // 혼불 혀
            if (i % 3 === ring) bmp(g, SKULL, x, y - 1, 0, PB, fade, 1); } } }
      else if (o.kind === 'nmCage') { const rise = Math.min(1, o.el / 0.15), fade = Math.min(1, o.t / 0.3), n = 12; // 갈비뼈 기둥: 뒤쪽 반은 바닥 층 · 앞쪽 반은 공중 층
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = o.x + Math.cos(a) * o.r, y = o.y + Math.sin(a) * o.r * 0.6, front = Math.sin(a) > 0; if (front === !!ground) continue;
          const h = R(26 * rise), bend = Math.cos(a) * 4;
          for (let j = 0; j < h; j++) { const v = j / 26, cx = x - bend * Math.sin(v * Math.PI * 0.9); px(g, cx - 2, y - j, BON[0], fade); px(g, cx + 1, y - j, BON[0], fade); px(g, cx - 1, y - j, j % 7 === 3 ? BON[3] : BON[2], fade, 2); px(g, cx, y - j, j % 7 === 3 ? BON[3] : BON[1], fade); }
          px(g, x - 2, y - h - 1, BON[0], fade, 4); px(g, x - 1, y - h - 2, BON[3], fade, 2); for (let d = -3; d <= 3; d++) px(g, x + d, y + (Math.abs(d) > 2 ? 0 : 1), GRV[2], fade); } }
      else if (o.kind === 'nmMarch' && !ground) { // 망자의 행진: 창을 든 혼 병사들이 줄지어 가로지른다
        for (const y of o.lanes) for (let i = 0; i < 3; i++) { const x = o.x - o.dir * i * 22, bob = (R(w.t * 10) + i) & 1;
          for (let t = 1; t <= 4; t++) px(g, x - o.dir * (8 + t * 5), y - 12 - bob + Math.sin(w.t * 12 + t) , SOUL[1], 0.55 - t * 0.12, 2);
          bmp(g, SOLDIER, x, y - 10 - bob * 2, 0, PS, i ? 0.75 : 0.95, 2, o.dir); }
        if (Math.random() < 0.5) this.nmSouls(o.x, o.lanes[0], 1, 10, SOUL, 10); }
    }
    const L = this.nmfx; if (!L?.length) return;
    const GR = new Set(['rune', 'pit', 'glyph', 'glyphHit', 'bones', 'scorch', 'ringTele', 'handsTele', 'cageTele', 'marchTele', 'spearTele']);
    for (const f of L) {
      if (GR.has(f.k) !== !!ground) continue;
      f.t -= dt; const k = Math.max(0, f.t / f.max), u = 1 - k;
      switch (f.k) {
        case 'soul': { f.x += f.vx * dt + Math.sin(w.t * 9 + f.seed) * 0.3; f.y += f.vy * dt; f.vx *= 0.92; const P = f.P; px(g, f.x, f.y, k > 0.6 ? P[3] : k > 0.3 ? P[2] : P[1], Math.min(1, k * 2.5), k > 0.5 ? 2 : 1); break; }
        case 'shard': { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vz -= 280 * dt; f.rot += dt * 9 * (f.z > 0 ? 1 : 0); if (f.z <= 0) { f.z = 0; f.vx *= 0.4; f.vy *= 0.4; f.vz = 0; }
          const x = f.x, y = f.y - f.z, h = Math.abs(Math.cos(f.rot)) > 0.5, a = Math.min(1, k * 3); px(g, x, y, BON[2], a, 1); px(g, x + (h ? 1 : 0), y + (h ? 0 : 1), BON[1], a, 1); px(g, x + (h ? 2 : 0), y + (h ? 0 : 2), BON[2], a, 1); break; }
        case 'rune': { const a = Math.min(1, u * 3), n = R(14 + f.r * 1.2), spin = w.t * 0.8; // 부르는 문양: 둘레 점선이 그려지고 글자 넷이 돈다 · 가운데 흙이 들썩
          for (let i = 0; i < n; i++) { if (i / n > u * 1.5) break; const an = (i / n) * TAU, x = f.x + Math.cos(an) * f.r, y = f.y + Math.sin(an) * f.r * 0.6; px(g, x, y, VIO[1], a); if (i % 2 === 0) px(g, x, y, VIO[2], a); }
          for (let i = 0; i < 4; i++) { const an = (i / 4) * TAU + spin, x = f.x + Math.cos(an) * f.r * 0.72, y = f.y + Math.sin(an) * f.r * 0.43; bmp(g, GLYPHS[(i + f.seed) % 4], x, y, 0, { v: u > 0.75 && (R(w.t * 16) & 1) ? VIO[3] : VIO[2] }, a, 1); }
          for (let i = 0; i < 10; i++) { const an = hs(i, f.seed) * TAU, d = hs(i, f.seed + 1) * f.r * 0.5; px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6 - (R(w.t * 20 + i) & 1) * u * 2, GRV[2], a, 2); }
          if (Math.random() < u * 0.4) this.nmSouls(f.x + (Math.random() - 0.5) * f.r, f.y, 1, 4, VIO, 20); break; }
        case 'pit': { const a = Math.min(1, k * 2); ditherShape(g, blob(f.x, f.y, f.r, f.seed, 0.5, 10), GRV[0], 0.8 * a, 1.25); for (let i = 0; i < 6; i++) { const an = hs(i, f.seed) * TAU; px(g, f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.5, GRV[2], a, 2); } break; }
        case 'gather': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } const s = { x: e.x + e.dir * 13, y: e.y - 32 }, P = f.col === 'curse' || f.col === 'chain' ? VIO : f.col === 'bone' ? BON : SOUL;
          const n = f.big ? 10 : 6; for (let i = 0; i < n; i++) { const an = (i / n) * TAU + w.t * 4, d = 18 * k + 2; px(g, s.x + Math.cos(an) * d, s.y + Math.sin(an) * d * 0.7, P[2 + (i & 1)], 0.9, i % 3 ? 1 : 2); } // 지팡이 끝으로 빨려 드는 혼
          px(g, s.x - 1, s.y - 1, P[3], 0.6 + 0.4 * u, 3); break; }
        case 'wail': { const r = 4 + u * 14; for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU; px(g, f.x + Math.cos(an) * r, f.y - 14 + Math.sin(an) * r * 0.6, SOUL[3], k, 1); } break; }
        case 'swipe': { const sw = Math.min(1, u * 3), a0 = f.ang - 0.85 * f.dir, a1 = a0 + 1.7 * f.dir * sw, at = (v) => { const an = a0 + (a1 - a0) * v; return [f.x + Math.cos(an) * f.r, f.y + 6 + Math.sin(an) * f.r * 0.6]; };
          for (let i = 0; i <= 24; i++) { const [x, y] = at(i / 24); px(g, x, y, VIO[2], k * (0.3 + 0.7 * i / 24), 1); } // 지팡이 끝 해골 구슬이 지나간 길: 가는 보라 줄 + 구슬 잔상이 뒤로 갈수록 작고 옅게
          for (let i = 0; i < 6; i++) { const v = 1 - i * 0.16; if (v < 0) break; const [x, y] = at(v), s2 = i < 2 ? 3 : i < 4 ? 2 : 1, a = k * (1 - i * 0.15);
            px(g, x - s2 / 2 - 1, y - s2 / 2 - 1, SOUL[0], a, s2 + 2); px(g, x - s2 / 2, y - s2 / 2, i ? SOUL[2] : SOUL[3], a, s2); if (!i) px(g, x, y, '#ffffff', a); }
          if (u < 0.5) { const [x, y] = at(1); this.nmP({ k: 'soul', x, y, vx: (Math.random() - 0.5) * 30, vy: -20, max: 0.4, P: SOUL, seed: 2 }); } break; }
        case 'glyph': { const a = Math.min(1, u * 2.5), n = 14, sh = f.r * (1 - u * 0.15); // 저주 문양: 둘레에 글자 열넷이 켜지고 안쪽 별 모양 선이 그어진다
          for (let i = 0; i < n; i++) { const an = (i / n) * TAU - w.t * 0.6; if (i / n > u * 1.4) continue; bmp(g, GLYPHS[(i + f.seed) % 4], f.x + Math.cos(an) * sh, f.y + Math.sin(an) * sh * 0.6, 0, { v: u > 0.8 && (R(w.t * 20) & 1) ? VIO[3] : VIO[2] }, a, 1); }
          for (let s = 0; s < 5; s++) { const a1 = (s / 5) * TAU - Math.PI / 2, a2 = ((s + 2) / 5) * TAU - Math.PI / 2, m = Math.min(1, u * 2 - s * 0.15); if (m <= 0) continue;
            for (let d = 0; d < 1; d += 0.05) { if (d > m) break; const x = f.x + (Math.cos(a1) + (Math.cos(a2) - Math.cos(a1)) * d) * sh * 0.75, y = f.y + (Math.sin(a1) + (Math.sin(a2) - Math.sin(a1)) * d) * sh * 0.45; px(g, x, y, VIO[1], a * 0.9, 1); } }
          break; }
        case 'glyphHit': { const r = f.r * (1 + u * 0.3); for (let i = 0; i < 14; i++) { const an = (i / 14) * TAU; bmp(g, GLYPHS[(i + f.seed) % 4], f.x + Math.cos(an) * r, f.y + Math.sin(an) * r * 0.6 - u * 10, 0, { v: VIO[3] }, k, 1); }
          for (let i = 0; i < 9; i++) { const an = hs(i, f.seed) * TAU; let x = f.x, y = f.y; for (let d = 0; d < f.r * (0.4 + 0.6 * Math.min(1, u * 4)); d += 3) { const b = an + (hs(i * 7 + R(d), f.seed) - 0.5) * 0.8; x += Math.cos(b) * 3; y += Math.sin(b) * 1.8; px(g, x, y, d < 10 ? VIO[3] : VIO[2], k, 1); } } // 보라 금이 사방으로
          break; }
        case 'bones': { const a = Math.min(1, u * 3), sc = f.big ? 2 : 1, shake = u > 0.6 ? (R(w.t * 30) & 1) : 0; // 시체: 뼈 더미가 덜덜 떨고 틈에서 혼불이 샌다
          for (let i = 0; i < 7; i++) { const x = f.x + (hs(i, f.seed) - 0.5) * 14 * sc + shake, y = f.y + (hs(i, f.seed + 1) - 0.5) * 6 * sc; px(g, x - 2, y, BON[1], a, 5 * sc > 5 ? 6 : 4); px(g, x - 1, y, BON[2], a, 2); }
          bmp(g, SKULL, f.x + shake, f.y - 3, 0, PB, a, sc);
          const r = f.r * (f.big ? 1.5 : 1); for (let i = 0; i < 18; i++) { const an = (i / 18) * TAU; if ((i + R(w.t * 10)) % 3 === 0) continue; px(g, f.x + Math.cos(an) * r, f.y + Math.sin(an) * r * 0.6, u > 0.7 ? SOUL[3] : SOUL[2], a * 0.8, 1); }
          if (Math.random() < u * 0.6) this.nmSouls(f.x, f.y - 2, 1, 10, SOUL, 30); break; }
        case 'boom': { const r = f.r * (0.5 + u * 0.8); for (let i = 0; i < 16; i++) { const an = (i / 16) * TAU + hs(i, f.seed) * 0.3, d = r * (0.6 + hs(i, f.seed + 1) * 0.5); // 혼불 파편이 사방으로 찢어진다
            for (let j = 0; j < 3; j++) px(g, f.x + Math.cos(an) * (d - j * 4), f.y - 8 + Math.sin(an) * (d - j * 4) * 0.6, j ? SOUL[2] : SOUL[3], k, j ? 1 : 2); } break; }
        case 'scorch': { const a = Math.min(1, k * 3); ditherShape(g, blob(f.x, f.y, f.r, f.seed, 0.55, 10), '#10161a', 0.6 * a, 1.25); for (let i = 0; i < 5; i++) { const an = hs(i, f.seed) * TAU; px(g, f.x + Math.cos(an) * f.r * 0.5, f.y + Math.sin(an) * f.r * 0.3, SOUL[1], a * (0.5 + 0.5 * Math.sin(w.t * 6 + i)), 1); } break; }
        case 'ringTele': { const a = Math.min(1, u * 3), n = 40; // 고리 예고: 두 줄 보라 점선 사이 · 빈 틈은 비워 둔다
          for (const rr of [f.r0, f.r1]) for (let i = 0; i < n; i++) { const an = (i / n) * TAU; if (Math.abs(Math.atan2(Math.sin(an - f.a0), Math.cos(an - f.a0))) < f.gw / 2) continue; if ((i + R(u * 12)) % 2) continue; px(g, f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr * 0.6, VIO[2], a, 2); }
          for (let i = 0; i < 60; i++) { const an = hs(i, 3) * TAU, d = f.r0 + hs(i, 4) * (f.r1 - f.r0); if (Math.abs(Math.atan2(Math.sin(an - f.a0), Math.cos(an - f.a0))) < f.gw / 2) continue; px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, VIO[1], a * 0.6, 1); }
          break; }
        case 'handsTele': { const a = Math.min(1, u * 2.5); // 땅이 갈라지며 손가락 끝이 비죽 나온다
          for (let i = 0; i < 7; i++) { const an = hs(i, f.seed) * TAU, d = hs(i, f.seed + 1) * f.r * 0.8, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.6;
            for (let d = -3; d <= 3; d++) px(g, x + d, y - (Math.abs(d) < 2 ? 1 : 0), d & 1 ? GRV[2] : GRV[1], a); if (u > 0.4) for (let j = 0; j < R(u * 3); j++) px(g, x + (j - 1), y - 1 - (j & 1), BON[2], a); }
          for (let i = 0; i < 24; i++) { const an = (i / 24) * TAU; if ((i + R(u * 8)) % 2) continue; px(g, f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.6, '#ff5a3a', a * 0.9, 1); } break; }
        case 'hands': { const up = Math.min(1, u * 5), down = u > 0.7 ? (u - 0.7) / 0.3 : 0, h = 14 * up * (1 - down); // 해골 손 여섯이 솟아 움켜쥔다
          for (let i = 0; i < 6; i++) { const an = (i / 6) * TAU + f.seed, x = f.x + Math.cos(an) * f.r * 0.7, y = f.y + Math.sin(an) * f.r * 0.42, lean = -Math.cos(an) * 0.5 * up;
            if ((Math.sin(an) > 0) !== false) { for (let j = 0; j < h; j++) px(g, x - lean * j * 0.3, y - j, j % 4 === 1 ? BON[3] : BON[2], 1, 2); bmp(g, HANDB, x - lean * h * 0.3, y - h - 2, lean, PB, 1, 1); } } break; }
        case 'grip': { const pl = w.player; for (let i = 0; i < 4; i++) { const an = (i / 4) * TAU + 0.4, x = pl.x + Math.cos(an) * 5, y = pl.y + 1 + Math.sin(an) * 2; for (let j = 0; j < 5; j++) px(g, x, y - j, BON[2], 1, 1); bmp(g, HANDB, x, y - 8, Math.cos(an) * 0.4, PB, 1, 1); } break; }
        case 'thread': { const e = w.enemies.find((z) => z.id === f.id), m = w.enemies.find((z) => z.id === f.mid); if (!e || !m || m.dead) { f.t = 0; break; } // 부하의 혼이 실처럼 뽑혀 지팡이로
          const sx = e.x + e.dir * 13, sy = e.y - 32, n = 16; for (let i = 0; i <= n; i++) { const v = i / n, x = m.x + (sx - m.x) * v, y = m.y - 10 + (sy - m.y + 10) * v + Math.sin(v * 10 - w.t * 12) * 3 * (1 - v); if ((i + R(w.t * 20)) % 3 === 0) continue; px(g, x, y, i % 2 ? SOUL[2] : SOUL[3], 0.9, 1); }
          px(g, m.x - 1, m.y - 12, SOUL[3], 0.5 + 0.5 * Math.sin(w.t * 20), 3); break; }
        case 'orb': { const x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u - Math.sin(u * Math.PI) * 18; for (let i = 0; i < 4; i++) px(g, x - (f.tx - f.x) * 0.04 * i, y + i, SOUL[2], 1 - i * 0.2, 2); px(g, x - 2, y - 2, SOUL[3], 1, 4); px(g, x - 1, y - 1, '#ffffff', 1, 2); break; }
        case 'cageTele': { const a = Math.min(1, u * 2.5), n = 12; for (let i = 0; i < n; i++) { const an = (i / n) * TAU, x = f.x + Math.cos(an) * f.r, y = f.y + Math.sin(an) * f.r * 0.6; // 뼈 끝이 땅을 뚫고 비죽
            for (let d = -3; d <= 3; d++) px(g, x + d, y - (Math.abs(d) < 2 ? 1 : 0), d & 1 ? GRV[2] : GRV[1], a); for (let j = 0; j < R(u * 5); j++) { px(g, x - 1, y - 1 - j, BON[2], a); px(g, x, y - 1 - j, BON[1], a); } }
          for (let i = 0; i < 30; i++) { const an = (i / 30) * TAU; if ((i + R(u * 10)) % 2) continue; px(g, f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.6, BON[1], a * 0.7, 1); } break; }
        case 'spearTele': { for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU; px(g, f.x + Math.cos(an) * 10 * k, f.y + Math.sin(an) * 6 * k, '#ff5a3a', 1, 2); } break; }
        case 'spear': { const up = Math.min(1, u * 6), h = 30 * up * (u > 0.7 ? 1 - (u - 0.7) / 0.3 : 1); // 우리 안 땅에서 뼈 창이 솟구친다
          for (let i = 0; i < 5; i++) { const x = f.x + (i - 2) * 6, y = f.y + (i % 2) * 3, hh = h * (0.7 + hs(i, f.seed) * 0.5); for (let j = 0; j < hh; j++) px(g, x - (j > hh - 4 ? 0 : 1), y - j, j > hh - 4 ? BON[3] : BON[2], 1, j > hh - 4 ? 1 : 2); } break; }
        case 'marchTele': { const a = Math.min(1, u * 2), dir = Math.sign(f.x1 - f.x0); // 줄마다 해골 발자국이 가로질러 찍힌다 (빈 줄은 없다)
          for (const y of f.lanes) { for (let x = f.x0; (x - f.x1) * dir < 0; x += dir * 12) { const v = (x - f.x0) / (f.x1 - f.x0); if (v > u * 1.3) break; px(g, x, y - 2, SOUL[1], a * 0.8, 2); px(g, x + dir * 4, y + 2, SOUL[1], a * 0.8, 2); }
            for (let x = f.x0; (x - f.x1) * dir < 0; x += dir * 4) { px(g, x, y - f.lw / 2, '#ff5a3a', a * 0.5, 1); px(g, x, y + f.lw / 2, '#ff5a3a', a * 0.5, 1); } }
          break; }
      }
    }
    if (ground) this.nmfx = L.filter((f) => f.t > 0);
  },
};
