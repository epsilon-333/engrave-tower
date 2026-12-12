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
P('차례: 0. 맥락 (먼저 읽기) · 1. 첫걸음 · 튜토리얼 · 2. 여정 대사 · 3. 마을 사람 여덟 · 4. 종족 성지 · 5. 마을 말풍선 · 왕도 사람 · 6. 모험 안내서');
P();

// ───── 0. 맥락: 다른 사람(다른 AI)이 이 문서만 읽고도 대사를 고칠 수 있게 ─────
P(`## 0. 맥락 (대사를 고치거나 새로 쓰기 전에 먼저 읽기)

### 게임
- **아르케(ARCHE)**: 2D 도트 액션 RPG. 혼자 하는 게임. 위에서 내려다보는 시점. 영어가 기본 언어(이 문서의 한국어 대사를 번역해 쓴다).
- 무대는 섬 하나. 섬 한가운데에 **각인의 탑**이 있다(100층, 꼭대기가 빛난다. 누가 왜 지었는지는 아무도 모른다).
- 탑은 **성인이 되어야 들어갈 수 있다.** 이것이 이 세계의 규칙이다(마을 법이 아니라 세상 모두가 아는 규칙).
- 탑 안: 층마다 몬스터. 5층마다 **수호자**, 10층마다 **구역의 주인**. 주인을 쓰러뜨리면 **체크포인트**(다음엔 그다음 층부터). 탑 안엔 상점 · 쉼터가 없고, 회복은 **요리와 물약뿐**.
- **핵과 각인**: 몬스터가 쓰러질 때 드물게 그 몬스터의 「핵」을 떨군다. 핵을 **공명 제단**에서 스킬 칸에 끼우면 그것이 **각인**이 되어 스킬 · 능력이 생긴다. 핵은 한 번 얻으면 없어지지 않는다(빼도 다시 끼울 수 있다). 같은 핵 둘을 **작업대**에서 합치면 단계가 오른다.
- **레벨은 도감으로 오른다**(사냥 경험치가 아니다): 처음 보는 몬스터 · 처음 가는 곳 · 기록 · 사람.
- 탑을 오를수록 섬의 지역 · 체계가 열린다: 5층 낚시 · 10층 이끼 숲 · 물안개 해안 · 독늪 · 종족 성지 / 15층 이끼 동굴 / 20층 폐허 도시 · 원시림 · 화산 · 농사 · 동료 / 30층 황야 · 바위산 · 항해 · 탈것 · 레이드 / 40층 서리 설원 · 그림자 묘지 / 50층 협곡 · 서약.

### 주인공
- **바람결 마을**(섬 남쪽의 작은 마을)에서 나고 자랐다. 마을 사람 모두가 어릴 때부터 안다. **처음 보는 사람처럼 대하면 안 된다.**
- 종족은 플레이어가 고른다(마법사 · 엘프 · 기사(인간) · 오크 · 언데드 · 암살자 · 공룡 수인 · 용족). 마을 사람과 종족이 다를 수 있다(촌장: 「여기서 자랐어도 피는 못 속인다」).
- **게임 첫날 = 주인공이 성인이 되는 날.** 꿈(탑 꼭대기의 빛)에서 깨어나 내 집에서 눈을 뜬다. 문 앞에서 촌장이 기다린다. 오늘부터 탑에 들어갈 수 있고, 그 준비를 한다.
- 주인공에게 특별한 표식 · 문양 · 선택받은 운명 같은 것은 **없다**. 그냥 성인이 된 마을 아이다. (예전 설정 「팔의 문양이 깨어났다」는 버렸다.)
- 주인공은 말을 하지 않는다(대사는 모두 NPC 쪽).

### 첫날 흐름 (첫걸음 7장)
1. 집에서 눈뜨기 → 2. 문 앞의 촌장: 성인 축하 · 탑 이야기 · 「북쪽 평원에서 다섯 마리」 → 3. 시작 평원에서 사냥 → 촌장에게 알리면 **종족의 핵**을 받는다(촌장이 「네가 성인이 되는 날 주라고 맡아 둔 것」) → 4. 공명 제단의 루네와 첫 핵 끼우기 → 5. 탑 문 앞에 서기 → 6. 탑 1층 → 7. 5층 수호자(가면 쓴 고블린 족장).

### 대사가 나오는 때 (중요: 이 조건을 모르면 상황에 안 맞는 말을 쓰게 된다)
- **여정(맡길 때 / 알릴 때)**: 그 여정 차례가 되었을 때 딱 한 번. 순서는 2장의 번호대로. 「알릴 때」는 일을 마친 뒤.
- 마을 사람에게 말을 걸면 **인사**가 먼저 나온다:
  - **처음 만날 때**: 그 사람과 말 걸기 메뉴로 처음 이야기할 때 한 번. **게임 첫날이 아닐 수도 있다**(몇 주 뒤일 수도). 그래서 「오늘 성인이 됐구나」가 아니라 「성인이 됐다면서」처럼 쓴다. 이미 아는 사이라는 걸 잊지 말 것.
  - **탑 업적을 들었을 때**: 그 업적(5층 수호자 · 10/20/30/50층 주인 · 꼭대기)을 이룬 뒤 처음 말을 걸 때 한 번. 여러 개를 한꺼번에 이뤘으면 가장 높은 것 하나만.
  - 그 밖엔 **아침(5~11시) / 낮 / 밤(20~5시) 인사** 중 하나(날마다 바뀐다).
- **잡담**: 친밀도 단계마다 다른 묶음에서 돌아가며. 단계가 오를수록 자기 이야기를 조금씩 꺼낸다. 아직 안 열린 지역 · 체계를 당연한 듯 말하지 않는다.
- **근처 소문**: 게임 요령을 사람 말투로. 언제든 나오므로 특정 시점(「오늘」 「방금」)을 박지 않는다. 틀린 정보 금지(아래 「사실 확인」).
- **이야기 주제**: 늘 아는 셋(각인의 탑 · 핵 · 던전) + 만나 본 마을 사람. 주제에 대한 그 사람의 한마디.
- **일거리**: 사람마다 하루 하나(사냥 · 가져오기 · 낚시 · 처음 보는 몬스터 · 던전 정복). 맡길 때 / 하는 중(wait) / 다 했을 때(done).
- **선물**: 「친한 사이」가 되면 한 번.
- 친밀도: 하루 첫 잡담 +3 · 하루 첫 주제 +1 · 일거리 +6.

### 마을 사람 (성격 · 말투 · 관계)
- **촌장**(이름 없음): 무뚝뚝한 반말, 짧게. 젊을 때 가르와 탑에 올라 **9층에서 돌아섰다**(가르가 다쳐서 업고 내려왔다. 본인은 절대 그렇게 말 안 한다). 흰 염소 「보리」(뿔 하나 부러짐)가 늘 울타리를 넘는다. 지붕이 샌다. 토비 가게에 외상. 속정이 깊다. 주인공을 키우다시피 한 어른. 주인공 종족의 핵을 맡아 두었다.
- **각인사 루네**(공명 제단): 수다스럽고 들뜬 해요체. 젊은 여자(에일을 「언니」, 토비는 루네를 「언니」). 성인 되던 해 제단 할머니가 돌아가셔서 제단을 맡느라 탑엔 못 갔다. 촛불을 잔뜩 켠다(한 달에 이백 개). 핵마다 이름을 붙인다. 에일에게 빌린 책 『공명의 원리』 3권을 반년째 안 돌려줬다. 손님을 「손님」이라 부른다(제단 일 버릇). 핵 이야기를 시작하면 길다.
- **대장장이 브론**: 말이 아주 짧다(단문, 마침표). 성인 되던 날 탑 문 앞까지 갔다가 돌아와 망치를 잡았다. 루네 촛불 때문에 몰래 문 옆에 물통을 갖다 놨다. 왕도의 갑옷쟁이 펠릭스를 은근히 인정. 토비가 외상을 사과로 갚는다.
- **잡화점 주인 토비**: 장사꾼 해요체, 밝고 계산적이지만 겁이 많다. 젊다. 장부 세 권(물건 · 돈 · 촌장님). 왕도 2호점이 꿈. 몬스터가 무섭다.
- **사서 에일**(서고): 졸린 듯 조용한 해요체, 건조한 농담. 서고를 십 년째. 잠을 안 자면서 자는 척한다(사람들이 말을 덜 걸게). 도감을 「소설」이라 부른다.
- **의뢰인 마르코**: 모든 걸 「거래」라 부르는 상인 해요체. 숫자 4를 안 쓴다(수수료 삼 할 구 푼). 예전에 배가 가라앉아 이 마을 어부가 건져 줘서 눌러앉았다.
- **교관 가르**(수련장): 모든 문장이 느낌표, 큰 소리 반말. 팔굽혀펴기. 촌장과 젊을 때 탑에 올랐고 9층에서 무릎을 다쳤다. 귀가 좀 어둡다.
- **소문꾼 테오**: 「~하오」 하오체. 소문은 반만 맞는다. 예전에 왕도에서 이 일을 하다 촌장이 받아 줘서 이 마을에 왔다(마을 사람 중 늦게 온 편이지만 주인공은 안다). 소문은 돈(◆15)을 받는다.

### 쓰는 규칙 (사용자가 정한 것)
- 사람이 하는 말처럼. **설명조 · AI 같은 말투 금지.** 게임 시스템을 설명서처럼 늘어놓지 않는다(필요하면 그 사람 성격에 녹여서 한 가지만).
- 짧게. 괄호 덧말 · 변명 같은 부연 금지.
- **억지 이야기 금지**: 큰 줄거리 · 비밀 음모 없음. 탑의 정체는 아무도 모른다. 작은 사연 · 작은 수수께끼만.
- **금지 소재**: 문신 이야기, 「문양이 깨어났다」 · 선택받은 자 · 운명, 정치 · 반란 · 녹타리스 · 녹트 하벤, 세린(빠진 인물).
- 처음 보는 사이처럼 굴지 않는다(주인공은 이 마을 사람).
- 용어: 각인 · 핵 · 공명 제단 · 수호자 · 주인 · 체크포인트 · 도감 · 작업대 · 일거리 · 여정.

### 사실 확인 (소문 · 요령을 쓸 때 틀리기 쉬운 것)
- 회복: 탑 안에서는 요리(H)와 물약(Z)뿐. 둘은 대기시간 8초를 같이 쓴다. 먹고 마시는 동안 느려지고 맞으면 끊긴다.
- 몬스터 특성: 방패(정면이 단단 · 등 뒤에 약함 · 느리게 돈다) · 석화(돌이 되면 5초간 거의 안 다침) · 갑각(껍질이 깨지기 전엔 잘 안 들어감) · 돌진꾼(벽에 박으면 기절) · 분열 · 죽은 척 · 도움 요청 · 치유사 · 폭탄 · 은신 · 땅굴 · 마법.
- 「거대한 · 광폭한 · 독성 · 흡혈 · 얼어붙은」 접두어가 붙은 강화 몬스터가 있다.
- 5층 수호자 = 가면 쓴 고블린 족장(남은 졸개를 제물로 터뜨린다 → 졸개부터 치운다). 10층 주인 = 이끼 골렘. 15층 = 늪 마녀. 20층 = 슬라임 왕. 25층 = 용암 거북.
- 던전(굴): 층마다 열쇠지기 → 마지막 층 봉인된 문 → 우두머리. 처음 정복하면 보상이 크다.
- 낚시는 5층을 넘어야, 농사는 20층을 넘어야 열린다.
`);


// ───── 1. 첫걸음 · 튜토리얼 ─────
P('## 1. 첫걸음 · 튜토리얼');
P();
P('### 첫걸음 (장 · 목표)');
P('왼쪽 위 여정 판에 「첫걸음 n/7 · 장 이름」과 목표로 보인다. 5층 수호자를 넘으면 마무리 창.');
PROLOGUE.forEach((c, i) => li(`${i + 1}장 「${c.name}」: ${c.goal}`));
P();
P('### 화면 아래 안내 줄 (몸풀기 · 처음 알림 · 창 안내 · 첫 각인 안내)');
P('처음 그 상황이 된 순간 한 번(적이 다가옴 → 공격 · 빨간 예고 → 구르기 · 체력 40% 아래 → 물약 …). 한 번에 하나, 한 줄.');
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
const MILE_NAME = { f5: '5층 수호자를 넘은 뒤', lord1: '10층 주인을 쓰러뜨린 뒤', lord2: '20층 주인을 쓰러뜨린 뒤', lord3: '30층 주인을 쓰러뜨린 뒤', lord5: '50층 각인의 왕을 쓰러뜨린 뒤', top: '100층 꼭대기에 닿은 뒤' };
const JOB_NAME = { kill: '맡길 때 · 몬스터 사냥', dungeon: '맡길 때 · 던전 정복', bring: '맡길 때 · 물건 가져오기', fish: '맡길 때 · 낚시', codex: '맡길 때 · 처음 보는 몬스터', wait: '하는 중에 말 걸면', done: '다 하고 알리면' };
for (const [id, T] of Object.entries(TALKERS)) {
  P(`### ${T.name}`);
  if (T.first) { P('처음 만날 때:'); li(T.first); P(); }
  if (T.greet) { P('인사:'); for (const [k, v] of Object.entries(T.greet)) (Array.isArray(v) ? v : [v]).forEach((s) => li(`(${PART[k] || k}) ${s}`)); P(); }
  if (T.chat) { P('잡담 (친밀도 단계마다):'); T.chat.forEach((arr, i) => (Array.isArray(arr) ? arr : [arr]).forEach((s) => li(`(${BOND[i]?.name || i + 1}) ${s}`))); P(); }
  if (T.rumor) { P('근처 소문:'); quote(T.rumor); P(); }
  if (T.topic) { P('이야기 주제:'); for (const [k, v] of Object.entries(T.topic)) li(`「${TOPIC_NAME[k] || TALKERS[k]?.name || k}」 ${v}`); if (T.unknown) li(`(모르는 주제) ${T.unknown}`); P(); }
  if (T.mile) { P('탑 업적을 들었을 때:'); for (const [k, v] of Object.entries(T.mile)) li(`(${MILE_NAME[k] || k}) ${v}`); P(); }
  if (T.gift) { P('선물 (친한 사이):'); li(T.gift); P(); }
  if (T.job) { P('일거리:'); for (const [k, v] of Object.entries(T.job)) li(`(${JOB_NAME[k] || k}) ${v}`); P(); }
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
