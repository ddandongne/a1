# Todo 앱 하네스 엔지니어링 설계

상정한 구성은 React + TypeScript + Vite 앱이고, Claude Code 같은 코딩 에이전트가 이 하네스 안에서 개발한다고 보았습니다. 파일 이름 옆의 **[L]** 표시가 루프 엔지니어링에 해당하는 요소입니다.

## 전체 디렉토리 구조

```
todo-app/
├── CLAUDE.md                        # 에이전트 헌법: 목표, 규칙, 작업 순서, 완료 기준
├── docs/
│   ├── spec/
│   │   ├── 00-overview.md           # 제품 범위, 화면 3개 정의
│   │   ├── 01-list-page.md          # 리스트·검색·필터·선택·삭제 요구사항
│   │   ├── 02-add-page.md           # 추가 페이지 요구사항, 유효성 규칙
│   │   └── 03-edit-page.md          # 수정 페이지 요구사항
│   ├── acceptance/                  # 완료 판정 기준 (기계가 확인 가능한 형태)
│   │   ├── list.feature             # Given/When/Then 시나리오
│   │   ├── add.feature
│   │   └── edit.feature
│   └── decisions/                   # ADR: 상태관리·저장소 선택 등 결정 기록
│       └── 0001-state-and-storage.md
│
├── .claude/
│   ├── settings.json                # 권한(허용/금지 명령), hook 등록
│   ├── agents/                      # 역할별 서브에이전트
│   │   ├── planner.md               # 스펙 → 작업 단위로 분해
│   │   ├── implementer.md           # 작업 1개 구현
│   │   ├── tester.md                # 테스트 작성·실행
│   │   └── reviewer.md              # 스펙 대비 리뷰, 통과/반려 판정
│   ├── commands/                    # 반복 작업용 슬래시 커맨드
│   │   ├── feature.md         [L]   # /feature <spec>: 계획→구현→검증 루프 실행
│   │   ├── fix-failing.md     [L]   # /fix-failing: 실패한 검증만 골라 수정 루프
│   │   └── verify.md          [L]   # /verify: 전체 검증 게이트 수동 실행
│   └── hooks/
│       ├── post-edit-check.sh [L]   # 파일 수정 직후: 타입체크·린트 → 결과를 에이전트에 즉시 피드백
│       ├── pre-bash-guard.sh        # 위험 명령(rm -rf, 강제 push) 차단
│       └── stop-gate.sh       [L]   # 에이전트가 "끝"이라 할 때 검증 실패면 종료를 막고 루프 재진입
│
├── harness/                         # 하네스 본체 (루프·검증·상태)
│   ├── loop/
│   │   ├── loop.config.json   [L]   # 최대 반복 횟수, 단계별 타임아웃, 재시도 정책
│   │   ├── stop-conditions.md [L]   # 완료/중단/에스컬레이션 조건 정의
│   │   ├── retry-policy.md    [L]   # 같은 오류 N회 반복 시 전략 전환·사람 호출 규칙
│   │   └── run-loop.sh        [L]   # 계획→구현→검증→판정을 돌리는 오케스트레이터
│   ├── verify/                      # 검증 게이트 = 루프의 "관찰" 단계
│   │   ├── gate.sh            [L]   # typecheck → lint → unit → e2e 순서 실행, 하나라도 실패면 FAIL
│   │   ├── summarize-failures.ts [L] # 긴 로그 → 에이전트용 핵심 오류 요약 (컨텍스트 절약)
│   │   └── acceptance-check.ts [L]  # acceptance/*.feature 충족 여부 체크리스트 산출
│   ├── state/                       # 루프 간 기억 (컨텍스트 리셋 대비)
│   │   ├── progress.md        [L]   # 작업 목록과 상태 (todo/doing/done/blocked)
│   │   ├── iteration-log.jsonl [L]  # 반복마다: 시도 내용, 검증 결과, 다음 행동
│   │   └── known-issues.md          # 반복된 실수와 회피법 (학습 노트)
│   ├── context/
│   │   ├── context-pack.md          # 매 반복마다 주입할 최소 컨텍스트 목록
│   │   └── conventions.md           # 코드 규칙: 네이밍, 폴더 규칙, 컴포넌트 패턴
│   └── evals/                       # 하네스 자체를 개선하는 바깥 루프
│       ├── tasks/                   # 대표 과제 (예: "필터에 '완료됨' 추가")
│       │   ├── add-filter.md
│       │   └── bulk-delete.md
│       ├── run-evals.sh       [L]   # 과제를 반복 실행해 성공률·반복 횟수·비용 측정
│       └── results/                 # 결과 비교 → 프롬프트·hook·규칙 개선
│
├── src/                             # 실제 앱
│   ├── main.tsx
│   ├── App.tsx
│   ├── routes.tsx                   # /, /new, /:id/edit
│   ├── pages/
│   │   ├── TodoListPage.tsx         # 리스트·검색·필터·선택·삭제
│   │   ├── TodoAddPage.tsx
│   │   └── TodoEditPage.tsx
│   ├── components/
│   │   ├── TodoItem.tsx
│   │   ├── TodoForm.tsx             # 추가/수정 공용 폼
│   │   ├── SearchBar.tsx
│   │   ├── FilterTabs.tsx           # 전체/진행중/완료
│   │   └── BulkActionBar.tsx        # 선택 개수, 일괄 삭제
│   ├── hooks/
│   │   ├── useTodos.ts
│   │   └── useSelection.ts
│   ├── domain/
│   │   ├── todo.ts                  # 타입, 유효성 규칙
│   │   └── filterTodos.ts           # 검색+필터 순수 함수 (테스트하기 쉬움)
│   └── storage/
│       └── todoRepository.ts        # localStorage 어댑터 (API로 교체 가능)
│
├── tests/
│   ├── unit/
│   │   ├── filterTodos.test.ts
│   │   ├── todo.validation.test.ts
│   │   └── useSelection.test.ts
│   └── e2e/                         # acceptance 시나리오와 1:1 대응
│       ├── list.spec.ts
│       ├── add.spec.ts
│       └── edit.spec.ts
│
├── package.json                     # scripts: typecheck, lint, test, e2e, verify
├── tsconfig.json
├── eslint.config.js
├── vitest.config.ts
└── playwright.config.ts
```

## 하네스 구성요소

| 구성요소 | 역할 | 해당 파일 |
|---|---|---|
| 지시와 규칙 | 에이전트가 무엇을, 어떤 규칙으로 할지 정함 | `CLAUDE.md`, `harness/context/conventions.md` |
| 명세와 완료 기준 | "끝났다"를 기계가 판정할 수 있게 함 | `docs/spec/*`, `docs/acceptance/*.feature` |
| 도구와 권한 | 쓸 수 있는 명령과 금지 명령 | `.claude/settings.json`, `pre-bash-guard.sh` |
| 역할 분리 | 계획·구현·테스트·리뷰를 서로 다른 관점에서 수행 | `.claude/agents/*` |
| 컨텍스트 관리 | 반복마다 필요한 최소 정보만 주입 | `context-pack.md`, `summarize-failures.ts` |
| 상태와 기억 | 세션이나 컨텍스트가 끊겨도 이어서 작업 | `harness/state/*` |
| **루프** | 실행·관찰·판정·재시도 | 아래 설명 |
| 평가 | 하네스 자체의 품질 측정 | `harness/evals/*` |

## 루프 엔지니어링 요소

루프는 세 겹으로 설계합니다.

### 1. 안쪽 루프: 수정할 때마다 즉시 피드백 (몇 초 단위)

- `post-edit-check.sh`: 파일을 저장하면 해당 파일의 타입체크와 린트를 돌려 오류를 바로 에이전트에게 돌려줍니다.
- 목적은 오류가 쌓이기 전에 그 자리에서 고치게 하는 것입니다.

### 2. 작업 루프: 기능 하나 완성까지 (몇 분 단위)

```
progress.md에서 작업 선택
   → implementer 구현
   → gate.sh 검증 (typecheck → lint → unit → e2e)
   → 실패: summarize-failures.ts로 요약 → 다시 구현
   → 통과: acceptance-check.ts → reviewer 판정
   → progress.md, iteration-log.jsonl 갱신 → 다음 작업
```

| 파일 | 루프에서 맡는 일 |
|---|---|
| `run-loop.sh`, `/feature` | 루프를 돌리는 진입점 |
| `gate.sh` | 관찰 단계. 성공/실패를 객관적으로 판정 |
| `summarize-failures.ts` | 실패 로그를 줄여서 다음 반복에 넘김 |
| `stop-gate.sh` | 검증을 통과하지 않으면 "완료" 선언을 막음 (조기 종료 방지) |
| `loop.config.json` | 최대 반복 횟수(예: 8회), 타임아웃 |
| `stop-conditions.md` | 완료: 게이트 통과 + 수용 기준 충족 + 리뷰 승인. 중단: 반복 한도 초과, 같은 오류 3회 |
| `retry-policy.md` | 같은 오류가 반복되면 접근을 바꾸고, 그래도 안 되면 `blocked`로 표시하고 사람을 호출 |
| `iteration-log.jsonl` | 무엇을 시도했는지 기록해서 같은 실패를 반복하지 않게 함 |

### 3. 바깥 루프: 하네스 자체 개선 (며칠 단위)

- `run-evals.sh`로 대표 과제를 여러 번 돌려 성공률, 평균 반복 횟수, 비용을 측정합니다.
- 결과를 보고 `CLAUDE.md`, hook, `retry-policy.md`, `known-issues.md`를 고칩니다.
- "하네스 범위를 넘는 넓은 의미의 루프"가 바로 이 부분입니다.

## 화면별 수용 기준 예시

루프가 언제 멈출지 판단하는 근거가 됩니다.

- **리스트 (`list.feature`):** 검색어 입력 시 제목 기준으로 필터링, 필터 탭(전체/진행중/완료)과 검색을 동시에 적용, 체크박스 선택 시 선택 개수 표시, 일괄 삭제 전 확인창, 결과가 없을 때 빈 상태 메시지
- **추가 (`add.feature`):** 제목이 비어 있으면 저장 불가, 저장 후 리스트로 이동하고 새 항목 표시
- **수정 (`edit.feature`):** 기존 값이 채워진 상태로 열림, 없는 id로 접근하면 안내 화면, 저장 후 변경 내용 반영

## 구현 순서 권장

1. `docs/acceptance`와 `harness/verify/gate.sh`를 먼저 만들어 검증 수단을 갖춥니다.
2. `CLAUDE.md`와 hook을 둡니다.
3. 기능을 구현합니다.

검증이 먼저 있어야 루프가 언제 멈출지 판단할 수 있기 때문입니다.
