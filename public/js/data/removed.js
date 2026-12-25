// 없앤 것 (2026-12-25 사용자가 고른 부차 기능 열여섯): 예전 저장에 남은 것은 금화로 돌려준다 · 비행 주문서는 부양 물약으로
export const REMOVED_GOODS = { scroll_breath: 90, scroll_light: 75, scroll_haste: 105, scroll_reveal: 180, clay: 5, crabMeat: 18, serpentMeat: 20, crabClaw: 26, serpentScale: 28, dragonScale: 180 };
const SWAP = { scroll_fly: 'floatPotion' };
const RELIC_GOLD = 100, KNACK_GOLD = 300, SHOVEL_GOLD = [0, 0, 80, 310, 840]; // 유물 하나 · 깨달은 생활 숙련 하나 · 삽을 그 단계까지 올린 값
const LIFE_KNACKS = ['lumber', 'miner', 'forager', 'digger', 'angler', 'farmer', 'cook', 'haggler', 'swimmer'];
export function refundRemoved(sv) { // → 돌려준 금화
  let gold = 0;
  for (const box of [sv.bag, sv.chest]) if (box) for (const id of Object.keys(box)) {
    const n = box[id] || 0;
    if (SWAP[id]) { delete box[id]; if (n > 0) box[SWAP[id]] = (box[SWAP[id]] || 0) + n; }
    else if (REMOVED_GOODS[id] != null) { delete box[id]; gold += n * REMOVED_GOODS[id]; }
  }
  if (sv.tools?.shovel) { gold += SHOVEL_GOLD[sv.tools.shovel] || 0; delete sv.tools.shovel; }
  const relics = Object.keys(sv.artifacts || {}).length; gold += relics * RELIC_GOLD; delete sv.artifacts;
  if (sv.knack) { gold += LIFE_KNACKS.filter((k) => sv.knack.got?.[k]).length * KNACK_GOLD; sv.knack = { n: sv.knack.n || {} }; }
  // 도감: 없앤 칸에서 얻은 점수는 그대로 남긴다 (레벨이 내려가지 않게)
  const c = sv.codex, f = sv.story?.flags || {};
  if (c && (c.lore || c.journals || relics) && c.old == null) {
    c.old = (c.lore || []).length + relics * 2 + Object.keys(c.journals || {}).length * 2 + ['chiefMet', 'chiefHunt', 'chiefAltar'].filter((k) => f[k]).length + (f.chiefTower ? 2 : 0);
    delete c.lore; delete c.journals;
  }
  // 바닷속 · 용궁 (물의 가호에 바친 진주는 돌려준다 · 찾은 곳의 도감 점수는 남긴다)
  if (sv.abilities) { if (sv.abilities.waterBlessing) (sv.bag ||= {}).pearl = (sv.bag.pearl || 0) + 1; delete sv.abilities; }
  if (sv.learned) sv.learned = sv.learned.filter((id) => id !== 'dive' && id !== 'waterBreath');
  if (sv.effects) sv.effects = sv.effects.filter((e) => e.id !== 'waterBreath');
  if (c?.places) for (const k of Object.keys(c.places)) if (/^(palace|seabed):/.test(k)) { delete c.places[k]; c.old = (c.old || 0) + 3; }
  if (sv.zoneMemory) { delete sv.zoneMemory.seabed; delete sv.zoneMemory.palace; }
  for (const [id, J] of Object.entries(sv.jobs || {})) if (J?.dg === 'palace') delete sv.jobs[id]; // 맡아 둔 용궁 정복은 끝낼 수 없다
  if (sv.story) { delete sv.story.items; delete f['open:ironGate']; delete f['open:rubble']; }
  for (const k of Object.keys(sv.nodes || {})) if (k[0] === 'd') delete sv.nodes[k];
  if (sv.quickFood) sv.bagOrder ||= [sv.quickFood]; delete sv.quickFood; // 빠른 칸 → 가방 맨 왼쪽
  if (gold) sv.gold = (sv.gold || 0) + gold;
  return gold;
}
