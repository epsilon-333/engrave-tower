// 의식 연출 (2026-12-15 사용자: 장비 강화 · 뽑기 · 속성 · 핵 합치기에 소리 · 이펙트)
// 창 위에 낮은 해상도 그림판을 하나 깔고 도트로 그린다 — 일마다 움직임이 다르다(크기 · 개수만 바꾼 것이 아니게)
//   forgeOk   망치가 세 번 내려치고 불똥이 포물선으로 튄다 → 달군 쇠가 식으며 결이 드러난다
//   forgeFail 망치 한 번 → 불똥이 잿빛으로 식어 떨어지고 금이 지그재그로 간다 · 김이 피어오른다
//   fuse      두 핵이 나선으로 감아 들어와 부딪치고 → 조각이 튀었다가 되빨려 들어와 단계 수만큼 작은 별이 돈다
//   elem      성질 빛 실 셋이 아래에서 꼬이며 감아 올라 → 무기 자리에서 네 갈래로 반짝 · 가루가 내린다
//   obtain    동전이 위로 튀었다 떨어지며 사라지고 → 희귀도 색 반짝이가 바닥에서 솟는다 (높을수록 겹이 는다)
import { jingle } from '../audio.js';

const W = 240, H = 135;
let cv = null, g = null, list = [], raf = 0, last = 0;
const PAL = { metal: ['#3a3430', '#8a7a6a', '#d0c0a0'], ember: ['#7a1e08', '#e8601c', '#ffd060', '#fff4c0'], ash: ['#2a2624', '#5a5450', '#8a8480'] };
const GRADE = { 1: ['#3a3640', '#b8b0c8', '#e8e4f0'], 2: ['#1e3a22', '#5ac86a', '#c8ffb0'], 3: ['#18284a', '#4a8aff', '#bfe0ff'], 4: ['#2e1840', '#b060f0', '#f0c8ff'], 5: ['#4a2a08', '#ffb030', '#fff0a0'] };

function ensure() {
  if (cv) return;
  cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.id = 'ceremony';
  Object.assign(cv.style, { position: 'fixed', left: '0', top: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 9000, imageRendering: 'pixelated' });
  document.body.appendChild(cv); g = cv.getContext('2d');
}
// 화면 자리(요소 가운데) → 그림판 칸
function at(el) {
  if (!el || !el.getBoundingClientRect) return { x: W / 2, y: H / 2 };
  const r = el.getBoundingClientRect(); return { x: ((r.left + r.width / 2) / innerWidth) * W, y: ((r.top + r.height / 2) / innerHeight) * H };
}
const px = (x, y, c, s = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), s, s); };
const rnd = (a, b) => a + Math.random() * (b - a);
// 망치 실루엣 (그 물건이 원래 그 모양) — 9×7 칸
const HAMMER = ['.111111..', '.122221..', '.111111..', '...33....', '...33....', '...33....', '...33....'];
function hammer(x, y, rot) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(rot);
  const C = { 1: '#2a2420', 2: '#a89880', 3: '#6a4428' };
  HAMMER.forEach((row, j) => [...row].forEach((ch, i) => { if (C[ch]) { g.fillStyle = C[ch]; g.fillRect(i - 4, j - 6, 1, 1); } }));
  g.restore();
}
// 모루 (그 물건 모양) — 가운데가 (x, y)
const ANVIL = ['111111111111111111.', '1222222222222222221', '.1122222222222221..', '...11222222222211..', '.....122222221.....', '.....122222221.....', '....12222222221....', '...1111111111111...'];
function anvil(x, y) { const C = { 1: '#1c1814', 2: '#4a4440' }; ANVIL.forEach((row, j) => [...row].forEach((ch, i) => { if (C[ch]) { g.fillStyle = j === 1 && ch === '2' ? '#6a625a' : C[ch]; g.fillRect(Math.round(x) + i - 9, Math.round(y) + j + 3, 1, 1); } })); }
// 4갈래 반짝 (도트)
function glint(x, y, s, c) { for (let i = -s; i <= s; i++) { const k = Math.abs(i) > s * 0.5 ? c[1] : c[2]; px(x + i, y, k); px(x, y + i, k); } px(x, y, '#ffffff'); if (s > 3) { px(x - 1, y - 1, c[2]); px(x + 1, y + 1, c[2]); px(x + 1, y - 1, c[2]); px(x - 1, y + 1, c[2]); } }

const KINDS = {
  forgeOk: { dur: 2.0, init(o) { o.parts = []; o.hits = 0; },
    draw(o, t) {
      const { x, y } = o, beat = [0.15, 0.47, 0.79];
      for (let i = 0; i < 3; i++) if (t >= beat[i] && o.hits <= i) { o.hits = i + 1; o.flash = 0.12; for (let k = 0; k < 10 + i * 6; k++) { const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05); const v = rnd(40, 90 + i * 20); o.parts.push({ x, y: y - 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rnd(0.5, 1.0), max: 1, c: PAL.ember }); } }
      // 모루 위 달군 쇠: 맞을수록 밝아졌다 식으며 결(밝은 줄)이 드러난다
      const heat = Math.max(0, Math.min(1, o.hits / 3 - Math.max(0, t - 1.0) * 0.6));
      for (let i = -6; i <= 6; i++) for (let j = 1; j < 3; j++) { const e = PAL.ember, c = heat > 0.66 ? e[3] : heat > 0.33 ? e[2] : heat > 0.05 ? e[1] : '#8a7a6a'; px(x + i, y + j, (i + j * 3) % 5 === 0 && t > 1 ? '#fff4d0' : c); }
      anvil(x, y);
      const ph = beat.findIndex((b) => t < b + 0.32), b0 = ph < 0 ? 99 : beat[ph], u = (t - (b0 - 0.15)) / 0.32;
      if (ph >= 0 && t < 1.15) { const k = Math.min(1, u / 0.47), rot = -0.35 - (k * k) * 1.22; hammer(x + 9, y, rot); } // 손잡이를 쥔 자리를 축으로 머리가 내려온다 (빨라지며)
      if (o.flash > 0) { glint(x, y - 2, 6, PAL.ember.slice(1)); o.flash -= 1 / 60; }
      if (t > 1.0 && t < 1.8) for (let i = 0; i < 2; i++) o.parts.push({ x: x + rnd(-8, 8), y: y, vx: rnd(-6, 6), vy: rnd(-30, -15), t: 0.9, max: 0.9, c: PAL.ember, up: true });
      return o.parts;
    } },
  forgeFail: { dur: 2.1, init(o) { o.parts = []; o.hit = false; o.crack = []; },
    draw(o, t) {
      const { x, y } = o;
      if (t >= 0.22 && !o.hit) { o.hit = true; for (let k = 0; k < 14; k++) { const a = rnd(-Math.PI * 0.9, -Math.PI * 0.1), v = rnd(30, 70); o.parts.push({ x, y: y - 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rnd(0.6, 1.1), max: 1.1, c: PAL.ember, cool: true }); }
        let cx = x - 2, cy = y; for (let i = 0; i < 9; i++) { cx += (i % 2 ? 1 : -1) * rnd(1, 3); cy += 1; o.crack.push([cx, cy]); } }
      for (let i = -6; i <= 6; i++) for (let j = 1; j < 3; j++) px(x + i, y + j, t < 0.4 ? PAL.ember[1] : '#6a625a');
      anvil(x, y);
      const n = Math.min(o.crack.length, Math.floor((t - 0.22) * 40)); for (let i = 0; i < n; i++) { px(o.crack[i][0], o.crack[i][1] - 3, '#140e0a'); }
      if (t < 0.5) { const u = Math.min(1, t / 0.22); hammer(x + 9, y, -0.35 - u * u * 1.22 + (t > 0.22 ? (t - 0.22) * 1.5 : 0)); } // 내려친 뒤 힘없이 들린다
      if (t > 0.5 && t < 1.6 && Math.random() < 0.5) o.parts.push({ x: x + rnd(-6, 6), y: y - 2, vx: rnd(-5, 5), vy: rnd(-22, -12), t: 1.2, max: 1.2, c: PAL.ash, up: true, smoke: true });
      return o.parts;
    } },
  fuse: { dur: 2.4, init(o) { o.parts = []; o.boom = false; o.c = GRADE[o.grade] || GRADE[1];
      o.a ||= { x: o.x - 46, y: o.y }; o.b ||= { x: o.x + 46, y: o.y }; o.to ||= { x: o.x, y: o.y }; // 두 칸 → 가운데에서 합쳐 → 결과 칸 (2026-12-22 사용자)
      o.m = { x: (o.a.x + o.b.x) / 2, y: (o.a.y + o.b.y) / 2 - 2 }; o.cur = { ...o.m }; },
    draw(o, t) {
      const c = o.c, T = 0.8, F = 0.45, { a, b, m, to } = o, ease = (u) => u * u * (3 - 2 * u);
      const core = (x, y, R) => { for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const d = i * i + j * j; if (d <= R * R) px(x + i, y + j, d < (R - 2) ** 2 ? (d < 2 ? '#ffffff' : c[2]) : c[1]); } };
      if (t < T) { // 두 핵이 서로를 향해 휘어 들어온다 (꼬리를 끌며)
        for (const [s, side] of [[a, -1], [b, 1]]) for (let k = 0; k < 8; k++) {
          const u = Math.max(0, t / T - k * 0.025), e = ease(u), bend = Math.sin(u * Math.PI) * 10 * side;
          const x = s.x + (m.x - s.x) * e, y = s.y + (m.y - s.y) * e - bend;
          if (k === 0) { core(x, y, 2); px(x - 1, y - 1, '#ffffff'); } else if (Math.random() < 0.8 - k * 0.09) px(x, y, k < 3 ? c[2] : c[1]);
        }
      } else {
        if (!o.boom) { o.boom = true; for (let k = 0; k < 26; k++) { const ang = rnd(0, Math.PI * 2), v = rnd(50, 100); o.parts.push({ x: m.x, y: m.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v * 0.6, t: 1.2, max: 1.2, c, back: o.cur }); } }
        const u = t - T, k = Math.min(1, Math.max(0, (u - 0.3) / F)), e = ease(k); // 터진 뒤 잠깐 머물다 결과 칸으로 날아간다 (조각이 따라 붙는다)
        o.cur.x = m.x + (to.x - m.x) * e; o.cur.y = m.y + (to.y - m.y) * e - Math.sin(k * Math.PI) * 8;
        const R = k < 1 ? 3 : 3 + Math.round(Math.sin((u - 0.3 - F) * 12) * (u < 1.1 ? 1.5 : 0.4));
        core(o.cur.x, o.cur.y, R);
        if (u < 0.15) glint(m.x, m.y, 6, c);
        if (k >= 1 && u < 0.3 + F + 0.15) glint(to.x, to.y, 6, c);
        if (k >= 1) for (let i = 0; i < o.lv; i++) { const ang = u * 3 + (i / o.lv) * Math.PI * 2; glint(to.x + Math.cos(ang) * 12, to.y + Math.sin(ang) * 7, 1, c); }
      }
      return o.parts;
    } },
  elem: { dur: 2.2, init(o) { o.parts = []; o.done = false; },
    draw(o, t) {
      const { x, y } = o, c = o.c, T = 0.95;
      if (t < T) for (let s = 0; s < 3; s++) { // 실 셋이 꼬이며 감아 오른다
        for (let k = 0; k < 18; k++) { const h = (t / T) * 60 - k * 2.2; if (h < 0) continue; const a = h * 0.18 + (s / 3) * Math.PI * 2, r = 14 * (1 - h / 64);
          px(x + Math.cos(a) * r, y + 40 - h, k < 3 ? c[2] : k % 3 ? c[1] : c[0]); } }
      else {
        if (!o.done) { o.done = true; for (let k = 0; k < 30; k++) o.parts.push({ x: x + rnd(-24, 24), y: y + rnd(-20, 4), vx: rnd(-4, 4), vy: rnd(6, 18), t: rnd(0.8, 1.2), max: 1.2, c }); }
        const u = t - T; if (u < 0.5) glint(x, y - 20, Math.round(10 * (1 - u * 1.6) + 2), c);
      }
      return o.parts;
    } },
  obtain: { dur: 2.0, init(o) { o.parts = []; o.c = GRADE[(o.grade || 0) + 1] || GRADE[1]; for (let k = 0; k < 8; k++) o.parts.push({ x: o.x + rnd(-10, 10), y: o.y + 10, vx: rnd(-25, 25), vy: rnd(-90, -60), t: 0.55, max: 0.55, c: ['#7a5a10', '#e8b830', '#fff0a0'], g: 260, coin: true }); o.burst = false; },
    draw(o, t) {
      const { x, y } = o, c = o.c, layers = 1 + (o.grade || 0);
      if (t > 0.45 && !o.burst) { o.burst = true;
        for (let L = 0; L < layers; L++) for (let k = 0; k < 10; k++) o.parts.push({ x: x + rnd(-30, 30), y: y + 16, vx: rnd(-6, 6), vy: rnd(-50, -20) * (1 + L * 0.3), t: 1.2 + L * 0.2, max: 1.4, c, delay: L * 0.15, twinkle: true }); }
      if (t > 0.45 && (o.grade || 0) >= 2 && t < 1.2) glint(x, y - 4, Math.round(6 + Math.sin(t * 20) * 2), c);
      return o.parts;
    } },
};

function step(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  g.clearRect(0, 0, W, H);
  for (const o of list) {
    o.t += dt; const K = KINDS[o.kind], ps = K.draw(o, o.t);
    for (const p of ps) {
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.t -= dt; if (p.t <= 0) continue;
      if (p.back && p.max - p.t > 0.5) { p.vx += (p.back.x - p.x) * 18 * dt; p.vy += (p.back.y - p.y) * 18 * dt; p.vx *= 0.9; p.vy *= 0.9; } // 튀었다가 되빨려 든다
      p.vy += (p.up ? -8 : p.g ?? 140) * dt * (p.smoke ? 0.2 : 1); p.x += p.vx * dt; p.y += p.vy * dt;
      const k = p.t / p.max, col = p.c, cc = p.cool ? (k > 0.7 ? col[2] : k > 0.45 ? col[1] : PAL.ash[k > 0.2 ? 2 : 1]) : col[Math.min(col.length - 1, Math.floor(k * col.length))];
      if (p.twinkle && Math.random() < 0.3) continue; // 반짝이는 깜박인다
      if (p.smoke) { if (Math.random() < k) { px(p.x, p.y, cc, 2); } continue; } // 김: 성겨지며 사라진다
      px(p.x, p.y, cc, p.coin ? 2 : 1);
    }
    for (let i = ps.length - 1; i >= 0; i--) if (ps[i].t <= 0 && !(ps[i].delay > 0)) ps.splice(i, 1);
  }
  list = list.filter((o) => o.t < KINDS[o.kind].dur);
  if (list.length) raf = requestAnimationFrame(step); else { raf = 0; g.clearRect(0, 0, W, H); }
}

// kind · 자리(요소 또는 null) · 덧값 { lv, grade, color: [어둠, 가운데, 밝음], pitch }
export function ceremony(kind, el, opt = {}) {
  if (!KINDS[kind] || typeof document === 'undefined') return;
  ensure(); const p = at(el), o = { kind, t: 0, x: p.x, y: p.y, ...opt };
  if (opt.color) o.c = opt.color;
  for (const k of ['a', 'b', 'to']) if (opt[k]) o[k] = at(opt[k]); // 요소 → 그림판 칸
  KINDS[kind].init(o); list.push(o);
  jingle(kind, opt);
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
}
if (typeof window !== 'undefined') window.__ceremony = ceremony; // 체험실 · 시험
