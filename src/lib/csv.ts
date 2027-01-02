import { emptyExperiment, type Experiment, type Round, type RoundKey } from './experiment'
import { t, type Lang } from './i18n'

const headers = 'experiment_id,round,hook,format,window_hours,views,continued_watching_pct,average_view_pct'.split(',')

export function csvRows(raw: string, lang: Lang = 'en'): string[][] {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const rows: string[][] = []
  let row: string[] = [], cell = '', state: 'plain' | 'quoted' | 'closed' = 'plain'
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (state === 'quoted') {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++ } else state = 'closed'
      } else cell += c
      continue
    }
    if (c === ',' || c === '\n') {
      row.push(cell); cell = ''; state = 'plain'
      if (c === '\n') { rows.push(row); row = [] }
      continue
    }
    if (state === 'closed') throw Error(t(lang, 'csvErrQuoteAfterClose'))
    if (c === '"') { if (cell) throw Error(t(lang, 'csvErrQuoteInside')); state = 'quoted' } else cell += c
  }
  if (state === 'quoted') throw Error(t(lang, 'csvErrUnclosedQuote'))
  if (row.length || cell || state === 'closed') rows.push([...row, cell])
  return rows
}

const decimal = (s: string) => (/^\d+(?:\.\d+)?$/.test(s) ? Number(s) : NaN)

export function previewCsv(text: string, existing: readonly string[], lang: Lang = 'en') {
  const errors: string[] = []
  const experiments: Experiment[] = []
  const data = new Map<string, Partial<Record<RoundKey, Round>>>()
  const seen = new Set<string>()
  if (text.length > 1_000_000) return { errors: [t(lang, 'csvTooBig')], experiments }
  let rows: string[][]
  try { rows = csvRows(text, lang) } catch (e) { return { errors: [(e as Error).message], experiments } }
  const head = rows.shift()
  if (!head || head.join(',') !== headers.join(',')) return { errors: [t(lang, 'csvErrHeader')], experiments }
  if (rows.length > 2000) return { errors: [t(lang, 'csvErrTooManyRows')], experiments }
  rows.forEach((cells, i) => {
    const n = i + 2
    if (cells.length === 1 && !cells[0].trim()) return
    if (cells.length !== 8) { errors.push(t(lang, 'csvErrCols', { n })); return }
    const [id, k, hook, format, h, v, r, a] = cells.map((s) => s.trim())
    const before = errors.length
    if (!id || id.length > 100) errors.push(t(lang, 'csvErrId', { n }))
    if (k !== 'A' && k !== 'B') { errors.push(t(lang, 'csvErrRound', { n })); return }
    const key = JSON.stringify([id, k])
    if (seen.has(key)) errors.push(t(lang, 'csvErrDuplicate', { n, id, k }))
    seen.add(key)
    if (existing.includes(id)) errors.push(t(lang, 'csvErrExisting', { n, id }))
    if (!hook || !format) errors.push(t(lang, 'csvErrHookFormat', { n }))
    const w = decimal(h), views = decimal(v), ret = decimal(r), avg = decimal(a)
    if (!Number.isFinite(w) || w <= 0) errors.push(t(lang, 'csvErrWindow', { n }))
    if (!/^\d+$/.test(v) || !Number.isSafeInteger(views)) errors.push(t(lang, 'csvErrViews', { n }))
    if (!Number.isFinite(ret) || ret > 100) errors.push(t(lang, 'csvErrRetention', { n }))
    if (!Number.isFinite(avg)) errors.push(t(lang, 'csvErrAvg', { n }))
    if (before === errors.length) {
      const sides = data.get(id) ?? {}
      sides[k] = { hook, format, windowHours: w, views, retention: ret, avgViewRate: avg }
      data.set(id, sides)
    }
  })
  for (const [id, sides] of data) {
    if (!sides.A || !sides.B) { errors.push(t(lang, 'csvErrMissingSide', { id })); continue }
    experiments.push({ ...emptyExperiment(lang), id, title: id, format: '', status: 'measured', rounds: { A: sides.A, B: sides.B } })
  }
  if (!experiments.length && !errors.length) errors.push(t(lang, 'csvErrNothing'))
  return { experiments, errors }
}
