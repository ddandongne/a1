# 하네스 루프 해부도 (harnes01)

Todo 리스트 페이지가 하네스(서브에이전트, hook, 검증 게이트, 루프 규칙)를 거쳐 만들어지는 과정을 단계별로 보여주는 학습용 앱입니다.

- 좌측: 단계 목록 (00 ~ 8, ★ 요약)
- 중앙 위: 선택한 파일의 예시 내용 / 중앙 아래: 단계 설명 + 손그림 삽화 (가운데 막대로 크기 조절)
- 우측: `todo-harness-design.md` 의 디렉토리 구조 (용도 아이콘, [L] = 루프 요소)
- 설명 속 파일 칩을 누르면 위쪽 뷰어와 우측 트리가 함께 선택됩니다.

## 실행

```bash
npm install
npm run dev
```

## 구조

| 경로 | 내용 |
|---|---|
| `src/data/tree.ts` | 우측 트리 데이터 (설계 문서 계층 그대로) |
| `src/data/files.ts` | 파일별 예시 내용 (동작 코드가 아니라 역할 개요) |
| `src/data/steps.tsx` | 단계별 설명 |
| `src/illustrations/` | 손그림 스타일 SVG 삽화 (`kit.tsx` 부품, `index.tsx` 장면) |
| `src/components/ui/` | shadcn/ui 컴포넌트 |
