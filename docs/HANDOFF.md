# 다른 계정으로 이어서 작업하기

다른 Claude 계정(또는 다른 컴퓨터)에서 이 게임 작업을 그대로 이어 가는 방법.

## 0. 무엇이 넘어가고 무엇이 안 넘어가나
- **넘어간다 (GitHub 저장소 `epsilon-333/engrave-tower`에 있는 것 전부)**: 게임 코드 · 그림 · 도구 · 시험 · 규칙
  - `CLAUDE.md`: 사용자가 정한 규칙 전부(한국어로 말하기 · main에도 올리기 · 그림 새로 그리지 않기 · 이펙트 취향 · 설계 결정). Claude가 세션을 시작하면 저절로 읽는다
  - `docs/NEXT.md`: 지금 하던 일과 남은 일. 맨 위 「★ 지금 하던 일」에 순서와 방법이 있다
  - `tools/stagecap/`: 스킬 단계를 체험실에서 찍어 보는 도구(예전엔 임시 폴더에만 있었다)
- **안 넘어간다**: 지금까지의 대화 내용 · 세션 임시 폴더. 그래서 중요한 것은 모두 위 두 문서에 적어 둔다
- 배포(Cloudflare)는 GitHub main을 보므로 계정과 상관없이 그대로 된다 · 작업 브랜치 커밋의 빌드는 늘 「실패」로 나온다(예전부터 · 게임과 상관없음) → main에 올린 뒤 새로 도는 빌드의 결과만 본다

## 1. 새 계정에 GitHub 연결
둘 중 하나.

**A. 새 Claude 계정에서도 같은 GitHub 계정(epsilon-333)으로 로그인한다 — 가장 쉽다**
1. 새 Claude 계정으로 claude.ai/code 에 들어간다
2. GitHub 연결을 누르고 epsilon-333 으로 로그인해 허락한다
3. 「Claude」 GitHub 앱이 저장소에 이미 깔려 있으니 저장소 목록에 `engrave-tower`가 보이면 끝

**B. 다른 GitHub 계정을 쓴다**
1. epsilon-333 으로 GitHub에 로그인 → 저장소 `engrave-tower` → Settings → Collaborators → Add people → 다른 GitHub 계정 이름 → 권한 **Write**
2. 다른 GitHub 계정의 메일(또는 github.com/notifications)에서 초대를 수락
3. 새 Claude 계정에서 claude.ai/code → GitHub 연결 → 다른 GitHub 계정으로 로그인
4. 저장소가 목록에 안 보이면: epsilon-333 계정에서 github.com/apps/claude → Configure → `engrave-tower`가 선택돼 있는지 확인

## 2. 클라우드 환경
- 처음 세션을 만들 때 환경을 하나 고른다. 기본(Default) 환경 그대로 된다 — 필요한 것은 npm · pip · GitHub 뿐이고 기본 네트워크에서 열려 있다
- 브라우저(Chromium + Playwright)는 클라우드 컨테이너에 원래 깔려 있다
- 그림 도구(`comb.py`, `tools/*.py`)가 `PIL` · `numpy` 가 없다고 하면 Claude에게 `pip install pillow numpy opencv-python-headless` 를 하라고 하면 된다

## 3. 세션 시작
1. claude.ai/code → 새 세션 → 저장소 `epsilon-333/engrave-tower` 선택(브랜치는 main 그대로)
2. 첫 메시지로 아래를 붙여 넣는다

```
docs/NEXT.md 맨 위 「★ 지금 하던 일」부터 이어서 해. CLAUDE.md 규칙대로.
지금은 스킬 핵 단계 338개를 손으로 하나씩 다시 하는 중이고, 마법사 · 오크 · 엘프는 끝났어.
다음은 기사 16개. 한 종족 끝날 때마다 찍어 보고 고치고, 시험 · 번역 · 문서 · 커밋하고 main에도 올려.
```

3. Claude는 세션마다 따로 정해진 작업 브랜치(`claude/...` 나 `ccr-...`)에서 일하고, CLAUDE.md 규칙대로 main에도 올린다

## 4. 두 계정을 같이 쓸 때 조심할 것
- **같은 시간에 두 계정이 같은 일을 하지 않는다.** 한쪽이 기사 스킬을 하는데 다른 쪽도 같은 파일을 고치면 main에서 부딪친다
- 계정을 바꾸기 전에 지금 세션에게 「지금까지 한 거 커밋하고 main에 올려」라고 해서 다 올라간 것을 보고 바꾼다
- 새 세션은 시작할 때 main의 최신 코드를 받아 오므로, 올라간 것만 이어진다

## 5. 내 컴퓨터에서 하고 싶으면 (Claude Code 데스크톱 · 터미널)
```
git clone https://github.com/epsilon-333/engrave-tower.git
cd engrave-tower
node server.js          # http://localhost:5180/  · 체험실 http://localhost:5180/lab.html
```
- Node.js 18 이상 · 찍기 도구는 `npm i -g playwright && npx playwright install chromium` 가 필요하다
- 그다음 그 폴더에서 Claude Code를 열고 3번의 첫 메시지를 그대로 쓴다

## 6. 계정이 바뀌어도 그대로인 규칙 (CLAUDE.md 요약)
- 사용자에게 보이는 글은 한국어 · 커밋 메시지도 한국어
- 올릴 때는 언제나 main에도 · 덜 만든 것은 숨기고 올린다
- 게임 글을 고치면 같은 날 영어 번역까지
- Claude는 그림을 새로 그리지 않는다(이펙트는 된다) · `art/edit/`의 사용자 그림을 덮어쓰지 않는다
- 이펙트를 고치면 찍어 보고 이상한 것은 시키지 않아도 고친다
