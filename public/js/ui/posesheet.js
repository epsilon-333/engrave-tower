// 동작 점검용 (체험실 · 시험): 무기 하나의 좌클릭 콤보 · 우클릭 동작을 정해진 시각마다 한 장씩 그려 한 판에 늘어놓는다
// 게임과 같은 그림(renderer.heldFighter)을 쓰고 시간을 직접 정해서 매번 같은 그림이 나온다
import { ITEMS, weaponCat } from '../data/items.js';
import { RACE_ART } from '../data/art.js';
import { sprite, frames } from '../render/assets.js';
import { WCOMBO, comboFam } from '../data/wcombo.js';
import { R_ATK, rFam } from '../sim/rattack.js';

export function poseSheet(renderer, { weapon = 'bareHands', race = 'orc', mode = 'L', n = 10, px = 4, dir = 1, aim = 0 } = {}) {
  const it = ITEMS[weapon], wpn = it.weapon, CW = 44, CH = 40;
  const b = { weapon: wpn, wcat: weaponCat(it), weaponId: weapon, weaponItem: it };
  const fam = comboFam({ weaponItem: it, weapon: wpn, wcat: weaponCat(it) }), CB = fam && WCOMBO[fam];
  const art = RACE_ART[race];
  // 줄 = 동작 하나 (좌클릭은 콤보 칸마다 · 우클릭은 한 줄)
  const rows = [];
  if (mode === 'L') {
    const period = Math.max(0.32, Math.min(0.9, 1 / (wpn.speed || 1.6)));
    const cnt = CB ? CB.list.length : fam ? 1 : 3;
    for (let i = 0; i < cnt; i++) { const mv = CB?.list[i], dur = mv ? Math.max(CB.min, period) * mv.t : period; rows.push({ kind: 'swing', mv, dur, i }); }
  } else {
    const F = rFam(b), R = R_ATK[F];
    if (R.pose) rows.push({ kind: 'swing', mv: { m: R.pose[0], hit: R.pose[2] }, dur: R.pose[1], i: 0, r: true });
    else if (F === 'hammer') rows.push({ kind: 'swing', mv: { m: 'down', hit: 0.55 }, dur: 0.55, i: 0, r: true });
    else if (F === 'flail') rows.push({ kind: 'swing', mv: { m: 'whirl', hit: 0.5 }, dur: 0.4, i: 0, r: true });
    else if (F === 'shield') rows.push({ kind: 'block', dur: 0.5 });
    else rows.push({ kind: 'motion', mo: R.mo[0], dur: R.mo[1] });
  }
  if (mode === 'L') { const F = rFam(b); if (F === 'hammer') rows.splice(0, rows.length, { kind: 'swing', mv: { m: 'down', hit: 0.75 }, dur: 0.6, i: 0, r: true }); if (F === 'flail') rows.splice(0, rows.length, { kind: 'swing', mv: { m: 'whirl', hit: 0.5 }, dur: 0.45, i: 0, r: true }); if (F === 'shield') rows.splice(0, rows.length, { kind: 'swing', dur: 0.25, i: 0 }); }
  const lo = document.createElement('canvas'); lo.width = CW * n; lo.height = CH * rows.length;
  const lg = lo.getContext('2d'); lg.fillStyle = '#9a9a8a'; lg.fillRect(0, 0, lo.width, lo.height);
  const fl = frames(art.base, 'idle') || [], name = fl[0], img = sprite(name, art.tint || '', false, dir < 0);
  const keep = { g: renderer.g, parts: renderer.parts.length, fx: renderer.fx.length };
  rows.forEach((r, ri) => {
    for (let j = 0; j < n; j++) {
      const k = j / (n - 1), t = r.dur * k;
      const e = { id: -78 - j, x: j * CW + CW / 2 - 4, y: ri * CH + CH - 8, dir, moving: false, raceLook: race, hitFlash: 0,
        held: { id: weapon, kind: null, toward: 0, swingT: 0, swingMax: 0, swingAng: aim, swingDir: r.i % 2 ? -1 : 1, aim: false, dash: false, motion: null } };
      if (r.kind === 'block') e.held.rBlock = { t0: 0 };
      if (r.kind === 'swing') Object.assign(e.held, { rMove: r.r ? r.mv : null, swingMax: r.dur, swingT: Math.max(0.0001, r.dur - t), cmbFam: fam, cmbN: r.i, cmbDur: r.dur, swingMove: r.mv?.m || null, boxN: [0, 2, 4][r.i] ?? 0 });
      else if (r.kind === 'motion') e.held.motion = { kind: r.mo, t, dur: r.dur, ang: aim, dir, lock: true };
      lg.fillStyle = '#7a7a6a'; lg.fillRect(j * CW, ri * CH + CH - 8, CW - 1, 1);
      renderer.g = lg;
      try { renderer.heldFighter({ t: 1 + t, map: {}, projs: [], f: new Set() }, e, img, name, 1); } catch (err) { console.error(err); }
    }
  });
  renderer.g = keep.g; renderer.parts.length = keep.parts; renderer.fx.length = keep.fx;
  const out = document.createElement('canvas'); out.width = lo.width * px; out.height = lo.height * px;
  const og = out.getContext('2d'); og.imageSmoothingEnabled = false; og.drawImage(lo, 0, 0, out.width, out.height);
  return out.toDataURL();
}
