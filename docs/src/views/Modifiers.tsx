/** Modifiers and track history, each with its example and its source. */

import { useMemo } from 'react'
import { CollapsiblePanel, DataTable, type DataTableColumn } from '@kineticlogic/staresdk'
import { trackHistory, type SymbolOptions, type TrackHistoryOptions } from '../../../src/index'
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
    </>
  )
}
