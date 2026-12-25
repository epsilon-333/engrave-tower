// 가방 자리 = 먹는 순서 (왼쪽부터): node tools/tests/bagorder.mjs
import { foodLine, potionLine, isPotion, saveOrder } from '../../public/js/data/bagorder.js';
import { dishKey, registerDish } from '../../public/js/data/cooking.js';
import { refundRemoved } from '../../public/js/data/removed.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('✗', m); } };
const A = dishKey('grilledFish', null, 0, 20, 10), B = dishKey('grilledFish', null, 0, 60, 30); registerDish(A); registerDish(B);
const s = { bag: { [A]: 1, [B]: 2, berry: 3, potion3: 1, potion1: 2, floatPotion: 1, wood: 4 }, tools: {} };
ok(foodLine(s.bag, [])[0] === B, '처음엔 많이 회복하는 것부터'); ok(potionLine(s.bag, []).join() === 'potion1,potion3,floatPotion', '처음 물약 자리');
saveOrder(s, [A, 'berry', B]); saveOrder(s, ['floatPotion', 'potion3', 'potion1']);
ok(foodLine(s.bag, s.bagOrder).join() === [A, 'berry', B].join(), '바꾼 음식 순서'); ok(potionLine(s.bag, s.bagOrder).filter(isPotion)[0] === 'potion3', '부양 물약은 Z로 마시지 않는다');
s.bag[A] = 0; ok(foodLine(s.bag, s.bagOrder)[0] === 'berry', '다 먹으면 그 오른쪽 것'); s.bag[A] = 1; ok(foodLine(s.bag, s.bagOrder)[0] === A, '다시 얻으면 제자리');
s.bag.potion2 = 1; ok(potionLine(s.bag, s.bagOrder).at(-1) === 'potion2', '새 물건은 오른쪽 끝');
const o = { quickFood: A, bag: {} }; refundRemoved(o); ok(o.bagOrder[0] === A && !('quickFood' in o), '예전 빠른 칸');
console.log(bad ? `FAIL ${bad}` : 'ALL OK'); process.exit(bad ? 1 : 0);
