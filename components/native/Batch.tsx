'use client'
import {useState,useRef,useEffect} from 'react'
import {ToolFrame, Fields, Field, PrimaryAction} from '../Layout'
import {processBatch,pack,type Row,type Photo} from './compress'
import type {batchText} from '../../lib/ui-strings'
function Preview({photo,title}:{photo:Photo,title:string}){
 const [url,set]=useState('')
 useEffect(()=>{const src=URL.createObjectURL(photo.blob);set(src);return ()=>URL.revokeObjectURL(src)},[photo.blob])
 return <figure>{url&&<img src={url} alt={title} loading="lazy"/>}<figcaption>{title}<br/>{(photo.blob.size/1000).toFixed(3)} KB<br/>{photo.width} × {photo.height} px</figcaption></figure>
}
export default function Batch({t}:{t:typeof batchText}){
 const [files,select]=useState<File[]>([]),[rows,show]=useState<Row[]>([]),[values,edit]=useState({maxkb:'500',minwidth:'600',minheight:'600'})
 const [busy,setBusy]=useState(''),[error,fail]=useState(''),[progress,tick]=useState(0),[eta,time]=useState<number>(),[over,drag]=useState(false),[done,finish]=useState(false)
 const job=useRef<AbortController|null>(null),picker=useRef<HTMLInputElement>(null)
 useEffect(()=>()=>job.current?.abort(),[])
 function stop(){job.current?.abort();setBusy('');time(undefined);tick(0)}
 function reset(next:File[]){stop();select(next);show([]);finish(false);fail('')}
 const keys=['maxkb','minwidth','minheight'] as const
 const invalid=keys.find(k=>!/^\d+$/.test(values[k])||+values[k]<1||!Number.isSafeInteger(+values[k]))
 const passed=rows.filter(r=>r.after),limit=files.length>20
 async function start(){
 if(busy){stop();return}
 if(!files.length){picker.current?.click();return}
 if(invalid){document.getElementById(invalid)?.focus();return}
 if(limit)return
 const ctl=new AbortController();job.current=ctl;setBusy(t.working);fail('');tick(0);finish(false)
 try{await processBatch(files,{maxkb:+values.maxkb,minwidth:+values.minwidth,minheight:+values.minheight},ctl.signal,(r,p,s)=>{if(!ctl.signal.aborted){show(r);tick(p*100);time(s)}});if(!ctl.signal.aborted)finish(true)}catch{if(!ctl.signal.aborted)fail(t.error)}finally{if(!ctl.signal.aborted)setBusy('')}
 }
 async function download(part:Row[],index:number){
 const ctl=new AbortController();job.current=ctl;setBusy(t.zipping);tick(0);time(undefined);fail('')
 try{const blob=await pack(part,ctl.signal,tick);ctl.signal.throwIfAborted();const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`checked-${index+1}.zip`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}catch(e){if(!ctl.signal.aborted)fail(e instanceof Error&&e.message==='zip-load'?t.load:t.retry)}finally{if(!ctl.signal.aborted)setBusy('')}
 }
 const parts:Row[][]=[];let bytes=0
 for(const row of passed){const n=row.after!.blob.size;if(!parts.length||bytes+n>32000000){parts.push([]);bytes=0}parts.at(-1)!.push(row);bytes+=n}
 return <div data-tool="batch" data-capability="batch" data-operation="compress" data-state={busy?'working':error?'error':done?'result':'idle'} className={files.length?'loaded':'empty'}><ToolFrame id="tool" label={t.start} state={busy===t.working?'working':error?'error':done?'result':'idle'} error="processing">
 <label className="ss-drop pick" data-over={over?'':undefined} onDragOver={e=>{e.preventDefault();drag(true)}} onDragLeave={()=>drag(false)} onDrop={e=>{e.preventDefault();drag(false);reset(Array.from(e.dataTransfer.files))}}>
 <input ref={picker} type="file" multiple accept="image/png,image/jpeg,image/webp" aria-label={t.choose} data-tool-input="images" onChange={e=>{if(e.target.files?.length)reset(Array.from(e.target.files))}}/>
 <span className="choose"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"/></svg>{t.choose}</span><span>{files.length?`${files.length} ${t.selected}`:t.hint}</span></label>
 {limit&&<p role="alert">{t.limit}</p>}
 <Fields columns={3}>{keys.map(k=><Field key={k} label={t[k]}><input type="number" aria-label={t[k]} min={1} step={1} inputMode="numeric" data-tool-input={k} id={k} value={values[k]} onChange={e=>{reset(files);edit({...values,[k]:e.target.value})}}/>{invalid===k&&<span role="alert">{t.bad}</span>}</Field>)}</Fields>
 <PrimaryAction data-jtbd-action="compress" data-tool-primary="" aria-disabled={!busy&&(!files.length||!!invalid||limit)} onClick={start}>{busy?t.stop:files.length?t.start:t.choose}</PrimaryAction>
 {!!files.length&&<button className="quiet" onClick={()=>{if(picker.current)picker.current.value='';reset([])}}>{t.clear}</button>}
 {busy&&<div role="status">{busy} {Math.round(progress)}% {eta?`${eta} ${t.remaining}`:''}<progress aria-label={busy} max="100" value={progress}/></div>}
 {error&&<p role="alert">{error}</p>}
 {rows.length>0&&<div data-tool-output="" aria-label={t.results} role="region" className="checks">
 {done&&<div className="summary"><strong>{passed.length} {t.passed}, {rows.length-passed.length} {t.failed}</strong>{parts.map((part,i)=><button aria-label={`Download passing files as ZIP (${part.length})${parts.length>1?` ${i+1}/${parts.length}`:''}`} className="download" disabled={!!busy} key={i} onClick={()=>download(part,i)}>{t.zip}{parts.length>1?` ${i+1}/${parts.length}`:''}</button>)}</div>}
 {rows.map((r,i)=><article key={i}><div><b>{r.file.name}</b><p>{r.problem||r.name}</p></div>{r.before&&<Preview photo={r.before} title={t.before}/>}{r.after&&<Preview photo={r.after} title={t.after}/>}</article>)}
 </div>}
 </ToolFrame></div>
}
