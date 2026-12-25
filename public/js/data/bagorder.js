// 가방 자리 (2026-12-25 사용자): 끌어서 자리를 바꾼다 · 음식(H)과 물약(Z)은 왼쪽 것부터 먹는다. 저장은 s.bagOrder 한 줄 — 여기 없는 새 물건은 오른쪽 끝에
import { GOODS } from './goods.js';
import { eatInfo } from './cooking.js';
const heal = (id) => eatInfo(id)?.heal || 0, POT = ['potion1', 'potion2', 'potion3'];
export function inOrder(ids, order) { const at = (id) => { const i = (order || []).indexOf(id); return i < 0 ? 1e9 : i; }; return ids.map((id, i) => [id, at(id), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((x) => x[0]); }
export const foodLine = (bag, order) => inOrder(Object.keys(bag || {}).filter((id) => bag[id] > 0 && eatInfo(id)).sort((a, b) => heal(b) - heal(a)), order); // 한 번도 안 바꿨으면 많이 회복하는 것부터
export const isPotion = (id) => GOODS[id]?.use?.kind === 'potion';
export const potionLine = (bag, order) => inOrder([...POT, ...Object.keys(bag || {}).filter((id) => GOODS[id]?.cat === 'potion' && !POT.includes(id))].filter((id) => bag?.[id] > 0), order);
export function saveOrder(s, ids) { s.bagOrder = [...(s.bagOrder || []).filter((id) => !ids.includes(id)), ...ids].slice(-200); }
