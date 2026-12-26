import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,PlanCard} from '../Layout'
import {shellText as t} from '@/lib/ui-strings'
export default function PricingPage(p:NativeRouteProps){const c=p.content;return <><SiteHeader {...p}/><main id="main"><Section title={c.h1} level={1} lead={c.heroText}/>{c.sections.map(s=><Section key={s.id} id={s.id} title={s.title} lead={s.body}>{s.id==='plans'?<div className="prices">{s.items?.map((i,n)=><PlanCard key={n} name={i.title} price={['$0','$5','$4.17'][n]} period={t.month} terms={i.body} featured={n===1}/>)}</div>:s.items?.map(i=><p key={i.title}><strong>{i.title}</strong> {i.body}</p>)}</Section>)}<a href="/#tool" className="go">{c.ctas?.[0]?.label}</a></main><SiteFooter {...p}/></>}
