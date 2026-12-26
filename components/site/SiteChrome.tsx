'use client'
import {usePathname} from 'next/navigation'
import {Header,Footer} from '../Layout'
import type {NativeRouteProps} from '../native/registry'
import {shellText as t} from '@/lib/ui-strings'
type Props=Pick<NativeRouteProps,'route'|'config'>
export function SiteHeader({config,currentPath}:Pick<Props,"config"> & {route?: Props["route"]; currentPath?: string}){const path=usePathname() || currentPath;return <><a className="skip" href="#main">{t.skip}</a><Header menuLabel={t.menu} brand={<a href="/" className="brand">{config.brandLogo&&<img width="40" height="40" alt="" src={config.brandLogo}/>}{config.brandName}</a>} links={config.nav.map(l=><a key={l.href} href={l.href} aria-current={path?.replace(/\/$/,"")===l.href.replace(/\/$/,"")?'page':undefined}>{l.label}</a>)}/> </>}
export function SiteFooter({config}:Pick<Props,'config'>){return <Footer smallprint={config.footerNote}>{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</Footer>}
