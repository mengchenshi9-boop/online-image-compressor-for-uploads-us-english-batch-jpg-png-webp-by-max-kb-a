'use client'
import {useState,useRef} from 'react'
import type {support} from '@/lib/ui-strings'
export default function Inbox({t}:{t:typeof support}){
const [s,set]=useState(''),[ready,enable]=useState(false),id=useRef('')
return <form className="inbox" data-shipsite-contact onInput={e=>{id.current='';enable(e.currentTarget.checkValidity());set('')}} onSubmit={async e=>{e.preventDefault();const f=e.currentTarget;set(t.wait);try{id.current ||= crypto.randomUUID();const r=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(f)),request_id:id.current})});if(!r.ok||!(await r.json()).ok)throw Error();set(t.ok);f.reset();enable(false)}catch{set(t.error)}}}><label>{t.email}<input name="email" type="email" required maxLength={254}/></label><label>{t.message}<textarea name="message" required maxLength={4000} rows={5}/></label><p>{t.keep}</p><button disabled={!ready||s===t.wait}>{s===t.wait?s:t.send}</button><p role="status" aria-live="polite" data-shipsite-status>{s}</p></form>}
