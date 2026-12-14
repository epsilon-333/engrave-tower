// 장비 창 가운데: 지금 든 무기로 앞으로 걸어가 허수아비에게 평타 세 번 · 무기 능력을 쉬지 않고 되풀이하는 내 캐릭터
// 렌더러의 heldFighter(스승 · 용병과 같은 그림: 종족 그림 + 무기 동작)를 작은 그림판에 빌려 그린다
import { ITEMS, weaponCat } from '../data/items.js';
import { RACE_ART } from '../data/art.js';
import { SKILLS } from '../data/skills.js';
import { sprite, frames } from '../render/assets.js';
import { WEAPON_MOTION } from '../sim/skillrun.js';
import { MOTION_DUR } from '../sim/world.js';
import { WCOMBO, comboFam } from '../data/wcombo.js';
import { rAtkOf } from '../sim/rattack.js';
import { DUMMIES } from '../data/monsters.js';

const PX = 4; // 한 도트 = 화면 4칸 (그림판 288×208 → 72×52)
let live = null;

const V = 34; // 걷는 속도 (도트/초) · 바닥과 허수아비가 흘러가서 한 방향으로만 걷는다

export function mountGearPreview(root, renderer, s) {
  const cv0 = root.querySelector('canvas.gp-cv');
  const wid = s.gear.weapon || 'bareHands', it = ITEMS[wid];
  // 창을 다시 그려도 같은 무기 · 같은 종족이면 동작을 처음부터 다시 하지 않고 이어서 그린다 (2026-12-14 사용자: 끊기지 않게)
  if (live && cv0 && live.key === wid + s.race) { live.cv = cv0; live.paint?.(); return; } // 새 그림판에 바로 마지막 장면을 그려 빈 틈이 없게
  if (live) { cancelAnimationFrame(live.raf); live = null; }
  let cv = cv0;
  if (!cv || !renderer) return;
  if (!it?.weapon) return;
  const W = cv.width / PX, H = cv.height / PX;
  const lo = document.createElement('canvas'); lo.width = W; lo.height = H;
  const lg = lo.getContext('2d');
  const art = RACE_ART[s.race] || RACE_ART.knight;
  const wpn = it.weapon, wsk = SKILLS[wpn.skill]?.weaponSkill ? SKILLS[wpn.skill] : null;
  const WM = WEAPON_MOTION[wpn.skill] || (wsk?.mo ? [wsk.mo, MOTION_DUR[wsk.mo] || 0.4] : ['spin', 0.38]);
  const hasR = !!rAtkOf(it);
  const fam = comboFam({ weaponItem: it, weapon: wpn, wcat: weaponCat(it) }), CB = fam && WCOMBO[fam];
  const e = { id: -77, x: W / 2, y: H - 9, dir: 1, moving: false, raceLook: s.race, hitFlash: 0,
    held: { id: wid, kind: null, toward: 0, swingT: 0, swingMax: 0, swingAng: 0, swingDir: 1, aim: false, dash: false, motion: null } };
  const fw = { t: 0, map: {}, projs: [], f: new Set() };
  let dummy = { x: W - 16, y: H - 11, def: DUMMIES.dummy, hitFlash: 0, wobble: 0 }, old = null; // old: 다 친 허수아비 (걸어가며 왼쪽으로 흘러 나간다)
  const nextDummy = () => { old = dummy; dummy = { x: Math.max(W + 10, old.x + 40), y: H - 11, def: DUMMIES.dummy, hitFlash: 0, wobble: 0 }; fresh = true; };
  const ranged = wpn.kind === 'proj', reach = Math.max(16, Math.min(24, (wpn.range || 30) * 0.55 + 6));
  const sparks = []; let hitN = -1, skHit = false;
  const hit = (x, y, big) => { dummy.hitFlash = 0.1; dummy.wobble = big ? 0.35 : 0.2; for (let i = 0; i < (big ? 9 : 5); i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6; sparks.push({ x, y, vx: Math.cos(a) * (18 + Math.random() * 26), vy: Math.sin(a) * (18 + Math.random() * 26), t: 0.3, c: Math.random() < 0.4 ? '#fff0b0' : '#f0b848' }); } };
  const period = Math.max(0.32, Math.min(0.9, 1 / (wpn.speed || 1.6)));
  let last = performance.now(), ph = 'walk', pt = 0, scroll = 0, n = 0, lastN = -1, fresh = true;
  e.x = ranged ? 14 : 22; dummy.x = W + 10;
  const stopX = ranged ? W - 16 : e.x + reach;
  const H_ = e.held;
  const paint = () => { const g = (live?.cv || cv).getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(lo, 0, 0, cv.width, cv.height); };
  const tick = (now) => {
    if (live?.cv && live.cv !== cv) cv = live.cv;
    if (!cv.isConnected) { // 창을 다시 그리는 사이 잠깐 떨어진 그림판: 바로 멈추지 않고 기다린다 (다시 붙으면 이어서)
      if ((live.goneT ??= now) && now - live.goneT > 1500) { if (live?.cv === cv) live = null; return; }
      last = now; live.raf = requestAnimationFrame(tick); return;
    }
    live.goneT = null;
    const g = cv.getContext('2d');
    const dt = Math.min(0.05, (now - last) / 1000); last = now; fw.t = now / 1000; pt += dt;
    if (ph === 'walk') { // 허수아비를 향해 걸어간다
      e.moving = true; H_.swingT = 0; H_.motion = null;
      const d = V * dt; scroll += d; dummy.x -= d; if (old) { old.x -= d; if (old.x < -12) old = null; }
      if (fresh && dummy.x <= stopX) { dummy.x = stopX; fresh = false; ph = 'atk'; pt = 0; n = 0; hitN = -1; lastN = -1; }
    }
    if (ph === 'atk') { // 평타 세 번 (무기마다 콤보 동작) · 쉬지 않고 이어서
      e.moving = false; H_.toward = 0; H_.motion = null;
      const mv = CB ? CB.list[n % CB.list.length] : null, dur = mv ? Math.max(CB.min, period) * mv.t : period;
      if (lastN !== n) { lastN = n; H_.swingDir = n % 2 ? -1 : 1; H_.cmbN = n % (CB ? CB.list.length : 3); H_.boxN = [0, 2, 4][n]; }
      if (hitN !== n && pt >= dur * (mv?.hit ?? 0.55)) { hitN = n; hit(dummy.x - 2, dummy.y - 8, n === 2); }
      H_.swingMax = dur; H_.swingT = Math.max(0, dur - pt); H_.swingAng = 0; H_.cmbFam = fam; H_.cmbDur = dur; H_.swingMove = mv?.m || null;
      if (pt >= dur) { pt = 0; n++; if (n >= 3) { if (hasR) { ph = 'sk'; skHit = false; } else { ph = 'walk'; pt = 0; nextDummy(); } } }
    }
    if (ph === 'sk') { // 무기 능력 (우클릭)
      e.moving = false; H_.swingT = 0; const dur = WM[1];
      if (!H_.motion) H_.motion = { kind: WM[0], t: 0, dur, ang: 0, dir: 1, lock: true };
      H_.motion.t = Math.min(dur, pt);
      if (!skHit && pt >= dur * 0.55) { skHit = true; hit(dummy.x - 2, dummy.y - 8, true); }
      if (pt >= dur + 0.12) { H_.motion = null; ph = 'walk'; pt = 0; nextDummy(); } // 다 친 허수아비는 흘러 나가고 다음 허수아비가 오른쪽에서 이어서 들어온다
    }
    e.dir = 1;
    for (const q of [dummy, old]) if (q) { q.hitFlash = Math.max(0, q.hitFlash - dt); q.wobble = Math.max(0, q.wobble - dt); }
    // 그리기: 1배 그림판에 → 4배로
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, W, H);
    lg.fillStyle = '#3c2e20'; lg.fillRect(0, H - 8, W, 8); lg.fillStyle = '#4c3a28'; for (let x = -(Math.floor(scroll) % 6); x < W; x += 6) lg.fillRect(x, H - 8, 3, 1); // 바닥 널
    lg.fillStyle = 'rgba(0,0,0,0.3)'; lg.fillRect(Math.round(e.x - 5), H - 9, 10, 2);
    const moving = e.moving, fl = frames(art.base, moving ? 'run' : 'idle') || [], name = fl[Math.floor(fw.t * (moving ? 11 : 6)) % Math.max(1, fl.length)];
    const img = name && sprite(name, art.tint || '', false, e.dir < 0);
    const keep = { g: renderer.g, parts: renderer.parts.length, fx: renderer.fx.length };
    renderer.g = lg;
    try { if (old) renderer.drawDummy(fw, old); renderer.drawDummy(fw, dummy); } catch (err) { if (!window.__gpErr) { window.__gpErr = 1; console.error("gear preview dummy", err); } }
    try { if (img) renderer.heldFighter(fw, e, img, name, 1); } catch { /* 그림 하나가 실패해도 창은 그대로 */ }
    for (let i = sparks.length - 1; i >= 0; i--) { const q = sparks[i]; q.t -= dt; if (q.t <= 0) { sparks.splice(i, 1); continue; } q.vy += 120 * dt; q.x += q.vx * dt; q.y += q.vy * dt; lg.fillStyle = q.c; lg.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); } // 맞는 순간 불티 (1도트)
    renderer.g = keep.g; renderer.parts.length = Math.min(renderer.parts.length, keep.parts); renderer.fx.length = Math.min(renderer.fx.length, keep.fx); // 미리보기의 불티는 세계에 남기지 않는다
    paint();
    live.raf = requestAnimationFrame(tick);
  };
  live = { raf: requestAnimationFrame(tick), key: wid + s.race, cv, paint };
}
