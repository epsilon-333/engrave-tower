// NPC 대사 · 튜토리얼 · 안내 글을 한 문서로 모은다 → docs/DIALOGUE.md (손으로 고치지 않는다 · 게임 데이터가 바뀌면 다시 돌린다)
// node tools/talkdoc.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const js = (p) => import(pathToFileURL(join(root, 'public/js', p)).href);
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= globalThis;

const { TALKERS, TOPICS, BOND } = await js('data/talk.js');
const { JOURNEY, GIVERS } = await js('data/journey.js');
const { PROLOGUE } = await js('data/prologue.js');
const { GUIDEBOOK, GB_CATS } = await js('data/guidebook.js');
const { SANCT_LIFE } = await js('data/sanctums.js');
const { tutTexts } = await js('ui/tutorial.js');

const out = [];
const P = (s = '') => out.push(s);
const clean = (s) => String(s).replace(/<kbd>(.*?)<\/kbd>/g, '[$1]').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const li = (s, pre = '- ') => P(pre + clean(s));
const quote = (arr) => (Array.isArray(arr) ? arr : [arr]).filter(Boolean).forEach((s) => li(s));

P('# 아르케 · NPC 대사 · 튜토리얼 모음');
P();
P(`게임 데이터에서 그대로 뽑았다 (\`node tools/talkdoc.mjs\` · ${new Date().toISOString().slice(0, 10)}). 손으로 고치지 말고 게임 쪽을 고친 뒤 다시 돌린다.`);
P();
P('차례: 1. 첫걸음 · 튜토리얼 · 2. 여정 대사 · 3. 마을 사람 여덟 · 4. 종족 성지 · 5. 마을 말풍선 · 왕도 사람 · 6. 모험 안내서');
P();

// ───── 1. 첫걸음 · 튜토리얼 ─────
P('## 1. 첫걸음 · 튜토리얼');
P();
P('### 첫걸음 (장 · 목표)');
PROLOGUE.forEach((c, i) => li(`${i + 1}장 「${c.name}」: ${c.goal}`));
P();
P('### 화면 아래 안내 줄 (몸풀기 · 처음 알림 · 창 안내 · 첫 각인 안내)');
const TT = tutTexts().map(clean);
TT.slice(0, 2).forEach((t) => li(`${t} (지금은 아래 줄 대신 왼쪽 위 첫걸음 판에 키와 함께)`));
for (const t of [...new Set(TT.slice(2))]) li(t);
P();

// ───── 2. 여정 ─────
P('## 2. 여정 대사');
P();
P('맡기는 사람: ' + Object.entries(GIVERS).map(([id, g]) => `${g.name}(${id})`).join(' · '));
P();
JOURNEY.forEach((j, i) => {
  P(`### 여정 ${i + 1}. ${clean(j.title)}`);
  if (j.giver) P(`맡기는 사람: **${GIVERS[j.giver]?.name || j.giver}**${j.autoReport ? ' (알리러 가지 않아도 끝)' : ''}`);
  if (j.hint) P(`안내: ${clean(j.hint)}`);
  if (j.talk?.length) { P(); P('맡길 때:'); quote(j.talk); }
  if (j.report?.length) { P(); P('알릴 때:'); quote(j.report); }
  P();
});

// ───── 3. 마을 사람 ─────
P('## 3. 마을 사람 여덟 (바람결 마을)');
P();
P('친밀도 단계: ' + BOND.map((b) => `${b.name}(${b.at})`).join(' → '));
P();
const TOPIC_NAME = Object.fromEntries((TOPICS || []).map((t) => [t.id, t.name]));
const PART = { morning: '아침', day: '낮', night: '밤' };
for (const [id, T] of Object.entries(TALKERS)) {
  P(`### ${T.name}`);
  if (T.first) { P('처음 만날 때:'); li(T.first); P(); }
  if (T.greet) { P('인사:'); for (const [k, v] of Object.entries(T.greet)) (Array.isArray(v) ? v : [v]).forEach((s) => li(`(${PART[k] || k}) ${s}`)); P(); }
  if (T.chat) { P('잡담 (친밀도 단계마다):'); T.chat.forEach((arr, i) => (Array.isArray(arr) ? arr : [arr]).forEach((s) => li(`(${BOND[i]?.name || i + 1}) ${s}`))); P(); }
  if (T.rumor) { P('근처 소문:'); quote(T.rumor); P(); }
  if (T.topic) { P('이야기 주제:'); for (const [k, v] of Object.entries(T.topic)) li(`「${TOPIC_NAME[k] || TALKERS[k]?.name || k}」 ${v}`); if (T.unknown) li(`(모르는 주제) ${T.unknown}`); P(); }
  if (T.mile) { P('탑 업적을 들었을 때:'); for (const [k, v] of Object.entries(T.mile)) li(`(${k}) ${v}`); P(); }
  if (T.gift) { P('선물 (친한 사이):'); li(T.gift); P(); }
  if (T.job) { P('일거리:'); for (const [k, v] of Object.entries(T.job)) li(`(${k}) ${v}`); P(); }
  const known = new Set(['name', 'art', 'first', 'greet', 'chat', 'rumor', 'topic', 'unknown', 'mile', 'gift', 'job', 'jobs']);
  for (const [k, v] of Object.entries(T)) if (!known.has(k) && (typeof v === 'string' ? /[가-힣]/.test(v) : Array.isArray(v) && v.some((s) => typeof s === 'string' && /[가-힣]/.test(s)))) { P(`${k}:`); quote(v); P(); }
}

// ───── 4. 종족 성지 ─────
P('## 4. 종족 성지');
P();
for (const [race, L] of Object.entries(SANCT_LIFE || {})) {
  const strs = [];
  const walk = (v, path) => {
    if (typeof v === 'string') { if (/[가-힣]/.test(v) && !/^p_/.test(v)) strs.push([path, v]); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, path));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  };
  walk(L, '');
  if (!strs.length) continue;
  P(`### ${L.leader?.name || race}`);
  let last = '';
  for (const [path, s] of strs) { if (path === 'leader.name') continue; if (path !== last) { P(); P(`${path}:`); last = path; } li(s); }
  P();
}

// ───── 5. 말풍선 · 왕도 ─────
P('## 5. 마을 말풍선 · 왕도 사람');
P();
const main = readFileSync(join(root, 'public/js/main.js'), 'utf8');
const lit = (name, open, close) => { const a = main.indexOf(`const ${name} = ${open}`); if (a < 0) return null; let d = 0, i = main.indexOf(open, a); for (let j = i; j < main.length; j++) { if (main[j] === open) d++; else if (main[j] === close && --d === 0) return Function(`return ${main.slice(i, j + 1)}`)(); } return null; };
const BARK = lit('BARK_GAME', '[', ']');
if (BARK) { P('### 지나갈 때 머리 위 말풍선'); quote(BARK); P(); }
const CAP = lit('CAP_LINES', '{', '}');
if (CAP) {
  const POLW = /녹타리스|반란|하수구|수배|현상|처형|밀수|세리|세금|간수|감옥|죄수|별을 읽은|또 하나의 도시|작위|공훈|화약|금고/; // 정치를 뺀 지금 게임에서 나오는 말만 (capitalTalk)
  P('### 왕도 사람 (정치를 뺀 지금 나오는 말만)');
  li('(성문 대장) "왕도 아우렐리온이오. 길드 회관과 용병소는 광장 양쪽이오."');
  li('(성문 대장) "서문 밖으로 가면 각인의 탑이오."');
  for (const [id, arr] of Object.entries(CAP)) for (const s of arr) if (!POLW.test(s)) li(`(${id.replace(/^cap_/, '')}) ${s}`);
  P();
}

// ───── 6. 모험 안내서 ─────
P('## 6. 모험 안내서');
P();
const CAT = Object.fromEntries((GB_CATS || []).map((c) => [c.id, c.name]));
let cat = '';
for (const e of GUIDEBOOK) {
  if (e.cat !== cat) { cat = e.cat; P(`### ${CAT[cat] || cat}`); P(); }
  P(`**${e.title}**`);
  (e.body || []).forEach((s) => li(String(s).replace(/\[(Key|Mouse)?([A-Za-z0-9]+)\]/g, '[$2]')));
  P();
}

writeFileSync(join(root, 'docs/DIALOGUE.md'), out.join('\n'));
console.log('docs/DIALOGUE.md', out.length, '줄');
