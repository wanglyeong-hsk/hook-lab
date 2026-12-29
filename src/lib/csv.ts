import { emptyExperiment, type Experiment, type Round, type RoundKey } from './experiment'
const headers = 'experiment_id,round,hook,format,window_hours,views,continued_watching_pct,average_view_pct'.split(',')
export function csvRows(raw: string): string[][] {
  const text=raw.replace(/^\uFEFF/, '').replace(/\r\n?/g,'\n'); const rows:string[][]=[]; let row:string[]=[], cell='', state:'plain'|'quoted'|'closed'='plain';
  for(let i=0;i<text.length;i++){ const c=text[i];
    if(state==='quoted'){ if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else state='closed'}else cell+=c; continue }
    if(c===','||c==='\n'){row.push(cell);cell='';state='plain';if(c==='\n'){rows.push(row);row=[]}continue}
    if(state==='closed')throw Error('닫는 따옴표 뒤에는 쉼표 또는 줄바꿈만 올 수 있어요.')
    if(c==='"'){if(cell)throw Error('따옴표가 열 안에서 잘못 쓰였어요.');state='quoted'}else cell+=c;
  }
  if(state==='quoted')throw Error('닫히지 않은 따옴표가 있어요.')
  if(row.length||cell||state==='closed')rows.push([...row,cell]);return rows;
}
const decimal=(s:string)=>/^\d+(?:\.\d+)?$/.test(s)?Number(s):NaN
export function previewCsv(text:string, existing:readonly string[]) {
  const errors:string[]=[]; const experiments:Experiment[]=[];const data=new Map<string,Partial<Record<RoundKey,Round>>>();const seen=new Set<string>();
  if(text.length>1_000_000)return{errors:['CSV는 1MB 이하만 가져올 수 있어요.'],experiments};
  let rows:string[][];try{rows=csvRows(text)}catch(e){return{errors:[(e as Error).message],experiments}}
  const head=rows.shift(); if(!head||head.join(',')!==headers.join(','))return{errors:['예제 CSV와 같은 8개 열 및 순서가 필요해요.'],experiments};
  if(rows.length>2000)return{errors:['한 번에 최대 2,000행을 가져올 수 있어요.'],experiments};
  rows.forEach((cells,i)=>{const n=i+2;if(cells.length===1&&!cells[0].trim())return;if(cells.length!==8){errors.push(`${n}행: 열이 8개여야 해요.`);return}
    const [id,k,hook,format,h,v,r,a]=cells.map(s=>s.trim()); const before=errors.length;
    if(!id||id.length>100)errors.push(`${n}행: 실험 ID를 1~100자로 입력해 주세요.`);
    if(k!=='A'&&k!=='B'){errors.push(`${n}행: 회차는 A 또는 B여야 해요.`);return}
    const key=JSON.stringify([id,k]); if(seen.has(key))errors.push(`${n}행: ${id} ${k} 회차가 중복이에요.`);seen.add(key);
    if(existing.includes(id))errors.push(`${n}행: ${id}는 이미 저장된 실험이에요.`);
    if(!hook||!format)errors.push(`${n}행: 훅과 영상 형식을 입력해 주세요.`);
    const w=decimal(h),views=decimal(v),ret=decimal(r),avg=decimal(a);
    if(!Number.isFinite(w)||w<=0)errors.push(`${n}행: 측정 시간은 0보다 커야 해요.`);
    if(!/^\d+$/.test(v)||!Number.isSafeInteger(views))errors.push(`${n}행: 조회수는 0 이상의 정수여야 해요.`);
    if(!Number.isFinite(ret)||ret>100)errors.push(`${n}행: 계속 시청률은 0~100%여야 해요.`);
    if(!Number.isFinite(avg))errors.push(`${n}행: 평균 조회율은 0 이상이어야 해요.`);
    if(before===errors.length){const sides=data.get(id)??{};sides[k]={hook,format,windowHours:w,views,retention:ret,avgViewRate:avg};data.set(id,sides)}
  });
  for(const [id,sides] of data){if(!sides.A||!sides.B){errors.push(`${id}: A와 B가 모두 필요해요.`);continue}
    experiments.push({...emptyExperiment(),id,title:id,format:'',status:'measured',rounds:{A:sides.A,B:sides.B}});
  }
  if(!experiments.length&&!errors.length)errors.push('가져올 실험이 없어요.');return {experiments,errors};
}
