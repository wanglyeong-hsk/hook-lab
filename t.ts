import { judge, judgeExperiment, seedExperiments, MIN_VIEWS } from './src/lib/experiment.ts'

const seeds = seedExperiments()
const demo = seeds.find(e => e.id === 'demo_24h')!
const hold = seeds.find(e => e.id === 'demo_hold')!

console.log('=== 통과기준 2: 24h A/B ===')
console.log(JSON.stringify(judgeExperiment(demo)))

console.log('=== 통과기준 3: 48h 섞임 ===')
console.log(JSON.stringify(judgeExperiment(hold)))

console.log('=== 저표본 ===')
console.log(JSON.stringify(judge(
  {hook:'a',windowHours:24,views:50,retention:40,avgViewRate:30},
  {hook:'b',windowHours:24,views:60,retention:55,avgViewRate:45}
)))

console.log('=== 누락 ===')
console.log(JSON.stringify(judge(
  {hook:'a',windowHours:24,views:null,retention:40,avgViewRate:30},
  {hook:'b',windowHours:24,views:300,retention:55,avgViewRate:45}
)))

console.log('=== 포맷 미지정 ===')
console.log(JSON.stringify(judgeExperiment({...demo, format:''})))

// ── 인스팅트 QA 3건 재현 케이스 ──
console.log('=== QA1: 측정 시간 둘 다 비움(0) → 보류여야 함 ===')
console.log(JSON.stringify(judge(
  {hook:'a',windowHours:0,views:300,retention:42,avgViewRate:36},
  {hook:'b',windowHours:0,views:310,retention:54,avgViewRate:44}
)))

console.log('=== QA1b: 한쪽만 비움 → 보류여야 함 ===')
console.log(JSON.stringify(judge(
  {hook:'a',windowHours:24,views:300,retention:42,avgViewRate:36},
  {hook:'b',windowHours:0,views:310,retention:54,avgViewRate:44}
)))

console.log('=== QA2: 지표 엇갈림(+12%p / -12%p) → 우열 없음(mixed)이어야 함 ===')
console.log(JSON.stringify(judge(
  {hook:'a',windowHours:24,views:300,retention:42,avgViewRate:48},
  {hook:'b',windowHours:24,views:310,retention:54,avgViewRate:36}
)))

console.log('=== QA2b: 두 지표 같은 방향 → 우열 판정 유지 ===')
console.log(JSON.stringify(judge(
  {hook:'a',windowHours:24,views:300,retention:42,avgViewRate:36},
  {hook:'b',windowHours:24,views:310,retention:54,avgViewRate:44}
)))

console.log('MIN_VIEWS=',MIN_VIEWS)

// ── 소수 델타 표시 (2026-12-17 피클 리허설 지적) ──
import { fmtDelta } from './src/lib/format.ts'
console.log('=== 소수 델타 ===')
console.log(fmtDelta(2.200000000000003), fmtDelta(3.5), fmtDelta(12), fmtDelta(-12), fmtDelta(-0.3000000000000007), fmtDelta(0))
