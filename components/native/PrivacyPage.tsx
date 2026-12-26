import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline} from '../Layout'
import {support} from '@/lib/ui-strings'
import Inbox from './Inbox'
export default function PrivacyPage(p:NativeRouteProps){const c=p.content;return <><SiteHeader {...p}/><main id="main"><Section level={1} title={c.h1} lead={inline(c.heroText)}><nav className="idx">{c.sections.map(s=><a key={s.id} href={"#"+s.id}>{s.title}</a>)}</nav></Section><article>{c.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} band={i===0}><p>{inline(s.body)}</p>{s.items?.map(x=><p key={x.title}><strong>{x.title}</strong> {inline(x.body)}</p>)}</Section>)}</article><a className="go" href="/">{p.config.brandName}</a></main><SiteFooter {...p}/></>}
