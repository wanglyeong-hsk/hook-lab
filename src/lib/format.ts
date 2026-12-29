/** 델타 표시 — 소수 첫째 자리로 반올림해 부동소수 오차(+2.200000000000003)를 없앤다. */
export const fmtDelta = (n: number | null, unit = '%p') => {
  if (n === null) return '—'
  const rounded = Math.round(n * 10) / 10
  if (rounded === 0 || Object.is(rounded, -0)) return `0${unit}`
  const sign = rounded > 0 ? '+' : ''
  return `${sign}${rounded}${unit}`
}

export const deltaClass = (n: number | null) =>
  n === null ? 'flat' : Math.round(n * 10) / 10 > 0 ? 'up' : Math.round(n * 10) / 10 < 0 ? 'down' : 'flat'
