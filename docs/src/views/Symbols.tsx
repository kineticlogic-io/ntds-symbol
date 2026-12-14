/** Symbols: the whole catalog, searchable and filterable by category. */

import { useMemo, useState } from 'react'
import { Badge, CollapsiblePanel, DataTable, EmptyState, FieldSelect, SearchInput, type DataTableColumn } from '@kineticlogic/staresdk'
import { CATALOG, SOURCES, type CatalogEntry } from '../../../src/index'
import { Sym } from '../Sym'

const ALL = 'all'

const CATEGORIES = [
  { name: ALL, label: 'All categories' },
  { name: 'track', label: 'Tracks' },
  { name: 'point', label: 'Reference and status points' },
  { name: 'esm', label: 'ESM' },
  { name: 'ew', label: 'Electronic warfare' },
  { name: 'acoustic', label: 'Acoustic' },
  { name: 'asw', label: 'ASW plot marks' },
  { name: 'plot', label: 'Surface plotting marks' },
  { name: 'formation', label: 'Formation' },
]

const sourceText = (e: CatalogEntry) => e.sources.map((c) => `${SOURCES[c.source].number} ${c.ref}`).join('; ')

const COLUMNS: DataTableColumn<CatalogEntry>[] = [
  { key: 'symbol', header: 'Symbol', width: 90, align: 'center', render: (e) => <Sym code={e.code} size={22} options={e.bearing ? { direction: 90 } : undefined} /> },
  { key: 'name', header: 'Name', render: (e) => e.name, sortValue: (e) => e.name },
  { key: 'code', header: 'Code', render: (e) => <code>{e.code}</code>, sortValue: (e) => e.code },
  { key: 'source', header: 'Source', render: (e) => <span className="supporting">{sourceText(e)}</span> },
  { key: 'convention', header: 'Basis', width: 120, render: (e) => (e.convention ? <Badge size="sm" color="warning">Convention</Badge> : <Badge size="sm" color="grey">Source</Badge>), sortValue: (e) => (e.convention ? 1 : 0) },
]

function matches(e: CatalogEntry, query: string, category: string | null): boolean {
  if (category && e.category !== category) return false
  const q = query.trim().toLowerCase()
  return q === '' || e.code.includes(q) || e.name.toLowerCase().includes(q)
}

export function Symbols({ onSelect, selected }: { onSelect: (code: string) => void; selected: string | null }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const rows = useMemo(() => CATALOG.filter((e) => matches(e, query, category)), [query, category])
  return (
    <CollapsiblePanel
      title="Catalog"
      badge={String(rows.length)}
      titleActions={<SearchInput size="sm" value={query} onChange={setQuery} placeholder="Search names and codes" aria-label="Search symbols" />}
      actions={<FieldSelect fields={CATEGORIES} value={category ?? ALL} onChange={(v) => setCategory(v === ALL ? null : v)} ariaLabel="Category" />}
    >
      <DataTable
        aria-label="Symbol catalog"
        columns={COLUMNS}
        rows={rows}
        rowKey={(e) => e.code}
        onRowClick={(e) => onSelect(e.code)}
        selectedKey={selected}
        maxHeight="70vh"
        density="comfortable"
        empty={<EmptyState title="No symbols match" description="Clear the search or pick another category." />}
      />
    </CollapsiblePanel>
  )
}
