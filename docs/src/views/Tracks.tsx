/** Tracks: the identity by dimension matrix, and the track types the manual defines. */

import { Badge, CollapsiblePanel, DataTable, type DataTableColumn } from '@kineticlogic/staresdk'
import { CATALOG, DIMENSIONS, IDENTITIES, SOURCES, findEntry, trackCode, type CatalogEntry, type Dimension, type Identity } from '../../../src/index'
import { Sym } from '../Sym'

type Select = (code: string) => void

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')

function SymButton({ code, onSelect }: { code: string; onSelect: Select }) {
  return (
    <button type="button" className="sym-button" aria-label={`Show ${code}`} onClick={(e) => { e.stopPropagation(); onSelect(code) }}>
      <Sym code={code} size={34} />
      <code>{code}</code>
    </button>
  )
}

function matrixColumns(onSelect: Select): DataTableColumn<Identity>[] {
  const dimension = (d: Dimension): DataTableColumn<Identity> => ({
    key: d, header: label(d), align: 'center', render: (i) => <SymButton code={trackCode(i, d)} onSelect={onSelect} />,
  })
  return [
    {
      key: 'identity', header: 'Identity', width: 200,
      render: (i) => (
        <span className="identity">{label(i)}{findEntry(trackCode(i, 'air'))?.convention ? <Badge size="sm" color="warning">Convention</Badge> : null}</span>
      ),
    },
    ...DIMENSIONS.map(dimension),
  ]
}

const sourceText = (e: CatalogEntry) => e.sources.map((c) => `${SOURCES[c.source].number} ${c.ref}`).join('; ')

function typeColumns(): DataTableColumn<CatalogEntry>[] {
  return [
    { key: 'symbol', header: 'Symbol', width: 90, align: 'center', render: (e) => <Sym code={e.code} size={34} /> },
    { key: 'name', header: 'Name', render: (e) => e.name, sortValue: (e) => e.name },
    { key: 'code', header: 'Code', render: (e) => <code>{e.code}</code>, sortValue: (e) => e.code },
    { key: 'source', header: 'Source', render: (e) => <span className="supporting">{sourceText(e)}</span> },
  ]
}

const TYPES = CATALOG.filter((e) => /^track:(friend|hostile):[a-z]+:/.test(e.code))

export function Tracks({ onSelect, selected }: { onSelect: Select; selected: string | null }) {
  return (
    <>
      <CollapsiblePanel title="Identities and dimensions" badge={String(IDENTITIES.length * DIMENSIONS.length)} persistKey="ntds-panel-matrix">
        <div className="panel-body"><p className="supporting">A circle for friendly, a diamond for hostile, a box for unknown. The upper half is air, the whole shape surface, the lower half subsurface (NAVEDTRA 14308A §10.3.6). The public sources stop at those three identities; the other six use the nearest frame and are labelled as a convention.</p></div>
        <DataTable aria-label="Track symbols by identity and dimension" columns={matrixColumns(onSelect)} rows={[...IDENTITIES]} rowKey={(i) => i} />
      </CollapsiblePanel>
      <CollapsiblePanel title="Track types" badge={String(TYPES.length)} persistKey="ntds-panel-types">
        <DataTable aria-label="Track types" columns={typeColumns()} rows={TYPES} rowKey={(e) => e.code} onRowClick={(e) => onSelect(e.code)} selectedKey={selected} density="comfortable" />
      </CollapsiblePanel>
    </>
  )
}
