// 오프닝 (2026-12-11 · 사용자: 픽셀 말고 애니메이션처럼)
// 마을 길을 지나며 → 탑을 점점 올려다보고 → 하늘로 올라가 탑만 남고 → 게임 이름.
// 한 장면 · 컷 없음 · 약 6초 뒤 이름이 떠 있는 채로 멈춘다(구름 · 새 · 연기는 계속).
// 세계는 미터 단위 3D 점을 원근으로 비춘다(카메라: 앞으로 camZ · 높이 camY · 올려다보기 pitch).

export const OPEN_T = 6.2;           // 이름이 다 뜨는 때
const W = 1920, H = 1080, F = 1050;  // 그리는 판 · 초점 거리

const ease = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const ease5 = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => (t - a) / (b - a);

// 씨앗 난수 (같은 그림이 늘 같은 자리에)
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function camAt(t) {
  const fwd = ease5(seg(t, 0, 3.6));             // 앞으로
  const tilt = ease5(seg(t, 1.7, 4.9));          // 올려다보기
  const rise = ease5(seg(t, 2.7, 5.6));          // 하늘로
  return { z: lerp(0, 34, fwd), y: lerp(1.7, 1.7, 0) + 140 * rise * rise + 6 * rise, pitch: lerp(0.02, 0.5, tilt), x: Math.sin(t * 1.3) * 0.08 * (1 - rise) };
}

export function makeOpening(canvas, opts = {}) {
  const g = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  const R = rng(7);

  // ── 세계 ──
  const houses = [], fences = [], trees = [], props = [];
  const roofs = ['#8a4a36', '#6f4a3a', '#9a5b3c', '#5e5048', '#7d3f33'];
  const walls = ['#e8d6b8', '#dcc6a2', '#efe0c4', '#d6c0a0'];
  for (let i = 0; i < 9; i++) {
    for (const side of [-1, 1]) {
      if (R() < 0.15) continue;
      const z = 6 + i * 7.5 + R() * 3, w = 5 + R() * 2.5, h = 2.8 + R() * 1.0;
      houses.push({ x: side * (6.2 + R() * 2.5 + w / 2), z, w, h, d: 4.5 + R() * 2, roof: roofs[(R() * roofs.length) | 0], wall: walls[(R() * walls.length) | 0], chim: R() < 0.6, lit: R() < 0.45, side });
    }
  }
  for (let z = 1; z < 82; z += 2.2) for (const side of [-1, 1]) if (R() > 0.12) fences.push({ x: side * (3.4 + R() * 0.15), z, lean: (R() - 0.5) * 0.08 });
  for (let i = 0; i < 70; i++) {
    const side = R() < 0.5 ? -1 : 1, z = 4 + R() * 140;
    trees.push({ x: side * (15 + R() * 40), z, r: 2 + R() * 2.4, h: 3 + R() * 2.5, tone: R() });
  }
  props.push({ kind: 'mill', x: -26, z: 78 });
  props.push({ kind: 'well', x: 4.6, z: 21 });
  props.push({ kind: 'person', x: 2.4, z: 13, act: 'chop' });
  props.push({ kind: 'person', x: -2.2, z: 27, act: 'carry' });
  props.push({ kind: 'person', x: -4.4, z: 40, act: 'wave' });
  props.push({ kind: 'hen', x: 1.6, z: 18 });
  props.push({ kind: 'hen', x: 2.3, z: 18.8 });
  props.push({ kind: 'cart', x: -4.6, z: 33 });
  const clouds = [];
  for (let i = 0; i < 12; i++) clouds.push({ x: (R() - 0.5) * 7000, y: 500 + R() * 1400, z: 2600 + R() * 3000, s: 380 + R() * 420, sp: 8 + R() * 10, seed: (R() * 1e6) | 0 });
  // 탑 꼭대기를 가리는 구름 띠
  for (let i = 0; i < 6; i++) clouds.push({ x: (i - 2.5) * 70 + (R() - 0.5) * 40, y: 1130 + R() * 70, z: 1420 + R() * 60, s: 70 + R() * 40, sp: 1.5 + R() * 2, seed: (R() * 1e6) | 0, cap: true });
  const mounts = [];
  for (let layer = 0; layer < 3; layer++) {
    const pts = [], z = 2600 + layer * 900, n = 46;
    for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * z * 3.4; pts.push([x, (layer === 0 ? 60 : 120 + layer * 70) + Math.abs(Math.sin(i * 0.7 + layer * 2)) * (90 + layer * 110) + R() * 40]); }
    mounts.push({ z, pts, layer });
  }
  const birds = [];
  for (let i = 0; i < 7; i++) birds.push({ x: -380 + R() * 120, y: 700 + R() * 260, z: 2200 + R() * 200, ph: R() * 6, sp: 55 + R() * 20 });
  const TOWER = { x: 0, z: 1500, w0: 300, w1: 110, h: 1200 };

  // ── 원근 ──
  let cam, hz;
  const P = (x, y, z) => { const d = z - cam.z; if (d <= 0.05) return null; const k = F / d; return [W / 2 + (x - cam.x) * k, hz - (y - cam.y) * k, k]; };

  // ── 하늘 ──
  function sky(t) {
    const gr = g.createLinearGradient(0, hz - 2600, 0, hz + 40);
    gr.addColorStop(0, '#16203f'); gr.addColorStop(0.35, '#2c4277'); gr.addColorStop(0.62, '#5f7fb4');
    gr.addColorStop(0.82, '#c9b6c4'); gr.addColorStop(0.93, '#f2c9a2'); gr.addColorStop(1, '#ffd9a8');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // 해 뜨는 쪽 빛무리 (왼쪽 지평선 너머)
    const sx = W * 0.18, sy = hz + 30;
    const sg = g.createRadialGradient(sx, sy, 10, sx, sy, 900);
    sg.addColorStop(0, 'rgba(255,226,170,.85)'); sg.addColorStop(0.25, 'rgba(255,196,140,.35)'); sg.addColorStop(1, 'rgba(255,190,140,0)');
    g.fillStyle = sg; g.fillRect(0, 0, W, H);
    // 별 (올려다볼수록 보인다)
    const st = Math.max(0, Math.min(1, (cam.pitch - 0.2) / 0.3)) * 0.8;
    if (st > 0) {
      const r = rng(3);
      for (let i = 0; i < 90; i++) {
        const x = r() * W, y = hz - 1700 - r() * 1800 + 0 * cam.y, tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
        if (y < -5 || y > H) continue;
        g.fillStyle = `rgba(255,250,235,${st * (0.25 + 0.6 * tw) * r()})`; g.fillRect(x, y, 2, 2);
      }
    }
  }

  function cloud(c, t) {
    const x = c.x + t * c.sp;
    const p = P(x, c.y, c.z); if (!p) return;
    const s = c.s * p[2]; if (p[0] < -s * 2 || p[0] > W + s * 2 || p[1] < -s || p[1] > H + s) return;
    const r = rng(c.seed);
    const blobs = [];
    for (let i = 0; i < 7; i++) { const u = (i / 6 - 0.5); blobs.push([u * 2 * s + (r() - 0.5) * 0.3 * s, -(1 - Math.abs(u) * 1.6) * 0.18 * s + (r() - 0.5) * 0.08 * s, (0.3 + r() * 0.25) * s * (1 - Math.abs(u) * 0.7)]); }
    // 아랫면 (그늘) → 윗면 (햇빛)
    for (const pass of [0, 1]) for (const [bx, by, br] of blobs) {
      const cx = p[0] + bx, cy = p[1] + by - pass * br * 0.18, rr = br * (pass ? 0.8 : 1);
      const gr = g.createRadialGradient(cx - rr * 0.3, cy - rr * 0.4, rr * 0.05, cx, cy, rr);
      if (pass) { gr.addColorStop(0, 'rgba(255,240,226,.55)'); gr.addColorStop(1, 'rgba(255,230,215,0)'); }
      else { gr.addColorStop(0, 'rgba(206,196,214,.7)'); gr.addColorStop(0.7, 'rgba(176,172,204,.45)'); gr.addColorStop(1, 'rgba(170,170,205,0)'); }
      g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rr * 1.5, rr * 0.62, 0, 0, Math.PI * 2); g.fill();
    }
  }

  // 탑: 층층이 좁아지는 북 모양 + 층마다 튀어나온 처마 · 아치 창 · 휘감는 계단 · 아래층 덩굴
  const TIERS = (() => {
    const r = rng(21), out = [], n = 9; let y = 0;
    for (let i = 0; i < n; i++) {
      const hgt = TOWER.h * (i === 0 ? 0.16 : 0.105) * (0.9 + r() * 0.2);
      const w = lerp(TOWER.w0, TOWER.w1, Math.pow(i / (n - 1), 0.9));
      out.push({ y0: y, y1: y + hgt, w, wTop: w * 0.94, seed: (r() * 1e6) | 0 }); y += hgt;
    }
    out.at(-1).y1 = TOWER.h; return out;
  })();
  function tower(t) {
    const T = TOWER;
    const base = P(T.x, 0, T.z), top = P(T.x, T.h, T.z); if (!base) return;
    const k = base[2];
    const body = (x0, x1, xt0, xt1, y0, y1) => { const a = P(x0, y0, T.z), b = P(x1, y0, T.z), c = P(xt1, y1, T.z), d = P(xt0, y1, T.z); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); return [a, b, c, d]; };
    for (const L of TIERS) {
      const [a, b] = body(T.x - L.w / 2, T.x + L.w / 2, T.x - L.wTop / 2, T.x + L.wTop / 2, L.y0, L.y1);
      // 둥근 몸통처럼: 왼쪽 햇빛 → 오른쪽 그늘
      const lg = g.createLinearGradient(a[0], 0, b[0], 0);
      lg.addColorStop(0, '#e2c2a2'); lg.addColorStop(0.18, '#c4a58c'); lg.addColorStop(0.55, '#8a7880'); lg.addColorStop(0.85, '#5b5470'); lg.addColorStop(1, '#4a4662');
      g.fillStyle = lg; g.fill();
      // 돌 줄눈
      const r = rng(L.seed), rows = Math.max(3, Math.round((L.y1 - L.y0) / 22));
      g.lineWidth = Math.max(1, 1.6 * k);
      for (let j = 1; j < rows; j++) {
        const y = lerp(L.y0, L.y1, j / rows), w = lerp(L.w, L.wTop, j / rows);
        const p = P(T.x - w / 2, y, T.z), q = P(T.x + w / 2, y, T.z);
        g.strokeStyle = 'rgba(60,46,60,.18)'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
        for (let m = 0; m < 6; m++) { const u = (m + (j % 2) * 0.5) / 6 + (r() - 0.5) * 0.03; const c = P(T.x + (u - 0.5) * w, y, T.z), d = P(T.x + (u - 0.5) * w, y - (L.y1 - L.y0) / rows, T.z); g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.stroke(); }
      }
      // 아치 창
      const nw = L.y0 === 0 ? 1 : 3;
      for (let m = 0; m < nw; m++) {
        const u = nw === 1 ? -0.05 : (m - 1) * 0.28 - 0.04, y = lerp(L.y0, L.y1, 0.28), w = L.w;
        const c = P(T.x + u * w, y, T.z), ww = Math.max(2, (nw === 1 ? 46 : 15) * k), wh = Math.max(3, (nw === 1 ? 90 : 38) * k);
        g.fillStyle = nw === 1 ? '#2a2034' : 'rgba(42,32,54,.85)';
        g.beginPath(); g.moveTo(c[0] - ww / 2, c[1]); g.lineTo(c[0] - ww / 2, c[1] - wh); g.arc(c[0], c[1] - wh, ww / 2, Math.PI, 0); g.lineTo(c[0] + ww / 2, c[1]); g.fill();
        g.strokeStyle = 'rgba(255,230,200,.25)'; g.lineWidth = Math.max(1, 2 * k); g.beginPath(); g.arc(c[0], c[1] - wh, ww / 2 + 2 * k, Math.PI, Math.PI * 1.6); g.stroke();
      }
      // 처마 (튀어나온 돌 테 · 아래 그림자)
      const lw = L.wTop * 1.12, th = 14;
      body(T.x - lw / 2, T.x + lw / 2, T.x - lw / 2, T.x + lw / 2, L.y1 - th, L.y1);
      const cg = g.createLinearGradient(P(T.x - lw / 2, 0, T.z)[0], 0, P(T.x + lw / 2, 0, T.z)[0], 0);
      cg.addColorStop(0, '#f0d6b6'); cg.addColorStop(0.3, '#c8ab94'); cg.addColorStop(1, '#4e4866');
      g.fillStyle = cg; g.fill();
      const sh = body(T.x - L.wTop / 2, T.x + L.wTop / 2, T.x - L.wTop / 2, T.x + L.wTop / 2, L.y1 - th - 16, L.y1 - th);
      g.fillStyle = 'rgba(40,30,50,.35)'; g.fill();
    }
    // 휘감아 오르는 바깥 계단
    g.strokeStyle = 'rgba(60,48,64,.5)'; g.lineWidth = Math.max(1, 7 * k); g.beginPath();
    for (let i = 0; i <= 260; i++) {
      const y = T.h * 0.95 * i / 260, L = TIERS.find((l) => y <= l.y1) || TIERS.at(-1), w = lerp(L.w, L.wTop, (y - L.y0) / (L.y1 - L.y0)) * 1.02, a = i * 0.13;
      if (Math.cos(a) < 0.05) { g.stroke(); g.beginPath(); continue; }
      const p = P(T.x + Math.sin(a) * w / 2, y, T.z); g.lineTo(p[0], p[1]);
    }
    g.stroke();
    // 아래층 덩굴
    const r = rng(9);
    for (let v = 0; v < 7; v++) {
      const u = (r() - 0.5) * 0.9, len = 60 + r() * 140;
      g.strokeStyle = 'rgba(70,96,54,.7)'; g.lineWidth = Math.max(1, 4 * k); g.beginPath();
      for (let y = 0; y < len; y += 6) { const p = P(T.x + u * TOWER.w0 + Math.sin(y * 0.08 + v) * 5, y, T.z); y ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
      g.stroke();
    }
    // 공기 원근 (높을수록 하늘에 녹는다)
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.restore();
    const ag = g.createLinearGradient(0, top[1], 0, base[1]);
    ag.addColorStop(0, 'rgba(130,150,200,.5)'); ag.addColorStop(0.5, 'rgba(160,160,200,.18)'); ag.addColorStop(1, 'rgba(240,205,175,.3)');
    g.fillStyle = ag;
    for (const L of TIERS) { body(T.x - L.w / 2 * 1.13, T.x + L.w / 2 * 1.13, T.x - L.wTop / 2 * 1.13, T.x + L.wTop / 2 * 1.13, L.y0, L.y1); g.fill(); }
  }

  function mountains() {
    const cols = [['#7b82a6', '#a3a2bd'], ['#6a7299', '#8f92b2'], ['#5a6488', '#7c80a4']];
    for (let li = mounts.length - 1; li >= 0; li--) {
      const m = mounts[li];
      g.beginPath();
      let first = true;
      for (const [x, y] of m.pts) { const p = P(x, y, m.z); if (first) { g.moveTo(p[0], p[1]); first = false; } else g.lineTo(p[0], p[1]); }
      const e = P(m.pts[m.pts.length - 1][0], -400, m.z), s = P(m.pts[0][0], -400, m.z);
      g.lineTo(e[0], e[1]); g.lineTo(s[0], s[1]); g.closePath();
      const top = P(0, 500, m.z)[1], bot = P(0, 0, m.z)[1];
      const gr = g.createLinearGradient(0, top, 0, bot);
      gr.addColorStop(0, cols[m.layer][0]); gr.addColorStop(1, cols[m.layer][1]);
      g.fillStyle = gr; g.fill();
    }
  }

  function ground() {
    const far = P(0, 0, 2600)[1];
    const gr = g.createLinearGradient(0, far, 0, H);
    gr.addColorStop(0, '#9aa07a'); gr.addColorStop(0.05, '#7d9158'); gr.addColorStop(0.4, '#5f7c3e'); gr.addColorStop(1, '#46622c');
    g.fillStyle = gr; g.fillRect(0, far, W, H - far + 2);
    // 먼 들판 줄무늬 (밭)
    const r = rng(11);
    for (let i = 0; i < 40; i++) {
      const z = 120 + r() * 1800, x = (r() - 0.5) * z * 1.6, w = 40 + r() * 160, d = 30 + r() * 80;
      const a = P(x - w / 2, 0, z), b = P(x + w / 2, 0, z), c = P(x + w / 2, 0, z + d), e = P(x - w / 2, 0, z + d);
      if (!a || !c) continue;
      g.fillStyle = ['rgba(150,150,80,.35)', 'rgba(90,120,60,.35)', 'rgba(170,140,90,.3)'][i % 3];
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(e[0], e[1]); g.fill();
    }
    // 흙길
    const L = [], Rr = [];
    for (let z = cam.z + 0.3; z < cam.z + 600; z *= 1.0 + 0.04, z += 0.4) {
      const wob = Math.sin(z * 0.05) * 0.6 + (z > 90 ? Math.sin(z * 0.012) * 18 * Math.min(1, (z - 90) / 200) : 0);
      const hw = z > 90 ? lerp(2.6, 1.6, Math.min(1, (z - 90) / 400)) : 2.6;
      L.push(P(wob - hw, 0, z)); Rr.push(P(wob + hw, 0, z));
    }
    const rg = g.createLinearGradient(0, L[L.length - 1][1], 0, H);
    rg.addColorStop(0, '#c9a77c'); rg.addColorStop(1, '#a37c52');
    g.fillStyle = rg; g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.fill();
    // 바퀴 자국
    for (const off of [-0.9, 0.9]) {
      g.strokeStyle = 'rgba(110,80,50,.35)'; g.lineWidth = 3; g.beginPath(); let st = false;
      for (let z = cam.z + 0.5; z < cam.z + 90; z += 0.5) { const wob = Math.sin(z * 0.05) * 0.6; const p = P(wob + off, 0, z); st ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); st = true; }
      g.stroke();
    }
    // 풀 포기 (가까운 땅)
    const rr = rng(5);
    for (let i = 0; i < 380; i++) {
      const z = 1 + rr() * 70, x = (rr() < 0.5 ? -1 : 1) * (2.8 + rr() * 22);
      if (z < cam.z + 0.6) continue;
      const p = P(x, 0, z); if (!p || p[1] > H + 20) continue;
      const hgt = (0.25 + rr() * 0.3) * p[2];
      g.strokeStyle = rr() < 0.5 ? 'rgba(60,90,40,.8)' : 'rgba(120,150,70,.8)'; g.lineWidth = Math.max(1, 0.05 * p[2]);
      g.beginPath(); for (let j = -1; j <= 1; j++) { g.moveTo(p[0] + j * 0.1 * p[2], p[1]); g.lineTo(p[0] + j * 0.22 * p[2], p[1] - hgt); } g.stroke();
    }
  }

  // ── 마을 물건 ──
  const poly = (arr, fill) => { if (arr.some((p) => !p)) return; g.fillStyle = fill; g.beginPath(); arr.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };

  function house(o, t) {
    const x0 = o.x - o.w / 2, x1 = o.x + o.w / 2, z0 = o.z, z1 = o.z + o.d, h = o.h, rh = o.w * 0.45, xm = o.x;
    const near = o.side < 0 ? x1 : x0; // 길 쪽 벽
    // 길 쪽 옆벽
    poly([P(near, 0, z0), P(near, 0, z1), P(near, h, z1), P(near, h, z0)], shade(o.wall, -0.22));
    // 지붕 (먼 쪽 → 가까운 쪽 비탈)
    poly([P(o.side < 0 ? x0 : x1, h, z0), P(o.side < 0 ? x0 : x1, h, z1), P(xm, h + rh, z1), P(xm, h + rh, z0)], shade(o.roof, -0.25));
    poly([P(near, h, z0), P(near, h, z1), P(xm, h + rh, z1), P(xm, h + rh, z0)], o.roof);
    // 지붕 처마 그림자
    const e0 = P(near, h, z0), e1 = P(near, h, z1);
    if (e0 && e1) { g.strokeStyle = 'rgba(40,24,18,.45)'; g.lineWidth = Math.max(1, 0.12 * e0[2]); g.beginPath(); g.moveTo(e0[0], e0[1]); g.lineTo(e1[0], e1[1]); g.stroke(); }
    // 앞벽 + 박공
    poly([P(x0, 0, z0), P(x1, 0, z0), P(x1, h, z0), P(xm, h + rh, z0), P(x0, h, z0)], o.wall);
    const a = P(x0, 0, z0); if (!a) return; const k = a[2];
    // 기둥 · 들보 (목조 뼈대)
    const beam = (pa, pb, w) => { const p = P(...pa), q = P(...pb); if (!p || !q) return; g.strokeStyle = '#6b4a30'; g.lineWidth = Math.max(1, w * k); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
    beam([x0, 0, z0], [x0, h, z0], 0.22); beam([x1, 0, z0], [x1, h, z0], 0.22); beam([x0, h, z0], [x1, h, z0], 0.2); beam([x0, h * 0.5, z0], [x1, h * 0.5, z0], 0.12);
    beam([x0, h, z0], [xm, h + rh, z0], 0.2); beam([x1, h, z0], [xm, h + rh, z0], 0.2);
    // 문
    const dx = o.side < 0 ? x1 - 1.4 : x0 + 0.6;
    poly([P(dx, 0, z0 - 0.01), P(dx + 0.85, 0, z0 - 0.01), P(dx + 0.85, 1.9, z0 - 0.01), P(dx, 1.9, z0 - 0.01)], '#5a3a26');
    // 창 (불 켜진 집은 따뜻하게)
    const wx = o.side < 0 ? x0 + 0.8 : x1 - 1.8;
    const win = [P(wx, 1.2, z0 - 0.01), P(wx + 1, 1.2, z0 - 0.01), P(wx + 1, 2.1, z0 - 0.01), P(wx, 2.1, z0 - 0.01)];
    poly(win, o.lit ? '#ffc874' : '#3d3a4a');
    if (o.lit && win[0]) {
      const c = [(win[0][0] + win[2][0]) / 2, (win[0][1] + win[2][1]) / 2];
      const gl = g.createRadialGradient(c[0], c[1], 1, c[0], c[1], 1.6 * k);
      gl.addColorStop(0, 'rgba(255,200,120,.45)'); gl.addColorStop(1, 'rgba(255,200,120,0)');
      g.fillStyle = gl; g.fillRect(c[0] - 2 * k, c[1] - 2 * k, 4 * k, 4 * k);
    }
    if (win[0]) { const p = P(wx + 0.5, 1.2, z0 - 0.02), q = P(wx + 0.5, 2.1, z0 - 0.02); g.strokeStyle = '#6b4a30'; g.lineWidth = Math.max(1, 0.08 * k); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
    // 굴뚝 + 연기
    if (o.chim) {
      const cx = xm + (o.side < 0 ? -1 : 1) * o.w * 0.18, cz = z0 + o.d * 0.6, ch = h + rh * 0.9;
      poly([P(cx - 0.35, h + rh * 0.4, cz), P(cx + 0.35, h + rh * 0.4, cz), P(cx + 0.35, ch, cz), P(cx - 0.35, ch, cz)], '#7a6a62');
      smoke(cx, ch + 0.2, cz, t, o.z);
    }
  }

  function smoke(x, y, z, t, seed) {
    for (let i = 0; i < 9; i++) {
      const life = ((t * 0.35 + i / 9 + seed * 0.13) % 1);
      const p = P(x + life * 2.4 + Math.sin(life * 5 + seed) * 0.4, y + life * 5, z); if (!p) continue;
      const r = (0.35 + life * 1.3) * p[2];
      g.fillStyle = `rgba(235,225,225,${0.35 * (1 - life)})`; g.beginPath(); g.arc(p[0], p[1], r, 0, Math.PI * 2); g.fill();
    }
  }

  function fence(f) {
    const a = P(f.x, 0, f.z), b = P(f.x + f.lean, 1.05, f.z); if (!a || !b) return;
    g.strokeStyle = '#7a5636'; g.lineWidth = Math.max(1, 0.14 * a[2]); g.lineCap = 'round';
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    const c = P(f.x, 0.75, f.z + 2.2), d = P(f.x, 0.75, f.z), e = P(f.x, 0.4, f.z + 2.2), q = P(f.x, 0.4, f.z);
    if (c && d) { g.lineWidth = Math.max(1, 0.08 * a[2]); g.strokeStyle = '#8c6744'; g.beginPath(); g.moveTo(d[0], d[1]); g.lineTo(c[0], c[1]); g.moveTo(q[0], q[1]); g.lineTo(e[0], e[1]); g.stroke(); }
    g.lineCap = 'butt';
  }

  function tree(o, t) {
    const b = P(o.x, 0, o.z), c = P(o.x, o.h, o.z); if (!b) return;
    const k = b[2], sway = Math.sin(t * 1.4 + o.x) * 0.06 * o.h * k;
    g.strokeStyle = '#5a4030'; g.lineWidth = Math.max(1, 0.35 * k); g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(c[0] + sway * 0.4, c[1]); g.stroke();
    const r = o.r * k, base = o.tone < 0.5 ? [70, 112, 52] : [88, 120, 58];
    const r2 = rng((o.x * 100) | 0);
    for (let i = 0; i < 6; i++) {
      const bx = c[0] + sway + (r2() - 0.5) * r * 1.2, by = c[1] - r * 0.4 + (r2() - 0.5) * r * 0.9, br = r * (0.5 + r2() * 0.35);
      const gr = g.createRadialGradient(bx - br * 0.4, by - br * 0.4, br * 0.1, bx, by, br);
      gr.addColorStop(0, `rgb(${base[0] + 70},${base[1] + 60},${base[2] + 30})`); gr.addColorStop(1, `rgb(${base[0] - 20},${base[1] - 30},${base[2] - 10})`);
      g.fillStyle = gr; g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
    }
  }

  function person(o, t) {
    const a = P(o.x, 0, o.z); if (!a) return;
    const k = a[2], s = k * 1.7;
    const bob = o.act === 'chop' ? Math.max(0, Math.sin(t * 5)) : o.act === 'carry' ? Math.abs(Math.sin(t * 6)) * 0.03 : 0;
    const x = a[0], y = a[1];
    g.fillStyle = 'rgba(30,30,20,.25)'; g.beginPath(); g.ellipse(x, y, 0.3 * s, 0.07 * s, 0, 0, Math.PI * 2); g.fill();
    // 다리 · 몸
    g.fillStyle = '#4a3a3a'; g.fillRect(x - 0.12 * s, y - 0.45 * s, 0.09 * s, 0.45 * s); g.fillRect(x + 0.03 * s, y - 0.45 * s, 0.09 * s, 0.45 * s);
    g.fillStyle = o.act === 'carry' ? '#5d7aa0' : o.act === 'chop' ? '#a0583c' : '#7b8a4a';
    g.beginPath(); g.moveTo(x - 0.2 * s, y - 0.42 * s); g.lineTo(x + 0.2 * s, y - 0.42 * s); g.lineTo(x + 0.15 * s, y - (0.85 + bob * 0.1) * s); g.lineTo(x - 0.15 * s, y - (0.85 + bob * 0.1) * s); g.fill();
    g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(x, y - (0.97 + bob * 0.1) * s, 0.12 * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#6a4630'; g.beginPath(); g.arc(x, y - (1.01 + bob * 0.1) * s, 0.12 * s, Math.PI, 0); g.fill();
    g.strokeStyle = '#f0c8a0'; g.lineWidth = Math.max(1, 0.06 * s); g.lineCap = 'round';
    if (o.act === 'chop') {
      const an = -2.4 + bob * 2.2, hx = x + Math.cos(an) * 0.35 * s, hy = y - 0.8 * s + Math.sin(an) * 0.35 * s;
      g.beginPath(); g.moveTo(x, y - 0.78 * s); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = '#6b4a30'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(an) * 0.3 * s, hy + Math.sin(an) * 0.3 * s); g.stroke();
      g.fillStyle = '#9aa0a8'; g.beginPath(); g.arc(hx + Math.cos(an) * 0.3 * s, hy + Math.sin(an) * 0.3 * s, 0.06 * s, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8a6040'; g.fillRect(x + 0.25 * s, y - 0.2 * s, 0.3 * s, 0.2 * s);
    } else if (o.act === 'carry') {
      g.beginPath(); g.moveTo(x + 0.15 * s, y - 0.78 * s); g.lineTo(x + 0.3 * s, y - 0.5 * s); g.stroke();
      g.fillStyle = '#7a6a5a'; g.fillRect(x + 0.22 * s, y - 0.5 * s, 0.18 * s, 0.2 * s);
    } else {
      const w = Math.sin(t * 7) * 0.4;
      g.beginPath(); g.moveTo(x - 0.15 * s, y - 0.8 * s); g.lineTo(x - 0.35 * s + w * 0.1 * s, y - 1.2 * s); g.stroke();
    }
    g.lineCap = 'butt';
  }

  function hen(o, t) {
    const hop = Math.abs(Math.sin(t * 4 + o.x * 3)) * 0.08, a = P(o.x + Math.sin(t * 0.8 + o.x) * 0.3, hop, o.z); if (!a) return;
    const s = a[2] * 0.6;
    g.fillStyle = '#f4ede0'; g.beginPath(); g.ellipse(a[0], a[1] - 0.25 * s, 0.25 * s, 0.18 * s, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(a[0] + 0.2 * s, a[1] - 0.42 * s, 0.1 * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d0463a'; g.fillRect(a[0] + 0.18 * s, a[1] - 0.56 * s, 0.06 * s, 0.06 * s);
    g.fillStyle = '#e8a040'; g.fillRect(a[0] + 0.29 * s, a[1] - 0.44 * s, 0.07 * s, 0.03 * s);
  }

  function mill(o, t) {
    const b = P(o.x, 0, o.z); if (!b) return; const k = b[2];
    poly([P(o.x - 2.2, 0, o.z), P(o.x + 2.2, 0, o.z), P(o.x + 1.3, 9, o.z), P(o.x - 1.3, 9, o.z)], '#d9c6a6');
    poly([P(o.x - 1.6, 9, o.z), P(o.x + 1.6, 9, o.z), P(o.x, 11.4, o.z)], '#7d3f33');
    const hub = P(o.x, 9.3, o.z - 0.6);
    for (let i = 0; i < 4; i++) {
      const an = t * 1.1 + i * Math.PI / 2, L = 6 * k, wv = 1.1 * k;
      const ex = hub[0] + Math.cos(an) * L, ey = hub[1] + Math.sin(an) * L;
      g.strokeStyle = '#5a4030'; g.lineWidth = Math.max(1, 0.18 * k); g.beginPath(); g.moveTo(hub[0], hub[1]); g.lineTo(ex, ey); g.stroke();
      const nx = -Math.sin(an) * wv, ny = Math.cos(an) * wv;
      g.fillStyle = 'rgba(240,230,210,.9)'; g.beginPath();
      g.moveTo(hub[0] + Math.cos(an) * L * 0.25, hub[1] + Math.sin(an) * L * 0.25); g.lineTo(ex, ey); g.lineTo(ex + nx, ey + ny); g.lineTo(hub[0] + Math.cos(an) * L * 0.25 + nx, hub[1] + Math.sin(an) * L * 0.25 + ny); g.fill();
    }
    g.fillStyle = '#4a3020'; g.beginPath(); g.arc(hub[0], hub[1], 0.3 * k, 0, Math.PI * 2); g.fill();
  }

  function well(o) {
    poly([P(o.x - 0.8, 0, o.z), P(o.x + 0.8, 0, o.z), P(o.x + 0.8, 0.9, o.z), P(o.x - 0.8, 0.9, o.z)], '#9a948a');
    poly([P(o.x - 1.1, 2.3, o.z), P(o.x + 1.1, 2.3, o.z), P(o.x, 3, o.z)], '#7d3f33');
    const a = P(o.x - 0.7, 0.9, o.z), b = P(o.x - 0.7, 2.3, o.z), c = P(o.x + 0.7, 0.9, o.z), d = P(o.x + 0.7, 2.3, o.z);
    if (a) { g.strokeStyle = '#6b4a30'; g.lineWidth = Math.max(1, 0.12 * a[2]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.stroke(); }
  }

  function cart(o) {
    poly([P(o.x - 1, 0.5, o.z), P(o.x + 1, 0.5, o.z), P(o.x + 1, 1.1, o.z), P(o.x - 1, 1.1, o.z)], '#8c6744');
    for (const dx of [-0.7, 0.7]) { const p = P(o.x + dx, 0.4, o.z - 0.02); if (!p) continue; g.strokeStyle = '#4a3020'; g.lineWidth = Math.max(1, 0.1 * p[2]); g.beginPath(); g.arc(p[0], p[1], 0.4 * p[2], 0, Math.PI * 2); g.stroke(); }
    const p = P(o.x - 0.2, 1.3, o.z); if (p) { g.fillStyle = '#c8a050'; g.beginPath(); g.ellipse(p[0], p[1], 0.7 * p[2], 0.3 * p[2], 0, 0, Math.PI * 2); g.fill(); }
  }

  function bird(b, t) {
    const p = P(b.x + t * b.sp, b.y + Math.sin(t * 1.5 + b.ph) * 10, b.z); if (!p) return;
    const s = 14 * p[2] * 1.2, f = Math.sin(t * 9 + b.ph);
    g.strokeStyle = 'rgba(40,40,60,.8)'; g.lineWidth = Math.max(1.2, s * 0.12); g.lineCap = 'round';
    g.beginPath(); g.moveTo(p[0] - s, p[1] - f * s * 0.5); g.quadraticCurveTo(p[0] - s * 0.4, p[1] - s * 0.3, p[0], p[1]); g.quadraticCurveTo(p[0] + s * 0.4, p[1] - s * 0.3, p[0] + s, p[1] - f * s * 0.5); g.stroke();
    g.lineCap = 'butt';
  }

  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return `rgb(${f(r)},${f(gg)},${f(b)})`;
  }

  // 아침 빛 · 안개 덧칠
  function atmosphere(t) {
    const mg = g.createLinearGradient(0, hz - 120, 0, hz + 160);
    mg.addColorStop(0, 'rgba(255,220,190,0)'); mg.addColorStop(0.5, 'rgba(255,220,195,.35)'); mg.addColorStop(1, 'rgba(255,220,190,0)');
    g.fillStyle = mg; g.fillRect(0, hz - 120, W, 280);
    // 햇살 결 (왼쪽 위에서 비스듬히)
    g.save(); g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) {
      const x = W * (0.05 + i * 0.12) + Math.sin(t * 0.4 + i) * 20;
      const gr = g.createLinearGradient(x, 0, x + 600, H);
      gr.addColorStop(0, 'rgba(255,210,160,0)'); gr.addColorStop(0.5, 'rgba(255,210,160,.05)'); gr.addColorStop(1, 'rgba(255,210,160,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 90, 0); g.lineTo(x + 690, H); g.lineTo(x + 600, H); g.fill();
    }
    g.restore();
    // 가장자리 어둡게
    const vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,8,20,.55)');
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }

  function title(t) {
    const a = ease(seg(t, 4.9, 6.2)); if (a <= 0) return;
    const name = opts.title || '각인의 탑';
    const sub = opts.subtitle || '';
    g.save();
    g.globalAlpha = a;
    const y = H * 0.17 - (1 - a) * 14;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const fs = opts.titleSize || 128;
    g.font = `${fs}px ${opts.font || "'Nanum Myeongjo', 'Noto Serif KR', serif"}`;
    g.shadowColor = 'rgba(255,220,170,.55)'; g.shadowBlur = 40;
    g.fillStyle = '#fff6e6'; g.fillText(name, W / 2, y);
    g.shadowBlur = 0;
    g.lineWidth = 2; g.strokeStyle = 'rgba(80,60,90,.5)'; g.strokeText(name, W / 2, y);
    // 아래 장식 선
    const lw = 340 * a;
    const lg = g.createLinearGradient(W / 2 - lw, 0, W / 2 + lw, 0);
    lg.addColorStop(0, 'rgba(255,240,220,0)'); lg.addColorStop(0.5, 'rgba(255,240,220,.8)'); lg.addColorStop(1, 'rgba(255,240,220,0)');
    g.fillStyle = lg; g.fillRect(W / 2 - lw, y + fs * 0.62, lw * 2, 2);
    if (sub) { g.font = `34px ${opts.font || "'Nanum Myeongjo', 'Noto Serif KR', serif"}`; g.fillStyle = 'rgba(255,246,230,.85)'; g.fillText(sub, W / 2, y + fs * 0.62 + 44); }
    g.restore();
  }

  function draw(t) {
    cam = camAt(t);
    hz = H * 0.56 + cam.pitch * F;
    sky(t);
    for (const c of clouds) if (!c.cap && c.z > TOWER.z) cloud(c, t);
    tower(t);
    for (const c of clouds) if (c.cap) cloud(c, t);
    mountains();
    for (const c of clouds) if (!c.cap && c.z <= TOWER.z) cloud(c, t);
    for (const b of birds) bird(b, t);
    ground();
    // 가까운 것은 나중에 (먼 것부터)
    const list = [];
    for (const o of houses) list.push([o.z, () => house(o, t)]);
    for (const f of fences) list.push([f.z, () => fence(f)]);
    for (const o of trees) list.push([o.z, () => tree(o, t)]);
    for (const o of props) list.push([o.z, () => ({ mill, well, cart, person, hen })[o.kind](o, t)]);
    list.sort((a, b) => b[0] - a[0]);
    for (const [z, fn] of list) if (z > cam.z + 0.4) fn();
    atmosphere(t);
    // 처음 0.5초는 검은 화면에서
    const fin = ease(seg(t, 0, 0.7));
    if (fin < 1) { g.fillStyle = `rgba(0,0,0,${1 - fin})`; g.fillRect(0, 0, W, H); }
    title(t);
  }

  return { draw, W, H };
}
