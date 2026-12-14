/**
 * The symbol reference, laid out by stareSDK's design contract: one PageHeader, a Tabs bar that the
 * URL hash owns, stacked CollapsiblePanels, and the selected symbol in a right SideNav.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { TbBrandGithub, TbMoon, TbSun } from 'react-icons/tb'
import { Badge, Button, PageHeader, SegmentedControl, SideNav, Tabs, useTheme } from '@kineticlogic/staresdk'
import { version } from '../../src/index'
import { applyNavy, symbolStyle, SymbolStyleContext, type SymbolView } from './navy'
import { Detail } from './Detail'
import { MonoIcon } from './MonoIcon'
import { Overview } from './views/Overview'
import { Tracks } from './views/Tracks'
import { Symbols } from './views/Symbols'
import { Modifiers } from './views/Modifiers'
import { Playground } from './views/Playground'
import { Sources } from './views/Sources'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'tracks', label: 'Tracks' },
  { id: 'symbols', label: 'Symbols' },
  { id: 'modifiers', label: 'Modifiers' },
  { id: 'playground', label: 'Playground' },
  { id: 'sources', label: 'Sources' },
]

const tabFromHash = () => {
  const id = location.hash.slice(1)
  return TABS.some((t) => t.id === id) ? id : 'overview'
}

function useHashTab(): [string, (id: string) => void] {
  const [tab, setTab] = useState(tabFromHash)
  useEffect(() => {
    const onHash = () => setTab(tabFromHash())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  return [tab, (id) => { location.hash = id }]
}

/** Follows the system setting until the reader picks a theme, as stareSDK's own guide does. */
function useNavyTheme() {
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
  return { theme, toggle: () => commitTheme(theme === 'dark' ? 'light' : 'dark') }
}

function HeaderActions({ view, setView }: { view: SymbolView; setView: (v: SymbolView) => void }) {
  const { theme, toggle } = useNavyTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <div className="header-actions">
      <Badge size="sm">v{version}</Badge>
      <SegmentedControl<SymbolView> size="sm" aria-label="Symbol colours" value={view} onChange={setView}
        options={[{ value: 'colour', label: 'Colour' }, { value: 'mono', label: 'Mono' }]} />
      <Button variant="ghost" size="xs" icon={<TbBrandGithub />} aria-label="Source on GitHub" title="Source on GitHub"
        onClick={() => window.open('https://github.com/kineticlogic-io/ntds-symbol', '_blank', 'noopener')} />
      <Button variant="ghost" size="xs" icon={theme === 'dark' ? <TbSun /> : <TbMoon />} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`} onClick={toggle} />
    </div>
  )
}

export function App() {
  const { theme } = useTheme()
  const [tab, setTab] = useHashTab()
  const [view, setView] = useState<SymbolView>('colour')
  const [selected, setSelected] = useState<string | null>(null)
  const [playCode, setPlayCode] = useState('track:hostile:air')
  const style = useMemo(() => symbolStyle(view, theme), [view, theme])
  const close = useCallback(() => setSelected(null), [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [close])
  const tryIt = (code: string) => { setPlayCode(code); setSelected(null); setTab('playground') }
  return (
    <SymbolStyleContext.Provider value={style}>
      <div className="page">
        <PageHeader title="ntds-symbol" appName="ntds-symbol" leading={<span className="brand"><MonoIcon /></span>} actions={<HeaderActions view={view} setView={setView} />} />
        <Tabs variant="bar" aria-label="Reference sections" tabs={TABS} value={tab} onChange={setTab} />
        <main className="page-main">
          <div className="stack">
            {tab === 'overview' && <Overview />}
            {tab === 'tracks' && <Tracks onSelect={setSelected} selected={selected} />}
            {tab === 'symbols' && <Symbols onSelect={setSelected} selected={selected} />}
            {tab === 'modifiers' && <Modifiers />}
            {tab === 'playground' && <Playground code={playCode} setCode={setPlayCode} />}
            {tab === 'sources' && <Sources onSelect={setSelected} />}
          </div>
          <footer className="footer">MIT licence. © 2026 kineticlogic.io. Built from public-release sources; not affiliated with or endorsed by the U.S. Navy or the Department of Defense.</footer>
        </main>
        <SideNav open={selected !== null} side="right" ariaLabel="Symbol detail" storageKey="ntds-detail-width">
          {selected ? <Detail code={selected} onClose={close} onTry={tryIt} /> : null}
        </SideNav>
      </div>
    </SymbolStyleContext.Provider>
  )
}
