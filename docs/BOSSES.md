# 탑 보스 스무 마리 설계 (2026-12-24)

사용자: 「걍 싸우는 게 기본 틀」 · 「부차적인 설명 없이 눈으로」 · 「이펙트만 다르고 내용은 똑같은 게 너무 많다 · 몇 개는 겹쳐도 되지만 개성이 없어지면 안 된다」 · 「공장관리자는 천재라 지형지물을 적재적소에」 · 「다 설계하고 다 고쳐」

## 모든 보스가 지키는 것
1. **몸짓 → 번쩍 → 공격 → 빈틈.** 기술마다 준비 자세가 다르고, 치기 직전 무기 끝이 한 번 번쩍이고, 큰 공격 뒤에는 눈에 보이는 빈틈이 있다. 안내 글은 없다.
2. **걸음이 다르다.** 예전엔 거의 모두 족장처럼 옆걸음을 쳤다. 보스마다 제 걸음(`sim/gait.js`)이 있다.
3. **기술은 열 개 남짓 · 서로 이어진다.** 앞 기술이 나를 몰아넣은 자리에 뒤 기술이 온다(`sim/flow.js` `FLOW`).
4. **같은 내용은 한두 보스만 갖는다.**

| 같은 내용 | 갖는 보스 |
|---|---|
| 빈 틈으로 지나는 물결 | 10 이끼 골렘 · 80 바다의 왕(해일) |
| 나를 가두기 | 5 족장(말뚝) · 90 파라오(관) |
| 내 자리에 떨구기 | 30 뿔 기사 · 65 공장관리자 · 나머지는 많아야 하나 |
| 땅속에서 쫓아와 솟기 | 75 해룡 · 85 채찍꾼 |
| 졸졸 쫓아오는 것 | 50 사령술사(혼불) · 55 폭풍 새(회오리) |
| 던졌다 되돌아오기 | 70 뇌철 군주 · 95 달의 기사 |
| 끌어당기기 | 45 시체골렘 · 70 뇌철 군주 |
| 붙잡아 메치기 · 떨어뜨리기 | 45 시체골렘(뻗은 팔) · 55 폭풍 새(발톱) |
| 도는 탄막 | 25 용암 거북 |
| 벽에 튕기며 구르기 | 25 용암 거북(등딱지) |
| 부하를 먹고 회복 | 45 시체골렘 · 50 사령술사(바치기) |
| 불 고리에 함께 갇히기 | 30 뿔 기사 |

## 한눈에

| 층 | 보스 | 한마디 | 걸음 | 나에게 시키는 것 | 빈틈 |
|---|---|---|---|---|---|
| 5 | 가면 족장 | 사냥꾼 | 옆걸음 · 물러섬 | 몰아넣기 뒤의 덮치기를 읽는다 | 세 번 뛴 뒤 · 벽에 박은 뒤 |
| 10 | 이끼 골렘 | 느리고 큰 한 방 | 쿵 · 쿵 곧장 | 크게 드는 것을 보고 한 번에 비킨다 | 주먹이 땅에 박힌 동안 |
| 15 | 늪 마녀 | 땅을 빼앗는다 | 멀찍이 · 늪 위로 | 마른 땅을 골라 딛는다 | 마른 땅에 내려앉았을 때 |
| 20 | 슬라임 왕 | 통통 튀며 덮친다 | 뛰어서만 움직인다 | 그림자를 보고 비킨다 | 철퍼덕 퍼졌을 때 |
| 25 | 용암 거북 | 밀고 오는 벽 | 곧장 · 멈추지 않는다 | 돌에 처박게 만든다 | 뒤집혔을 때 |
| 30 | 뿔 기사 | 쉬지 않는 돌진 | 빠르게 곧장 | 끌어들였다 비킨다 | 뿔이 박혔을 때 |
| 35 | 서리 눈사람 | 던지고 미끄러진다 | 뒤뚱뒤뚱 · 얼음 위에선 쌩 | 얼음판을 읽고 선다 | 벽에 처박혔을 때 |
| 40 | 얼음 여왕 | 멀리서 부린다 | 멀리 미끄러지듯 돈다 | 탄 사이로 파고든다 | 왈츠 끝의 인사 |
| 45 | 시체골렘 | 붙잡고 끈다 | 질질 끌다 와락 | 팔이 닿지 않게 무덤 뒤에 서고 · 웅덩이 곁을 피한다 | 팔이 벽에 박혔을 때 · 엎어졌을 때 |
| 50 | 사령술사 | 부하 뒤에 숨는다 | 부하 뒤로 숨는다 | 부하부터 벤다 | 부하가 다 쓰러졌을 때 |
| 55 | 폭풍 새 | 스치고 간다 | 나를 크게 감아 돈다 | 스치고 내려앉는 자리로 쫓아가 친다 | 내려앉아 숨을 고를 때 · 부리째 박혔을 때 |
| 60 | 하늘 고래 | 밀어낸다 | 가운데를 지킨다 | 떨어지지 않게 자리를 잡는다 | 배로 떨어졌을 때 |
| 65 | 공장관리자 | 천재 | 기계를 사이에 두고 선다 | 내 자리를 읽히지 않고 · 제 기계에 당하게 한다 | 제 기계에 당했을 때 |
| 70 | 뇌철 군주 | 밀고 당긴다 | 둥실 떠서 천천히 | 힘을 거슬러 움직인다 · 끌려가다 구른다 | 과열 · 벽에 들러붙었을 때 |
| 75 | 해룡 | 사라졌다 솟는다 | 구불구불 | 물결을 보고 자리를 읽는다 | 숨을 고르러 올라왔을 때 |
| 80 | 바다의 왕 | 삼지창과 물 | 천천히 곧장 | 숨 쉴 땅을 지키며 싸운다 | 삼지창을 던졌을 때 |
| 85 | 전갈 채찍꾼 | 채찍 끝이 아프다 | 채찍 끝 거리를 지킨다 | 안으로 파고든다 | 채찍이 땅에 박혔을 때 |
| 90 | 파라오 | 그림글자가 켜진 차례로 | 거의 움직이지 않는다 | 켜진 차례를 읽는다 | 큰 부름 뒤 |
| 95 | 부서진 달의 기사 | 들고 · 멈추고 · 벤다 | 한 걸음씩 곧장 | 서두르지 않는다 · 벤 자국에서 나온다 | 도끼를 뽑는 동안 |
| 100 | 일식의 왕 | 마지막 | 1단계는 거의 안 걷는다 | 앞에서 배운 것을 섞어 쓴다 | 해를 잃었을 때 |

## 보스마다 (남기는 기술 · 이어지는 순서 · 빈틈)

코드의 기술 이름으로 적는다. 「뺌」은 다른 보스와 내용이 겹치거나 그 보스답지 않은 것 — 코드는 남기고 고르지만 않는다(`CUT`, sim/rites.js).

- **5 가면 족장** — 그대로(2026-12-24에 먼저 고침).
- **10 이끼 골렘** — 남김: punch(주먹이 땅에 박힌다) · butt · stomp · scatter · charge · jump · throw · ripple · clap · shell · repair · sig(바위 받아치기). 뺌: spear · bloom · faces · meteor. 이음: charge 벽 → repair / jump → scatter / stomp 기절 → punch. 빈틈: punch 뒤 주먹을 뽑는 동안 · jump 착지 뒤 무릎.
- **15 늪 마녀** — 남김: melee · wave · swamp(땅까지 늪이 된다) · croc(물 · 늪 속으로만 헤엄쳐 와 물가에서 문다) · roots · bind(사방에서 휘감는 우리) · orbs · orbFan · ring(터진 자리가 늪이 된다) · broom(약병 자리도 늪) · trap(마른 땅에만) · spray. 뺌: circle · doll · cauldron · mush. 이음: swamp → croc / bind → roots · spray / wave → 밀려난 자리에 swamp. 빈틈: 빗자루에서 마른 땅에 내려 지팡이에 기댄 동안.
- **20 슬라임 왕** — 남김: slam · lash · ball · big · rain(떨어진 공이 내 쪽으로 한 번 더 튄다) · sink · puff · bounce(마지막은 화면 위로 솟아 그림자가 나를 쫓다 덮친다) · pools(제 점액 길이 왕 쪽부터 차례로 솟는다) · pair(3단계: 갈라진 둘이 양쪽에서 뛰어들어 부딪힌다) · sig(삼키기: 누를수록 배가 부풀다 터진다). 뺌: wave · toss · spin · grab · call · roll · gulp. 이음: rain · ball → bounce / sink → lash. 빈틈: 크게 덮친 뒤 · 터진 뒤 납작하게 퍼진 동안. 예고: 그림자 = 위에서 덮친다 · 젖은 점액막 = 땅에서 솟는다.
- **25 용암 거북** — 다 고침(2026-12-24). 남김: slam · bash · breath · orbs · charge · spikes · rocks · shell · inhale · erupt · heat · (bombs · crawl은 이음과 멀 때만). 뺌: wyrm · blade · spout. 이음: rocks → charge / bash → charge / slam → crawl / erupt → bombs. 검보라 돌 하나를 두 가지로 쓴다 — 거북이 처박히면 돌은 부서지고 뒤집힌다 · 열기를 뿜을 때는 그 뒤에 숨는다(돌은 남는다). 앞을 막아서면 몸으로 밀고 간다. 빈틈: 뒤집힘(1.5초 ×1.5) · 등딱지 날기 뒤 휘청 · 열기를 뿜고 난 뒤 엎드려 김을 뺀다.
- **30 뿔 기사** — 다 고침(2026-12-24). 남김: butt · rush(연속 펀치를 되살렸다) · spin · leap · dash · slash · wave · rain · pillars · ignite · cage · flare · sig(투우). 뺌: gore · tornado · orb. 이음: rush → butt / butt 맞힘 → dash · slash / leap → spin · 불 고리 안이면 butt / cage → leap · butt. 빈틈: 박치기를 비키면 뿔이 땅에 박혀 버둥(1초) · 투우를 끝까지 비키면 3.2초 · 분출 뒤 무릎에 손을 짚고 헐떡. 방: 가운데가 트인 둥근 투우장.
- **35 서리 눈사람 (다 고침)** — 남김 열하나: butt · slam(엉덩방아 자리가 얼음판) · breath · throw/fan · roll · adds · slide · domino · hole · fort. 뺌: hat · gifts · saws · globe · rain. 예고: 붉은 줄 대신 바닥에 눈 결정이 자란다(다 자란 자리 = 맞는 자리). 이음: slam 얼음판 → slide · breath로 밀고 → throw · butt로 튕기고 → roll · roll 뒤를 따라 → slide(2단계~) · hole → fan. 빈틈: slide로 벽 · 기둥에 처박히면 무너졌다 다시 뭉친다(2.3초 · ×1.4) · domino · fort 뒤 모자로 부채질.
- **40 얼음 여왕 (다 고침)** — 남김 아홉: wall(밀쳐 내고 2단계부터 밀려난 자리에 고드름) · spikes(단계마다 내 쪽으로 한 번 더 가지를 친다) · lance(등 뒤에 떠서 겨누던 창이 그대로 날아온다) · chunk · icicles · ring · crush · waltz · blink. 뺌: fan · mirrors · rose · chandelier · zero · 얼음 혜성. 예고: 무도회장 바닥의 마름모 타일이 켜진다 = 결정이 솟는 자리 · 커지는 그림자 = 위에서 떨어진다 · 창끝에서 달리는 빛 = 이제 날아온다. 이음: wall 맞힘 → lance / 밀치지 못하면 → blink → lance / crush → lance / spikes → chunk. 걸음: 멀리(160) 스케이트처럼 미끄러지며 돈다 · 방향을 바꿀 때 한 바퀴. 빈틈: waltz 끝의 깊은 인사(1.5초 · ×1.35) · ring 뒤. 방: 바둑판 마름모 바닥의 넓은 홀.
- **45 시체골렘 (다 고침)** — 남김 열하나: hook · upper(띄운다) · slam(떨어질 자리를 내리찍는다) · grab(왼팔이 쭉 늘어나 나를 끌어온다) · rush(두 팔을 벌리고 와락) · toss(떨어진 자리가 독 웅덩이 · 2단계부터 거기서 좀비) · breath(안개가 남는다) · adds · eat(팔을 뻗어 부하를 잡아다 먹는다 · 세게 맞으면 놓친다) · stomp(안 → 밖 세 겹) · burst(살덩이가 기어 돌아올 때까지 갈비만 남는다) · sig(기어오는 팔) · 가짜 죽음과 문. 잡히면 치켜들어 메치거나 곁의 독 웅덩이에 던진다. 뺌: drop · maggot · roll · spikes(40층 가시와 내용이 같아서). 예고: 땅이 썩어 들어가는 자리 = 맞는 자리 · 기어 오는 핏줄 = 팔이 뻗을 쪽(무덤 앞에서 끊긴다). 이음: hook → upper → slam / toss → grab / breath → 안개 속에서 grab. 빈틈: 헛친 팔이 무덤 벽에 박혔을 때(1.4~1.7초) · 와락에 헛디뎌 엎어졌을 때 · 몸을 터뜨린 뒤.
- **50 사령술사 (다 고침)** — 부하가 방패이고 무기다. 기술 열하나: raise(지팡이에서 달려간 혼불 금이 무덤을 열고 해골이 나와 앞에 벽처럼 선다 · 뼈 더미가 있으면 그 자리에서 도로 일어난다) · archers(곁에 궁수) · order(지팡이로 가리키면 부하 머리에 불이 붙고 차례로 뛰어든다 · 헛디디면 엎드린다) · lance(머리 위에서 뼈가 모여 창이 되고 · 내 뒤에 꽂힌 창에서 해골이 일어난다) · wraith(벽을 지나는 망령) · hands(무덤 손) · swipe · boom(쓰러진 부하의 뼈 더미가 떨다 터진다) · chain(2단계~ 받는 피해 절반) · sac(부하를 띄워 끌어다 마신다) · giant(3단계 · 부하와 뼈 더미를 뭉쳐 뼈 거인). 이음: raise → chain / hands 붙잡음 → order(부하가 없으면 lance) / swipe 맞힘 → hands / wraith → lance / boom → lance. 빈틈: 부하를 모두 잃으면 지팡이 불이 꺼지고 주저앉는다(약 2초 · 받는 피해 ×1.4). 뺌: wisp · curse · ring · cage · march. 싸움터는 망자의 예배당.
- **55 폭풍 새** — 다 고침(2026-12-24). 남김: dash(스치기 · 단계마다 한 번 더 · 길에 바람이 남는다) · carpet(깃을 꽂으며 높이 · 차례로 벼락) · vanish(구름 위에서 넓게 가로지르기) · dive(커지는 그림자 → 맞으면 낚아채 떨어뜨리고 · 헛치면 부리째 박힌다) · fan · gust · twister · circle · screech(벼락을 제 몸에 맞고 땅으로) · eye(둥지 안만 잔잔 → 지쳐 쓰러짐). 뺌: dash3(dash에 합침) · rain · trap · ring · egg · chain · bolt. 이음: gust 맞힘 → dash · screech 맞힘 → dive · twister → circle → dash · vanish → dive · snatch → carpet. 싸움터: 떠 있는 섬 한가운데 큰 둥지(`render/skyisle.js`) · 구역 돌풍은 안 분다.
- **60 하늘 고래** — 다 고침(2026-12-24 · 기술 열 · 이펙트를 모두 새로). 남김: push(예전 ram · 이마로 밀고 간다 → 옆으로 구르면 빠져나온다 · 끝까지 실려 가면 머리로 쳐올려 가장자리에 떨군다) · tail(등을 돌려 내려친다 · 3단계 두 번) · spout · fount(예전 thunder 자리 · 숨구멍의 물이 고래 곁에서 바깥으로 한 줄씩 → 파고들면 산다) · breach(섬 밖으로 몸을 던졌다가 가까운 가장자리를 뚫고 솟는다) · collapse(2단계~ · 가운데는 남는다) · calves(통통 뛰는 새끼) · band(구름 강 · 바깥으로 흐른다) · tide(3단계 · 물마루 넷 · 틈은 언제나 땅 위에) · sig(노래 물결). 뺌: swallow · inhale · drops · bubble · cloud · shadow · twister · song. 이음: push 맞힘 → spout · tail 맞힘 → fount · band → push · collapse → spout · tide → tail · calves → band. 빈틈: breach 뒤 배로 떨어져 파닥(1.55초 · ×1.4) · push를 헛쳤을 때. 걸음: 가운데로 돌아가 버틴다. 물은 `render/water.js`(높이를 셈해 북쪽부터 밀어 올려 그린다).
- **65 공장관리자** — 남김: punch · combo · rocket · press · spikes · oil · lasers · missiles · drones · shutter · overload. 뺌: spin · grid · zap · magnet. 내 자리를 보고 기계를 고른다: 벽 쪽 = 압착기로 벽 앞을 차례로 / 가운데 = 가시 바닥 + 비는 줄에 로켓 주먹 / 멀리 = 셔터 + 열린 문에 미사일 / 기름 위 = 레이저로 불 / 붙음 = 기름 · 가시 쪽으로 렌치. 약점: 제 압착기 밑 · 불붙은 기름에 서 있으면 크게 비틀. 켜지는 기계까지 바닥의 전선 불빛이 달려간다.
- **70 뇌철 군주** — 다 고침(2026-12-24 · 기술 열 · 이펙트와 싸움터를 모두 새로). 남김: palm(예전 fist · 밀쳐 날리고 → 쇳가루 줄로 되당겨 → 두 손을 맞부딪친다) · clap(두 손이 떨어져 날아와 양옆에서 짝) · push · pull(→ 방전) · shards(떠 있다가 되돌아온다) · poles(2단계~ 빨강 파랑이 뒤바뀐다) · rods · rail(→ over 과열) · sling(내 뒤의 벽으로 제 몸을 날린다) · storm(3단계). 뺌: junk · gears · coils · train · 낙뢰 · 극성(poles가 대신). 이음: push 맞힘 → sling · pull 맞힘 → push · shards → push(떠 있는 고철 쪽으로) · rods → pull/push · poles → rail/clap · clap 맞힘 → pull. 빈틈: rail 뒤 과열(1.7초 ×1.4) · sling 끝에 벽에 들러붙음(1.45초 ×1.25) · 끌려오다 구르면 휘청(0.9초 ×1.4). 걸음: 둘레 112를 둥실 떠서 무겁게 돈다. 힘의 쪽은 쇳가루가 눕는 쪽 · 끝 색(빨강은 민다 · 파랑은 당긴다 · 금빛은 번개)으로만 보여 준다.
- **75 해룡** — 남김: bite · whip · dive · breath · tail · pearl · coil · sky · current · heads. 뺌: ring · scales · roar · bolts · balls. 이음: dive → bite → dive. 빈틈: 숨을 고르러 올라왔을 때.
- **80 바다의 왕** — 남김: thrust · sweep · slam · javelin(맨손) · maw · tide · part · flood · kraken · ship · geyser. 뺌: sharks · clams · rain · whirl. 이음: part → thrust / tide → thrust. 빈틈: 던진 삼지창을 걸어가 뽑을 때까지.
- **85 전갈 채찍꾼** — 남김: lash · crack · hook → kick → crack · whirl · burrow → tail · fan · swing · cross · giant · crabs. 뺌: lasso · wire · snake. 빈틈: 채찍이 땅에 박혔을 때.
- **90 파라오** — 남김: flail · mummy · curse · ray · pyra · obel · coffin · glyph · wing · boat · gaze. 뺌: hook · scarab · cobra · wraps. 이음: coffin → obel. 빈틈: 큰 부름 뒤.
- **95 부서진 달의 기사** — 남김: cleave · chop · leap · wave · judge · guard · throw · shatter · fall · night · stomp · sig(칼 마주치기). 뺌: pull · orbit · sigil · call · spin. 빈틈: 박힌 칼 · 도끼를 뽑는 동안.
- **100 일식의 왕** — 남김: slash · plunge · thrust · step · pulse · arch · crown · shades · stars · dawn · eclipse · fall · twins. 뺌: corona. 빈틈: 해를 잃었을 때.
