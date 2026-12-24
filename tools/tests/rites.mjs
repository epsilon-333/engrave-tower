// 보스마다 하나뿐인 대표 기술 (sim/rites.js): 제대로 하면 보스가 비틀거리고 · 가만히 있으면 안 풀린다 · 저절로 나온다 · 겹치는 기술은 빠졌다
process.argv[2] = 'lib'; const { open } = await import('../bossfight/near.mjs');
const root = new URL('../../public/js/', import.meta.url).href; const { RITES, RITE, CUT, RITE_SAY } = await import(root + 'sim/rites.js');
let fails = 0; const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const FL = { chief: 5, golem: 10, witch: 15, slime: 20, horn: 30, snow: 35, queen: 40, corpse: 45, necro: 50, storm: 55, whale: 60, lode: 65, factory: 70, drg: 75, whp: 85, pha: 90, moon: 95, ecl: 100 };
const to = (p, x, y, stop = 3) => { const d = Math.hypot(x - p.x, y - p.y); return d < stop ? [0, 0] : [(x - p.x) / d, (y - p.y) / d]; };
const mem = {};
// 제대로 하는 봇: [가는 쪽 x, y, 치기, 구르기, 겨눌 곳]
const BOT = {
  chief: (w, o, e, p) => { if (o.st !== 'pick') return {}; const m = o.M.find((q) => q.real); return { mv: Math.hypot(m.x - p.x, m.y - p.y) > 24 ? to(p, m.x, m.y) : [0, 0], atk: Math.hypot(m.x - p.x, m.y - p.y) < 30, aim: m }; },
  golem: (w, o, e, p) => ({ atk: o.st === 'me' && Math.hypot(o.x - p.x, o.y - p.y) < 58, aim: o }),
  witch: (w, o, e, p) => { const c = o.L.find((q) => q.on); if (c) return { mv: to(p, o.x, o.y) }; const g = o.L.find((q) => !q.done && q.k === o.want[o.i]); let m = to(p, g.x, g.y); for (const q of o.L) if (q !== g && !q.done && Math.hypot(q.x - p.x, q.y - p.y) < 26) { const b = Math.atan2(p.y - q.y, p.x - q.x) + 0.6; m = [m[0] + Math.cos(b) * 1.4, m[1] + Math.sin(b) * 1.4]; } return { mv: o.st === 'go' ? m : [0, 0] }; },
  slime: (w, o, e, p) => ({ atk: true, pulse: 7 }),
  horn: (w, o, e, p) => { if (o.st !== 'run') { mem.d = 0; return { mv: Math.hypot(e.x - p.x, e.y - p.y) < 90 ? to(e, p.x, p.y) : [0, 0] }; } if (o.lk) { const s = mem.s ||= 1; return { mv: [-Math.sin(o.a) * s, Math.cos(o.a) * s], dash: !mem.d++ }; } return {}; },
  snow: (w, o, e, p) => { if (o.st !== 'go') return {}; const T = o.r < RITE.snow.big ? { x: o.x + Math.cos(o.el * 0.7) * 60, y: o.y + Math.sin(o.el * 0.7) * 60 } : e, b = Math.atan2(T.y - o.y, T.x - o.x), bx = o.x - Math.cos(b) * (o.r + 6), by = o.y - Math.sin(b) * (o.r + 6), a = Math.atan2(p.y - o.y, p.x - o.x), df = Math.atan2(Math.sin(b + Math.PI - a), Math.cos(b + Math.PI - a)); if (Math.abs(df) > 0.5) { const n = a + Math.sign(df) * 0.7, R = o.r + 13; return { mv: to(p, o.x + Math.cos(n) * R, o.y + Math.sin(n) * R, 1) }; } return { mv: to(p, o.x, o.y, 0) }; },
  queen: (w, o, e, p) => o.st === 'go' ? { mv: to(p, o.L[o.i].x, o.L[o.i].y, 2) } : {},
  corpse: (w, o, e, p) => { const m = o.hits?.slice().sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (!m) return {}; const b = Math.atan2(e.y - m.y, e.x - m.x); return { mv: to(p, m.x + Math.cos(b) * 20, m.y + Math.sin(b) * 20, 5), atk: Math.hypot(m.x - p.x, m.y - p.y) < 44, aim: m }; },
  necro: (w, o, e, p) => { if (o.st !== 'go') return {}; let m = to(p, o.x, o.y, 0); for (const g of o.G) { const d = Math.hypot(g.x - p.x, g.y - p.y); if (d < 34) { m = [m[0] + (p.x - g.x) / d * 1.1, m[1] + (p.y - g.y) / d * 1.1]; } } return { mv: m }; },
  storm: (w, o, e, p) => o.st === 'go' ? { mv: to(p, e.x, e.y, 20) } : {},
  whale: (w, o, e, p) => { const d = Math.hypot(p.x - o.x, (p.y - o.y) / 0.62), n = o.L.some((q) => q.on && !q.done && q.r < d && d - q.r < 24); return { mv: n ? to(e, p.x, p.y) : [0, 0], dash: n && !(p.dashT > 0), back: true }; },
  lode: (w, o, e, p) => { const q = o.L.filter((z) => !z.done).sort((a, b) => a.at - b.at)[0]; return q && q.c !== o.me ? { mv: to(p, o.P[q.c].x, o.P[q.c].y) } : {}; },
  factory: (w, o, e, p) => { const m = (o.hits || []).filter((q) => q.b).sort((a, b) => (b.x - a.x) * o.d)[0]; return m ? { mv: Math.abs(m.x - p.x) > 8 ? to(p, m.x, p.y, 4) : [0, 0], atk: Math.hypot(m.x - p.x, m.y - p.y) < 40, aim: m } : { mv: to(p, o.x, p.y, 20) }; },
  drg: (w, o, e, p) => { if (o.st === 'lie') return { mv: to(p, o.x, o.y, 0) }; if (o.st !== 'mine') return {}; const c = w.climb.center || w.map.climb.center, b = Math.atan2(p.y - e.y, p.x - e.x), r = Math.hypot(p.x - c.x, p.y - c.y); let a = b; if (r > 90) { mem.sg ||= 1; a = Math.atan2(p.y - c.y, p.x - c.x) + mem.sg * 1.75; } return { mv: [Math.cos(a), Math.sin(a)], dash: o.lg && o.lt > 0.3 }; },
  whp: (w, o, e, p) => { if (o.st !== 'go') return {}; const s = mem.w ||= 1, a = Math.atan2(p.y - e.y, p.x - e.x), R = 62, n = a + s * 0.35, X = e.x + Math.cos(n) * R, Y = e.y + Math.sin(n) * R; if (w.blocked(X, Y, 6)) mem.w = -s; return { mv: to(p, X, Y, 0) }; },
  pha: (w, o, e, p) => { const g = o.L.find((q) => q.k === o.want); return o.st === 'go' ? { mv: to(p, g.x, g.y) } : {}; },
  moon: (w, o, e, p) => ({ atk: !!o.gl && w.t - o.gl > 0.12 }),
  ecl: (w, o, e, p) => { const a = Math.atan2(p.y - e.y, p.x - e.x), n = a + 0.5, R = Math.sin(o.el * 1.6) > 0 ? 24 : 66; return { mv: to(p, e.x + Math.cos(n) * R, e.y + Math.sin(n) * R, 0) }; },
};
const D = { chief: 90, golem: 120, witch: 110, horn: 130, snow: 120, corpse: 90, necro: 100, storm: 70, whale: 90, drg: 100, whp: 75, moon: 60, ecl: 80 };
function run(n, ph, seed, bot) {
  for (const k in mem) delete mem[k]; const { w, boss: e, free } = open(FL[n], seed), p = w.player; for (let i = 0; i < 200; i++) { free(); w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); } const pick = w[n + 'Pick']; w[n + 'Pick'] = () => false; w.bossBackOff = () => false; w.chiefWalk = () => [0, 0];
  for (const m of w.enemies) if (m !== e) m.dead = true; e.mv = null; e.windT = 0; e.hp = e.maxHp = 1e9; e.bphase = ph; w.k2Objs = []; for (let j = 0; j < 40; j++) { const a = seed + j * 0.7, x = e.x + Math.cos(a) * (D[n] || 90), y = e.y + Math.sin(a) * (D[n] || 90) * 0.8; if (!w.blocked(x, y, 8) && w.tileAt(x, y + 3) !== 2 && w.bodyRay(e, a, 60) >= 50) { p.x = x; p.y = y; break; } }
  w[n + 'Timers'](e); let hurt = 0; const HP = w.hurtPlayer; w.hurtPlayer = function (...a) { const r = HP.apply(this, a); if (this.hurtLanded) hurt++; return r; };
  if (!w.k2Start(e, p, n, 'sig')) return { no: true }; let t = 0; for (; t < 60 * 30; t++) { p.hp = w.d.maxHp; p.buffs.skyWalk ||= { t: 1e9, max: 1e9, mods: {} }; const o = e.mv?.o; if (e.mv?.k !== 'sig') break; e.mvCd = 9; const b = bot && o.t > 0 ? BOT[n](w, o, e, p) : {}, m = b.mv || [0, 0], A = b.aim || e; const hold = b.pulse ? t % b.pulse < 2 : b.atk && t % 12 < 8; w.step({ moveX: m[0], moveY: m[1], aimX: A.x, aimY: A.y, attack: !!hold && !!b.atk, dash: !!b.dash }); w.events.length = 0; }
  return { win: e.mv?.k === 'woozy', hurt, t: t / 60, stuck: t >= 60 * 30 };
}
const only = process.env.ONLY?.split(',');
for (const n in FL) { if (only && !only.includes(n)) continue; const L = [[], [], []], I = []; let no = 0; for (let ph = 0; ph < 3; ph++) for (const s of [1, 2, 3, 4]) { if (n === 'slime' && ph === 2) continue; /* 3단계는 둘로 갈라져 안 쓴다 */ const r = run(n, ph, s, true); if (r.no) no++; else L[ph].push(r); } for (const s of [1, 2, 3, 4]) { const r = run(n, 1, s, false); if (!r.no) I.push(r); }
  const w = L.map((q) => q.filter((r) => r.win).length + '/' + q.length), wins = L.flat().filter((r) => r.win).length, N = L.flat().length; if (process.env.V) console.log(JSON.stringify(L), JSON.stringify(I));
  ok(N >= 6 && wins / N >= 0.7, `${FL[n]}층 ${n}: 제대로 하면 풀린다 (${w.join(' ')} · 못 놓은 자리 ${no} · ${(L.flat().reduce((a, r) => a + r.t, 0) / N).toFixed(1)}초)`); ok(I.length && !I.some((r) => r.win || r.stuck), `${FL[n]}층 ${n}: 가만히 있으면 안 풀린다 (맞은 수 ${I.map((r) => r.hurt).join(' ')})`); ok(RITE_SAY[Object.keys(RITE_SAY)[Object.keys(FL).indexOf(n)]], n + ' 처음 한마디'); }
if (!only) for (const n in FL) { const { w, boss: e, free } = open(FL[n], 3); let got = 0; for (let i = 0; i < 60 * 40; i++) { free(); e.hp = e.maxHp; const dx = e.x - w.player.x, dy = e.y - w.player.y, d = Math.hypot(dx, dy) || 1, s = d > 90 ? 1 : 0; w.step({ moveX: dx / d * s, moveY: dy / d * s, aimX: e.x, aimY: e.y }); if (e.mv?.k === 'sig' && e.mv !== got) got = e.mv; w.events.length = 0; } ok(got, `${FL[n]}층 ${n}: 싸우다 보면 저절로 나온다`); const K = w.k2Kits[n].skills; ok(!(CUT[n] || []).some((k) => K[k]), `${n} 겹치던 기술은 빠졌다`); }
{ const { w } = open(5, 1); const a = w.hintOnce('x'), b = w.hintOnce('x'); w.t += 9; ok(a && b && !w.hintOnce('x') && !w.hintOnce('x'), '한마디는 처음 한 번만'); }
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);
