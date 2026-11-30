// todo-harness-design.md 의 디렉토리 구조를 계층 그대로 옮긴 데이터.
// kind: 이 파일/폴더가 하네스에서 맡는 용도. loop: 설계 문서에서 [L] 표시된 요소.

export type Kind =
  | "rule"
  | "spec"
  | "accept"
  | "decision"
  | "config"
  | "agent"
  | "command"
  | "hook"
  | "guard"
  | "loop"
  | "verify"
  | "state"
  | "context"
  | "eval"
  | "app"
  | "test"
  | "dir"

export interface TreeNode {
  name: string
  path: string
  type: "dir" | "file"
  kind: Kind
  loop?: boolean
  desc: string
  children?: TreeNode[]
}

type Raw = [name: string, kind: Kind, desc: string, loopOrChildren?: boolean | Raw[], children?: Raw[]]

function build(raws: Raw[], parent = ""): TreeNode[] {
  return raws.map(([name, kind, desc, a, b]) => {
    const isDir = name.endsWith("/")
    const clean = name.replace(/\/$/, "")
    const path = parent ? `${parent}/${clean}` : clean
    const loop = typeof a === "boolean" ? a : false
    const kids = Array.isArray(a) ? a : b
    return {
      name: clean,
      path,
      type: isDir ? "dir" : "file",
      kind,
      loop,
      desc,
      children: kids ? build(kids, path) : isDir ? [] : undefined,
    }
  })
}

const RAW: Raw[] = [
  ["CLAUDE.md", "rule", "에이전트 헌법: 목표, 규칙, 작업 순서, 완료 기준"],
  ["docs/", "dir", "사람이 쓰는 명세와 결정 기록", [
    ["spec/", "spec", "무엇을 만들지 (요구사항)", [
      ["00-overview.md", "spec", "제품 범위, 화면 3개 정의"],
      ["01-list-page.md", "spec", "리스트·검색·필터·선택·삭제(+페이징) 요구사항"],
      ["02-add-page.md", "spec", "추가 페이지 요구사항, 유효성 규칙"],
      ["03-edit-page.md", "spec", "수정 페이지 요구사항"],
    ]],
    ["acceptance/", "accept", "완료 판정 기준 (기계가 확인 가능한 형태)", [
      ["list.feature", "accept", "리스트 화면 Given/When/Then 시나리오"],
      ["add.feature", "accept", "추가 화면 시나리오"],
      ["edit.feature", "accept", "수정 화면 시나리오"],
    ]],
    ["decisions/", "decision", "ADR: 왜 그렇게 정했는지 기록", [
      ["0001-state-and-storage.md", "decision", "상태관리·저장소 선택 결정"],
    ]],
  ]],
  [".claude/", "dir", "Claude Code가 읽는 연결부 (트리거·가드)", [
    ["settings.json", "config", "권한(허용/금지 명령), hook 등록"],
    ["agents/", "agent", "역할별 서브에이전트", [
      ["planner.md", "agent", "스펙 → 작업 단위로 분해 (읽기 전용)"],
      ["implementer.md", "agent", "작업 1개 구현"],
      ["tester.md", "agent", "테스트 작성·실행"],
      ["reviewer.md", "agent", "스펙 대비 리뷰, 통과/반려 판정"],
    ]],
    ["commands/", "command", "반복 작업용 슬래시 커맨드", [
      ["feature.md", "command", "/feature <spec>: 계획→구현→검증 루프 실행", true],
      ["fix-failing.md", "command", "/fix-failing: 실패한 검증만 골라 수정 루프", true],
      ["verify.md", "command", "/verify: 전체 검증 게이트 수동 실행", true],
    ]],
    ["hooks/", "hook", "이벤트마다 자동 실행되는 스크립트", [
      ["post-edit-check.sh", "hook", "파일 수정 직후 타입체크·린트 → 즉시 피드백", true],
      ["pre-bash-guard.sh", "guard", "위험 명령(rm -rf, 강제 push) 차단"],
      ["stop-gate.sh", "hook", "검증 실패면 종료를 막고 루프 재진입", true],
    ]],
  ]],
  ["harness/", "dir", "하네스 본체 (루프·검증·상태)", [
    ["loop/", "loop", "루프 규칙", [
      ["loop.config.json", "loop", "최대 반복 횟수, 타임아웃, 재시도 정책", true],
      ["stop-conditions.md", "loop", "완료/중단/에스컬레이션 조건", true],
      ["retry-policy.md", "loop", "같은 오류 N회 시 전략 전환·사람 호출", true],
      ["run-loop.sh", "loop", "계획→구현→검증→판정 오케스트레이터", true],
    ]],
    ["verify/", "verify", "검증 게이트 = 루프의 관찰 단계", [
      ["gate.sh", "verify", "typecheck→lint→unit→e2e, 하나라도 실패면 FAIL", true],
      ["summarize-failures.ts", "verify", "긴 로그 → 핵심 오류 요약", true],
      ["acceptance-check.ts", "verify", "acceptance 시나리오 충족 체크리스트", true],
    ]],
    ["state/", "state", "루프 간 기억 (컨텍스트 리셋 대비)", [
      ["progress.md", "state", "작업 목록과 상태 todo/doing/done/blocked", true],
      ["iteration-log.jsonl", "state", "반복마다 시도·결과·다음 행동", true],
      ["known-issues.md", "state", "반복된 실수와 회피법 (학습 노트)"],
    ]],
    ["context/", "context", "매 반복에 넣을 컨텍스트", [
      ["context-pack.md", "context", "매 반복 주입할 최소 컨텍스트 목록"],
      ["conventions.md", "context", "코드 규칙: 스택, 네이밍, 폴더, 패턴"],
    ]],
    ["evals/", "eval", "하네스 자체를 개선하는 바깥 루프", [
      ["tasks/", "eval", "대표 과제", [
        ["add-filter.md", "eval", "과제: 필터에 '완료됨' 추가"],
        ["bulk-delete.md", "eval", "과제: 일괄 삭제"],
      ]],
      ["run-evals.sh", "eval", "과제 반복 실행 → 성공률·반복 수·비용", true],
      ["results/", "eval", "결과 비교 → 프롬프트·hook·규칙 개선", []],
    ]],
  ]],
  ["src/", "app", "실제 앱 (루프가 만들어내는 결과물)", [
    ["main.tsx", "app", "앱 진입점"],
    ["App.tsx", "app", "레이아웃, 라우터 연결"],
    ["routes.tsx", "app", "/, /new, /:id/edit"],
    ["pages/", "app", "화면", [
      ["TodoListPage.tsx", "app", "리스트·검색·필터·페이징·선택·삭제"],
      ["TodoAddPage.tsx", "app", "추가 화면"],
      ["TodoEditPage.tsx", "app", "수정 화면"],
    ]],
    ["components/", "app", "화면 조각", [
      ["TodoItem.tsx", "app", "항목 한 줄"],
      ["TodoForm.tsx", "app", "추가/수정 공용 폼 (RHF + zod)"],
      ["SearchBar.tsx", "app", "검색 입력"],
      ["FilterTabs.tsx", "app", "전체/진행중/완료"],
      ["BulkActionBar.tsx", "app", "선택 개수, 일괄 삭제"],
    ]],
    ["hooks/", "app", "상태 훅", [
      ["useTodos.ts", "app", "zustand 스토어 (목록·검색·필터·페이지)"],
      ["useSelection.ts", "app", "선택 상태"],
    ]],
    ["domain/", "app", "순수 로직", [
      ["todo.ts", "app", "타입, zod 스키마"],
      ["filterTodos.ts", "app", "검색+필터+페이징 순수 함수"],
    ]],
    ["storage/", "app", "저장소", [
      ["todoRepository.ts", "app", "localStorage 어댑터"],
    ]],
  ]],
  ["tests/", "test", "루프의 판정 근거", [
    ["unit/", "test", "단위 테스트", [
      ["filterTodos.test.ts", "test", "검색·필터·페이징 단위 테스트"],
      ["todo.validation.test.ts", "test", "zod 스키마 테스트"],
      ["useSelection.test.ts", "test", "선택 훅 테스트"],
    ]],
    ["e2e/", "test", "acceptance 시나리오와 1:1", [
      ["list.spec.ts", "test", "리스트 화면 e2e"],
      ["add.spec.ts", "test", "추가 화면 e2e"],
      ["edit.spec.ts", "test", "수정 화면 e2e"],
    ]],
  ]],
  ["package.json", "config", "scripts: typecheck, lint, test, e2e, verify"],
  ["tsconfig.json", "config", "TypeScript 설정"],
  ["eslint.config.js", "config", "린트 규칙"],
  ["vitest.config.ts", "config", "단위 테스트 설정"],
  ["playwright.config.ts", "config", "e2e 설정"],
]

export const ROOT: TreeNode = {
  name: "todo-app",
  path: "",
  type: "dir",
  kind: "dir",
  desc: "Todo 앱 + 하네스",
  children: build(RAW),
}

export const NODE_BY_PATH = new Map<string, TreeNode>()
;(function index(n: TreeNode) {
  if (n.path) NODE_BY_PATH.set(n.path, n)
  n.children?.forEach(index)
})(ROOT)

export function ancestorsOf(path: string): string[] {
  const parts = path.split("/")
  return parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join("/"))
}
