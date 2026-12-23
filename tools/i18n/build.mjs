// 번역 묶기: ko.json + en/*.json + runtime.js → public/js/i18n.js (index.html이 main.js보다 먼저 읽는다)
// node tools/i18n/build.mjs · 게임 글을 고쳤으면 먼저 node tools/i18n/extract.mjs 로 ko.json을 다시 만들고 en/*.json에 번역을 더한다
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from './extract.mjs';
import { compose, loadUnits } from './units.mjs';
const { STAGES } = await import(new URL('../../public/js/data/skillstage.js', import.meta.url).href);
const HERE = fileURLToPath(new URL('.', import.meta.url));
const ko = JSON.parse(fs.readFileSync(path.join(HERE, 'ko.json'), 'utf8'));
// 언어: 영어가 기본 · 나머지(중국어 간체 · 러시아어 · 스페인어)는 빈 칸이면 영어로 (2026-12-08 · 스팀에서 많이 쓰는 셋)
export const LANGS = ['en', 'zh', 'ru', 'es'];
const readDir = (l) => (fs.existsSync(path.join(HERE, l)) ? fs.readdirSync(path.join(HERE, l)).sort().flatMap((f) => JSON.parse(fs.readFileSync(path.join(HERE, l, f), 'utf8'))) : []);
const en = readDir('en');
if (ko.length !== en.length) throw new Error(`ko ${ko.length} ≠ en ${en.length}`);
for (const L of LANGS) buildLang(L);
function buildLang(L) {
const xx = L === 'en' ? en : readDir(L), U = L === 'en' ? {} : loadUnits(L), un = (t) => (L === 'en' || !t ? t : compose(t, U, true)); // 마디 사전 (units.mjs)
const pick = (i) => xx[i] || un(en[i]);
if (L !== 'en' && xx.length && xx.length !== ko.length) console.warn(`  ${L}: ${xx.length} ≠ ko ${ko.length} (빈 곳은 영어)`);
const dict = Object.fromEntries(ko.map((k, i) => [k, pick(i)]).filter(([k, v]) => v || k.length <= 2)); // 빈 번역은 넣지 않는다(조사만): 넣으면 그 글이 통째로 사라진다
// 태그와 함께 뽑힌 조각(placeholder="…" title="…")에서 글자만 따로 넣는다: 화면에는 속성 글자만 나오므로 통째 조각으로는 찾지 못했다
const ATTR = /(?:title|placeholder|aria-label|data-tip|value)="([^"]*)/g;
ko.forEach((k, i) => {
  if (!k.includes('="')) return;
  const a = [...k.matchAll(ATTR)].map((m) => m[1]), b = [...pick(i).matchAll(ATTR)].map((m) => m[1]);
  a.forEach((t, j) => { if (/[가-힣]/.test(t) && b[j] != null && dict[t] == null) dict[t] = b[j]; });
});
// 손으로 더한 조각: 코드가 이어 붙여 만든 이름(패시브 각인 「독면역」 = `${nm}면역`)
Object.assign(dict, {
  '그래픽 0x72 (CC0)': 'Graphics 0x72 (CC0)', '글꼴 갈무리 (OFL)': 'Font Galmuri (OFL)', '이펙트 pixelfx (MIT)': 'Effects pixelfx (MIT)',
  화상면역: 'Burn Immunity', 독면역: 'Poison Immunity', '빙결(냉기)면역': 'Freeze (Chill) Immunity', 출혈면역: 'Bleed Immunity', 기절면역: 'Stun Immunity', 둔화면역: 'Slow Immunity',
});
// 스킬 핵 단계 (data/skillstage.js): 이름 · 설명의 영어는 데이터의 en 에 함께 적는다 — 글 통째로 (끝의 % 까지) · 다른 언어도 영어로
for (const S of Object.values(STAGES)) for (let st = 2; st <= 5; st++) { const t = S[st]; if (!t?.en) continue; if (!dict[t.name]) dict[t.name] = un(t.en[0]); dict[t.d] = un(t.en[1]); } // 이미 다른 데서 쓰는 이름(공포 · 되감기 …)은 덮지 않는다 — 덮어서 「2종」이 The Bell로 나왔다
// 문장 틀({0}의 보물 상자 열기 → Open the treasure chest of {0}): 이름 · 숫자가 낀 문장의 어순을 영어로 바꾼다
const tk = JSON.parse(fs.readFileSync(path.join(HERE, 'tpl.json'), 'utf8')), te0 = JSON.parse(fs.readFileSync(path.join(HERE, 'tpl_en.json'), 'utf8'));
const tf = path.join(HERE, `tpl_${L}.json`), te1 = L !== 'en' && fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, 'utf8')) : [];
const te = te0.map((v, i) => te1[i] || un(v));
if (tk.length !== te.length) throw new Error(`tpl ${tk.length} ≠ ${te.length}`);
const tpl = tk.map((k, i) => [k, te[i]]);
// 손으로 더한 틀 (같은 낱말이 자리마다 뜻이 다른 것): 칸 = 가방에서는 slot, 거리에서는 tile
tpl.push(['가방 {0}/{1}칸', 'Bag {0}/{1} slots'], ['{0}/{1}칸', '{0}/{1} slots'], ['{0}등급', 'Grade {0}']); // {0}등급: 공명 제단 핵 목록 (2026-12-16)
// 핵 단계 능력(coreasc.js tierText): 조사를 함수(jo)로 붙여 뽑히지 않은 글 · 마디(·)마다 따로 번역된다
tpl.push(
  ['극한일 때 모든 피해 +{0}', 'In extreme state all damage +{0}'], ['대가: 최대 HP -{0}', 'Cost: max HP -{0}'], ['대시 쿨타임 -{0}', 'Dash cooldown -{0}'], ['맞을 때 얻는 자원 +{0}', 'Resource gained when hit +{0}'], ['빙결에 필요한 냉기 -{0}', 'Chill needed to freeze -{0}'], ['언데드면 흡혈 +{0}', 'Lifesteal +{0} if Undead'], ['얻는 종족 자원 +{0}', 'Race resource gained +{0}'],
  ['{0}초 동안 {1}이 비처럼 쏟아진다 (반경 {2})', '{1} pours down like rain for {0}s (radius {2})'], ['{0}초 동안 {1}가 비처럼 쏟아진다 (반경 {2})', '{1} pours down like rain for {0}s (radius {2})'],
  ['{0}초 동안 내 둘레에 {1}이 쏟아진다', '{1} pours down around you for {0}s'], ['{0}초 동안 내 둘레에 {1}가 쏟아진다', '{1} pours down around you for {0}s'],
  ['공격력 {0}%', '{0}% attack'], ['공격력 {0}%/초', '{0}% attack/s'], ['2~4단계 ×{0}', 'stages 2–4 ×{0}'],
  ['{0}초 숨는다', 'hide for {0}s'], ['다음 한 방 피해 ×{0}', 'next hit damage ×{0}'], ['{0} 꽃이 피어 체력 {1}', '{0} flowers bloom, healing {1}'],
  ['부하 {0}', 'Load {0}'],
  ['내가 선 자리에 덫을 놓는다. 밟은 적은 공격력 {0}% 피해를 받고 {1}초 묶이며 독 {2}중첩. 최대 {3}개. 그림자 {4}.', 'Places a trap where you stand. Enemies stepping on it take {0}% attack damage, are bound {1}s and get {2} poison stacks. Max {3}. Shadow {4}.'],
  ['언데드면 흡혈 +{0}', 'Lifesteal +{0} if Undead'], ['빙결에 필요한 냉기 -{0}', 'Chill needed to freeze -{0}'], ['대시 쿨타임 -{0}%', 'Dash cooldown -{0}%'], ['얻는 종족 자원 +{0}%', 'Race resource gained +{0}%'], // 2026-12-22
  ['극한일 때 모든 피해 +{0}%', 'All damage +{0}% while at the extreme'], ['대가: 최대 HP -{0}%', 'Cost: Max HP -{0}%'], ['맞을 때 얻는 자원 +{0}%', 'Resource gained when hit +{0}%'],
  ['{0}층의 주인', 'Lord of F{0}'], ['{0}층의 수호자', 'Guardian of F{0}'],
);
// 손 조각 · 손 틀의 다른 언어 (hand_<언어>.json: { dict: {한국어: 번역}, tpl: [[틀, 번역]] }) — 없으면 영어 그대로
const hf = path.join(HERE, `hand_${L}.json`);
if (fs.existsSync(hf)) {
  const h = JSON.parse(fs.readFileSync(hf, 'utf8'));
  Object.assign(dict, h.dict || {});
  for (const [k, v] of h.tpl || []) { const at = tpl.findIndex((t) => t[0] === k); if (at >= 0) tpl[at] = [k, v]; else tpl.push([k, v]); }
}
fs.mkdirSync(path.join(ROOT, 'js/i18n'), { recursive: true });
fs.writeFileSync(path.join(ROOT, `js/i18n/${L}.js`), `const DICT = ${JSON.stringify(dict)};
const TPL = ${JSON.stringify(tpl)};
` + fs.readFileSync(path.join(HERE, 'runtime.js'), 'utf8'));
const done = L === 'en' ? ko.length : en.filter((e, i) => xx[i] || !e || compose(e, U) != null).length;
console.log(`public/js/i18n/${L}.js · 조각 ${ko.length} · 번역 ${done} (${Math.round((done / ko.length) * 100)}%)`);
}
// 고르는 곳: 저장한 언어 → 브라우저 언어 → 영어. 한국어가 아니면 그 언어 사전을 곧바로(동기) 읽는다
fs.writeFileSync(path.join(ROOT, 'js/i18n.js'), `// node tools/i18n/build.mjs 가 만든다 · 손으로 고치지 않는다
(() => {
  const OK = ${JSON.stringify(['ko', ...LANGS])};
  let L = null; try { L = localStorage.getItem('lang'); } catch { /* 저장소 막힘 */ }
  if (!OK.includes(L)) { const n = (navigator.language || '').toLowerCase(); L = n.startsWith('ko') ? 'ko' : n.startsWith('zh') ? 'zh' : n.startsWith('ru') ? 'ru' : n.startsWith('es') ? 'es' : 'en'; }
  window.__lang = L;
  if (L !== 'ko') document.write('<script src="js/i18n/' + L + '.js"><' + '/script>'); else koJosa();
` + fs.readFileSync(path.join(HERE, 'josa.js'), 'utf8') + `})();
`);
