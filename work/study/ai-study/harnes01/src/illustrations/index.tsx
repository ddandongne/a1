import {
  Arrow,
  Bolt,
  Box,
  Brain,
  Bulb,
  Card,
  Check,
  ChecklistDoc,
  Cross,
  Doc,
  Folder,
  Gate,
  Gear,
  Hourglass,
  Ink,
  LoopRing,
  Magnifier,
  Marker,
  Person,
  Pill,
  Robot,
  Sheet,
  Sparks,
  T,
  Terminal,
  Underline,
  Wrench,
  INK,
  ORANGE,
  TEAL,
  YEL,
  GRAY,
} from "./kit"

/* 0. 하네스 전체 지도 */
export function IlMap() {
  return (
    <Sheet h={430} label="하네스 지도: 지휘자(메인 에이전트)와 서브에이전트가 같은 기준·기억 파일을 보며 루프를 돈다">
      <Sparks x={226} y={44} r={14} from={150} to={210} n={3} />
      <Sparks x={574} y={44} r={14} from={-30} to={30} n={3} />
      <Marker x={255} y={28} w={290} h={30} />
      <T x={400} y={44} size={32}>하네스 = 루프 + 기준 + 기억</T>

      <LoopRing cx={400} cy={235} r={105} />
      <Robot x={400} y={240} s={1.25} color={YEL} />
      <T x={400} y={302} size={17}>지휘자</T>

      <Robot x={210} y={150} s={0.85} label="planner" />
      <Robot x={590} y={150} s={0.85} label="tester" />
      <Robot x={210} y={330} s={0.85} label="implementer" />
      <Robot x={590} y={330} s={0.85} label="reviewer" />

      <g>
        <Doc x={40} y={95} />
        <T x={66} y={180} size={16}>규칙·명세</T>
        <T x={66} y={198} size={13} weight={400} color={GRAY}>CLAUDE.md, spec</T>
      </g>
      <g>
        <ChecklistDoc x={705} y={90} w={58} h={70} />
        <T x={734} y={180} size={16}>완료 기준</T>
        <T x={734} y={198} size={13} weight={400} color={GRAY}>acceptance, gate</T>
      </g>
      <g>
        <Folder x={36} y={300} />
        <T x={66} y={365} size={16}>기억</T>
        <T x={66} y={383} size={13} weight={400} color={GRAY}>progress, log</T>
      </g>
      <g>
        <Bolt x={735} y={322} s={1.2} />
        <T x={735} y={365} size={16}>hook</T>
        <T x={735} y={383} size={13} weight={400} color={GRAY}>자동 실행</T>
      </g>
      <Arrow d="M100 140 Q140 140 160 150" />
      <Arrow d="M700 130 Q660 130 640 145" />
      <Arrow d="M100 325 Q140 330 160 330" />
      <Arrow d="M705 330 Q670 335 640 335" />
      <Underline x1={250} x2={550} y={405} />
      <T x={400} y={398} size={20}>기준을 정하고, 결과로 확인한다</T>
    </Sheet>
  )
}

/* 0-b. .claude 와 harness 의 관계 */
export function IlTwoFolders() {
  return (
    <Sheet h={330} label=".claude/ 는 언제 시작·차단할지(연결부), harness/ 는 무엇으로 판정할지(본체)">
      <Box x={40} y={50} w={300} h={230} fill="#fff" />
      <Marker x={70} y={62} w={110} h={26} />
      <T x={125} y={76} size={24}>.claude/</T>
      <T x={250} y={76} size={16} weight={400} color={GRAY}>연결부</T>
      <Terminal x={70} y={110} w={110} h={46} text="/feature" />
      <Bolt x={240} y={133} />
      <T x={268} y={133} size={16} anchor="start">hook</T>
      <Robot x={125} y={225} s={0.6} />
      <T x={190} y={222} size={16} anchor="start">에이전트 정의</T>
      <T x={190} y={250} size={14} anchor="start" weight={400} color={GRAY}>언제 시작/멈출지</T>

      <Box x={460} y={50} w={300} h={230} fill="#fff" />
      <Marker x={490} y={62} w={110} h={26} color="#9fe6e1" />
      <T x={545} y={76} size={24}>harness/</T>
      <T x={680} y={76} size={16} weight={400} color={GRAY}>본체</T>
      <ChecklistDoc x={490} y={105} w={56} h={66} />
      <T x={518} y={186} size={15}>gate.sh</T>
      <Gear x={610} y={138} />
      <T x={610} y={186} size={15}>loop 규칙</T>
      <Folder x={672} y={116} w={54} h={40} />
      <T x={699} y={186} size={15}>state</T>
      <T x={610} y={235} size={15} weight={400} color={GRAY}>무엇으로 판정하고, 몇 번까지,</T>
      <T x={610} y={256} size={15} weight={400} color={GRAY}>무엇을 기억할지</T>

      <Arrow d="M345 130 Q400 105 455 130" kind="teal" />
      <T x={400} y={98} size={17}>부른다</T>
      <Arrow d="M455 220 Q400 245 345 220" kind="or" dash />
      <T x={400} y={262} size={15}>결과(PASS/FAIL)</T>
      <T x={400} y={310} size={18}>도구를 바꿔도 harness/ 는 그대로</T>
    </Sheet>
  )
}

/* 0단계: 루프 시작 */
export function IlTrigger() {
  return (
    <Sheet h={320} label="사람이 /feature list-page 를 입력하면 커맨드 파일의 절차가 메인 에이전트에게 들어간다">
      <Person x={80} y={170} s={1.3} label="사람" />
      <Terminal x={150} y={120} w={210} h={60} text="> /feature list-page" />
      <Sparks x={255} y={118} r={18} />
      <Arrow d="M365 150 Q400 150 430 150" kind="teal" />
      <Doc x={440} y={110} w={64} h={80} lines={5} />
      <T x={472} y={210} size={16}>feature.md</T>
      <T x={472} y={230} size={13} weight={400} color={GRAY}>$ARGUMENTS = list-page</T>
      <Arrow d="M510 150 Q545 150 575 150" kind="teal" />
      <Robot x={640} y={160} s={1.2} color={YEL} />
      <Box x={690} y={70} w={100} h={46} r={14} fill="#fff" />
      <T x={740} y={93} size={15}>CLAUDE.md</T>
      <T x={740} y={128} size={13} weight={400} color={GRAY}>(이미 머릿속)</T>
      <Marker x={120} y={268} w={560} h={24} />
      <T x={400} y={281} size={19}>절차는 커맨드에, 규칙은 harness/loop 에 — 사람만 시작</T>
    </Sheet>
  )
}

/* 1단계: 컨텍스트 적재 + 스펙 보완 */
export function IlContext() {
  return (
    <Sheet h={360} label="저장소 전체가 아니라 context-pack 에 적힌 최소 파일만 들어간다. 스펙에 페이징이 없어서 문서부터 고친다">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Doc key={i} x={40 + (i % 3) * 30} y={60 + Math.floor(i / 3) * 30 + (i % 2) * 6} w={46} h={56} lines={3} />
      ))}
      <T x={110} y={200} size={16}>저장소 전체</T>
      <Ink>
        <path d="M200 70 L330 120 L330 160 L200 210 Z" fill="#fff" />
      </Ink>
      <T x={268} y={140} size={15}>context-pack</T>
      <Arrow d="M335 140 L380 140" kind="teal" />
      {["spec", "feature", "규칙", "기억"].map((t, i) => (
        <g key={t}>
          <Box x={390} y={70 + i * 34} w={88} h={28} r={6} fill={i === 0 ? "#fff6c9" : "#fff"} />
          <T x={434} y={85 + i * 34} size={15}>{t}</T>
        </g>
      ))}
      <Arrow d="M485 140 L525 140" kind="teal" />
      <Robot x={575} y={150} s={1} color={YEL} />

      <Doc x={660} y={60} w={92} h={110} lines={0} />
      <T x={706} y={92} size={14} weight={400}>01-list-page</T>
      <T x={706} y={114} size={14} weight={400}>✓ 검색 ✓ 필터</T>
      <T x={706} y={136} size={14} weight={400}>✓ 선택·삭제</T>
      <T x={706} y={190} size={22} color={ORANGE}>페이징 ??</T>
      <Sparks x={760} y={190} r={8} from={-30} to={30} color={ORANGE} />

      <Box x={150} y={250} w={500} h={70} r={14} fill="#fff" dash />
      <T x={250} y={285} size={19}>① 스펙 보완 제안</T>
      <Arrow d="M330 285 L370 285" />
      <T x={430} y={285} size={19}>② 사람 승인</T>
      <Arrow d="M490 285 L520 285" />
      <T x={585} y={285} size={19}>③ 코드</T>
      <Underline x1={555} x2={615} y={300} />
    </Sheet>
  )
}

/* 2단계: planner */
export function IlPlanner() {
  const rows = [
    ["T1", "도메인", "타입·스키마"],
    ["T2", "상태", "스토어"],
    ["T3", "로직", "검색·필터"],
    ["T4", "로직", "페이징"],
    ["T5", "화면", "리스트 출력"],
    ["T6", "화면", "검색·필터 UI"],
    ["T7", "화면", "페이지네이션"],
    ["T8", "통합", "리셋·빈 상태"],
  ]
  const tone: Record<string, string> = { 도메인: "#ffe9a6", 상태: "#ffe9a6", 로직: "#c9f1ee", 화면: "#fff", 통합: "#ffd9c6" }
  return (
    <Sheet h={390} label="읽기 전용 planner 가 스펙을 작업 8개로 쪼개 progress.md 에 쓴다. 순수 로직이 화면보다 먼저">
      <Doc x={40} y={90} w={70} h={86} lines={5} />
      <T x={75} y={196} size={15}>spec + feature</T>
      <Arrow d="M118 135 L165 135" kind="teal" />
      <Robot x={215} y={145} s={1.1} />
      <Magnifier x={250} y={110} s={0.7} />
      <T x={215} y={225} size={17}>planner</T>
      <Box x={170} y={245} w={92} h={28} r={14} fill="#fff" />
      <T x={216} y={260} size={14}>🔒 읽기 전용</T>
      <Arrow d="M270 145 L320 145" kind="teal" />

      <Box x={330} y={30} w={420} h={320} r={8} fill="#fff" />
      <T x={540} y={52} size={20}>progress.md</T>
      {rows.map(([id, layer, name], i) => (
        <g key={id}>
          <Box x={348} y={70 + i * 33} w={384} h={27} r={5} fill={tone[layer]} sw={1.8} />
          <T x={372} y={84 + i * 33} size={16}>{id}</T>
          <T x={430} y={84 + i * 33} size={15} weight={400} color="#555">{layer}</T>
          <T x={480} y={84 + i * 33} size={16} anchor="start">{name}</T>
          <T x={705} y={84 + i * 33} size={14} weight={400} color={GRAY}>todo</T>
        </g>
      ))}
      <Arrow d="M770 330 Q790 200 770 80" kind="or" />
      <T x={540} y={368} size={15}>아래층(도메인)부터 위층(화면)으로 쌓는다</T>
    </Sheet>
  )
}

/* 3단계 개요: 검증·수정 루프 */
export function IlTaskLoop() {
  return (
    <Sheet h={420} label="작업 하나의 루프: 테스트 먼저 → 구현 → 검증 → 판정. 실패하면 요약만 들고 다시 구현">
      <Marker x={300} y={22} w={200} h={30} />
      <T x={400} y={38} size={28}>작업 루프 (T3)</T>
      <Box x={60} y={70} w={680} h={300} r={24} dash />

      <Robot x={140} y={170} s={0.9} label="tester" />
      <ChecklistDoc x={95} y={250} w={58} h={66} />
      <T x={185} y={285} size={14} anchor="start" color={ORANGE}>빨강 = 정상</T>

      <Robot x={330} y={170} s={0.9} label="implementer" />
      <Wrench x={385} y={120} s={0.8} />

      <Box x={470} y={110} w={110} h={110} r={55} fill="#fff" />
      <ChecklistDoc x={498} y={130} w={54} h={60} />
      <T x={525} y={240} size={17}>gate.sh</T>

      <Box x={640} y={128} w={80} h={70} r={35} fill={YEL} />
      <T x={680} y={164} size={22}>판정</T>

      <Arrow d="M195 160 L265 160" kind="teal" />
      <Arrow d="M390 160 L460 160" kind="teal" />
      <Arrow d="M585 163 L632 163" kind="teal" />

      <Arrow d="M680 205 Q680 330 420 330 Q340 330 335 232" kind="or" />
      <Card x={470} y={300} w={170} h={50} title="summarize" sub="실패 3줄 요약" size={16} />
      <T x={600} y={262} size={16} color={ORANGE}>실패 (1/8)</T>

      <Arrow d="M722 163 Q770 163 770 120" kind="teal" />
      <T x={770} y={100} size={16}>통과</T>
      <Robot x={770} y={60} s={0.55} />
      <T x={715} y={50} size={14}>reviewer</T>

      <Hourglass x={95} y={110} s={0.7} />
      <T x={120} y={100} size={14} anchor="start" weight={400}>한도 8회</T>
      <Underline x1={220} x2={580} y={400} />
      <T x={400} y={393} size={19}>완료는 implementer 가 아니라 gate 가 정한다</T>
    </Sheet>
  )
}

/* 3-2: 안쪽 루프 (post-edit hook) */
export function IlInnerLoop() {
  return (
    <Sheet h={320} label="파일을 저장할 때마다 hook 이 타입체크·린트를 돌려 오류를 몇 초 만에 되돌려준다">
      <Robot x={110} y={150} s={1} label="implementer" />
      <Doc x={210} y={100} w={70} h={86} lines={5} />
      <T x={245} y={205} size={14}>filterTodos.ts</T>
      <T x={245} y={85} size={16}>저장!</T>
      <Arrow d="M290 140 L360 140" kind="teal" />
      <Bolt x={400} y={140} s={1.4} />
      <T x={400} y={185} size={16}>post-edit hook</T>
      <T x={400} y={205} size={13} weight={400} color={GRAY}>(자동, 매번)</T>
      <Arrow d="M440 140 L500 140" kind="teal" />
      <Box x={505} y={105} w={120} h={70} r={10} fill="#fff" />
      <T x={565} y={130} size={16}>tsc + eslint</T>
      <T x={565} y={155} size={14} weight={400}>이 파일만</T>
      <Box x={650} y={70} w={130} h={74} r={18} fill="#ffe1d2" />
      <T x={715} y={96} size={15}>12행: status</T>
      <T x={715} y={120} size={15}>타입 불일치</T>
      <Arrow d="M715 150 Q700 270 420 270 Q170 270 120 215" kind="or" />
      <T x={420} y={290} size={18}>몇 초 만에 되돌아옴 → 그 자리에서 고침</T>
      <Hourglass x={760} y={210} s={0.6} />
      <T x={760} y={245} size={14}>~3초</T>
    </Sheet>
  )
}

/* 3-3: 검증 게이트 계단 + 요약 */
export function IlGate() {
  const steps = [
    ["typecheck", true],
    ["lint", true],
    ["unit", false],
    ["e2e", null],
  ] as const
  return (
    <Sheet h={360} label="gate.sh 는 싼 검사부터 순서대로. unit 에서 실패하면 e2e 는 건너뛰고, 긴 로그는 3줄 요약이 된다">
      {steps.map(([name, ok], i) => (
        <g key={name}>
          <Box x={40 + i * 90} y={230 - i * 40} w={90} h={40 + i * 40} r={4} fill={ok === null ? "#f1f1f1" : "#fff"} />
          <T x={85 + i * 90} y={250 - i * 40} size={16} color={ok === null ? GRAY : INK}>{name}</T>
          {ok === true && <Check x={76 + i * 90} y={262 - i * 40} />}
          {ok === false && <Cross x={76 + i * 90} y={262 - i * 40} />}
          {ok === null && <T x={85 + i * 90} y={272 - i * 40} size={14} color={GRAY}>건너뜀</T>}
        </g>
      ))}
      <T x={200} y={305} size={17}>싼 검사부터 → 실패하면 멈춤</T>
      <Arrow d="M60 330 L360 330" kind="teal" />

      <Box x={430} y={40} w={110} h={260} r={6} fill="#fff" />
      {Array.from({ length: 16 }, (_, i) => (
        <Ink key={i} sw={1.6}>
          <line x1={442} x2={442 + 40 + ((i * 37) % 50)} y1={56 + i * 15} y2={56 + i * 15} stroke={i === 7 ? ORANGE : INK} />
        </Ink>
      ))}
      <T x={485} y={320} size={15}>원본 로그 300줄</T>
      <Arrow d="M548 170 L600 170" kind="teal" />
      <Box x={605} y={95} w={170} h={150} r={12} fill="#fff6c9" />
      <T x={690} y={120} size={16}>FAIL 1건</T>
      <T x={690} y={148} size={14} weight={400}>"Milk" ≠ "milk"</T>
      <T x={690} y={172} size={14} weight={400}>기대 1 / 실제 0</T>
      <T x={690} y={196} size={14} weight={400}>filterTodos.ts</T>
      <T x={690} y={222} size={13} weight={400} color={GRAY}>원인키: case-insensitive</T>
      <T x={690} y={275} size={16}>다음 반복에 넣는 것</T>
    </Sheet>
  )
}

/* 3-5: reviewer */
export function IlReviewer() {
  return (
    <Sheet h={300} label="reviewer 는 테스트가 못 보는 것을 본다: 규칙 위반, 스펙 밖 기능, 형식만 맞춘 테스트">
      <Robot x={120} y={140} s={1.2} label="reviewer" />
      <Magnifier x={170} y={95} s={0.9} />
      <Box x={230} y={60} w={330} h={170} r={12} fill="#fff" />
      {[
        "스펙 밖 기능이 들어갔나?",
        "로직이 컴포넌트 안에 있나?",
        "shadcn 외 UI 를 썼나?",
        "테스트가 진짜로 검증하나?",
      ].map((t, i) => (
        <g key={t}>
          <Check x={250} y={78 + i * 36} s={16} />
          <T x={280} y={87 + i * 36} size={17} anchor="start">{t}</T>
        </g>
      ))}
      <Arrow d="M570 110 L630 90" kind="teal" />
      <Pill x={635} y={68} w={130} fill="#c9f1ee">APPROVE</Pill>
      <Arrow d="M570 180 L630 200" kind="or" />
      <Pill x={635} y={185} w={130} fill="#ffd9c6">REJECT + 이유</Pill>
      <T x={700} y={250} size={14} weight={400}>→ implementer (반복 +1)</T>
      <T x={400} y={275} size={17}>🔒 수정 권한 없음 — 판정만</T>
    </Sheet>
  )
}

/* 4단계: 같은 실패 3번 → 전략 전환 */
export function IlRetry() {
  return (
    <Sheet h={400} label="UI 층에서 같은 원인으로 3번 실패하자 retry-policy 가 한 층 아래(스토어)로 접근을 바꾸게 한다">
      <T x={110} y={80} size={18}>UI 층</T>
      <T x={110} y={200} size={18}>상태(스토어) 층</T>
      <T x={110} y={330} size={18}>도메인 층</T>
      <Ink sw={1.6}>
        <line x1={40} x2={760} y1={130} y2={130} strokeDasharray="6 8" stroke={GRAY} />
        <line x1={40} x2={760} y1={265} y2={265} strokeDasharray="6 8" stroke={GRAY} />
      </Ink>
      <Box x={660} y={30} w={24} h={90} r={4} fill="#ddd" />
      <T x={720} y={75} size={15}>벽</T>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Arrow d={`M${250 + i * 20} ${58 + i * 30} L655 ${58 + i * 30}`} kind="or" />
          <T x={440 + i * 10} y={44 + i * 30} size={14} color={ORANGE}>
            {["SearchBar 에서 page=1", "FilterTabs 에도 추가", "컴포넌트마다 추가"][i]}
          </T>
        </g>
      ))}
      <Box x={250} y={145} w={180} h={50} r={10} fill={YEL} />
      <T x={340} y={170} size={17}>같은 원인 3회!</T>
      <Arrow d="M340 198 Q340 240 420 230 Q520 215 560 215" kind="teal" />
      <T x={470} y={250} size={15}>retry-policy: 한 층 아래로</T>
      <Box x={570} y={185} w={190} h={60} r={10} fill="#c9f1ee" />
      <T x={665} y={207} size={15}>setQuery / setFilter</T>
      <T x={665} y={229} size={15}>안에서 page = 1</T>
      <Check x={735} y={160} s={20} />
      <Doc x={470} y={290} w={60} h={74} lines={4} />
      <T x={500} y={378} size={14}>known-issues</T>
      <Arrow d="M600 250 Q590 310 540 320" />
      <Bulb x={650} y={340} s={0.9} />
      <T x={720} y={345} size={14} anchor="start">다음엔</T>
      <T x={720} y={365} size={14} anchor="start">처음부터</T>
    </Sheet>
  )
}

/* 4-b: blocked → 사람 */
export function IlBlocked() {
  return (
    <Sheet h={260} label="한도를 넘으면 계속 돌지 않고 blocked 로 표시한 뒤 시도 요약과 함께 사람을 부른다">
      <Robot x={110} y={120} s={1} />
      <T x={110} y={190} size={16}>8/8회</T>
      <Arrow d="M160 115 L250 115" kind="or" />
      <Box x={260} y={70} w={210} h={100} r={10} fill="#ffd9c6" />
      <T x={365} y={95} size={18}>[blocked] T8</T>
      <T x={365} y={122} size={14} weight={400}>시도 요약 · 가설</T>
      <T x={365} y={144} size={14} weight={400}>막힌 지점</T>
      <Arrow d="M480 115 L570 115" kind="teal" />
      <Person x={640} y={120} s={1.3} label="사람 호출" />
      <Sparks x={640} y={85} r={30} />
      <T x={400} y={225} size={18}>무한 루프 대신, 정보를 남기고 멈춘다</T>
    </Sheet>
  )
}

/* 5단계: stop gate */
export function IlStopGate() {
  return (
    <Sheet h={380} label="에이전트가 끝내려 하면 stop hook 이 전체 검증과 시나리오 체크를 돌리고, 빠진 게 있으면 막아 돌려보낸다">
      <Robot x={110} y={160} s={1.1} color={YEL} />
      <Box x={150} y={70} w={150} h={50} r={20} fill="#fff" />
      <T x={225} y={95} size={18}>다 했어요!</T>
      <Arrow d="M170 175 L330 175" kind="teal" />
      <Gate x={350} y={180} />
      <T x={425} y={220} size={17}>stop-gate</T>

      <Box x={540} y={40} w={230} h={240} r={10} fill="#fff" />
      <T x={655} y={62} size={17}>acceptance-check</T>
      {[
        ["리스트 출력", true],
        ["검색", true],
        ["필터+검색", true],
        ["페이징", true],
        ["1페이지 리셋", true],
        ["빈 상태", false],
      ].map(([t, ok], i) => (
        <g key={String(t)}>
          {ok ? <Check x={560} y={82 + i * 30} s={17} /> : <Cross x={560} y={82 + i * 30} s={17} />}
          <T x={590} y={91 + i * 30} size={16} anchor="start" color={ok ? INK : ORANGE}>{String(t)}</T>
        </g>
      ))}
      <T x={655} y={268} size={13} weight={400} color={ORANGE}>대응 e2e 없음 = 실패</T>
      <Arrow d="M535 160 L510 175" />
      <Arrow d="M380 210 Q300 320 120 240" kind="or" />
      <T x={250} y={320} size={18} color={ORANGE}>종료 차단 → 루프로</T>
      <Underline x1={420} x2={760} y={345} />
      <T x={590} y={335} size={17}>완료는 말이 아니라 기계 판정</T>
    </Sheet>
  )
}

/* 6단계: 결과물 */
export function IlOutputs() {
  return (
    <Sheet h={300} label="루프가 남기는 것: 소스, 테스트, 그리고 다음 작업을 위한 기억">
      <Folder x={90} y={70} w={120} h={90} />
      <T x={150} y={185} size={20}>src/</T>
      <T x={150} y={210} size={14} weight={400}>domain · hooks · pages</T>
      <ChecklistDoc x={350} y={60} w={100} h={110} rows={4} />
      <T x={400} y={185} size={20}>tests/</T>
      <T x={400} y={210} size={14} weight={400}>시나리오와 1:1</T>
      <Brain x={650} y={110} s={1.4} />
      <T x={650} y={185} size={20}>harness/state</T>
      <T x={650} y={210} size={14} weight={400}>progress · log · known-issues</T>
      <Marker x={210} y={245} w={380} h={26} />
      <T x={400} y={259} size={18}>코드만이 아니라 "배운 것" 도 남는다</T>
    </Sheet>
  )
}

/* 7단계: run-loop */
export function IlRunLoop() {
  return (
    <Sheet h={360} label="run-loop.sh 는 작업마다 새 컨텍스트의 claude -p 를 띄운다. 이어주는 것은 오직 파일">
      <Terminal x={40} y={40} w={200} h={70} text="run-loop.sh" />
      <Gear x={210} y={90} r={12} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Arrow d={`M${140} 115 Q${200 + i * 200} 140 ${250 + i * 200} 175`} kind="teal" />
          <Box x={200 + i * 200} y={180} w={150} h={110} r={12} fill="#fff" />
          <Robot x={275 + i * 200} y={248} s={0.75} color={i === 1 ? YEL : "#fff"} />
          <T x={275 + i * 200} y={198} size={14}>{`claude -p (T${6 + i})`}</T>
        </g>
      ))}
      <T x={475} y={312} size={15} weight={400}>매번 새 컨텍스트 (앞 대화 없음)</T>
      <Folder x={560} y={40} w={70} h={52} />
      <Doc x={650} y={30} w={50} h={62} lines={3} />
      <Doc x={710} y={30} w={50} h={62} lines={3} />
      <T x={660} y={115} size={15}>progress · log · known-issues</T>
      <Arrow d="M660 125 Q600 160 590 175" dash />
      <Arrow d="M700 125 Q720 160 690 175" dash />
      <Underline x1={190} x2={610} y={345} />
      <T x={400} y={338} size={18}>기억은 머리가 아니라 파일에</T>
    </Sheet>
  )
}

/* 8단계: evals */
export function IlEvals() {
  const before = [6, 7, 5, 6, 6]
  const after = [3, 4, 3, 2, 3]
  return (
    <Sheet h={360} label="대표 과제를 여러 번 돌려 평균 반복 수를 재고, 규칙을 고친 뒤 다시 잰다">
      <T x={200} y={40} size={20}>평균 반복 수</T>
      <Ink>
        <line x1={60} y1={290} x2={360} y2={290} />
        <line x1={60} y1={290} x2={60} y2={70} />
      </Ink>
      {before.map((v, i) => (
        <g key={i}>
          <Box x={75 + i * 28} y={290 - v * 28} w={20} h={v * 28} r={3} fill="#ffd9c6" sw={1.6} />
        </g>
      ))}
      {after.map((v, i) => (
        <g key={i}>
          <Box x={225 + i * 28} y={290 - v * 28} w={20} h={v * 28} r={3} fill="#c9f1ee" sw={1.6} />
        </g>
      ))}
      <T x={135} y={310} size={16}>전: 6.0</T>
      <T x={285} y={310} size={16}>후: 3.0</T>
      <Arrow d="M190 100 Q240 80 280 180" kind="teal" />

      <Card x={430} y={70} w={150} h={60} title="run-evals" sub="과제 × 5회" size={17} />
      <Arrow d="M585 100 L630 100" kind="teal" />
      <Card x={635} y={70} w={140} h={60} title="원인 분석" sub="selector 최다" size={17} />
      <Arrow d="M705 135 Q705 185 660 200" kind="teal" />
      <Box x={480} y={190} w={180} h={70} r={10} fill="#fff6c9" />
      <Wrench x={505} y={225} s={0.8} />
      <T x={590} y={213} size={15}>conventions.md</T>
      <T x={590} y={238} size={13} weight={400}>+ data-testid 규칙</T>
      <Arrow d="M475 225 Q420 220 450 135" kind="teal" />
      <T x={600} y={310} size={18}>코드가 아니라 하네스를 고치는 루프</T>
    </Sheet>
  )
}

/* 요약: 세 겹 루프 */
export function IlThreeLoops() {
  return (
    <Sheet h={420} label="세 겹의 루프: 안쪽(초) · 작업(분) · 바깥(일). 모두 같은 기준 파일을 쓴다">
      <Ink>
        <ellipse cx={400} cy={215} rx={360} ry={180} fill="#fff" />
        <ellipse cx={400} cy={225} rx={240} ry={125} fill="#fffbe6" />
        <ellipse cx={400} cy={235} rx={120} ry={68} fill="#e6faf8" />
      </Ink>
      <T x={400} y={60} size={22}>바깥 루프 · 며칠</T>
      <T x={400} y={84} size={15} weight={400}>run-evals → 하네스 규칙 개선</T>
      <T x={400} y={125} size={21}>작업 루프 · 몇 분</T>
      <T x={400} y={148} size={15} weight={400}>tester → implementer → gate → reviewer</T>
      <T x={400} y={222} size={20}>안쪽 루프 · 몇 초</T>
      <T x={400} y={246} size={14} weight={400}>저장 → hook → tsc/lint</T>
      <Arrow d="M600 330 Q660 300 690 250" kind="teal" />
      <Arrow d="M560 300 Q610 280 625 250" kind="teal" />
      <Arrow d="M490 280 Q515 270 520 252" kind="teal" />
      <Marker x={40} y={375} w={240} h={24} color="#ffc9ad" />
      <T x={160} y={388} size={16}>stop-gate = 모든 루프의 출구</T>
      <Marker x={480} y={375} w={290} h={24} />
      <T x={625} y={388} size={17}>기준 · 실패 정보 · 기억 = 파일</T>
    </Sheet>
  )
}

export function IlTddPair() {
  return (
    <Sheet h={280} label="tester 가 먼저 실패하는 테스트를 쓰고, implementer 는 테스트를 고칠 수 없다. 완료 기준이 구현자 밖에 있다">
      <Robot x={140} y={120} s={1.1} label="tester" />
      <T x={140} y={210} size={14} weight={400}>tests/ 만 쓰기</T>
      <ChecklistDoc x={250} y={70} w={80} h={96} rows={4} />
      <Cross x={340} y={90} />
      <Cross x={340} y={115} />
      <T x={290} y={190} size={15} color={ORANGE}>처음엔 전부 실패</T>
      <Arrow d="M380 120 L470 120" kind="teal" />
      <Robot x={560} y={120} s={1.1} label="implementer" />
      <T x={560} y={210} size={14} weight={400}>src/ 만 쓰기</T>
      <Box x={640} y={60} w={140} h={60} r={12} fill="#ffd9c6" />
      <T x={710} y={82} size={15}>테스트 수정 ✗</T>
      <T x={710} y={104} size={15}>skip 추가 ✗</T>
      <T x={400} y={255} size={18}>통과시키기 쉬운 테스트를 쓰고 싶은 유혹을 구조로 막는다</T>
      <Underline x1={160} x2={640} y={268} />
    </Sheet>
  )
}

export const ILLUSTRATIONS = { TEAL, YEL }
