import { t, holdText, type Lang } from './i18n'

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


const filled = (v: number | null): v is number => v !== null && Number.isFinite(v)

/** 측정 시간은 1시간 이상 적혀 있어야 유효하다. 비어 있음(0)과 실제 0시간을 구분하지 않고 둘 다 무효로 본다. */
const validWindow = (h: number | null | undefined): boolean =>
  typeof h === 'number' && Number.isFinite(h) && h > 0

/**
 * 같은 조건인지 먼저 보고, 조건이 같을 때만 수치 차이를 낸다.
 * 차이가 있어도 그것이 '원인'이라고 단정하지 않는다 — 수치만 보여 준다.
 */
export function judge(a: Round, b: Round, lang: Lang = 'en'): Verdict {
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
      note: reasons.map((r) => holdText(lang, r, MIN_VIEWS)).join(' '),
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
    note: t(lang, 'compareNote'),
  }
}

/** 실험 하나에 포맷 조건까지 함께 걸어 판정한다. */
export const roundFormats = (e: Experiment) => ({ A: (e.rounds.A.format ?? e.format ?? '').trim(), B: (e.rounds.B.format ?? e.format ?? '').trim() })

export function judgeExperiment(exp: Experiment, lang: Lang = 'en'): Verdict {
  const base = judge(exp.rounds.A, exp.rounds.B, lang)
  const formats = roundFormats(exp)
  if (!formats.A || !formats.B || formats.A.toLowerCase() !== formats.B.toLowerCase()) {
    const reasons: HoldReason[] = base.kind === 'hold' ? [...base.reasons] : []
    if (!reasons.includes('format-mismatch')) reasons.push('format-mismatch')
    return {
      kind: 'hold',
      reasons,
      note: reasons.map((r) => holdText(lang, r, MIN_VIEWS)).join(' '),
    }
  }
  return base
}

const STORE_KEY = 'hook-lab.v1'

export function loadExperiments(lang: Lang = 'en'): Experiment[] {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return seedExperiments(lang)
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return seedExperiments(lang)
    return parsed as Experiment[]
  } catch {
    return seedExperiments(lang)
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

export function emptyExperiment(lang: Lang = 'en'): Experiment {
  return {
    id: newId(),
    title: '',
    hypothesis: '',
    variable: t(lang, 'defaultVariable'),
    format: t(lang, 'defaultFormat'),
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
export function seedExperiments(lang: Lang = 'en'): Experiment[] {
  return [
    {
      id: 'demo_24h',
      title: t(lang, 'seed1Title'),
      hypothesis: t(lang, 'seed1Hypothesis'),
      variable: t(lang, 'defaultVariable'),
      format: t(lang, 'defaultFormat'),
      status: 'measured',
      rounds: {
        A: { hook: t(lang, 'seed1HookA'), windowHours: 24, views: 300, retention: 42, avgViewRate: 36 },
        B: { hook: t(lang, 'seed1HookB'), windowHours: 24, views: 310, retention: 54, avgViewRate: 44 },
      },
      retro: t(lang, 'seed1Retro'),
      nextChange: t(lang, 'seed1Next'),
      updatedAt: Date.now(),
    },
    {
      id: 'demo_hold',
      title: t(lang, 'seed2Title'),
      hypothesis: t(lang, 'seed2Hypothesis'),
      variable: t(lang, 'defaultVariable'),
      format: t(lang, 'defaultFormat'),
      status: 'measured',
      rounds: {
        A: { hook: t(lang, 'seed2HookA'), windowHours: 24, views: 300, retention: 42, avgViewRate: 36 },
        B: { hook: t(lang, 'seed2HookB'), windowHours: 48, views: 610, retention: 54, avgViewRate: 44 },
      },
      retro: '',
      nextChange: '',
      updatedAt: Date.now(),
    },
  ]
}

const sameSample = (a: Experiment, b: Experiment) =>
  a.title === b.title &&
  a.hypothesis === b.hypothesis &&
  a.retro === b.retro &&
  a.nextChange === b.nextChange &&
  (['A', 'B'] as const).every((k) => {
    const x = a.rounds[k]
    const y = b.rounds[k]
    return (
      x.hook === y.hook &&
      (x.format ?? '') === (y.format ?? '') &&
      x.windowHours === y.windowHours &&
      x.views === y.views &&
      x.retention === y.retention &&
      x.avgViewRate === y.avgViewRate
    )
  })

/**
 * The two fictional samples exist in both languages. When the language changes and the
 * stored sample is still untouched, swap in the copy for the new language; an edited
 * sample is left alone.
 */
export function swapSampleLanguage(list: Experiment[], to: Lang): Experiment[] {
  const target = seedExperiments(to)
  const other = seedExperiments(to === 'en' ? 'ko' : 'en')
  return list.map((e) => {
    const next = target.find((x) => x.id === e.id)
    const prev = other.find((x) => x.id === e.id)
    if (!next || !prev) return e
    return sameSample(e, prev) ? { ...next, updatedAt: Date.now() } : e
  })
}
