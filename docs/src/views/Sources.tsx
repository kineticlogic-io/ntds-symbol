/** Sources: the public documents, the library's own conventions, and what is deliberately left out. */

import { CollapsiblePanel, DataTable, type DataTableColumn } from '@kineticlogic/staresdk'
import { CATALOG, SOURCES, type CatalogEntry } from '../../../src/index'
import { Sym } from '../Sym'

type Source = (typeof SOURCES)[keyof typeof SOURCES]

const DOC_COLUMNS: DataTableColumn<Source>[] = [
  { key: 'number', header: 'Document', width: 170, render: (s) => <code>{s.number}</code> },
  { key: 'title', header: 'Title', render: (s) => <span><b>{s.title}</b><br /><span className="supporting">{s.publisher}, {s.date}</span></span> },
  { key: 'distribution', header: 'Distribution', width: 220, render: (s) => <span className="supporting">{s.distribution}</span> },
  { key: 'note', header: 'Supplies', render: (s) => <span className="supporting">{s.note}</span> },
]

const CONVENTIONS = CATALOG.filter((e) => e.convention)

const CONVENTION_COLUMNS: DataTableColumn<CatalogEntry>[] = [
  { key: 'symbol', header: 'Symbol', width: 90, align: 'center', render: (e) => <Sym code={e.code} size={28} /> },
  { key: 'code', header: 'Code', width: 260, render: (e) => <code>{e.code}</code>, sortValue: (e) => e.code },
  { key: 'convention', header: 'Convention', render: (e) => <span className="supporting">{e.convention}</span> },
]

export function Sources({ onSelect }: { onSelect: (code: string) => void }) {
  return (
    <>
      <CollapsiblePanel title="Documents" badge={String(Object.keys(SOURCES).length)} persistKey="ntds-panel-docs">
        <div className="panel-body"><p className="supporting">Every symbol comes from a document approved for public release with unlimited distribution.</p></div>
        <DataTable aria-label="Source documents" columns={DOC_COLUMNS} rows={Object.values(SOURCES)} rowKey={(s) => s.number} />
      </CollapsiblePanel>
      <CollapsiblePanel title="Library conventions" badge={String(CONVENTIONS.length)} persistKey="ntds-panel-conventions">
        <div className="panel-body"><p className="supporting">Where the documents are silent, the library makes a choice and says so here and in each symbol's metadata.</p></div>
        <DataTable aria-label="Library conventions" columns={CONVENTION_COLUMNS} rows={CONVENTIONS} rowKey={(e) => e.code} onRowClick={(e) => onSelect(e.code)} maxHeight="60vh" />
      </CollapsiblePanel>
      <CollapsiblePanel title="Not used" persistKey="ntds-panel-not-used">
        <div className="panel-body"><p className="supporting">Display specifications for operational combat systems are not public and nothing from them is in this library: the Aegis Display System specification, the SSDS human-machine interface requirements and MIL-STD-6016 (Link 16). A contribution that needs any of these is out of scope.</p></div>
      </CollapsiblePanel>
    </>
  )
}
