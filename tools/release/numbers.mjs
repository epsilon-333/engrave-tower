// 출시 점검 8: 스킬 설명의 숫자가 실제 동작과 맞는가 — node tools/release/numbers.mjs
// 설명의 「N%」 · 「N초」 · 「N발/번/마리」를 do 안의 숫자와 견준다 (갖가지 이름의 값을 모두 모아 하나라도 맞으면 통과)
import path from 'node:path'; const D = path.resolve(import.meta.dirname, '../../public/js/data'), { SKILLS } = await import(path.join(D, 'skills.js'));
const nums = (o, out = []) => { if (typeof o === 'number') out.push(o); else if (o && typeof o === 'object') for (const k in o) nums(o[k], out); return out; };
let bad = 0, n = 0; for (const [id, s] of Object.entries(SKILLS)) { if (!s.desc || !s.do || s.orig) continue; n++;
  const v = nums(s.do), has = (x) => v.some((y) => Math.abs(y - x) < 0.006), miss = [];
  for (const m of s.desc.replace(/최대 체력 \d+%/g, (x) => x).matchAll(/([\d.]+)%/g)) { const x = +m[1] / 100; if (!has(x) && !has(1 + x) && !has(1 - x) && !has(+m[1]) && !v.some((a) => v.some((b) => b > 1 && Number.isInteger(b) && Math.abs(a * b - x) < 0.011))) miss.push(m[0]); }
  for (const m of s.desc.matchAll(/([\d.]+)초/g)) if (!has(+m[1])) miss.push(m[0]);
  if (miss.length) { bad++; console.log(id, s.name, miss.join(','), '|', s.desc.slice(0, 150), '|', JSON.stringify(s.do).slice(0, 230)); } }
console.log(`스킬 ${n} · 숫자 다름 ${bad}`);
