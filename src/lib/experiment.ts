export type RoundKey = 'A' | 'B'

export type Round = {
  format?: string
  /** 이 회차에 쓴 훅 한 줄 */
  hook: string
  /** 게시 후 측정 시간(시간 단위) */
  windowHours: number
  /** 조회수 */
  views: number | null
  /** 계속 시청률(%) — 끝까지 이어 본 비율 */
  retention: number | null
  /** 평균 조회율(%) */
  avgViewRate: number | null
}

export type Experiment = {
  id: string
  title: string
  hypothesis: string
  /** 이번에 바꾼 변수 하나 */
  variable: string
  /** 회차 포맷 (리뷰형·해설형 등) — 비교 가능 여부를 가른다 */
  format: string
  status: 'draft' | 'published' | 'measured'
  rounds: Record<RoundKey, Round>
  /** 회고 한 줄 */
  retro: string
  /** 다음에 바꿀 것 */
  nextChange: string
  updatedAt: number
}

/** 비교에 필요한 최소 조회수. 이보다 적으면 우열을 말하지 않는다. */
export const MIN_VIEWS = 100

export type HoldReason =
  | 'missing-metrics'
  | 'invalid-metrics'
  | 'missing-window'
  | 'window-mismatch'
  | 'format-mismatch'
  | 'low-sample'

export type Verdict =
  | { kind: 'hold'; reasons: HoldReason[]; note: string }
  | {
      kind: 'compare'
      retentionDelta: number | null
      viewRateDelta: number | null
      better: RoundKey | 'tie' | 'mixed'
      note: string
    }

export const HOLD_TEXT: Record<HoldReason, string> = {
  'invalid-metrics': '조회수는 0 이상의 정수, 계속 시청률은 0~100%, 평균 조회율은 0 이상이어야 해요.',
  'missing-metrics': '두 회차의 조회수·계속 시청률·평균 조회율이 모두 채워져야 비교할 수 있어요.',
  'missing-window': '게시 후 측정 시간을 두 회차 모두 적어야 비교할 수 있어요. 비어 있으면 0시간으로 보지 않아요.',
  'window-mismatch': '측정 기간이 달라 판단을 보류했어요. 같은 시간으로 맞춰야 비교가 돼요.',
  'format-mismatch': '회차 포맷이 달라 판단을 보류했어요. 포맷을 고정해야 훅의 영향만 볼 수 있어요.',
  'low-sample': `조회수가 ${MIN_VIEWS} 미만이면 우열을 말하지 않아요. 표본이 작으면 흔들림이 커요.`,
}

const filled = (v: number | null): v is number => v !== null && Number.isFinite(v)

/** 측정 시간은 1시간 이상 적혀 있어야 유효하다. 비어 있음(0)과 실제 0시간을 구분하지 않고 둘 다 무효로 본다. */
const validWindow = (h: number | null | undefined): boolean =>
  typeof h === 'number' && Number.isFinite(h) && h > 0

/**
 * 같은 조건인지 먼저 보고, 조건이 같을 때만 수치 차이를 낸다.
 * 차이가 있어도 그것이 '원인'이라고 단정하지 않는다 — 수치만 보여 준다.
 */
export function judge(a: Round, b: Round): Verdict {
  const reasons: HoldReason[] = []

  const bothFilled =
    filled(a.views) &&
    filled(b.views) &&
    filled(a.retention) &&
    filled(b.retention) &&
    filled(a.avgViewRate) &&
    filled(b.avgViewRate)
  if (!bothFilled) reasons.push('missing-metrics')
  if ([a,b].some(r => (r.views !== null && (!Number.isSafeInteger(r.views) || r.views < 0)) || (r.retention !== null && (!Number.isFinite(r.retention) || r.retention < 0 || r.retention > 100)) || (r.avgViewRate !== null && (!Number.isFinite(r.avgViewRate) || r.avgViewRate < 0)))) reasons.push('invalid-metrics')

  if (!validWindow(a.windowHours) || !validWindow(b.windowHours)) {
    reasons.push('missing-window')
  } else if (a.windowHours !== b.windowHours) {
    reasons.push('window-mismatch')
  }

  const viewsA = a.views as number
  const viewsB = b.views as number
  if (bothFilled && (viewsA < MIN_VIEWS || viewsB < MIN_VIEWS)) {
    reasons.push('low-sample')
  }

  if (reasons.length > 0) {
    return {
      kind: 'hold',
      reasons,
      note: reasons.map((r) => HOLD_TEXT[r]).join(' '),
    }
  }

  const retentionDelta = (b.retention as number) - (a.retention as number)
  const viewRateDelta = (b.avgViewRate as number) - (a.avgViewRate as number)

  // 두 지표가 서로 반대 방향이면 종합 우열을 내리지 않는다.
  // (예: 계속 시청률 +12%p, 평균 조회율 -12%p → 어느 회차가 낫다고 말할 수 없음)
  const better: RoundKey | 'tie' | 'mixed' =
    retentionDelta === 0 && viewRateDelta === 0
      ? 'tie'
      : retentionDelta !== 0 && viewRateDelta !== 0 && Math.sign(retentionDelta) !== Math.sign(viewRateDelta)
        ? 'mixed'
        : retentionDelta + viewRateDelta > 0
          ? 'B'
          : 'A'

  return {
    kind: 'compare',
    retentionDelta,
    viewRateDelta,
    better,
    note: '수치 차이만 보여 줘요. 이 차이가 훅 때문이라고 단정하지는 않아요.',
  }
}

/** 실험 하나에 포맷 조건까지 함께 걸어 판정한다. */
export const roundFormats = (e: Experiment) => ({ A: (e.rounds.A.format ?? e.format ?? '').trim(), B: (e.rounds.B.format ?? e.format ?? '').trim() })

export function judgeExperiment(exp: Experiment): Verdict {
  const base = judge(exp.rounds.A, exp.rounds.B)
  const formats = roundFormats(exp)
  if (!formats.A || !formats.B || formats.A.toLowerCase() !== formats.B.toLowerCase()) {
    const reasons: HoldReason[] = base.kind === 'hold' ? [...base.reasons] : []
    if (!reasons.includes('format-mismatch')) reasons.push('format-mismatch')
    return {
      kind: 'hold',
      reasons,
      note: reasons.map((r) => HOLD_TEXT[r]).join(' '),
    }
  }
  return base
}

const STORE_KEY = 'hook-lab.v1'

export function loadExperiments(): Experiment[] {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return seedExperiments()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return seedExperiments()
    return parsed as Experiment[]
  } catch {
    return seedExperiments()
  }
}

export function saveExperiments(list: Experiment[]) {
  localStorage.setItem(STORE_KEY, JSON.stringify(list))
}

export function newId(): string {
  return `exp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

export function emptyRound(): Round {
  return { hook: '', windowHours: 24, views: null, retention: null, avgViewRate: null }
}

export function emptyExperiment(): Experiment {
  return {
    id: newId(),
    title: '',
    hypothesis: '',
    variable: '훅',
    format: '리뷰형',
    status: 'draft',
    rounds: { A: emptyRound(), B: emptyRound() },
    retro: '',
    nextChange: '',
    updatedAt: Date.now(),
  }
}

/**
 * 첫 화면에서 바로 눌러 볼 수 있는 가상 예시.
 * 실제 채널·작품 데이터가 아니다. 24시간 동일 조건, 바꾼 변수는 훅 하나.
 */
export function seedExperiments(): Experiment[] {
  return [
    {
      id: 'demo_24h',
      title: '오프닝 훅: 질문형 vs 상황형',
      hypothesis: '질문형 오프닝보다 상황을 바로 보여 주는 오프닝이 더 오래 시청을 잡아끌 것이다.',
      variable: '훅',
      format: '리뷰형',
      status: 'measured',
      rounds: {
        A: { hook: '질문형 — "이 책, 왜 3년째 팔릴까요?"', windowHours: 24, views: 300, retention: 42, avgViewRate: 36 },
        B: { hook: '상황형 — "폐업 직전 서점 주인이 꺼낸 책 한 권"', windowHours: 24, views: 310, retention: 54, avgViewRate: 44 },
      },
      retro: '상황형이 계속 시청에서 앞섰어요. 다만 조회수가 비슷해 표본이 커지면 다시 볼 필요가 있어요.',
      nextChange: '같은 상황형 훅으로 표본을 2배까지 모아 보기',
      updatedAt: Date.now(),
    },
    {
      id: 'demo_hold',
      title: '오프닝 훅: 측정 기간이 다른 경우',
      hypothesis: '상황형 훅이 계속 시청을 더 잡아끌 것이다.',
      variable: '훅',
      format: '리뷰형',
      status: 'measured',
      rounds: {
        A: { hook: '질문형', windowHours: 24, views: 300, retention: 42, avgViewRate: 36 },
        B: { hook: '상황형', windowHours: 48, views: 610, retention: 54, avgViewRate: 44 },
      },
      retro: '',
      nextChange: '',
      updatedAt: Date.now(),
    },
  ]
}
