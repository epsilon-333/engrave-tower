// 맨 앞 층 이펙트의 앞뒤 가리기 (2026-12-23 사용자: 스킬이 위로 올라오면 안 되는데 올라온다)
// 예전엔 「바닥 / 맨 앞」 둘뿐이라 내 뒤에서 터진 것도 내 몸 위에 그려졌다 → 이펙트마다 땅에 닿는 자리(y)로 사람 · 몬스터와 한 줄에 세운다
// 보스 몸에 붙은 것(손 · 입 · 몸 둘레)은 보스 바로 앞, 내 몸에 맞은 것은 내 바로 앞. 화면을 덮는 것(TOP)은 예전처럼 맨 앞
const TOP = new Set(['dusk', 'moonBreak', 'eyes', 'stormTele', 'band', 'qnZero', 'smGlobe', 'sbChain', 'swCloud', 'swBand', 'skFlood', 'sdMist', 'sdCurrent', 'sdBeam', 'mkNight', 'mkPull', 'mkCut', 'mkMoon', 'ekRing', 'ekArch', 'ekDark', 'ekStar', 'ekDial', 'ekEye', 'npStorm', 'npCurse', 'npRay', 'npGaze', 'mtHeat', 'jkWire', 'jkLasso', 'nmRing', 'qnChand']);
export function depthOf(w, f, k = f.k) {
  if (TOP.has(k)) return null; const x = f.x, y = f.y; if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  if (f.nat) return y + 1; // 땅에서 솟은 것: 제 자리 그대로
  const p = w.player; if (Math.abs(x - p.x) < 10 && y > p.y - 18 && y <= p.y + 2) return p.y + 1;
  for (const e of w.enemies) if (e.def?.ownKit && !e.dead && Math.abs(x - e.x) < 36 && y > e.y - 76 - (e.jumpH || 0) && y <= e.y + 3) return e.y + 1;
  return y + 2;
}
// 옛 보스 이펙트 묶음: [그리는 메서드, 목록, 바닥에 그리는 것 · 몸 앞뒤로 나눠 그리는 것(여기서 안 다룬다)]
const OLD = [
  ['drawGolemFx', 'gfx', ['crack', 'crater', 'ripple']], ['drawWitchFx', 'wfx', ['splat', 'gripple', 'boil', 'wave']], ['drawTurtleFx', 'tfx', ['crack', 'tele', 'pool', 'glow', 'path', 'rtele']],
  ['drawHornFx', 'hfx', ['cage', 'blast', 'fan', 'scorch', 'charge', 'flare', 'gust']], ['drawChiefFx', 'cfx', ['sigil', 'ring']], ['drawFrostFx', 'frfx', ['patchIn', 'ring', 'wtele', 'stele']],
  ['drawLodeFx', 'lofx', ['fil', 'scorch', 'gather', 'pole', 'btele', 'burst', 'pull', 'charge', 'over']], ['drawCorpseFx', 'cgfx', ['slamTele', 'crack', 'decal', 'boneTele', 'grave', 'annTele', 'annCrack', 'smear', 'gush', 'bind']],
  ['drawFactoryFx', 'fmfx', ['laserTele', 'spikeTele', 'gridTele', 'pressTele', 'missileTele', 'strikeTele', 'shutTele', 'oilArcG', 'press', 'zapTele', 'wire', 'overTele']],
].map(([m, l, s]) => [m, l, new Set(s)]);
export function depthSort(r, w, dt, list, groundFx) {
  const one = (m, f, y) => { f.dz = true; list.push({ y, kf: () => { r._one = f; r[m](w, dt, false); r._one = null; } }); };
  for (const [m, l, skip] of OLD) for (const f of r[l] || []) { f.dz = false; if (skip.has(f.k) || f.split) continue; const y = depthOf(w, f); if (y != null) one(m, f, y); }
  for (const f of r.fx) { f.dz = false; if (groundFx.has(f.k)) continue; const y = depthOf(w, f); if (y != null) one('drawFx', f, y); }
}
