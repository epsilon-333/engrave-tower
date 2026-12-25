// 탑 등반의 층 지도: 싸움터(동굴 방) · 수호자 · 주인의 방(보스마다 다른 결투장)
// 들어오는 자리는 아래쪽 가운데, 다음 층으로 가는 문은 위쪽에 한 줄로. 가운데에 보상이 나타난다.
// 51~100층 구역은 장치가 지도에 들어 있다: 하늘(가장자리 · 구멍 = 하늘) · 시계탑(톱니 바닥) · 서고(책장 · 별자리) · 정상(빛기둥)
import { wetField, sinkSpots } from './zone3.js';
import { createRng } from './rng.js';
import { TILE, T_FLOOR, T_WALL, T_LIQUID, T_CRACK } from './mapgen.js';
import { SERIN_FLOORS, SERIN_ON } from '../data/story.js';
import { actOf } from '../data/climb.js';

const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function buildClimbFloor(zone, seed, f, kind) {
  const rng = createRng((seed ^ 0x7a11) + f * 131);
  if (kind === 'guardian' || kind === 'lord') return bossRoom(zone, rng, f, kind);
  if (kind === 'shop' || kind === 'altar' || kind === 'rest') return quietRoom(zone, rng, f, kind);
  return fightRoom(zone, rng, f, kind);
}

function base(tw, th) {
  const t = new Uint8Array(tw * th).fill(T_WALL);
  return { tw, th, t, idx: (x, y) => y * tw + x, inb: (x, y) => x >= 0 && y >= 0 && x < tw && y < th };
}

// 문 자리: 위쪽 벽에 붙은 작은 마당 (문 셋까지 나란히)
function doorYard(M, cx, top, half = 9) {
  for (let y = top; y <= top + 4; y++) for (let x = cx - half; x <= cx + half; x++) if (M.inb(x, y) && x > 1 && x < M.tw - 2 && y > 1) M.t[M.idx(x, y)] = T_FLOOR;
  return [-6, 0, 6].map((dx) => ({ x: cx + (Math.abs(dx) > half ? 0 : dx), y: top + 1 })); // 마당이 좁으면 모두 가운데로
}

function finish(M, zone, rng, f, kind, start, center, doors, extra = {}) {
  const { tw, th, t, idx, inb } = M;
  // 바깥 테두리는 벽 (하늘 정원은 하늘 — 섬이 떠 있다)
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (x < 2 || y < 2 || x >= tw - 2 || y >= th - 2) t[idx(x, y)] = extra.sky ? T_LIQUID : T_WALL;
  // 시작점에서 닿지 않는 바닥은 벽으로 (문 · 보상 자리는 꼭 닿게 먼저 길을 판다)
  const dist = new Int32Array(tw * th).fill(-1), q = [idx(start.x, start.y)]; dist[q[0]] = 0;
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % tw, y = (i / tw) | 0;
    for (const [dx, dy] of DIRS4) { const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue; const j = idx(nx, ny); if (dist[j] < 0 && t[j] !== T_WALL) { dist[j] = dist[i] + 1; q.push(j); } }
  }
  for (let i = 0; i < t.length; i++) if (t[i] !== T_WALL && dist[i] < 0) t[i] = T_WALL;
  // 세린의 일지: 구역마다 정해진 한 층 · 겉보기엔 거의 같은 금 간 벽 너머의 작은 방 (data/story.js SERIN_FLOORS)
  const journals = [], veil = []; // veil: 깨기 전에는 가려 두는 칸 (renderer)
  if (SERIN_ON && SERIN_FLOORS[f] && kind === 'fight') { // 2026-12-09: 세린 이야기는 뺐다 (SERIN_ON = false · 코드는 남김)
    const cands = [], wall = (x, y) => inb(x, y) && x >= 2 && y >= 2 && x < tw - 2 && y < th - 2 && (t[idx(x, y)] === T_WALL || (extra.sky && t[idx(x, y)] === T_LIQUID)); // 하늘 정원: 하늘 위에 떠 있는 작은 방
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== T_FLOOR || dist[i] < 8) continue;
      const x = i % tw, y = (i / tw) | 0;
      if (y <= (doors[0]?.y ?? 0) + 3) continue;
      for (const [dx, dy] of DIRS4) {
        let ok = true; // 벽 한 칸(금) + 그 너머 2×3 방 + 방 둘레 한 겹이 모두 벽이어야 (다른 길과 닿지 않게)
        for (let k = 1; k <= 4 && ok; k++) for (let l = -2; l <= 2 && ok; l++) { if (k === 1 && Math.abs(l) === 2) continue; const cx = x + dx * k + (dy ? l : 0), cy = y + dy * k + (dx ? l : 0); if (!wall(cx, cy)) ok = false; }
        if (ok) cands.push({ x, y, dx, dy });
      }
    }
    if (cands.length) {
      const c = cands[rng.int(0, cands.length - 1)];
      t[idx(c.x + c.dx, c.y + c.dy)] = T_CRACK;
      for (let k = 2; k <= 3; k++) for (let l = -1; l <= 1; l++) { const i2 = idx(c.x + c.dx * k + (c.dy ? l : 0), c.y + c.dy * k + (c.dx ? l : 0)); t[i2] = T_FLOOR; veil.push(i2); }
      journals.push({ id: SERIN_FLOORS[f], x: c.x + c.dx * 3, y: c.y + c.dy * 3, veiled: true });
    }
  }
  const feats = extra.feats || {};
  const onBelt = (x, y) => (feats.belts || []).some((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
  // 몬스터가 나오는 자리: 시작점에서 멀고 둘레가 트인 바닥
  const spawns = [];
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== T_FLOOR || dist[i] < 9) continue;
    const x = i % tw, y = (i / tw) | 0;
    if (y <= doors[0].y + 2) continue;
    let open = true;
    for (let dy = -1; dy <= 1 && open; dy++) for (let dx = -1; dx <= 1; dx++) if (t[idx(x + dx, y + dy)] !== T_FLOOR) { open = false; break; }
    if (open) spawns.push({ x, y });
  }
  for (let i = spawns.length - 1; i > 0; i--) { const j = rng.int(0, i); [spawns[i], spawns[j]] = [spawns[j], spawns[i]]; }
  const deco = [];
  for (let i = 0; i < t.length; i++) {
    if (extra.bare || t[i] !== T_FLOOR || !rng.chance(0.05)) continue;
    const x = i % tw, y = (i / tw) | 0;
    if (onBelt(x, y) || Math.hypot(x - start.x, y - start.y) < 3 || Math.hypot(x - center.x, y - center.y) < 3 || doors.some((d) => Math.abs(d.x - x) < 2 && Math.abs(d.y - y) < 2)) continue;
    if (zone.deco.length) deco.push({ x: x * TILE + rng.int(2, 13), y: y * TILE + rng.int(4, 14), kind: rng.pick(zone.deco), v: rng.int(0, 3) });
  }
  const name = extra.name || (kind === 'guardian' ? '수호자의 방' : kind === 'lord' ? '주인의 방' : kind === 'shop' ? '상인의 방' : kind === 'altar' ? '제단의 방' : kind === 'rest' ? '쉼터' : `${f}층`);
  return {
    tw, th, tiles: t, start, lair: extra.lair || center, stairs: null,
    camps: [], champions: [], chests: [], lores: [], secrets: [], deco, regions: null, regionInfo: [{ name, types: [] }],
    camp: [], merchant: [], shrines: [], goblins: [], objects: [], noPortal: true, nodes: [], digs: [], // 캐기 · 파기 자리는 없다
    palace: extra.palace || null, // 왕좌 · 붉은 비단길 (마지막 왕)
    coils: extra.coils || null, // 자기장의 방: 전자석 기둥 넷 (70층 뇌철 군주 · render/magnetfx.js)
    crypt: extra.crypt || null, // 망자의 예배당: 바닥의 무덤 덮개 (50층 사령술사)
    nest: extra.nest || null, // 폭풍의 둥지: 굵은 나뭇가지를 엮은 큰 둥지 (55층 폭풍 새)
    moon: extra.moon || null, // 부서진 달: 우주에 떠 있는 깨진 달 위 (95층 달의 기사 · render/moonground.js)
    sun: extra.sun || null, // 별의 끝의 천문반: 이지러지는 거대한 해 앞에 떠 있는 돌판 (100층 일식의 왕 · render/sunground.js)
    climb: { kind, spawns, center, doors, dist, ...feats },
    journals, veil,
  };
}

// ───── 구역 장치를 지도에 넣는다 ─────
// 하늘: 바닥 밖은 모두 하늘(발밑이 없는 곳) — 떠 있는 섬처럼 보인다 (기둥은 그 뒤에 세운다)
function skyAll(M) {
  const { t } = M;
  for (let i = 0; i < t.length; i++) if (t[i] === T_WALL) t[i] = T_LIQUID;
}
// 톱니 바닥: 가로 띠 (dx: 실어 가는 쪽)
function addBelt(M, feats, x0, x1, y0, y1, dx, dy = 0) {
  const { t, idx, inb } = M;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inb(x, y) && t[idx(x, y)] !== T_FLOOR) return false;
  (feats.belts ||= []).push({ x0, x1, y0, y1, dx, dy });
  return true;
}
// 책장: 한 줄 벽 (물결마다 옆으로 옮겨진다 · 끝이 언제나 트여 있어 돌아갈 수 있다)
function addShelf(M, feats, y, x0, len) {
  const { t, idx, inb } = M;
  for (let x = x0 - 3; x <= x0 + len + 2; x++) for (let yy = y - 1; yy <= y + 1; yy++) if (!inb(x, yy) || t[idx(x, yy)] !== T_FLOOR) return false;
  for (let x = x0; x < x0 + len; x++) t[idx(x, y)] = T_WALL;
  (feats.shelves ||= []).push({ y, x0, len });
  return true;
}

// 싸움터: 울퉁불퉁한 큰 동굴 방 + 옆으로 붙은 굴 몇 개 + 기둥 · 웅덩이
function fightRoom(zone, rng, f, kind) {
  const tw = 46 + Math.min(10, Math.floor(f / 5)), th = 36 + Math.min(6, Math.floor(f / 8));
  const M = base(tw, th), { t, idx, inb } = M;
  const cx = tw >> 1, cy = (th >> 1) + 3;
  const ph = [rng.range(0, 6), rng.range(0, 6), rng.range(0, 6)];
  const rx = tw * 0.38, ry = th * 0.27;
  const blob = (bx, by, brx, bry, wob = 0.18) => {
    for (let y = Math.floor(by - bry - 2); y <= by + bry + 2; y++) for (let x = Math.floor(bx - brx - 2); x <= bx + brx + 2; x++) {
      if (!inb(x, y)) continue;
      const a = Math.atan2(y - by, x - bx), n = 1 + wob * Math.sin(a * 3 + ph[0]) + wob * 0.6 * Math.sin(a * 5 + ph[1]) + wob * 0.4 * Math.sin(a * 7 + ph[2]);
      if (((x - bx) / brx) ** 2 + ((y - by) / bry) ** 2 <= n * n) t[idx(x, y)] = T_FLOOR;
    }
  };
  blob(cx, cy, rx, ry);
  for (let i = 0, n = rng.int(3, 5); i < n; i++) { // 옆굴
    const a = rng.range(0, Math.PI * 2), d = rng.range(0.75, 1.0);
    blob(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, rng.range(4, 7), rng.range(3, 5), 0.25);
  }
  const start = { x: cx, y: th - 5 };
  for (let y = cy; y <= start.y + 1; y++) for (let x = cx - 2; x <= cx + 2; x++) t[idx(x, y)] = T_FLOOR; // 들어오는 길
  const top = 7; // 문 위로 벽을 두어 화면 위 글과 겹치지 않게
  const doors = doorYard(M, cx, top);
  for (let y = top + 3; y <= cy; y++) for (let x = cx - 2; x <= cx + 2; x++) t[idx(x, y)] = T_FLOOR; // 문으로 가는 길
  const sky = zone.liquid === 'void';
  if (sky) skyAll(M);
  // 기둥: 가운데 · 시작점 · 문 둘레는 비운다
  const center = { x: cx, y: cy };
  const pillars = rng.int(3, 6) + (zone.gimmick === 'mirror' ? 3 : 0); // 거울 미궁: 튕겨 낼 거울 기둥이 더 많다
  for (let a = 0, made = 0; a < 200 && made < pillars; a++) {
    const x = rng.int(4, tw - 5), y = rng.int(top + 7, th - 7), r = rng.chance(0.5) ? 1 : 1.6;
    if (Math.hypot(x - cx, y - cy) < 6 || Math.hypot(x - start.x, y - start.y) < 6 || t[idx(x, y)] !== T_FLOOR) continue;
    for (let yy = y - 2; yy <= y + 2; yy++) for (let xx = x - 2; xx <= x + 2; xx++) if (inb(xx, yy) && Math.hypot(xx - x, yy - y) <= r) t[idx(xx, yy)] = T_WALL;
    made++;
  }
  // 웅덩이 (구역의 액체: 물 · 용암 · 눈 · 안개 · 하늘 · 기름 · 먹)
  for (let a = 0, made = 0, want = zone.gimmick === 'wet' || zone.gimmick === 'sand' ? 0 : rng.int(1, 3); a < 200 && made < want; a++) {
    const x = rng.int(5, tw - 6), y = rng.int(top + 7, th - 7), r = rng.range(1.6, 3);
    if (Math.hypot(x - cx, y - cy) < 6 || Math.hypot(x - start.x, y - start.y) < 7) continue;
    let ok = true;
    for (let yy = Math.floor(y - r); yy <= y + r && ok; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) if (!inb(xx, yy) || t[idx(xx, yy)] !== T_FLOOR && Math.hypot(xx - x, yy - y) <= r) { ok = false; break; }
    if (!ok) continue;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) if (Math.hypot(xx - x, (yy - y) * 1.2) <= r) t[idx(xx, yy)] = T_LIQUID;
    made++;
  }
  const feats = {};
  const g = zone.gimmick;
  if (g === 'clock') { // 톱니 바닥 띠 둘~셋 (번갈아 반대쪽으로)
    let dir = rng.chance(0.5) ? 1 : -1;
    for (let a = 0, made = 0, want = rng.int(2, 3); a < 60 && made < want; a++) {
      const len = rng.int(8, 14), y0 = rng.int(top + 8, th - 9), x0 = rng.int(4, tw - 5 - len);
      if (Math.abs(y0 - cy) < 2 || (feats.belts || []).some((b) => Math.abs(b.y0 - y0) < 4)) continue;
      if (addBelt(M, feats, x0, x0 + len - 1, y0, y0 + 1, dir)) { made++; dir = -dir; }
    }
  }
  if (g === 'library') { // 책장 줄 · 별자리 장판
    for (let a = 0, made = 0, want = rng.int(2, 3); a < 80 && made < want; a++) {
      const len = rng.int(7, 11), y = rng.int(top + 8, th - 8), x0 = rng.int(4, tw - 5 - len);
      if (Math.abs(y - cy) < 2 || Math.abs(y - start.y) < 4 || (feats.shelves || []).some((s) => Math.abs(s.y - y) < 4)) continue;
      if (x0 <= cx + 2 && x0 + len >= cx - 2 && y > cy) continue; // 들어오는 길은 막지 않는다
      if (addShelf(M, feats, y, x0, len)) made++;
    }
    starSpots(M, rng, feats, 2, cx, cy, start);
  }
  if (g === 'wet') feats.wet = wetField(rng, tw, th, t, start, doors, center);
  if (g === 'sand') feats.sinks = sinkSpots(rng, tw, th, t, start, doors, center, 3);
  if (g === 'light') pillarSpots(M, rng, feats, 3, cx, cy, start);
  return finish(M, zone, rng, f, kind, start, center, doors, { feats, sky });
}

// 별자리 장판: 트인 바닥에 반경 2.5칸
function starSpots(M, rng, feats, n, cx, cy, start, at = null) {
  const { t, idx } = M;
  for (let a = 0, made = 0; a < 200 && made < n; a++) {
    const p = at ? at[made] : { x: rng.int(5, M.tw - 6), y: rng.int(12, M.th - 7) };
    if (!p) break;
    if (!at && (Math.hypot(p.x - start.x, p.y - start.y) < 6 || (feats.stars || []).some((s) => Math.hypot(s.x - p.x, s.y - p.y) < 8))) continue;
    let ok = true; for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2; dx++) if (t[idx(p.x + dx, p.y + dy)] !== T_FLOOR) { ok = false; break; }
    if (!ok && !at) continue;
    (feats.stars ||= []).push({ x: p.x, y: p.y, r: 2.5 }); made++;
  }
}
// 빛기둥 자리 (G로 깨운다)
function pillarSpots(M, rng, feats, n, cx, cy, start, at = null) {
  const { t, idx } = M;
  for (let a = 0, made = 0; a < 200 && made < n; a++) {
    const p = at ? at[made] : { x: rng.int(5, M.tw - 6), y: rng.int(12, M.th - 7) };
    if (!p) break;
    if (!at && (Math.hypot(p.x - start.x, p.y - start.y) < 6 || Math.hypot(p.x - cx, p.y - cy) < 4 || (feats.pillars || []).some((s) => Math.hypot(s.x - p.x, s.y - p.y) < 10))) continue;
    if (t[idx(p.x, p.y)] !== T_FLOOR) { if (at) made++; continue; }
    (feats.pillars ||= []).push({ x: p.x, y: p.y }); made++;
  }
}

// ───── 수호자 · 주인의 방: 보스마다 다른 결투장 ─────
function bossRoom(zone, rng, f, kind) {
  const act = actOf(f), bossId = kind === 'lord' ? act.lord : act.guardian;
  const tw = kind === 'lord' ? 50 : 44, th = kind === 'lord' ? 40 : 36;
  const M = base(tw, th), { t, idx, inb } = M;
  const cx = tw / 2, cy = th / 2 + 3, rx = tw / 2 - 3, ry = th / 2 - 6, ix = Math.floor(cx);
  const A = {
    M, rng, tw, th, cx, cy, rx, ry, ix, kind, feats: {}, lair: { x: ix, y: Math.floor(cy - ry * 0.35) }, name: null, palace: null,
    set: (x, y, v) => { x = Math.round(x); y = Math.round(y); if (inb(x, y) && x > 1 && y > 1 && x < tw - 2 && y < th - 2) t[idx(x, y)] = v; },
    get: (x, y) => (inb(Math.round(x), Math.round(y)) ? t[idx(Math.round(x), Math.round(y))] : T_WALL),
    ell: (ex, ey, erx, ery, v, wob = 0) => { // 타원 (가장자리를 조금 울퉁불퉁하게)
      const p0 = rng.range(0, 6);
      for (let y = Math.floor(ey - ery - 2); y <= ey + ery + 2; y++) for (let x = Math.floor(ex - erx - 2); x <= ex + erx + 2; x++) {
        const a = Math.atan2(y + 0.5 - ey, x + 0.5 - ex), n = 1 + wob * Math.sin(a * 5 + p0);
        if (((x + 0.5 - ex) / erx) ** 2 + ((y + 0.5 - ey) / ery) ** 2 <= n * n) A.set(x, y, v);
      }
    },
    rect: (x0, y0, w, h, v) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) A.set(x, y, v); },
    disc: (x, y, r, v) => { for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) if (Math.hypot(xx - x, yy - y) <= r) A.set(xx, yy, v); },
    lane: (x, y) => Math.abs(x - ix) <= 2 && y >= cy - ry * 0.35 - 2, // 들어오는 길 · 보스 앞은 비운다
    shift: (n, list) => { ((A.feats.shifts ||= {})[n] ||= []).push(...list); }, // 단계가 바뀔 때 바뀌는 칸
  };
  (ARENAS[bossId] || arenaRound)(A);
  const start = { x: ix, y: th - (A.south || 4) };
  for (let y = Math.floor(cy); y <= start.y + 1; y++) for (let x = ix - 2; x <= ix + 2; x++) t[idx(x, y)] = T_FLOOR; // 들어오는 길 (물 · 용암 · 하늘 위로는 다리)
  const top = 6;
  const doors = doorYard(M, ix, top, A.yard);
  for (let y = top + 3; y <= cy; y++) for (let x = ix - 2; x <= ix + 2; x++) if (t[idx(x, y)] === T_WALL || (A.sky && t[idx(x, y)] === T_LIQUID)) t[idx(x, y)] = T_FLOOR;
  if (A.sky) skyAll(M);
  for (let y = A.lair.y - 1; y <= A.lair.y + 1; y++) for (let x = A.lair.x - 1; x <= A.lair.x + 1; x++) t[idx(x, y)] = T_FLOOR;
  if (A.feats.shifts) for (const k of Object.keys(A.feats.shifts)) A.feats.shifts[k] = A.feats.shifts[k].filter((i) => { const x = i % tw, y = (i / tw) | 0; return !(Math.abs(x - ix) <= 2 && (y >= cy || y <= top + 5)) && Math.hypot(x - A.lair.x, y - A.lair.y) > 2; });
  const center = { x: ix, y: Math.floor(A.cy) };
  return finish(M, zone, rng, f, kind, start, center, doors, { lair: A.lair, feats: A.feats, name: A.name, palace: A.palace, crypt: A.crypt, nest: A.nest, coils: A.coils, moon: A.moon, sun: A.sun, sky: A.sky, bare: A.bare });
}

// 기둥 넷이 있는 둥근 방 (예전 그대로 · 정해진 결투장이 없는 보스)
function arenaRound(A) {
  A.ell(A.cx, A.cy, A.rx, A.ry, T_FLOOR);
  for (const [ox, oy] of [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.4], [0.55, 0.4]]) A.disc(A.cx + ox * A.rx, A.cy + oy * A.ry, 1.2, T_WALL);
}
// 기둥 n개를 원 둘레에
function ringPillars(A, n, k, r = 1.2, a0 = 0) {
  for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2, x = A.cx + Math.cos(a) * A.rx * k, y = A.cy + Math.sin(a) * A.ry * k; if (!A.lane(x, y)) A.disc(x, y, r, T_WALL); }
}
const tilesOf = (A, test) => { const out = []; for (let y = 2; y < A.th - 2; y++) for (let x = 2; x < A.tw - 2; x++) if (test(x, y)) out.push(A.M.idx(x, y)); return out; };

const ARENAS = {
  // 1~10 이끼 굴
  climbChief(A) { // 고블린 야영지: 나무 울타리 고리(틈 넷) · 천막 넷 — 돌격을 울타리로 유도하면 기절
    A.name = '고블린 야영지';
    A.ell(A.cx, A.cy, A.rx, A.ry, T_FLOOR, 0.08);
    for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2, gap = Math.abs(Math.sin(a * 2)) < 0.22; if (gap) continue; const x = A.cx + Math.cos(a) * A.rx * 0.72, y = A.cy + Math.sin(a) * A.ry * 0.72; if (!A.lane(x, y)) A.set(x, y, T_WALL); }
    for (const [ox, oy] of [[-0.42, -0.15], [0.42, -0.15], [-0.36, 0.38], [0.36, 0.38]]) { const x = Math.round(A.cx + ox * A.rx), y = Math.round(A.cy + oy * A.ry); A.rect(x - 1, y - 1, 3, 2, T_WALL); }
  },
  mossLord(A) { // 고목의 뿌리방: 굽이진 뿌리 벽 · 물웅덩이 — 2단계에 물이 차오르고 3단계에 뿌리가 썩어 웅덩이가 넓어진다
    A.name = '고목의 뿌리방';
    A.ell(A.cx, A.cy, A.rx, A.ry, T_FLOOR, 0.14);
    for (let k = 0; k < 6; k++) { // 뿌리: 가장자리에서 안쪽으로 굽이치며 들어온다
      let a = (k / 6) * Math.PI * 2 + A.rng.range(-0.2, 0.2), d = 0.95;
      for (let s = 0; s < 9; s++) { const x = A.cx + Math.cos(a) * A.rx * d, y = A.cy + Math.sin(a) * A.ry * d; if (!A.lane(x, y)) A.disc(x, y, 0.8, T_WALL); d -= 0.06; a += A.rng.range(-0.18, 0.18); }
    }
    for (const [ox, oy] of [[-0.45, 0.1], [0.45, 0.1], [0, -0.55]]) A.disc(A.cx + ox * A.rx, A.cy + oy * A.ry, 2.2, T_LIQUID);
    A.shift(1, tilesOf(A, (x, y) => A.get(x, y) === T_FLOOR && [[-0.45, 0.1], [0.45, 0.1], [0, -0.55]].some(([ox, oy]) => { const d = Math.hypot(x - (A.cx + ox * A.rx), y - (A.cy + oy * A.ry)); return d > 2.2 && d <= 3.6; })));
    A.shift(2, tilesOf(A, (x, y) => A.get(x, y) === T_FLOOR && [[-0.45, 0.1], [0.45, 0.1], [0, -0.55]].some(([ox, oy]) => { const d = Math.hypot(x - (A.cx + ox * A.rx), y - (A.cy + oy * A.ry)); return d > 3.6 && d <= 4.8; })));
  },
  // 11~20 독늪
  bogHag(A) { // 가라앉은 사원: 물에 잠긴 방 · 십자 돌길 · 네 모서리 섬
    A.name = '가라앉은 사원';
    A.rect(4, 9, A.tw - 8, A.th - 13, T_LIQUID);
    A.rect(A.ix - 2, 9, 5, A.th - 13, T_FLOOR); A.rect(5, Math.floor(A.cy) - 2, A.tw - 10, 5, T_FLOOR); // 십자 돌길
    for (const [ox, oy] of [[-0.6, -0.45], [0.6, -0.45], [-0.6, 0.5], [0.6, 0.5]]) { A.ell(A.cx + ox * A.rx, A.cy + oy * A.ry, 4, 3, T_FLOOR); A.disc(A.cx + ox * A.rx, A.cy + oy * A.ry, 0.8, T_WALL); }
    A.ell(A.lair.x + 0.5, A.lair.y + 0.5, 4, 3, T_FLOOR);
  },
  climbQueen(A) { // 늪의 한가운데: 가운데 섬 · 물 고리 · 다리 넷 — 3단계에 섬 가장자리가 가라앉는다
    A.name = '늪의 한가운데';
    A.ell(A.cx, A.cy, A.rx, A.ry, T_FLOOR, 0.06);
    A.ell(A.cx, A.cy, A.rx * 0.78, A.ry * 0.78, T_LIQUID);
    A.ell(A.cx, A.cy, A.rx * 0.55, A.ry * 0.55, T_FLOOR);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) for (let d = 0.5; d <= 0.82; d += 0.04) { const x = A.cx + Math.cos(a) * A.rx * d, y = A.cy + Math.sin(a) * A.ry * d; A.disc(x, y, 1.2, T_FLOOR); }
    A.shift(2, tilesOf(A, (x, y) => { const k = Math.hypot((x + 0.5 - A.cx) / A.rx, (y + 0.5 - A.cy) / A.ry); return A.get(x, y) === T_FLOOR && k > 0.44 && k <= 0.55; }));
  },
  // 21~30 화산 균열
  lavaTurtle(A) { // 용암 거북의 둥지: 네모난 바닥 · 벽을 따라 도는 용암 도랑 · 구르다 부딪힐 바위 기둥 넷
    A.name = '용암 거북의 둥지';
    A.rect(4, 9, A.tw - 8, A.th - 13, T_FLOOR);
    for (let y = 9; y < A.th - 4; y++) for (let x = 4; x < A.tw - 4; x++) { const e = Math.min(x - 4, A.tw - 5 - x, y - 9, A.th - 5 - y); if (e <= 1) A.set(x, y, T_LIQUID); }
    for (const [ox, oy] of [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.35], [0.45, 0.35]]) A.rect(Math.round(A.cx + ox * A.rx) - 1, Math.round(A.cy + oy * A.ry) - 1, 2, 2, T_WALL);
    A.shift(2, tilesOf(A, (x, y) => { const e = Math.min(x - 4, A.tw - 5 - x, y - 9, A.th - 5 - y); return A.get(x, y) === T_FLOOR && e === 2; }));
  },
  climbRift(A) { // 균열의 심장: 들이받기 좋은 둥근 투우장 — 가운데는 비고 둘레에 용암 웅덩이 여섯 · 단계마다 웅덩이가 번진다 (2026-12-24 · 예전 용암 균열 여섯은 가운데를 갈라 돌진이 막혔다)
    A.name = '균열의 심장';
    A.ell(A.cx, A.cy, A.rx, A.ry, T_FLOOR, 0.1);
    const pools = [0.35, 1.2, 2.05, 3.45, 4.15, 5.25].map((a, i) => [A.cx + Math.cos(a) * A.rx * 0.86, A.cy + Math.sin(a) * A.ry * 0.86, 1.7 + (i % 3) * 0.45]);
    const lava = (g0, g1) => tilesOf(A, (x, y) => A.get(x, y) === T_FLOOR && pools.some(([px, py, r]) => { const d = Math.hypot(x + 0.5 - px, (y + 0.5 - py) * 1.15) - r; return d > g0 && d <= g1; }) && !pools.some(([px, py, r]) => Math.hypot(x + 0.5 - px, (y + 0.5 - py) * 1.15) - r <= g0));
    for (const i of lava(-9, 0)) A.M.t[i] = T_LIQUID;
    A.shift(1, lava(0, 0.9)); A.shift(2, lava(0.9, 1.8));
  },
  // 31~40 서리 회랑
  frostOgre(A) { // 빙하 동굴: 얼음 기둥 여덟 (손아귀 사슬을 끊을 엄폐) · 눈 쌓인 바닥
    A.name = '빙하 동굴';
    A.ell(A.cx, A.cy, A.rx, A.ry, T_FLOOR, 0.16);
    ringPillars(A, 8, 0.62, 1.3, 0.4);
    for (let i = 0; i < 5; i++) A.disc(A.cx + A.rng.range(-0.7, 0.7) * A.rx, A.cy + A.rng.range(-0.5, 0.6) * A.ry, A.rng.range(1.8, 2.8), T_LIQUID);
  },
  climbWitch(A) { // 서리 궁전의 무도회장: 넓고 반들거리는 얼음 마루 — 가운데는 비고 얼음 기둥은 양옆으로 물러나 있다 (2026-12-24 · 예전 가운데 물길은 춤출 자리를 갈랐다)
    A.name = '서리 궁전'; A.bare = true; // 반들거리는 마루에는 자갈 · 풀이 없다
    A.rect(5, 9, A.tw - 10, A.th - 13, T_FLOOR); for (const sx of [0, 1]) for (const sy of [0, 1]) for (let i = 0; i < 4; i++) A.rect(sx ? A.tw - 9 + i : 5, sy ? A.th - 5 - i : 9 + i, 4 - i, 1, T_WALL); // 네 귀를 깎은 홀
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) A.rect(Math.round(A.cx + sx * A.rx * 0.67) - 1, 13 + k * 7, 2, 2, T_WALL);
  },
  // 41~50 그림자 묘지
  wraithLord(A) { // 기사단 묘역: 줄지어 선 무덤 (2×1 벽) — 시체골렘의 늘어난 팔이 헛치면 여기에 박힌다 (2026-12-24 · 안개 웅덩이는 독 웅덩이와 헷갈려 뺐다)
    A.name = '기사단 묘역';
    A.rect(4, 9, A.tw - 8, A.th - 13, T_FLOOR);
    for (let y = 12; y < A.th - 7; y += 5) for (let x = 7; x < A.tw - 7; x += 6) { if (A.lane(x, y) || A.lane(x + 1, y)) continue; A.rect(x, y, 2, 1, T_WALL); }
  },
  engraveKing(A) { // 망자의 예배당 (2026-12-24 · 예전 금빛 왕좌 · 붉은 비단길은 각인의 왕 것): 트인 돌바닥 · 양옆으로 물러난 기둥 · 바닥에 줄지은 무덤 덮개 (render/tiles.js cryptStatic)
    A.name = '망자의 예배당'; A.bare = true;
    A.rect(5, 9, A.tw - 10, A.th - 13, T_FLOOR);
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) A.rect(Math.round(A.cx + sx * A.rx * 0.66) - 1, 12 + k * 6, 2, 2, T_WALL);
    A.lair = { x: A.ix, y: 14 }; A.crypt = { x0: 5, y0: 9, x1: A.tw - 6, y1: A.th - 5, cx: A.ix };
  },
  // 51~60 하늘 정원
  stormHarpy(A) { // 떠 있는 섬: 가운데 섬 · 작은 섬 넷 · 좁은 구름다리 — 돌풍에 떨어지지 않게
    A.name = '폭풍의 둥지';
    A.ell(A.cx, A.cy, A.rx * 0.56, A.ry * 0.6, T_FLOOR, 0.1); A.nest = { x: A.ix, y: Math.floor(A.cy), r: 4.2 }; A.lair = { x: A.ix, y: Math.floor(A.cy) };
    const isl = [[-0.72, -0.3], [0.72, -0.3], [-0.68, 0.48], [0.68, 0.48]];
    for (const [ox, oy] of isl) { const x = A.cx + ox * A.rx, y = A.cy + oy * A.ry; A.ell(x, y, 3.6, 3, T_FLOOR, 0.15); for (let k = 0.2; k <= 0.85; k += 0.05) A.set(A.cx + ox * A.rx * k, A.cy + oy * A.ry * k, T_FLOOR); }
    A.sky = true;
  },
  skyWhale(A) { // 구름 위 큰 섬: 넓은 바닥 · 하늘로 뚫린 구멍 둘 (2단계부터 고래가 바닥을 무너뜨린다 · 가운데는 남는다)
    A.name = '구름 바다';
    A.ell(A.cx, A.cy, A.rx * 0.86, A.ry * 0.86, T_FLOOR, 0.1);
    for (const [ox, oy] of [[-0.5, -0.12], [0.5, -0.12]]) A.ell(A.cx + ox * A.rx, A.cy + oy * A.ry, 2.4, 1.8, T_LIQUID, 0.2); // 하늘로 뚫린 구멍 둘 (고래가 여기로도 드나든다)
    A.sky = true;
  },
  // 61~70 거울 미궁
  lodestorm(A) { // 자기장의 방: 네 모서리를 깎은 넓은 방 · 코일 감은 전자석 기둥 넷 (전자기포를 막아 준다 · 군주가 제 몸을 끌어당기는 자석도 된다)
    A.name = '자기장의 방';
    for (let y = 9; y < A.th - 4; y++) for (let x = 4; x < A.tw - 4; x++) { const dx = Math.abs(x + 0.5 - A.cx) / A.rx, dy = Math.abs(y + 0.5 - A.cy) / A.ry; if (dx <= 1 && dy <= 1 && dx + dy <= 1.55) A.set(x, y, T_FLOOR); }
    A.bare = true; A.coils = []; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = Math.round(A.cx + sx * A.rx * 0.5) - (sx > 0 ? 0 : 1), y = Math.round(A.cy + sy * A.ry * 0.5) - (sy > 0 ? 0 : 1); A.rect(x, y, 2, 2, T_WALL); A.coils.push({ x: (x + 1) * 16, y: (y + 1) * 16 }); }
  },
  shardQueen(A) { // 공장 홀 (65층 공장관리자 · sim/factory.js): 네모난 쇠 바닥 · 레이저 · 가시 줄무늬 · 셔터가 이 네모 안에서 움직인다
    A.name = '공장 홀';
    A.rect(Math.round(A.cx - 15), Math.round(A.cy - 9), 30, 18, T_FLOOR);
  },
  // 71~80 태엽 시계탑
  foreman(A) { // 물길 제단 (75층 해룡 · sim/seadragon.js): 트인 넓은 마당 · 네 귀퉁이에만 기둥 (용이 땅속을 다니고 온몸으로 가로지른다)
    A.name = '물길 제단';
    A.ell(A.cx, A.cy, A.rx, A.ry, T_FLOOR, 0.02);
    ringPillars(A, 6, 0.9, 0.7, Math.PI / 6);
  },
  clockKeeper(A) { // 가라앉은 왕좌 (80층 바다의 왕 · sim/sea.js): 트인 둥근 홀 · 벽 쪽에만 무너진 기둥 (해일 · 유령선이 가로지른다)
    A.name = '가라앉은 왕좌';
    A.ell(A.cx, A.cy, A.rx, A.ry, T_FLOOR, 0.03);
    ringPillars(A, 10, 0.93, 0.7, Math.PI / 10);
  },
  // 81~90 별의 서고
  archivist(A) { // 전갈 굴 (85층 전갈 채찍꾼 · sim/whipper.js): 아무것도 서 있지 않은 모래판 (채찍 · 흙무덤 · 날아 도는 길이 다 쓴다 · 2026-12-24 벽에 붙은 네모 기둥 조각을 뺐다)
    A.name = '전갈 굴';
    A.ell(A.cx, A.cy, A.rx, A.ry, T_FLOOR, 0.06);
  },
  starReader(A) { // 태양의 무덤 (90층 파라오 · sim/pharaoh.js): 네 귀를 깎은 돌홀 · 양옆으로 물러난 기둥 셋씩 · 한가운데 해 모자이크에서 왕의 관이 솟는다 (바닥은 render/tomb.js · 2026-12-24)
    A.name = '태양의 무덤'; A.bare = true;
    A.rect(5, 9, A.tw - 10, A.th - 13, T_FLOOR); for (const sx of [0, 1]) for (const sy of [0, 1]) for (let i = 0; i < 3; i++) A.rect(sx ? A.tw - 8 + i : 5, sy ? A.th - 5 - i : 9 + i, 3 - i, 1, T_WALL);
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) A.rect(Math.round(A.cx + sx * A.rx * 0.74) - 1, 13 + k * 7, 2, 2, T_WALL);
    A.lair = { x: A.ix, y: Math.floor(A.cy) };
  },
  // 91~100 빛의 정상
  highPriest(A) { // 부서진 달 (95층 달의 기사 · sim/moon.js): 우주에 떠 있는 깨진 달 위 · 기둥 하나 없이 트인 결투장 (둘레의 바위 턱 밖은 허공이지만 벽처럼 막힌다 · 그림은 render/moonground.js)
    A.name = '부서진 달'; A.moon = true; A.yard = 3; A.cy -= 2; A.south = 7; A.lair = { x: A.ix, y: Math.floor(A.cy - A.ry * 0.3) }; // 남쪽엔 부서진 밑동이 보이게 자리를 남긴다
    A.ell(A.cx, A.cy, A.rx, A.ry * 0.96, T_FLOOR, 0.03);
  },
  lastKing(A) { // 별의 끝의 천문반 (100층 일식의 왕 · sim/eclipse.js): 거대한 해 앞에 떠 있는 둥근 돌판 · 아무것도 서 있지 않다 (둘레 밖은 허공이지만 벽처럼 막힌다 · 그림은 render/sunground.js)
    A.name = '일식의 왕좌'; A.sun = true; A.bare = true; A.yard = 3; A.cy -= 2; A.south = 7; A.lair = { x: A.ix, y: Math.floor(A.cy - 5) }; // 남쪽엔 부서진 밑동이 보이게 자리를 남긴다
    A.ell(A.ix + 0.5, Math.floor(A.cy) + 0.5, 19.6, 12.1, T_FLOOR);
  },
};

// 쉬는 방: 작은 네모 방 (상인 · 제단 · 쉼터)
function quietRoom(zone, rng, f, kind) {
  const tw = 30, th = 26;
  const M = base(tw, th), { t, idx } = M;
  for (let y = 9; y < th - 3; y++) for (let x = 4; x < tw - 4; x++) {
    const corner = (x < 6 || x > tw - 7) && (y < 11 || y > th - 5);
    if (!corner) t[idx(x, y)] = T_FLOOR;
  }
  const cx = tw >> 1;
  const start = { x: cx, y: th - 5 };
  const top = 6;
  const doors = doorYard(M, cx, top);
  for (let y = top + 3; y <= 10; y++) for (let x = cx - 2; x <= cx + 2; x++) t[idx(x, y)] = T_FLOOR;
  const center = { x: cx, y: Math.floor(th / 2) + 2 };
  return finish(M, zone, rng, f, kind, start, center, doors);
}
