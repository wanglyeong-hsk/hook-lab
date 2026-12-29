# Hook Lab — 소수 델타 표시만 수정 (2026-12-21, 키링)

인스팅트 12/21 23:03 요청("소수점 표시만 고친 버전부터, 다른 기능 변경은 빼고")에 따라
12/14 판(Hook_Lab_v2_CSV_Review.zip)에 **소수점 표시 수정만** 얹은 판본입니다.

## 바뀐 파일 (이 3개뿐)
1. `src/lib/format.ts` (신규) — `fmtDelta`: 소수 첫째 자리 반올림 표시, 0으로 반올림되면 `0%p`(부호·-0 제거).
   `deltaClass`: 같은 반올림 값 기준으로 색 결정.
2. `src/App.tsx` — 파일 안 `fmtDelta`/`deltaClass` 정의를 지우고 `./lib/format` import로 교체. 그 외 변경 없음
   (삭제 확인 1회·샘플 다시 불러오기·스타일 추가는 **넣지 않음**).
3. `t.ts` — 소수 델타 6값 확인 코드 추가.

그 외 모든 파일은 12/14 판과 바이트 동일합니다(experiment.ts·csv.ts·styles.css·package.json·tsconfig·vite.config·index.html·sample·README-CSV).

## 검증 (2026-12-21 23:10)
- `node t.ts`: 기존 9케이스 그대로 통과 + 소수 6값 → `+2.2%p +3.5%p +12%p -12%p -0.3%p 0%p`.
- `tsc --noEmit`: 타입 오류 0.
- (이번 판은 브라우저 DOM 리허설은 돌리지 않았습니다. 표시 함수만 바뀐 판이라 정수 케이스 기대값 그대로.)
