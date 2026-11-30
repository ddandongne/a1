// 각 파일에 "무엇이 들어갈지" 보여주는 예시 내용.
// 실제로 동작하는 코드가 아니라, 하네스에서 이 파일이 맡는 역할을 설명하기 위한 개요입니다.
// 앱 소스(src/, tests/)는 의도적으로 개요(주석)만 둡니다.

export const FILES: Record<string, string> = {
  "CLAUDE.md": `# Todo 앱 — 에이전트 작업 규칙

## 목표
docs/spec 의 요구사항을 docs/acceptance 의 기준을 모두 통과하도록 구현한다.

## 반드시 지킬 것
- 요구사항이 스펙에 없으면 코드를 쓰지 말고 먼저 스펙 보완을 제안한다.
- 작업은 harness/state/progress.md 에서 한 번에 하나만 [doing] 으로 가져온다.
- "완료"는 내가 말하는 것이 아니라 harness/verify/gate.sh 가 정한다.
- 같은 원인으로 3번 실패하면 harness/loop/retry-policy.md 를 따른다.
- 코드 규칙은 harness/context/conventions.md 를 따른다.

## 작업 순서 (기능 하나)
1. planner 로 작업 분해 → progress.md 기록
2. 작업마다: tester(실패하는 테스트) → implementer(구현) → gate.sh
3. 실패: summarize-failures 결과만 보고 다시 수정
4. 통과: reviewer 승인 → progress.md 갱신
5. 배운 점은 known-issues.md 에 한 줄로 남긴다

## 하지 말 것
- 테스트를 지우거나 skip 해서 통과시키기
- 스펙에 없는 기능 추가
- .claude/ 와 harness/loop/ 규칙 파일 수정 (사람만 수정)`,

  "docs/spec/00-overview.md": `# 제품 개요

할 일을 기록하고 관리하는 단일 사용자용 웹 앱.

## 화면
| 경로 | 화면 | 핵심 기능 |
|---|---|---|
| /          | 리스트 | 출력, 검색, 필터, 페이징, 선택, 일괄 삭제 |
| /new       | 추가   | 제목·메모·마감일 입력, 유효성 검사 |
| /:id/edit  | 수정   | 기존 값 편집, 없는 id 안내 |

## 범위 밖
로그인, 서버 동기화, 알림`,

  "docs/spec/01-list-page.md": `# 리스트 페이지

## 출력
- 최신 생성 순으로 표시
- 항목: 체크박스(선택), 완료 토글, 제목, 마감일, 수정 버튼

## 검색
- 제목 기준 부분 일치, 대소문자·앞뒤 공백 무시

## 필터
- 탭: 전체 / 진행중 / 완료
- 검색과 동시에 적용 (AND)

## 페이징   ← 1단계에서 추가됨
- 한 페이지 10개
- 검색어 또는 필터가 바뀌면 1페이지로 돌아감
- 결과가 10개 이하이면 페이지 표시를 숨김

## 선택·삭제
- 체크한 개수를 하단 바에 표시
- 일괄 삭제 전 확인창

## 빈 상태
- 결과가 0개이면 "조건에 맞는 할 일이 없습니다" 표시`,

  "docs/spec/02-add-page.md": `# 추가 페이지
- 필드: 제목(필수, 1~50자), 메모(선택, 500자), 마감일(선택, 오늘 이후)
- 제목이 비면 저장 버튼 비활성 + 오류 문구
- 저장하면 리스트(/)로 이동하고 새 항목이 맨 위에 보임`,

  "docs/spec/03-edit-page.md": `# 수정 페이지
- 기존 값이 채워진 상태로 열림
- 유효성 규칙은 추가 페이지와 동일 (같은 스키마 사용)
- 없는 id 로 접근하면 "할 일을 찾을 수 없습니다" + 목록으로 버튼
- 저장 후 리스트에 변경 내용 반영`,

  "docs/acceptance/list.feature": `Feature: 할 일 리스트

  Scenario: 리스트 출력
    Given 할 일 3개가 저장되어 있다
    When 리스트 페이지를 연다
    Then 3개가 최신순으로 보인다

  Scenario: 검색
    Given "우유 사기", "Milk tea", "운동" 이 있다
    When 검색창에 " milk " 를 입력한다
    Then "Milk tea" 만 보인다

  Scenario: 필터와 검색 동시 적용
    Given 완료된 "우유 사기" 와 진행중 "우유 주문" 이 있다
    When "완료" 탭을 누르고 "우유" 를 검색한다
    Then "우유 사기" 만 보인다

  # ---- 1단계에서 추가된 페이징 시나리오 ----
  Scenario: 페이징
    Given 할 일 25개가 있다
    Then 1페이지에 10개, 페이지 번호 1 2 3 이 보인다

  Scenario: 검색하면 1페이지로 리셋
    Given 할 일 25개가 있고 3페이지를 보고 있다
    When 결과가 5개인 검색어를 입력한다
    Then 1페이지의 5개가 보이고 페이지 표시는 숨겨진다

  Scenario: 일괄 삭제
    Given 항목 2개를 선택했다
    When 삭제를 누르고 확인한다
    Then 2개가 사라지고 선택 개수는 0 이 된다

  Scenario: 빈 상태
    When 결과가 없는 검색어를 입력한다
    Then "조건에 맞는 할 일이 없습니다" 가 보인다`,

  "docs/acceptance/add.feature": `Feature: 할 일 추가

  Scenario: 제목 없이 저장 불가
    When 제목을 비운 채 저장을 누른다
    Then "제목을 입력하세요" 가 보이고 저장되지 않는다

  Scenario: 저장 후 리스트로 이동
    When 제목 "장보기" 를 입력하고 저장한다
    Then 리스트 맨 위에 "장보기" 가 보인다`,

  "docs/acceptance/edit.feature": `Feature: 할 일 수정

  Scenario: 기존 값으로 열림
    Given "장보기" 가 있다
    When 수정 페이지를 연다
    Then 제목 칸에 "장보기" 가 채워져 있다

  Scenario: 없는 id
    When /999/edit 로 접근한다
    Then "할 일을 찾을 수 없습니다" 가 보인다`,

  "docs/decisions/0001-state-and-storage.md": `# ADR 0001: 상태관리와 저장소

## 결정
- 전역 상태: zustand (스토어 하나, 슬라이스 없이 시작)
- 저장소: localStorage (todoRepository 로 감싸서 나중에 API로 교체 가능)
- 폼: react-hook-form + zod (추가/수정이 같은 스키마 공유)
- UI: shadcn/ui

## 이유
- 화면 3개짜리 앱에 Redux는 과함
- 검색어·필터·페이지가 여러 컴포넌트에서 쓰여서 전역 스토어가 필요
- 스키마를 domain/todo.ts 한 곳에 두면 폼 검증과 저장 검증이 일치

## 에이전트에게
이 결정을 바꾸려면 코드를 고치기 전에 새 ADR 을 제안할 것.`,

  ".claude/settings.json": `{
  "permissions": {
    "allow": [
      "Bash(npm run typecheck)", "Bash(npm run lint*)",
      "Bash(npm test*)", "Bash(npm run e2e*)",
      "Bash(bash harness/verify/gate.sh*)"
    ],
    "deny": [
      "Bash(rm -rf*)", "Bash(git push --force*)",
      "Edit(harness/loop/**)", "Edit(.claude/**)"
    ]
  },
  "hooks": {
    "PreToolUse":  [{ "matcher": "Bash",
                      "hooks": [{ "type": "command", "command": ".claude/hooks/pre-bash-guard.sh" }] }],
    "PostToolUse": [{ "matcher": "Edit|Write",
                      "hooks": [{ "type": "command", "command": ".claude/hooks/post-edit-check.sh" }] }],
    "Stop":        [{ "hooks": [{ "type": "command", "command": ".claude/hooks/stop-gate.sh" }] }]
  }
}`,

  ".claude/agents/planner.md": `---
name: planner
description: 스펙과 수용 기준을 읽고 작업 단위로 분해한다
tools: Read, Grep, Glob        # 읽기 전용: 코드를 고칠 수 없음
---
너는 계획 담당이다.

입력: docs/spec/<기능>.md, docs/acceptance/<기능>.feature, harness/context/conventions.md
출력: harness/state/progress.md 에 작업 목록

규칙
- 작업 하나는 "한 번의 반복에서 검증까지 끝낼 수 있는 크기"
- 순수 로직(domain) → 상태(hooks) → 화면(pages/components) → 통합 순서
- 각 작업에 관련 파일과 대응하는 시나리오를 적는다
- 스펙에 없는 것은 작업으로 만들지 말고 "질문" 으로 남긴다`,

  ".claude/agents/implementer.md": `---
name: implementer
description: progress.md 의 작업 하나를 구현한다
tools: Read, Edit, Write, Bash(npm run typecheck), Bash(npm test*)
---
너는 구현 담당이다.

- 작업 하나만 한다. 다른 작업 범위의 파일은 건드리지 않는다.
- tester 가 만든 테스트를 통과시키는 것이 목표. 테스트를 고치지 않는다.
- 실패 정보는 summarize-failures 요약만 받는다.
- conventions.md 를 따른다 (shadcn/ui, RHF+zod, zustand).
- 끝나면 "바꾼 파일 / 의도 / 남은 걱정" 세 줄로 보고한다.`,

  ".claude/agents/tester.md": `---
name: tester
description: 수용 기준을 테스트로 옮긴다
tools: Read, Write(tests/**), Bash(npm test*), Bash(npm run e2e*)
---
너는 테스트 담당이다.

- docs/acceptance 의 시나리오 하나당 테스트 하나 이상
- 구현보다 먼저 쓴다. 처음엔 실패하는 것이 정상이다.
- src/ 는 수정할 수 없다 (tests/ 만 쓰기 가능)
- e2e 는 data-testid 로 요소를 찾는다`,

  ".claude/agents/reviewer.md": `---
name: reviewer
description: 게이트를 통과한 변경을 스펙과 규칙 기준으로 판정한다
tools: Read, Grep, Glob, Bash(git diff*)
---
너는 리뷰 담당이다. 수정 권한이 없다.

확인할 것
1. 스펙에 없는 기능이 들어갔는가
2. conventions.md 위반 (로직이 컴포넌트 안에 있음, shadcn 외 UI 등)
3. 테스트가 시나리오를 실제로 검증하는가 (형식만 맞춘 테스트 금지)

출력: APPROVE 또는 REJECT + 이유 목록 (파일:줄)`,

  ".claude/commands/feature.md": `---
description: 기능 하나를 계획→구현→검증 루프로 완성
argument-hint: <spec 이름, 예: list-page>
disable-model-invocation: true
---
# /feature $ARGUMENTS

1. harness/context/context-pack.md 의 목록만 읽는다.
2. 스펙과 수용 기준이 요구사항을 다 담고 있는지 확인한다. 빠진 게 있으면 멈추고 사람에게 제안.
3. planner 를 불러 harness/state/progress.md 에 작업을 쓴다.
4. [todo] 작업마다 반복:
   a. tester → 실패하는 테스트
   b. implementer → 구현
   c. bash harness/verify/gate.sh
   d. 실패: summarize-failures 결과로 implementer 재시도
      (한도·전환 규칙: harness/loop/stop-conditions.md, retry-policy.md)
   e. 통과: reviewer → APPROVE 면 [done]
   f. iteration-log.jsonl 에 기록
5. 전부 [done] 이면 종료를 시도한다. (stop-gate hook 이 최종 판정)

※ 최신 Claude Code 에서는 같은 내용을 .claude/skills/feature/SKILL.md 로 둘 수 있다.`,

  ".claude/commands/fix-failing.md": `---
description: 지금 실패 중인 검증만 골라 고친다
disable-model-invocation: true
---
1. bash harness/verify/gate.sh 실행
2. summarize-failures 결과에서 실패 항목만 목록으로 만든다
3. 항목마다 implementer → gate.sh (작업 루프와 같은 한도·재시도 규칙)
4. 새 기능 추가 금지. 실패 해결만.`,

  ".claude/commands/verify.md": `---
description: 전체 검증 게이트를 수동으로 실행하고 결과를 요약
---
bash harness/verify/gate.sh --full 을 실행하고,
실패가 있으면 summarize-failures 형식으로 보여준 뒤
acceptance-check 결과(시나리오별 ✓/✗)를 표로 정리한다.
아무것도 고치지 않는다.`,

  ".claude/hooks/post-edit-check.sh": `# [PostToolUse: Edit|Write] — 안쪽 루프
# (개요. 실제 스크립트 아님)
#
# 입력: 방금 수정된 파일 경로 (hook 입력 JSON 의 tool_input.file_path)
#
# 1. 파일이 src/ 또는 tests/ 의 .ts/.tsx 가 아니면 → 그냥 통과
# 2. harness/verify/gate.sh --quick <파일>   (tsc + eslint, 해당 파일만)
# 3. 오류가 있으면
#      오류 요약을 출력하고 "차단" 코드로 끝냄
#      → Claude Code 가 그 출력을 에이전트에게 바로 보여줌
#      → 에이전트는 다음 행동 전에 그 오류부터 고침
# 4. 오류가 없으면 조용히 통과
#
# 왜 hook 인가: "저장 후 타입체크해" 를 지시로만 두면 빠뜨린다. hook 은 항상 실행된다.`,

  ".claude/hooks/pre-bash-guard.sh": `# [PreToolUse: Bash] — 가드
# (개요. 실제 스크립트 아님)
#
# 실행하려는 명령을 검사해서 아래에 해당하면 차단하고 이유를 돌려준다.
#   - rm -rf, git push --force, git reset --hard
#   - 테스트 파일 삭제, "skip" / "only" 를 테스트에 추가하는 명령
#   - harness/loop, .claude 아래 파일을 바꾸는 명령
#
# settings.json 의 deny 와 겹치지만, 패턴이 복잡한 것은 여기서 잡는다.`,

  ".claude/hooks/stop-gate.sh": `# [Stop] — 종료 문지기
# (개요. 실제 스크립트 아님)
#
# 에이전트가 턴을 끝내려 할 때마다 실행된다.
#
# 1. harness/state/progress.md 에 [todo]/[doing] 이 남아 있으면 → 종료 차단
# 2. harness/verify/gate.sh --full
# 3. harness/verify/acceptance-check.ts  (시나리오별 ✓/✗)
# 4. 하나라도 실패하면
#      실패 요약을 출력하고 "차단" → 에이전트는 멈추지 못하고 루프로 돌아감
# 5. 반복 한도를 넘었거나 [blocked] 가 있으면
#      차단하지 않고 종료를 허락하되, 사람에게 보고문을 남김 (무한 루프 방지)
# 6. 모두 통과하면 종료 허락
#
# 판정 로직은 여기 없다. gate.sh 와 stop-conditions.md 를 부를 뿐이다.`,

  "harness/loop/loop.config.json": `{
  "maxIterationsPerTask": 8,
  "maxIterationsPerFeature": 40,
  "sameFailureSwitchAfter": 3,
  "timeouts": { "quick": "30s", "unit": "2m", "e2e": "5m" },
  "gateOrder": ["typecheck", "lint", "unit", "e2e"],
  "onLimitExceeded": "mark-blocked-and-escalate"
}`,

  "harness/loop/stop-conditions.md": `# 종료 조건

## 작업 완료 (DONE)
- gate.sh 전체 통과
- 해당 작업의 수용 시나리오 ✓
- reviewer APPROVE

## 기능 완료
- progress.md 의 모든 작업 [done]
- acceptance-check 전 시나리오 ✓

## 중단 (BLOCKED → 사람 호출)
- 작업 반복이 maxIterationsPerTask 초과
- 전략을 바꾼 뒤에도 같은 원인 실패 3회
- 스펙이 모호해서 판단할 수 없음

## 금지
- 테스트를 지우거나 약하게 바꿔서 DONE 만들기`,

  "harness/loop/retry-policy.md": `# 재시도 정책

1회차 실패: 요약을 보고 같은 접근으로 수정
2회차 실패: iteration-log 에서 이전 시도를 읽고, 같은 수정은 금지
3회차 같은 원인: 접근 전환
   - "어디서 고치고 있는가" 를 바꾼다 (UI → 상태 → 도메인 순으로 한 층 아래로)
   - 테스트가 스펙과 맞는지 tester 에게 재확인 요청
전환 후에도 실패: [blocked] 표시
   - 시도 요약, 가설, 막힌 지점을 progress.md 에 적고 사람 호출

해결되면: 원인과 해결을 known-issues.md 에 한 줄로 남긴다.`,

  "harness/loop/run-loop.sh": `# 무인 실행 오케스트레이터
# (개요. 실제 스크립트 아님)
#
# 반복:
#   task = progress.md 에서 첫 [todo] (없으면 → 기능 완료 판정 후 종료)
#   task 를 [doing] 으로
#
#   claude -p "작업 <task> 하나만 처리해. CLAUDE.md 와 /feature 의 4단계를 따른다."
#        ↑ 매번 새 프로세스 = 새 컨텍스트
#        ↑ 그 안에서도 hook 과 서브에이전트는 똑같이 작동
#
#   result = gate.sh --full
#   iteration-log.jsonl 에 기록
#   stop-conditions.md 로 판정:
#     DONE     → [done], 다음 작업
#     FAIL     → 같은 작업 재시도 (한도 확인)
#     BLOCKED  → 중단, 보고서 출력
#
# 기억은 오직 파일: progress.md, iteration-log.jsonl, known-issues.md`,

  "harness/verify/gate.sh": `# 검증 게이트 — 루프의 "관찰" 단계
# (개요. 실제 스크립트 아님)
#
# 모드
#   --quick <파일>  tsc + eslint (해당 파일)          ← post-edit hook
#   (기본)          typecheck → lint → unit           ← 작업 루프
#   --full          typecheck → lint → unit → e2e     ← stop hook, run-loop
#
# 규칙
#   - loop.config.json 의 gateOrder 순서로 실행
#   - 하나라도 실패하면 거기서 멈춤 (싼 검사부터)
#   - 원본 로그는 .gate/last.log 에 저장
#   - 화면에는 summarize-failures 결과만 출력
#   - 마지막 줄: PASS 또는 FAIL <단계>`,

  "harness/verify/summarize-failures.ts": `// 실패 로그 요약기 (개요)
//
// 입력: .gate/last.log (수백 줄)
// 출력: 에이전트가 다음 반복에 필요한 것만
//
//   FAIL 1건: filterTodos — 검색어 "Milk" 가 제목 "milk" 와 매칭되지 않음
//   기대: 1개 / 실제: 0개
//   관련 파일: src/domain/filterTodos.ts
//
// 규칙
//   - 실패당 3~5줄, 최대 5건 (나머지는 "외 N건")
//   - 스택트레이스는 프로젝트 파일 줄만 남김
//   - 같은 원인의 실패는 묶음
//   - 원인 키(예: "case-insensitive") 를 붙여 iteration-log 에서 반복 감지에 사용`,

  "harness/verify/acceptance-check.ts": `// 수용 기준 체크리스트 (개요)
//
// docs/acceptance/*.feature 의 Scenario 이름과
// tests/e2e/*.spec.ts 의 테스트 이름을 대응시켜
//
//   list.feature
//     ✓ 리스트 출력
//     ✓ 검색
//     ✓ 필터와 검색 동시 적용
//     ✓ 페이징
//     ✓ 검색하면 1페이지로 리셋
//     ✗ 빈 상태  — 대응하는 e2e 테스트 없음
//
// 테스트가 "없는" 시나리오도 실패로 본다. (통과한 테스트만 세면 빠진 기능을 못 잡음)`,

  "harness/state/progress.md": `# progress — list-page

| ID | 상태 | 작업 | 파일 | 시나리오 |
|---|---|---|---|---|
| T1 | done    | Todo 타입 + zod 스키마        | domain/todo.ts | (공통) |
| T2 | done    | zustand 스토어 + localStorage | hooks/useTodos.ts, storage/todoRepository.ts | 리스트 출력 |
| T3 | done    | 검색 + 필터 순수 함수          | domain/filterTodos.ts | 검색, 필터와 검색 |
| T4 | done    | 페이징 순수 함수               | domain/filterTodos.ts | 페이징 |
| T5 | done    | 리스트 화면 뼈대 + 항목 출력   | pages/TodoListPage.tsx, components/TodoItem.tsx | 리스트 출력 |
| T6 | done    | 검색창·필터 탭 연결           | components/SearchBar.tsx, FilterTabs.tsx | 검색, 필터 |
| T7 | done    | 페이지네이션 UI               | pages/TodoListPage.tsx | 페이징 |
| T8 | doing   | 조건 변경 시 1페이지 리셋, 빈 상태 | hooks/useTodos.ts | 1페이지 리셋, 빈 상태 |

## 질문 (사람 확인 필요)
- 없음`,

  "harness/state/iteration-log.jsonl": `{"task":"T3","iter":1,"gate":"FAIL unit","cause":"case-insensitive","tried":"includes() 그대로 비교","next":"양쪽 소문자+trim"}
{"task":"T3","iter":2,"gate":"PASS","review":"APPROVE"}
{"task":"T7","iter":1,"gate":"FAIL e2e","cause":"selector","tried":"텍스트로 버튼 찾기","next":"data-testid 사용"}
{"task":"T7","iter":2,"gate":"PASS","review":"APPROVE"}
{"task":"T8","iter":1,"gate":"FAIL e2e","cause":"page-not-reset","tried":"SearchBar onChange 에서 page=1"}
{"task":"T8","iter":2,"gate":"FAIL e2e","cause":"page-not-reset","tried":"FilterTabs 에도 page=1 추가"}
{"task":"T8","iter":3,"gate":"FAIL e2e","cause":"page-not-reset","tried":"컴포넌트마다 리셋 추가","policy":"SWITCH"}
{"task":"T8","iter":4,"gate":"PASS","fix":"스토어 setQuery/setFilter 액션 안에서 page=1","review":"APPROVE"}`,

  "harness/state/known-issues.md": `# known issues — 반복된 실수와 회피법

- [T3] 검색 비교는 양쪽 모두 소문자 + trim 후 비교한다.
- [T7] e2e 는 텍스트가 아니라 data-testid 로 요소를 찾는다. (문구가 바뀌면 깨짐)
- [T8] 검색어/필터가 바뀔 때의 페이지 리셋은 UI 가 아니라 스토어 액션에서 처리한다.
       컴포넌트마다 리셋하면 새 입력 경로가 생길 때마다 빠진다.`,

  "harness/context/context-pack.md": `# context pack — 매 반복 주입할 최소 목록

## 항상
- CLAUDE.md                       (세션 시작 시 자동)
- harness/context/conventions.md
- harness/state/known-issues.md
- harness/state/progress.md       (현재 작업 행만)

## 기능별
- docs/spec/<기능>.md
- docs/acceptance/<기능>.feature

## 작업별
- progress.md 에 적힌 관련 파일만
- 직전 실패의 summarize-failures 결과 (원본 로그 금지)

## 넣지 않는 것
- 저장소 전체, node_modules, 지난 반복의 대화 전문`,

  "harness/context/conventions.md": `# 코드 규칙

## 스택
- UI: shadcn/ui 컴포넌트만 (Button, Input, Tabs, Checkbox, Pagination, AlertDialog …)
- 폼: react-hook-form + zod (zodResolver)
- 전역 상태: zustand — hooks/useTodos.ts 스토어 하나
- 저장: storage/todoRepository.ts 를 통해서만 localStorage 접근

## 구조
- 검색·필터·페이징 같은 계산은 domain/ 의 순수 함수로. 컴포넌트 안에 두지 않는다.
- 페이지 컴포넌트는 조립만. 상태 변경은 스토어 액션으로.
- 상태가 바뀔 때 함께 바뀌어야 하는 값(예: 페이지 리셋)은 액션 안에서 처리.

## 이름
- 컴포넌트 PascalCase, 훅 useXxx, 순수 함수 동사로 시작 (filterTodos, paginate)

## 테스트
- 시나리오 이름 = 테스트 이름
- e2e 요소는 data-testid`,

  "harness/evals/tasks/add-filter.md": `# eval 과제: 필터에 "마감 지남" 탭 추가

시작 상태: list-page 완료된 커밋
지시: /feature 로 "마감 지남(overdue) 필터 탭 추가"
성공 판정: gate.sh --full PASS + 새 시나리오 ✓
측정: 성공 여부, 반복 횟수, 소요 시간, 토큰`,

  "harness/evals/tasks/bulk-delete.md": `# eval 과제: 일괄 삭제에 "실행 취소" 추가

시작 상태: list-page 완료된 커밋
성공 판정: 삭제 후 5초 안에 되돌리기 가능, 기존 시나리오 모두 유지
측정: 성공 여부, 반복 횟수, 기존 테스트를 깨뜨린 횟수`,

  "harness/evals/run-evals.sh": `# 하네스 평가 (개요. 실제 스크립트 아님)
#
# tasks/*.md 각각에 대해 N번(예: 5번):
#   깨끗한 작업 폴더 준비 (시작 커밋으로)
#   run-loop.sh 로 과제 실행
#   결과 수집: PASS/FAIL, 반복 수, 시간, 토큰, 원인 키 빈도(iteration-log)
#
# results/<날짜>.json 저장 후 지난 결과와 비교표 출력:
#   과제          성공률   평균 반복   가장 흔한 실패 원인
#   add-filter    4/5      5.8        selector
#   bulk-delete   3/5      6.4        page-not-reset
#
# 이 표를 보고 CLAUDE.md, conventions.md, hook, retry-policy 를 고친 뒤 다시 측정한다.`,

  // ---------------- 앱 소스: 개요만 ----------------
  "src/main.tsx": `// 앱 진입점 (개요)
// - React 루트 생성, App 렌더링, 전역 CSS(shadcn 토큰) 로드`,
  "src/App.tsx": `// 레이아웃 + 라우터 (개요)
// - 상단 제목, routes.tsx 연결, Toaster`,
  "src/routes.tsx": `// 라우트 (개요)
//   /           → TodoListPage
//   /new        → TodoAddPage
//   /:id/edit   → TodoEditPage`,
  "src/pages/TodoListPage.tsx": `// 리스트 화면 — 조립만 한다 (개요)
//
// [T5]  useTodos() 에서 visible(현재 페이지 항목) 받아 TodoItem 목록 출력
// [T6]  SearchBar, FilterTabs 배치 → 스토어 액션 setQuery / setFilter 호출
// [T7]  shadcn Pagination: totalPages > 1 일 때만 표시, setPage 호출
// [T8]  결과 0개 → 빈 상태 문구
//       BulkActionBar: useSelection 의 선택 개수, 삭제 시 AlertDialog
//
// 계산(검색·필터·페이징)은 여기 없다 → domain/filterTodos.ts`,
  "src/pages/TodoAddPage.tsx": `// 추가 화면 (개요)
// - TodoForm 을 빈 값으로, 저장 시 스토어 add → navigate("/")`,
  "src/pages/TodoEditPage.tsx": `// 수정 화면 (개요)
// - id 로 항목 조회, 없으면 안내 화면
// - TodoForm 에 기존 값, 저장 시 스토어 update`,
  "src/components/TodoItem.tsx": `// 항목 한 줄 (개요)
// - Checkbox(선택), 완료 토글, 제목, 마감일, 수정 링크 (data-testid 포함)`,
  "src/components/TodoForm.tsx": `// 추가/수정 공용 폼 (개요)
// - react-hook-form + zodResolver(todoSchema)
// - shadcn Form, Input, Textarea, DatePicker
// - 오류 문구는 스키마 메시지 그대로`,
  "src/components/SearchBar.tsx": `// 검색 입력 (개요)
// - shadcn Input, 입력 시 setQuery(value) — 페이지 리셋은 스토어가 처리`,
  "src/components/FilterTabs.tsx": `// 필터 탭 (개요)
// - shadcn Tabs: 전체 / 진행중 / 완료 → setFilter(value)`,
  "src/components/BulkActionBar.tsx": `// 선택 바 (개요)
// - "N개 선택됨", 삭제 버튼 → AlertDialog 확인 → removeMany(ids)`,
  "src/hooks/useTodos.ts": `// zustand 스토어 (개요)
//
// 상태:   todos, query, filter, page
// 파생:   visible, totalPages  ← domain/filterTodos 로 계산
// 액션:   add, update, toggle, removeMany
//         setQuery(q)   → query = q,  page = 1    ← [T8] 리셋은 여기서
//         setFilter(f)  → filter = f, page = 1
//         setPage(n)
// 저장:   변경 시 todoRepository.save`,
  "src/hooks/useSelection.ts": `// 선택 상태 (개요)
// - 선택된 id 집합, toggle, clear, 현재 페이지 전체 선택`,
  "src/domain/todo.ts": `// 도메인 타입 + 스키마 (개요) [T1]
// - Todo: id, title, memo, due, done, createdAt
// - todoSchema (zod): title 1~50자, memo ≤500, due 오늘 이후
// - 추가/수정 폼과 저장 검증이 모두 이 스키마 사용`,
  "src/domain/filterTodos.ts": `// 순수 함수 (개요)
//
// [T3] filterTodos(todos, query, filter)
//      - query: 소문자+trim 후 제목 부분 일치   ← known-issues [T3]
//      - filter: all / active / done, 검색과 AND
// [T4] paginate(list, page, size=10) → { items, totalPages }
//      - page 가 범위를 넘으면 마지막 페이지로 보정
//
// 입력과 출력만 있음 → 단위 테스트로 완전히 검증 가능`,
  "src/storage/todoRepository.ts": `// 저장소 어댑터 (개요)
// - load(): localStorage 읽기 + todoSchema 로 검증 (깨진 데이터는 버림)
// - save(todos)
// - 나중에 API 로 바꿀 때 이 파일만 교체`,

  "tests/unit/filterTodos.test.ts": `// 단위 테스트 (개요) — tester 가 [T3][T4] 구현 전에 작성
//
// describe filterTodos
//   ✓ 검색어 "우유" → 제목에 우유 포함된 것만
//   ✓ " Milk " → "milk tea" 매칭 (대소문자·공백 무시)
//   ✓ 완료 필터 + 검색 동시 적용
//   ✓ 결과 0개 → 빈 배열
// describe paginate
//   ✓ 25개, size 10 → totalPages 3, 1페이지 10개
//   ✓ 3페이지 요청인데 5개뿐 → 1페이지로 보정`,
  "tests/unit/todo.validation.test.ts": `// 스키마 테스트 (개요)
//   ✓ 빈 제목 거부  ✓ 51자 거부  ✓ 어제 마감일 거부`,
  "tests/unit/useSelection.test.ts": `// 선택 훅 테스트 (개요)
//   ✓ toggle  ✓ clear  ✓ 삭제된 항목은 선택에서 빠짐`,
  "tests/e2e/list.spec.ts": `// e2e (개요) — 테스트 이름 = list.feature 시나리오 이름
//
//   test("리스트 출력")
//   test("검색")
//   test("필터와 검색 동시 적용")
//   test("페이징")
//   test("검색하면 1페이지로 리셋")   ← T8 에서 3번 실패했던 테스트
//   test("일괄 삭제")
//   test("빈 상태")                   ← stop-gate 가 "없다" 고 잡아서 추가됨`,
  "tests/e2e/add.spec.ts": `// e2e (개요)
//   test("제목 없이 저장 불가")
//   test("저장 후 리스트로 이동")`,
  "tests/e2e/edit.spec.ts": `// e2e (개요)
//   test("기존 값으로 열림")
//   test("없는 id")`,

  "package.json": `{
  "name": "todo-app",
  "scripts": {
    "dev": "vite",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "test": "vitest run",
    "e2e": "playwright test",
    "verify": "bash harness/verify/gate.sh --full"
  },
  "dependencies": {
    "react": "…", "zustand": "…", "react-hook-form": "…",
    "zod": "…", "@hookform/resolvers": "…"
  }
}`,
  "tsconfig.json": `// strict: true, noUncheckedIndexedAccess: true
// → 타입 오류가 많이 잡힐수록 post-edit hook 의 안쪽 루프가 일찍 실수를 잡는다`,
  "eslint.config.js": `// 규칙 예시 (개요)
// - 컴포넌트 파일에서 직접 localStorage 접근 금지 (storage/ 만 허용)
// - 테스트에 .only / .skip 금지
// 기계로 확인 가능한 규칙은 conventions.md 보다 여기 두는 게 강하다`,
  "vitest.config.ts": `// 단위 테스트 설정 (개요)
// - tests/unit/**, jsdom, 실패 시 짧은 리포터 (요약기가 읽기 쉽게)`,
  "playwright.config.ts": `// e2e 설정 (개요)
// - tests/e2e/**, dev 서버 자동 기동, 실패 시에만 스크린샷
// - 리포터: 시나리오 이름이 그대로 보이는 list 형식 (acceptance-check 가 대응시킴)`,
}
