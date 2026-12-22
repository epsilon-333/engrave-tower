// 60층 하늘 고래 이펙트 (sim/whale.js 의 'sw…' 사건 · w.k2Objs 의 sw 물건) — 다른 보스 그림을 돌려쓰지 않는다 (2026-12-22 사용자)
// 재료: 물방울 · 물보라 왕관 · 거품 · 구름 덩이 · 출렁이는 노래 물결 · 아기 고래. 모양은 도트(비트맵 · 출렁이는 줄 · 디더 덩이)로만
import { hexA } from './color.js';
import { ditherShape } from './dither.js';
import { sfx } from '../audio.js';

const R = Math.round, TAU = Math.PI * 2;
const WAT = ['#0a2a4a', '#1f6aa8', '#5ab8f0', '#d8f4ff'];   // 물
const CLD = ['#46566c', '#8a9cb4', '#c8d6e6', '#f4f8fc'];   // 구름
const BOD = ['#14243c', '#3a6494', '#86b4e0', '#e4f2ff'];   // 아기 고래
const hs = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const px = (g, x, y, c, a = 1, s = 1) => { g.fillStyle = a >= 1 ? c : hexA(c, a); g.fillRect(R(x), R(y), s, s); };
const blob = (x, y, r, sd, sy = 0.55, n = 12, rx = 1) => (k) => { const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = r * k * (0.75 + hs(i, sd) * 0.45); o.push([x + Math.cos(a) * rr * rx, y + Math.sin(a) * rr * sy]); } return o; };
function bmp(g, rows, x, y, P, a = 1, s = 1, flip = 1) {
  const W = rows[0].length, H = rows.length;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ch = rows[j][i]; if (ch === '.') continue; g.fillStyle = hexA(P[ch] || '#ff00ff', a); g.fillRect(R(x + (i - W / 2) * s * flip - (flip < 0 ? s : 0)), R(y + (j - H / 2) * s), s, s); }
}
const DROP = ['.l.', 'lwl', 'lll', '.d.'];
const PD = { l: WAT[2], w: WAT[3], d: WAT[1] };
const CALF = ['....kkkk......', '..kbbbbbbk..k.', '.kbbebbbbbkkbk', 'kbbbbbbbbbbbk.', '.kllllllllk...', '..kkkkkkk.....'];
const PC = { k: BOD[0], b: BOD[1], l: BOD[3], e: '#ffffff' };
const FIN = ['...k', '..kb', '.kbb', 'kbbb'];
const PFIN = { k: BOD[0], b: BOD[1] };
// 구름 덩이: 둥근 덩이 서넛을 겹친 도트 구름 (테두리는 밝게 · 밑은 그늘)
function cloud(g, x, y, r, sd, a) {
  for (let i = 0; i < 4; i++) { const ox = (i - 1.5) * r * 0.55, oy = -Math.abs(i - 1.5) * -r * 0.12 - (i === 1 || i === 2 ? r * 0.25 : 0), rr = r * (0.5 + hs(i, sd) * 0.25);
    ditherShape(g, blob(x + ox, y + oy + 2, rr, sd + i, 0.7, 10), CLD[1], 0.85 * a, 1.15); ditherShape(g, blob(x + ox, y + oy, rr * 0.82, sd + i + 7, 0.65, 10), CLD[2], 0.95 * a, 1.1); }
  for (let i = 0; i < 6; i++) px(g, x + (hs(i, sd) - 0.5) * r * 1.6, y - r * 0.35 + hs(i, sd + 2) * 3, CLD[3], a, 2);
}
// 출렁이는 고리: 반지름이 물결친다 · gap 쪽은 비운다
function wobRing(g, x, y, r, amp, ph, gap, gw, col, a, sz = 1) {
  const n = Math.max(24, R(r * 0.9)); for (let i = 0; i < n; i++) { const an = (i / n) * TAU; if (gap != null && Math.abs(Math.atan2(Math.sin(an - gap), Math.cos(an - gap))) < gw / 2) continue;
    const rr = r + Math.sin(an * 7 + ph) * amp; px(g, x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.6, col, a, sz); }
}

export const WhaleFxMethods = {
  swP(o) { (this.swfx ||= []).push({ ...o, t: o.max ?? 0.5, max: o.max ?? 0.5 }); },
  swDrops(x, y, n, sp, up = 90) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.7); this.swP({ k: 'drop', x, y, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * (0.5 + Math.random() * 0.6), max: 0.6 + Math.random() * 0.4 }); } },
  whaleEvent(w, ev) {
    const S = () => (Math.random() * 99) | 0;
    switch (ev.t) {
      case 'swWake': this.swP({ k: 'wake', x: ev.x, y: ev.y, a: ev.a, max: 0.5 }); return true;
      case 'swHuff': this.swP({ k: 'huff', id: ev.id, max: ev.dur }); return true;
      case 'swBonk': this.swDrops(ev.x, ev.y - 10, 8, 60, 70); sfx('hitHeavy', { vol: 0.6, rate: 0.7 }); return true;
      case 'swSplash': this.swDrops(ev.x, ev.y, R(ev.r * 0.6), ev.r * 3, 110); this.swP({ k: 'foam', x: ev.x, y: ev.y, r: ev.r, max: 0.6, seed: S() }); sfx('freeze', { vol: 0.5, rate: 0.9 }); return true;
      case 'swTailTele': this.swP({ k: 'tailTele', x: ev.x, y: ev.y, ang: ev.ang, arc: ev.arc, r: ev.r, max: ev.dur }); return true;
      case 'swTail': this.swP({ k: 'tail', x: ev.x, y: ev.y, ang: ev.ang, r: ev.r, max: 0.4, seed: S() }); this.swDrops(ev.x + Math.cos(ev.ang) * 40, ev.y, 12, 120, 80); sfx('heavySwing', { vol: 0.9, rate: 0.6 }); return true;
      case 'swSpout': this.swP({ k: 'spout', x1: ev.x1, y1: ev.y1, x2: ev.x2, y2: ev.y2, a: ev.a, max: 0.08, seed: S() }); if (Math.random() < 0.4) this.swDrops(ev.x2, ev.y2, 2, 50, 50); if (Math.random() < 0.1) sfx('freeze', { vol: 0.3, rate: 1.3 }); return true;
      case 'swSing': this.swP({ k: 'sing', id: ev.id, max: ev.dur, big: ev.big }); sfx('lore', { vol: 0.6, rate: 0.45 }); return true;
      case 'swBreachTele': this.swP({ k: 'shadowTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: S() }); return true;
      case 'swCrash': this.swDrops(ev.x, ev.y, 30, 150, 140); this.swP({ k: 'foam', x: ev.x, y: ev.y, r: ev.r * 1.3, max: 0.8, seed: S() }); this.swP({ k: 'crown', x: ev.x, y: ev.y, r: ev.r, max: 0.55, seed: S() }); sfx('hitHeavy', { vol: 1, rate: 0.55 }); sfx('freeze', { vol: 0.9, rate: 0.6 }); return true;
      case 'swGapeTele': this.swP({ k: 'gape', x: ev.x, y: ev.y, ang: ev.ang, arc: ev.arc, r: ev.r, max: ev.dur, seed: S() }); sfx('echo', { vol: 0.5, rate: 0.5 }); return true;
      case 'swSuck': if (Math.random() < 0.7) { const an = ev.ang + (Math.random() - 0.5) * ev.arc, d = ev.r * (0.5 + Math.random() * 0.5); this.swP({ k: 'wisp', x: ev.x + Math.cos(an) * d, y: ev.y + Math.sin(an) * d * 0.6, tx: ev.x, ty: ev.y, max: 0.5, seed: S() }); } return true;
      case 'swGulp': this.swDrops(ev.x, ev.y, 16, 120, 60); this.swP({ k: 'crown', x: ev.x, y: ev.y + 10, r: 22, max: 0.4, seed: S() }); sfx('hitHeavy', { vol: 0.9, rate: 0.8 }); return true;
      case 'swPop': this.swP({ k: 'pop', x: ev.x, y: ev.y, r: ev.big ? 16 : 9, max: 0.3 }); this.swDrops(ev.x, ev.y, ev.big ? 10 : 5, 60, 40); sfx('hit', { vol: 0.4, rate: 1.6 }); return true;
      case 'swTrap': sfx('freeze', { vol: 0.5, rate: 1.4 }); return true;
      case 'swCloudTele': this.swP({ k: 'cloudTele', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: ev.seed }); return true;
      case 'swCrack': this.swP({ k: 'crack', tiles: ev.tiles, tw: ev.tw, max: ev.dur, seed: S() }); sfx('crack', { vol: 0.5, rate: 0.7 }); return true;
      case 'swFall': for (const i of ev.tiles) if (Math.random() < 0.35) this.swP({ k: 'chunk', x: (i % ev.tw) * 16 + 8, y: Math.floor(i / ev.tw) * 16 + 8, max: 0.9 + Math.random() * 0.4, seed: i }); sfx('crack', { vol: 0.8, rate: 0.5 }); return true;
      case 'swMend': for (const i of ev.tiles) if (Math.random() < 0.3) this.swP({ k: 'mend', x: (i % ev.tw) * 16 + 8, y: Math.floor(i / ev.tw) * 16 + 8, max: 0.6, seed: i }); return true;
      case 'swDive': this.swDrops(ev.x, ev.y, 14, 80, 90); this.swP({ k: 'foam', x: ev.x, y: ev.y, r: 30, max: 0.7, seed: S() }); sfx('freeze', { vol: 0.8, rate: 0.7 }); return true;
      case 'swShade': this.swP({ k: 'shade', x: ev.x, y: ev.y, a: ev.a, max: 0.12, seed: 1 }); if (Math.random() < 0.3) this.swP({ k: 'wake', x: ev.x, y: ev.y, a: ev.a, max: 0.5 }); return true;
      case 'swPopTele': this.swP({ k: 'boil', x: ev.x, y: ev.y, r: ev.r, max: ev.dur, seed: S() }); return true;
      case 'swErupt': this.swDrops(ev.x, ev.y, 26, 140, 150); this.swP({ k: 'crown', x: ev.x, y: ev.y, r: ev.r, max: 0.55, seed: S() }); this.swP({ k: 'foam', x: ev.x, y: ev.y, r: ev.r, max: 0.7, seed: S() }); sfx('freeze', { vol: 1, rate: 0.6 }); return true;
      case 'swBandTele': this.swP({ k: 'bandTele', ...ev, max: ev.dur }); return true;
      case 'swInhale': this.swP({ k: 'inhale', id: ev.id, r: ev.r, max: ev.dur, seed: S() }); sfx('echo', { vol: 0.7, rate: 0.4 }); return true;
      case 'swExhale': this.swP({ k: 'exhale', x: ev.x, y: ev.y, r: ev.r, max: 0.6, seed: S() }); this.swDrops(ev.x, ev.y - 10, 14, 120, 40); sfx('heavySwing', { vol: 1, rate: 0.5 }); return true;
      case 'swTideTele': this.swP({ k: 'tideTele', ...ev, max: ev.dur }); sfx('freeze', { vol: 0.6, rate: 0.5 }); return true;
      case 'swEvolve': this.swDrops(ev.x, ev.y - 10, 36, 150, 150); this.swP({ k: 'crown', x: ev.x, y: ev.y, r: 50, max: 0.7, seed: S() }); this.swP({ k: 'foam', x: ev.x, y: ev.y, r: 60, max: 1, seed: S() }); sfx('lore', { vol: 1, rate: 0.4 }); return true;
    }
    return false;
  },
  hp_swDrop(pr) { const a = Math.atan2(pr.vy, pr.vx); for (let i = 1; i < 4; i++) px(this.g, pr.x - Math.cos(a) * i * 3, pr.y - Math.sin(a) * i * 3, WAT[2], 0.55 - i * 0.13); bmp(this.g, DROP, pr.x, pr.y, PD, 1, 1); },

  drawWhaleFx(w, dt, ground) {
    const g = this.g;
    for (const o of w.k2Objs || []) {
      if (o.kind === 'swSong' && ground) { const k = 1 - o.el / o.max; // 노래 물결: 출렁이는 두 겹 · 빈 틈 양끝에 작은 빛
        wobRing(g, o.x, o.y, o.r, 2.5, o.el * 9 + o.i, o.gap, 0.9, WAT[3], Math.min(1, k * 2), 2); wobRing(g, o.x, o.y, o.r - 5, 1.5, -o.el * 7, o.gap, 0.9, WAT[2], Math.min(1, k * 1.5));
        for (const s of [-1, 1]) { const an = o.gap + s * 0.45; px(g, o.x + Math.cos(an) * o.r - 1, o.y + Math.sin(an) * o.r * 0.6 - 1, '#ffffff', k, 3); } }
      else if (o.kind === 'swBubble' && !ground) { const r = o.held ? 13 : 7, wob = Math.sin(w.t * 9 + o.seed) * (o.held ? 1.2 : 0.6), y = o.y - (o.held ? 8 : 6); // 거품: 출렁이는 테 · 반짝 · 안쪽은 엷게
        for (let i = 0; i < 28; i++) { const an = (i / 28) * TAU, rr = r + Math.sin(an * 3 + w.t * 6) * wob; px(g, o.x + Math.cos(an) * (rr + 1), y + Math.sin(an) * (rr + 1), WAT[1], 0.8); px(g, o.x + Math.cos(an) * rr, y + Math.sin(an) * rr, an > 3.6 && an < 5.2 ? WAT[3] : WAT[2], 0.95); }
        for (let i = 0; i < 10; i++) { const an = hs(i, o.seed) * TAU, d = hs(i, o.seed + 1) * r * 0.8; px(g, o.x + Math.cos(an) * d, y + Math.sin(an) * d, WAT[2], 0.2); }
        px(g, o.x - r * 0.45, y - r * 0.5, '#ffffff', 1, 2); px(g, o.x - r * 0.2, y - r * 0.65, '#ffffff', 0.8); if (o.held) for (let i = 0; i < 3; i++) px(g, o.x + (hs(i + R(w.t * 4), 3) - 0.5) * r, y + r - ((w.t * 20 + i * 7) % (r * 2)), WAT[3], 0.7); }
      else if (o.kind === 'swCloud') { const fade = Math.min(1, o.t / 0.5, o.el / 0.4); // 비구름: 머리 위 구름 · 빗줄기 · 땅에 고인 물
        if (ground) { ditherShape(g, blob(o.x, o.y, o.r, o.seed, 0.55, 12), WAT[1], 0.35 * fade, 1.25); for (let i = 0; i < 8; i++) { const an = hs(i, o.seed) * TAU, d = hs(i, o.seed + 1) * o.r * 0.8, rr = ((w.t * 2 + hs(i, 5)) % 1) * 5; for (let j = 0; j < 8; j++) { const b = (j / 8) * TAU; px(g, o.x + Math.cos(an) * d + Math.cos(b) * rr, o.y + Math.sin(an) * d * 0.55 + Math.sin(b) * rr * 0.5, WAT[3], fade * 0.6 * (1 - rr / 5)); } } continue; }
        cloud(g, o.x, o.y - 52, o.r * 0.9, o.seed, fade);
        for (let i = 0; i < 18; i++) { const x = o.x + (hs(i, o.seed) - 0.5) * o.r * 1.6, fall = (w.t * 170 + hs(i, o.seed + 3) * 60) % 50; px(g, x - fall * 0.1, o.y - 46 + fall, WAT[2], fade * 0.85); px(g, x - fall * 0.1, o.y - 45 + fall, WAT[3], fade * 0.6); } }
      else if (o.kind === 'swCalf' && !ground) { const fl = Math.cos(o.a) >= 0 ? 1 : -1, bob = Math.sin(w.t * 10 + o.seed) * 1.5; // 아기 고래: 흔들며 헤엄 · 뒤로 물보라
        for (let i = 1; i < 4; i++) px(g, o.x - Math.cos(o.a) * (8 + i * 4), o.y - 8 - Math.sin(o.a) * (8 + i * 4) + Math.sin(w.t * 12 + i) * 1.5, WAT[3], 0.6 - i * 0.15, 2);
        bmp(g, CALF, o.x, o.y - 10 + bob, PC, 1, 1, fl); px(g, o.x - 2, o.y + 2, BOD[0], 0.25, 5); }
      else if (o.kind === 'swBand') { const fade = Math.min(1, o.t / 0.4, o.el / 0.3); // 돌풍 띠: 띠를 따라 흐르는 늘어진 구름결 · 물안개
        for (const b of o.bands) for (let i = 0; i < 44; i++) { const t = ((w.t * 1.6 + hs(i, 3)) % 1), along = (t - 0.5) * 2 * 270 * o.dir, off = (hs(i, 4) - 0.5) * 26, L = 10 + hs(i, 6) * 14;
            const x = o.horiz ? o.cx + along : o.cx + b + off, y = o.horiz ? o.cy + b + off : o.cy + along * 0.7;
            if (ground) { for (let s2 = 0; s2 < L; s2 += 2) px(g, x - (o.horiz ? o.dir * s2 : 0), y + 2 - (o.horiz ? 0 : o.dir * s2 * 0.7), CLD[0], fade * 0.35, 2); continue; } // 땅에 스치는 바람 그림자
            for (let s2 = 0; s2 < L; s2++) { const wob = Math.sin(s2 * 0.5 + i) * 2; px(g, x - (o.horiz ? o.dir * s2 : -wob), y - 8 - (o.horiz ? -wob : o.dir * s2 * 0.7), s2 < 3 ? '#ffffff' : CLD[2], fade * (1 - s2 / L), s2 < 4 ? 2 : 1); }
            if (i % 5 === 0) { const ax = x + (o.horiz ? o.dir * 3 : 0), ay = y - 8 + (o.horiz ? 0 : o.dir * 3); px(g, ax, ay, '#ffffff', fade); } } }
      else if (o.kind === 'swTide') { // 폭풍 파도: 말린 물마루 · 물마루 뒤 물 · 빈 틈은 비운다
        for (const v of o.waves) { const d = o.f * v.L; for (let s2 = -v.side; s2 <= v.side; s2 += 3) { if (Math.abs(s2 - v.gap) < 23) continue; const x = v.dx ? o.cx + v.dx * d : o.cx + s2, y = v.dx ? o.cy + s2 : o.cy + v.dy * d, nx = v.dx ? -v.dx : 0, ny = v.dx ? 0 : -v.dy;
            if (ground) { for (let j = 1; j < 5; j++) px(g, x - nx * j * 3, y - ny * j * 3, WAT[1], 0.45 - j * 0.08, 2); continue; }
            const crest = Math.sin(s2 * 0.3 + w.t * 10) * 2; px(g, x, y - 6 + crest, WAT[3], 1, 2); px(g, x + nx * 2, y - 8 + crest, '#ffffff', 0.9); px(g, x - nx * 2, y - 3 + crest, WAT[2], 0.9, 2); } } }
    }
    const L = this.swfx; if (!L?.length) return;
    const GR = new Set(['wake', 'foam', 'tailTele', 'shadowTele', 'gape', 'cloudTele', 'crack', 'shade', 'boil', 'bandTele', 'tideTele']);
    for (const f of L) {
      if (GR.has(f.k) !== !!ground) continue;
      f.t -= dt; const k = Math.max(0, f.t / f.max), u = 1 - k;
      switch (f.k) {
        case 'drop': { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vz -= 300 * dt; if (f.z <= 0) { f.t = Math.min(f.t, 0.05); f.z = 0; } px(g, f.x, f.y - f.z, k > 0.5 ? WAT[3] : WAT[2], Math.min(1, k * 3)); px(g, f.x, f.y - f.z + 1, WAT[1], Math.min(1, k * 2)); break; }
        case 'wake': { const nx = -Math.sin(f.a), ny = Math.cos(f.a); for (const s2 of [-1, 1]) for (let i = 0; i < 4; i++) { const d = 6 + u * 14 + i * 2; px(g, f.x - Math.cos(f.a) * i * 4 + nx * s2 * d, f.y - Math.sin(f.a) * i * 4 + ny * s2 * d * 0.6, i ? WAT[2] : WAT[3], k * 0.8); } break; }
        case 'foam': { const r = f.r * (0.6 + u * 0.6); for (let i = 0; i < 26; i++) { const an = (i / 26) * TAU + hs(i, f.seed) * 0.2, rr = r * (0.85 + hs(i, f.seed + 1) * 0.3); px(g, f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr * 0.55, i % 3 ? WAT[3] : '#ffffff', k, i % 4 ? 1 : 2); } break; }
        case 'crown': { for (let i = 0; i < 14; i++) { const an = (i / 14) * TAU, rr = f.r * (0.4 + u * 0.6), h = Math.sin(Math.min(1, u * 1.4) * Math.PI) * (14 + hs(i, f.seed) * 14); // 물보라 왕관: 둘레에서 물기둥이 솟았다 떨어진다
            for (let j = 0; j < h; j += 2) px(g, f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr * 0.55 - j, j > h - 3 ? '#ffffff' : WAT[2], k, j > h - 3 ? 2 : 1); } break; }
        case 'huff': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } const bx = e.x - e.dir * 6, by = e.y - 34; // 숨구멍에서 물안개가 뿜어진다
          for (let i = 0; i < 6; i++) { const t = (w.t * 2 + i / 6) % 1, x = bx + Math.sin(i * 2 + w.t * 5) * t * 8, y = by - t * 22; px(g, x, y, t < 0.5 ? WAT[3] : CLD[2], (1 - t) * 0.9, t < 0.4 ? 2 : 1); } break; }
        case 'tailTele': { const a = Math.min(1, u * 2.5); for (let i = 0; i < 12; i++) { const an = f.ang + (i / 11 - 0.5) * f.arc; for (let d = 14; d < f.r; d += 7) if ((i + R(d / 7) + R(u * 8)) % 3 === 0) px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, WAT[2], a * 0.8, 2); }
          for (const s2 of [-1, 1]) { const an = f.ang + s2 * f.arc / 2; for (let d = 10; d < f.r; d += 4) px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, WAT[3], a); } break; }
        case 'tail': { const sw = Math.min(1, u * 3); for (const base of [f.ang, f.ang + Math.PI]) for (let i = 0; i < 26; i++) { const v = i / 25, an = base - 1.1 + 2.2 * v * sw, x = f.x + Math.cos(an) * f.r, y = f.y + Math.sin(an) * f.r * 0.6; // 꼬리가 앞뒤로 쓸고 간 물결: 끝이 하얗게 부서진다
            for (let j = 0; j < 6; j++) px(g, x - Math.cos(an) * j * 3, y - Math.sin(an) * j * 2 - j, j < 2 ? '#ffffff' : j < 4 ? WAT[3] : WAT[2], k * (0.4 + v * 0.6), j < 3 ? 2 : 1); } break; }
        case 'spout': { const L2 = Math.hypot(f.x2 - f.x1, f.y2 - f.y1), n = R(L2 / 2), nx = -Math.sin(f.a), ny = Math.cos(f.a); // 물줄기: 출렁이는 굵은 물 · 가운데 하얀 알맹이 · 끝은 부서진다
          for (let i = 0; i < n; i++) { const v = i / n, x = f.x1 + (f.x2 - f.x1) * v, y = f.y1 + (f.y2 - f.y1) * v, wd = 5 + v * 6 + Math.sin(v * 20 + w.t * 30) * 1.5;
            for (let s2 = -wd; s2 <= wd; s2 += 1) px(g, x + nx * s2, y + ny * s2 * 0.8, Math.abs(s2) < wd * 0.3 ? WAT[3] : Math.abs(s2) < wd * 0.75 ? WAT[2] : WAT[1], 0.9); }
          for (let i = 0; i < 6; i++) px(g, f.x2 + (hs(i, f.seed) - 0.5) * 14, f.y2 + (hs(i, f.seed + 1) - 0.5) * 8, '#ffffff', 1, 2); break; }
        case 'sing': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } const n = f.big ? 4 : 3; // 노래: 머리에서 출렁이는 소리 결이 피어오른다
          for (let i = 0; i < n; i++) { const t = (w.t * 1.4 + i / n) % 1, r = 6 + t * 26; for (let j = -5; j <= 5; j++) { const an = -Math.PI / 2 + j * 0.14; px(g, e.x + e.dir * 10 + Math.cos(an) * r + Math.sin(j + w.t * 8) * 1.2, e.y - 30 + Math.sin(an) * r * 0.7, WAT[3], (1 - t) * 0.85); } } break; }
        case 'shadowTele': { const sh = 0.3 + u * 0.7; ditherShape(g, blob(f.x, f.y, f.r * sh, f.seed, 0.45, 14, 1.4), BOD[0], 0.6 * Math.min(1, u * 2), 1.3); // 내려올 자리: 고래 그림자가 길쭉하게 커진다
          for (let i = 0; i < 16; i++) { const an = (i / 16) * TAU; if ((i + R(u * 12)) % 2) continue; px(g, f.x + Math.cos(an) * f.r * 1.4, f.y + Math.sin(an) * f.r * 0.6, WAT[3], u); } break; }
        case 'gape': { const a = Math.min(1, u * 3); for (let i = 0; i < 40; i++) { const an = f.ang + (hs(i, f.seed) - 0.5) * f.arc, t = ((w.t * 1.8 + hs(i, f.seed + 1)) % 1), d = f.r * (1 - t); // 입 앞 부채꼴: 결이 입으로 빨려 든다
            for (let j = 0; j < 6; j++) px(g, f.x + Math.cos(an) * (d + j * 3), f.y + Math.sin(an) * (d + j * 3) * 0.6, j ? CLD[2] : '#ffffff', a * (0.4 + t * 0.6) * (1 - j / 7), j < 2 ? 2 : 1); }
          for (const s2 of [-1, 1]) { const an = f.ang + s2 * f.arc / 2; for (let d = 16; d < f.r; d += 4) px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, WAT[1], a, 2); } break; }
        case 'wisp': { const x = f.x + (f.tx - f.x) * u * u, y = f.y + (f.ty - f.y) * u * u; for (let j = 0; j < 3; j++) px(g, x - (f.tx - f.x) * 0.03 * j, y - (f.ty - f.y) * 0.03 * j, j ? CLD[2] : CLD[3], k, j ? 1 : 2); break; }
        case 'pop': { const r = f.r * (0.5 + u); for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU; px(g, f.x + Math.cos(an) * r, f.y - 6 + Math.sin(an) * r * 0.8, WAT[3], k); } break; }
        case 'cloudTele': { const a = Math.min(1, u * 2.5); ditherShape(g, blob(f.x, f.y, f.r * (0.4 + u * 0.6), f.seed, 0.55, 12), CLD[0], 0.4 * a, 1.25); // 구름 그림자가 드리운다
          for (let i = 0; i < 20; i++) { const an = (i / 20) * TAU; if ((i + R(u * 10)) % 2) continue; px(g, f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.55, WAT[3], a * 0.8); } break; }
        case 'crack': { const a = Math.min(1, u * 2), shake = u > 0.7 ? (R(w.t * 30) & 1) : 0; for (const i of f.tiles) { const x0 = (i % f.tw) * 16, y0 = Math.floor(i / f.tw) * 16; // 구름 바닥에 금이 번진다
            const n = R(1 + u * 3); for (let c = 0; c < n; c++) { let x = x0 + hs(i * 3 + c, f.seed) * 16, y = y0 + hs(i * 5 + c, f.seed) * 16; const an = hs(i + c, f.seed + 2) * TAU; for (let s2 = 0; s2 < 6; s2++) { x += Math.cos(an + (hs(s2, i) - 0.5)) * 1.6; y += Math.sin(an + (hs(s2, i) - 0.5)) * 1.6; px(g, x + shake, y, CLD[0], a); } }
            if (u > 0.5 && hs(i, f.seed + 9) < 0.15) px(g, x0 + 8, y0 + 8, WAT[0], a * 0.7, 2); } break; }
        case 'chunk': { const s2 = Math.max(0, k), y = f.y + u * u * 40; cloud(g, f.x, y, 7 * s2 + 1, f.seed, s2); break; } // 떨어지는 구름 조각: 작아지며 아래로
        case 'mend': { const s2 = u; cloud(g, f.x, f.y + (1 - u) * 20, 6 * s2 + 1, f.seed, Math.min(1, k * 3)); break; }
        case 'shade': { ditherShape(g, blob(f.x, f.y, 22, f.seed, 0.4, 14, 1.4), BOD[0], 0.55, 1.3); bmp(g, FIN, f.x - Math.cos(f.a) * 4, f.y - 4 + Math.sin(w.t * 12), PFIN, 0.95, 2, Math.cos(f.a) >= 0 ? 1 : -1); break; } // 구름 밑 그림자 · 등지느러미만 비죽
        case 'boil': { for (let i = 0; i < 10; i++) { const an = hs(i, f.seed) * TAU, d = hs(i, f.seed + 1) * f.r * 0.7, b = ((w.t * 4 + hs(i, 3)) % 1) * 4; px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.55 - b, WAT[3], 0.9, 2); } // 끓어오르는 거품
          for (let i = 0; i < 18; i++) { const an = (i / 18) * TAU; if ((i + R(u * 10)) % 2) continue; px(g, f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.55, WAT[2], 0.9); } break; }
        case 'bandTele': { const a = Math.min(1, u * 2); for (const b of f.bands) for (let s2 = -f.span; s2 <= f.span; s2 += 6) { if ((R(s2 / 6) + R(u * 8)) % 3) continue; for (const e2 of [-1, 1]) { const x = f.horiz ? f.cx + s2 : f.cx + b + e2 * f.w / 2, y = f.horiz ? f.cy + b + e2 * f.w / 2 : f.cy + s2 * 0.7; px(g, x, y, CLD[3], a * 0.75); } // 띠 가장자리 점선 · 가운데 흐름 표시
            const x = f.horiz ? f.cx + s2 : f.cx + b, y = f.horiz ? f.cy + b : f.cy + s2 * 0.7; px(g, x, y, CLD[2], a * 0.6); px(g, x - (f.horiz ? f.dir : 0) * 2, y - (f.horiz ? 0 : f.dir * 2) - 1, CLD[2], a * 0.6); } break; }
        case 'inhale': { const e = w.enemies.find((z) => z.id === f.id); if (!e) { f.t = 0; break; } for (let i = 0; i < 24; i++) { const an = hs(i, f.seed) * TAU + w.t * 1.5, t = ((w.t * 0.9 + hs(i, f.seed + 1)) % 1), d = f.r * (1 - t), b = an + t * 2.2; // 사방에서 구름결이 휘감겨 빨려 든다
            for (let j = 0; j < 4; j++) px(g, e.x + Math.cos(b - j * 0.06) * (d + j * 3), e.y - 10 + Math.sin(b - j * 0.06) * (d + j * 3) * 0.6, j ? CLD[2] : CLD[3], (1 - t) * 0.9); } break; }
        case 'exhale': { const r = f.r * (0.4 + u * 1.1); for (let i = 0; i < 16; i++) { const an = (i / 16) * TAU + hs(i, f.seed) * 0.2; cloud(g, f.x + Math.cos(an) * r, f.y - 6 + Math.sin(an) * r * 0.55, 5 * k + 1, f.seed + i, k); } break; } // 내쉰 숨: 구름 덩이가 고리로 퍼진다
        case 'tideTele': { const a = Math.min(1, u * 1.8); for (const v of f.waves) { const L2 = v.dx ? f.span : f.span * 0.7, side = v.dx ? f.span * 0.7 : f.span; for (let s2 = -side; s2 <= side; s2 += 5) { if (Math.abs(s2 - v.gap) < f.gapW / 2) continue; // 끝자리에 물이 차오른다 · 빈 틈은 비운다
              const x = v.dx ? f.cx + v.dx * L2 : f.cx + s2, y = v.dx ? f.cy + s2 : f.cy + v.dy * L2; px(g, x, y, WAT[2], a * 0.8, 2); if ((R(s2 / 5) + R(w.t * 10)) % 4 === 0) px(g, x, y - 2, '#ffffff', a); }
            const gx = v.dx ? f.cx + v.dx * L2 : f.cx + v.gap, gy = v.dx ? f.cy + v.gap : f.cy + v.dy * L2; for (const s2 of [-1, 1]) px(g, gx + (v.dx ? 0 : s2 * f.gapW / 2) - 1, gy + (v.dx ? s2 * f.gapW / 2 : 0) - 1, '#ffffff', a, 3); } break; }
      }
    }
    if (ground) this.swfx = L.filter((f) => f.t > 0);
  },
};
