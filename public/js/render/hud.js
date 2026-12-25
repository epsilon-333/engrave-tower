// 렌더러 — 화면 위 HUD: 체력 · 스킬 칸 · 작은 지도 · 큰 지도 · 여정 · 글 로그 · 이름표
// Renderer.prototype 에 그대로 붙는다 (render/renderer.js 끝). 메서드 안의 this 는 Renderer

import { R_ATK, rFam } from '../sim/rattack.js';
import { keyFor, keyLabel } from '../settings.js';
import { TILE } from '../sim/mapgen.js';
import { iconCanvas } from './icons.js';
import { eatInfo } from '../data/cooking.js';
import { SANCTUMS } from '../data/sanctums.js';
import { BIOME_LIST } from '../data/maps/overworld.js';
import { sprite, frames } from './assets.js';
import { ECHOES, AFFIXES } from '../data/monsters.js';
import { WEAPON_SKILLS, WCAT_NAME } from '../data/items.js';
import { SKILLS, ELEM, ROLE_COLOR, gradeCost, handFit } from '../data/skills.js';
import { RACES } from '../data/races.js';
import { RACE_ART } from '../data/art.js';
import { storyObjective } from '../data/story.js';
import { drawClimbHud } from './climbfx.js';
import { drawTowerScreen } from './towerfx.js';
import { REWARDS as CLIMB_REWARDS } from '../data/climb.js';
import { skyColor, darkness, clockText } from '../sim/time.js';
// 「!」 「?」 (맡길 일 · 들을 일): 사람은 id · 시설 주인은 station · 집 안 사람은 그 집 문
const questMarkOf = (w, o) => { const q = w.questMarks; if (!q) return null; return (o.kind === 'npc' && q[o.id]) || ((o.kind === 'station' || o.kind === 'merchant') && o.station && q['station:' + o.station]) || (o.kind === 'door' && q['house:' + o.house]) || null; };
const gKeyCap = () => String(keyLabel(keyFor('KeyG'))).slice(0, 2); // 상호작용 키 (바꾼 키)
import { PASSIVE_NAME, FONT, ROLE_GLYPH, modLines } from './renderer.js';

// 버프 이름을 붙여 준 스킬 (장면마다 스킬 340개를 뒤지지 않게 한 번 찾아 둔다)
const BUFF_SK = new Map(), buffSkill = (id) => { if (!BUFF_SK.has(id)) BUFF_SK.set(id, Object.values(SKILLS).find((k) => k.do.some((o) => o.op === 'buff' && o.id === id)) || null); return BUFF_SK.get(id); };

export const HudMethods = {
  drawTexts(w, dt) {
    const g = this.g, u = this.u;
    g.setTransform(1, 0, 0, 1, 0, 0);
    // 이름표
    for (const o of this.nearObjs || w.objects) { // 화면 둘레의 물건만 (바깥 세계는 물건이 천 개 넘는다)
      if (o._top == null) continue;
      if (o.npc && Math.abs(o.x - w.player.x) < 220) this.text(o.npc.name, this.sx(o.x), this.sy(o._top - 5), u, '#ffe8a8', 'center');
      else if (o.kind === 'waypoint' && Math.hypot(o.x - w.player.x, o.y - w.player.y) < 110) this.text(o.active ? `${o.name} 포탈` : '잠든 포탈', this.sx(o.x), this.sy(o._top - 5), u, o.active ? '#bfefff' : '#b0a8bc', 'center');
    }
    if (w.mode === 'plaza' || w.practice) { // 허수아비 이름 · 초당 피해 (광장 · 연습 실험장)
      for (const e of w.enemies) if (e.tag && !e.dead && e._top != null) this.text(e.tag, this.sx(e.x), this.sy(e._top - 9), Math.max(1, u - 1), '#ffd8a0', 'center', true);
      if (w.title && w.mode === 'field' && !w.pvp) this.text(w.title.text, this.sx(w.player.x), this.sy(w.player.y - 34), Math.max(1, u - 1), w.title.color, 'center', true);
      { const R = w.player.relent; if (R?.n > 0 && w.f?.has('relentless') && w.t - R.t <= 1.2) this.text(`연타 ×${R.n} (+${R.n * 10}%)`, this.sx(w.player.x), this.sy(w.player.y - 42), u, R.n > 10 ? '#ff7a4a' : '#ffd27a', 'center', true); } // 몰아치기: 다음 맞힘에 붙는 피해 (data/passives.js)
      if (w.track) { // 고른 일 · 목적지로 가는 방향 화살표 (화면 가장자리)
        const W = this.c.width, H = this.c.height, tx = this.sx(w.track.x), ty = this.sy(w.track.y), m = 34 * u / 2;
        const on = tx > m && tx < W - m && ty > m && ty < H - m;
        const g2 = this.g;
        if (on) { const b = Math.sin(w.t * 5) * 4; g2.fillStyle = '#ffd040'; g2.beginPath(); g2.moveTo(tx, ty - 30 + b); g2.lineTo(tx - 7, ty - 42 + b); g2.lineTo(tx + 7, ty - 42 + b); g2.closePath(); g2.fill(); }
        else {
          const cx = W / 2, cy = H / 2, a = Math.atan2(ty - cy, tx - cx), k = Math.min((W / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - m) / Math.abs(Math.sin(a) || 1e-6));
          const ax = cx + Math.cos(a) * k, ay = cy + Math.sin(a) * k, r = 10 * Math.max(1, u / 2);
          g2.fillStyle = 'rgba(10,8,16,0.75)'; g2.beginPath(); g2.arc(ax, ay, r + 5, 0, Math.PI * 2); g2.fill();
          g2.fillStyle = '#ffd040'; g2.beginPath(); g2.moveTo(ax + Math.cos(a) * r, ay + Math.sin(a) * r); g2.lineTo(ax + Math.cos(a + 2.4) * r, ay + Math.sin(a + 2.4) * r); g2.lineTo(ax + Math.cos(a - 2.4) * r, ay + Math.sin(a - 2.4) * r); g2.closePath(); g2.fill();
          const dist = Math.round(Math.hypot(w.track.x - w.player.x, w.track.y - w.player.y) / 16);
          this.text(`${w.track.name || ''} ${dist}칸`, ax - Math.cos(a) * (r + 18), ay - Math.sin(a) * (r + 12), Math.max(1, u - 1), '#ffe8a8', 'center', true);
        }
      }
      let dLast = -1e9, dRow = 0; // 허수아비가 붙어 서면(수련장) 이름을 한 줄씩 엇갈려 겹치지 않게
      for (const e of w.enemies.filter((q) => q.def.ai === 'dummy').sort((a, b) => a.x - b.x)) {
        dRow = e.x - dLast < 64 ? 1 - dRow : 0; dLast = e.x;
        this.text(e.def.name, this.sx(e.x), this.sy(e.y + 14) + dRow * 11 * u, u, '#d8d0e8', 'center');
        if (e.dps > 0) this.text(`DPS ${Math.round(e.dps)}`, this.sx(e.x), this.sy(e.y - 20), u, '#ffcf5a', 'center', true, true);
      }
      for (const o of w.objects) if (o.kind === 'gate') this.text(o.label.split(' (')[0], this.sx(o.x), this.sy(o.y + 12), u, o.color, 'center');
    }
    for (const al of w.allies) if (al.kind === 'merc' && al._top != null) this.text(al.name.split(' ')[0], this.sx(al.x), this.sy(al._top - 2), Math.max(1, u - 1), al.color || '#ffffff', 'center', true); // 용병 이름 (성은 빼고 짧게)
    { // 몬스터 이름 · 레벨: 정예 → 강화 개체 → 레벨 차례로 · 나에게 가까운 것부터 · 이미 적힌 글과 겹치면 적지 않는다
      const my = w.b.level || 1, P = w.player, done = [], s1 = Math.max(1, u - 1), seen = (e) => !w.explored || w.explored[Math.floor(e.y / TILE) * w.tw + Math.floor(e.x / TILE)], near = [];
      for (const e of w.enemies) { if (e.dead || e._top == null) continue; const dx = e.x - P.x, dy = e.y - P.y; if (dx > 280 || dx < -280 || dy > 190 || dy < -190 || !seen(e)) continue; e._nd = dx * dx + dy * dy; near.push(e); } // 먼 몬스터는 먼저 거른다 (들판엔 오백 마리)
      near.sort((a, b) => a._nd - b._nd);
      const put = (str, x, y, n, col, bold) => {
        const hw = [...str].reduce((q, ch) => q + (ch > '\u2e80' ? 11 : 6.5), 0) * n / 2, hh = 6 * n;
        if (done.some((r) => Math.abs(r[0] - x) < r[2] + hw && Math.abs(r[1] - y) < r[3] + hh)) return;
        done.push([x, y, hw, hh]); this.text(str, x, y, n, col, 'center', true, bold);
      };
      for (const e of near) if ((e.def.elite || e.champion) && e !== this.hudBoss && !e.isHalf && !e.nm && Math.abs(e.x - P.x) < 260 && Math.abs(e.y - P.y) < 160) put(`${e.lv ? `Lv ${e.lv} ` : ''}${e.champion || e.def.name}`, this.sx(e.x), this.sy(e._top - 8), u, '#ff9a8a', true);
      for (const e of near) if (e.affix && !e.champion && !e.def.elite && ((this.hpShow.get(e.id) ?? 0) > w.t || Math.hypot(e.x - P.x, e.y - P.y) < 60)) put(`${AFFIXES[e.affix].name} ${e.def.name}`, this.sx(e.x), this.sy(e._top - 8), s1, AFFIXES[e.affix].color, false); // 맞은 직후 · 가까이 왔을 때만
      for (const e of near) if (e.lv && Math.abs(e.lv - my) > 5 && !e.champion && !e.def.elite && !e.affix && Math.abs(e.x - P.x) < 150 && Math.abs(e.y - P.y) < 100) put(`Lv ${e.lv}`, this.sx(e.x), this.sy(e._top - 6), s1, e.lv > my + 5 ? '#ff6a5a' : '#9a96a4', false); // 내 레벨보다 5 넘게 높으면 빨강 · 낮으면 회색 · 비슷하면 숨긴다
    }
    for (const e of w.enemies) if (e._pips) {
      let px = Math.round(e.x - (e._pips.length * 6) / 2);
      for (const [, n] of e._pips) { if (n > 1) this.text(String(n), this.sx(px + 2), this.sy(e._top - 17), Math.max(1, u - 1), '#ffffff', 'center'); px += 6; }
    }
    { // 이름표(+전리품 · 경직 · 회피 …)끼리 겹치면 늦게 뜬 것이 위로 비켜난다 — 한 자리에 글이 쌓여 읽을 수 없던 것
      const S = this.S || 1, all = this.texts.filter((t) => t.t > 0);
      g.font = `${11 * u}px ${FONT}`;
      for (const t of all) t._w ??= g.measureText(t.text).width / S * (t.size > 1 || t.crit ? 1.4 : 1);
      for (let i = 0; i < all.length; i++) {
        const a = all[i]; if (!a.label) continue; // 피해 숫자는 그대로 · 이름표만 비켜난다
        for (let pass = 0; pass < 3; pass++) for (let j = 0; j < all.length; j++) { const b = all[j]; if (b === a || (b.label && j > i)) continue; if (Math.abs(a.x - b.x) < (a._w + b._w) / 2 + 2 && Math.abs(a.y - b.y) < 13 * u / S) a.y = b.y - 13 * u / S; }
      }
    }
    for (const t of this.texts) {
      t.t -= dt; t.y += t.vy * dt; t.x += (t.vx || 0) * dt; t.vy *= 0.93;
      if (t.pop) t.pop = Math.max(0, t.pop - dt);
      let n = u + ((t.size || (t.crit || t.heavy ? 2 : 1)) > 1 ? 1 : 0);
      if (t.small) n = Math.max(1, u - 1);
      const txt = t.crit ? t.text + '!' : t.text;
      g.globalAlpha = Math.min(1, t.t * 3);
      this.text(txt, this.sx(t.x), this.sy(t.y), n, t.crit ? '#ffe040' : t.color, 'center', true, !t.label);
      g.globalAlpha = 1;
    }
    this.texts = this.texts.filter((t) => t.t > 0);
  },

  // ───────── HUD ─────────
  // 왼쪽 위 효과 목록에 마우스를 올렸을 때: 이름 · 효과 · 남은 시간
  drawTip() {
    const m = this.mouse, u = this.u, g = this.g;
    if (!m) return;
    const tp = this.tipRects.find((r) => m.x >= r.x - u && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h);
    if (!tp) return;
    const tu = Math.max(1, u - 1), lh = 12 * tu, maxW = 190 * u;
    g.font = `${11 * tu}px ${FONT}`;
    const wrap = (str) => { const out = []; let line = ''; if (window.__tr) str = window.__tr(str); for (const word of str.split(' ')) { const t = line ? line + ' ' + word : word; if (g.measureText(t).width > maxW && line) { out.push(line); line = word; } else line = t; } if (line) out.push(line); return out; };
    const body = tp.lines.flatMap(wrap);
    const left = tp.left == null ? null : tp.left >= 60 ? `남은 시간 ${Math.ceil(tp.left / 60)}분` : `남은 시간 ${tp.left.toFixed(1)}초`;
    if (left) body.push(left);
    g.font = `bold ${11 * u}px ${FONT}`;
    const wd = Math.min(maxW, Math.max(g.measureText(tp.title).width, ...body.map((l) => { g.font = `${11 * tu}px ${FONT}`; return g.measureText(l).width; }))) + 12 * u;
    const ht = 16 * u + body.length * lh + 4 * u, x = Math.round(Math.min(this.c.width - wd - 4 * u, tp.x)), y = Math.round(tp.up ? tp.y - ht - 4 * u : tp.y + tp.h + 4 * u);
    this.panel(x, y, wd, ht);
    this.text(tp.title, x + 6 * u, y + 9 * u, u, tp.color, 'left', true, true);
    body.forEach((l, i) => this.text(l, x + 6 * u, y + 18 * u + i * lh + lh / 2, tu, i === body.length - 1 && left ? '#b8b0c8' : '#e8e0f0', 'left', false));
  },

  // 판 (2026-12-05 · 「나무 판 · 놋쇠 모서리」 · 시안 ui-proposal-pixel.html 2번): 밤색 선 · 나무 테 · 어두운 가죽 안쪽
  // 큰 판은 네 모서리에 놋쇠 쇠붙이 + 못, 얇은 판(이름표 · 줄 · 칸)은 놋쇠 꺾쇠. 테는 판 바깥으로 둘러 안쪽 자리는 그대로
  // 같은 크기의 판은 한 번 그려 두고 다시 붙인다 (판 하나에 네모를 쉰 번 넘게 칠하던 것 · 렉 줄이기 2026-12-25)
  panel(x, y, w, h) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (!(w > 0 && h > 0)) return;
    const b = this.u, t = w >= 40 * b && h >= 30 * b ? 3 * b : 2 * b, C = (this._pnl ||= new Map()), key = `${w}|${h}|${b}`; let c = C.get(key);
    if (c === undefined) { C.set(key, null); if (C.size > 90) C.delete(C.keys().next().value); return this.panelDraw(x, y, w, h); } // 처음 보는 크기는 그냥 그린다 (한 번만 쓰고 마는 크기가 많다)
    if (!c) { c = document.createElement('canvas'); c.width = w + 2 * t; c.height = h + 2 * t; const g0 = this.g; this.g = c.getContext('2d'); try { this.panelDraw(t, t, w, h); } finally { this.g = g0; } C.set(key, c); }
    this.g.drawImage(c, x - t, y - t);
  },
  // 잘 안 바뀌는 조각(스킬 칸 · 체력 막대 · 작은 지도): 모양(sig)이 바뀔 때만 다시 그리고 장면마다 한 장으로 붙인다. draw 는 화면 좌표 그대로 그린다
  hudPiece(id, sig, x, y, w, h, draw) {
    x = Math.floor(x); y = Math.floor(y); w = Math.ceil(w); h = Math.ceil(h); if (!(w > 0 && h > 0)) return;
    const C = (this._pcs ||= new Map()); let c = C.get(id);
    if (!c || c.cv.width !== w || c.cv.height !== h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; c = { cv, g: cv.getContext('2d'), sig: null }; C.set(id, c); }
    if (c.sig !== sig) {
      c.sig = sig; const g0 = this.g, g = (this.g = c.g); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(1, 0, 0, 1, -x, -y); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
      try { draw(); } finally { this.g = g0; }
    }
    this.g.drawImage(c.cv, x, y);
  },
  panelDraw(x, y, w, h) {
    const g = this.g, b = this.u;
    const big = w >= 40 * b && h >= 30 * b, t = big ? 3 * b : 2 * b; // 테 두께
    const X = x - t, Y = y - t, W = w + 2 * t, H = h + 2 * t;
    g.fillStyle = '#1a110a'; g.fillRect(X, Y, W, H);
    g.fillStyle = '#6a4428'; g.fillRect(X + b, Y + b, W - 2 * b, H - 2 * b);
    if (big) { g.fillStyle = '#5e3c22'; for (let i = X + 2 * b; i < X + W - 2 * b; i += 4 * b) { g.fillRect(i, Y + 2 * b, 2 * b, b); g.fillRect(i + b, Y + H - 3 * b, 2 * b, b); } for (let i = Y + 2 * b; i < Y + H - 2 * b; i += 4 * b) { g.fillRect(X + 2 * b, i, b, 2 * b); g.fillRect(X + W - 3 * b, i, b, 2 * b); } }
    g.fillStyle = '#9a6a3e'; g.fillRect(X + b, Y + b, W - 2 * b, b);
    g.fillStyle = '#3e2814'; g.fillRect(X + b, Y + H - 2 * b, W - 2 * b, b);
    g.fillStyle = '#1a110a'; g.fillRect(x - b, y - b, w + 2 * b, h + 2 * b);
    g.fillStyle = 'rgba(30,22,14,0.94)'; g.fillRect(x, y, w, h);
    if (big) { // 놋쇠 쇠붙이 + 못
      for (const [cx, cy] of [[X, Y], [X + W - 6 * b, Y], [X, Y + H - 6 * b], [X + W - 6 * b, Y + H - 6 * b]]) {
        g.fillStyle = '#1a110a'; g.fillRect(cx, cy, 6 * b, 6 * b);
        g.fillStyle = '#c8902e'; g.fillRect(cx + b, cy + b, 4 * b, 4 * b);
        g.fillStyle = '#f0c860'; g.fillRect(cx + b, cy + b, 4 * b, b);
        g.fillStyle = '#8a5c1c'; g.fillRect(cx + b, cy + 4 * b, 4 * b, b); g.fillRect(cx + 3 * b, cy + 3 * b, b, b);
        g.fillStyle = '#fff0b0'; g.fillRect(cx + 2 * b, cy + 2 * b, b, b);
      }
    } else { // 놋쇠 꺾쇠
      const L = Math.min(4 * b, Math.floor(Math.min(W, H) / 3));
      for (const [cx, cy, sx, sy] of [[X, Y, 1, 1], [X + W - b, Y, -1, 1], [X, Y + H - b, 1, -1], [X + W - b, Y + H - b, -1, -1]]) {
        g.fillStyle = '#e0a840'; g.fillRect(sx > 0 ? cx : cx - L + b, cy, L, b); g.fillRect(cx, sy > 0 ? cy : cy - L + b, b, L);
        g.fillStyle = '#8a5c1c'; g.fillRect(sx > 0 ? cx + b : cx - L + b, cy + sy * b, L - b, b); g.fillRect(cx + sx * b, sy > 0 ? cy + b : cy - L + b, b, L - b);
      }
    }
  },
  // 그림에서 빈 칸을 뺀 자리 (한 번 재고 기억)
  spriteBox(key, tint, img) {
    const C = this._sbox || (this._sbox = new Map()), k = key + '|' + tint; if (C.has(k)) return C.get(k);
    let x0 = img.width, y0 = img.height, x1 = -1, y1 = -1;
    const d = img.getContext ? img.getContext('2d').getImageData(0, 0, img.width, img.height).data : null;
    if (d) for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (d[(y * img.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const r = x1 < 0 ? { x: 0, y: 0, w: img.width, h: img.height } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    C.set(k, r); return r;
  },
  // 칸 (스킬 · 물약 · 초상화): 밤색 선 · 나무 테 한 칸 · 어두운 안쪽 · 위에 밝은 줄
  slotBox(x, y, w, h, fill) {
    const g = this.g, b = this.u;
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    g.fillStyle = '#1a110a'; g.fillRect(x - b, y - b, w + 2 * b, h + 2 * b);
    g.fillStyle = '#5e3c22'; g.fillRect(x, y, w, h);
    g.fillStyle = '#8a5c34'; g.fillRect(x, y, w, b);
    g.fillStyle = fill || '#221812'; g.fillRect(x + b, y + b, w - 2 * b, h - 2 * b);
  },
  // 막대 테: 밤색 선 + 놋쇠 (체력 · 자원)
  brassBar(x, y, w, h) {
    const g = this.g, b = this.u;
    g.fillStyle = '#1a110a'; g.fillRect(x - 2 * b, y - 2 * b, w + 4 * b, h + 4 * b);
    g.fillStyle = '#c8902e'; g.fillRect(x - b, y - b, w + 2 * b, h + 2 * b);
    g.fillStyle = '#f0c860'; g.fillRect(x - b, y - b, w + 2 * b, b);
    g.fillStyle = '#1a110a'; g.fillRect(x, y, w, h);
  },

  drawHud(w, dt) {
    const g = this.g, p = w.player, d = w.d, u = this.u, S = this.S;
    const W = this.c.width, H = this.c.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const m = 10 * u;
    this.rightCol = null; // 오른쪽 위 기둥 (작은 지도 · 정보띠 · 여정): 지역 배너가 피해 간다
    // 내 상태는 왼쪽 위 한 덩어리 (2026-12-06 · 예전 데스크톱은 왼쪽 아래)
    const R = RACES[w.b.race]?.res;
    const pw = 24 * u, bw = 120 * u, bh = 9 * u, gh = 5 * u;
    const extra = R && (w.b.race === 'undead' || w.b.race === 'wizard') ? 10 * u : 0;
    const frameH = Math.max(pw, bh + (R ? 3 * u + gh : 0) + extra);
    const fx = m, fy = m; // 2026-12-06 사용자: 데스크톱도 왼쪽 위
    this.hudFrameTop = fy;
    // 안내 층(튜토리얼)이 HUD 를 짚을 자리: 그림판 픽셀 좌표 { x, y, w, h } (캔버스 CSS 크기로 바꿔 쓴다) — hp · skills · minimap · journey · boss
    const GR = this.guideRects = {};
    GR.hp = { x: fx, y: fy, w: pw + 6 * u + bw, h: frameH };
    // 초상화 + 체력
    const art = RACE_ART[w.b.race];
    // 초상화: 얼굴만 자르지 않고 온몸을 (숨쉬는 동작 그대로 · 빈 칸은 잘라 내고 칸에 맞는 정수 배율)
    const fl = frames(art.base, 'idle'), fi = Math.floor(w.t * 6) % fl.length, face = sprite(fl[fi], art.tint || '');
    this.hudPiece('face', `${art.base}|${art.tint || ''}|${fi}|${u}|${face ? 1 : 0}`, fx - 4 * u, fy - 4 * u, pw + 8 * u, pw + 8 * u, () => { const g = this.g;
    this.panelDraw(fx, fy, pw, pw);
    g.fillStyle = '#6e5a40'; g.fillRect(fx, fy, pw, pw); g.fillStyle = '#7e6848'; g.fillRect(fx, fy, pw, Math.round(pw * 0.55)); // 밝은 나무 바탕 (짙은 외곽선 다리가 묻히지 않게)
    if (face) {
      const bb = this.spriteBox(fl[0], art.tint || '', sprite(fl[0], art.tint || ''));
      const fs = Math.max(1, Math.floor(Math.min((pw - 2 * u) / bb.w, (pw - 4 * u) / bb.h)));
      g.imageSmoothingEnabled = false;
      g.drawImage(face, bb.x, 0, bb.w, face.height, Math.round(fx + (pw - bb.w * fs) / 2), Math.round(fy + pw - 3 * u - (bb.y + bb.h) * fs), bb.w * fs, face.height * fs);
    } });
    const bx = fx + pw + 6 * u, m0 = fy;
    // 체력 막대 (시안 2번): 놋쇠 테 · 어두운 홈 · 두 겹 빨강 + 위 밝은 줄 · 10% 눈금 · 깎인 몫은 종이색으로 잠깐 남는다
    const hpK = Math.max(0, Math.min(1, p.hp / d.maxHp));
    // 깎일 때: 빨강은 바로 줄고 깎인 몫(종이색)은 0.4초 멈췄다가 부드럽게 빠진다 · 회복: 초록 몫이 먼저 보이고 빨강이 차오른다
    const ft = dt || 0.016, prev = this.hpPrev ?? hpK;
    if (hpK < prev - 1e-4) { this.hpFlash = 0.12; if (this.hpFill > hpK) this.hpFill = hpK; }
    this.hpPrev = hpK;
    this.hpHold = Math.max(0, (this.hpHold || 0) - ft); this.hpFlash = Math.max(0, (this.hpFlash || 0) - ft);
    let lag = Math.max(hpK, this.hpLag ?? hpK);
    lag = Math.max(hpK, lag - 0.06 * ft); /* 멈추지 않고 늘 같은 빠르기로 따로 줄어든다 (2026-12-15 사용자) */
    this.hpLag = lag;
    let show = Math.min(hpK, this.hpFill ?? hpK);
    if (show < hpK) show = Math.min(hpK, show + Math.max(0.05, (hpK - show) * 1.4) * ft);
    this.hpFill = show;
    const blink = hpK < 0.3 && Math.floor(w.t * 3) % 2, resK = R ? Math.max(0, Math.min(1, p.res / 100)) : 0, full = R && resK >= 1 && Math.floor(w.t * 4) % 2 ? 1 : 0, shK = p.shield > 0 ? Math.min(1, p.shield / d.maxHp) : 0, hpS = `${Math.ceil(p.hp)} / ${d.maxHp}`;
    let ry = m0 + bh + 3 * u; const ryR = ry + u, resS = R ? `${R.name} ${Math.floor(p.res)}` : '', hpW = Math.ceil((bw + 12 * u + (R ? this.textW(resS, Math.max(1, u - 1), R.color) : 0)) / (16 * u)) * 16 * u;
    this.hudPiece('hp', `${u}|${Math.round(bw * lag)}|${Math.round(bw * show)}|${hpK > show ? Math.round(bw * hpK) : ''}|${blink}|${this.hpFlash > 0 ? 1 : 0}|${Math.round(bw * shK)}|${hpS}|${w.b.race}|${Math.round(bw * resK)}|${Math.floor(p.res)}|${full}`, bx - 3 * u, m0 - 3 * u, hpW, bh + 6 * u + (R ? gh + 6 * u : 0), () => { const g = this.g; // 막대 길이 · 글이 바뀔 때만 다시 그린다
    this.brassBar(bx, m0, bw, bh);
    g.fillStyle = '#1c0c0c'; g.fillRect(bx, m0, bw, bh);
    g.fillStyle = '#e8d6b0'; g.fillRect(bx, m0, Math.round(bw * lag), bh);
    if (hpK > show) { g.fillStyle = '#7ee08a'; g.fillRect(bx, m0, Math.round(bw * hpK), bh); }
    const sw = Math.round(bw * show);
    g.fillStyle = blink ? '#e8504c' : '#c83c38'; g.fillRect(bx, m0, sw, bh);
    g.fillStyle = blink ? '#c83c38' : '#9c2a2a'; g.fillRect(bx, m0 + Math.ceil(bh / 2), sw, Math.floor(bh / 2));
    if (this.hpFlash > 0) { g.fillStyle = '#ffffff'; g.fillRect(bx + sw - 2 * u, m0, 2 * u, bh); }
    g.fillStyle = '#ff8a70'; g.fillRect(bx, m0, sw, u);
    g.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 1; i < 10; i++) g.fillRect(Math.round(bx + bw * i / 10), m0 + Math.ceil(bh / 2), u, Math.floor(bh / 2));
    if (p.shield > 0) { g.fillStyle = '#a8d8ff'; g.fillRect(bx + u, m0 + bh - 3 * u, (bw - 2 * u) * shK, 2 * u); }
    this.text(hpS, bx + bw - 4 * u, m0 + bh / 2, Math.max(1, u - 1), '#ffffff', 'right');
    // 종족 자원 게이지
    if (R) { const ry = ryR;
      this.brassBar(bx, ry, bw, gh);
      g.fillStyle = '#101418'; g.fillRect(bx + u, ry + u, bw - 2 * u, gh - 2 * u);
      g.globalAlpha = 0.22; g.fillStyle = R.color; g.fillRect(bx + u, ry + u, bw - 2 * u, gh - 2 * u); g.globalAlpha = 1; // 비어 있어도 막대가 보이게 (자원이 있다는 것을 알 수 있게)
      const k = resK;
      g.fillStyle = R.color; g.fillRect(bx + u, ry + u, (bw - 2 * u) * k, gh - 2 * u);
      g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(bx + u, ry + u, (bw - 2 * u) * k, u);
      for (const t of [0.25, 0.5, 0.75]) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(bx + u + (bw - 2 * u) * t, ry + u, u, gh - 2 * u); }
      if (full) { g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(bx + u, ry + u, bw - 2 * u, gh - 2 * u); }
      this.text(resS, bx + bw + 4 * u, ry + gh / 2, Math.max(1, u - 1), R.color, 'left'); // 얇은 막대: 이름 · 수치는 막대 오른쪽에 (모바일도 · 막대 안에 쓰면 글씨가 삐져나왔다)
    } });
    if (R) {
      ry = ryR + gh + 2 * u;
      if (w.b.race === 'undead') { this.text(`거둔 영혼 ${p.souls.length} / 10`, bx, ry + 5 * u, Math.max(1, u - 1), '#7ae8ff'); ry += 10 * u; }
      if (w.b.race === 'wizard') { const el = ELEM[p.elem]; this.text(`속성: ${el.name}${w.zElem?.weak === p.elem ? ' (약점!)' : w.zElem?.resist === p.elem ? ' (내성)' : ''}`, bx, ry + 5 * u, Math.max(1, u - 1), el.color); ry += 10 * u; }
    }
    // 데스크톱: 버프 · 상태이상은 막대 위쪽 줄에 (위로 쌓인다) / 모바일: 막대 아래
    // 버프 (마우스를 올리면 설명)
    const tips = this.tipRects = [], tu = Math.max(1, u - 1);
    let bxx = bx;
    for (const id in p.buffs) { const bf = p.buffs[id];
      if (id === 'nextCrit') { this.text('다음 치명타', bxx, ry + 5 * u, tu, '#ffe040'); tips.push({ x: bxx, y: ry, w: 46 * u, h: 10 * u, title: '다음 치명타', color: '#ffe040', lines: ['다음 공격이 반드시 치명타가 된다.'], left: bf.t }); bxx += 50 * u; continue; }
      const sk = buffSkill(id);
      const nm = bf.name || sk?.name || id;
      const left = bf.t >= 60 ? `${Math.ceil(bf.t / 60)}분` : bf.t.toFixed(bf.persist ? 0 : 1), label = `${nm} ${left}`;
      const lw = this.textW(label, tu, bf.color || '#ffffff');
      if (bxx > bx && bxx + lw > bx + 250 * u) { bxx = bx; ry += 10 * u; } // 길면 다음 줄로
      this.text(label, bxx, ry + 5 * u, tu, bf.color || '#ffffff');
      tips.push({ x: bxx, y: ry, w: lw + 3 * u, h: 10 * u, title: nm, color: bf.color || '#ffffff', left: bf.t, get lines() { // 설명은 마우스를 올렸을 때만 만든다
        const lines = modLines(bf.mods);
        if (!lines.length && sk?.desc) lines.push(sk.desc.replace(/\s*(마력|기력|분노|마나|기운|영혼)\s*\d+\.?$/, ''));
        if (id === 'float') lines.push('허공 위에 있을 때만 줄어든다.', '보스전에서는 효력이 없다.');
        if (bf.persist) lines.push(id === 'meal' ? '음식 효과 · 새 음식을 먹으면 바뀐다' : id === 'rested' ? '잘 자고 일어난 효과 · 저녁 6시까지' : '오래가는 효과', '게임 시간으로 끝난다 (집을 드나들어도 이어진다)');
        return lines;
      } });
      bxx += lw + 8 * u;
    }
    if (Object.keys(p.buffs).length) ry += 10 * u;
    // 상태이상
    const names = this._stNames ||= { burn: ['화상', '#ff7a2a', '불에 데어 잠깐 동안 계속 피해를 받는다. 물에 들어가면 꺼진다.'], poison: ['중독', '#9be15d', '독이 퍼져 잠깐 동안 계속 피해를 받는다.'], bleed: ['출혈', '#e0445a', '피를 흘려 잠깐 동안 계속 피해를 받는다. 겹칠수록 세다.'], chill: ['냉기', '#9fe3ff', '몸이 얼어 이동 · 공격이 느려진다.'], curse: ['저주', '#b7a4ff', '저주가 몸을 갉아 잠깐 동안 계속 피해를 받는다.'], shock: ['감전', '#ffe14a', '몸이 저려 받는 피해가 15% 늘어난다.'] };
    let sxx = bx;
    for (const k of Object.keys(p.st)) { const nm = names[k] || ['상태이상', '#ffffff', '']; this.text(nm[0], sxx, ry + 5 * u, u, nm[1]); g.font = `${11 * u}px ${FONT}`; const nw = Math.max(26 * u, g.measureText(window.__tr ? window.__tr(nm[0]) : nm[0]).width + 6 * u); tips.push({ x: sxx, y: ry, w: nw, h: 10 * u, title: nm[0], color: nm[1], lines: [nm[2]].filter(Boolean), left: p.st[k]?.t }); sxx += nw; }
    // 용병 이름표 (2026-12-08): 체력 막대 아래 한 줄씩 · 역할 색 · 쓰러지면 회색 「쓰러짐」(층을 깨면 일어난다)
    let leftY = Math.max(ry + (Object.keys(p.st).length ? 12 : 4) * u, fy + frameH + 6 * u); // 왼쪽 줄: 나 → 동료 체력 → 여정 · 일거리 (2026-12-10 · 사용자)
    if (w.mercRoster?.length) {
      const live = new Map(w.allies.filter((a) => a.kind === 'merc').map((a) => [a.mid, a]));
      let py = Math.max(ry + 4 * u, fy + frameH + 6 * u);
      const pw2 = 112 * u, ph = 13 * u, su = Math.max(1, u - 1);
      for (const m of w.mercRoster) {
        const a = live.get(m.id), down = !a || a.hp <= 0, k = down ? 0 : Math.max(0, Math.min(1, a.hp / a.maxHp));
        this.panel(fx, py, pw2, ph);
        g.fillStyle = down ? '#5a5050' : (a.color || '#c8c0a0'); g.fillRect(fx + 3 * u, py + 3 * u, 4 * u, ph - 6 * u);
        this.text(m.name.split(' ')[0], fx + 10 * u, py + ph / 2, su, down ? '#8a8080' : '#f0e0c0', 'left');
        const hx = fx + 52 * u, hw = pw2 - 56 * u, hy = py + 4 * u, hh = ph - 8 * u;
        g.fillStyle = '#1c0c0c'; g.fillRect(hx, hy, hw, hh);
        if (down) this.text('쓰러짐', hx + hw / 2, py + ph / 2, su, '#a89890', 'center');
        else {
          g.fillStyle = k < 0.3 ? '#e8504c' : '#c83c38'; g.fillRect(hx, hy, hw * k, hh);
          if (a.shield > 0) { g.fillStyle = '#a8d8ff'; g.fillRect(hx, hy + hh - u, hw * Math.min(1, a.shield / a.maxHp), u); }
        }
        py += ph + 5 * u; // 동료끼리 한 칸 띄운다 (2026-12-10 · 사용자)
      }
      GR.party = { x: fx, y: Math.max(ry + 4 * u, fy + frameH + 6 * u), w: pw2, h: py - fy };
      leftY = py + 4 * u;
    }
    this.drawSkillBar(w);
    // 데스크톱: 미니맵 아래 정보띠(시계 · 골드 · 지역)에 시계를 넣는다 · 여정 · 일거리는 왼쪽 줄(나 · 동료 아래)
    if (w.mode === 'field' && !this.tutActive) { this.drawMinimap(w); this.hudRightY = this.hudRightBottom || 120 * u; }
    else if (w.mode !== 'field') this.drawClock(w); // 바깥(미니맵이 있는 곳)은 미니맵 아래 정보띠에 시계가 있다
    this.journeyBottom = 0; this.jobsBottom = 0; this.leftRight = fx + 160 * u; // 왼쪽 줄 오른쪽 끝 (큰 알림이 피해 간다)
    if (this.journey && ((!w.climb && !w.tower) || (this.journey.pro && w.climb)) && !w.pvp && !w.practice) { // 탑 · 스승의 방(보스 싸움)에서는 여정을 접는다 (첫걸음 중의 탑은 장 목표만)
      GR.journey = null;
      this.drawJourney(w, fx, leftY + 6 * u); // 왼쪽: 체력 · 동료 아래 (무리 사이는 넉넉히)
    }
    if (this.jobs?.length && !w.climb && !w.tower && !w.pvp && !w.practice && !this.tutActive) this.drawJobs(w, fx, (this.journeyBottom || leftY) + 8 * u); // 맡은 일거리 (여정 판 아래 · 진행도)
    if (this.pendArrow) { const T = this.pendArrow; this.pendArrow = null; this.edgeArrow(T.x, T.y, '#e9b85c', T.label); }
    this.leftBottom = Math.max(leftY, this.journeyBottom || 0, this.jobsBottom || 0); // 큰 알림은 이 아래로
    this.drawTip();

    if (w.t < 8 && !w.climb && !w.pvp && w.map?.indoor && !this.journey?.pro) { /* 안내 띠: 집 · 실내에 들어온 뒤 8초만 (탑 · 보스전 · 첫걸음 중에는 띄우지 않는다: 첫걸음은 안내 한 줄이 알려 준다) */
      const hint = 'G 상호작용 · I 장비 · B 가방 · C 캐릭터 · 아래쪽 문으로 나가기';
      g.font = `${11 * u}px ${FONT}`;
      const tw2 = g.measureText(hint).width + 20 * u;
      const vv = Math.max(2, u), hy0 = H - 32 * vv - 26 * u; // 스킬바 위로
      g.fillStyle = 'rgba(13,11,16,0.7)'; g.fillRect((W - tw2) / 2, hy0 - 8 * u, tw2, 16 * u);
      this.text(hint, W / 2, hy0, u, '#dcd2c6', 'center', false);
    }

    // 온라인: 다른 사람의 이름 · 말풍선
    for (const rp of w.remotes || []) {
      const tx = this.sx(rp.x), ty = this.sy(rp._top ?? rp.y - 18) - 6 * u;
      if (tx < -40 || tx > W + 40 || ty < -40 || ty > H + 40) continue;
      const mate = w.myParty && rp.party === w.myParty;
      this.text(`${rp.gname ? `[${rp.gname}] ` : ''}${rp.name}${rp.duel ? ' ⚔' : ''}`, tx, ty, Math.max(1, u - 1), mate ? '#a9d89a' : '#bfe8ff', 'center', true, true);
      if (rp.say && rp.say.until > performance.now()) {
        g.font = `${10 * Math.max(1, u - 1)}px ${FONT}`;
        const tw2 = Math.min(220 * u, g.measureText(rp.say.text).width + 12 * u), by = ty - 16 * u;
        this.text(rp.say.text.length > 34 ? rp.say.text.slice(0, 33) + '…' : rp.say.text, tx, by, Math.max(1, u - 1), '#f0e0c0', 'center', true);
      }
    }
    // 상호작용 안내
    const anim = w.player.fallInto || w.player.drop || w.player.hop; // 뛰어내리는 동안은 안내를 숨긴다
    if (w.near && !w.player.fish && !w.player.gather && !anim) {
      const o = w.near;
      const label = o.kind === 'chest' ? `${o.label} 열기` : o.label;
      const top = o._top != null ? o._top : o.kind === 'gate' ? o.y - 40 : o.y - 22;
      const tx = this.sx(o.x), ty = o.say ? this.sy(o.y + 12) + 10 * u : this.sy(top) - 14 * u; // 말풍선이 떠 있으면 발밑에
      g.font = `${11 * u}px ${FONT}`;
      const tw2 = g.measureText(window.__tr ? window.__tr(label) : label).width + 30 * u; // 번역한 글 폭으로
      this.panel(tx - tw2 / 2, ty - 8 * u, tw2, 16 * u);
      g.fillStyle = '#e9b85c'; g.fillRect(tx - tw2 / 2 + 3 * u, ty - 5 * u, 10 * u, 10 * u);
      this.text(gKeyCap(), tx - tw2 / 2 + 8 * u, ty, u, '#241a00', 'center', false, true);
      this.text(label, tx + 7 * u, ty, u, '#ffffff', 'center', false);
    }

    else if (w.act && !w.player.fish && !w.player.gather && !anim) {
      const a = w.act, label = a.label, tx = this.sx(a.x), ty = this.sy(a.y - 22) - 10 * u;
      g.font = `${11 * u}px ${FONT}`;
      const tw2 = g.measureText(window.__tr ? window.__tr(label) : label).width + 30 * u; // 번역한 글 폭으로
      this.panel(tx - tw2 / 2, ty - 8 * u, tw2, 16 * u);
      const can = !/필요하다|없다|용암 낚시는|자라는 중/.test(label);
      g.fillStyle = can ? '#e9b85c' : '#8a8090'; g.fillRect(tx - tw2 / 2 + 3 * u, ty - 5 * u, 10 * u, 10 * u);
      this.text(gKeyCap(), tx - tw2 / 2 + 8 * u, ty, u, '#241a00', 'center', false, true);
      this.text(label, tx + 7 * u, ty, u, can ? '#ffffff' : '#c8c0d0', 'center', false);
    }
    else if (w.nearRemote && !anim) { // 온라인: 가까운 사람에게 결투 신청
      const rp = w.nearRemote, label = rp.duel ? `${rp.name} (결투 중)` : `${rp.name} · 결투 · 파티 · 길드`, tx = this.sx(rp.x), ty = this.sy(rp.y + 14) + 10 * u;
      g.font = `${11 * u}px ${FONT}`;
      const tw2 = g.measureText(window.__tr ? window.__tr(label) : label).width + 30 * u; // 번역한 글 폭으로
      this.panel(tx - tw2 / 2, ty - 8 * u, tw2, 16 * u);
      g.fillStyle = rp.duel ? '#8a8090' : '#ff9a7a'; g.fillRect(tx - tw2 / 2 + 3 * u, ty - 5 * u, 10 * u, 10 * u);
      this.text(gKeyCap(), tx - tw2 / 2 + 8 * u, ty, u, '#241a00', 'center', false, true);
      this.text(label, tx + 7 * u, ty, u, '#ffffff', 'center', false);
    }
    else if (w.waterAct && !w.player.fish && !anim) {
      const label = w.waterAct, tx = this.sx(w.player.x), ty = this.sy(w.player.y - 30) - 10 * u;
      g.font = `${11 * u}px ${FONT}`;
      const tw2 = g.measureText(window.__tr ? window.__tr(label) : label).width + 30 * u; // 번역한 글 폭으로
      this.panel(tx - tw2 / 2, ty - 8 * u, tw2, 16 * u);
      g.fillStyle = '#7ad8ff'; g.fillRect(tx - tw2 / 2 + 3 * u, ty - 5 * u, 10 * u, 10 * u);
      this.text(gKeyCap(), tx - tw2 / 2 + 8 * u, ty, u, '#002030', 'center', false, true);
      this.text(label, tx + 7 * u, ty, u, '#e0f6ff', 'center', false);
    }
    // 숨 (바닷속): 거품 열 개
    if (w.map.underwater && p.breathMax && p.breath != null) {
      const n = 10, k = p.breath / p.breathMax, full = Math.ceil(k * n - 0.001), bx0 = bx, by0 = ry + 8 * u;
      this.text(p.buffs.waterBreath ? '숨 · 수중 호흡 중' : `숨 ${Math.ceil(p.breath)}초`, bx0, by0, Math.max(1, u - 1), k < 0.3 ? '#e8907c' : '#bfe8ff');
      for (let i = 0; i < n; i++) {
        const x = bx0 + 70 * u + i * 9 * u, y = by0, on = i < full, last = i === full - 1 && k * n % 1 < 0.35 && !p.buffs.waterBreath;
        g.strokeStyle = on ? '#e0f6ff' : 'rgba(224,246,255,0.25)'; g.lineWidth = u; g.beginPath(); g.arc(x, y, (last ? 2.4 : 3) * u, 0, Math.PI * 2); g.stroke();
        if (on) { g.fillStyle = 'rgba(160,220,255,0.35)'; g.beginPath(); g.arc(x, y, 2.5 * u, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(x - u, y - 2 * u, u, u); }
      }
    }
    // 위쪽 가운데 글(결투 · 탑 시간, 정예 체력바)은 저장 안내 칩 아래에 둔다
    const topY = Math.max(46 * u, this.topSafe() + 9 * u);
    // 결투: 남은 시간 (30초 안쪽은 붉게)
    if (w.pvp && w.pvp.left != null) {
      const v = Math.ceil(w.pvp.left);
      this.text(`결투 ${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`, W / 2, topY, u, v <= 30 ? '#ff8a7a' : '#e8d8a8', 'center', true, true);
    }
    if (w.climb) drawClimbHud(this, w, topY); // 탑 등반
    // 각인의 탑: 이 층의 우두머리 목록 (쓰러뜨리면 빨간 줄)
    if (!w.climb && w.tower?.bosses?.length) {
      let y = topY + 46 * u;
      const x = W - 10 * u;
      this.text('우두머리', x, y, Math.max(1, u - 1), '#c8b8a0', 'right', true, true);
      for (const b of w.tower.bosses) {
        y += 13 * u;
        const name = b.champion || b.def.name, col = b.dead ? '#8a8090' : b === w.tower.boss ? '#ff9a7a' : '#f0c878';
        this.text(name, x, y, Math.max(1, u - 1), col, 'right', true, true);
        if (b.dead) { g.font = `${10 * Math.max(1, u - 1)}px ${FONT}`; const tw2 = g.measureText(name).width; g.fillStyle = '#ff3a3a'; g.fillRect(Math.round(x - tw2), Math.round(y), Math.round(tw2), Math.max(2, u)); }
      }
    }
    // 각인의 탑: 층 · 걸린 시간 / 기준 시간 (넘기면 붉게)
    if (w.tower && !w.climb) {
      const par = 60 + w.tower.f * 2 + (w.tower.f % 5 === 0 ? 45 : 0), tt = w.tower.t, over = tt > par;
      const fmt = (v) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
      this.text(`각인의 탑 ${w.tower.f}층 · ${fmt(tt)} / ${fmt(par)}`, W / 2, topY, u, over ? '#ff8a7a' : '#e8d8a8', 'center', true, true);
    }
    // 정예 체력바
    const tb = w.tower?.boss && !w.tower.boss.dead ? w.tower.boss : null;
    const boss = w.climb?.intro ? null : tb || w.enemies.find((e) => (e.def.elite || e.champion) && e.state === 'chase' && !e.dead);
    this.hudBoss = boss; // 체력바에 이름이 나온 보스 (몸 위 이름은 숨긴다)
    this.arrowTop = boss ? topY + 70 * u : 0; // 화면 가장자리 화살표는 보스 체력바 · 패시브 글 아래로 (글이 겹치던 것)
    { const tut = w.enemies?.find((e) => e.tut && !e.dead); if (tut) this.edgeArrow(tut.x, tut.y - 24, '#e9b85c', '허수아비'); } // 튜토리얼: 때릴 허수아비를 가리킨다 (화면 안이면 머리 위에 통통 튀는 표시)
    if (boss && w.climb && !boss.dead) this.edgeArrow(boss.x, (boss._top ?? boss.y - 60) + 20, '#ff7a5a', boss.champion || boss.def.name, false); // 보스가 화면 밖이면 가장자리에 화살표 (보일 때는 그리지 않는다) · 탑: 진짜 보스 체력 (분신 · 가짜 거울이 아니라) · 등장 연출 동안은 감춘다
    if (boss) {
      const bw2 = Math.min(W * 0.5, 260 * u), bx2 = (W - bw2) / 2, by2 = topY + 28 * u; // 화면 위쪽 (아래 스킬 칸 · 위쪽 저장 안내를 가리지 않게)
      this.text(boss.champion || boss.def.name, W / 2, by2 - 9 * u, u, '#e8907c', 'center', true, true);
      const bmax = boss.barMax || boss.maxHp, bhp = boss.isHalf ? w.enemies.reduce((t, o) => t + (o.isHalf && o.splitOf === boss.splitOf && !o.dead ? Math.max(0, o.hp) : 0), 0) : boss.hp; // 갈라진 슬라임 왕: 원래 체력바에 둘의 합
      this.panel(bx2, by2, bw2, 8 * u);
      GR.boss = { x: bx2, y: by2 - 18 * u, w: bw2, h: 26 * u };
      g.fillStyle = '#3a1016'; g.fillRect(bx2 + u, by2 + u, bw2 - 2 * u, 6 * u);
      { // 겹 체력바: 스승은 다섯 겹 · 단계가 있는 보스는 1 · 2 · 3단계를 세 겹으로 (2026-12-18 사용자) · 오른쪽에 남은 겹 수
        const LN = boss.trialOf ? 5 : boss.forms ? 3 : 1, LC = boss.trialOf ? ['#e8483a', '#e8903a', '#d8c84a', '#5ac85a', '#4a9ae8'] : ['#e8483a', '#e8903a', '#d8c84a'], hp0 = boss.trialOf ? boss.hp : bhp, mx = boss.trialOf ? boss.maxHp : bmax;
        const per = mx / LN, cur = Math.max(1, Math.ceil(hp0 / per - 1e-9)), fr = Math.max(0, (hp0 - (cur - 1) * per) / per), bw = bw2 - 2 * u;
        if (cur > 1) { g.fillStyle = LC[(cur - 2) % LN]; g.fillRect(bx2 + u, by2 + u, bw, 6 * u); }
        g.fillStyle = LC[(cur - 1) % LN]; g.fillRect(bx2 + u, by2 + u, bw * Math.min(1, fr), 6 * u);
        if (LN > 1) this.text(`×${cur}`, bx2 + bw2 + 4 * u, by2 + 4 * u, u, LC[(cur - 1) % LN], 'left', true, true);
      }
      if (!boss.trialOf) { // 회복: 되찾은 몫은 밝은 초록으로 · 회복 의식 중에는 회복될 몫을 깜빡이고, 끊으려면 얼마나 더 때려야 하는지
        const bw = bw2 - 2 * u, hf = this.healFx.get(boss.id), LN = boss.forms ? 3 : 1, k0 = Math.min(1, (bhp / bmax) * LN - (Math.max(1, Math.ceil((bhp / bmax) * LN - 1e-9)) - 1)); // 겹 안에서의 몫
        if (hf && LN === 1) { g.globalAlpha = Math.min(1, hf.t / hf.max * 1.5); g.fillStyle = '#9ff0a8'; g.fillRect(bx2 + u + bw * Math.max(0, hf.from), by2 + u, bw * Math.max(0, Math.min(k0, hf.to) - hf.from), 6 * u); g.globalAlpha = 1; }
        if (boss.mv?.k === 'channel') {
          if (Math.floor(w.t * 4) % 2) { g.fillStyle = 'rgba(123,227,138,0.55)'; g.fillRect(bx2 + u + bw * k0, by2 + u, bw * Math.max(0, Math.min(1, k0 + 0.18) - k0), 6 * u); }
          const left = Math.max(0, Math.ceil(boss.maxHp * 0.07 - (boss.mv.taken || 0)));
          this.text(`회복 의식 ${boss.mv.t.toFixed(1)}초 · ${left} 더 때리면 끊긴다`, W / 2, by2 + 28 * u, Math.max(1, u - 1), '#9ff0a8', 'center', true);
        }
      }
      if (boss.bshield > 0) { g.fillStyle = 'rgba(200,236,255,0.85)'; g.fillRect(bx2 + u, by2 + u, (bw2 - 2 * u) * Math.min(1, boss.bshield / boss.maxHp), 3 * u); } // 보호막: 체력바 위쪽 반에 흰빛
      // 패시브 · 변신까지 남은 시간
      const tags = (boss.passives || []).map((k) => PASSIVE_NAME[k]).filter(Boolean);
      if (boss.forms) { // 단계 눈금 (66% · 33%): 여기까지 깎으면 변신한다
        tags.unshift(`${(boss.bphase || 0) + 1}단계`);
      }
      if (tags.length) this.text(tags.join(' · '), W / 2, by2 + 16 * u, Math.max(1, u - 1), boss.bphase >= 2 ? '#ff5a3a' : boss.bphase >= 1 ? '#ff9a6a' : '#e8c8b0', 'center');
    }

    if (this.notes?.length) this.drawNotes(dt);
    if (w.player.fish) this.drawRhythm(w, dt);
    if (this.bigMap && w.map.outdoor) this.drawBigMap(w);
    if (this.vista) this.drawVista(w, dt);
    if (this.banner && !this.bigMap) { // 큰 지도를 펼친 동안은 지도를 가리지 않는다
      this.banner.t -= dt;
      g.globalAlpha = Math.min(1, this.banner.t * 1.5);
      const bY = Math.max(H * 0.27, boss ? topY + 64 * u : w.climb ? topY + 44 * u : 0); // 보스 체력바 · 등반 글 아래로
      const fight = this.banner.region && w.enemies?.some((e) => !e.dead && !e.npcRef && e.def.ai !== 'dummy' && !e.hidden && Math.hypot(e.x - w.player.x, e.y - w.player.y) < 280) || w.t - (w.player.lastFight ?? -99) < 3;
      if (fight) { // 싸우는 중: 지역 이름은 위쪽에 한 줄로 작게 (싸움 글과 겹치지 않게)
        const s1 = this.banner.text + (this.banner.sub ? ' · ' + this.banner.sub : ''), y1 = Math.max(18 * u, boss ? topY + 64 * u : w.climb ? topY + 44 * u : 0), L0 = (this.leftRight || 0) + 44 * u, R0 = this.rightCol ? this.rightCol.x - 10 * u : W; g.font = `${11 * u}px ${FONT}`; const tw1 = g.measureText(window.__tr ? window.__tr(s1) : s1).width, rx = Math.max(L0 + tw1 / 2, Math.min(W / 2, R0 - tw1 / 2)); // 왼쪽 체력 막대 · 오른쪽 작은 지도 사이
        this.text(tw1 > R0 - L0 ? this.banner.text : s1, tw1 > R0 - L0 ? (L0 + R0) / 2 : rx, y1, u, this.banner.color, 'center', true);
        g.globalAlpha = 1; if (this.banner.t <= 0) this.banner = null;
      } else {
      let ts = 3 * u, bx = W / 2, subL = []; // 긴 제목은 화면 안에 들어올 때까지 글씨를 줄인다 (좁은 창에서 양옆이 잘렸다)
      { // 뒤에 옅은 어둠 띠: 세계 위의 이름표 · 글과 겹쳐 읽히지 않게
        g.font = `bold ${33 * u}px ${FONT}`; const tw0 = g.measureText(this.banner.text).width;
        g.font = `${11 * u}px ${FONT}`;
        { // 설명은 번역한 뒤 화면 폭에 맞춰 줄을 나눈다 (영어 설명이 양옆으로 잘리던 것)
          const sub = this.banner.sub ? (window.__tr ? window.__tr(this.banner.sub) : this.banner.sub) : '', maxW = Math.max(200 * u, Math.min(W, this.rightCol && bY - 22 * u < this.rightCol.bottom + 6 * u ? 2 * (this.rightCol.x - 20 * u) - W : W, bY - 22 * u < (this.leftBottom || 0) + 6 * u ? W - 2 * ((this.leftRight || 0) + 20 * u) : W)) - 48 * u;
          let cur = ''; for (const wd of sub.split(' ')) { const nx = cur ? cur + ' ' + wd : wd; if (cur && g.measureText(nx).width > maxW) { subL.push(cur); cur = wd; } else cur = nx; } if (cur) subL.push(cur);
          subL = subL.slice(0, 3);
        }
        const sw = subL.reduce((m, l) => Math.max(m, g.measureText(l).width), 0);
        const bh = (this.banner.sub ? 52 + 14 * Math.max(0, subL.length - 1) : 40) * u, fit = (room) => { let t = 3 * u, tw = tw0; while (t > 1 && tw > room - 24 * u) { tw *= (t - 1) / t; t--; } return [t, Math.min(room - 8 * u, Math.max(tw, sw) + 40 * u)]; };
        let [t1, bw] = fit(W);
        // 오른쪽 기둥(작은 지도 · 여정)과 겹치면: 기둥 왼쪽 빈 곳 가운데로 옮기고 그 폭에 맞춰 줄인다 (좁은 창 · itch 임베드)
        const rc = this.rightCol, top = bY - 22 * u;
        let room = W; // 양쪽 기둥과 겹치면 가운데 그대로 두고 폭만 줄인다
        if (rc && top < rc.bottom + 6 * u && W / 2 + bw / 2 > rc.x - 28 * u) room = Math.min(room, 2 * (rc.x - 20 * u) - W);
        if (top < (this.leftBottom || 0) + 6 * u && W / 2 - bw / 2 < (this.leftRight || 0) + 20 * u) room = Math.min(room, W - 2 * ((this.leftRight || 0) + 20 * u));
        if (room < W) [t1, bw] = fit(Math.max(room, 200 * u));
        ts = t1;
        const a0 = g.globalAlpha; g.globalAlpha = a0 * 0.55; g.fillStyle = '#0c0a0b'; g.fillRect(Math.round(bx - bw / 2), Math.round(top), Math.round(bw), Math.round(bh)); g.globalAlpha = a0;
      }
      this.text(this.banner.text, bx, bY, ts, this.banner.color, 'center', true, true);
      subL.forEach((l, i) => this.text(l, bx, bY + 26 * u + i * 14 * u, u, '#dcd2c6', 'center'));
      g.globalAlpha = 1;
      if (this.banner.t <= 0) this.banner = null;
      }
    }
    if (w.climb) drawTowerScreen(this, w, g, W, H, u, dt); // 시간의 종 · 멈춘 시간 · 보스 등장 띠와 이름
  },

  // 여정: 지금의 목표 하나 (왼쪽 위 · 체력 아래) + 장소가 있으면 화면 가장자리 화살표
  drawJourney(w, x, y, right = null) {
    const J = this.journey, u = this.u, tu = Math.max(1, u - 1), g = this.g;
    g.font = `bold ${11 * u}px ${FONT}`;
    const P = J.pro, title = P?.count ? `${J.title}  ${P.count[0]}/${P.count[1]}` : J.title;
    g.font = `bold ${9 * tu}px ${FONT}`;
    const kw = J.key ? g.measureText(J.key).width + 8 * u : 0; // 첫걸음 몸풀기: 목표 앞 키 그림 (아래 띠와 같은 말을 두 번 띄우지 않으려고 · 2026-12-12 사용자)
    g.font = `bold ${11 * u}px ${FONT}`;
    const tw = Math.max(130 * u, kw + (kw ? 4 * u : 0) + g.measureText(window.__tr ? window.__tr(J.title) : J.title).width + (P?.count ? 40 : 16) * u);
    const fight = w.enemies?.some((e) => Math.abs(e.x - w.player.x) < 280 && Math.abs(e.y - w.player.y) < 280 && !e.dead && !e.npcRef && e.def.ai !== 'dummy' && !e.hidden && Math.hypot(e.x - w.player.x, e.y - w.player.y) < 280) || w.t - (w.player.lastFight ?? -99) < 3; // 싸우는 중에는 세계를 덜 가리게 접는다
    if (right != null) x = right - tw; // 오른쪽 맞춤 (미니맵 아래)
    g.font = `${11 * tu}px ${FONT}`;
    const hint = window.__tr ? window.__tr(J.hint || '') : J.hint || '', lines = []; // 영어: 번역한 뒤에 줄을 나눈다
    let line = '';
    for (const word of hint.split(' ')) { const t2 = line ? line + ' ' + word : word; if (g.measureText(t2).width > tw - 14 * u && line) { lines.push(line); line = word; } else line = t2; }
    if (line) lines.push(line);
    const show = []; // 화면에는 목표 한 줄만 (설명은 마우스를 올리거나 J 창에서 · 다른 게임의 퀘스트 추적기처럼)
    if (show.length === 2 && lines.length > 2) { // 두 줄을 넘으면 둘째 줄 끝을 말줄임표로 (글이 뚝 끊기지 않게)
      let l2 = show[1] + ' ' + lines[2];
      while (l2.length > 1 && g.measureText(l2 + '…').width > tw - 14 * u) l2 = l2.slice(0, -1);
      show[1] = l2.trimEnd() + '…';
    }
    const h = (show.length ? 30 * u : 26 * u) + show.length * 12 * tu + (P ? 3 * u : 0);
    this.panel(x, y, tw, h);
    this.journeyBottom = y + h; if (right == null) this.leftRight = Math.max(this.leftRight || 0, x + tw);
    if (this.guideRects) this.guideRects.journey = { x, y, w: tw, h };
    if (right != null) this.rightCol = { x: Math.min(this.rightCol?.x ?? x, x), bottom: y + h };
    g.fillStyle = J.done ? '#8fcf7a' : '#e9b85c'; g.fillRect(x, y, 2 * u, h);
    if (P) { // 첫걸음: 장 이름 + 장 칸 (지난 장은 채우고 지금 장은 깜빡인다)
      this.text(`첫걸음 ${P.n}/${P.total} · ${P.name}`, x + 7 * u, y + 7 * u, tu, '#f0b848', 'left', false);
      const pw = Math.max(3, Math.floor((tw - 14 * u - (P.total - 1) * u) / P.total)), py = y + h - 4 * u;
      for (let i = 0; i < P.total; i++) { const on = i < P.n - 1, now = i === P.n - 1; g.fillStyle = on ? '#f0b848' : now ? (Math.floor(w.t * 2) % 2 ? '#f0b848' : '#8a6a30') : '#3a2a1a'; g.fillRect(Math.round(x + 7 * u + i * (pw + u)), Math.round(py), pw, Math.max(1, u)); }
    } else this.text(J.n == null ? J.tag || '따라가기' : `여정 ${J.n}/${J.total}${J.done ? ' · 완료' : ''}`, x + 7 * u, y + 7 * u, tu, J.done ? '#8fcf7a' : '#c8b88a', 'left', false);
    let tx = x + 7 * u;
    if (kw) { // 키캡: 밝은 놋쇠 칸 + 어두운 글씨
      const ky = Math.round(y + 13 * u), kh = 12 * u;
      g.fillStyle = '#1a110a'; g.fillRect(Math.round(tx), ky, Math.round(kw), kh);
      g.fillStyle = '#f0e0c0'; g.fillRect(Math.round(tx + u), ky + u, Math.round(kw - 2 * u), kh - 3 * u);
      g.fillStyle = '#b89868'; g.fillRect(Math.round(tx + u), ky + kh - 2 * u, Math.round(kw - 2 * u), u);
      g.font = `bold ${9 * tu}px ${FONT}`; g.fillStyle = '#2a1a0e'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(J.key, Math.round(tx + kw / 2), ky + (kh - 2 * u) / 2 + u * 0.5); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      tx += kw + 4 * u;
    }
    this.text(title, tx, y + 19 * u, u, '#f6dfae', 'left', true, true);
    show.forEach((l, i) => this.text(l, x + 7 * u, y + 31 * u + i * 12 * tu, tu, '#c9beb2', 'left', false));
    this.tipRects.push({ x, y, w: tw, h, title: '여정 (J)', color: '#e9b85c', lines: [...lines, J.reward ? `보상: ${J.reward}` : ''].filter(Boolean) });
    if (J.target) this.pendArrow = J.target; // 일거리 판까지 그린 뒤에 (판을 피해 놓으려고)
  },
  // 마을 일거리: 맡은 것마다 한 줄 (할 일 · 진행도) · 다 했으면 초록 「누구에게 알리기」 (2026-12-10 · 다른 게임의 퀘스트 추적 칸처럼)
  drawJobs(w, x, y, right = null) {
    const u = this.u, tu = Math.max(1, u - 1), g = this.g, L = this.jobs; // 맡은 것 모두 (2026-12-14 · 셋까지만 보이던 것)
    g.font = `${11 * tu}px ${FONT}`;
    const tr = (t) => (window.__tr ? window.__tr(t) : t);
    const rows = L.map((j) => ({ a: tr(j.ready ? j.tell : j.title), b: j.ready ? '' : `${j.cur}/${j.n}`, ok: j.ready, tip: j.title, who: j.who }));
    const tw = Math.max(130 * u, ...rows.map((r) => g.measureText(r.a).width + (r.b ? g.measureText(r.b).width + 26 * u : 20 * u)));
    const h = 17 * u + rows.length * 16 * tu;
    if (right != null) x = right - tw;
    this.jobsBottom = y + h; if (right == null) this.leftRight = Math.max(this.leftRight || 0, x + tw);
    this.panel(x, y, tw, h);
    g.fillStyle = rows.some((r) => r.ok) ? '#8fcf7a' : '#c8a060'; g.fillRect(x, y, 2 * u, h);
    this.text('마을 일거리', x + 7 * u, y + 5 * u, tu, '#c8b88a', 'left', false);
    rows.forEach((r, i) => {
      const yy = y + 17 * u + i * 16 * tu; // 일거리끼리 띄운다
      this.text(r.a, x + 7 * u, yy, tu, r.ok ? '#9fe8a0' : '#f0e0c0', 'left', false);
      if (r.b) this.text(r.b, x + tw - 6 * u, yy, tu, '#f0b848', 'right', false);
    });
    this.tipRects.push({ x, y, w: tw, h, title: '마을 일거리 (J)', color: '#c8a060', lines: rows.map((r) => `${r.who} · ${r.tip}${r.b ? ' ' + r.b : ''}`) });
    if (right != null) this.rightCol = { x: Math.min(this.rightCol?.x ?? x, x), bottom: y + h };
  },
  // 화면 밖의 목표를 가리키는 화살표 (화면 안이면 머리 위에 작은 표시)
  edgeArrow(tx, ty, color, label, bounce = true) {
    const g = this.g, u = this.u, W = this.c.width, H = this.c.height, sx = this.sx(tx), sy = this.sy(ty), m = 34 * u;
    const mb = 70 * u; // 아래는 스킬 칸이 있어 더 안쪽에
    const p = this.world?.player;
    const dist = p ? Math.round(Math.hypot(tx - p.x, ty - p.y) / TILE) : 0;
    if (sx > m && sx < W - m && sy > m && sy < H - m) { // 보이는 곳: 위에서 통통 튀는 표시
      if (!bounce || this.world?.objects?.some((o) => questMarkOf(this.world, o) && Math.abs(o.x - tx) < 12 && Math.abs(o.y - ty) < 12)) return; // 머리 위 「!」 「?」가 있으면 아래 화살표는 겹치니 빼다
      const by = sy - 46 * u + Math.sin(performance.now() / 180) * 3 * u;
      g.fillStyle = '#0c0a0b'; g.beginPath(); g.moveTo(sx - 7 * u, by - 2 * u); g.lineTo(sx + 7 * u, by - 2 * u); g.lineTo(sx, by + 8 * u); g.closePath(); g.fill();
      g.fillStyle = color; g.beginPath(); g.moveTo(sx - 5 * u, by - u); g.lineTo(sx + 5 * u, by - u); g.lineTo(sx, by + 6 * u); g.closePath(); g.fill();
      return;
    }
    // 내 캐릭터에서 목표 쪽으로 곧게 뻗어 화면 가장자리에 닿는 자리 · 작은 지도 · 왼쪽 판(체력 · 여정 · 일거리) 위면 안쪽으로 비켜 선다 (2026-12-12 사용자)
    const ox = p ? this.sx(p.x) : W / 2, oy = p ? this.sy(p.y) - 8 * u : H / 2, ang = Math.atan2(sy - oy, sx - ox), ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = 20 * u, x0 = pad, x1 = W - pad, y0 = Math.max(pad, this.arrowTop || 0), y1 = H - mb;
    let k = Math.min(ca > 0 ? (x1 - ox) / ca : ca < 0 ? (x0 - ox) / ca : 1e9, sa > 0 ? (y1 - oy) / sa : sa < 0 ? (y0 - oy) / sa : 1e9);
    const R = this.rightCol, lb = Math.max(this.journeyBottom || 0, this.jobsBottom || 0, this.hpBottom || 0), lr = this.leftRight || 0;
    const onHud = (x, y) => (R && x > R.x - 16 * u && y < R.bottom + 14 * u) || (lb && x < lr + 16 * u && y < lb + 14 * u);
    while (k > 60 * u && onHud(ox + ca * k, oy + sa * k)) k -= 3 * u;
    const ax = ox + ca * k, ay = oy + sa * k;
    g.save(); g.translate(ax, ay); g.rotate(ang);
    g.fillStyle = '#0c0a0b'; g.beginPath(); g.moveTo(14 * u, 0); g.lineTo(-6 * u, -10 * u); g.lineTo(-2 * u, 0); g.lineTo(-6 * u, 10 * u); g.closePath(); g.fill();
    g.fillStyle = color; g.beginPath(); g.moveTo(11 * u, 0); g.lineTo(-4 * u, -7 * u); g.lineTo(-1 * u, 0); g.lineTo(-4 * u, 7 * u); g.closePath(); g.fill();
    g.restore();
    const lx = ax - Math.cos(ang) * 22 * u, ly = ay - Math.sin(ang) * 18 * u;
    const at = `${label ? label + ' · ' : ''}${dist}칸`, an = Math.max(1, u - 1); g.font = `bold ${11 * an}px ${FONT}`; const hw = g.measureText(window.__tr ? window.__tr(at) : at).width / 2 + 6 * u; // 글 폭만큼 안으로 (긴 이름이 화면 밖으로 잘리던 것)
    let tx2 = Math.max(hw, Math.min(W - hw, lx)), ty2 = ly;
    if (lb && tx2 - hw < lr + 4 * u && ty2 < lb + 8 * u) { if (ty2 > (this.journeyBottom || 0)) ty2 = lb + 12 * u; else tx2 = lr + hw + 6 * u; }
    if (R && tx2 + hw > R.x - 4 * u && ty2 < R.bottom + 8 * u) tx2 = R.x - hw - 6 * u;
    this.text(at, tx2, ty2, an, color, 'center', true, true);
  },

  // 시계: 하늘빛 동그라미(해 · 달) + 날짜 · 시각
  drawClock(w) {
    const c = w.clock; if (!c) return;
    const g = this.g, u = this.u, W = this.c.width;
    const mapW = w.mode === 'field' ? (w.map.outdoor ? Math.round(110 * u * 1.3) : Math.round(w.tw * u * 0.75)) + 4 * u : -6 * u;
    const label = `${c.day}일 · ${clockText(c)}`; g.font = `${11 * u}px ${FONT}`;
    const ch = 18 * u, cw = Math.max(110 * u, Math.ceil(g.measureText(window.__tr ? window.__tr(label) : label).width) + 30 * u), x = W - 10 * u - mapW - 6 * u - cw, y = 8 * u;
    this.panel(x, y, cw, ch);
    const [r, gg, b] = skyColor(c.min), dk = darkness(c.min), R = 6 * u, ox = x + 4 * u + R, oy = y + ch / 2;
    g.fillStyle = `rgb(${Math.min(255, r * 0.55 + 40) | 0},${Math.min(255, gg * 0.62 + 50) | 0},${Math.min(255, b * 0.8 + 50) | 0})`;
    g.beginPath(); g.arc(ox, oy, R, 0, Math.PI * 2); g.fill();
    const h = c.min / 60, sunUp = h >= 5.5 && h < 19.5;
    // 해 · 달이 하늘을 가로지른다 (왼쪽에서 떠서 오른쪽으로 진다)
    const k = sunUp ? (h - 5.5) / 14 : ((h + 24 - 19.5) % 24) / 10, ang = Math.PI + k * Math.PI;
    const bx = ox + Math.cos(ang) * R * 0.62, byy = oy + 1 * u + Math.sin(ang) * R * 0.62;
    g.save(); g.beginPath(); g.arc(ox, oy, R, 0, Math.PI * 2); g.clip();
    if (sunUp) { g.fillStyle = '#ffe070'; g.beginPath(); g.arc(bx, byy, 2.2 * u, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff6c0'; g.fillRect(bx - u, byy - u, u, u); }
    else { g.fillStyle = '#f0f0ff'; g.beginPath(); g.arc(bx, byy, 2 * u, 0, Math.PI * 2); g.fill(); g.fillStyle = `rgb(${Math.min(255, r * 0.55 + 40) | 0},${Math.min(255, gg * 0.62 + 50) | 0},${Math.min(255, b * 0.8 + 50) | 0})`; g.beginPath(); g.arc(bx + u, byy - 0.6 * u, 1.7 * u, 0, Math.PI * 2); g.fill(); if (dk > 0.6) { g.fillStyle = '#ffffff'; g.fillRect(ox - 3 * u, oy - 3 * u, u, u); g.fillRect(ox + 2 * u, oy - 4 * u, u, u); } }
    g.fillStyle = '#3a5a2a'; g.fillRect(ox - R, oy + 2 * u, R * 2, R); // 땅
    g.restore();
    g.strokeStyle = '#0c0a0b'; g.lineWidth = u; g.beginPath(); g.arc(ox, oy, R, 0, Math.PI * 2); g.stroke();
    this.text(label, x + 8 * u + R * 2 + (cw - 8 * u - R * 2) / 2, oy, u, dk > 0.6 ? '#c8d0ff' : '#f6dfae', 'center');
  },

  // 스킬바: 대시 + 장착 스킬 4칸 (화면 아래 가운데)
  drawSkillBar(w) {
    const g = this.g, p = w.player, d = w.d, u = this.u, v = Math.max(2, u), W = this.c.width, H = this.c.height;
    const box = 20 * v, gap = 12 * v;
    const sk4 = (w.b.skills || []).filter((x) => x !== 'weapon'); while (sk4.length < 4) sk4.push(null); // Q · E · R · F 자리는 늘 그대로 (빈 각인 칸은 빈 칸)
    const slots = [...sk4.slice(0, 4), 'weapon'];
    const keys = [...['KeyQ', 'KeyE', 'KeyR', 'KeyF'].map((k) => keyLabel(keyFor(k))), { en: 'RMB', ru: 'ПКМ', es: 'Clic D', zh: '右键' }[window.__lang] || '우클릭']; // 키 바꾸기를 따른다
    const n = slots.length + 1;
    const total = n * box + (n - 1) * gap;
    // 데스크톱: 체력 · 자원 글자(왼쪽 아래 약 210) 오른쪽에. 좁은 창이라 거기에 다 들어가지 않으면 가운데 · 체력 덩어리 위로 올린다
    const leftMin = 8 * u + box + gap, narrow = leftMin + total > W - 8 * u;
    const x0 = Math.round(narrow ? Math.max(8 * u + box + gap, (W - total) / 2) : Math.max((W - total) / 2, leftMin));
    const y0 = narrow ? Math.round((this.hudFrameTop ?? H) - box - 16 * v) : H - box - 20 * v; // (이름 두 줄 자리) 모바일: 오른쪽 작은 지도 아래 (체력 · 저장 안내와 겹치지 않게)
    // 모바일: 이름 · 비용은 터치 버튼에 있으니 여기 작은 칸은 재사용 시간만 (작은 칸 아래 이름이 잘리고 비용이 그림을 덮던 것)
    if (this.guideRects) this.guideRects.skills = { x: x0, y: y0, w: total, h: box + 12 * v };
    // 칸 하나 = 그려 둔 조각 하나: 재사용 시계 · 글 · 색이 바뀔 때만 다시 그린다
    const kq = (k) => (k >= 1 ? 1 : Math.floor(k * 80) / 80), remS = (r) => (r > 0.05 ? (r >= 3 ? String(Math.ceil(r)) : r.toFixed(1)) : ''), pad = 8 * v;
    const piece = (id, x, sig, draw) => this.hudPiece('sk' + id, `${u}|${box}|${sig}`, x - pad, y0 - 4 * v, box + pad * 2, box + 24 * v, draw);
    // 대시
    const dashMax = d.dashCd * (1 - d.cdr), dashK = kq(p.dashCharges > 0 ? 1 : Math.min(1, 1 - p.dashRecharge / dashMax)), dashR = p.dashCharges > 0 ? 0 : p.dashRecharge, dashL = keyLabel(keyFor('Space'));
    piece('dash', x0, `${dashK}|${remS(dashR)}|${dashL}`, () => this.cooldownBox(x0, y0, box, dashK, dashL, '', null, dashR));
    // 음식 (H) · 물약 (Z): 없어도 칸은 늘 보인다 (흐린 그림) · 없는데 누르면 칸이 흔들린다 (2026-12-12 사용자) · 둘은 회복 대기시간을 함께 쓴다
    const bag = w.life?.bag || {}, cdK = kq(p.potionCd > 0 ? 1 - p.potionCd / 8 /* POTION_CD */ : 1), potS = p.potionCd > 0 ? remS(p.potionCd) || '-' : '';
    const shakeX = (id) => { const t0 = this.slotShake?.[id]; if (t0 == null) return 0; const a = (performance.now() - t0) / 1000; return a < 0.4 ? Math.sin(a * 55) * 3 * u * (1 - a / 0.4) : 0; };
    const ico = (id, x, n, dy = 0, noN = false) => { const g = this.g;
      g.imageSmoothingEnabled = false; const ic = iconCanvas(id), s2 = Math.max(1, Math.floor((box - 8 * u) / 16));
      if (!n) g.globalAlpha = 0.35; else if (p.potionCd > 0) g.globalAlpha = 0.3; // 대기 중: 남은 초가 보이게
      g.drawImage(ic, Math.round(x + (box - 16 * s2) / 2), Math.round(y0 + (box - 16 * s2) / 2 + dy), 16 * s2, 16 * s2);
      g.globalAlpha = 1;
      if (n && !noN) this.text(String(n), x + box - 3 * v, y0 + box - 5 * v, Math.max(1, u - 1), '#ffffff', 'right');
    };
    const keyTag = (code, x) => this.text(String(keyLabel(keyFor(code))).slice(0, 2), x + 4 * v, y0 + 5 * v, Math.max(1, u - 1), '#f6dfae', 'left', true, true);
    {
      const foods = Object.keys(bag).filter((k) => bag[k] > 0 && eatInfo(k));
      const qf = w.life?.quickFood && bag[w.life.quickFood] > 0 ? w.life.quickFood : foods.sort((a, b) => (eatInfo(b).heal || 0) - (eatInfo(a).heal || 0))[0];
      const n = qf ? bag[qf] : 0, qx = Math.round(x0 - box - gap + shakeX('food'));
      piece('food', qx, `${qf}|${n}|${n ? cdK : 1}|${potS}|${keyLabel(keyFor('KeyH'))}`, () => {
      this.cooldownBox(qx, y0, box, n ? cdK : 1, '', '', null, n ? p.potionCd : 0);
      ico(qf || 'berry', qx, n); keyTag('KeyH', qx);
      this.text('음식', qx + box / 2, y0 + box + 7 * v, Math.max(1, u - 1), '#dcd2c6', 'center'); });
    }
    {
      const pots = ['potion1', 'potion2', 'potion3'].filter((id) => bag[id] > 0), cnt = pots.reduce((a, id) => a + bag[id], 0);
      const px2 = Math.round(x0 + n * (box + gap) + shakeX('potion'));
      piece('pot', px2, `${pots[0]}|${cnt ? 1 : 0}|${cnt ? cdK : 1}|${potS}|${keyLabel(keyFor('KeyZ'))}`, () => {
      this.cooldownBox(px2, y0, box, cnt ? cdK : 1, '', '', null, cnt ? p.potionCd : 0);
      ico(pots[0] || 'potion1', px2, cnt, 0, true); /* 남은 개수는 안 쓴다: 시계와 겹친다 (2026-12-13 사용자) */ keyTag('KeyZ', px2);
      this.text('물약', px2 + box / 2, y0 + box + 7 * v, Math.max(1, u - 1), '#dcd2c6', 'center'); });
    }
    slots.forEach((id, i) => {
      const x = x0 + (i + 1) * (box + gap);
      if (id === 'weapon') {
        const RA = R_ATK[rFam(w.b)], k = kq(RA && p.skillCd > 0 ? 1 - p.skillCd / p.skillMax : 1), nm = RA?.name || WCAT_NAME[w.b.wcat] || '무기';
        piece(i, x, `w|${k}|${RA ? remS(p.skillCd) : ''}|${keys[i]}|${nm}|${RA ? 1 : 0}`, () => { const g = this.g;
        this.cooldownBox(x, y0, box, k, keys[i], '', null, RA ? p.skillCd : 0);
        if (!RA) { g.fillStyle = 'rgba(8,6,10,0.62)'; g.fillRect(x + u, y0 + u, box - 2 * u, box - 2 * u); } // 우클릭이 없는 무기: 빈 칸
        this.fitLines(nm, box * 1.3, Math.max(1, u - 1)).forEach((ln, li) => this.text(ln, x + box / 2, y0 + box + 7 * v + li * 8 * v, Math.max(1, u - 1), '#dcd2c6', 'center')); });
        return;
      }
      if (!id) { // 빈 칸: 각인이 없으면 스킬도 없다 (아무것도 채우지 않는다)
        piece(i, x, `-|${keys[i]}`, () => { const g = this.g;
        this.cooldownBox(x, y0, box, 1, keys[i], '', null, 0);
        g.fillStyle = 'rgba(8,6,10,0.62)'; g.fillRect(x + u, y0 + u, box - 2 * u, box - 2 * u); });
        return;
      }
      const sk = SKILLS[id];
      const cd = p.cds[id] || 0, max = p.cdMax?.[id] || sk.cd;
      const k = kq(cd > 0 ? 1 - cd / max : 1);
      const need = sk.costAll ? sk.costAll.min : gradeCost(sk, w.skillTier(id)) * (w.d.costMul || 1);
      const lack = need > p.res;
      const noFit = handFit(sk, w.b).fit <= 0; // 든 무기(보조무기 포함)로는 할 수 없는 동작
      piece(i, x, `${id}|${k}|${remS(cd)}|${keys[i]}|${need}|${lack ? 1 : 0}|${noFit ? 1 : 0}|${sk.name}`, () => { const g = this.g;
      this.cooldownBox(x, y0, box, k, keys[i], '', ROLE_COLOR[sk.role], cd, sk);
      if (noFit) { g.fillStyle = 'rgba(10,8,8,0.72)'; g.fillRect(x + u, y0 + u, box - 2 * u, box - 2 * u); }
      else if (lack && k >= 1) { g.fillStyle = 'rgba(40,0,0,0.4)'; g.fillRect(x + u, y0 + u, box - 2 * u, box - 2 * u); }
      this.fitLines(sk.name, box * 1.3, Math.max(1, u - 1)).forEach((ln, li) => this.text(ln, x + box / 2, y0 + box + 7 * v + li * 8 * v, Math.max(1, u - 1), noFit ? '#6a625a' : lack ? '#e88a78' : '#dcd2c6', 'center')); // 한 줄 · 작은 글씨 (이웃 칸과 겹치지 않게)
      if (need && !(cd > 0.05)) this.text(String(need), x + box - 2 * v, y0 + box - 5 * v, Math.max(1, u - 1), lack ? '#e88a78' : RACES[w.b.race].res.color, 'right'); }); // 자원 비용은 오른쪽 아래 (왼쪽 위 키 글자와 붙어 「Q15」로 읽히던 것) · 재사용 중엔 그 자리에 남은 초
    });
    // 시전바
    if (p.castT > 0) {
      const cw = 90 * v, cx = W / 2 - cw / 2, cy = y0 - 18 * v;
      this.panel(cx, cy, cw, 7 * v);
      g.fillStyle = '#7aa8ff'; g.fillRect(cx + u, cy + u, (cw - 2 * u) * (1 - p.castT / p.castMax), 5 * u);
      this.text(`${p.castSkill?.def.name || ''} 시전 중`, W / 2, cy - 6 * v, u, '#c8d8ff', 'center');
    }
  },

  // 스킬 칸 그림: 역할마다 7×7 도트 그림 (Dead Cells처럼 칸만 봐도 무슨 기술인지), 색은 원소 · 역할 색
  skillGlyph(x, y, s, sk) {
    const G = ROLE_GLYPH[sk.role] || ROLE_GLYPH['공격'], g = this.g, px = Math.max(1, Math.floor(s / 11)), ox = Math.round(x + (s - 7 * px) / 2), oy = Math.round(y + (s - 7 * px) / 2) - px;
    const col = ELEM[sk.elem]?.color || ROLE_COLOR[sk.role] || '#ede4d8';
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (G[r][c] !== '.') { g.fillStyle = '#0c0a0b'; g.fillRect(ox + c * px + px, oy + r * px + px, px, px); }
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) { const ch = G[r][c]; if (ch === '.') continue; g.fillStyle = ch === '#' ? col : '#ffffff'; g.fillRect(ox + c * px, oy + r * px, px, px); }
  },
  // 스킬 칸: 기다리는 동안은 어둡게 덮고 남은 초를 크게, 다 차면 금빛 테두리
  cooldownBox(x, y, s, k, key, label, border, rem = 0, sk = null) {
    const g = this.g, u = this.u;
    this.slotBox(x, y, s, s);
    if (sk) this.skillGlyph(x, y, s, sk);
    if (border) { g.fillStyle = border; g.fillRect(x, y + s - 2 * u, s, 2 * u); }
    if (k < 1) {
      g.fillStyle = 'rgba(0,0,0,0.74)';
      g.beginPath(); g.moveTo(x + s / 2, y + s / 2);
      g.arc(x + s / 2, y + s / 2, s * 0.7, -Math.PI / 2 + k * Math.PI * 2, Math.PI * 1.5); g.closePath();
      g.save(); g.beginPath(); g.rect(x + u, y + u, s - 2 * u, s - 2 * u); g.clip();
      g.beginPath(); g.moveTo(x + s / 2, y + s / 2); g.arc(x + s / 2, y + s / 2, s, -Math.PI / 2 + k * Math.PI * 2, Math.PI * 1.5); g.closePath(); g.fill();
      g.restore();
      if (rem > 0.05) { // 남은 시간: 칸 가운데 크게, 키 이름은 왼쪽 위에 작게
        if (sk) { g.save(); g.globalAlpha = 0.4; this.skillGlyph(x, y, s, sk); g.restore(); } // 재사용 중에도 그림이 흐리게 보이게
        g.fillStyle = 'rgba(8,6,12,0.7)'; g.fillRect(x + u, y + s - 10 * u, s - 2 * u, 9 * u);
        this.text(rem >= 3 ? String(Math.ceil(rem)) : rem.toFixed(1), x + s / 2, y + s - 5 * u, Math.max(1, u - 1), '#ffffff', 'center', true, true); // 남은 시간은 칸 아래쪽에 작게 (그림을 가리지 않게)
        this.text(key, x + 3 * u, y + 5 * u, Math.max(1, u - 1), '#a89a8f', 'left', true, true);
        return;
      }
    } else {
      g.fillStyle = '#f0b848'; g.fillRect(x + u, y + u, s - 2 * u, u); // 쓸 수 있다: 위에 놋쇠 줄 (시안 2번)
    }
    if (sk) this.text(key, x + 3 * u, y + 5 * u, Math.max(1, u - 1), k >= 1 ? '#f6dfae' : '#8c8079', 'left', true, true); // 그림이 있으면 키는 왼쪽 위에 작게
    else this.text(key, x + s / 2, y + s / 2, key.length > 1 ? Math.max(1, u - 1) || 1 : u, k >= 1 ? '#f6dfae' : '#8c8079', 'center', true, true);
  },

  drawMinimap(w) {
    const g = this.g, u = this.u, W = this.c.width;
    let s = u * 0.75, mw = Math.round(w.tw * s), mh = Math.round(w.th * s), ox = 0, oy = 0;
    if (w.map.outdoor) { // 넓은 세계: 나를 가운데 둔 64×48칸 창
      const vw = 64, vh = 48; s = Math.min(u * 1.6, (W * 0.16) / vw); mw = Math.round(vw * s); mh = Math.round(vh * s); // 나 둘레만 크게 (예전 110×80칸은 대부분이 안 가 본 까만 칸이었다)
      ox = Math.max(0, Math.min(w.tw - vw, Math.floor(w.player.x / TILE) - vw / 2)); oy = Math.max(0, Math.min(w.th - vh, Math.floor(w.player.y / TILE) - vh / 2));
    }
    const mx = W - mw - 10 * u, my = 10 * u;
    if (this.guideRects) this.guideRects.minimap = { x: mx - 2 * u, y: my - 2 * u, w: mw + 4 * u, h: mh + 4 * u };
    this.panel(mx - 2 * u, my - 2 * u, mw + 4 * u, mh + 4 * u);
    g.fillStyle = '#0c1422'; g.fillRect(mx, my, mw, mh); // 안 가 본 곳: 큰 지도와 같은 밤바다 + 옅은 눈금
    if (w.map.outdoor) { g.fillStyle = 'rgba(120,150,190,0.08)'; for (let x = (8 - ox % 8) % 8; x < mw / s; x += 8) g.fillRect(Math.round(mx + x * s), my, 1, mh); for (let y = (8 - oy % 8) % 8; y < mh / s; y += 8) g.fillRect(mx, Math.round(my + y * s), mw, 1); }
    g.imageSmoothingEnabled = false;
    if (w.map.outdoor) g.drawImage(this.mini, ox, oy, mw / s, mh / s, mx, my, mw, mh); else g.drawImage(this.mini, mx, my, mw, mh);
    if (w.locks?.regions.size && w.map.regions) g.drawImage(this.sealCanvas(w), ox, oy, mw / s, mh / s, mx, my, mw, mh); // 해방되지 않은 지역
    const dot = (x, y, c, r = 1.5) => { const tx = x / TILE - ox, ty = y / TILE - oy; if (tx < 0 || ty < 0 || tx * s > mw || ty * s > mh) return; g.fillStyle = c; g.fillRect(Math.round(mx + tx * s - r * u), Math.round(my + ty * s - r * u), r * 2 * u, r * 2 * u); };
    const seen = (x, y) => w.explored[Math.floor(y / TILE) * w.tw + Math.floor(x / TILE)];
    let NO = w.objects; // 넓은 세계: 작은 지도 둘레의 물건만 (0.4초마다 다시 고른다 · 장면마다 천 개를 훑지 않게)
    if (w.map.outdoor && NO.length > 160) { const M = this._mmo; if (M && M.w === w && w.t >= M.t && w.t < M.t + 0.4) NO = M.L; else { const vw = mw / s, vh = mh / s; NO = NO.filter((o) => { const tx = o.x / TILE - ox, ty = o.y / TILE - oy; return tx > -14 && ty > -14 && tx < vw + 14 && ty < vh + 14; }); this._mmo = { w, t: w.t, L: NO }; } }
    for (const o of NO) {
      { const tx = o.x / TILE - ox, ty = o.y / TILE - oy; if (tx < 0 || ty < 0 || tx * s > mw || ty * s > mh) continue; } // 작은 지도 밖은 바로 넘긴다
      if (o.kind === 'questThing') { if (Math.floor(w.t * 3) % 2 === 0) dot(o.x, o.y, '#ffe040', 2.2); continue; }
      if (questMarkOf(w, o)) { dot(o.x, o.y, '#ffd040', 2); continue; } // 「!」 「?」가 있는 사람 (가 보지 않은 곳이어도)
      if (!seen(o.x, o.y)) continue;
      if (o.kind === 'portal') dot(o.x, o.y, o.color, 2);
      else if (o.kind === 'chest' && !o.opened && o.spotted) dot(o.x, o.y, o.rich ? '#d8a8ff' : '#e9b85c'); // 상자는 내 눈으로 본 것만 지도에
      else if (o.kind === 'lore' && !o.opened) dot(o.x, o.y, '#8ad8ff');
      else if (o.kind === 'camp') dot(o.x, o.y, '#ffa040', 2);
      else if (o.kind === 'merchant') dot(o.x, o.y, '#8fcf7a', 2);
      else if (o.kind === 'shrine' && !o.opened) dot(o.x, o.y, '#c9a8ff');
      else if (o.kind === 'stairs') dot(o.x, o.y, '#ff6040', 2);
      else if (o.kind === 'journal' && !o.read) dot(o.x, o.y, '#f0e0b0', 2);
      else if (o.kind === 'npc') dot(o.x, o.y, '#8fcf7a', 2);
      else if (o.kind === 'barrier' && !o.opened) dot(o.x, o.y, '#d07a4a', 1.5);
      else if (o.kind === 'sanctum') dot(o.x, o.y, SANCTUMS[o.race]?.color || '#fff', 2.2);
      else if (o.kind === 'waypoint') dot(o.x, o.y, o.active ? '#8ad8ff' : '#6a6478', o.active ? 2 : 1.4);
      else if (o.kind === 'entrance') dot(o.x, o.y, '#e8dcc0', 1.8);
      else if (o.kind === 'relic' && !o.opened) dot(o.x, o.y, SANCTUMS[o.race]?.color || '#fff', 1.4);
    }
    for (const e of w.enemies) if ((e.def.elite || e.champion) && seen(e.x, e.y)) dot(e.x, e.y, '#ff4040', 2);
    if (Math.floor(w.t * 4) % 2 === 0) dot(w.player.x, w.player.y, '#ffffff', 1.5);
    this.minimapBottom = my + mh;
    this.rightCol = { x: mx - 2 * u, bottom: my + mh + 30 * u };
    if (w.climb) { this.hudRightBottom = my + mh + 8 * this.u; for (const o of w.objects) if (o.kind === 'climbDoor') dot(o.x, o.y, CLIMB_REWARDS[o.next]?.color || '#fff', 2); else if (o.kind === 'climbReward' && !o.opened) dot(o.x, o.y, '#f6dfae', 2.2); return; } // 탑 등반: 아래 글은 등반 HUD 가 그린다
    if (!this.pctT || this.pctT < w.t) { this.pctT = w.t + 0.5; this.pctV = Math.round(w.exploredPct() * 100); }
    // 정보띠: 미니맵 바로 아래 한 상자에 시계 · 골드 / 지역 · 탐험 (따로 떠 있던 글자를 모은다)
    const tu2 = Math.max(1, u - 1), lh = Math.max(10 * u, 13 * tu2), stripH = lh * 2 + 4 * u, r1 = 2 * u + lh / 2, c = w.clock; // 줄 간격은 글씨 크기에 맞춘다 (u=1 휴대폰에서 두 줄이 겹치던 것)
    // 정보띠 폭: 작은 지도(좁은 화면 · 작은 방)보다 글이 길면 왼쪽으로 늘린다 (시계와 골드가 겹치던 것)
    const wallet0 = this.walletGold ?? 0, carry0 = w.loot?.gold || 0, goldS = `◆ ${wallet0}${carry0 ? ` +${carry0}` : ''}`, zoneS = `${w.zone.name}${w.depth ? ` 지하 ${w.depth + 1}층` : ''} · 탐험 ${this.pctV}%`, clockS = c ? `${c.day}일 · ${clockText(c)}` : '';
    g.font = `${11 * tu2}px ${FONT}`; const cw0 = g.measureText(clockS).width + 12 * u; g.font = `bold ${11 * tu2}px ${FONT}`; const gw0 = g.measureText(goldS).width; g.font = `${11 * tu2}px ${FONT}`; const zw0 = g.measureText(zoneS).width;
    const sw = Math.ceil(Math.max(mw + 4 * u, cw0 + gw0 + 10 * u, zw0 + 10 * u)), sx0 = mx + mw + 2 * u - sw, sy0 = my + mh + 4 * u;
    this.panel(sx0, sy0, sw, stripH);
    this.rightCol = { x: Math.min(mx - 2 * u, sx0), bottom: sy0 + stripH };
    this.miniStripBottom = sy0 + stripH;
    if (c) { const dk = darkness(c.min); this.text(`${c.day}일 · ${clockText(c)}`, sx0 + 5 * u, sy0 + r1, tu2, dk > 0.6 ? '#c8d0ff' : '#f6dfae', 'left', false); }
    this.text(goldS, sx0 + sw - 5 * u, sy0 + r1, tu2, '#e9b85c', 'right', false, true); // 가진 골드 (+ 주웠지만 아직 맡기지 않은 골드)
    this.text(zoneS, sx0 + 5 * u, sy0 + r1 + lh, tu2, '#c9beb2', 'left', false);
    let y = sy0 + stripH + 10 * u;
    if (w.loot.banked?.gold) { this.text(`야영지에 맡긴 골드 ◆ ${w.loot.banked.gold}`, mx + mw, y, tu2, '#ffd88a', 'right'); y += 12 * u; }
    for (const [id, n] of Object.entries(w.loot.echoes)) {
      this.text(`◇ ${ECHOES[id].name} ${n}`, mx + mw, y, tu2, ECHOES[id].color, 'right');
      y += 12 * u;
    }
    if (w.goalNeeds?.length) {
      y += 20 * u;
      this.text('★ 목표 잔향', mx + mw, y, u, '#e9b85c', 'right');
      for (const gn of w.goalNeeds) {
        y += 14 * u;
        const got = Math.min(gn.need, gn.have + (w.loot.echoes[gn.id] || 0));
        this.text(`${ECHOES[gn.id].name} ${got}/${gn.need}`, mx + mw, y, Math.max(1, u - 1), got >= gn.need ? '#93d47f' : ECHOES[gn.id].color, 'right');
      }
    }
    const obj = w.zone.id === 'cave' && !w.depth ? storyObjective(w.story) : null;
    if (obj) {
      y += 20 * u;
      this.text('★ 이야기', mx + mw, y, u, '#f0e0b0', 'right');
      for (const line of obj) { y += 14 * u; this.text(line, mx + mw, y, Math.max(1, u - 1), '#e8dcc0', 'right'); }
    }
    this.hudRightBottom = y + 8 * u;
    this.miniStripBottom = Math.max(this.miniStripBottom, y - 4 * u);
  },

  // 큰 지도: 가 본 곳만 보이고, 성지 · 입구 · 마을 · 탑 · 내 위치를 표시
  drawBigMap(w) {
    const g = this.g, W = this.c.width, H = this.c.height, u = this.u;
    g.fillStyle = 'rgba(6,5,10,0.95)'; g.fillRect(0, 0, W, H);
    const s = Math.min((W - 40 * u) / w.tw, (H - 80 * u) / w.th), mw = w.tw * s, mh = w.th * s, mx = (W - mw) / 2, my = (H - mh) / 2 + 10 * u;
    // 가 보지 않은 곳: 짙은 밤바다 + 옅은 눈금
    g.fillStyle = '#0c1422'; g.fillRect(mx, my, mw, mh);
    g.fillStyle = 'rgba(120,150,190,0.07)';
    for (let x = 40; x < w.tw; x += 40) g.fillRect(Math.round(mx + x * s), my, 1, mh);
    for (let y = 40; y < w.th; y += 40) g.fillRect(mx, Math.round(my + y * s), mw, 1);
    g.imageSmoothingEnabled = false;
    g.drawImage(this.mini, mx, my, mw, mh);
    this.bigMapRect = { mx, my, s }; // 그림자 이동: 지도에서 누른 자리
    const labels = []; // 이름표는 모아 두었다가 겹치지 않게 놓는다
    const lab = (text, x, y, color, sub = null, subColor = null) => labels.push({ text, x, y, color, sub, subColor });
    if (w.locks?.regions.size && w.map.regions) { // 해방되지 않은 지역: 안개 + 「이름 · 탑 N층」 한 줄
      g.drawImage(this.sealCanvas(w), mx, my, mw, mh);
      BIOME_LIST.forEach((b, i) => { const L = w.locks.regions.get(i); if (L) lab(`${b.name} · 잠김`, mx + b.x * s, my + b.y * s, '#c8b0ff', L.text.replace('을 쓰러뜨리면 열린다', '').replace('의 주인', ''), '#9a88c8'); });
    }
    g.strokeStyle = 'rgba(232,220,192,0.6)'; g.lineWidth = 2; g.strokeRect(mx - 2, my - 2, mw + 4, mh + 4);
    // 가 본 지역의 이름
    for (const b of BIOME_LIST) if (b.id !== 'tower' && w.explored[b.y * w.tw + b.x]) lab(b.name, mx + b.x * s, my + b.y * s, 'rgba(255,244,214,0.9)', b.lv ? `Lv ${b.lv[0]}~${b.lv[1]}` : null, 'rgba(255,214,150,0.8)');
    const seen = (x, y) => w.explored[Math.floor(y / TILE) * w.tw + Math.floor(x / TILE)];
    const P = (x, y) => [mx + (x / TILE) * s, my + (y / TILE) * s];
    const marks = []; // 「!」 「?」가 있는 사람: 다른 표시 위에 노란 점
    for (const o of w.objects) {
      const qm = questMarkOf(w, o); if (qm) marks.push([o, qm]);
      if (!seen(o.x, o.y)) continue;
      const [px, py] = P(o.x, o.y);
      if (o.kind === 'sanctum') { g.fillStyle = SANCTUMS[o.race]?.color || '#fff'; g.beginPath(); g.arc(px, py, 4 * u, 0, Math.PI * 2); g.fill(); lab(SANCTUMS[o.race]?.name || '', px, py - 9 * u, '#ffffff'); }
      else if (o.kind === 'entrance') { g.fillStyle = '#e8dcc0'; g.fillRect(px - 2 * u, py - 2 * u, 4 * u, 4 * u); }
      else if (o.kind === 'waypoint') { g.fillStyle = '#0d0b10'; g.fillRect(px - 3 * u, py - 4 * u, 6 * u, 7 * u); g.fillStyle = o.active ? '#8ad8ff' : '#6a6478'; g.fillRect(px - 2 * u, py - 3 * u, 4 * u, 5 * u); if (o.active) { g.fillStyle = '#e8faff'; g.fillRect(px - u, py - 2 * u, 2 * u, 2 * u); } }
      else if (o.kind === 'rest') lab('바람결 마을', px, py - 10 * u, '#ffd76a');
      else if (o.kind === 'towerDoor') lab('각인의 탑', px, py - 26 * u, '#9ff0d8');
      else if (o.kind === 'raidAltar') lab('레이드', px, py - 26 * u, '#ff9aa8');
    }
    { // 자리 찾기: 제자리 → 아래 · 위로 한 줄씩 비켜 보고, 지도 밖으로는 나가지 않는다
      const n = Math.max(1, u - 1), lh = 13 * n, placed = [];
      g.font = `${11 * n}px ${FONT}`;
      for (const L of labels) {
        const tw = Math.max(g.measureText(L.text).width, L.sub ? g.measureText(L.sub).width : 0) + 8 * n, th = (L.sub ? 2 : 1) * lh + 2 * n;
        let best = null;
        for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
          const cy = Math.min(my + mh - th / 2, Math.max(my + th / 2, L.y + k * lh * 0.9)), cx = Math.min(mx + mw - tw / 2, Math.max(mx + tw / 2, L.x));
          const r = { x0: cx - tw / 2, x1: cx + tw / 2, y0: cy - th / 2, y1: cy + th / 2 };
          if (!placed.some((q) => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0)) { best = r; break; }
          best ||= r;
        }
        placed.push(best);
        g.fillStyle = 'rgba(8,6,14,0.62)'; g.fillRect(Math.round(best.x0), Math.round(best.y0), Math.round(best.x1 - best.x0), Math.round(best.y1 - best.y0));
        const cx = (best.x0 + best.x1) / 2;
        this.text(L.text, cx, best.y0 + lh / 2 + n, n, L.color, 'center');
        if (L.sub) this.text(L.sub, cx, best.y0 + lh * 1.5 + n, n, L.subColor, 'center');
      }
    }
    for (const [o] of marks) { const [px, py] = P(o.x, o.y); g.fillStyle = '#ffd040'; g.beginPath(); g.arc(px, py, 3 * u, 0, Math.PI * 2); g.fill(); }
    const [ppx, ppy] = P(w.player.x, w.player.y);
    if (Math.floor(w.t * 3) % 2 === 0) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ppx, ppy, 3.5 * u, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#1a1410'; g.stroke(); }
    this.text('M · 지도 닫기', W / 2, my + mh + 16 * u, u, '#d8d0e8', 'center');
    this.text(`탐험 ${Math.round(w.exploredPct() * 100)}%`, W / 2, my - 14 * u, u, '#e8dcc0', 'center');
  },

  // 왼쪽 알림 (도감 단계 · 이야기 물건)
  drawNotes(dt) {
    const u = this.u, H = this.c.height, g = this.g;
    let y = H - 92 * u; // 체력바 위 (화면 가운데 · 싸우는 자리를 가리지 않게)
    g.font = `${11 * u}px ${FONT}`;
    for (let i = this.notes.length - 1; i >= 0; i--) {
      const n = this.notes[i]; n.t -= dt;
      const a = Math.max(0, Math.min(1, n.t)), tw = g.measureText(n.text).width;
      g.globalAlpha = a * 0.6; g.fillStyle = '#0c0a0b'; g.fillRect(6 * u, Math.round(y - 7 * u), Math.round(tw + 12 * u), 14 * u);
      g.fillStyle = n.color; g.globalAlpha = a; g.fillRect(6 * u, Math.round(y - 7 * u), Math.max(1, u), 14 * u); // 왼쪽 색 줄
      this.text(n.text, 12 * u, y, u, n.color, 'left', true);
      y -= 16 * u;
    }
    this.g.globalAlpha = 1;
    this.notes = this.notes.filter((n) => n.t > 0);
  },
};
