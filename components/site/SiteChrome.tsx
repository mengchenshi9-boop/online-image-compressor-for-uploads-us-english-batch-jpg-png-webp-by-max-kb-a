import {Header,Footer} from '../Layout'
import {AccountArea} from '../AccountArea'
import type {NativeRouteProps} from '../native/registry'
import {shellText as t} from '@/lib/ui-strings'
type Props=Pick<NativeRouteProps,'route'|'config'>
export function SiteHeader({config,route}:Props){return <><a className="skip" href="#main">{t.skip}</a><Header menuLabel={t.menu} brand={<a href="/" className="brand">{config.brandLogo&&<img width="40" height="40" alt="" src={config.brandLogo}/>}{config.brandName}</a>} actions={<AccountArea/>} links={config.nav.map(l=><a key={l.href} href={l.href} aria-current={route.path===l.href?'page':undefined}>{l.label}</a>)}/> </>}
export function SiteFooter({config}:Pick<Props,'config'>){return <Footer smallprint={config.footerNote}>{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</Footer>}
