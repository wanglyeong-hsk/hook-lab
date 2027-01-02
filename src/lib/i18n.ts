import type { HoldReason } from './experiment'

export type Lang = 'en' | 'ko'

export const LANG_KEY = 'hook-lab.lang'

const en = {
  docTitle: 'Hook Lab — episode experiment log',
  tagline:
    'Change one thing per upload, compare only under the same conditions, and decide the next episode from the numbers. Everything stays in this browser.',
  newExperiment: '+ New experiment',
  langButton: '한국어',
  langButtonLabel: 'Switch to Korean',

  csvTitle: 'Import CSV',
  csvSub:
    'Check the format and the numbers before importing. If any row has an error, nothing from the file is added.',
  csvFileLabel: 'Experiment CSV file',
  csvPreviewTitle: 'Preview: {name}',
  csvPreviewCount: '{n} experiments · not saved yet',
  csvPreviewCountOne: '{n} experiment · not saved yet',
  csvConfirm: 'Confirm and import',
  csvCancel: 'Cancel',
  csvImported: '{n} experiments saved.',
  csvImportedOne: '{n} experiment saved.',
  csvMoreErrors: '{n} more errors',
  csvFirst20: 'Only the first 20 experiments are shown.',
  csvRowLine:
    '{k} · {format} · {hook} · {window}h · views {views} · continued {ret}% · average {avg}%',

  listTitle: 'Experiments',
  listEmpty: 'No experiments yet. Press New experiment to start.',
  noTitle: '(untitled)',
  unset: 'unset',
  noWindow: 'no window',

  designTitle: 'Experiment design',
  designSub: 'Change one variable at a time, and write down the conditions you are comparing.',
  titleLabel: 'Experiment title',
  titlePlaceholder: 'e.g. Opening hook: question vs situation',
  hypothesisLabel: 'Hypothesis',
  hypothesisPlaceholder:
    'e.g. Showing the situation up front will hold viewers longer than opening with a question.',
  variableLabel: 'Variable you changed',
  formatHint:
    'Write the format for each round. If the formats differ, only the raw numbers are shown and no winner is named.',
  roundsTitle: 'Two rounds',
  roundsSub: 'Both rounds need the same measurement window before a difference is shown.',
  verdictTitle: 'Verdict',
  verdictSub:
    'Numbers are compared only under the same conditions, and the cause is never asserted.',
  retroTitle: 'Retro',
  retroSub: 'One line of conclusion and the next change make the next round lighter.',
  retroLabel: 'One-line conclusion',
  retroPlaceholder:
    'e.g. The situation hook held viewers longer, but the sample is small, so look again.',
  nextLabel: 'What to change next',
  nextPlaceholder: 'e.g. Keep the same hook and gather twice the sample',
  deleteExperiment: 'Delete this experiment',
  emptyMain: 'Pick an experiment on the left, or press New experiment.',
  emptyMainFirstOpen: 'Two fictional samples are here on first open.',

  roundTag: 'Round {k}',
  fieldFormat: 'Video format',
  fieldHook: 'Hook used',
  hookPlaceholder: 'e.g. Situation — "The bookseller who was about to close"',
  fieldWindow: 'Measurement window (hours)',
  windowPlaceholder: 'e.g. 24',
  fieldViews: 'Views',
  fieldRetention: 'Continued watching (%)',
  fieldAvgViewRate: 'Average view rate (%)',

  holdHeadline: 'Hold',
  holdNote: 'Match the conditions to open the comparison.',
  formatOnlyNote:
    'Formats differ, so only the raw numbers are shown. No ranking and no difference.',
  formatOnlyRow:
    'Round {k} ({format}) · views {views} · continued watching {ret}% · average view rate {avg}%',
  compareHeadline: 'Comparable — {winner}',
  winnerTie: 'no difference',
  winnerMixed: 'metrics disagree, no ranking',
  winnerRound: 'round {k} ahead',
  deltaRetention: 'Continued watching (B−A)',
  deltaViewRate: 'Average view rate (B−A)',
  mixedNote:
    'The two metrics move in opposite directions, so no round is better. Decide the next round from the numbers above.',
  compareNote: 'Only the difference is shown. It does not mean the hook caused it.',

  'hold.invalid-metrics':
    'Views must be a whole number of 0 or more, continued watching 0–100%, and average view rate 0 or more.',
  'hold.missing-metrics':
    'Both rounds need views, continued watching and average view rate before they can be compared.',
  'hold.missing-window':
    'Both rounds need a measurement window. An empty field is not read as zero hours.',
  'hold.window-mismatch':
    'The windows differ, so the verdict is held. Match the window to compare.',
  'hold.format-mismatch':
    'The formats differ, so the verdict is held. Fix the format to see the hook alone.',
  'hold.low-sample': `Under ${'{min}'} views the app does not rank the rounds. A small sample moves too easily.`,

  csvErrQuoteAfterClose: 'After a closing quote only a comma or a line break can follow.',
  csvErrQuoteInside: 'A quote was used in the middle of a cell.',
  csvErrUnclosedQuote: 'A quote is never closed.',
  csvTooBig: 'CSV files must be 1 MB or smaller.',
  csvTooBigRead: 'CSV files must be 1 MB or smaller.',
  csvErrHeader: 'The file needs the same eight columns in the same order as the sample CSV.',
  csvErrTooManyRows: 'Up to 2,000 rows can be imported at once.',
  csvErrCols: 'Row {n}: needs eight columns.',
  csvErrId: 'Row {n}: the experiment id must be 1–100 characters.',
  csvErrRound: 'Row {n}: round must be A or B.',
  csvErrDuplicate: 'Row {n}: {id} round {k} appears twice.',
  csvErrExisting: 'Row {n}: {id} is already saved.',
  csvErrHookFormat: 'Row {n}: hook and video format are required.',
  csvErrWindow: 'Row {n}: the measurement window must be greater than 0.',
  csvErrViews: 'Row {n}: views must be a whole number of 0 or more.',
  csvErrRetention: 'Row {n}: continued watching must be 0–100%.',
  csvErrAvg: 'Row {n}: average view rate must be 0 or more.',
  csvErrMissingSide: '{id}: needs both A and B.',
  csvErrNothing: 'There is nothing to import.',

  seed1Title: 'Opening hook: question vs situation',
  seed1Hypothesis:
    'Showing the situation up front will hold viewers longer than opening with a question.',
  seed1HookA: 'Question — "Why has this book sold for three years?"',
  seed1HookB: 'Situation — "The one book a bookseller handed over the day before closing"',
  seed1Retro:
    'The situation hook held viewers longer. Views were close, so this needs a bigger sample before it counts.',
  seed1Next: 'Keep the situation hook and gather twice the sample',
  seed2Title: 'Opening hook: different measurement windows',
  seed2Hypothesis: 'The situation hook will hold viewers longer.',
  seed2HookA: 'Question',
  seed2HookB: 'Situation',

  defaultVariable: 'Hook',
  defaultFormat: 'Review',
}

const ko: Record<keyof typeof en, string> = {
  docTitle: 'Hook Lab — 회차 실험 기록',
  tagline:
    '회차마다 훅 하나를 바꾸고, 같은 조건끼리만 비교해서 다음 회차를 정하는 기록장. 모든 데이터는 이 브라우저에만 저장돼요.',
  newExperiment: '+ 새 실험',
  langButton: 'English',
  langButtonLabel: '영어로 전환',

  csvTitle: 'CSV 가져오기',
  csvSub:
    '형식과 수치를 확인하고 가져오세요. 오류가 하나라도 있으면 파일 전체를 보관함에 반영하지 않아요.',
  csvFileLabel: '실험 CSV 파일',
  csvPreviewTitle: '미리보기: {name}',
  csvPreviewCount: '{n}개 실험 · 아직 저장하지 않았어요.',
  csvPreviewCountOne: '{n}개 실험 · 아직 저장하지 않았어요.',
  csvConfirm: '확인하고 가져오기',
  csvCancel: '취소',
  csvImported: '{n}개 실험을 저장했어요.',
  csvImportedOne: '{n}개 실험을 저장했어요.',
  csvMoreErrors: '그 외 오류 {n}건',
  csvFirst20: '처음 20개 실험만 펼쳐 보여요.',
  csvRowLine:
    '{k} · {format} · {hook} · {window}h · 조회 {views} · 계속 {ret}% · 평균 {avg}%',

  listTitle: '실험 목록',
  listEmpty: '아직 실험이 없어요. 새 실험을 눌러 시작하세요.',
  noTitle: '(제목 없음)',
  unset: '미지정',
  noWindow: '시간 미입력',

  designTitle: '실험 설계',
  designSub: '한 번에 변수 하나만 바꾸고, 비교 조건을 같이 적어 두세요.',
  titleLabel: '실험 제목',
  titlePlaceholder: '예: 오프닝 훅: 질문형 vs 상황형',
  hypothesisLabel: '가설',
  hypothesisPlaceholder: '예: 질문형보다 상황을 바로 보여 주는 오프닝이 더 오래 시청을 잡아끌 것이다.',
  variableLabel: '이번에 바꾼 변수',
  formatHint: '회차마다 형식을 적어 주세요. 형식이 다르면 원본 수치만 보여주고 우열은 보류해요.',
  roundsTitle: '회차 두 건',
  roundsSub: '같은 측정 시간으로 맞춰야 수치 차이를 낼 수 있어요.',
  verdictTitle: '판정',
  verdictSub: '조건이 같을 때만 수치 차이와 우열을 보여 주고, 원인을 단정하지 않아요.',
  retroTitle: '회고',
  retroSub: '한 줄 결론과 다음에 바꿀 것을 남겨 두면 다음 회차가 가벼워져요.',
  retroLabel: '한 줄 결론',
  retroPlaceholder: '예: 상황형이 계속 시청에서 앞섰지만 표본이 작아 다시 볼 필요가 있어요.',
  nextLabel: '다음에 바꿀 것',
  nextPlaceholder: '예: 같은 훅으로 표본 2배 모으기',
  deleteExperiment: '이 실험 삭제',
  emptyMain: '왼쪽에서 실험을 고르거나 새 실험을 눌러 시작하세요.',
  emptyMainFirstOpen: '처음 열었다면 가상 예시 두 건이 들어 있어요.',

  roundTag: '회차 {k}',
  fieldFormat: '영상 형식',
  fieldHook: '이번에 쓴 훅',
  hookPlaceholder: '예: 상황형 — 폐업 직전 서점 주인이 꺼낸 책 한 권',
  fieldWindow: '게시 후 측정 시간(시간)',
  windowPlaceholder: '예: 24',
  fieldViews: '조회수',
  fieldRetention: '계속 시청률(%)',
  fieldAvgViewRate: '평균 조회율(%)',

  holdHeadline: '판단 보류',
  holdNote: '조건을 맞추면 수치 비교가 열려요.',
  formatOnlyNote: '형식이 달라 원본 수치만 표시해요. 순위와 차이는 표시하지 않아요.',
  formatOnlyRow: '회차 {k} ({format}) · 조회수 {views} · 계속 시청률 {ret}% · 평균 조회율 {avg}%',
  compareHeadline: '비교 가능 — {winner}',
  winnerTie: '차이 없음',
  winnerMixed: '지표가 엇갈려 우열 없음',
  winnerRound: '회차 {k}가 앞섬',
  deltaRetention: '계속 시청률 (B−A)',
  deltaViewRate: '평균 조회율 (B−A)',
  mixedNote:
    '두 지표가 서로 반대 방향이라 어느 회차가 낫다고 말하지 않아요. 위 수치만 보고 다음 회차를 정해 주세요.',
  compareNote: '수치 차이만 보여 줘요. 이 차이가 훅 때문이라고 단정하지는 않아요.',

  'hold.invalid-metrics':
    '조회수는 0 이상의 정수, 계속 시청률은 0~100%, 평균 조회율은 0 이상이어야 해요.',
  'hold.missing-metrics': '두 회차의 조회수·계속 시청률·평균 조회율이 모두 채워져야 비교할 수 있어요.',
  'hold.missing-window':
    '게시 후 측정 시간을 두 회차 모두 적어야 비교할 수 있어요. 비어 있으면 0시간으로 보지 않아요.',
  'hold.window-mismatch': '측정 기간이 달라 판단을 보류했어요. 같은 시간으로 맞춰야 비교가 돼요.',
  'hold.format-mismatch': '회차 포맷이 달라 판단을 보류했어요. 포맷을 고정해야 훅의 영향만 볼 수 있어요.',
  'hold.low-sample': `조회수가 ${'{min}'} 미만이면 우열을 말하지 않아요. 표본이 작으면 흔들림이 커요.`,

  csvErrQuoteAfterClose: '닫는 따옴표 뒤에는 쉼표 또는 줄바꿈만 올 수 있어요.',
  csvErrQuoteInside: '따옴표가 열 안에서 잘못 쓰였어요.',
  csvErrUnclosedQuote: '닫히지 않은 따옴표가 있어요.',
  csvTooBig: 'CSV는 1MB 이하만 가져올 수 있어요.',
  csvTooBigRead: 'CSV는 1MB 이하만 열 수 있어요.',
  csvErrHeader: '예제 CSV와 같은 8개 열 및 순서가 필요해요.',
  csvErrTooManyRows: '한 번에 최대 2,000행을 가져올 수 있어요.',
  csvErrCols: '{n}행: 열이 8개여야 해요.',
  csvErrId: '{n}행: 실험 ID를 1~100자로 입력해 주세요.',
  csvErrRound: '{n}행: 회차는 A 또는 B여야 해요.',
  csvErrDuplicate: '{n}행: {id} {k} 회차가 중복이에요.',
  csvErrExisting: '{n}행: {id}는 이미 저장된 실험이에요.',
  csvErrHookFormat: '{n}행: 훅과 영상 형식을 입력해 주세요.',
  csvErrWindow: '{n}행: 측정 시간은 0보다 커야 해요.',
  csvErrViews: '{n}행: 조회수는 0 이상의 정수여야 해요.',
  csvErrRetention: '{n}행: 계속 시청률은 0~100%여야 해요.',
  csvErrAvg: '{n}행: 평균 조회율은 0 이상이어야 해요.',
  csvErrMissingSide: '{id}: A와 B가 모두 필요해요.',
  csvErrNothing: '가져올 실험이 없어요.',

  seed1Title: '오프닝 훅: 질문형 vs 상황형',
  seed1Hypothesis: '질문형 오프닝보다 상황을 바로 보여 주는 오프닝이 더 오래 시청을 잡아끌 것이다.',
  seed1HookA: '질문형 — "이 책, 왜 3년째 팔릴까요?"',
  seed1HookB: '상황형 — "폐업 직전 서점 주인이 꺼낸 책 한 권"',
  seed1Retro: '상황형이 계속 시청에서 앞섰어요. 다만 조회수가 비슷해 표본이 커지면 다시 볼 필요가 있어요.',
  seed1Next: '같은 상황형 훅으로 표본을 2배까지 모아 보기',
  seed2Title: '오프닝 훅: 측정 기간이 다른 경우',
  seed2Hypothesis: '상황형 훅이 계속 시청을 더 잡아끌 것이다.',
  seed2HookA: '질문형',
  seed2HookB: '상황형',

  defaultVariable: '훅',
  defaultFormat: '리뷰형',
}

export type StringKey = keyof typeof en

export const STR: Record<Lang, Record<StringKey, string>> = { en, ko }

export function t(lang: Lang, key: StringKey, vars?: Record<string, string | number>): string {
  const raw = STR[lang][key] ?? STR.en[key] ?? key
  if (!vars) return raw
  return raw.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m))
}

export function holdText(lang: Lang, reason: HoldReason, minViews: number): string {
  return t(lang, `hold.${reason}` as StringKey, { min: minViews })
}

export function readLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY)
    if (v === 'ko' || v === 'en') return v
  } catch {
    /* storage blocked */
  }
  return 'en'
}

export function writeLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_KEY, lang)
  } catch {
    /* storage blocked */
  }
}
