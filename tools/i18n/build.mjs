// 번역 묶기: ko.json + en/*.json + runtime.js → public/js/i18n.js (index.html이 main.js보다 먼저 읽는다)
// node tools/i18n/build.mjs · 게임 글을 고쳤으면 먼저 node tools/i18n/extract.mjs 로 ko.json을 다시 만들고 en/*.json에 번역을 더한다
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from './extract.mjs';
const HERE = fileURLToPath(new URL('.', import.meta.url));
const ko = JSON.parse(fs.readFileSync(path.join(HERE, 'ko.json'), 'utf8'));
const en = fs.readdirSync(path.join(HERE, 'en')).sort().flatMap((f) => JSON.parse(fs.readFileSync(path.join(HERE, 'en', f), 'utf8')));
if (ko.length !== en.length) throw new Error(`ko ${ko.length} ≠ en ${en.length}`);
const dict = Object.fromEntries(ko.map((k, i) => [k, en[i]]));
// 태그와 함께 뽑힌 조각(placeholder="…" title="…")에서 글자만 따로 넣는다: 화면에는 속성 글자만 나오므로 통째 조각으로는 찾지 못했다
const ATTR = /(?:title|placeholder|aria-label|data-tip|value)="([^"]*)/g;
ko.forEach((k, i) => {
  if (!k.includes('="')) return;
  const a = [...k.matchAll(ATTR)].map((m) => m[1]), b = [...en[i].matchAll(ATTR)].map((m) => m[1]);
  a.forEach((t, j) => { if (/[가-힣]/.test(t) && b[j] != null && dict[t] == null) dict[t] = b[j]; });
});
// 손으로 더한 조각: 코드가 이어 붙여 만든 이름(패시브 각인 「독면역」 = `${nm}면역`)
Object.assign(dict, {
  '그래픽 0x72 (CC0)': 'Graphics 0x72 (CC0)', '글꼴 갈무리 (OFL)': 'Font Galmuri (OFL)', '이펙트 pixelfx (MIT)': 'Effects pixelfx (MIT)',
  화상면역: 'Burn Immunity', 독면역: 'Poison Immunity', '빙결(냉기)면역': 'Freeze (Chill) Immunity', 출혈면역: 'Bleed Immunity', 기절면역: 'Stun Immunity', 둔화면역: 'Slow Immunity',
});
// 문장 틀({0}의 보물 상자 열기 → Open the treasure chest of {0}): 이름 · 숫자가 낀 문장의 어순을 영어로 바꾼다
const tk = JSON.parse(fs.readFileSync(path.join(HERE, 'tpl.json'), 'utf8')), te = JSON.parse(fs.readFileSync(path.join(HERE, 'tpl_en.json'), 'utf8'));
if (tk.length !== te.length) throw new Error(`tpl ${tk.length} ≠ ${te.length}`);
const tpl = tk.map((k, i) => [k, te[i]]);
// 손으로 더한 틀 (같은 낱말이 자리마다 뜻이 다른 것): 칸 = 가방에서는 slot, 거리에서는 tile
tpl.push(['가방 {0}/{1}칸', 'Bag {0}/{1} slots'], ['{0}/{1}칸', '{0}/{1} slots']);
// 핵 단계 능력(coreasc.js tierText): 조사를 함수(jo)로 붙여 뽑히지 않은 글 · 마디(·)마다 따로 번역된다
tpl.push(
  ['{0}초 동안 {1}이 비처럼 쏟아진다 (반경 {2})', '{1} pours down like rain for {0}s (radius {2})'], ['{0}초 동안 {1}가 비처럼 쏟아진다 (반경 {2})', '{1} pours down like rain for {0}s (radius {2})'],
  ['{0}초 동안 내 둘레에 {1}이 쏟아진다', '{1} pours down around you for {0}s'], ['{0}초 동안 내 둘레에 {1}가 쏟아진다', '{1} pours down around you for {0}s'],
  ['공격력 {0}%', '{0}% attack'], ['공격력 {0}%/초', '{0}% attack/s'], ['2~4단계 ×{0}', 'stages 2–4 ×{0}'],
  ['{0}초 숨는다', 'hide for {0}s'], ['다음 한 방 피해 ×{0}', 'next hit damage ×{0}'], ['{0} 꽃이 피어 체력 {1}', '{0} flowers bloom, healing {1}'],
  ['부하 {0}', 'Load {0}'],
  ['내가 선 자리에 덫을 놓는다. 밟은 적은 공격력 {0}% 피해를 받고 {1}초 묶이며 독 {2}중첩. 최대 {3}개. 그림자 {4}.', 'Places a trap where you stand. Enemies stepping on it take {0}% attack damage, are bound {1}s and get {2} poison stacks. Max {3}. Shadow {4}.'],
  ['{0}층의 주인', 'Lord of F{0}'], ['{0}층의 수호자', 'Guardian of F{0}'],
);
fs.writeFileSync(path.join(ROOT, 'js/i18n.js'), `const DICT = ${JSON.stringify(dict)};
const TPL = ${JSON.stringify(tpl)};
` + fs.readFileSync(path.join(HERE, 'runtime.js'), 'utf8'));
console.log(`public/js/i18n.js · 조각 ${ko.length}`);
