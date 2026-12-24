// 장면 목록: 보스 장면은 층 · 종족 · 무기 · 핵 넷 · 보스가 쓸 기술 차례
const SL = ['head', 'arm', 'heart', 'leg'];
// 알림 글 · 여정 칸은 감춘다 (전투와 상관없는 글)
const QUIET = () => { const w = window.__game.world, R = window.__game.renderer; w.canWalk = (x, y) => !w.blocked(x, y, 9) && !(w.climb && w.f > 50); R.note = () => {}; R.notes = []; Object.defineProperty(R, 'journey', { get: () => null, set() {}, configurable: true }); let b = null; Object.defineProperty(R, 'banner', { get: () => b, set(v) { b = v && /완료|발견|새 |열렸|배웠|업적|칭호/.test((v.text || '') + (v.sub || '')) ? null : v; }, configurable: true }); };
const setupBoss = async (a) => {
  const L = window.__lab; L.build({ race: a.race, level: a.lv || Math.min(100, a.f + 12), coreLv: 5, weapon: a.w, off: a.off || null, slots: Object.fromEntries(a.e.map((id, i) => [['head', 'arm', 'heart', 'leg'][i], id])) }); L.tower(a.f);
};
const readyBoss = (a) => {
  window.__quiet();
  const w = window.__game.world, e = w.climb.boss, p = w.player; if (!e) return; if (a.ph) { e.bphase = e.raidPhase = a.ph; } w.bossTransform = () => {}; // 단계는 장면이 정한다
  e.maxHp *= a.hpK || 40; e.hp = e.maxHp * (a.hp || 0.8);
  e.x += a.ox || 0; e.y += a.oy || 0; p.x = e.x - (a.dx ?? 105); p.y = e.y + (a.dy ?? 45); window.__tame = e; e.mv = null; e.mvCd = 0.6; e.state = 'chase'; window.__cue = a.mv.slice(); window.__own = e.def.ownKit; window.__calm = a.calm; window.__home = { x: e.x, y: e.y, r: a.leash ?? 60 }; window.__camK = a.cam ?? 0.6; window.__keep = a.keep; window.__lastMv = null; window.__fx = null;
};
const eachBoss = (t) => { if (window.__calm) window.__game.renderer.hurtFlash = 0; //
  // 정한 때가 되면 그 기술을 시작한다 (하던 기술이 끝난 뒤에)
  const w = window.__game.world, e = w.climb?.boss, c = window.__cue; if (e) { e._fc = (e._fc || 0) - 1; if (e.hitFlash > 0) { if (e._fc > 0) e.hitFlash = 0; else e._fc = 26; } } // 하얀 번쩍임이 쉬지 않고 겹쳐 보스가 안 보이는 것만 막는다
  if (e) { const p = w.player, H = window.__home, d = Math.hypot(e.x - H.x, e.y - H.y); if (!e.mv && d > H.r) { e.x += (H.x - e.x) / d * 1.6; e.y += (H.y - e.y) / d * 1.6; } // 방 가운데에서 싸운다 · 카메라는 나와 보스의 사이
    const k = window.__camK, tx = p.x + (e.x - p.x) * k, ty = p.y + (e.y - 22 - p.y) * k, f = (window.__fx ||= { x: tx, y: ty }); f.x += (tx - f.x) * 0.05; f.y += (ty - f.y) * 0.05; window.__game.renderer.camFocus = { x: f.x, y: f.y, t: 1 }; }
  if (e && window.__keep) { const L = window.__lastMv; if (L && !e.mv && !L.done) e.mv = L; window.__lastMv = e.mv; } // 이 장면의 기술은 기절로 끊기지 않는다
  if (e) { e.hp = Math.max(e.hp, e.maxHp * 0.12); e.stunT = 0; for (const k of ['stun', 'frozen', 'fear', 'root', 'chill']) if (e.st?.[k]) e.st[k] = 0; }
  if (!e || e.dead || !c?.length) return; const own = window.__own;
  if (t >= c[0][0] && !(e.stunT > 0)) { if (e.mv && t < c[0][0] + 0.9 && !c[0][2]) return; e.kGone = false; if (e.st) e.st.stun = e.st.frozen = 0; const [, k] = c.shift(); e.mv = null; e.kGone = false; try { w[own + 'Timers']?.(e); w[own + 'Start'](e, w.player, k); } catch (x) { console.error('cue ' + k + ' ' + x.message); } } else if (!e.mv) e.mvCd = Math.max(e.mvCd || 0, 0.2);
};
const boss = (secs, arg, bot, more = {}) => ({ secs, arg, setup: setupBoss, ready: readyBoss, each: eachBoss, load: 3500, warm: 2, zoom: 5, hud: 'boss', bot, ...more });
const WIZ = ['m_riftGuard', 'eLightningChain', 'eElemSurge', 'm_dragonGuard'], ELF = ['m_forestArcher', 'm_boneArcher', 'eSkyPiercer', 'eSpiritArrow'], KNI = ['stormHeart', 'eSwordWave', 'eBladeStorm', 'm_fallenKnight'], ORC = ['eGreatAxe', 'eEarthSplitter', 'eTomahawkRain', 'rageFang'];
const UND = ['m_skeleton', 'eDeathNova', 'eLichLord', 'eSoulDrain'], ASN = ['eThousandCuts', 'goblinThrow', 'm_wraithLord', 'eVenomBurst'], DRA = ['chainEmber', 'eInfernoDive', 'riftShard', 'm_lavaLizard'], DIN = ['m_labyrinthLord', 'm_ghoul', 'm_rockThrower', 'm_swampQueen'];

// 바깥 세계 걷기: 한 곳에서 걸어가는 모습
const setupWorld = async (a) => { window.__lab.build({ race: a.race, level: 45, coreLv: 4, weapon: a.w || null, slots: {} }); };
const readyWorld = (a) => { window.__quiet(); if (a.min != null) window.__game.world.clock.min = a.min; const w = window.__game.world, p = w.player; p.x = a.x; p.y = a.y; if (w.canWalk && !w.canWalk(p.x, p.y)) { for (let r = 16; r < 400; r += 16) for (let k = 0; k < 16; k++) { const x = a.x + Math.cos(k * 0.4) * r, y = a.y + Math.sin(k * 0.4) * r; if (w.canWalk(x, y)) { p.x = x; p.y = y; r = 999; break; } } } window.__game.renderer.banner = null; };
const walk = (secs, arg, path, more = {}) => ({ secs, arg, setup: setupWorld, ready: readyWorld, load: 4000, warm: 1.5, bot: { path }, ...more });
// 종족 · 스킬 자랑: 탑의 한 층에 몬스터를 몰아 놓고 정한 때에 스킬을 쓴다
const setupFloor = async (a) => { const L = window.__lab; L.build({ race: a.race, level: Math.min(100, a.f + 16), coreLv: a.st || 5, weapon: a.w, off: a.off || null, slots: Object.fromEntries(a.e.map((id, i) => [['head', 'arm', 'heart', 'leg'][i], id])) }); if (a.mercs) L.mercTower(a.f, a.mercs); else L.tower(a.f); };
const readyFloor = (a) => {
  window.__quiet();
  const w = window.__game.world, p = w.player, ids = [...new Set(w.enemies.filter((e) => !e.def.boss).map((e) => e.defId))]; { let b = null, bd = 1e9; const cx = w.tw * 8 + (a.at?.[0] || 0), cy = w.th * 8 + (a.at?.[1] || 0); for (let y = 40; y < w.th * 16; y += 16) for (let x = 40; x < w.tw * 16; x += 16) { let open = 0; for (let k = 0; k < 12; k++) if (!w.blocked(x + Math.cos(k * 0.524) * 80, y + Math.sin(k * 0.524) * 70, 9)) open++; const d = Math.hypot(x - cx, y - cy) + (12 - open) * 60; if (!w.blocked(x, y, 12) && d < bd) { bd = d; b = [x, y]; } } if (b) { p.x = b[0]; p.y = b[1]; for (const m of w.allies) { m.x = p.x - 20 - Math.random() * 30; m.y = p.y + (Math.random() - 0.5) * 60; } } }
  window.__line = !!a.line; window.__off = a.off2 ?? 78;
  const n = a.n ?? 9, L = a.ids || (ids.length > 2 ? ids : w.zone.pool); w.enemies.length = 0;
  for (let i = 0; i < n; i++) { const g = a.ring ? (i / n) * 6.283 : ((i * 0.618) % 1 - 0.5) * 1.5, r = a.ring ? 62 + (i % 3) * 20 : 90 + (i % 4) * 26, x = p.x + Math.cos(g) * r, y = p.y + Math.sin(g) * r * 0.8; if (w.blocked(x, y, 10)) continue; const e = w.makeEnemy(L[i % L.length], x, y, { noAffix: true }); if (e) { e.state = 'chase'; e.hp = e.maxHp *= a.hpK || 1; if (a.line) { e.x = p.x + 100 + (i >> 1) * 26; e.y = p.y + (i % 2 ? 9 : -9); e.speedMul = 0.0001; e.atkCd = e.shotCd = e.windCd = 99; e.trait = null; e.lineT = 1; } w.enemies.push(e); } }
  window.__cast = (a.cast || []).slice();
};
const eachFloor = (t) => { const w = window.__game.world, c = window.__cast; if (window.__line) window.__game.renderer.camFocus = { x: w.player.x + window.__off, y: w.player.y - 8, t: 1 }; if (window.__line) for (let i = w.enemies.length; i--;) if (!w.enemies[i].lineT) w.enemies.splice(i, 1); w.player.res = 999; w.player.hp = Math.max(w.player.hp, w.d.maxHp * 0.5); if (c?.length && t >= c[0][0]) { const s = c.shift()[1]; w.player.cds = {}; const old = window.__bot; let n = 6; window.__bot = (i, q) => { old?.(i, q); i['s' + s] = true; i.attack = false; if (!--n) window.__bot = old; }; } };
const floor = (secs, arg, bot, more = {}) => ({ secs, arg, setup: setupFloor, ready: readyFloor, each: eachFloor, load: 3000, warm: 0.3, zoom: 5, hud: 'none', bot: { skills: [9], every: 9999, ...bot }, ...more });

// 낚시 · 농사: 봇이 박자에 맞춰 당기고 · 밭은 빠르게 자란다
const setupLife = async (a) => { window.__lab.build({ race: a.race, level: 30, coreLv: 1, weapon: a.w || null, slots: {} }); };
const readyFish = (a) => { window.__quiet(); const G = window.__game, w = G.world, p = w.player; w.clock.min = a.min; w.life.bag.worm = 5; w.life.tools.rod = 4; w.enemies.length = 0; p.x = a.x; p.y = a.y; let b = null, bd = 1e9; const wet = (x, y) => { const c = w.tiles[(y >> 4) * w.tw + (x >> 4)]; return c === a.deep[0] || c === a.deep[1]; };
  for (let r = 0; r < 500; r += 8) for (let k = 0; k < 24; k++) { const x = a.x + Math.cos(k * 0.262) * r, y = a.y + Math.sin(k * 0.262) * r; if (w.blocked(x, y, 7) || wet(x, y) || r >= bd) continue; if ([18, 34, 50, 66, 90].every((d) => wet(x + d, y))) { bd = r; b = [x, y]; } } if (b) { p.x = b[0]; p.y = b[1]; } window.__fishAt = b; };
const goFish = (a) => { let k = 0; window.__bot = (inp, w) => { const p = w.player, f = p.fish; k++; inp.moveX = inp.moveY = 0; inp.interact = false; inp.attack = false; inp.aimX = p.x + 60; inp.aimY = p.y; if (!f) { if (k === 6) inp.interact = true; return; } if (f.phase === 'cast') f.wait = 0.8; if (f.phase === 'bite') { f.catch = a.fish; if (f.t > 0.35) inp.interact = true; } if (f.phase === 'rhythm') { if (!f._cut) { f._cut = 1; const c = f.chart; c.notes.length = Math.min(c.notes.length, 7); c.end = c.notes.at(-1).t + c.spb; } const n = f.chart.notes.find((q) => !q.hit); if (n && f.t >= n.t - 0.017) inp.interact = true; } }; };
const readyFarm = (a) => { window.__quiet(); const w = window.__game.world, p = w.player, F = w.farmRect, farm = w.life.farm; w.clock.min = a.min; w.enemies.length = 0; w.life.tools.can = 3; w.life.tools.hoe = 3; for (const k in farm) delete farm[k]; const C = ['turnip', 'carrot', 'strawberry', 'wheat', 'pumpkin', 'starflower', 'potato']; for (let y = F.y0 + 1; y <= F.y1 - 1; y++) for (let x = F.x0 + 1; x <= F.x1 - 1; x++) if ((y - F.y0) % 4 !== 0) farm[`${x},${y}`] = { crop: C[(y - F.y0 - 1) % 7], stage: 0, wateredAt: Date.now() }; p.x = (F.x0 + 1) * 16 + 8; p.y = (F.y0 + 4) * 16 + 8; window.__F = F; window.__fs = 0; };
const goFarm = (a) => { let k = 0, wait = 0; window.__bot = (inp, w) => { const p = w.player; k++; inp.moveX = inp.moveY = 0; inp.interact = false; inp.aimX = p.x + 6; inp.aimY = p.y - 40; if (k < a.wait * 60) return; if (p.gather) return; if (wait-- > 0) { inp.moveX = 1; inp.aimX = p.x + 40; return; } inp.interact = true; wait = 7; }; };
const eachFarm = (t) => { const w = window.__game.world, s = Math.floor(t / 0.334); if (s > window.__fs) { window.__fs = s; for (const [k, pl] of Object.entries(w.life.farm)) { if (!pl.crop || pl._done) continue; const n = window.__crops[pl.crop].stages; if (pl.stage < n) { pl.stage++; pl.wateredAt = pl.stage < n ? Date.now() : null; const [x, y] = k.split(',').map(Number); if ((x + y + s) % 3 === 0) w.emit({ t: 'farmPlant', x: x * 16 + 8, y: y * 16 + 8, crop: pl.crop }); } if (pl.stage >= n) pl._done = 1; } } };
const FZ_CSS = '.fzhide{display:none!important} section.fz+section.fz{opacity:0!important} section.fz:first-of-type{position:fixed!important;left:50%;top:40%;width:330px;margin:0!important;transform:translate(-50%,-50%) scale(4.5);z-index:5} section.fz:first-of-type h3,section.fz .fz-go{display:none!important} section.fz .fz-line{flex-wrap:wrap;justify-content:center;gap:8px} section.fz .fz-name{width:100%;text-align:center;min-height:20px}';
// 핵 합치기: 같은 핵 둘을 올리고 합친다 (lv → lv+1) · 창만 크게
const fuse = (lv, secs) => ({ secs, dom: true, warm: 0.4, arg: { lv, id: 'm_forestArcher' }, css: FZ_CSS,
  setup: (a) => { window.__lab.build({ race: 'elf', level: 40, coreLv: 1, weapon: 'phoenixBow', slots: { head: a.id } }); const s = window.__lab.save; for (const k in s.coreBag) s.coreBag[k] = [0, 1, 0, 0, 0, 0]; const b = (s.coreBag[a.id] = [0, 0, 0, 0, 0, 0]); b[a.lv] = 2; s.coreLv[a.id] = a.lv; },
  ready: () => { window.__quiet(); window.__lab.bench(); (window.__hideFz = () => { let k = document.querySelector('section.fz').parentElement; while (k && k !== document.body) { for (const s of k.parentElement.children) if (s !== k && s.tagName !== 'CANVAS' && !s.querySelector('canvas') && !/SCRIPT|STYLE|LINK/.test(s.tagName)) s.classList.add('fzhide'); k = k.parentElement; } })(); window.__an = new Map(); },
  go: (a) => { window.__acts = [[0.15, '.fz-cell'], [0.4, '.fz-cell'], [0.75, '[data-act=fuseGo]']]; },
  each: (t) => { const A = window.__acts; while (A?.length && A[0][0] <= t) document.querySelector(A.shift()[1])?.click(); window.__hideFz(); for (const x of document.getAnimations()) { if (!window.__an.has(x)) window.__an.set(x, t); x.pause(); x.currentTime = (t - window.__an.get(x)) * 1000; } } });
// 보스 싸움 그대로: 정한 기술 없이 저 스스로 고른다 · 10초마다 다음 단계 · 나는 가까이 → 멀리 → 가운데를 오간다 (node tools/bossfight/watch.mjs 가 쓴다 · 2026-12-24)
const eachFight = (t) => { const G = window.__game, w = G.world, e = w.climb?.boss, p = w.player; if (!e) return; p.hp = w.d.maxHp; if (w.voidZone) p.buffs.skyWalk ||= { t: 1e9, max: 1e9, mods: {} }; /* 봇이 구름 밑으로 떨어지지 않게 */ e.hp = Math.max(e.hp, e.maxHp * 0.2); e.bphase = window.__ph0 ?? Math.min(2, Math.floor(t / 10)); window.__rg = [44, 44, 150, 95, 44, 190, 60][Math.floor(t / 2.4) % 7]; const tx = p.x + (e.x - p.x) * 0.5, ty = p.y + (e.y - 22 - p.y) * 0.5, f = (window.__fx ||= { x: tx, y: ty }); f.x += (tx - f.x) * 0.05; f.y += (ty - f.y) * 0.05; G.renderer.camFocus = { x: f.x, y: f.y, t: 1 }; };
export const PRE = QUIET.toString();
export const CLIPS = {
  // 보스
  sea: boss(9, { f: 80, race: 'elf', w: 'phoenixBow', e: ELF, mv: [[0.1, 'maw'], [3.4, 'kraken'], [6, 'part']] }, { range: 110 }),
  eclipse: boss(12, { f: 100, race: 'knight', w: 'vowLong', e: KNI, ph: 2, hp: 0.3, mv: [[0.1, 'corona'], [3, 'slash'], [5, 'fall']] }, { range: 70 }),
  eclipseF: boss(9, { f: 100, race: 'dragon', w: 'dragonSpearT', e: DRA, ph: 2, hp: 0.3, cam: 0.45, keep: 1, mv: [[0.1, 'fall']] }, { range: 105, skills: [9], every: 9999 }),
  pharaoh: boss(10, { f: 90, race: 'wizard', w: 'starfallOrb', e: WIZ, ph: 1, mv: [[0.1, 'pyra'], [3, 'boat'], [7, 'obel']] }, { range: 105 }),
  dragon: boss(12, { f: 75, race: 'dragon', w: 'dragonSpearT', e: DRA, ph: 2, mv: [[0.1, 'sky'], [5, 'dive'], [9, 'heads']] }, { range: 90 }),
  moon: boss(13.5, { calm: 1, f: 95, race: 'orc', w: 'avalancheAxe', e: ORC, ph: 2, mv: [[0.1, 'chop'], [3, 'judge'], [6.5, 'fall']] }, { range: 85 }),
  whale: boss(10, { f: 60, race: 'assassin', w: 'venomFang', e: ASN, ph: 1, mv: [[0.1, 'breach'], [4, 'twister'], [7, 'thunder']] }, { range: 85, noDash: 1 }),
  whip: boss(10, { f: 85, race: 'dino', w: 'cinderKnuckle', e: DIN, ph: 2, mv: [[0.1, 'giant'], [6, 'crack']] }, { range: 80 }),
  storm: boss(9, { f: 55, race: 'elf', w: 'phoenixBow', e: ELF, ph: 1, mv: [[0.1, 'dash3'], [3.5, 'twister'], [6, 'carpet']] }, { range: 110, still: 1, noDash: 1 }),
  queen: boss(9, { f: 40, race: 'wizard', w: 'starfallOrb', e: WIZ, ph: 1, hpK: 14, mv: [[0.1, 'icicles'], [3, 'chandelier'], [6, 'rose']] }, { range: 100 }),
  horn: boss(9, { f: 30, race: 'knight', w: 'vowLong', e: KNI, ph: 1, mv: [[0.1, 'rain'], [4, 'gore'], [6.5, 'cage']] }, { range: 75 }),
  turtle: boss(9, { f: 25, race: 'orc', w: 'avalancheAxe', e: ORC, ph: 1, mv: [[0.1, 'wyrm'], [3.5, 'spout'], [6, 'march']] }, { range: 90 }),
  golem: boss(9, { f: 10, race: 'wizard', w: 'starfallOrb', e: WIZ, ph: 1, hpK: 14, mv: [[0.1, 'clap'], [3, 'spear'], [6, 'ripple']] }, { range: 100 }),
  // 5층 족장 싸움 그대로 (정한 기술 없이 저 스스로 고른다 · 10초마다 다음 단계 · 2026-12-24)
  chiefFight: { ...boss(30, { f: 5, race: 'knight', w: 'longsword', e: [], ph: 0, hpK: 60, mv: [], dx: 90 }, { range: 46 }), each: () => { const G = window.__game, w = G.world, e = w.climb?.boss, p = w.player; if (!e) return; p.hp = w.d.maxHp; e.hp = Math.max(e.hp, e.maxHp * 0.2); const tx = p.x + (e.x - p.x) * 0.5, ty = p.y + (e.y - 22 - p.y) * 0.5, f = (window.__fx ||= { x: tx, y: ty }); f.x += (tx - f.x) * 0.05; f.y += (ty - f.y) * 0.05; G.renderer.camFocus = { x: f.x, y: f.y, t: 1 }; }, beats: [[10, () => { window.__game.world.climb.boss.bphase = 1; }], [20, () => { window.__game.world.climb.boss.bphase = 2; }]] },
  mask: boss(9, { f: 5, race: 'assassin', w: 'venomFang', e: ASN, ph: 1, hpK: 14, mv: [[0.1, 'axe'], [3.5, 'fire'], [7, 'maw']] }, { range: 85 }),
  slime: boss(9, { f: 20, race: 'dragon', w: 'dragonSpearT', e: DRA, ph: 1, hpK: 14, mv: [[0.1, 'big'], [3, 'wave'], [6, 'bounce']] }, { range: 85 }),
  necro: boss(9, { f: 50, race: 'undead', w: 'lichStaff', e: UND, ph: 1, mv: [[0.1, 'march'], [4, 'hands']] }, { range: 100 }),
  lode: boss(14, { f: 70, race: 'dino', w: 'cinderKnuckle', e: DIN, ph: 2, mv: [[0.1, 'coils'], [3, 'gears'], [6, 'train'], [9, 'junk'], [12, 'sling']] }, { range: 95 }),
  corpse: boss(9, { f: 45, race: 'knight', w: 'vowLong', e: KNI, ph: 2, mv: [[0.1, 'spikes'], [3, 'burst'], [6, 'stomp']] }, { range: 75 }),
  factory: boss(10, { f: 65, race: 'wizard', w: 'starfallOrb', e: WIZ, ph: 2, mv: [[0.1, 'spin'], [4, 'missiles'], [7, 'overload']] }, { range: 100 }),
  snow: boss(9, { f: 35, race: 'dragon', w: 'dragonSpearT', e: DRA, ph: 1, mv: [[0.1, 'saws'], [3, 'hole'], [6, 'globe']] }, { range: 90 }),
  hag: boss(9, { f: 15, race: 'elf', w: 'phoenixBow', e: ELF, ph: 1, mv: [[0.1, 'croc'], [3, 'trap'], [6, 'cauldron']] }, { range: 105 }),
  fish: { secs: 9, arg: { race: 'elf', w: 'phoenixBow', x: 5060, y: 2860, min: 1050, fish: 'goldCarp', deep: [2, 6] }, zoom: 6, hud: 'fish', warm: 0.6, setup: setupLife, ready: readyFish, go: goFish },
  farm: { secs: 8, arg: { race: 'knight', w: 'vowLong', min: 560, wait: 2.3 }, zoom: 6, hud: 'none', warm: 0.6, setup: async (a) => { window.__crops = (await import('/js/data/goods.js')).CROPS; window.__lab.build({ race: a.race, level: 30, coreLv: 1, weapon: a.w || null, slots: {} }); }, ready: readyFarm, go: goFarm, each: eachFarm },
  fuse2: fuse(1, 4), fuse3: fuse(2, 4), fuse5: fuse(4, 4),
  st3: floor(8, { f: 8, st: 3, line: 1, ids: ['rockGolem'], n: 5, race: 'elf', w: 'phoenixBow', e: ELF, hpK: 60, cast: [[1.7, 1]] }, { range: 125, still: 1, reach: 1, noDash: 1 }, { zoom: 8, slow: 2 }),
  // 섬
  village: walk(6, { race: 'knight', w: 'vowLong', x: 3900, y: 5160 }, [[2.2, -1, 0], [9, 0, 1]]),
  forest: walk(6, { race: 'elf', w: 'phoenixBow', x: 1608, y: 3780 }, [[9, 1, 0.3]]),
  snowT: walk(6, { race: 'wizard', w: 'starfallOrb', x: 2860, y: 900 }, [[9, 0.3, 1]]),
  volcano: walk(6, { race: 'dragon', w: 'dragonSpearT', x: 6160, y: 1660 }, [[9, 1, 0]]),
  lake: walk(6, { race: 'elf', w: 'phoenixBow', x: 4808, y: 2690 }, [[9, 1, 0.2]]),
  jungle: walk(6, { race: 'dino', w: 'cinderKnuckle', x: 6616, y: 4900 }, [[9, 1, 0.2]]),
  canyon: walk(6, { race: 'orc', w: 'avalancheAxe', x: 9064, y: 1860 }, [[9, 1, 0.1]]),
  towerd: walk(6, { race: 'knight', w: 'vowLong', x: 3912, y: 2960 }, [[9, 0, -1]]),
  meadow: walk(6, { race: 'assassin', w: 'venomFang', x: 5448, y: 4130 }, [[9, 1, 0.1]]),
  bridge: walk(6, { race: 'dino', w: 'cinderKnuckle', x: 6640, y: 4870 }, [[9, 1, 0.45]]),
  night: walk(6, { race: 'undead', w: 'lichStaff', x: 1688, y: 1780, min: 1300 }, [[9, 1, 0.1]]),
  castle: walk(6, { race: 'knight', w: 'vowLong', x: 5272, y: 4150 }, [[9, 0, -1]]),
  // 핵 줍기 · 제단
  hunt: { secs: 4, zoom: 8, hud: 'none', arg: { race: 'elf', w: 'phoenixBow', x: 3440, y: 4470, e: ELF }, load: 4000, warm: 0.5, bot: { range: 90, reach: 130, skills: [1, 2, 4], every: 40, cast: 180 },
    setup: async (a) => { window.__cores = (await import('/js/data/cores.js')).MONSTER_CORES; window.__lab.build({ race: a.race, level: 24, coreLv: 2, weapon: a.w, slots: { head: a.e[0], arm: a.e[1], heart: a.e[2], leg: a.e[3] } }); },
    ready: (a) => { const w = window.__game.world, p = w.player, R = window.__game.renderer, note = R.note.bind(R); window.__quiet(); R.note = (t, c) => { if (/핵/.test(t)) note(t, c); }; p.x = a.x; p.y = a.y; w.enemies = w.enemies.filter((e) => Math.hypot(e.x - p.x, e.y - p.y) > 500); for (const [id, dx, dy] of [['forestArcher', 85, -12], ['forestArcher', 105, 22], ['wildBoar', 70, 14], ['forestArcher', 120, -2]]) { let e = null; try { e = w.makeEnemy(id, p.x + dx, p.y + dy, { noAffix: true }); } catch { continue; } if (e) { e.state = 'chase'; e.hp = e.maxHp *= 0.5; w.enemies.push(e); } } window.__hunt = w.enemies.slice(-4); },
    go: () => { const P = window.__bot; window.__bot = (inp, w) => { P(inp, w); const p = w.player; if (window.__cap.t() - window.__recT < 2.2) return; inp.attack = inp.s1 = inp.s2 = inp.s4 = false; let b = null, d = 1e9; for (const o of w.drops) { const q = Math.hypot(o.x - p.x, o.y - p.y); if (o.kind === 'core' && q < d) { d = q; b = o; } } if (b) { inp.moveX = (b.x - p.x) / d; inp.moveY = (b.y - p.y) / d; inp.aimX = b.x; inp.aimY = b.y; } }; },
    each: () => { const w = window.__game.world; window.__game.renderer.camFocus = { x: w.player.x + 38, y: w.player.y + 44, t: 1 }; for (const e of window.__hunt) if ((e.dead || e.hp <= 0) && !e._cd) { e._cd = 1; const c = window.__cores[e.defId]?.[0]; if (c) w.spawnDrop(e.x, e.y, 'core', c); } } },
  altar: { secs: 6, dom: true, arg: {}, load: 3500, warm: 0.3, setup: () => { window.__lab.build({ race: 'wizard', level: 40, coreLv: 3, weapon: 'starfallOrb', slots: { head: 'm_riftGuard', arm: 'eLightningChain', heart: 'eElemSurge', leg: 'm_dragonGuard' } }); }, ready: () => { window.__quiet(); window.__lab.panel('altar'); } },
  st1: floor(8, { f: 8, st: 1, line: 1, ids: ['rockGolem'], n: 5, race: 'elf', w: 'phoenixBow', e: ELF, hpK: 60, cast: [[1.7, 1]] }, { range: 125, still: 1, reach: 1, noDash: 1 }, { zoom: 8, slow: 2 }),
  st5: floor(8, { f: 8, st: 5, line: 1, ids: ['rockGolem'], n: 5, race: 'elf', w: 'phoenixBow', e: ELF, hpK: 60, cast: [[1.7, 1]] }, { range: 125, still: 1, reach: 1, noDash: 1 }, { zoom: 8, slow: 2 }),
  eye0: floor(4, { f: 8, st: 1, race: 'elf', w: 'phoenixBow', e: ['m_stormHarpy', 'eSpiritArrow'], n: 0, cast: [[0.3, 1]] }, { range: 120, reach: 0, noDash: 1 }),
  eye5: floor(6, { f: 8, st: 5, race: 'elf', w: 'phoenixBow', e: ['m_stormHarpy', 'eSpiritArrow'], hpK: 60, cast: [[0.3, 1]] }, { range: 120, reach: 0, noDash: 1 }),
  // 종족
  rWizard: floor(5, { line: 1, n: 8, hpK: 6, off2: 70, f: 22, race: 'wizard', w: 'starfallOrb', e: WIZ, cast: [[0.3, 1], [2.2, 3]] }, { range: 110 , noDash: 1 }, { zoom: 6, warm: 1 }),
  rOrc: floor(5, { line: 1, n: 8, hpK: 6, off2: 45, f: 82, race: 'orc', w: 'avalancheAxe', e: ORC, cast: [[0.3, 2], [2.2, 3]] }, { range: 60 , noDash: 1 }, { zoom: 6, warm: 1 }),
  rKnight: floor(5, { line: 1, n: 8, hpK: 6, off2: 45, f: 17, race: 'knight', w: 'vowLong', e: KNI, cast: [[0.3, 1], [2.4, 3]] }, { range: 45 , noDash: 1 }, { zoom: 6, warm: 1 }),
  rElf: floor(6, { line: 1, n: 8, hpK: 6, off2: 70, f: 8, race: 'elf', w: 'phoenixBow', e: ELF, cast: [[0.3, 3]] }, { range: 120 , noDash: 1 }, { zoom: 6, warm: 1 }),
  rUndead: floor(5, { line: 1, n: 8, hpK: 6, off2: 70, f: 47, race: 'undead', w: 'lichStaff', e: UND, cast: [[0.3, 2], [2.4, 1]] }, { range: 80 , noDash: 1 }, { zoom: 6, warm: 1 }),
  rAssassin: floor(5, { line: 1, n: 8, hpK: 6, off2: 45, f: 37, race: 'assassin', w: 'venomFang', e: ASN, cast: [[0.3, 1], [2.4, 4]] }, { range: 45 , noDash: 1 }, { zoom: 6, warm: 1 }),
  rDino: floor(5, { line: 1, n: 8, hpK: 6, off2: 45, f: 13, race: 'dino', w: 'cinderKnuckle', e: DIN, cast: [[0.3, 1], [2.4, 3]] }, { range: 45 , noDash: 1 }, { zoom: 6, warm: 1 }),
  rDragon: floor(5, { line: 1, n: 8, hpK: 6, off2: 45, f: 27, race: 'dragon', w: 'dragonSpearT', e: DRA, cast: [[0.3, 1], [2.6, 2]] }, { range: 60 , noDash: 1 }, { zoom: 6, warm: 1 }),
  climbA: floor(6, { f: 93, race: 'orc', w: 'avalancheAxe', e: ORC, n: 14, ring: 1, hpK: 4, cast: [[0.3, 3], [2.8, 2]] }, { range: 45 }, { zoom: 6, warm: 0.8 }),
  climbB: floor(6, { f: 97, race: 'dragon', w: 'dragonSpearT', e: DRA, n: 14, ring: 1, hpK: 4, cast: [[0.3, 2], [2.6, 1]] }, { range: 50 }, { zoom: 6, warm: 0.8 }),
  sand: floor(7, { f: 82, race: 'wizard', w: 'starfallOrb', e: WIZ, mercs: 3, n: 14, hpK: 2, cast: [[0.5, 4], [2.5, 2], [5, 1]] }, { range: 90 }),
};
for (let f = 5; f <= 100; f += 5) CLIPS['fight' + f] = { ...boss(30, { f, race: f % 10 ? 'knight' : 'orc', w: 'longsword', e: [], ph: 0, hpK: 90, mv: [], dx: 90 }, { range: 46 }), zoom: 4, each: eachFight };
