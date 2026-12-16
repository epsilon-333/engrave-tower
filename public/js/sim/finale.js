// 스킬 핵 5단계 마무리 (2026-12-15 사용자: 크기만 키우고 개수만 늘리지 말고 독창적으로 · 돌려쓰기 줄이기)
// 마무리마다 움직임 · 맞는 모양 · 시간이 다르다 — 그림은 render/finalefx.js 의 'fin' 사건 (s 이름이 같다)
// STG_KINDS 에 붙는다: fn(w, P, x, y, tg, o) — w 는 World · P 는 단계 기술 꾸러미 (pal · mul · lv · skin)
const TAU = Math.PI * 2;
const AT = (e) => e && !e.dead && !e.hidden;
const later = (w, t, fn) => w.delayed.push({ t, run: () => { if (w.state === 'play') fn(); } });
const fin = (w, P, s, o) => w.emit({ t: 'fin', s, pal: P.pal, skin: P.skin, ...o });
const aimA = (w, tg, x, y) => { const p = w.player; if (AT(tg)) return Math.atan2(tg.y - p.y, tg.x - p.x); if (x != null && Math.hypot(x - p.x, y - p.y) > 20) return Math.atan2(y - p.y, x - p.x); return Math.atan2(p.aimY, p.aimX); };
const near = (w, x, y, r, skip) => { let b = null, bd = r; for (const e of w.enemies) { if (!AT(e) || skip?.has(e.id)) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; b = e; } } return b; };
const around = (w, x, y, r, n) => w.enemies.filter((e) => AT(e) && Math.hypot(e.x - x, e.y - y) < r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, n);
const byId = (w, id) => w.enemies.find((e) => e.id === id && AT(e));
const stun = (w, e, s) => { if (s) w.stunE(e, e.def.elite || e.def.boss ? s * 0.35 : s); };
const hitR = (w, P, x, y, r, mul, o = {}) => { for (const e of w.enemiesNear(x, y, r)) { w.cpDmg(P, e, mul); stun(w, e, o.stun); if (o.knock && !e.def.boss) { const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * o.knock; e.kby += dy / l * o.knock; } } };
const segD = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2)); return Math.hypot(px - x1 - dx * u, py - y1 - dy * u); };
const hitSeg = (w, P, x1, y1, x2, y2, wd, mul, seen, o = {}) => { for (const e of w.enemies) if (AT(e) && !seen?.has(e.id) && segD(e.x, e.y, x1, y1, x2, y2) < e.r + wd) { seen?.add(e.id); w.cpDmg(P, e, mul); stun(w, e, o.stun); } };
const pull = (w, x, y, r, k = 6, max = 300) => { for (const e of w.enemiesNear(x, y, r)) if (!e.def.boss) { const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * Math.min(max, l * k); e.kby += dy / l * Math.min(max, l * k); } };
const lift = (e, T, H) => { if (!e.def.boss) { e.flyT = e.flyMax = T; e.flyH = e.def.elite ? H * 0.4 : H; } };
// 일정 시간 동안 프레임마다 (움직이는 것의 맞는 판정)
const every = (w, T, fn, dt = 1 / 30) => { for (let t = 0; t <= T + 1e-6; t += dt) { const tt = t; later(w, tt, () => fn(tt)); } };
const land = (w, x, y) => !w.solid(x, y);

export const FINALES = {
  // 별자리: 둘레 적 위에 별이 떠 한 줄로 이어지고 → 별마다 빛이 내리꽂힌다
  constel(w, P, x, y, tg, o) {
    const L = around(w, x, y, o.r || 170, o.n || 6), pts = L.length ? L.map((e) => ({ id: e.id, x: e.x, y: e.y })) : [{ x, y }];
    fin(w, P, 'constel', { pts, dur: 1.15 });
    later(w, 0.72, () => { for (const q of pts) { const e = q.id != null ? byId(w, q.id) : null; hitR(w, P, e ? e.x : q.x, e ? e.y : q.y, 16, P.mul, o); } w.emit({ t: 'shake', v: 3 }); });
  },
  // 처형날: 하늘에 큰 초승달 날이 걸려 흔들리다 → 떨어져 땅을 가른다
  guillo(w, P, x, y, tg, o) {
    const a = aimA(w, tg, x, y), c = w.groundPoint(x, y);
    fin(w, P, 'guillo', { x: c.x, y: c.y, ang: a + Math.PI / 2, dur: 1.0 });
    later(w, 0.5, () => { const ox = Math.cos(a + Math.PI / 2) * 40, oy = Math.sin(a + Math.PI / 2) * 28; hitSeg(w, P, c.x - ox, c.y - oy, c.x + ox, c.y + oy, 14, P.mul, new Set(), o); w.emit({ t: 'shake', v: 5 }); });
  },
  // 개화: 꽃잎이 펼쳐졌다가 → 오므리며 빨아들이고 → 꽃잎이 사방으로 날아간다
  bloom(w, P, x, y, tg, o) {
    const n = o.n || 6, r = o.r || 56;
    fin(w, P, 'bloom', { x, y, n, r, dur: 1.25 });
    later(w, 0.5, () => pull(w, x, y, r * 1.2, 5, 240));
    later(w, 0.85, () => hitR(w, P, x, y, r * 0.55, P.mul * 0.6, o));
    later(w, 0.9, () => { for (let i = 0; i < n * 2; i++) w.cpShot(P, x, y - 4, (i / (n * 2)) * TAU, 210, 120, P.mul * 0.4, { skin: o.skin || P.skin }); });
  },
  // 해일: 물결 마루가 겨눈 쪽으로 밀려가며 적을 싣고 간다
  tide(w, P, x, y, tg, o) {
    const p = w.player, a = aimA(w, tg, x, y), len = o.len || 190, wd = o.w || 70, sp = 260, seen = new Set(), x0 = p.x, y0 = p.y;
    fin(w, P, 'tide', { x: x0, y: y0, ang: a, len, w: wd, spd: sp, dur: len / sp + 0.35 });
    const c = Math.cos(a), s = Math.sin(a);
    every(w, len / sp, (t) => { const d = t * sp; for (const e of w.enemies) { if (!AT(e)) continue; const dx = e.x - x0, dy = e.y - y0, al = dx * c + dy * s, pe = Math.abs(-dx * s + dy * c); if (al > d - 18 && al < d + 8 && pe < wd / 2 + e.r) { if (!seen.has(e.id)) { seen.add(e.id); w.cpDmg(P, e, P.mul); } if (!e.def.boss) { e.kbx += c * 40; e.kby += s * 40; } } } });
  },
  // 연쇄: 적에서 적으로 튀어 건너간다 (번개면 벼락 · 그 밖은 빛 실)
  hop(w, P, x, y, tg, o) {
    const n = o.n || 6, seen = new Set(), pts = []; let cur = AT(tg) ? tg : near(w, x, y, 140), last = { x: w.player.x, y: w.player.y - 8 };
    while (cur && pts.length < n) { seen.add(cur.id); pts.push({ id: cur.id, x: cur.x, y: cur.y }); cur = near(w, cur.x, cur.y, 120, seen); }
    if (!pts.length) pts.push({ x, y });
    fin(w, P, 'hop', { x: last.x, y: last.y, pts, gap: 0.09, dur: 0.09 * pts.length + 0.35 });
    pts.forEach((q, i) => later(w, 0.06 + i * 0.09, () => { const e = q.id != null ? byId(w, q.id) : null; if (e) { w.cpDmg(P, e, P.mul * (1 + i * 0.08)); stun(w, e, o.stun); } else hitR(w, P, q.x, q.y, 14, P.mul); }));
  },
  // 창 궤도: 내 둘레에 창 여섯이 돌다가 → 하나씩 가까운 적에게 날아가 꽂힌다
  lances(w, P, x, y, tg, o) {
    const n = o.n || 6, seen = new Set();
    fin(w, P, 'lances', { n, hold: 0.6, gap: 0.08, dur: 0.6 + n * 0.08 + 0.1 });
    for (let i = 0; i < n; i++) later(w, 0.6 + i * 0.08, () => {
      const p = w.player, ang = (i / n) * TAU + 0.6 * 4.2, lx = p.x + Math.cos(ang) * 22, ly = p.y - 10 + Math.sin(ang) * 12;
      let e = near(w, p.x, p.y, 200, seen); if (!e) { seen.clear(); e = near(w, p.x, p.y, 200, seen); } if (e) seen.add(e.id);
      const tx = e ? e.x : p.x + Math.cos(ang) * 90, ty = e ? e.y - 4 : p.y + Math.sin(ang) * 70;
      fin(w, P, 'lanceFly', { x: lx, y: ly, x2: tx, y2: ty, dur: 0.16 });
      later(w, 0.14, () => { if (e && AT(e)) w.cpDmg(P, e, P.mul); else hitR(w, P, tx, ty, 14, P.mul); });
    });
  },
  // 포위 잔상: 그 적 둘레에 잔상 여섯이 서고 → 한꺼번에 가운데를 꿰뚫고 지나간다
  encircle(w, P, x, y, tg, o) {
    const t = AT(tg) ? tg : near(w, x, y, 120), cx = t ? t.x : x, cy = t ? t.y : y, n = o.n || 6;
    fin(w, P, 'encircle', { x: cx, y: cy, n, r: o.r || 46, a0: Math.random() * TAU, dur: 0.95 });
    later(w, 0.5, () => { hitR(w, P, cx, cy, 30, P.mul, o); w.emit({ t: 'shake', v: 4 }); });
  },
  // 달리는 균열: 내 앞으로 금이 달려 나가며 가까운 적마다 갈래를 뻗고 · 닿은 자리가 솟는다
  fissure(w, P, x, y, tg, o) {
    const p = w.player, a = aimA(w, tg, x, y), len = w.rayLen(p.x, p.y, a, o.len || 200), sp = 420, c = Math.cos(a), s = Math.sin(a);
    const pts = []; for (let d = 0; d <= len; d += 14) { const j = d ? (Math.random() - 0.5) * 8 : 0; pts.push([p.x + c * d - s * j, p.y + 3 + s * d + c * j]); }
    const br = [];
    for (const e of w.enemies) { if (!AT(e)) continue; const dx = e.x - p.x, dy = e.y - p.y, al = dx * c + dy * s, pe = -dx * s + dy * c; if (al > 0 && al < len && Math.abs(pe) < 60) br.push({ id: e.id, d: al, x: e.x, y: e.y, ax: p.x + c * al, ay: p.y + 3 + s * al }); }
    fin(w, P, 'fissure', { pts, br, spd: sp, dur: len / sp + 0.9 });
    for (const b of br) later(w, b.d / sp + 0.08, () => { const e = byId(w, b.id); if (e) { w.cpDmg(P, e, P.mul); stun(w, e, o.stun); } });
    w.emit({ t: 'shake', v: 3 });
  },
  // 칼날 비: 겨눈 쪽으로 가까운 곳부터 먼 곳까지 칼이 지그재그로 차례로 꽂힌다
  bladefall(w, P, x, y, tg, o) {
    const p = w.player, a = aimA(w, tg, x, y), n = o.n || 8, len = o.len || 150, c = Math.cos(a), s = Math.sin(a), pts = [];
    for (let i = 0; i < n; i++) { const d = 30 + (len - 30) * i / (n - 1), side = (i % 2 ? 1 : -1) * 14, q = w.groundPoint(p.x + c * d - s * side, p.y + s * d + c * side * 0.7); pts.push({ x: q.x, y: q.y, at: i * 0.07 }); }
    fin(w, P, 'bladefall', { pts, fall: 0.2, dur: n * 0.07 + 0.9 });
    for (const q of pts) later(w, q.at + 0.2, () => hitR(w, P, q.x, q.y, 18, P.mul, o));
  },
  // 탄막 나선: 내 발밑에 문양이 돌고 · 세 갈래 나선으로 탄을 뿜는다
  spiral(w, P, x, y, tg, o) {
    const T = o.dur || 1.3, arms = o.arms || 3;
    fin(w, P, 'spiral', { dur: T + 0.2, arms });
    for (let t = 0, k = 0; t < T; t += 0.11, k++) { const tt = t, kk = k; later(w, tt, () => { const p = w.player; for (let i = 0; i < arms; i++) w.cpShot(P, p.x, p.y - 6, (i / arms) * TAU + kk * 0.42, 200, 150, P.mul * 0.26, { skin: o.skin || P.skin, small: true }); }); }
  },
  // 붕괴 돔: 그 자리를 덮은 막이 점점 좁아지며 빨아들이고 → 한 점에서 터진다
  dome(w, P, x, y, tg, o) {
    const r = o.r || 72;
    fin(w, P, 'dome', { x, y, r, dur: 1.25 });
    later(w, 0.3, () => pull(w, x, y, r, 3, 160)); later(w, 0.6, () => pull(w, x, y, r, 4, 200));
    later(w, 0.95, () => { hitR(w, P, x, y, r * 0.65, P.mul, o); w.emit({ t: 'shake', v: 6 }); });
  },
  // 간헐천: 지그재그로 땅이 차례로 뿜어 올라 적을 띄운다
  geyser(w, P, x, y, tg, o) {
    const p = w.player, a = aimA(w, tg, x, y), n = o.n || 6, c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < n; i++) { const d = 34 + i * 30, side = i % 2 ? 1 : -1, gx = p.x + c * d - s * 16 * side, gy = p.y + s * d + c * 16 * side * 0.7;
      later(w, 0.04 + i * 0.12, () => { if (!land(w, gx, gy)) return; fin(w, P, 'geyser', { x: gx, y: gy, dur: 0.8 }); for (const e of w.enemiesNear(gx, gy, 18)) { w.cpDmg(P, e, P.mul); lift(e, 0.6, 24); } }); }
  },
  // 매듭: 나와 둘레 적들 사이에 실이 팽팽히 걸리고 → 끊어지며 적을 끌어온다
  tether(w, P, x, y, tg, o) {
    const p = w.player, L = around(w, p.x, p.y, o.r || 160, o.n || 5); if (!L.length && AT(tg)) L.push(tg);
    fin(w, P, 'tether', { ids: L.map((e) => e.id), dur: 1.05, snap: 0.85 });
    later(w, 0.85, () => { for (const e0 of L) { const e = byId(w, e0.id); if (!e) continue; w.cpDmg(P, e, P.mul); stun(w, e, o.stun); if (!e.def.boss) { const dx = w.player.x - e.x, dy = w.player.y - e.y, l = Math.hypot(dx, dy) || 1; e.kbx += dx / l * Math.min(260, l * 3); e.kby += dy / l * Math.min(260, l * 3); } } w.emit({ t: 'shake', v: 3 }); });
  },
  // 원반: 큰 원반이 겨눈 쪽으로 날아갔다가 → 나에게 돌아온다 (갈 때 · 올 때 맞는다)
  disc(w, P, x, y, tg, o) {
    const p = w.player, a = aimA(w, tg, x, y), len = w.rayLen(p.x, p.y, a, o.len || 170), T = 0.38, x0 = p.x, y0 = p.y - 8, A = new Set(), B = new Set(), st = { x: x0, y: y0 };
    fin(w, P, 'disc', { x: x0, y: y0, ang: a, len, T, dur: T * 2 });
    every(w, T * 2, (t) => { if (t <= T) { const k = 1 - (1 - t / T) ** 2; st.x = x0 + Math.cos(a) * len * k; st.y = y0 + Math.sin(a) * len * k; } else { const k = ((t - T) / T) ** 2, q = w.player; st.x += (q.x - st.x) * Math.min(1, k + 0.15); st.y += (q.y - 8 - st.y) * Math.min(1, k + 0.15); }
      const S = t <= T ? A : B; for (const e of w.enemiesNear(st.x, st.y + 6, 22)) if (!S.has(e.id)) { S.add(e.id); w.cpDmg(P, e, P.mul * (t <= T ? 1 : 0.7)); } });
  },
  // 굴러가는 바위: 바위 넷이 엇갈린 줄로 굴러 나간다
  boulders(w, P, x, y, tg, o) {
    const p = w.player, a = aimA(w, tg, x, y), n = o.n || 4, c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 18, x0 = p.x - s * off, y0 = p.y + c * off * 0.7, len = w.rayLen(x0, y0, a, o.len || 220), T = len / 260, seen = new Set();
      later(w, i * 0.1, () => { fin(w, P, 'boulder', { x: x0, y: y0, ang: a, len, dur: T + 0.25 }); every(w, T, (t) => { const d = t * 260; for (const e of w.enemiesNear(x0 + c * d, y0 + s * d, 16)) if (!seen.has(e.id)) { seen.add(e.id); w.cpDmg(P, e, P.mul); if (!e.def.boss) { e.kbx += c * 120; e.kby += s * 120; } } }); }); }
  },
  // 낙인 순서: 둘레 적 발밑에 문양이 하나씩 새겨지고 → 새겨진 차례로 터진다
  brand(w, P, x, y, tg, o) {
    const L = around(w, x, y, o.r || 150, o.n || 6), pts = L.length ? L.map((e) => ({ id: e.id, x: e.x, y: e.y })) : [{ x, y }];
    fin(w, P, 'brand', { pts, at: 0.5, gap: 0.15, dur: 0.5 + pts.length * 0.15 + 0.5 });
    pts.forEach((q, i) => later(w, 0.5 + i * 0.15, () => { const e = q.id != null ? byId(w, q.id) : null; hitR(w, P, e ? e.x : q.x, e ? e.y : q.y, 24, P.mul, o); }));
  },
  // 대혜성: 큰 혜성이 비스듬히 떨어져 → 그 자리에서 크게 터진다
  comet(w, P, x, y, tg, o) {
    const c = w.groundPoint(x, y), sd = w.player.x < c.x ? -1 : 1;
    fin(w, P, 'comet', { x: c.x, y: c.y, sd, fall: 0.55, dur: 1.3 });
    later(w, 0.55, () => { hitR(w, P, c.x, c.y, o.r || 52, P.mul, o); w.emit({ t: 'shake', v: 7 }); });
  },
  // 교차 광선: 네 모서리에서 빛줄기가 그 자리로 모여 → 만나는 점이 터진다
  cross(w, P, x, y, tg, o) {
    const a0 = Math.PI / 4 + (Math.random() - 0.5) * 0.4, D = o.d || 100, src = [0, 1, 2, 3].map((i) => ({ x: x + Math.cos(a0 + i * Math.PI / 2) * D, y: y - 8 + Math.sin(a0 + i * Math.PI / 2) * D * 0.7 })), seen = new Set();
    fin(w, P, 'cross', { x, y: y - 8, src, dur: 0.85 });
    later(w, 0.3, () => { for (const q of src) hitSeg(w, P, q.x, q.y + 8, x, y, 10, P.mul * 0.4, seen); });
    later(w, 0.42, () => { hitR(w, P, x, y, o.r || 38, P.mul, o); w.emit({ t: 'shake', v: 5 }); });
  },
  // 파문: 그 자리에서 땅이 세 번 울려 물결이 번진다 (물결이 지나갈 때 맞는다)
  ripple(w, P, x, y, tg, o) {
    const n = o.n || 3, R = o.r || 100, T = 0.5;
    fin(w, P, 'ripple', { x, y, n, r: R, T, gap: 0.24, dur: 0.24 * (n - 1) + T + 0.1 });
    for (let i = 0; i < n; i++) { const seen = new Set(); later(w, i * 0.24, () => every(w, T, (t) => { const rr = R * (t / T); for (const e of w.enemies) if (AT(e) && !seen.has(e.id)) { const d = Math.hypot(e.x - x, (e.y - y) / 0.7); if (Math.abs(d - rr) < 12 + e.r) { seen.add(e.id); w.cpDmg(P, e, P.mul); } } })); }
  },
  // 진자: 하늘에 걸린 큰 날이 그 자리를 세 번 쓸고 지나간다
  pendulum(w, P, x, y, tg, o) {
    const c = w.groundPoint(x, y), W = o.w || 70;
    fin(w, P, 'pendulum', { x: c.x, y: c.y, w: W, T: 0.3, n: 3, dur: 1.15 });
    for (let i = 0; i < 3; i++) later(w, 0.2 + i * 0.3 + 0.15, () => { for (const e of w.enemies) if (AT(e) && Math.abs(e.x - c.x) < W && Math.abs(e.y - c.y) < 22) { w.cpDmg(P, e, P.mul * 0.5); if (!e.def.boss) e.kbx += (i % 2 ? -1 : 1) * 90; } });
  },
  // 띄우고 내리꽂기: 둘레 적이 공중으로 떠올랐다가 → 한꺼번에 땅에 꽂힌다
  levitate(w, P, x, y, tg, o) {
    const L = around(w, x, y, o.r || 90, 8);
    fin(w, P, 'levitate', { x, y, r: o.r || 90, ids: L.map((e) => e.id), dur: 1.25 });
    for (const e of L) lift(e, 0.95, 30);
    later(w, 0.9, () => { for (const e0 of L) { const e = byId(w, e0.id); if (e) { w.cpDmg(P, e, P.mul); stun(w, e, o.stun || 0.4); fin(w, P, 'slam', { x: e.x, y: e.y, dur: 0.7 }); } } if (!L.length) hitR(w, P, x, y, 30, P.mul); w.emit({ t: 'shake', v: 5 }); });
  },
  // 포물선 일제: 위로 높이 쏘아 올린 것이 그 둘레에 비처럼 내려꽂힌다
  mortar(w, P, x, y, tg, o) {
    const n = o.n || 10, p = w.player;
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = i ? 12 + Math.random() * (o.r || 60) : 0, c = w.groundPoint(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7);
      later(w, i * 0.05, () => { fin(w, P, 'mortar', { x: p.x, y: p.y - 10, x2: c.x, y2: c.y, h: 48 + Math.random() * 18, dur: 0.5 }); later(w, 0.5, () => hitR(w, P, c.x, c.y, 18, P.mul)); }); }
  },
  // 안팎 고리: 고리가 바깥으로 퍼졌다가 → 다시 안으로 조여든다
  nova2(w, P, x, y, tg, o) {
    const R = o.r || 90, T = 0.35, A = new Set(), B = new Set();
    fin(w, P, 'nova2', { x, y, r: R, T, dur: T * 2 + 0.15 });
    every(w, T * 2, (t) => { const rr = t <= T ? R * (t / T) : R * (1 - (t - T) / T), S = t <= T ? A : B; for (const e of w.enemies) if (AT(e) && !S.has(e.id)) { const d = Math.hypot(e.x - x, (e.y - y) / 0.7); if (Math.abs(d - rr) < 12 + e.r) { S.add(e.id); w.cpDmg(P, e, P.mul * (t <= T ? 0.6 : 1)); if (t > T && !e.def.boss) { e.kbx += (x - e.x) * 2; e.kby += (y - e.y) * 2; } } } });
  },
  // 격자 가시: 겨눈 곳에 줄줄이 땅이 솟는다 (가까운 줄부터 먼 줄로)
  grid(w, P, x, y, tg, o) {
    const a = aimA(w, tg, x, y), c = Math.cos(a), s = Math.sin(a), rows = o.rows || 3, cols = o.cols || 4, pts = [];
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const al = (r - (rows - 1) / 2) * 26, pe = (k - (cols - 1) / 2) * 24 + (r % 2 ? 12 : 0), gx = x + c * al - s * pe, gy = y + s * al + c * pe * 0.7; if (land(w, gx, gy)) pts.push({ x: gx, y: gy, at: 0.08 + r * 0.14 + k * 0.02 }); }
    fin(w, P, 'grid', { pts, dur: 0.08 + rows * 0.14 + 0.8 });
    for (const q of pts) later(w, q.at, () => hitR(w, P, q.x, q.y, 14, P.mul * 0.6, o));
  },
  // 혼 거두기: 둘레 적에게서 혼이 빠져나와 → 휘어 날아와 나를 채운다
  harvest(w, P, x, y, tg, o) {
    const L = around(w, w.player.x, w.player.y, o.r || 160, o.n || 6);
    for (const e of L) w.cpDmg(P, e, P.mul);
    fin(w, P, 'harvest', { pts: L.map((e) => ({ x: e.x, y: e.y - 8 })), dur: 0.9 });
    later(w, 0.7, () => { w.heal(w.d.maxHp * (o.v || 0.015) * L.length, 'support'); });
  },
  // 휘는 초승달: 초승달 넷이 휘어 날아가 그 자리에서 엇갈린다
  crescents(w, P, x, y, tg, o) {
    const p = w.player, n = o.n || 4, a = aimA(w, tg, x, y), x0 = p.x, y0 = p.y - 8, T = 0.42, paths = [];
    for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, bend = (1 + (i >> 1)) * 46 * side; const mx = (x0 + x) / 2 - Math.sin(a) * bend, my = (y0 + y) / 2 + Math.cos(a) * bend; paths.push([x0, y0, mx, my, x + Math.cos(a) * 40, y - 8 + Math.sin(a) * 40]); }
    fin(w, P, 'crescents', { paths, T, dur: T + 0.15 });
    const seen = paths.map(() => new Set());
    every(w, T, (t) => { const k = t / T; paths.forEach((q, i) => { const bx = (1 - k) ** 2 * q[0] + 2 * (1 - k) * k * q[2] + k * k * q[4], by = (1 - k) ** 2 * q[1] + 2 * (1 - k) * k * q[3] + k * k * q[5]; for (const e of w.enemiesNear(bx, by + 8, 16)) if (!seen[i].has(e.id)) { seen[i].add(e.id); w.cpDmg(P, e, P.mul * 0.45); } }); });
    later(w, T * 0.72, () => hitR(w, P, x, y, 22, P.mul * 0.6, o));
  },
  // 일식: 그 자리를 검은 원판이 덮고 · 가장자리에 빛이 타오르다 → 번쩍인다
  eclipse(w, P, x, y, tg, o) {
    const r = o.r || 62;
    fin(w, P, 'eclipse', { x, y, r, dur: 1.2 });
    later(w, 0.82, () => { hitR(w, P, x, y, r, P.mul, o); w.emit({ t: 'shake', v: 5 }); });
  },
  // 거대 무기: 그 자리 뒤로 거대한 무기가 솟았다가 → 내리찍어 양옆으로 땅이 갈라진다
  giant(w, P, x, y, tg, o) {
    const c = w.groundPoint(x, y), sd = w.player.x <= c.x ? 1 : -1, seen = new Set();
    fin(w, P, 'giant', { x: c.x, y: c.y, sd, img: o.img || 'weapon_big_hammer', dur: 1.25, at: 0.55 });
    later(w, 0.55, () => { hitR(w, P, c.x, c.y, o.r || 34, P.mul, o); hitSeg(w, P, c.x - 90, c.y, c.x + 90, c.y, 12, P.mul * 0.4, seen); w.emit({ t: 'shake', v: 8 }); });
  },
  // 엑스자 바람: 그 둘레를 엇갈린 칼바람이 여러 번 긋는다
  xcut(w, P, x, y, tg, o) {
    const n = o.n || 6, cuts = [];
    for (let i = 0; i < n; i++) { const a = (i % 2 ? 0.75 : -0.75) + (Math.random() - 0.5) * 0.5 + (i % 4 > 1 ? Math.PI / 2 : 0), d = Math.random() * (o.r || 34), b = Math.random() * TAU; cuts.push({ x: x + Math.cos(b) * d, y: y - 6 + Math.sin(b) * d * 0.6, a, at: i * 0.08 }); }
    fin(w, P, 'xcut', { cuts, dur: n * 0.08 + 0.4 });
    for (const q of cuts) later(w, q.at, () => hitSeg(w, P, q.x - Math.cos(q.a) * 26, q.y + 6 - Math.sin(q.a) * 26, q.x + Math.cos(q.a) * 26, q.y + 6 + Math.sin(q.a) * 26, 8, P.mul * 0.35, null));
  },
  // 사슬 끌기: 땅에서 사슬이 솟아 적들을 묶고 → 가운데로 끌어와 내리친다
  chains(w, P, x, y, tg, o) {
    const L = around(w, x, y, o.r || 130, o.n || 5);
    fin(w, P, 'chains', { x, y, ids: L.map((e) => e.id), pull: 0.5, dur: 1.1 });
    for (const e of L) w.stunE(e, e.def.boss ? 0.2 : 0.6);
    later(w, 0.5, () => pull(w, x, y, 160, 9, 380));
    later(w, 0.9, () => { hitR(w, P, x, y, 32, P.mul, o); w.emit({ t: 'shake', v: 5 }); });
  },
  // 채찍 줄기: 땅에서 줄기가 솟아 적마다 차례로 후려친다
  whips(w, P, x, y, tg, o) {
    const L = around(w, x, y, o.r || 140, o.n || 6), pts = L.length ? L.map((e) => ({ id: e.id, x: e.x, y: e.y })) : [{ x, y }];
    pts.forEach((q, i) => { const a = Math.random() * TAU, bx = q.x + Math.cos(a) * 22, by = q.y + Math.sin(a) * 12;
      later(w, i * 0.1, () => { if (!land(w, bx, by)) return; const e = q.id != null ? byId(w, q.id) : null; fin(w, P, 'whip', { x: bx, y: by, x2: e ? e.x : q.x, y2: e ? e.y - 6 : q.y - 6, dur: 0.55 }); later(w, 0.22, () => { if (e && AT(e)) { w.cpDmg(P, e, P.mul); stun(w, e, o.stun); } else hitR(w, P, q.x, q.y, 14, P.mul); }); }); });
  },
  // 메아리 파: 겨눈 쪽으로 소리 물결 셋이 겹겹이 밀려간다
  echo(w, P, x, y, tg, o) {
    const p = w.player, a = aimA(w, tg, x, y), n = o.n || 3, len = o.len || 170, arc = o.arc || 1.1, sp = 300;
    fin(w, P, 'echo', { x: p.x, y: p.y - 6, ang: a, n, len, arc, spd: sp, gap: 0.15, dur: 0.15 * (n - 1) + len / sp + 0.1 });
    for (let i = 0; i < n; i++) { const seen = new Set(), x0 = p.x, y0 = p.y; later(w, i * 0.15, () => every(w, len / sp, (t) => { const rr = t * sp; for (const e of w.enemies) if (AT(e) && !seen.has(e.id)) { const dx = e.x - x0, dy = e.y - y0, d = Math.hypot(dx, dy), da = Math.abs(((Math.atan2(dy, dx) - a + Math.PI * 3) % TAU) - Math.PI); if (Math.abs(d - rr) < 12 + e.r && da < arc / 2 + 0.15) { seen.add(e.id); w.cpDmg(P, e, P.mul * 0.5); stun(w, e, o.stun); if (!e.def.boss) { e.kbx += Math.cos(a) * 70; e.kby += Math.sin(a) * 70; } } } })); }
  },
  // 아가리: 그 자리 위아래에서 이빨 줄이 닫힌다
  maw(w, P, x, y, tg, o) {
    const t = AT(tg) ? tg : near(w, x, y, 80), cx = t ? t.x : x, cy = t ? t.y : y;
    fin(w, P, 'maw', { x: cx, y: cy - 8, dur: 0.85, at: 0.38 });
    later(w, 0.38, () => { hitR(w, P, cx, cy, o.r || 30, P.mul, { stun: o.stun ?? 0.6 }); w.emit({ t: 'shake', v: 5 }); });
  },
  // 분광: 빛줄기가 그 적을 꿰뚫고 · 등 뒤에서 다섯 갈래로 갈라진다
  prism(w, P, x, y, tg, o) {
    const p = w.player, t = AT(tg) ? tg : near(w, x, y, 120), tx = t ? t.x : x, ty = t ? t.y : y, a = Math.atan2(ty - p.y, tx - p.x), seen = new Set(), rays = [];
    hitSeg(w, P, p.x, p.y, tx, ty, 8, P.mul, seen);
    for (let i = 0; i < 5; i++) { const b = a + (i - 2) * 0.28, L = w.rayLen(tx, ty, b, o.len || 110); rays.push({ x2: tx + Math.cos(b) * L, y2: ty - 6 + Math.sin(b) * L }); }
    fin(w, P, 'prism', { x: p.x, y: p.y - 8, tx, ty: ty - 6, rays, dur: 0.6 });
    later(w, 0.1, () => { const s2 = new Set(seen); for (const r of rays) hitSeg(w, P, tx, ty, r.x2, r.y2 + 6, 8, P.mul * 0.6, s2); });
  },
  // 불꽃놀이: 하늘로 쏘아 올린 것이 터져 → 불티가 둘레 적에게 쏟아진다
  firework(w, P, x, y, tg, o) {
    const p = w.player, n = o.n || 8, L = around(w, x, y, 120, n), pts = [];
    for (let i = 0; i < n; i++) { const e = L[i % Math.max(1, L.length)]; const c = e ? { x: e.x + (i >= L.length ? (Math.random() - 0.5) * 40 : 0), y: e.y } : w.groundPoint(x + (Math.random() - 0.5) * 100, y + (Math.random() - 0.5) * 60); pts.push({ x: c.x, y: c.y, at: 0.55 + i * 0.04 }); }
    fin(w, P, 'firework', { x: p.x, y: p.y - 10, top: 78, up: 0.36, pts, dur: 0.55 + n * 0.04 + 0.4 });
    for (const q of pts) later(w, q.at + 0.22, () => hitR(w, P, q.x, q.y, 16, P.mul * 0.55));
  },
  // 떠도는 회오리: 회오리가 2.5초 동안 가까운 적을 찾아 떠돈다
  wander(w, P, x, y, tg, o) {
    const T = o.dur || 2.5, st = { x, y }, hits = new Map(), id = Math.random();
    fin(w, P, 'wander', { id, x, y, dur: T });
    every(w, T, (t) => { const e = near(w, st.x, st.y, 200); if (e) { const dx = e.x - st.x, dy = e.y - st.y, l = Math.hypot(dx, dy) || 1, v = Math.min(l, 80 / 30); st.x += dx / l * v; st.y += dy / l * v; } w.emit({ t: 'finMove', id, x: st.x, y: st.y });
      for (const q of w.enemiesNear(st.x, st.y, 22)) { const h = hits.get(q.id) ?? -9; if (t - h >= 0.3) { hits.set(q.id, t); w.cpDmg(P, q, P.mul * 0.3); } } });
  },
  // 결정 꽃: 그 자리에 결정이 꽃처럼 자라 → 깨져 조각이 사방으로 날아간다
  crystal(w, P, x, y, tg, o) {
    const c = w.groundPoint(x, y);
    fin(w, P, 'crystal', { x: c.x, y: c.y, dur: 0.9, at: 0.62 });
    later(w, 0.62, () => { hitR(w, P, c.x, c.y, 38, P.mul, o); for (let i = 0; i < 10; i++) w.cpShot(P, c.x, c.y - 10, (i / 10) * TAU, 230, 110, P.mul * 0.35, { skin: 'shard' }); w.emit({ t: 'shake', v: 4 }); });
  },
  // 방울 모으기: 둘레 적에게서 방울이 솟아 하늘의 큰 덩이로 모이고 → 떨어진다
  gather(w, P, x, y, tg, o) {
    const L = around(w, x, y, o.r || 150, 8), c = w.groundPoint(x, y);
    for (const e of L) w.cpDmg(P, e, P.mul * 0.3);
    fin(w, P, 'gather', { x: c.x, y: c.y, src: L.map((e) => ({ x: e.x, y: e.y - 6 })), dur: 1.25, drop: 0.75 });
    later(w, 1.0, () => { hitR(w, P, c.x, c.y, o.r2 || 50, P.mul, o); w.emit({ t: 'shake', v: 6 }); });
  },
  // 찢긴 틈: 그 자리를 가로지르는 틈이 벌어져 적을 빨아들이고 → 닫히며 벤다
  rift(w, P, x, y, tg, o) {
    const a = aimA(w, tg, x, y) + Math.PI / 2, L = o.len || 60, x1 = x - Math.cos(a) * L, y1 = y - Math.sin(a) * L * 0.7, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L * 0.7;
    fin(w, P, 'rift', { x1, y1: y1 - 6, x2, y2: y2 - 6, dur: 1.05, shut: 0.82 });
    later(w, 0.3, () => pull(w, x, y, 100, 3, 160)); later(w, 0.55, () => pull(w, x, y, 100, 4, 200));
    later(w, 0.82, () => { hitSeg(w, P, x1, y1, x2, y2, 22, P.mul, new Set(), o); w.emit({ t: 'shake', v: 5 }); });
  },
  // 비석: 그 자리에 돌기둥 비석이 솟아 세 번 맥박친다
  totem(w, P, x, y, tg, o) {
    const c = w.groundPoint(x, y), n = o.n || 3;
    fin(w, P, 'totem', { x: c.x, y: c.y, n, r: o.r || 60, at: 0.45, gap: 0.4, dur: 0.45 + n * 0.4 + 0.3 });
    for (let i = 0; i < n; i++) later(w, 0.45 + i * 0.4, () => hitR(w, P, c.x, c.y, o.r || 60, P.mul * 0.5, o));
  },
  // 거울 방: 그 둘레에 거울 여섯이 서고 · 빛이 거울 사이를 별 모양으로 튄다
  mirrors(w, P, x, y, tg, o) {
    const n = 6, R = o.r || 58, a0 = Math.random() * TAU, ms = [...Array(n)].map((_, i) => ({ x: x + Math.cos(a0 + (i / n) * TAU) * R, y: y - 6 + Math.sin(a0 + (i / n) * TAU) * R * 0.7 })), order = [0, 2, 4, 1, 3, 5, 0], seen = new Set();
    fin(w, P, 'mirrors', { ms, order, at: 0.35, gap: 0.06, dur: 0.35 + 6 * 0.06 + 0.4 });
    for (let k = 0; k < 6; k++) later(w, 0.35 + k * 0.06, () => { const A = ms[order[k]], B = ms[order[k + 1]]; hitSeg(w, P, A.x, A.y + 6, B.x, B.y + 6, 8, P.mul * 0.45, null); });
  },
  // 쏟아지는 돌: 내 앞 부채꼴에 가까운 곳부터 먼 곳으로 돌이 쏟아진다
  avalanche(w, P, x, y, tg, o) {
    const p = w.player, a = aimA(w, tg, x, y), n = o.n || 12;
    for (let i = 0; i < n; i++) { const d = 30 + (i / n) * (o.len || 150), b = a + (Math.random() - 0.5) * 0.9, c = w.groundPoint(p.x + Math.cos(b) * d, p.y + Math.sin(b) * d);
      later(w, i * 0.05, () => { fin(w, P, 'drop', { x: c.x, y: c.y, h: 70, fall: 0.25, rs: (Math.random() * 4) | 0, dur: 0.8 }); later(w, 0.25, () => hitR(w, P, c.x, c.y, 16, P.mul * 0.5)); }); }
  },
};
