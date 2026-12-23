// 단계마다 눈에 띄는 한 가지 (2026-12-23 사용자: 1~5단계 차이가 잘 안 보인다) — 피해 · 효과는 그대로, 보이는 것만
// 표는 data/stagesee.js (스킬마다 손으로 고른 것) · 그림은 render/stageseefx.js
import { SEE } from '../data/stagesee.js';

const SPEC = {};
for (const id in SEE) SPEC[id] = SEE[id].split('|').map((s) => {
  const [st, at, verb, what, pal, ...o] = s.trim().split(/\s+/), q = { st: +st, at, verb, what, pal, o: {} };
  for (const k of o) { const m = /^([a-z]+)(-?[\d.]+)?$/.exec(k); q.o[m[1]] = m[2] == null ? 1 : +m[2]; }
  return q;
});
export const SEE_SPEC = SPEC;
const DEF = { fall: { n: 5, r: 34, t: 0.95 }, rise: { n: 7, r: 30, t: 0.8 }, burst: { n: 8, r: 46, t: 0.5 }, gather: { n: 7, r: 46, t: 0.55 }, orbit: { n: 4, r: 30, t: 1.8 }, stamp: { n: 1, r: 0, t: 0.9, z: 2 }, slash: { n: 1, r: 44, t: 0.42 }, floor: { n: 8, r: 40, t: 1.8 }, crack: { n: 7, r: 40, t: 1.1 }, wave: { n: 5, r: 90, t: 0.55 }, trail: { n: 8, r: 0, t: 1.1 }, link: { n: 0, r: 0, t: 0.7 }, aura: { n: 6, r: 13, t: 1.6 } };

export const StageSeeMethods = {
  seeEmit(q, x, y, ang, more) {
    const D = DEF[q.verb], o = q.o;
    this.emit({ t: 'fin', s: 'see', verb: q.verb, what: q.what, pal: q.pal, x, y, ang: ang + (o.a || 0), n: o.n ?? D.n, r: o.r ?? D.r, z: Math.min(o.z ?? D.z ?? 1, /arrow|sword|spear/.test(q.what) ? 7 : 5), dur: o.t ?? D.t, sp: o.sp, gap: o.gap, fan: o.fan, up: o.up, spin: o.spin, line: o.line, dn: o.dn, stay: o.stay, seed: (this._seeN = ((this._seeN || 0) + 17) % 90), ...more });
  },
  // 쓸 때: 내 자리(me) · 겨눈 자리(aim) · 지나온 길(path) — 맞은 자리(hit · first · link)는 seeHit 가 낸다
  seeCast(ctx) {
    const L = SPEC[ctx.id], st = ctx.cs || 1; if (!L || st < 2) return;
    const on = L.filter((q) => q.st <= st && !(q.o.only && q.st !== st)); if (!on.length) return;
    const p = this.player, hit = on.filter((q) => q.at === 'hit' || q.at === 'first' || q.at === 'link'); if (hit.length) ctx.see = { L: hit, seen: new Set(), n: 0 };
    const x0 = p.x, y0 = p.y, ang = Math.atan2(p.aimY, p.aimX);
    for (const q of on) {
      if (q.at === 'me') { if (q.o.d) this.cpLater(q.o.d, () => this.seeEmit(q, p.x, p.y, ang)); else this.seeEmit(q, x0, y0, ang); }
      else if (q.at === 'aim') { const c = this.seeAim(ctx, q.o.far || 150), f = () => this.seeEmit(q, c.x, c.y, ang); q.o.d ? this.cpLater(q.o.d, f) : f(); }
      else if (q.at === 'path') this.cpLater(q.o.d || 0.25, () => { const far = Math.hypot(p.x - x0, p.y - y0) > 24, L2 = q.o.r || 110, k = far ? null : this.rayLen(x0, y0, ang, L2); this.seeEmit(q, x0, y0, ang, far ? { x2: p.x, y2: p.y } : { x2: x0 + Math.cos(ang) * k, y2: y0 + Math.sin(ang) * k }); });
    }
  },
  seeAim(ctx, r) { return this.handAim(ctx, r); },
  seeHit(e, ctx) {
    const S = ctx.see; if (!S || S.seen.has(e) || S.n >= 5) return; S.seen.add(e); S.n++;
    const p = this.player, ang = Math.atan2(e.y - p.y, e.x - p.x);
    for (const q of S.L) {
      if (q.at === 'first' ? S.n > 1 : q.at === 'link') { if (q.at === 'link' && S.n === 1) this.cpLater(q.o.d || 0.15, () => { const pts = [...S.seen].filter((o) => !o.dead).map((o) => [o.x, o.y]).sort((a, b) => a[0] - b[0]); if (q.o.me) pts.unshift([p.x, p.y]); if (pts.length > 1) this.seeEmit(q, pts[0][0], pts[0][1], ang, { pts }); }); continue; }
      const f = () => this.seeEmit(q, e.x, e.y, ang, { eid: e.id }); q.o.d ? this.cpLater(q.o.d, f) : f();
    }
  },
};
