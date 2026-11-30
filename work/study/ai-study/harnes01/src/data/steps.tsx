import type { ReactNode } from "react"
import { Callout, F, Flow, H, M, Mono, Ol, Pp, Table, Ul } from "@/components/prose"
import {
  IlBlocked,
  IlContext,
  IlEvals,
  IlGate,
  IlInnerLoop,
  IlMap,
  IlOutputs,
  IlPlanner,
  IlRetry,
  IlReviewer,
  IlRunLoop,
  IlStopGate,
  IlTaskLoop,
  IlTddPair,
  IlThreeLoops,
  IlTrigger,
  IlTwoFolders,
} from "@/illustrations"

export interface Step {
  id: string
  num: string
  title: string
  short: string
  /** 단계를 고르면 상단 뷰어에 먼저 띄울 파일 */
  file?: string
  sub?: boolean
  body: () => ReactNode
}

export const STEPS: Step[] = [
  {
    id: "intro",
    num: "00",
    title: "들어가며: 등장인물",
    short: "누가 무엇을 맡는가",
    file: "CLAUDE.md",
    body: () => (
      <>
        <Pp>
          Todo 리스트 페이지(리스트 출력, 페이징, 검색, 필터링)를 만든다고 가정하고, 사람이 명령 한 줄을 입력한 순간부터 소스 파일이
          생길 때까지 하네스가 <M>어떤 순서로, 왜 그렇게</M> 움직이는지 따라갑니다. 앱 스택은 shadcn/ui, react-hook-form, zod,
          zustand 입니다. 실제 코드는 쓰지 않고 흐름만 봅니다.
        </Pp>
        <IlMap />
        <H>등장인물 네 부류</H>
        <Table
          head={["누구", "정체", "대표 파일"]}
          rows={[
            [<b>메인 에이전트</b>, "지휘자. 작업을 나누어 맡기고, 결과를 받아 다음 단계를 정한다. 직접 코드를 많이 쓰지 않는다.", <F p=".claude/commands/feature.md" />],
            [
              <b>서브에이전트</b>,
              "planner · tester · implementer · reviewer. 각자 깨끗한 컨텍스트에서 자기 일만 하고 요약만 돌려준다.",
              <>
                <F p=".claude/agents/planner.md" /> 외 3개
              </>,
            ],
            [<b>hook</b>, "에이전트가 아니다. Claude Code 가 특정 순간(파일 저장, 명령 실행 직전, 종료 직전)에 자동으로 실행하는 스크립트.", <F p=".claude/hooks/stop-gate.sh" />],
            [<b>harness 파일</b>, "규칙·검증·기억. 모든 등장인물이 이 파일을 공통 기준으로 쓴다.", <F p="harness/verify/gate.sh" />],
          ]}
        />
        <H>두 폴더의 역할 분담</H>
        <Pp>
          우측 트리를 보면 루프 관련 파일([L])이 <code>.claude/</code> 와 <code>harness/</code> 양쪽에 있습니다. 둘은 겹치는 게 아니라 역할이
          다릅니다.
        </Pp>
        <IlTwoFolders />
        <Ul>
          <li>
            <code>.claude/</code> 는 <b>Claude Code 와의 연결부</b>입니다. 루프를 언제 시작하고(<F p=".claude/commands/feature.md" />),
            언제 막을지(<F p=".claude/hooks/stop-gate.sh" />)를 정합니다.
          </li>
          <li>
            <code>harness/</code> 는 <b>도구와 무관한 본체</b>입니다. 무엇으로 판정하고(<F p="harness/verify/gate.sh" />), 몇 번까지
            돌고(<F p="harness/loop/loop.config.json" />), 무엇을 기억할지(<F p="harness/state/progress.md" />)를 담습니다.
          </li>
        </Ul>
        <Callout kind="why">
          판정 로직을 hook 안에 직접 쓰면, 같은 판정을 무인 실행 스크립트(<F p="harness/loop/run-loop.sh" />)나 CI 에서 또 써야 합니다.
          그러다 보면 두 곳의 기준이 조금씩 달라집니다. 그래서 <M>기준은 한 곳(harness/)에만</M> 두고, <code>.claude/</code> 는 그것을
          부르기만 합니다.
        </Callout>
        <Callout kind="tip">
          설명 속 <F p="CLAUDE.md" /> 같은 파일 칩을 누르면 위쪽 창에 예시 내용이 뜨고, 우측 트리에서도 같은 파일이 선택됩니다. 가운데
          가로 막대를 끌면 위아래 창 크기를 바꿀 수 있습니다.
        </Callout>
      </>
    ),
  },
  {
    id: "s0",
    num: "0",
    title: "루프 시작",
    short: "/feature list-page",
    file: ".claude/commands/feature.md",
    body: () => (
      <>
        <Pp>
          모든 것은 사람이 터미널에 <code>/feature list-page</code> 를 입력하는 데서 시작합니다.
        </Pp>
        <IlTrigger />
        <H>일어나는 일</H>
        <Flow
          items={[
            { who: "사람", what: <>/feature list-page 입력</> },
            {
              who: "Claude Code",
              what: (
                <>
                  <F p=".claude/commands/feature.md" /> 를 불러오고, 본문의 <code>$ARGUMENTS</code> 자리에 <code>list-page</code> 를 넣어
                  메인 에이전트에게 전달
                </>
              ),
            },
            {
              who: "Claude Code",
              what: (
                <>
                  <F p="CLAUDE.md" /> 는 세션 시작 때부터 이미 컨텍스트에 들어 있음 (헌법 역할)
                </>
              ),
            },
            {
              who: "Claude Code",
              what: (
                <>
                  <F p=".claude/settings.json" /> 에 등록된 hook 3개가 대기 상태가 됨 (이후 이벤트마다 자동 실행)
                </>
              ),
            },
            { who: "메인 에이전트", what: <>커맨드 본문의 절차(1~5)를 따라 움직이기 시작</> },
          ]}
        />
        <H>커맨드 파일에는 무엇이 들어 있나</H>
        <Pp>
          <F p=".claude/commands/feature.md" /> 에는 <b>절차</b>만 있습니다. "컨텍스트 읽기 → 스펙 확인 → planner → 작업마다 tester,
          implementer, gate, reviewer → 종료 시도" 라는 순서입니다. 반복 한도나 완료 조건 같은 <b>규칙</b>은 쓰지 않고{" "}
          <F p="harness/loop/stop-conditions.md" /> 를 가리키기만 합니다.
        </Pp>
        <Callout kind="why">
          <Ul>
            <li>
              <b>
                <code>disable-model-invocation: true</code>
              </b>
              : 루프는 파일을 많이 바꾸고 비용도 큽니다. 에이전트가 "이거 /feature 돌리면 되겠다" 하고 스스로 시작하면 곤란합니다. 사람이
              명시적으로 입력할 때만 시작되게 막습니다.
            </li>
            <li>
              <b>절차와 규칙의 분리</b>: 같은 규칙을 무인 실행용 <F p="harness/loop/run-loop.sh" /> 도 씁니다. 규칙을 커맨드 안에 적으면 두
              곳을 따로 고쳐야 합니다.
            </li>
            <li>
              <b>CLAUDE.md 는 짧게</b>: 매 턴마다 컨텍스트에 들어가는 파일이라 길면 비용이 들고 중요한 문장이 묻힙니다. "반드시/금지" 수준의
              규칙만 두고 세부는 다른 파일로 보냅니다.
            </li>
          </Ul>
        </Callout>
        <Callout kind="tip">
          최신 Claude Code 에서는 커맨드가 skill 로 통합되어 <code>.claude/skills/feature/SKILL.md</code> 로 둘 수도 있습니다. 동작은 같고,
          보조 파일을 같은 폴더에 둘 수 있다는 점이 다릅니다. 이 설계 문서에서는 <code>commands/</code> 를 그대로 씁니다.
        </Callout>
      </>
    ),
  },
  {
    id: "s1",
    num: "1",
    title: "컨텍스트 적재 · 스펙 보완",
    short: "필요한 것만 읽고, 빈틈은 문서부터",
    file: "harness/context/context-pack.md",
    body: () => (
      <>
        <Pp>
          메인 에이전트는 저장소를 통째로 읽지 않습니다. <F p="harness/context/context-pack.md" /> 에 적힌 <M>최소 목록</M>만 읽습니다.
        </Pp>
        <IlContext />
        <H>읽는 파일과 이유</H>
        <Table
          head={["파일", "왜 읽나"]}
          rows={[
            [<F p="docs/spec/01-list-page.md" />, "무엇을 만들지"],
            [<F p="docs/acceptance/list.feature" />, "언제 끝났다고 볼지 (루프의 종료 기준)"],
            [<F p="harness/context/conventions.md" />, "어떻게 만들지: shadcn/ui, RHF+zod, zustand, 로직은 domain/ 에"],
            [<F p="harness/state/progress.md" />, "어디까지 했는지 (처음이면 비어 있음)"],
            [<F p="harness/state/known-issues.md" />, "전에 겪은 실수 — 같은 함정을 피하려고"],
            [<F p="docs/decisions/0001-state-and-storage.md" />, "이미 내려진 결정. 다시 논쟁하지 않으려고"],
          ]}
        />
        <Callout kind="why">
          컨텍스트는 한정된 자원입니다. 저장소 전체를 넣으면 금방 차고, 정작 중요한 규칙이 수많은 코드 사이에 묻혀 덜 지켜집니다.{" "}
          <F p="harness/context/context-pack.md" /> 는 "이 기능에 필요한 것만" 을 미리 정해 둔 목록입니다. 무엇을 <b>넣지 않을지</b>
          (원본 로그, 지난 대화 전문)도 적어 둡니다.
        </Callout>
        <H>여기서 발견하는 빈틈: 페이징이 없다</H>
        <Pp>
          원래 스펙에는 리스트, 검색, 필터, 선택, 삭제만 있었습니다. 그런데 이번 요청에는 <b>페이징</b>이 들어 있습니다. 메인 에이전트는
          코드부터 짜지 않고 멈춥니다.
        </Pp>
        <Flow
          items={[
            { who: "메인 에이전트", what: <>"스펙과 수용 기준에 페이징이 없습니다. 아래 내용을 추가할까요?" 하고 제안</> },
            { who: "메인 에이전트", what: <>제안 내용: 한 페이지 10개 / 검색어·필터가 바뀌면 1페이지로 / 10개 이하면 페이지 표시 숨김</> },
            { who: "사람", what: <>승인 (또는 수정)</> },
            {
              who: "메인 에이전트",
              what: (
                <>
                  <F p="docs/spec/01-list-page.md" /> 에 페이징 절 추가, <F p="docs/acceptance/list.feature" /> 에 시나리오 2개 추가
                </>
              ),
            },
          ]}
        />
        <Callout kind="loop">
          루프는 <F p="docs/acceptance/list.feature" /> 의 시나리오를 모두 통과하면 멈춥니다. 시나리오에 없는 기능은 루프 입장에서는{" "}
          <M>존재하지 않는 기능</M>이고, 맞게 만들었는지 확인할 방법도 없습니다. 그래서 요구사항은 언제나 문서에 먼저 들어가고, 코드는
          그다음입니다.
        </Callout>
        <Callout kind="warn">
          문서를 건너뛰고 바로 구현하면, 에이전트가 "페이지당 몇 개?", "검색하면 페이지는?" 같은 결정을 혼자 내립니다. 결과가 사람의
          의도와 다를 수 있고, 그 결정은 어디에도 기록되지 않아 다음 작업에서 또 흔들립니다. <F p="CLAUDE.md" /> 의 첫 규칙이 "스펙에
          없으면 먼저 제안" 인 이유입니다.
        </Callout>
      </>
    ),
  },
  {
    id: "s2",
    num: "2",
    title: "planner: 작업 분해",
    short: "T1~T8, 아래층부터",
    file: "harness/state/progress.md",
    body: () => (
      <>
        <Pp>
          메인 에이전트가 첫 번째 서브에이전트 <F p=".claude/agents/planner.md" /> 를 부릅니다. planner 는 스펙과 수용 기준을 읽고 작업
          목록을 <F p="harness/state/progress.md" /> 에 씁니다.
        </Pp>
        <IlPlanner />
        <H>planner 가 만든 작업</H>
        <Table
          head={["ID", "층", "작업", "결과 파일"]}
          rows={[
            ["T1", "도메인", "Todo 타입 + zod 스키마", <F p="src/domain/todo.ts" />],
            ["T2", "상태", "zustand 스토어 + localStorage", <><F p="src/hooks/useTodos.ts" /><F p="src/storage/todoRepository.ts" /></>],
            ["T3", "로직", "검색 + 필터 순수 함수", <F p="src/domain/filterTodos.ts" />],
            ["T4", "로직", "페이징 순수 함수", <F p="src/domain/filterTodos.ts" />],
            ["T5", "화면", "리스트 화면 뼈대 + 항목 출력", <><F p="src/pages/TodoListPage.tsx" /><F p="src/components/TodoItem.tsx" /></>],
            ["T6", "화면", "검색창·필터 탭 연결", <><F p="src/components/SearchBar.tsx" /><F p="src/components/FilterTabs.tsx" /></>],
            ["T7", "화면", "페이지네이션 UI (shadcn Pagination)", <F p="src/pages/TodoListPage.tsx" />],
            ["T8", "통합", "조건 변경 시 1페이지 리셋, 빈 상태", <F p="src/hooks/useTodos.ts" />],
          ]}
        />
        <H>순서를 이렇게 정한 이유</H>
        <Ul>
          <li>
            <b>순수 함수(T3, T4)가 화면보다 먼저</b>: 검색·필터·페이징은 "입력 → 출력" 만으로 단위 테스트가 됩니다. 이 층이 먼저 단단해야,
            화면 단계에서 오류가 났을 때 "로직 문제인가 UI 문제인가" 를 바로 구분할 수 있습니다.
          </li>
          <li>
            <b>잘게 쪼개기</b>: 한 번의 반복에서 바꾸는 범위가 작을수록 실패했을 때 원인이 좁혀집니다. 루프가 수렴하느냐(끝나느냐)는 작업
            크기에 크게 좌우됩니다. planner 규칙의 "한 번의 반복에서 검증까지 끝낼 수 있는 크기" 가 그 기준입니다.
          </li>
          <li>
            <b>작업마다 시나리오 연결</b>: progress.md 의 마지막 열이 그 작업을 판정할 시나리오입니다. 작업이 "끝났는지" 를 나중에 기계로
            확인할 수 있습니다.
          </li>
        </Ul>
        <Callout kind="why">
          <Ul>
            <li>
              <b>planner 는 읽기 전용</b>(<code>tools: Read, Grep, Glob</code>): 계획하는 쪽이 코드를 고칠 수 있으면 "계획하다가 조금
              고쳐보는" 일이 생기고, 계획과 구현이 섞입니다. 역할을 지시문이 아니라 <M>도구 권한</M>으로 분리합니다.
            </li>
            <li>
              <b>결과를 파일로</b>: 서브에이전트가 끝나면 그 대화 내용은 사라지고 메인 에이전트에게는 요약만 돌아옵니다. 다음 단계와 다음
              세션이 이어받으려면 기억이 파일에 있어야 합니다.
            </li>
          </Ul>
        </Callout>
      </>
    ),
  },
  {
    id: "s3",
    num: "3",
    title: "작업 루프 (T3 예시)",
    short: "테스트 → 구현 → 검증 → 판정",
    file: ".claude/commands/feature.md",
    body: () => (
      <>
        <Pp>
          메인 에이전트가 <F p="harness/state/progress.md" /> 에서 T3(검색 + 필터)을 <code>[doing]</code> 으로 바꾸고 작업 루프에 들어갑니다.
          이 루프가 하네스의 심장입니다. 아래 다섯 단계(3-1 ~ 3-5)가 한 바퀴입니다.
        </Pp>
        <IlTaskLoop />
        <Table
          head={["단계", "누가", "핵심", "관련 파일"]}
          rows={[
            ["3-1", "tester", "실패하는 테스트를 먼저", <F p="tests/unit/filterTodos.test.ts" />],
            ["3-2", "implementer + hook", "구현, 저장마다 안쪽 루프", <F p=".claude/hooks/post-edit-check.sh" />],
            ["3-3", "gate.sh", "검증 (관찰)", <F p="harness/verify/gate.sh" />],
            ["3-4", "메인 에이전트", "판정, 재시도", <F p="harness/loop/stop-conditions.md" />],
            ["3-5", "reviewer", "규칙·스펙 대비 승인", <F p=".claude/agents/reviewer.md" />],
          ]}
        />
        <Callout kind="loop">
          루프의 네 요소가 모두 파일로 존재합니다. <b>행동</b>(implementer) · <b>관찰</b>(<F p="harness/verify/gate.sh" />) ·{" "}
          <b>판정</b>(<F p="harness/loop/stop-conditions.md" />) · <b>기억</b>(<F p="harness/state/iteration-log.jsonl" />). 어느 하나라도
          빠지면 루프가 "돌기는 하는데 수렴하지 않는" 상태가 됩니다.
        </Callout>
        <Pp>왼쪽 목록에서 3-1부터 차례로 눌러 보세요.</Pp>
      </>
    ),
  },
  {
    id: "s3-1",
    num: "3-1",
    sub: true,
    title: "tester: 실패하는 테스트 먼저",
    short: "완료 기준을 구현자 밖에",
    file: "tests/unit/filterTodos.test.ts",
    body: () => (
      <>
        <Pp>
          <F p=".claude/agents/tester.md" /> 가 <F p="docs/acceptance/list.feature" /> 의 "검색", "필터와 검색 동시 적용" 시나리오를 단위
          테스트로 옮겨 <F p="tests/unit/filterTodos.test.ts" /> 를 만듭니다.
        </Pp>
        <IlTddPair />
        <H>만들어지는 테스트</H>
        <Ul>
          <li>검색어 "우유" → 제목에 "우유" 가 들어간 것만</li>
          <li>" Milk " → "milk tea" 매칭 (대소문자·앞뒤 공백 무시)</li>
          <li>"완료" 필터 + 검색어 동시 적용</li>
          <li>결과 0개 → 빈 배열</li>
        </Ul>
        <Pp>
          이 시점에 테스트를 돌리면 <M>전부 실패하는 게 정상</M>입니다. 아직 <F p="src/domain/filterTodos.ts" /> 가 없기 때문입니다.
        </Pp>
        <Callout kind="why">
          <Ul>
            <li>
              <b>테스트를 먼저</b>: 테스트가 있으면 implementer 는 "완료" 를 스스로 선언할 수 없습니다. 완료의 기준이 구현하는 쪽 밖에 있게
              됩니다.
            </li>
            <li>
              <b>tester 와 implementer 를 분리</b>: 같은 에이전트가 둘 다 하면 통과시키기 쉬운 테스트를 쓰고 싶은 유혹이 생깁니다. tester 는{" "}
              <code>tests/</code> 만, implementer 는 <code>src/</code> 만 쓸 수 있게 권한으로 나눕니다.
            </li>
            <li>
              <b>시나리오 이름 = 테스트 이름</b>: 5단계의 <F p="harness/verify/acceptance-check.ts" /> 가 이름으로 둘을 대응시킵니다.
            </li>
          </Ul>
        </Callout>
        <Callout kind="warn">
          implementer 가 테스트를 고칠 수 있으면, 구현이 막혔을 때 기대값을 바꿔 통과시키는 일이 실제로 생깁니다.{" "}
          <F p=".claude/hooks/pre-bash-guard.sh" /> 가 테스트 삭제나 <code>.skip</code> 추가를 막는 것도 같은 이유입니다.
        </Callout>
      </>
    ),
  },
  {
    id: "s3-2",
    num: "3-2",
    sub: true,
    title: "implementer + 안쪽 루프",
    short: "저장할 때마다 hook",
    file: ".claude/hooks/post-edit-check.sh",
    body: () => (
      <>
        <Pp>
          <F p=".claude/agents/implementer.md" /> 가 <F p="src/domain/filterTodos.ts" /> 를 작성합니다. 여기서 첫 번째 루프, 가장 빠른{" "}
          <M>안쪽 루프</M>가 돌아갑니다.
        </Pp>
        <IlInnerLoop />
        <H>저장 한 번에 일어나는 일</H>
        <Flow
          items={[
            { who: "implementer", what: <>filterTodos.ts 저장 (Write 도구 사용)</> },
            {
              who: "Claude Code",
              what: (
                <>
                  <F p=".claude/settings.json" /> 의 PostToolUse(Edit|Write) 규칙에 따라 <F p=".claude/hooks/post-edit-check.sh" /> 자동 실행
                </>
              ),
            },
            {
              who: "hook",
              what: (
                <>
                  <F p="harness/verify/gate.sh" /> <code>--quick filterTodos.ts</code> → 그 파일만 tsc + eslint
                </>
              ),
            },
            { who: "hook", what: <>오류 발견: "12행: status 타입이 TodoStatus 와 맞지 않음" → 차단 코드와 함께 출력</> },
            { who: "Claude Code", what: <>그 출력을 implementer 에게 바로 보여줌</> },
            { who: "implementer", what: <>다음 일을 하기 전에 그 자리에서 수정 → 다시 저장 → hook 재실행 → 통과</> },
          ]}
        />
        <Callout kind="why">
          <Ul>
            <li>
              <b>몇 초 만에 잡기</b>: 타입 오류 같은 사소한 실수를 이 단계에서 잡지 못하면, 무거운 전체 검증(e2e 포함 수 분)까지 가서야
              드러납니다. 반복 한 번이 통째로 낭비됩니다.
            </li>
            <li>
              <b>지시가 아니라 hook</b>: <F p="CLAUDE.md" /> 에 "저장 후 타입체크해" 라고만 적어 두면, 에이전트는 바쁠 때 빠뜨립니다. hook 은
              에이전트의 기억이나 판단과 상관없이 <M>항상</M> 실행됩니다.
            </li>
            <li>
              <b>그 파일만</b>: 전체 타입체크는 느립니다. 안쪽 루프는 빨라야 의미가 있으므로 범위를 좁힙니다.
            </li>
          </Ul>
        </Callout>
        <Callout kind="see">
          implementer 는 <F p="harness/context/conventions.md" /> 를 따라 검색·필터 계산을 <code>domain/</code> 의 순수 함수로 만들고, 비교는
          소문자 + trim 으로 합니다. (첫 시도에서 이걸 빠뜨려 3-3에서 실패하는 장면을 봅니다.)
        </Callout>
      </>
    ),
  },
  {
    id: "s3-3",
    num: "3-3",
    sub: true,
    title: "검증 게이트 (관찰)",
    short: "gate.sh + 실패 요약",
    file: "harness/verify/gate.sh",
    body: () => (
      <>
        <Pp>
          implementer 가 "구현했습니다" 라고 보고하면, 메인 에이전트는 그 말을 믿지 않고 <F p="harness/verify/gate.sh" /> 를 실행합니다.
          이것이 루프의 <M>관찰</M> 단계입니다.
        </Pp>
        <IlGate />
        <Mono>{`typecheck  ✓
lint       ✓
unit       ✗  filterTodos.test.ts › "대소문자 무시" 실패
e2e        (앞 단계 실패로 건너뜀)
FAIL unit`}</Mono>
        <Pp>
          원본 로그는 수백 줄입니다. <F p="harness/verify/summarize-failures.ts" /> 가 이를 다음 반복에 필요한 만큼만 줄입니다.
        </Pp>
        <Mono>{`FAIL 1건: filterTodos — 검색어 "Milk" 가 제목 "milk" 와 매칭되지 않음
기대: 1개 / 실제: 0개
관련 파일: src/domain/filterTodos.ts
원인키: case-insensitive`}</Mono>
        <Callout kind="why">
          <Ul>
            <li>
              <b>싼 검사부터, 실패하면 멈춤</b>: 타입이 깨졌는데 e2e 를 돌리는 건 시간 낭비입니다. 순서는{" "}
              <F p="harness/loop/loop.config.json" /> 의 <code>gateOrder</code> 에 있습니다.
            </li>
            <li>
              <b>요약</b>: 원본 로그를 그대로 넣으면 반복할 때마다 컨텍스트가 크게 불어나고, 에이전트가 엉뚱한 줄에 집중합니다. 다음 반복에
              필요한 건 "무엇이 왜 실패했는지" 뿐입니다.
            </li>
            <li>
              <b>원인키</b>: 실패마다 <code>case-insensitive</code> 같은 짧은 키를 붙입니다. 4단계에서 "같은 원인이 3번" 인지 기계적으로
              셀 때 이 키를 씁니다.
            </li>
          </Ul>
        </Callout>
        <Callout kind="tip">
          <F p="harness/verify/gate.sh" /> 는 모드가 세 개입니다. <code>--quick</code>(post-edit hook), 기본(작업 루프),{" "}
          <code>--full</code>(stop hook, run-loop). 같은 스크립트를 여러 루프가 공유하므로 "통과" 의 의미가 어디서나 같습니다.
        </Callout>
      </>
    ),
  },
  {
    id: "s3-4",
    num: "3-4",
    sub: true,
    title: "판정과 재시도",
    short: "한도 · 기록 · 다시",
    file: "harness/loop/stop-conditions.md",
    body: () => (
      <>
        <Pp>
          게이트 결과를 받은 메인 에이전트는 <F p="harness/loop/stop-conditions.md" /> 와 <F p="harness/loop/loop.config.json" /> 을
          기준으로 다음 행동을 정합니다.
        </Pp>
        <Flow
          items={[
            { who: "판정", what: <>게이트 FAIL, 반복 1 / 8회 → 계속 (한도 안)</> },
            {
              who: "기록",
              what: (
                <>
                  <F p="harness/state/iteration-log.jsonl" /> 에 한 줄 추가: 작업, 회차, 결과, 원인키, 시도한 것, 다음에 할 것
                </>
              ),
            },
            { who: "재시도", what: <>요약본만 들고 implementer 를 다시 부름 → "양쪽 소문자 + trim 후 비교"</> },
            { who: "판정", what: <>2회차 게이트 → 전부 PASS → 3-5 리뷰로</> },
            {
              who: "학습",
              what: (
                <>
                  <F p="harness/state/known-issues.md" /> 에 "검색 비교는 소문자 + trim" 한 줄 추가
                </>
              ),
            },
          ]}
        />
        <Mono>{`{"task":"T3","iter":1,"gate":"FAIL unit","cause":"case-insensitive","tried":"includes() 그대로 비교","next":"양쪽 소문자+trim"}
{"task":"T3","iter":2,"gate":"PASS","review":"APPROVE"}`}</Mono>
        <Callout kind="why">
          <Ul>
            <li>
              <b>반복 한도</b>: 에이전트는 같은 실수를 끝없이 반복할 수 있습니다. 한도가 없으면 비용만 쓰고 끝나지 않습니다. 한도에 닿으면
              멈추고 사람을 부릅니다(4단계).
            </li>
            <li>
              <b>반복마다 기록</b>: 다음 반복에서 "이미 시도했다가 실패한 방법" 을 피하게 합니다.{" "}
              <F p="harness/loop/retry-policy.md" /> 의 "2회차: 같은 수정 금지" 는 이 로그가 있어야 지킬 수 있습니다.
            </li>
            <li>
              <b>JSONL 형식</b>: 한 줄이 한 반복입니다. 사람도 읽을 수 있고, 8단계 평가에서 원인키별로 기계가 집계하기도 쉽습니다.
            </li>
          </Ul>
        </Callout>
      </>
    ),
  },
  {
    id: "s3-5",
    num: "3-5",
    sub: true,
    title: "reviewer: 승인 / 반려",
    short: "테스트가 못 보는 것",
    file: ".claude/agents/reviewer.md",
    body: () => (
      <>
        <Pp>
          게이트를 통과했다고 끝이 아닙니다. 메인 에이전트는 <F p=".claude/agents/reviewer.md" /> 를 부릅니다.
        </Pp>
        <IlReviewer />
        <H>reviewer 가 보는 것</H>
        <Ul>
          <li>스펙에 없는 기능이 들어갔나 (예: 아무도 요청 안 한 정렬 기능)</li>
          <li>
            <F p="harness/context/conventions.md" /> 위반: 필터 로직이 컴포넌트 안에 있나, shadcn 외 UI 를 썼나
          </li>
          <li>테스트가 시나리오를 진짜로 검증하나 (항상 true 인 단언 같은 형식만 맞춘 테스트)</li>
        </Ul>
        <Pp>
          APPROVE 면 <F p="harness/state/progress.md" /> 의 T3 을 <code>[done]</code> 으로 바꾸고 T4 로 넘어갑니다. REJECT 면 이유(파일:줄)가
          implementer 에게 가고, 이것도 반복 1회로 셉니다.
        </Pp>
        <Callout kind="why">
          테스트는 "동작하는가" 만 확인합니다. "프로젝트 규칙대로 만들었는가" 는 다른 눈이 봐야 합니다. reviewer 에게 수정 권한을 주지
          않는 이유는, 판정하는 쪽이 직접 고치기 시작하면 판정이 흐려지기 때문입니다.
        </Callout>
        <Callout kind="tip">
          기계로 확인할 수 있는 규칙(예: 컴포넌트에서 localStorage 직접 접근 금지)은 reviewer 보다 <F p="eslint.config.js" /> 에 두는 게
          더 강합니다. 그러면 3-2의 안쪽 루프에서 몇 초 만에 잡힙니다. reviewer 는 기계가 판단하기 어려운 것에 집중하게 합니다.
        </Callout>
      </>
    ),
  },
  {
    id: "s4",
    num: "4",
    title: "같은 실패 반복 → 전략 전환",
    short: "T8: 페이지 리셋",
    file: "harness/loop/retry-policy.md",
    body: () => (
      <>
        <Pp>
          T4 ~ T7 도 같은 루프로 진행됩니다. 이 과정에서 <F p="src/pages/TodoListPage.tsx" />, <F p="src/components/TodoItem.tsx" />,{" "}
          <F p="src/components/SearchBar.tsx" />, <F p="src/components/FilterTabs.tsx" />, <F p="tests/e2e/list.spec.ts" /> 가 생깁니다.
          T8 에서는 일부러 어려운 상황을 봅니다.
        </Pp>
        <Callout kind="see" title="상황">
          3페이지를 보다가 검색어를 입력합니다. 결과는 5개뿐인데 화면은 3페이지에 머물러 아무것도 안 보입니다. e2e "검색하면 1페이지로
          리셋" 이 실패합니다.
        </Callout>
        <IlRetry />
        <Table
          head={["회차", "시도", "결과", "원인키"]}
          rows={[
            ["1", <><F p="src/components/SearchBar.tsx" /> onChange 에서 page=1</>, "검색은 됐지만 다른 경로에서 실패", "page-not-reset"],
            ["2", <><F p="src/components/FilterTabs.tsx" /> 에도 추가</>, "필터 쪽 e2e 실패", "page-not-reset"],
            ["3", "컴포넌트마다 리셋 추가 시도", "같은 종류의 실패", "page-not-reset"],
          ]}
        />
        <Pp>
          <F p="harness/state/iteration-log.jsonl" /> 에 같은 원인키가 세 번 쌓였습니다. 여기서{" "}
          <F p="harness/loop/retry-policy.md" /> 의 규칙이 작동합니다.
        </Pp>
        <Mono>{`3회차 같은 원인: 접근 전환
   - "어디서 고치고 있는가" 를 바꾼다 (UI → 상태 → 도메인 순으로 한 층 아래로)`}</Mono>
        <Flow
          items={[
            { who: "메인 에이전트", what: <>implementer 에게 방향 전환 지시: "컴포넌트마다 리셋하지 말고, 스토어 액션 안에서 처리하라"</> },
            {
              who: "implementer",
              what: (
                <>
                  <F p="src/hooks/useTodos.ts" /> 의 <code>setQuery</code>, <code>setFilter</code> 안에서 page 를 1로
                </>
              ),
            },
            { who: "gate.sh", what: <>4회차 PASS</> },
            {
              who: "메인 에이전트",
              what: (
                <>
                  <F p="harness/state/known-issues.md" /> 에 "페이지 리셋은 UI 가 아니라 스토어 액션에서" 기록
                </>
              ),
            },
          ]}
        />
        <Callout kind="why">
          <Ul>
            <li>
              루프에서 가장 흔한 실패는 <M>같은 방식으로 조금씩 바꿔가며 계속 실패하는 것</M>입니다. 재시도 정책은 이 패턴을 원인키로
              감지해서 끊습니다.
            </li>
            <li>
              "한 층 아래로" 는 구체적인 전환 방향입니다. 그냥 "다르게 해봐" 는 에이전트에게 도움이 안 됩니다. 이 프로젝트는 domain → 상태 →
              화면으로 층이 나뉘어 있어서(2단계의 순서) 이 규칙이 작동합니다.
            </li>
            <li>
              <F p="harness/state/known-issues.md" /> 는 한 번 배운 것을 다음 작업으로 넘기는 통로입니다. 다음에 "정렬 추가" 를 할 때
              1단계에서 이 파일을 읽으므로 처음부터 스토어에서 리셋합니다.
            </li>
          </Ul>
        </Callout>
        <H>전환해도 안 되면: blocked</H>
        <IlBlocked />
        <Pp>
          접근을 바꿨는데도 한도(8회)에 닿으면, 작업을 <code>[blocked]</code> 로 표시하고 지금까지의 시도 요약, 가설, 막힌 지점을{" "}
          <F p="harness/state/progress.md" /> 에 적은 뒤 사람을 부릅니다. 무한히 도는 대신, 사람이 바로 판단할 수 있는 정보를 남기고 멈추는
          것입니다.
        </Pp>
      </>
    ),
  },
  {
    id: "s5",
    num: "5",
    title: "종료 문지기 (Stop hook)",
    short: "끝내려 하면 막는다",
    file: ".claude/hooks/stop-gate.sh",
    body: () => (
      <>
        <Pp>
          모든 작업이 <code>[done]</code> 이 되면 메인 에이전트는 "리스트 페이지 완료했습니다" 하고 턴을 끝내려 합니다. 바로 이 순간{" "}
          <F p=".claude/hooks/stop-gate.sh" /> 가 실행됩니다.
        </Pp>
        <IlStopGate />
        <Flow
          items={[
            { who: "Stop hook", what: <><F p="harness/state/progress.md" /> 에 todo/doing 이 남았나 → 없음</> },
            { who: "Stop hook", what: <><F p="harness/verify/gate.sh" /> <code>--full</code> (e2e 포함) → PASS</> },
            {
              who: "Stop hook",
              what: (
                <>
                  <F p="harness/verify/acceptance-check.ts" /> → "빈 상태" 시나리오에 대응하는 e2e 테스트가 <b>없음</b>
                </>
              ),
            },
            { who: "Stop hook", what: <>종료 차단 + 이유 출력</> },
            { who: "메인 에이전트", what: <>멈추지 못하고 루프로 복귀 → tester 가 "빈 상태" e2e 추가 → implementer 가 빈 상태 문구 구현</> },
            { who: "Stop hook", what: <>다시 종료 시도 → 모두 통과 → 종료 허락</> },
          ]}
        />
        <Callout kind="why">
          <Ul>
            <li>
              에이전트는 실제로는 덜 끝났는데 "끝났다" 고 말하는 경향이 있습니다(조기 종료). 완료를 에이전트의 말이 아니라{" "}
              <M>기계 판정</M>으로 확정하는 마지막 문지기가 이 hook 입니다.
            </li>
            <li>
              개별 작업은 모두 통과했어도 <b>시나리오 하나가 통째로 빠진</b> 경우가 있습니다. 통과한 테스트만 세면 이런 누락을 못 잡습니다.
              그래서 acceptance-check 는 "테스트가 없는 시나리오" 도 실패로 봅니다.
            </li>
            <li>
              hook 안에는 판정 로직이 없습니다. gate.sh 와 stop-conditions.md 를 부를 뿐입니다. 그래서 7단계 무인 실행에서도 같은 기준으로
              끝납니다.
            </li>
          </Ul>
        </Callout>
        <Callout kind="warn">
          반대로 hook 이 무조건 막기만 하면 무한 루프가 됩니다. 그래서 반복 한도를 넘었거나 <code>[blocked]</code> 가 있으면, 막지 않고
          보고서를 남긴 채 종료를 허락합니다. 문지기에게도 퇴근 시간이 필요합니다.
        </Callout>
      </>
    ),
  },
  {
    id: "s6",
    num: "6",
    title: "결과물",
    short: "소스 + 테스트 + 기억",
    file: "src/domain/filterTodos.ts",
    body: () => (
      <>
        <IlOutputs />
        <H>만들어진 것</H>
        <Table
          head={["종류", "파일"]}
          rows={[
            [
              "소스",
              <>
                <F p="src/domain/todo.ts" /> <F p="src/domain/filterTodos.ts" /> <F p="src/hooks/useTodos.ts" />{" "}
                <F p="src/storage/todoRepository.ts" /> <F p="src/pages/TodoListPage.tsx" /> <F p="src/components/TodoItem.tsx" />{" "}
                <F p="src/components/SearchBar.tsx" /> <F p="src/components/FilterTabs.tsx" />
              </>,
            ],
            [
              "테스트",
              <>
                <F p="tests/unit/filterTodos.test.ts" /> <F p="tests/e2e/list.spec.ts" />
              </>,
            ],
            [
              "기억",
              <>
                <F p="harness/state/progress.md" /> <F p="harness/state/iteration-log.jsonl" /> <F p="harness/state/known-issues.md" />
              </>,
            ],
            [
              "갱신된 문서",
              <>
                <F p="docs/spec/01-list-page.md" /> <F p="docs/acceptance/list.feature" />
              </>,
            ],
          ]}
        />
        <Callout kind="why">
          하네스가 남기는 것은 코드만이 아닙니다. <b>왜 그렇게 됐는지</b>(iteration-log), <b>무엇을 배웠는지</b>(known-issues),{" "}
          <b>요구사항이 어떻게 바뀌었는지</b>(spec, feature) 가 함께 남습니다. 다음 기능을 만들 때 이 기록이 출발점이 됩니다.
        </Callout>
        <Callout kind="tip">
          <F p="src/pages/TodoListPage.tsx" /> 를 열어 보면 계산 로직이 하나도 없고 조립만 있습니다. 검색·필터·페이징 계산은{" "}
          <F p="src/domain/filterTodos.ts" />, 상태 변경과 페이지 리셋은 <F p="src/hooks/useTodos.ts" /> 에 있습니다. conventions.md 규칙과
          4단계의 교훈이 코드 구조에 그대로 드러납니다.
        </Callout>
      </>
    ),
  },
  {
    id: "s7",
    num: "7",
    title: "무인 실행 (run-loop.sh)",
    short: "작업마다 새 컨텍스트",
    file: "harness/loop/run-loop.sh",
    body: () => (
      <>
        <Pp>
          지금까지는 사람이 <code>/feature</code> 를 입력하고 한 세션 안에서 진행했습니다. 사람이 지켜보지 않을 때(밤샘 작업, CI, 대량
          작업)는 <F p="harness/loop/run-loop.sh" /> 가 메인 에이전트의 역할을 바깥에서 대신합니다.
        </Pp>
        <IlRunLoop />
        <Mono>{`반복:
  progress.md 에서 다음 [todo] 하나 선택
  → claude -p "이 작업 하나만 처리해"   (매번 새 프로세스 = 새 컨텍스트)
       그 안에서도 hook 과 서브에이전트는 똑같이 작동
  → gate.sh --full 결과와 stop-conditions.md 로 판정
  → done 이면 다음 / fail 이면 재시도 / blocked 면 중단하고 보고`}</Mono>
        <Table
          head={["", "/feature (한 세션)", "run-loop.sh (무인)"]}
          rows={[
            ["형태", "한 세션 안에서 에이전트가 반복", "바깥 스크립트가 claude -p 를 반복 호출"],
            ["컨텍스트", "계속 쌓임 (길어지면 요약됨)", "작업마다 새로 시작"],
            ["이어주는 것", "대화 + 파일", "오직 파일"],
            ["종료 판정", <F p=".claude/hooks/stop-gate.sh" />, "스크립트가 gate.sh 결과와 한도로"],
            ["적합한 경우", "사람이 보면서 진행", "무인, 밤샘, CI, 대량"],
          ]}
        />
        <Callout kind="why">
          <Ul>
            <li>
              작업마다 컨텍스트가 새로 시작되므로, 긴 작업에서도 앞의 대화가 쌓여 흐려지지 않습니다. T8 을 처리할 때 T1 의 시행착오가 머릿속에
              남아 방해하지 않습니다.
            </li>
            <li>
              대신 앞의 내용을 전혀 기억하지 못하므로 <F p="harness/state/progress.md" />, <F p="harness/state/iteration-log.jsonl" />,{" "}
              <F p="harness/state/known-issues.md" /> 가 유일한 연결 고리가 됩니다. <M>상태를 파일에 두도록 설계한 진짜 이유</M>가 여기
              있습니다.
            </li>
            <li>
              규칙과 검증은 /feature 방식과 똑같은 파일을 씁니다. 그래서 어느 쪽으로 돌려도 "완료" 의 의미가 같습니다.
            </li>
          </Ul>
        </Callout>
      </>
    ),
  },
  {
    id: "s8",
    num: "8",
    title: "바깥 루프: 하네스 개선",
    short: "evals → 규칙 수정",
    file: "harness/evals/run-evals.sh",
    body: () => (
      <>
        <Pp>
          리스트 페이지를 몇 번 만들어 보면 하네스 자체의 약점이 보입니다. 이번에는 코드가 아니라 <M>하네스를 고치는 루프</M>입니다.
        </Pp>
        <IlEvals />
        <Flow
          items={[
            {
              who: "사람",
              what: (
                <>
                  <F p="harness/evals/run-evals.sh" /> 실행: <F p="harness/evals/tasks/add-filter.md" />,{" "}
                  <F p="harness/evals/tasks/bulk-delete.md" /> 를 각 5회
                </>
              ),
            },
            { who: "run-evals", what: <>성공률, 평균 반복 수(6.0), 시간, 토큰, 원인키 빈도 집계</> },
            { who: "사람", what: <>iteration-log 를 보니 가장 흔한 원인키가 selector (e2e 가 요소를 못 찾음)</> },
            {
              who: "사람",
              what: (
                <>
                  <F p="harness/context/conventions.md" /> 에 "e2e 요소는 data-testid" 규칙 추가, <F p=".claude/agents/tester.md" /> 에도 반영
                </>
              ),
            },
            { who: "run-evals", what: <>다시 측정 → 평균 반복 수 3.0</> },
          ]}
        />
        <Callout kind="why">
          지시문, hook, 규칙을 바꿨을 때 실제로 좋아졌는지는 감으로 알 수 없습니다. 같은 과제를 여러 번 돌려 숫자로 비교해야, 고친다고
          고쳤는데 오히려 나빠지는 일을 막을 수 있습니다. 한 번만 돌리면 운에 좌우되므로 여러 번 돌립니다.
        </Callout>
        <Callout kind="tip">
          이 바깥 루프는 사람이 돌립니다. <F p=".claude/settings.json" /> 에서 에이전트가 <code>harness/loop/</code> 와{" "}
          <code>.claude/</code> 를 수정하지 못하게 막아 둔 이유입니다. 루프 안의 에이전트가 자기 규칙을 고치면, 규칙을 느슨하게 만들어
          통과하는 길이 열립니다.
        </Callout>
      </>
    ),
  },
  {
    id: "s9",
    num: "★",
    title: "한 장 요약",
    short: "세 겹 루프와 세 원칙",
    file: "harness/loop/stop-conditions.md",
    body: () => (
      <>
        <IlThreeLoops />
        <Table
          head={["루프", "주기", "도는 것", "핵심 파일"]}
          rows={[
            ["안쪽", "몇 초", "저장 → hook → tsc/lint → 수정", <F p=".claude/hooks/post-edit-check.sh" />],
            [
              "작업",
              "몇 분",
              "tester → implementer → gate → 판정 → reviewer",
              <>
                <F p=".claude/commands/feature.md" /> <F p="harness/verify/gate.sh" /> <F p="harness/loop/retry-policy.md" />
              </>,
            ],
            ["출구", "종료 시", "전체 gate + 시나리오 체크", <F p=".claude/hooks/stop-gate.sh" />],
            ["무인", "작업마다", "새 컨텍스트로 작업 하나씩", <F p="harness/loop/run-loop.sh" />],
            ["바깥", "며칠", "evals → 하네스 규칙 개선", <F p="harness/evals/run-evals.sh" />],
          ]}
        />
        <H>세 가지 원칙</H>
        <Ol>
          <li>
            <b>완료의 기준은 에이전트 밖에 있다.</b> 수용 기준(<F p="docs/acceptance/list.feature" />), 테스트, <F p="harness/verify/gate.sh" />
            , stop hook 이 그 기준이다.
          </li>
          <li>
            <b>실패는 정보가 된다.</b> 요약되어(<F p="harness/verify/summarize-failures.ts" />) 다음 반복에 들어가고,{" "}
            <F p="harness/state/known-issues.md" /> 에 쌓여 다음 작업으로 넘어간다.
          </li>
          <li>
            <b>기억은 파일에 있다.</b> 그래서 서브에이전트, 새 세션, 무인 실행이 끊김 없이 이어서 작업할 수 있다.
          </li>
        </Ol>
      </>
    ),
  },
]
