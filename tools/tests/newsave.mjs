// 새 저장은 「옛 저장 고치기」를 거치지 않는다: main.js 가 한 번만 하는 고치기 표시(sv.X = true)가 newSave 에 모두 켜져 있는가
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../public/js/main.js', import.meta.url), 'utf8'), { newSave } = await import(new URL('../../public/js/save.js', import.meta.url).href);
const s = newSave('orc'), flags = [...new Set([...src.matchAll(/if \(!sv\.(\w+)[^)]*\)[^;]{0,120}?sv\.\1 = true/gs)].map((m) => m[1]).concat([...src.matchAll(/sv\.(\w+) = true/g)].map((m) => m[1])))];
const miss = flags.filter((k) => !s[k]); console.log('표시', flags.join(' ')); console.log(miss.length ? 'FAIL 새 저장에 빠짐: ' + miss.join(' ') : 'ALL OK'); process.exit(miss.length ? 1 : 0);
