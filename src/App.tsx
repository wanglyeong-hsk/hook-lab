import { previewCsv } from './lib/csv'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  type Experiment,
  type Round,
  type RoundKey,
  HOLD_TEXT,
  emptyExperiment,
  judgeExperiment,
  roundFormats,
  loadExperiments,
  saveExperiments,
} from './lib/experiment'
import { fmtDelta, deltaClass } from './lib/format'


function RoundEditor({
  label,
  round,
  format,
  onChange,
}: {
  label: RoundKey
  round: Round
  format: string
  onChange: (r: Round) => void
}) {
  const num = (v: string): number | null => (v.trim() === '' ? null : Number(v))

  return (
    <div className={`round ${label.toLowerCase()}`}>
      <span className="tag">회차 {label}</span>
      <div className="field"><label htmlFor={`form-${label}`}>영상 형식</label><input id={`form-${label}`} value={format} onChange={e=>onChange({...round,format:e.target.value})} /></div>
      <div className="field">
        <label htmlFor={`hook-${label}`}>이번에 쓴 훅</label>
        <input
          id={`hook-${label}`}
          type="text"
          value={round.hook}
          placeholder="예: 상황형 — 폐업 직전 서점 주인이 꺼낸 책 한 권"
          onChange={(e) => onChange({ ...round, hook: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor={`win-${label}`}>게시 후 측정 시간(시간)</label>
        <input
          id={`win-${label}`}
          type="number"
          min={1}
          placeholder="예: 24"
          value={round.windowHours > 0 ? round.windowHours : ''}
          onChange={(e) =>
            onChange({ ...round, windowHours: e.target.value.trim() === '' ? 0 : Number(e.target.value) })
          }
        />
      </div>
      <div className="field">
        <label htmlFor={`views-${label}`}>조회수</label>
        <input
          id={`views-${label}`}
          type="number"
          min={0}
          value={round.views ?? ''}
          onChange={(e) => onChange({ ...round, views: num(e.target.value) })}
        />
      </div>
      <div className="row2">
        <div className="field">
          <label htmlFor={`ret-${label}`}>계속 시청률(%)</label>
          <input
            id={`ret-${label}`}
            type="number"
            min={0}
            max={100}
            step="any"
            value={round.retention ?? ''}
            onChange={(e) => onChange({ ...round, retention: num(e.target.value) })}
          />
        </div>
        <div className="field">
          <label htmlFor={`avr-${label}`}>평균 조회율(%)</label>
          <input
            id={`avr-${label}`}
            type="number"
            min={0}
            step="any"
            value={round.avgViewRate ?? ''}
            onChange={(e) => onChange({ ...round, avgViewRate: num(e.target.value) })}
          />
        </div>
      </div>
    </div>
  )
}

function VerdictBlock({ exp }: { exp: Experiment }) {
  const v = useMemo(() => judgeExperiment(exp), [exp])

  const formats = roundFormats(exp)
  if (v.kind === 'hold') {
    return (
      <div className="verdict hold">
        <p className="headline">⏸ 판단 보류</p>
        <ul className="reasons">
          {v.reasons.map((r) => (
            <li key={r}>{HOLD_TEXT[r]}</li>
          ))}
        </ul>
        {v.reasons.includes('format-mismatch') && !v.reasons.includes('invalid-metrics') && !v.reasons.includes('missing-metrics') && formats.A && formats.B ? <div aria-label="형식별 A/B 원본 수치"><p>형식이 달라 원본 수치만 표시해요. 순위와 차이는 표시하지 않아요.</p>{(['A','B'] as const).map(k=><p key={k}>회차 {k} ({formats[k]}) · 조회수 {exp.rounds[k].views} · 계속 시청률 {exp.rounds[k].retention}% · 평균 조회율 {exp.rounds[k].avgViewRate}%</p>)}</div> : <p className="note">조건을 맞추면 수치 비교가 열려요.</p>}
      </div>
    )
  }

  const winner =
    v.better === 'tie'
      ? '차이 없음'
      : v.better === 'mixed'
        ? '지표가 엇갈려 우열 없음'
        : `회차 ${v.better}가 앞섬`

  return (
    <div className="verdict compare">
      <p className="headline">📊 비교 가능 — {winner}</p>
      <div className="deltas">
        <div className="delta">
          <span className="k">계속 시청률 (B−A)</span>
          <span className={`v ${deltaClass(v.retentionDelta)}`}>{fmtDelta(v.retentionDelta)}</span>
        </div>
        <div className="delta">
          <span className="k">평균 조회율 (B−A)</span>
          <span className={`v ${deltaClass(v.viewRateDelta)}`}>{fmtDelta(v.viewRateDelta)}</span>
        </div>
      </div>
      {v.better === 'mixed' && (
        <p className="note">
          두 지표가 서로 반대 방향이라 어느 회차가 낫다고 말하지 않아요. 위 수치만 보고 다음 회차를 정해 주세요.
        </p>
      )}
      <p className="note">{v.note}</p>
    </div>
  )
}

function Editor({
  exp,
  onChange,
  onDelete,
}: {
  exp: Experiment
  onChange: (e: Experiment) => void
  onDelete: () => void
}) {
  const set = (patch: Partial<Experiment>) => onChange({ ...exp, ...patch, updatedAt: Date.now() })
  const setRound = (k: RoundKey, r: Round) => set({ rounds: { ...exp.rounds, [k]: r } })

  return (
    <>
      <div className="panel">
        <h3>실험 설계</h3>
        <p className="sub">한 번에 변수 하나만 바꾸고, 비교 조건을 같이 적어 두세요.</p>

        <div className="field">
          <label htmlFor="title">실험 제목</label>
          <input
            id="title"
            type="text"
            value={exp.title}
            placeholder="예: 오프닝 훅: 질문형 vs 상황형"
            onChange={(e) => set({ title: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="hyp">가설</label>
          <textarea
            id="hyp"
            value={exp.hypothesis}
            placeholder="예: 질문형보다 상황을 바로 보여 주는 오프닝이 더 오래 시청을 잡아끌 것이다."
            onChange={(e) => set({ hypothesis: e.target.value })}
          />
        </div>

        <div className="row2">
          <div className="field">
            <label htmlFor="variable">이번에 바꾼 변수</label>
            <input
              id="variable"
              type="text"
              value={exp.variable}
              onChange={(e) => set({ variable: e.target.value })}
            />
          </div>

        </div>
        <p className="hint">회차마다 형식을 적어 주세요. 형식이 다르면 원본 수치만 보여주고 우열은 보류해요.</p>
      </div>

      <div className="panel">
        <h3>회차 두 건</h3>
        <p className="sub">같은 측정 시간으로 맞춰야 수치 차이를 낼 수 있어요.</p>
        <div className="rounds">
          <RoundEditor label="A" format={roundFormats(exp).A} round={exp.rounds.A} onChange={(r) => setRound('A', r)} />
          <RoundEditor label="B" format={roundFormats(exp).B} round={exp.rounds.B} onChange={(r) => setRound('B', r)} />
        </div>
      </div>

      <div className="panel">
        <h3>판정</h3>
        <p className="sub">조건이 같을 때만 수치 차이와 우열을 보여 주고, 원인을 단정하지 않아요.</p>
        <VerdictBlock exp={exp} />
      </div>

      <div className="panel">
        <h3>회고</h3>
        <p className="sub">한 줄 결론과 다음에 바꿀 것을 남겨 두면 다음 회차가 가벼워져요.</p>
        <div className="field">
          <label htmlFor="retro">한 줄 결론</label>
          <textarea
            id="retro"
            value={exp.retro}
            placeholder="예: 상황형이 계속 시청에서 앞섰지만 표본이 작아 다시 볼 필요가 있어요."
            onChange={(e) => set({ retro: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="next">다음에 바꿀 것</label>
          <input
            id="next"
            type="text"
            value={exp.nextChange}
            placeholder="예: 같은 훅으로 표본 2배 모으기"
            onChange={(e) => set({ nextChange: e.target.value })}
          />
        </div>
        <div className="actions">
          <button className="danger" onClick={onDelete}>
            이 실험 삭제
          </button>
        </div>
      </div>
    </>
  )
}

export default function App() {
  const [list, setList] = useState<Experiment[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const hydrated = useRef(false)
  const [csv, setCsv] = useState<{name:string,text:string}|null>(null)
  const [importError,setImportError]=useState('')
  const [imported,setImported]=useState('')
  const fileGeneration=useRef(0)
  const preview=useMemo(()=>csv?previewCsv(csv.text,list.map(e=>e.id)):null,[csv,list])
  const confirmImport=()=>{if(!preview||preview.errors.length||!preview.experiments.length)return;setList([...preview.experiments,...list]);setActiveId(preview.experiments[0].id);setImported(`${preview.experiments.length}개 실험을 저장했어요.`);setCsv(null)}

  useEffect(() => {
    const loaded = loadExperiments()
    setList(loaded)
    setActiveId(loaded[0]?.id ?? null)
    hydrated.current = true
  }, [])

  // 목록이 비어도 그 상태를 저장한다. 비었을 때 저장을 건너뛰면 새로고침 때 시드가 되살아난다.
  useEffect(() => {
    if (!hydrated.current) return
    saveExperiments(list)
  }, [list])

  const active = list.find((e) => e.id === activeId) ?? null

  const update = (next: Experiment) =>
    setList((prev) => prev.map((e) => (e.id === next.id ? next : e)))

  const add = () => {
    const e = emptyExperiment()
    setList((prev) => [e, ...prev])
    setActiveId(e.id)
  }

  const remove = () => {
    if (!active) return
    setList((prev) => {
      const next = prev.filter((e) => e.id !== active.id)
      setActiveId(next[0]?.id ?? null)
      return next
    })
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <h1>Hook Lab</h1>
          <p>
            회차마다 훅 하나를 바꾸고, 같은 조건끼리만 비교해서 다음 회차를 정하는 기록장. 모든 데이터는
            이 브라우저에만 저장돼요.
          </p>
        </div>
        <button className="primary" onClick={add}>
          + 새 실험
        </button>
      </header>

      <section className="panel csv-panel" aria-label="CSV 가져오기">
        <h2>CSV 가져오기</h2><p className="sub">형식과 수치를 확인하고 가져오세요. 오류가 하나라도 있으면 파일 전체를 보관함에 반영하지 않아요.</p>
        <label htmlFor="csv-file">실험 CSV 파일</label> <input id="csv-file" type="file" accept=".csv,text/csv" onChange={async e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';const request=++fileGeneration.current;setCsv(null);setImportError('');setImported('');if(!file)return;try{if(file.size>1_000_000)throw Error('CSV는 1MB 이하만 열 수 있어요.');const text=await file.text();if(request===fileGeneration.current)setCsv({name:file.name,text})}catch(e){if(request===fileGeneration.current)setImportError((e as Error).message)}}}/>
        {importError&&<p role="alert">{importError}</p>}{imported&&<p role="status">{imported}</p>}
        {csv&&preview&&<div className="csv-preview"><h3>미리보기: {csv.name}</h3>
          {preview.errors.length>0&&<ul role="alert">{preview.errors.slice(0,40).map((v,i)=><li key={i}>{v}</li>)}{preview.errors.length>40&&<li>그 외 오류 {preview.errors.length-40}건</li>}</ul>}
          <p>{preview.experiments.length}개 실험 · 아직 저장하지 않았어요.</p>
          {preview.experiments.slice(0,20).map(exp=><div className="csv-item" key={exp.id}><strong>{exp.title}</strong>{(['A','B'] as const).map(k=>{const r=exp.rounds[k];return <p key={k}>{k} · {r.format} · {r.hook} · {r.windowHours}h · 조회 {r.views} · 계속 {r.retention}% · 평균 {r.avgViewRate}%</p>})}</div>)}
          {preview.experiments.length>20&&<p>처음 20개 실험만 펼쳐 보여요.</p>}
          <button className="primary" disabled={preview.errors.length>0||!preview.experiments.length} onClick={confirmImport}>확인하고 가져오기</button> <button onClick={()=>{fileGeneration.current++;setCsv(null)}}>취소</button>
        </div>}
      </section>
      <div className="layout">
        <aside className="list">
          <h2>실험 목록</h2>
          {list.length === 0 && <div className="empty">아직 실험이 없어요. 새 실험을 눌러 시작하세요.</div>}
          {list.map((e) => (
            <button
              key={e.id}
              className={`list-item ${e.id === activeId ? 'active' : ''}`}
              onClick={() => setActiveId(e.id)}
            >
              <span className="t">{e.title || '(제목 없음)'}</span>
              <span className="s">
                {roundFormats(e).A || '미지정'} / {roundFormats(e).B || '미지정'} · {e.rounds.A.windowHours > 0 ? `${e.rounds.A.windowHours}h` : '시간 미입력'} vs{' '}
                {e.rounds.B.windowHours > 0 ? `${e.rounds.B.windowHours}h` : '시간 미입력'}
              </span>
            </button>
          ))}
        </aside>

        <main>
          {active ? (
            <Editor exp={active} onChange={update} onDelete={remove} />
          ) : (
            <div className="panel">
              <div className="empty">
                왼쪽에서 실험을 고르거나 <strong>새 실험</strong>을 눌러 시작하세요.
                <br />
                처음 열었다면 가상 예시 두 건이 들어 있어요.
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
