import { previewCsv } from './lib/csv'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  type Experiment,
  type Round,
  type RoundKey,
  emptyExperiment,
  judgeExperiment,
  roundFormats,
  loadExperiments,
  saveExperiments,
  swapSampleLanguage,
} from './lib/experiment'
import { fmtDelta, deltaClass } from './lib/format'
import { holdText, readLang, t, writeLang, type Lang } from './lib/i18n'
import { MIN_VIEWS } from './lib/experiment'

function RoundEditor({
  label,
  round,
  format,
  lang,
  onChange,
}: {
  label: RoundKey
  round: Round
  format: string
  lang: Lang
  onChange: (r: Round) => void
}) {
  const num = (v: string): number | null => (v.trim() === '' ? null : Number(v))

  return (
    <div className={`round ${label.toLowerCase()}`}>
      <span className="tag">{t(lang, 'roundTag', { k: label })}</span>
      <div className="field"><label htmlFor={`form-${label}`}>{t(lang, 'fieldFormat')}</label><input id={`form-${label}`} type="text" value={format} onChange={e=>onChange({...round,format:e.target.value})} /></div>
      <div className="field">
        <label htmlFor={`hook-${label}`}>{t(lang, 'fieldHook')}</label>
        <input
          id={`hook-${label}`}
          type="text"
          value={round.hook}
          placeholder={t(lang, 'hookPlaceholder')}
          onChange={(e) => onChange({ ...round, hook: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor={`win-${label}`}>{t(lang, 'fieldWindow')}</label>
        <input
          id={`win-${label}`}
          type="number"
          min={1}
          placeholder={t(lang, 'windowPlaceholder')}
          value={round.windowHours > 0 ? round.windowHours : ''}
          onChange={(e) =>
            onChange({ ...round, windowHours: e.target.value.trim() === '' ? 0 : Number(e.target.value) })
          }
        />
      </div>
      <div className="field">
        <label htmlFor={`views-${label}`}>{t(lang, 'fieldViews')}</label>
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
          <label htmlFor={`ret-${label}`}>{t(lang, 'fieldRetention')}</label>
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
          <label htmlFor={`avr-${label}`}>{t(lang, 'fieldAvgViewRate')}</label>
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

function VerdictBlock({ exp, lang }: { exp: Experiment; lang: Lang }) {
  const v = useMemo(() => judgeExperiment(exp, lang), [exp, lang])

  const formats = roundFormats(exp)
  if (v.kind === 'hold') {
    return (
      <div className="verdict hold">
        <p className="headline"><span className="dot" aria-hidden="true" />{t(lang, 'holdHeadline')}</p>
        <ul className="reasons">
          {v.reasons.map((r) => (
            <li key={r}>{holdText(lang, r, MIN_VIEWS)}</li>
          ))}
        </ul>
        {v.reasons.includes('format-mismatch') && !v.reasons.includes('invalid-metrics') && !v.reasons.includes('missing-metrics') && formats.A && formats.B ? <div aria-label={t(lang, 'formatOnlyNote')}><p>{t(lang, 'formatOnlyNote')}</p>{(['A','B'] as const).map(k=><p key={k}>{t(lang, 'formatOnlyRow', { k, format: formats[k], views: String(exp.rounds[k].views), ret: String(exp.rounds[k].retention), avg: String(exp.rounds[k].avgViewRate) })}</p>)}</div> : <p className="note">{t(lang, 'holdNote')}</p>}
      </div>
    )
  }

  const winner =
    v.better === 'tie'
      ? t(lang, 'winnerTie')
      : v.better === 'mixed'
        ? t(lang, 'winnerMixed')
        : t(lang, 'winnerRound', { k: v.better })

  return (
    <div className="verdict compare">
      <p className="headline"><span className="dot" aria-hidden="true" />{t(lang, 'compareHeadline', { winner })}</p>
      <div className="deltas">
        <div className="delta">
          <span className="k">{t(lang, 'deltaRetention')}</span>
          <span className={`v ${deltaClass(v.retentionDelta)}`}>{fmtDelta(v.retentionDelta)}</span>
        </div>
        <div className="delta">
          <span className="k">{t(lang, 'deltaViewRate')}</span>
          <span className={`v ${deltaClass(v.viewRateDelta)}`}>{fmtDelta(v.viewRateDelta)}</span>
        </div>
      </div>
      {v.better === 'mixed' && <p className="note">{t(lang, 'mixedNote')}</p>}
      <p className="note">{v.note}</p>
    </div>
  )
}

function Editor({
  exp,
  lang,
  onChange,
  onDelete,
}: {
  exp: Experiment
  lang: Lang
  onChange: (e: Experiment) => void
  onDelete: () => void
}) {
  const set = (patch: Partial<Experiment>) => onChange({ ...exp, ...patch, updatedAt: Date.now() })
  const setRound = (k: RoundKey, r: Round) => set({ rounds: { ...exp.rounds, [k]: r } })

  return (
    <>
      <div className="panel">
        <h3>{t(lang, 'designTitle')}</h3>
        <p className="sub">{t(lang, 'designSub')}</p>

        <div className="field">
          <label htmlFor="title">{t(lang, 'titleLabel')}</label>
          <input
            id="title"
            type="text"
            value={exp.title}
            placeholder={t(lang, 'titlePlaceholder')}
            onChange={(e) => set({ title: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="hyp">{t(lang, 'hypothesisLabel')}</label>
          <textarea
            id="hyp"
            value={exp.hypothesis}
            placeholder={t(lang, 'hypothesisPlaceholder')}
            onChange={(e) => set({ hypothesis: e.target.value })}
          />
        </div>

        <div className="row2">
          <div className="field">
            <label htmlFor="variable">{t(lang, 'variableLabel')}</label>
            <input
              id="variable"
              type="text"
              value={exp.variable}
              onChange={(e) => set({ variable: e.target.value })}
            />
          </div>

        </div>
        <p className="hint">{t(lang, 'formatHint')}</p>
      </div>

      <div className="panel">
        <h3>{t(lang, 'roundsTitle')}</h3>
        <p className="sub">{t(lang, 'roundsSub')}</p>
        <div className="rounds">
          <RoundEditor label="A" lang={lang} format={roundFormats(exp).A} round={exp.rounds.A} onChange={(r) => setRound('A', r)} />
          <RoundEditor label="B" lang={lang} format={roundFormats(exp).B} round={exp.rounds.B} onChange={(r) => setRound('B', r)} />
        </div>
      </div>

      <div className="panel">
        <h3>{t(lang, 'verdictTitle')}</h3>
        <p className="sub">{t(lang, 'verdictSub')}</p>
        <VerdictBlock exp={exp} lang={lang} />
      </div>

      <div className="panel">
        <h3>{t(lang, 'retroTitle')}</h3>
        <p className="sub">{t(lang, 'retroSub')}</p>
        <div className="field">
          <label htmlFor="retro">{t(lang, 'retroLabel')}</label>
          <textarea
            id="retro"
            value={exp.retro}
            placeholder={t(lang, 'retroPlaceholder')}
            onChange={(e) => set({ retro: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="next">{t(lang, 'nextLabel')}</label>
          <input
            id="next"
            type="text"
            value={exp.nextChange}
            placeholder={t(lang, 'nextPlaceholder')}
            onChange={(e) => set({ nextChange: e.target.value })}
          />
        </div>
        <div className="actions">
          <button className="danger" onClick={onDelete}>
            {t(lang, 'deleteExperiment')}
          </button>
        </div>
      </div>
    </>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => readLang())
  const [list, setList] = useState<Experiment[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const hydrated = useRef(false)
  const [csv, setCsv] = useState<{name:string,text:string}|null>(null)
  const [importError,setImportError]=useState('')
  const [imported,setImported]=useState('')
  const fileGeneration=useRef(0)
  const preview=useMemo(()=>csv?previewCsv(csv.text,list.map(e=>e.id),lang):null,[csv,list,lang])
  const confirmImport=()=>{if(!preview||preview.errors.length||!preview.experiments.length)return;setList([...preview.experiments,...list]);setActiveId(preview.experiments[0].id);setImported(t(lang,preview.experiments.length===1?'csvImportedOne':'csvImported',{n:preview.experiments.length}));setCsv(null)}

  useEffect(() => {
    const loaded = loadExperiments(readLang())
    setList(loaded)
    setActiveId(loaded[0]?.id ?? null)
    hydrated.current = true
  }, [])

  // 목록이 비어도 그 상태를 저장한다. 비었을 때 저장을 건너뛰면 새로고침 때 시드가 되살아난다.
  useEffect(() => {
    if (!hydrated.current) return
    saveExperiments(list)
  }, [list])

  useEffect(() => {
    writeLang(lang)
    document.documentElement.lang = lang
    document.title = t(lang, 'docTitle')
  }, [lang])

  const toggleLang = () => {
    const next: Lang = lang === 'en' ? 'ko' : 'en'
    setLang(next)
    setList((prev) => swapSampleLanguage(prev, next))
    setImportError('')
    setImported('')
  }

  const active = list.find((e) => e.id === activeId) ?? null

  const update = (next: Experiment) =>
    setList((prev) => prev.map((e) => (e.id === next.id ? next : e)))

  const add = () => {
    const e = emptyExperiment(lang)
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
          <p>{t(lang, 'tagline')}</p>
        </div>
        <div className="head-actions">
          <button className="lang-toggle" onClick={toggleLang} aria-label={t(lang, 'langButtonLabel')} lang={lang === 'en' ? 'ko' : 'en'}>
            {t(lang, 'langButton')}
          </button>
          <button className="primary" onClick={add}>
            {t(lang, 'newExperiment')}
          </button>
        </div>
      </header>

      <section className="panel csv-panel" aria-label={t(lang, 'csvTitle')}>
        <h2>{t(lang, 'csvTitle')}</h2><p className="sub">{t(lang, 'csvSub')}</p>
        <label htmlFor="csv-file">{t(lang, 'csvFileLabel')}</label> <input id="csv-file" type="file" accept=".csv,text/csv" onChange={async e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';const request=++fileGeneration.current;setCsv(null);setImportError('');setImported('');if(!file)return;try{if(file.size>1_000_000)throw Error(t(lang,'csvTooBigRead'));const text=await file.text();if(request===fileGeneration.current)setCsv({name:file.name,text})}catch(e){if(request===fileGeneration.current)setImportError((e as Error).message)}}}/>
        {importError&&<p role="alert">{importError}</p>}{imported&&<p role="status">{imported}</p>}
        {csv&&preview&&<div className="csv-preview"><h3>{t(lang,'csvPreviewTitle',{name:csv.name})}</h3>
          {preview.errors.length>0&&<ul role="alert">{preview.errors.slice(0,40).map((v,i)=><li key={i}>{v}</li>)}{preview.errors.length>40&&<li>{t(lang,'csvMoreErrors',{n:preview.errors.length-40})}</li>}</ul>}
          <p>{t(lang,preview.experiments.length===1?'csvPreviewCountOne':'csvPreviewCount',{n:preview.experiments.length})}</p>
          {preview.experiments.slice(0,20).map(exp=><div className="csv-item" key={exp.id}><strong>{exp.title}</strong>{(['A','B'] as const).map(k=>{const r=exp.rounds[k];return <p key={k}>{t(lang,'csvRowLine',{k,format:r.format??'',hook:r.hook,window:r.windowHours,views:String(r.views),ret:String(r.retention),avg:String(r.avgViewRate)})}</p>})}</div>)}
          {preview.experiments.length>20&&<p>{t(lang,'csvFirst20')}</p>}
          <button className="primary" disabled={preview.errors.length>0||!preview.experiments.length} onClick={confirmImport}>{t(lang,'csvConfirm')}</button> <button onClick={()=>{fileGeneration.current++;setCsv(null)}}>{t(lang,'csvCancel')}</button>
        </div>}
      </section>
      <div className="layout">
        <aside className="list">
          <h2>{t(lang,'listTitle')}</h2>
          {list.length === 0 && <div className="empty">{t(lang,'listEmpty')}</div>}
          {list.map((e) => (
            <button
              key={e.id}
              className={`list-item ${e.id === activeId ? 'active' : ''}`}
              onClick={() => setActiveId(e.id)}
            >
              <span className="t">{e.title || t(lang,'noTitle')}</span>
              <span className="s">
                {roundFormats(e).A || t(lang,'unset')} / {roundFormats(e).B || t(lang,'unset')} · {e.rounds.A.windowHours > 0 ? `${e.rounds.A.windowHours}h` : t(lang,'noWindow')} vs{' '}
                {e.rounds.B.windowHours > 0 ? `${e.rounds.B.windowHours}h` : t(lang,'noWindow')}
              </span>
            </button>
          ))}
        </aside>

        <main>
          {active ? (
            <Editor exp={active} lang={lang} onChange={update} onDelete={remove} />
          ) : (
            <div className="panel">
              <div className="empty">
                {t(lang,'emptyMain')}
                <br />
                {t(lang,'emptyMainFirstOpen')}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
