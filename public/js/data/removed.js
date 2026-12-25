// 없앤 물건 (2026-12-25 사용자가 고른 부차 기능 열여섯): 예전 저장의 가방 · 보관함에 남은 것은 산 값으로 돌려준다 · 비행 주문서는 부양 물약으로
export const REMOVED_GOODS = { scroll_breath: 90, scroll_light: 75, scroll_haste: 105, scroll_reveal: 180 };
const SWAP = { scroll_fly: 'floatPotion' };
export function refundRemoved(sv) { // → 돌려준 금화
  let gold = 0;
  for (const box of [sv.bag, sv.chest]) if (box) for (const id of Object.keys(box)) {
    const n = box[id] || 0;
    if (SWAP[id]) { delete box[id]; if (n > 0) box[SWAP[id]] = (box[SWAP[id]] || 0) + n; }
    else if (REMOVED_GOODS[id] != null) { delete box[id]; gold += n * REMOVED_GOODS[id]; }
  }
  if (gold) sv.gold = (sv.gold || 0) + gold;
  return gold;
}
