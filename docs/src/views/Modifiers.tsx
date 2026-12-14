/** Modifiers, track history and history marks, each with its example and its source. */

import { useMemo } from 'react'
import { CollapsiblePanel, DataTable, type DataTableColumn } from '@kineticlogic/staresdk'
import { HistoryMark, trackHistory, type HistoryMarkOptions, type SymbolOptions, type TrackHistoryOptions } from '../../../src/index'
import { useSymbolStyle } from '../navy'
import { Sym, placed } from '../Sym'

interface Demo { name: string; code: string; options: SymbolOptions; source: string }

const DEMOS: Demo[] = [
  { name: 'Raid size: one', code: 'track:hostile:air', options: { raidSize: 'one' }, source: 'NAVEDTRA 14308A Figure 10-5, p. 10-11' },
  { name: 'Raid size: few', code: 'track:hostile:air', options: { raidSize: 'few' }, source: 'NAVEDTRA 14308A Figure 10-5, p. 10-11' },
  { name: 'Raid size: many', code: 'track:hostile:air', options: { raidSize: 'many' }, source: 'NAVEDTRA 14308A Figure 10-5, p. 10-11' },
  { name: 'Friendly surface engaged', code: 'track:friend:surface', options: { engaged: true }, source: 'NAVEDTRA 14308A Figure 10-5, p. 10-11' },
  { name: 'Hostile surface engaged', code: 'track:hostile:surface', options: { engaged: true }, source: 'NAVEDTRA 14308A Figures 10-3 and 10-5' },
  { name: 'Hostile subsurface engaged', code: 'track:hostile:subsurface', options: { engaged: true }, source: 'NAVEDTRA 14308A Figure 10-5, p. 10-11' },
  { name: 'Designation and size estimate', code: 'track:unknown:surface', options: { designation: 'B', sizeEstimate: '1S' }, source: 'NAVEDTRA 14308A §10.3.2.2' },
  { name: 'Speed leader', code: 'track:unknown:surface', options: { direction: 60, speed: 28 }, source: 'NSWCDD/TR-07/120 §5.10; length per knot is a library convention' },
  { name: 'Letter modifier', code: 'track:unknown:air', options: { letter: 'T' }, source: 'NSWCDD/TR-07/120 §5.8; placement is a library convention' },
  { name: 'Text tags', code: 'track:friend:air', options: { trackNumber: '7201', altitude: '25', iffMode2: '4123', iffMode3: '1200', text1: 'CAP 1' }, source: 'NSWCDD/TR-07/120 §5.12; placement is a library convention' },
  { name: 'Outline for busy maps', code: 'track:hostile:air', options: { outlineWidth: 2, outlineColor: '#06122A' }, source: 'Library option' },
]

const DEMO_COLUMNS: DataTableColumn<Demo>[] = [
  { key: 'example', header: 'Example', width: 200, align: 'center', render: (d) => <Sym code={d.code} size={36} options={d.options} label={d.name} /> },
  { key: 'name', header: 'Modifier', render: (d) => d.name },
  { key: 'options', header: 'Options', render: (d) => <code>{JSON.stringify(d.options)}</code> },
  { key: 'source', header: 'Source', render: (d) => <span className="supporting">{d.source}</span> },
]

interface History { name: string; code: string; options: Omit<TrackHistoryOptions, 'colorMode' | 'color'> }

const HISTORIES: History[] = [
  { name: 'Hostile position', code: 'track:hostile:air', options: { identity: 'hostile' } },
  { name: 'Unknown position', code: 'track:unknown:air', options: { identity: 'unknown' } },
  { name: 'Friendly position', code: 'track:friend:air', options: { identity: 'friend' } },
  { name: 'Hostile missile position', code: 'track:hostile:air:missile', options: { identity: 'hostile', missile: true } },
  { name: 'Estimated, then faded', code: 'track:unknown:surface', options: { identity: 'unknown', estimated: true, fadedAt: 1 } },
]

function HistoryExample({ h }: { h: History }) {
  const style = useSymbolStyle()
  const svg = useMemo(() => `<svg width="220" height="60" viewBox="0 0 220 60">${trackHistory([[14, 30], [70, 30], [126, 30]], { ...h.options, ...style })}${placed(h.code, 180, 30, { size: 26, ...style })}</svg>`, [h, style])
  return <span className="sym" role="img" aria-label={h.name} dangerouslySetInnerHTML={{ __html: svg }} />
}

const HISTORY_COLUMNS: DataTableColumn<History>[] = [
  { key: 'example', header: 'Example', width: 260, align: 'center', render: (h) => <HistoryExample h={h} /> },
  { key: 'name', header: 'Plot', render: (h) => h.name },
  { key: 'options', header: 'Options', render: (h) => <code>{JSON.stringify(h.options)}</code> },
  { key: 'source', header: 'Source', render: () => <span className="supporting">NAVEDTRA 14308A Figure 10-5, p. 10-12</span> },
]

interface Mark { name: string; options: Omit<HistoryMarkOptions, 'colorMode' | 'color'> }

const MARKS: Mark[] = [
  { name: 'Friendly position', options: { identity: 'friend', markSize: 8 } },
  { name: 'Hostile or unknown position', options: { identity: 'hostile', markSize: 8 } },
  { name: 'Hostile missile position', options: { identity: 'hostile', missile: true, direction: 45, markSize: 8 } },
  { name: 'Faded position', options: { identity: 'unknown', faded: true, markSize: 8 } },
  { name: 'Faded friendly position', options: { identity: 'friend', faded: true, markSize: 8 } },
]

const pick = ({ colorMode, color }: SymbolOptions) => ({ ...(colorMode ? { colorMode } : {}), ...(color ? { color } : {}) })

/** The mark with a crosshair at its anchor, so the reader can see where it is plotted. */
function MarkExample({ m }: { m: Mark }) {
  const style = useSymbolStyle()
  const svg = useMemo(() => {
    const mark = new HistoryMark({ ...m.options, ...pick(style) })
    const { width, height } = mark.getSize()
    const { x, y } = mark.getAnchor()
    const k = 3
    const hair = `<g stroke="currentColor" stroke-width="0.5" opacity="0.6"><line x1="${x * k - 6}" y1="${y * k}" x2="${x * k + 6}" y2="${y * k}"/><line x1="${x * k}" y1="${y * k - 6}" x2="${x * k}" y2="${y * k + 6}"/></g>`
    return `<svg width="${width * k}" height="${height * k}" viewBox="0 0 ${width * k} ${height * k}"><image href="${mark.toDataURL()}" width="${width * k}" height="${height * k}"/>${hair}</svg>`
  }, [m, style])
  return <span className="sym" role="img" aria-label={m.name} dangerouslySetInnerHTML={{ __html: svg }} />
}

const MARK_COLUMNS: DataTableColumn<Mark>[] = [
  { key: 'example', header: 'Example', width: 160, align: 'center', render: (m) => <MarkExample m={m} /> },
  { key: 'name', header: 'Mark', render: (m) => m.name },
  { key: 'options', header: 'Options', render: (m) => <code>{JSON.stringify(m.options)}</code> },
  { key: 'source', header: 'Source', render: () => <span className="supporting">NAVEDTRA 14308A Figure 10-5, p. 10-12</span> },
]

export function Modifiers() {
  return (
    <>
      <CollapsiblePanel title="Modifiers" badge={String(DEMOS.length)} persistKey="ntds-panel-modifiers">
        <div className="panel-body"><p className="supporting">Raid size, engaged and designation come from the manual. The Dahlgren guide names the letter modifiers, text tags and speed leaders but does not fix where each sits; that placement is the library's own.</p></div>
        <DataTable aria-label="Modifiers" columns={DEMO_COLUMNS} rows={DEMOS} rowKey={(d) => d.name} density="comfortable" />
      </CollapsiblePanel>
      <CollapsiblePanel title="Track history" badge={String(HISTORIES.length)} persistKey="ntds-panel-history">
        <div className="panel-body"><p className="supporting"><code>trackHistory(points, options)</code> returns an SVG group in your own coordinates, oldest point first. Draw the current symbol at the newest point.</p></div>
        <DataTable aria-label="Track history" columns={HISTORY_COLUMNS} rows={HISTORIES} rowKey={(h) => h.name} density="comfortable" />
      </CollapsiblePanel>
      <CollapsiblePanel title="History marks" badge={String(MARKS.length)} persistKey="ntds-panel-history-marks">
        <div className="panel-body"><p className="supporting"><code>new HistoryMark(options)</code> draws the mark for one position as its own image, for map icon layers that draw the joining line themselves. The crosshair is <code>getAnchor()</code>: the plotted position, or a missile arrow's tip. Shown at three times size.</p></div>
        <DataTable aria-label="History marks" columns={MARK_COLUMNS} rows={MARKS} rowKey={(m) => m.name} density="comfortable" />
      </CollapsiblePanel>
    </>
  )
}
