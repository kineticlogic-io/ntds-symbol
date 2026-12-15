const e={tacticalplot:{code:`import { useEffect, useState } from 'react'
import { useTheme } from '@kineticlogic/staresdk'
import { MapView } from '@kineticlogic/staresdk/map-view'
import { type StyleSpecification } from 'maplibre-gl'
import { NAVY, useSymbolStyle } from './navy'
import { PLOT_EXTENT, plotStyle } from './plot'

function TacticalPlot() {
  const symbolStyle = useSymbolStyle()
  const { theme } = useTheme()
  const [basemap, setBasemap] = useState<StyleSpecification | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const t = NAVY[theme]
    let live = true
    setBasemap(null)
    plotStyle(symbolStyle, {
      ocean: t['--color-bg-primary'] ?? '',
      land: t['--surface-layer-2'] ?? '',
      coast: t['--border-strong'] ?? '',
      ring: t['--color-glass-border'] ?? '',
      label: t['--color-text-secondary'] ?? '',
    }).then(
      (style) => { if (live) setBasemap(style) },
      (err: unknown) => {
        console.error('Could not draw the tactical plot', err)
        if (live) setFailed(true)
      },
    )
    return () => { live = false }
  }, [symbolStyle, theme])
  if (failed) return <p className="demo-status">The plot could not be drawn. Reload the page to try again.</p>
  if (!basemap) return <div className="plot-placeholder" />
  return (
    <MapView
      key={\`\${theme}-\${JSON.stringify(symbolStyle)}\`}
      aria-label="Tactical plot south of Crete drawn with ntds-symbol"
      points={[]}
      basemap={basemap}
      fitTo={{ coordinates: PLOT_EXTENT, key: 'plot', padding: 8 }}
      height={520}
    />
  )
}

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')
`,file:"docs/src/demos.tsx",lines:[23,59]},firstsymbol:{code:`import { useMemo } from 'react'
import { Symbol } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'

function FirstSymbol() {
  const style = useSymbolStyle()
  const symbol = useMemo(() => new Symbol('track:hostile:air', { size: 64, direction: 225, speed: 40, trackNumber: '4471', altitude: '12', ...style }), [style])
  const anchor = symbol.getAnchor()
  const size = symbol.getSize()
  return (
    <div className="row row--spread">
      <span className="stage-symbol">
        <span className="sym" dangerouslySetInnerHTML={{ __html: symbol.asSVG() }} />
        <span className="anchor" style={{ left: anchor.x, top: anchor.y }} title="getAnchor()" />
      </span>
      <dl className="facts">
        <dt>getAnchor()</dt><dd><code>{\`{ x: \${anchor.x.toFixed(1)}, y: \${anchor.y.toFixed(1)} }\`}</code></dd>
        <dt>getSize()</dt><dd><code>{\`{ width: \${size.width.toFixed(1)}, height: \${size.height.toFixed(1)} }\`}</code></dd>
        <dt>getMetadata().name</dt><dd>{symbol.getMetadata().name}</dd>
      </dl>
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[63,81]},icon:{code:`import { Button } from '@kineticlogic/staresdk'
import iconUrl from '../../assets/icon/ntds-symbol-128.png'
import { MonoIcon } from './MonoIcon'

function IconDemo() {
  return (
    <div className="row row--spread">
      <img src={iconUrl} width={96} height={96} alt="The ntds-symbol icon in colour" className="icon-img" />
      <Button variant="secondary" size="sm" icon={<MonoIcon />}>NTDS</Button>
      <Button variant="ghost" size="xs" icon={<MonoIcon />} aria-label="NTDS symbology" title="NTDS symbology" />
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[83,91]},identities:{code:`import { Fragment } from 'react'
import { Badge, DataTable, type DataTableColumn } from '@kineticlogic/staresdk'
import { DIMENSIONS, IDENTITIES, Symbol, findEntry, trackCode, type Dimension, type Identity } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'
import { useSelectSymbol } from './select'
import { placed } from './Sym'

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')

function SymbolButton({ code, size = 34, withId = false }: { code: string; size?: number; withId?: boolean }) {
  const select = useSelectSymbol()
  const style = useSymbolStyle()
  const entry = findEntry(code)
  const box = { w: size * 2.6, h: size * 1.8 }
  const svg = entry?.bearing
    ? new Symbol(code, { size, direction: 90, ...style }).asSVG()
    : \`<svg width="\${box.w}" height="\${box.h}" viewBox="0 0 \${box.w} \${box.h}" overflow="visible">\${placed(code, box.w / 2, box.h / 2, { size, ...style })}</svg>\`
  return (
    <button type="button" className="sym-button" id={withId ? code.replace(/:/g, '-') : undefined} onClick={() => select(code)} aria-label={\`\${entry?.name ?? code}: details\`}>
      <span className="sym sym-box" style={{ width: box.w, height: box.h }} dangerouslySetInnerHTML={{ __html: svg }} />
      <code>{code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function IdentityMatrix() {
  const columns: DataTableColumn<Identity>[] = [
    {
      key: 'identity', header: 'Identity', width: 200,
      render: (i) => <span className="identity">{label(i)}{findEntry(trackCode(i, 'air'))?.convention ? <Badge size="sm" color="warning">Convention</Badge> : null}</span>,
    },
    ...DIMENSIONS.map((d: Dimension): DataTableColumn<Identity> => ({
      key: d, header: label(d), align: 'center', render: (i) => <SymbolButton code={trackCode(i, d)} withId />,
    })),
  ]
  return <DataTable aria-label="Track symbols by identity and dimension" columns={columns} rows={[...IDENTITIES]} rowKey={(i) => i} />
}
`,file:"docs/src/demos.tsx",lines:[115,126]},colormodes:{code:`import { PALETTES, Symbol, type ColorMode } from '@kineticlogic/ntds-symbol'
import { NAVY } from './navy'

const MODES: ColorMode[] = ['light', 'medium', 'dark', 'mono']

const SWATCH_CODES = ['track:friend:surface', 'track:hostile:surface', 'track:neutral:surface', 'track:unknown:surface', 'point:reference']

function ColorModes() {
  return (
    <div className="modes">
      {MODES.map((mode) => (
        <div key={mode} className="mode" style={{ background: NAVY[mode === 'light' || mode === 'medium' ? 'dark' : 'light']['--color-bg-primary'] }}>
          <code>{\`colorMode: '\${mode}'\`}</code>
          <div className="row">
            {SWATCH_CODES.map((code) => (
              <span key={code} className="sym" title={\`\${code} \${Object.values(PALETTES[mode]).join(' ')}\`}
                dangerouslySetInnerHTML={{ __html: new Symbol(code, { size: 30, colorMode: mode }).asSVG() }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[131,147]},tracktypes:{code:`import { Fragment } from 'react'
import { CATALOG, Symbol, findEntry } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'
import { useSelectSymbol } from './select'
import { placed } from './Sym'

function SymbolButton({ code, size = 34, withId = false }: { code: string; size?: number; withId?: boolean }) {
  const select = useSelectSymbol()
  const style = useSymbolStyle()
  const entry = findEntry(code)
  const box = { w: size * 2.6, h: size * 1.8 }
  const svg = entry?.bearing
    ? new Symbol(code, { size, direction: 90, ...style }).asSVG()
    : \`<svg width="\${box.w}" height="\${box.h}" viewBox="0 0 \${box.w} \${box.h}" overflow="visible">\${placed(code, box.w / 2, box.h / 2, { size, ...style })}</svg>\`
  return (
    <button type="button" className="sym-button" id={withId ? code.replace(/:/g, '-') : undefined} onClick={() => select(code)} aria-label={\`\${entry?.name ?? code}: details\`}>
      <span className="sym sym-box" style={{ width: box.w, height: box.h }} dangerouslySetInnerHTML={{ __html: svg }} />
      <code>{code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ codes }: { codes: string[] }) {
  return <div className="sym-grid">{codes.map((code) => <SymbolButton key={code} code={code} size={36} withId />)}</div>
}

function TrackTypes() {
  return <SymbolGrid codes={CATALOG.filter((e) => /^track:(friend|hostile):[a-z]+:/.test(e.code)).map((e) => e.code)} />
}
`,file:"docs/src/demos.tsx",lines:[157,159]},points:{code:`import { Fragment } from 'react'
import { CATALOG, Symbol, findEntry, type Category } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'
import { useSelectSymbol } from './select'
import { placed } from './Sym'

function SymbolButton({ code, size = 34, withId = false }: { code: string; size?: number; withId?: boolean }) {
  const select = useSelectSymbol()
  const style = useSymbolStyle()
  const entry = findEntry(code)
  const box = { w: size * 2.6, h: size * 1.8 }
  const svg = entry?.bearing
    ? new Symbol(code, { size, direction: 90, ...style }).asSVG()
    : \`<svg width="\${box.w}" height="\${box.h}" viewBox="0 0 \${box.w} \${box.h}" overflow="visible">\${placed(code, box.w / 2, box.h / 2, { size, ...style })}</svg>\`
  return (
    <button type="button" className="sym-button" id={withId ? code.replace(/:/g, '-') : undefined} onClick={() => select(code)} aria-label={\`\${entry?.name ?? code}: details\`}>
      <span className="sym sym-box" style={{ width: box.w, height: box.h }} dangerouslySetInnerHTML={{ __html: svg }} />
      <code>{code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ codes }: { codes: string[] }) {
  return <div className="sym-grid">{codes.map((code) => <SymbolButton key={code} code={code} size={36} withId />)}</div>
}

const codesOf = (category: Category) => CATALOG.filter((e) => e.category === category).map((e) => e.code)

function Points() { return <SymbolGrid codes={codesOf('point')} /> }
`,file:"docs/src/demos.tsx",lines:[160,160]},esm:{code:`import { Fragment } from 'react'
import { CATALOG, Symbol, findEntry, type Category } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'
import { useSelectSymbol } from './select'
import { placed } from './Sym'

function SymbolButton({ code, size = 34, withId = false }: { code: string; size?: number; withId?: boolean }) {
  const select = useSelectSymbol()
  const style = useSymbolStyle()
  const entry = findEntry(code)
  const box = { w: size * 2.6, h: size * 1.8 }
  const svg = entry?.bearing
    ? new Symbol(code, { size, direction: 90, ...style }).asSVG()
    : \`<svg width="\${box.w}" height="\${box.h}" viewBox="0 0 \${box.w} \${box.h}" overflow="visible">\${placed(code, box.w / 2, box.h / 2, { size, ...style })}</svg>\`
  return (
    <button type="button" className="sym-button" id={withId ? code.replace(/:/g, '-') : undefined} onClick={() => select(code)} aria-label={\`\${entry?.name ?? code}: details\`}>
      <span className="sym sym-box" style={{ width: box.w, height: box.h }} dangerouslySetInnerHTML={{ __html: svg }} />
      <code>{code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ codes }: { codes: string[] }) {
  return <div className="sym-grid">{codes.map((code) => <SymbolButton key={code} code={code} size={36} withId />)}</div>
}

const codesOf = (category: Category) => CATALOG.filter((e) => e.category === category).map((e) => e.code)

function Esm() { return <SymbolGrid codes={codesOf('esm')} /> }
`,file:"docs/src/demos.tsx",lines:[161,161]},ew:{code:`import { Fragment } from 'react'
import { CATALOG, Symbol, findEntry, type Category } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'
import { useSelectSymbol } from './select'
import { placed } from './Sym'

function SymbolButton({ code, size = 34, withId = false }: { code: string; size?: number; withId?: boolean }) {
  const select = useSelectSymbol()
  const style = useSymbolStyle()
  const entry = findEntry(code)
  const box = { w: size * 2.6, h: size * 1.8 }
  const svg = entry?.bearing
    ? new Symbol(code, { size, direction: 90, ...style }).asSVG()
    : \`<svg width="\${box.w}" height="\${box.h}" viewBox="0 0 \${box.w} \${box.h}" overflow="visible">\${placed(code, box.w / 2, box.h / 2, { size, ...style })}</svg>\`
  return (
    <button type="button" className="sym-button" id={withId ? code.replace(/:/g, '-') : undefined} onClick={() => select(code)} aria-label={\`\${entry?.name ?? code}: details\`}>
      <span className="sym sym-box" style={{ width: box.w, height: box.h }} dangerouslySetInnerHTML={{ __html: svg }} />
      <code>{code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ codes }: { codes: string[] }) {
  return <div className="sym-grid">{codes.map((code) => <SymbolButton key={code} code={code} size={36} withId />)}</div>
}

const codesOf = (category: Category) => CATALOG.filter((e) => e.category === category).map((e) => e.code)

function ElectronicWarfare() { return <SymbolGrid codes={codesOf('ew')} /> }
`,file:"docs/src/demos.tsx",lines:[162,162]},acoustic:{code:`import { Fragment } from 'react'
import { CATALOG, Symbol, findEntry, type Category } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'
import { useSelectSymbol } from './select'
import { placed } from './Sym'

function SymbolButton({ code, size = 34, withId = false }: { code: string; size?: number; withId?: boolean }) {
  const select = useSelectSymbol()
  const style = useSymbolStyle()
  const entry = findEntry(code)
  const box = { w: size * 2.6, h: size * 1.8 }
  const svg = entry?.bearing
    ? new Symbol(code, { size, direction: 90, ...style }).asSVG()
    : \`<svg width="\${box.w}" height="\${box.h}" viewBox="0 0 \${box.w} \${box.h}" overflow="visible">\${placed(code, box.w / 2, box.h / 2, { size, ...style })}</svg>\`
  return (
    <button type="button" className="sym-button" id={withId ? code.replace(/:/g, '-') : undefined} onClick={() => select(code)} aria-label={\`\${entry?.name ?? code}: details\`}>
      <span className="sym sym-box" style={{ width: box.w, height: box.h }} dangerouslySetInnerHTML={{ __html: svg }} />
      <code>{code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ codes }: { codes: string[] }) {
  return <div className="sym-grid">{codes.map((code) => <SymbolButton key={code} code={code} size={36} withId />)}</div>
}

const codesOf = (category: Category) => CATALOG.filter((e) => e.category === category).map((e) => e.code)

function Acoustic() { return <SymbolGrid codes={codesOf('acoustic')} /> }
`,file:"docs/src/demos.tsx",lines:[163,163]},asw:{code:`import { Fragment } from 'react'
import { CATALOG, Symbol, findEntry, type Category } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'
import { useSelectSymbol } from './select'
import { placed } from './Sym'

function SymbolButton({ code, size = 34, withId = false }: { code: string; size?: number; withId?: boolean }) {
  const select = useSelectSymbol()
  const style = useSymbolStyle()
  const entry = findEntry(code)
  const box = { w: size * 2.6, h: size * 1.8 }
  const svg = entry?.bearing
    ? new Symbol(code, { size, direction: 90, ...style }).asSVG()
    : \`<svg width="\${box.w}" height="\${box.h}" viewBox="0 0 \${box.w} \${box.h}" overflow="visible">\${placed(code, box.w / 2, box.h / 2, { size, ...style })}</svg>\`
  return (
    <button type="button" className="sym-button" id={withId ? code.replace(/:/g, '-') : undefined} onClick={() => select(code)} aria-label={\`\${entry?.name ?? code}: details\`}>
      <span className="sym sym-box" style={{ width: box.w, height: box.h }} dangerouslySetInnerHTML={{ __html: svg }} />
      <code>{code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ codes }: { codes: string[] }) {
  return <div className="sym-grid">{codes.map((code) => <SymbolButton key={code} code={code} size={36} withId />)}</div>
}

const codesOf = (category: Category) => CATALOG.filter((e) => e.category === category).map((e) => e.code)

function Asw() { return <SymbolGrid codes={codesOf('asw')} /> }
`,file:"docs/src/demos.tsx",lines:[164,164]},plotting:{code:`import { Fragment } from 'react'
import { CATALOG, Symbol, findEntry, type Category } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'
import { useSelectSymbol } from './select'
import { placed } from './Sym'

function SymbolButton({ code, size = 34, withId = false }: { code: string; size?: number; withId?: boolean }) {
  const select = useSelectSymbol()
  const style = useSymbolStyle()
  const entry = findEntry(code)
  const box = { w: size * 2.6, h: size * 1.8 }
  const svg = entry?.bearing
    ? new Symbol(code, { size, direction: 90, ...style }).asSVG()
    : \`<svg width="\${box.w}" height="\${box.h}" viewBox="0 0 \${box.w} \${box.h}" overflow="visible">\${placed(code, box.w / 2, box.h / 2, { size, ...style })}</svg>\`
  return (
    <button type="button" className="sym-button" id={withId ? code.replace(/:/g, '-') : undefined} onClick={() => select(code)} aria-label={\`\${entry?.name ?? code}: details\`}>
      <span className="sym sym-box" style={{ width: box.w, height: box.h }} dangerouslySetInnerHTML={{ __html: svg }} />
      <code>{code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ codes }: { codes: string[] }) {
  return <div className="sym-grid">{codes.map((code) => <SymbolButton key={code} code={code} size={36} withId />)}</div>
}

const codesOf = (category: Category) => CATALOG.filter((e) => e.category === category).map((e) => e.code)

function PlottingMarks() { return <SymbolGrid codes={codesOf('plot')} /> }
`,file:"docs/src/demos.tsx",lines:[165,165]},formation:{code:`import { Fragment } from 'react'
import { CATALOG, Symbol, findEntry, type Category } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'
import { useSelectSymbol } from './select'
import { placed } from './Sym'

function SymbolButton({ code, size = 34, withId = false }: { code: string; size?: number; withId?: boolean }) {
  const select = useSelectSymbol()
  const style = useSymbolStyle()
  const entry = findEntry(code)
  const box = { w: size * 2.6, h: size * 1.8 }
  const svg = entry?.bearing
    ? new Symbol(code, { size, direction: 90, ...style }).asSVG()
    : \`<svg width="\${box.w}" height="\${box.h}" viewBox="0 0 \${box.w} \${box.h}" overflow="visible">\${placed(code, box.w / 2, box.h / 2, { size, ...style })}</svg>\`
  return (
    <button type="button" className="sym-button" id={withId ? code.replace(/:/g, '-') : undefined} onClick={() => select(code)} aria-label={\`\${entry?.name ?? code}: details\`}>
      <span className="sym sym-box" style={{ width: box.w, height: box.h }} dangerouslySetInnerHTML={{ __html: svg }} />
      <code>{code.split(':').map((part, i) => <Fragment key={i}>{i ? <>:<wbr /></> : null}{part}</Fragment>)}</code>
    </button>
  )
}

function SymbolGrid({ codes }: { codes: string[] }) {
  return <div className="sym-grid">{codes.map((code) => <SymbolButton key={code} code={code} size={36} withId />)}</div>
}

const codesOf = (category: Category) => CATALOG.filter((e) => e.category === category).map((e) => e.code)

function Formation() { return <SymbolGrid codes={codesOf('formation')} /> }
`,file:"docs/src/demos.tsx",lines:[166,166]},raidsize:{code:`import { type SymbolOptions } from '@kineticlogic/ntds-symbol'
import { Sym } from './Sym'

function Variants({ code, variants, size = 44 }: { code: string; variants: SymbolOptions[]; size?: number }) {
  return (
    <div className="row row--spread">
      {variants.map((o) => (
        <figure key={JSON.stringify(o)} className="variant">
          <Sym code={code} size={size} options={o} />
          <figcaption><code>{JSON.stringify(o).replace(/"/g, "'").replace(/,/g, ', ')}</code></figcaption>
        </figure>
      ))}
    </div>
  )
}

function RaidSize() {
  return <Variants code="track:hostile:air" variants={[{ raidSize: 'one' }, { raidSize: 'few' }, { raidSize: 'many' }]} />
}
`,file:"docs/src/demos.tsx",lines:[184,186]},engaged:{code:`import { Sym } from './Sym'

function Engaged() {
  return (
    <div className="row row--spread">
      {['track:friend:surface', 'track:hostile:surface', 'track:hostile:subsurface'].map((code) => (
        <figure key={code} className="variant"><Sym code={code} size={44} options={{ engaged: true }} /><figcaption><code>{code}</code></figcaption></figure>
      ))}
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[188,196]},speedleader:{code:`import { useState } from 'react'
import { Label, Slider } from '@kineticlogic/staresdk'
import { Sym } from './Sym'

function SpeedLeader() {
  const [direction, setDirection] = useState(60)
  const [speed, setSpeed] = useState(28)
  return (
    <div className="row row--spread">
      <div className="leader-stage"><Sym code="track:unknown:surface" size={44} options={{ direction, speed }} /></div>
      <div className="stack controls">
        <Label>Direction</Label>
        <Slider aria-label="Direction" min={0} max={355} step={5} value={direction} onChange={setDirection} formatValue={(v) => \`\${v}°\`} />
        <Label>Speed</Label>
        <Slider aria-label="Speed" min={0} max={60} value={speed} onChange={setSpeed} formatValue={(v) => \`\${v} kt\`} />
      </div>
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[198,212]},letters:{code:`import { type SymbolOptions } from '@kineticlogic/ntds-symbol'
import { Sym } from './Sym'

function Variants({ code, variants, size = 44 }: { code: string; variants: SymbolOptions[]; size?: number }) {
  return (
    <div className="row row--spread">
      {variants.map((o) => (
        <figure key={JSON.stringify(o)} className="variant">
          <Sym code={code} size={size} options={o} />
          <figcaption><code>{JSON.stringify(o).replace(/"/g, "'").replace(/,/g, ', ')}</code></figcaption>
        </figure>
      ))}
    </div>
  )
}

function LetterModifiers() {
  return <Variants code="track:unknown:air" variants={(['J', 'K', 'U', 'T', 'N', 'S'] as const).map((letter) => ({ letter }))} size={38} />
}
`,file:"docs/src/demos.tsx",lines:[214,216]},texttags:{code:`import { type SymbolOptions } from '@kineticlogic/ntds-symbol'
import { Sym } from './Sym'

function Variants({ code, variants, size = 44 }: { code: string; variants: SymbolOptions[]; size?: number }) {
  return (
    <div className="row row--spread">
      {variants.map((o) => (
        <figure key={JSON.stringify(o)} className="variant">
          <Sym code={code} size={size} options={o} />
          <figcaption><code>{JSON.stringify(o).replace(/"/g, "'").replace(/,/g, ', ')}</code></figcaption>
        </figure>
      ))}
    </div>
  )
}

function TextTags() {
  return <Variants code="track:friend:air" variants={[{ trackNumber: '7201', altitude: '25', iffMode2: '4123', iffMode3: '1200', text1: 'CAP 1', text2: 'FUEL 6.2' }]} size={48} />
}
`,file:"docs/src/demos.tsx",lines:[218,220]},designation:{code:`import { type SymbolOptions } from '@kineticlogic/ntds-symbol'
import { Sym } from './Sym'

function Variants({ code, variants, size = 44 }: { code: string; variants: SymbolOptions[]; size?: number }) {
  return (
    <div className="row row--spread">
      {variants.map((o) => (
        <figure key={JSON.stringify(o)} className="variant">
          <Sym code={code} size={size} options={o} />
          <figcaption><code>{JSON.stringify(o).replace(/"/g, "'").replace(/,/g, ', ')}</code></figcaption>
        </figure>
      ))}
    </div>
  )
}

function Designation() {
  return <Variants code="track:unknown:surface" variants={[{ designation: 'B', sizeEstimate: '1S' }, { designation: 'D', sizeEstimate: '3M' }]} />
}
`,file:"docs/src/demos.tsx",lines:[222,224]},outline:{code:`import { type SymbolOptions } from '@kineticlogic/ntds-symbol'
import { Sym } from './Sym'

function Variants({ code, variants, size = 44 }: { code: string; variants: SymbolOptions[]; size?: number }) {
  return (
    <div className="row row--spread">
      {variants.map((o) => (
        <figure key={JSON.stringify(o)} className="variant">
          <Sym code={code} size={size} options={o} />
          <figcaption><code>{JSON.stringify(o).replace(/"/g, "'").replace(/,/g, ', ')}</code></figcaption>
        </figure>
      ))}
    </div>
  )
}

function Outline() {
  return (
    <div className="row row--spread busy">
      <Variants code="track:hostile:air" variants={[{}, { outlineWidth: 2, outlineColor: '#06122A' }]} />
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[226,232]},trackhistory:{code:`import { trackHistory } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'
import { placed } from './Sym'

const HISTORIES = [
  { name: 'Hostile', code: 'track:hostile:air', options: { identity: 'hostile' as const } },
  { name: 'Friendly', code: 'track:friend:air', options: { identity: 'friend' as const } },
  { name: 'Hostile missile', code: 'track:hostile:air:missile', options: { identity: 'hostile' as const, missile: true } },
  { name: 'Estimated, then faded', code: 'track:unknown:surface', options: { identity: 'unknown' as const, estimated: true, fadedAt: 1 } },
]

function TrackHistory() {
  const style = useSymbolStyle()
  return (
    <div className="stack">
      {HISTORIES.map((h) => (
        <figure key={h.name} className="history">
          <span className="sym" role="img" aria-label={h.name}
            dangerouslySetInnerHTML={{ __html: \`<svg width="260" height="64" viewBox="0 0 260 64">\${trackHistory([[16, 32], [80, 32], [144, 32]], { ...h.options, ...style })}\${placed(h.code, 210, 32, { size: 28, ...style })}</svg>\` }} />
          <figcaption>{h.name}</figcaption>
        </figure>
      ))}
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[241,254]},historymarks:{code:`import { useMemo } from 'react'
import { HistoryMark, type HistoryMarkOptions } from '@kineticlogic/ntds-symbol'
import { useSymbolStyle } from './navy'

const MARKS: HistoryMarkOptions[] = [
  { identity: 'friend' },
  { identity: 'hostile' },
  { identity: 'hostile', missile: true, direction: 45 },
  { identity: 'unknown', faded: true },
  { identity: 'friend', faded: true },
]

function HistoryMarkImage({ options }: { options: HistoryMarkOptions }) {
  const { colorMode, color } = useSymbolStyle()
  const svg = useMemo(() => {
    const mark = new HistoryMark({ ...options, markSize: 8, ...(colorMode ? { colorMode } : {}), ...(color ? { color } : {}) })
    const k = 3
    const { width, height } = mark.getSize()
    const { x, y } = mark.getAnchor()
    const [w, h, ax, ay] = [width * k, height * k, x * k, y * k]
    return \`<svg width="\${w}" height="\${h}" viewBox="0 0 \${w} \${h}"><image href="\${mark.toDataURL()}" width="\${w}" height="\${h}"/>\`
      + \`<g stroke="currentColor" stroke-width="0.75" opacity="0.7"><line x1="\${ax - 6}" y1="\${ay}" x2="\${ax + 6}" y2="\${ay}"/><line x1="\${ax}" y1="\${ay - 6}" x2="\${ax}" y2="\${ay + 6}"/></g></svg>\`
  }, [options, colorMode, color])
  return <span className="sym" role="img" aria-label={JSON.stringify(options)} dangerouslySetInnerHTML={{ __html: svg }} />
}

function HistoryMarks() {
  return (
    <div className="row row--spread">
      {MARKS.map((o) => (
        <figure key={JSON.stringify(o)} className="variant">
          <HistoryMarkImage options={o} />
          <figcaption><code>{JSON.stringify(o).replace(/"/g, "'").replace(/,/g, ', ')}</code></figcaption>
        </figure>
      ))}
    </div>
  )
}
`,file:"docs/src/demos.tsx",lines:[279,290]},from2525:{code:`import { useState } from 'react'
import { Button, Input, Label } from '@kineticlogic/staresdk'
import { from2525 } from '@kineticlogic/ntds-symbol'
import { Sym } from './Sym'

const SIDC_EXAMPLES = ['SHAPWM----*****', 'SFSPCLCV--*****', '10033000001201000000', '10061500001101000000', 'SUGPUCI---*****']

function Conversions({ inputs, convert, labelText }: { inputs: string[]; convert: (input: string) => string | null; labelText: string }) {
  const [value, setValue] = useState(inputs[0] ?? '')
  const code = value.trim() ? convert(value.trim()) : null
  return (
    <div className="stack">
      <div className="row row--top">
        <div className="field grow">
          <Label htmlFor={\`convert-\${labelText}\`}>{labelText}</Label>
          <Input id={\`convert-\${labelText}\`} value={value} onChange={(e) => setValue(e.target.value)} />
        </div>
        <div className="convert-result">
          {code ? <><Sym code={code} size={40} /><code>{code}</code></> : <span className="muted">{value.trim() ? 'null: no NTDS frame for this one' : 'Type a code'}</span>}
        </div>
      </div>
      <div className="row">
        {inputs.map((i) => {
          const converted = convert(i)
          return <Button key={i} size="sm" variant="secondary" icon={converted ? <Sym code={converted} size={16} /> : undefined} onClick={() => setValue(i)}>{i}</Button>
        })}
      </div>
    </div>
  )
}

function From2525() { return <Conversions inputs={SIDC_EXAMPLES} convert={from2525} labelText="MIL-STD-2525 symbol code" /> }
`,file:"docs/src/demos.tsx",lines:[321,321]},fromcot:{code:`import { useState } from 'react'
import { Button, Input, Label } from '@kineticlogic/staresdk'
import { fromCot } from '@kineticlogic/ntds-symbol'
import { Sym } from './Sym'

const COT_EXAMPLES = ['a-h-A-M-F', 'a-f-S-C-L-C-V', 'a-u-U', 'a-n-S', 'a-f-G-U-C']

function Conversions({ inputs, convert, labelText }: { inputs: string[]; convert: (input: string) => string | null; labelText: string }) {
  const [value, setValue] = useState(inputs[0] ?? '')
  const code = value.trim() ? convert(value.trim()) : null
  return (
    <div className="stack">
      <div className="row row--top">
        <div className="field grow">
          <Label htmlFor={\`convert-\${labelText}\`}>{labelText}</Label>
          <Input id={\`convert-\${labelText}\`} value={value} onChange={(e) => setValue(e.target.value)} />
        </div>
        <div className="convert-result">
          {code ? <><Sym code={code} size={40} /><code>{code}</code></> : <span className="muted">{value.trim() ? 'null: no NTDS frame for this one' : 'Type a code'}</span>}
        </div>
      </div>
      <div className="row">
        {inputs.map((i) => {
          const converted = convert(i)
          return <Button key={i} size="sm" variant="secondary" icon={converted ? <Sym code={converted} size={16} /> : undefined} onClick={() => setValue(i)}>{i}</Button>
        })}
      </div>
    </div>
  )
}

function FromCot() { return <Conversions inputs={COT_EXAMPLES} convert={fromCot} labelText="Cursor on Target type" /> }
`,file:"docs/src/demos.tsx",lines:[322,322]},documents:{code:`import { DataTable, type DataTableColumn } from '@kineticlogic/staresdk'
import { SOURCES } from '@kineticlogic/ntds-symbol'

type Source = (typeof SOURCES)[keyof typeof SOURCES]

function Documents() {
  const columns: DataTableColumn<Source>[] = [
    { key: 'number', header: 'Document', width: 170, render: (s) => <code>{s.number}</code> },
    { key: 'title', header: 'Title', render: (s) => <span><b>{s.title}</b><br /><span className="muted">{s.publisher}, {s.date}</span></span> },
    { key: 'distribution', header: 'Distribution', width: 200, render: (s) => <span className="muted">{s.distribution}</span> },
    { key: 'note', header: 'Supplies', render: (s) => <span className="muted">{s.note}</span> },
  ]
  return <DataTable aria-label="Source documents" columns={columns} rows={Object.values(SOURCES)} rowKey={(s) => s.number} />
}
`,file:"docs/src/demos.tsx",lines:[328,336]},conventions:{code:`import { DataTable, type DataTableColumn } from '@kineticlogic/staresdk'
import { CATALOG, type CatalogEntry } from '@kineticlogic/ntds-symbol'
import { useSelectSymbol } from './select'
import { Sym } from './Sym'

function Conventions() {
  const select = useSelectSymbol()
  const columns: DataTableColumn<CatalogEntry>[] = [
    { key: 'symbol', header: 'Symbol', width: 80, align: 'center', render: (e) => <Sym code={e.code} size={26} /> },
    { key: 'code', header: 'Code', width: 240, render: (e) => <code>{e.code}</code>, sortValue: (e) => e.code },
    { key: 'convention', header: 'Convention', render: (e) => <span className="muted">{e.convention}</span> },
  ]
  return <DataTable aria-label="Library conventions" columns={columns} rows={CATALOG.filter((e) => e.convention)} rowKey={(e) => e.code} onRowClick={(e) => select(e.code)} maxHeight="60vh" />
}
`,file:"docs/src/demos.tsx",lines:[338,346]}};export{e as default};
