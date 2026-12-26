import {inline} from "../Layout"
import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Section} from '../Layout'
import {batchText} from '@/lib/ui-strings'
import Batch from './Batch'
export default function HomePage(p:NativeRouteProps){const c=p.content;return <><SiteHeader {...p}/><main id="main"><HeroTool title={c.h1} intro={c.heroText}><Batch t={batchText}/></HeroTool>{c.sections.map(s=><Section key={s.id} id={s.id==='tool'?'instructions':s.id} title={s.title}><p>{inline(s.body)}</p>{s.items?.map(i=><p key={i.title}><strong>{i.title}</strong> {inline(i.body)}</p>)}</Section>)}<a href="#tool" className="go">{c.ctas?.[0]?.label}</a></main><SiteFooter {...p}/></>}
