// 장비 창 가운데: 지금 든 무기로 걷고 · 평타를 치고 · 무기 능력(우클릭)을 쓰는 내 캐릭터
// 렌더러의 heldFighter(스승 · 용병과 같은 그림: 종족 그림 + 무기 동작)를 작은 그림판에 빌려 그린다
import { ITEMS, WEAPON_SKILLS, weaponCat } from '../data/items.js';
import { RACE_ART } from '../data/art.js';
import { SKILLS } from '../data/skills.js';
import { sprite, frames } from '../render/assets.js';
import { WEAPON_MOTION } from '../sim/skillrun.js';
import { MOTION_DUR } from '../sim/world.js';
import { WCOMBO, comboFam } from '../data/wcombo.js';
import { DUMMIES } from '../data/monsters.js';

const PX = 4; // 한 도트 = 화면 4칸 (그림판 288×208 → 72×52)
let live = null;

// 0~2.4초 걷기 · 2.4~4.6 평타 세 번 · 4.6~6.4 무기 능력 · 6.4~7.4 숨 고르기
const T_WALK = 2.4, T_ATK = 2.2, T_SK = 1.8, T_REST = 1.0, LOOP = T_WALK + T_ATK + T_SK + T_REST;

export function mountGearPreview(root, renderer, s) {
  if (live) { cancelAnimationFrame(live.raf); live = null; }
  const cv = root.querySelector('canvas.gp-cv'), cap = root.querySelector('.gp-cap');
  if (!cv || !renderer) return;
  const wid = s.gear.weapon || 'bareHands', it = ITEMS[wid]; if (!it?.weapon) return;
  const W = cv.width / PX, H = cv.height / PX;
  const lo = document.createElement('canvas'); lo.width = W; lo.height = H;
  const lg = lo.getContext('2d'), g = cv.getContext('2d');
  const art = RACE_ART[s.race] || RACE_ART.knight;
  const wpn = it.weapon, wsk = SKILLS[wpn.skill]?.weaponSkill ? SKILLS[wpn.skill] : null;
  const skName = wsk?.name || WEAPON_SKILLS[wpn.skill]?.name || '무기 능력';
  const WM = WEAPON_MOTION[wpn.skill] || (wsk?.mo ? [wsk.mo, MOTION_DUR[wsk.mo] || 0.4] : ['spin', 0.38]);
  const fam = comboFam({ weaponItem: it, weapon: wpn, wcat: weaponCat(it) }), CB = fam && WCOMBO[fam];
  const e = { id: -77, x: W / 2, y: H - 9, dir: 1, moving: false, raceLook: s.race, hitFlash: 0,
    held: { id: wid, kind: null, toward: 0, swingT: 0, swingMax: 0, swingAng: 0, swingDir: 1, aim: false, dash: false, motion: null } };
  const fw = { t: 0, map: {}, projs: [], f: new Set() };
  const dummy = { x: W - 16, y: H - 11, def: DUMMIES.dummy, hitFlash: 0, wobble: 0 };
  const ranged = wpn.kind === 'proj', reach = Math.max(16, Math.min(24, (wpn.range || 30) * 0.55 + 6));
  const sparks = []; let hitN = -1, skHit = false, prevT = 0;
  const hit = (x, y, big) => { dummy.hitFlash = 0.1; dummy.wobble = big ? 0.35 : 0.2; for (let i = 0; i < (big ? 9 : 5); i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6; sparks.push({ x, y, vx: Math.cos(a) * (18 + Math.random() * 26), vy: Math.sin(a) * (18 + Math.random() * 26), t: 0.3, c: Math.random() < 0.4 ? '#fff0b0' : '#f0b848' }); } };
  const period = Math.max(0.32, Math.min(0.9, 1 / (wpn.speed || 1.6)));
  let t0 = performance.now(), lastSwing = -1, lastCap = '';
  const tick = (now) => {
    if (!cv.isConnected) { live = null; return; }
    const t = ((now - t0) / 1000) % LOOP; fw.t = now / 1000;
    const H_ = e.held;
    let label;
    if (t < T_WALK) { // 걷기: 왼쪽 → 오른쪽 → 되돌아
      const k = t / T_WALK, x = -14 + Math.sin(k * Math.PI * 2) * 12;
      e.dir = Math.cos(k * Math.PI * 2) >= 0 ? 1 : -1; e.x = W / 2 + x; e.moving = true;
      H_.swingT = 0; H_.motion = null; H_.toward = e.dir > 0 ? 0 : Math.PI; label = '걷기'; lastSwing = -1;
    } else if (t < T_WALK + T_ATK) { // 평타 세 번 (무기마다 콤보 동작)
      e.moving = false; e.dir = 1; e.x = ranged ? 16 : dummy.x - reach; H_.toward = 0; H_.motion = null;
      const k = t - T_WALK, n = Math.min(2, Math.floor(k / (T_ATK / 3))), into = k - n * (T_ATK / 3);
      const mv = CB ? CB.list[n % CB.list.length] : null, dur = mv ? Math.min(T_ATK / 3, Math.max(CB.min, period) * mv.t) : Math.min(T_ATK / 3, period);
      if (n !== lastSwing) { lastSwing = n; H_.swingDir = n % 2 ? -1 : 1; H_.cmbN = n % (CB ? CB.list.length : 3); H_.boxN = [0, 2, 4][n]; }
      if (hitN !== n && into >= dur * (mv?.hit ?? 0.55)) { hitN = n; hit(dummy.x - 2, dummy.y - 8, n === 2); }
      H_.swingMax = dur; H_.swingT = Math.max(0, dur - into); H_.swingAng = 0; H_.cmbFam = fam; H_.cmbDur = dur; H_.swingMove = mv?.m || null;
      label = '평타 (좌클릭)';
    } else if (t < T_WALK + T_ATK + T_SK) { // 무기 능력 (우클릭)
      e.moving = false; e.dir = 1; H_.swingT = 0;
      const k = t - T_WALK - T_ATK, dur = WM[1];
      if (!H_.motion || H_.motion.kind !== WM[0] || k < 0.05) H_.motion = { kind: WM[0], t: 0, dur, ang: 0, dir: 1, lock: true };
      H_.motion.t = Math.min(dur, k);
      if (k < 0.05) { skHit = false; e.x = ranged ? 16 : dummy.x - reach - (WM[0] === 'thrust' || WM[0] === 'dash' ? 16 : 0); }
      if ((WM[0] === 'thrust' || WM[0] === 'dash') && k < dur) e.x = Math.min(dummy.x - reach, e.x + 70 * (t - prevT)); // 돌진: 앞으로 달려든다
      if (!skHit && k >= dur * 0.55) { skHit = true; hit(dummy.x - 2, dummy.y - 8, true); }
      label = `${skName} (우클릭)`;
    } else { e.moving = false; H_.motion = null; H_.swingT = 0; label = ''; hitN = -1; }
    const dt = Math.max(0, Math.min(0.05, t - prevT)); prevT = t;
    dummy.hitFlash = Math.max(0, dummy.hitFlash - dt); dummy.wobble = Math.max(0, dummy.wobble - dt);
    // 그리기: 1배 그림판에 → 4배로
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, W, H);
    lg.fillStyle = '#3c2e20'; lg.fillRect(0, H - 8, W, 8); lg.fillStyle = '#4c3a28'; for (let x = (-(fw.t * 0) | 0) % 6; x < W; x += 6) lg.fillRect(x, H - 8, 3, 1); // 바닥 널
    lg.fillStyle = 'rgba(0,0,0,0.3)'; lg.fillRect(Math.round(e.x - 5), H - 9, 10, 2);
    const moving = e.moving, fl = frames(art.base, moving ? 'run' : 'idle') || [], name = fl[Math.floor(fw.t * (moving ? 11 : 6)) % Math.max(1, fl.length)];
    const img = name && sprite(name, art.tint || '', false, e.dir < 0);
    const keep = { g: renderer.g, parts: renderer.parts.length, fx: renderer.fx.length };
    renderer.g = lg;
    try { renderer.drawDummy(fw, dummy); } catch (err) { if (!window.__gpErr) { window.__gpErr = 1; console.error("gear preview dummy", err); } }
    try { if (img) renderer.heldFighter(fw, e, img, name, 1); } catch { /* 그림 하나가 실패해도 창은 그대로 */ }
    for (let i = sparks.length - 1; i >= 0; i--) { const q = sparks[i]; q.t -= dt; if (q.t <= 0) { sparks.splice(i, 1); continue; } q.vy += 120 * dt; q.x += q.vx * dt; q.y += q.vy * dt; lg.fillStyle = q.c; lg.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); } // 맞는 순간 불티 (1도트)
    renderer.g = keep.g; renderer.parts.length = Math.min(renderer.parts.length, keep.parts); renderer.fx.length = Math.min(renderer.fx.length, keep.fx); // 미리보기의 불티는 세계에 남기지 않는다
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(lo, 0, 0, cv.width, cv.height);
    if (cap && label !== lastCap) { cap.textContent = label; lastCap = label; }
    live.raf = requestAnimationFrame(tick);
  };
  live = { raf: requestAnimationFrame(tick) };
}
