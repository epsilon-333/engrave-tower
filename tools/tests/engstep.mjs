// 각인 강화: 핵 단계마다 각인 능력치가 오르는지
import { computeBuild, ENG_STEP } from '../../public/js/sim/build.js';

let ok = true;
const check = (cond, msg) => { console.log(cond ? 'OK ' : 'FAIL', msg); if (!cond) ok = false; };

// 각인 강화: 단계마다 각인 능력치가 ENG_STEP(12%)씩 커진다
const lo = { race: 'knight', level: 10, alloc: {}, engravings: { leg: 'slimeSkin' }, gear: {}, skills: [] };
const vits = [0, 1, 2, 3, 4, 5].map((l) => computeBuild({ ...lo, engLv: { slimeSkin: l } }).stats.vit), base = computeBuild({ ...lo, engravings: {} }).stats.vit;
check(vits.every((v, i) => !i || v >= vits[i - 1]) && vits[5] - base >= Math.round(6 * (1 + ENG_STEP * 5)), `끈적한 점액 +0 → +5: 체력 ${vits.join(' · ')} (각인 몫 ${vits[0] - base} → ${vits[5] - base})`);
console.log(ok ? 'ALL OK' : '실패'); if (!ok) process.exit(1);
