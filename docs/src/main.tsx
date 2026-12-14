// Mounts a guide page's live parts. One React root holds the providers (theme, toasts, dock, the
// Navy colours and the symbol style), and each example renders through a portal into its
// `[data-demo]` slot in the static page, so the page reads fine before the script runs. Adapted
// from stareSDK's guide.
import '@kineticlogic/staresdk/styles.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import '@fontsource/montserrat/400.css'
import '@fontsource/montserrat/500.css'
import '@fontsource/montserrat/600.css'
import '@fontsource/montserrat/700.css'
import '@fontsource/oswald/500.css'
import './site.css'
import { StrictMode, Suspense, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { TbList, TbMoon, TbSun } from 'react-icons/tb'
import { setWorkerUrl } from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { Button, DockProvider, SegmentedControl, SideNav, ThemeProvider, ToastProvider, useTheme } from '@kineticlogic/staresdk'
import sections from 'virtual:guide-search'
import { DEMOS } from './demos'
import { Detail } from './Detail'
import { ExampleBoundary } from './boundary'
import { Example } from './example'
import { applyNavy, symbolStyle, SymbolStyleContext, type SymbolView } from './navy'
import { Search } from './search'
import { SelectSymbolContext } from './select'

setWorkerUrl(maplibreWorkerUrl)

const INITIAL_TITLE = document.title

/** Follows the system setting until the reader picks a theme, and keeps the Navy colours applied. */
function ThemeSwitch() {
  const { theme, setTheme, commitTheme } = useTheme()
  useEffect(() => {
    let stored: string | null = null
    try { stored = localStorage.getItem('theme') } catch { /* private mode */ }
    if (stored === 'dark' || stored === 'light') return
    const query = matchMedia('(prefers-color-scheme: light)')
    const follow = () => setTheme(query.matches ? 'light' : 'dark')
    follow()
    query.addEventListener('change', follow)
    return () => query.removeEventListener('change', follow)
  }, [setTheme])
  useEffect(() => applyNavy(theme), [theme])
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <Button variant="ghost" size="xs" icon={theme === 'dark' ? <TbSun /> : <TbMoon />}
      aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`} onClick={() => commitTheme(next)} />
  )
}

/** Shows the contents rail on narrow screens, where it is collapsed by default. */
function RailToggle() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const rail = document.getElementById('guide-rail')
    if (!rail) return
    rail.dataset.open = String(open)
    const close = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('.toc-link')) setOpen(false)
    }
    rail.addEventListener('click', close)
    return () => rail.removeEventListener('click', close)
  }, [open])
  return (
    <Button variant="ghost" size="xs" icon={<TbList />} active={open} aria-label="Contents" title="Contents"
      aria-expanded={open} aria-controls="guide-rail" onClick={() => setOpen(o => !o)} />
  )
}

/** Marks the contents entry for the section being read. */
function useScrollSpy() {
  useEffect(() => {
    const links = new Map<string, HTMLAnchorElement>()
    document.querySelectorAll<HTMLAnchorElement>('.toc-link--sub').forEach(a => links.set(a.hash.slice(1), a))
    const headings = [...document.querySelectorAll<HTMLElement>('.guide-heading')]
    let current: HTMLAnchorElement | undefined
    const update = () => {
      let active = headings[0]
      for (const h of headings) {
        if (h.getBoundingClientRect().top - 90 <= 0) active = h
        else break
      }
      const link = active && links.get(active.id)
      if (link === current) return
      current?.removeAttribute('aria-current')
      link?.setAttribute('aria-current', 'true')
      current = link
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
}

/** The old reference was one page with hash tabs (`#tracks`, `#playground`): those links open the new page. */
function oldTabLink(): string | undefined {
  const id = decodeURIComponent(location.hash.slice(1))
  if (!id || document.getElementById(id)) return undefined
  const old: Record<string, string> = { overview: 'index.html', tracks: 'tracks.html', symbols: 'tracks.html', modifiers: 'modifiers-and-history.html', playground: 'playground.html', sources: 'sources-and-conventions.html' }
  if (old[id]) return `./${old[id]}`
  const section = sections.find(s => s.id === id)
  return section && `./${section.page}#${section.id}`
}

/** The page's symbol to open from a `#track-hostile-air` link, once the examples are in. */
function useHashTarget() {
  useEffect(() => {
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!target) return
    requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'center' })
      if (target.classList.contains('sym-button')) target.focus({ preventScroll: true })
    })
  }, [])
}

function Guide() {
  const { theme } = useTheme()
  const [view, setView] = useState<SymbolView>('colour')
  const [selected, setSelected] = useState<string | null>(null)
  const style = useMemo(() => symbolStyle(view, theme), [view, theme])
  const close = useCallback(() => setSelected(null), [])
  useScrollSpy()
  useHashTarget()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [close])
  // PageHeader sets document.title; the guide keeps its own.
  useEffect(() => {
    document.title = INITIAL_TITLE
  })
  const slots = [...document.querySelectorAll<HTMLElement>('[data-demo]')]
  const portals: ReactNode[] = []
  for (const slot of slots) {
    const name = slot.dataset.demo as string
    const Demo = DEMOS[name]
    if (!Demo) {
      console.warn(`No example named "${name}"`)
      continue
    }
    const content = slot.classList.contains('example') ? <Example name={name} Demo={Demo} /> : <Suspense fallback={null}><Demo /></Suspense>
    portals.push(createPortal(<ExampleBoundary name={name}>{content}</ExampleBoundary>, slot, name))
  }
  const menu = document.getElementById('header-menu')
  const search = document.getElementById('header-search')
  const viewSlot = document.getElementById('header-view')
  const actions = document.getElementById('header-actions')
  return (
    <SymbolStyleContext.Provider value={style}>
      <SelectSymbolContext.Provider value={setSelected}>
        {menu && createPortal(<RailToggle />, menu)}
        {search && createPortal(<Search />, search)}
        {viewSlot && createPortal(
          <SegmentedControl<SymbolView> size="sm" aria-label="Symbol colours" value={view} onChange={setView}
            options={[{ value: 'colour', label: 'Colour' }, { value: 'mono', label: 'Mono' }]} />, viewSlot)}
        {actions && createPortal(<ThemeSwitch />, actions)}
        {portals}
        <SideNav open={selected !== null} side="right" ariaLabel="Symbol detail" storageKey="ntds-detail-width" dockRegister={false}>
          {selected ? <Detail code={selected} onClose={close} /> : null}
        </SideNav>
      </SelectSymbolContext.Provider>
    </SymbolStyleContext.Provider>
  )
}

const elsewhere = oldTabLink()
if (elsewhere) location.replace(elsewhere)

const host = document.createElement('div')
document.body.appendChild(host)
createRoot(host).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <DockProvider>
          <Guide />
        </DockProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
)
