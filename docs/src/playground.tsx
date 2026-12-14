/** Playground: any code, MIL-STD-2525 SIDC or CoT type, with the main options, and the code to draw it. A `?code=` in the page URL picks the starting code. */

import { useMemo, useState } from 'react'
import { TbDownload } from 'react-icons/tb'
import { Button, FieldSelect, Input, Label, MDText, Toggle, useToast } from '@kineticlogic/staresdk'
import { CATALOG, Symbol, from2525, fromCot, type SymbolOptions } from '../../src/index'
import { useSymbolStyle } from './navy'

interface Form {
  size: string
  direction: string
  speed: string
  raidSize: string | null
  letter: string | null
  trackNumber: string
  altitude: string
  engaged: boolean
}

const EMPTY: Form = { size: '96', direction: '', speed: '', raidSize: null, letter: null, trackNumber: '', altitude: '', engaged: false }

/** The NTDS code an input names, and what it was converted from. */
function resolve(raw: string): { code: string | null; via: string | null } {
  const v = raw.trim()
  if (/^\d{20}$/.test(v) || (/^[A-Za-z*-]{10,15}$/.test(v) && !v.includes(':'))) return { code: from2525(v), via: 'MIL-STD-2525' }
  if (/^a-[a-z]-[a-z]/i.test(v)) return { code: fromCot(v), via: 'Cursor on Target' }
  return { code: v, via: null }
}

function optionsOf(f: Form): SymbolOptions {
  const num = (s: string) => (s.trim() === '' ? undefined : Number(s))
  const o: SymbolOptions = { size: num(f.size) ?? 96 }
  const direction = num(f.direction)
  const speed = num(f.speed)
  if (direction !== undefined) o.direction = direction
  if (speed !== undefined) o.speed = speed
  if (f.raidSize) o.raidSize = f.raidSize as NonNullable<SymbolOptions['raidSize']>
  if (f.letter) o.letter = f.letter as NonNullable<SymbolOptions['letter']>
  if (f.trackNumber) o.trackNumber = f.trackNumber
  if (f.altitude) o.altitude = f.altitude
  if (f.engaged) o.engaged = true
  return o
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return <div className="field"><Label htmlFor={id}>{label}</Label>{children}</div>
}

function OptionsForm({ code, setCode, f, set }: { code: string; setCode: (c: string) => void; f: Form; set: (p: Partial<Form>) => void }) {
  const opt = (name: string) => ({ name })
  return (
    <div className="form">
      <Field id="p-code" label="Code, 2525 SIDC or CoT type"><Input id="p-code" value={code} onChange={(e) => setCode(e.target.value)} list="ntds-codes" /></Field>
      <datalist id="ntds-codes">{CATALOG.map((e) => <option key={e.code} value={e.code} />)}</datalist>
      <div className="form-row">
        <Field id="p-size" label="Size (px)"><Input id="p-size" type="number" min={12} max={240} value={f.size} onChange={(e) => set({ size: e.target.value })} /></Field>
        <Field id="p-dir" label="Direction (°)"><Input id="p-dir" type="number" min={0} max={359} placeholder="None" value={f.direction} onChange={(e) => set({ direction: e.target.value })} /></Field>
        <Field id="p-speed" label="Speed (kt)"><Input id="p-speed" type="number" min={0} placeholder="20" value={f.speed} onChange={(e) => set({ speed: e.target.value })} /></Field>
      </div>
      <div className="form-row">
        <Field id="p-raid" label="Raid size"><FieldSelect ariaLabel="Raid size" fields={['one', 'few', 'many'].map(opt)} value={f.raidSize} onChange={(v) => set({ raidSize: v })} allowNone /></Field>
        <Field id="p-letter" label="Letter"><FieldSelect ariaLabel="Letter modifier" fields={['J', 'K', 'U', 'T', 'N', 'S'].map(opt)} value={f.letter} onChange={(v) => set({ letter: v })} allowNone /></Field>
      </div>
      <div className="form-row">
        <Field id="p-tn" label="Track number"><Input id="p-tn" placeholder="4471" value={f.trackNumber} onChange={(e) => set({ trackNumber: e.target.value })} /></Field>
        <Field id="p-alt" label="Altitude"><Input id="p-alt" placeholder="12" value={f.altitude} onChange={(e) => set({ altitude: e.target.value })} /></Field>
      </div>
      <div className="toggle-row"><Toggle size="sm" value={f.engaged} onChange={(v) => set({ engaged: v })} aria-label="Engaged" /><span>Engaged</span></div>
    </div>
  )
}

function snippet(code: string, o: SymbolOptions, anchor: { x: number; y: number }): string {
  return "```ts\nimport { Symbol } from '@kineticlogic/ntds-symbol'\n\n"
    + `const symbol = new Symbol('${code}', ${JSON.stringify(o, null, 2)})\nsymbol.asSVG()\nsymbol.getAnchor() // ${JSON.stringify({ x: +anchor.x.toFixed(1), y: +anchor.y.toFixed(1) })}\n\`\`\``
}

/** Saves a blob under `name` through a temporary link. */
function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Download as SVG, or as a PNG at the chosen size. */
function Downloads({ symbol, code }: { symbol: Symbol; code: string }) {
  const { toast } = useToast()
  const name = code.replace(/:/g, '-')
  const png = () => symbol.asCanvas(1).toBlob((blob) => {
    if (blob) save(blob, `${name}.png`)
    else toast({ variant: 'error', message: 'The browser could not make a PNG of this symbol.' })
  }, 'image/png')
  return (
    <div className="row">
      <Button size="sm" variant="secondary" icon={<TbDownload />} onClick={() => save(new Blob([symbol.asSVG()], { type: 'image/svg+xml' }), `${name}.svg`)}>Download SVG</Button>
      <Button size="sm" variant="secondary" icon={<TbDownload />} onClick={png}>Download PNG</Button>
    </div>
  )
}

function Preview({ raw, form }: { raw: string; form: Form }) {
  const style = useSymbolStyle()
  const { code, via } = resolve(raw)
  const options = optionsOf(form)
  const s = useMemo(() => (code ? new Symbol(code, { ...options, ...style }) : null), [code, options, style])
  if (!code || !s) return <p className="status">That {via} code has no NTDS equivalent: NTDS has air, surface and subsurface frames only.</p>
  const meta = s.getMetadata()
  const a = s.getAnchor()
  const status = meta.valid
    ? `${via ? `Converted from ${via} to ${code}. ` : ''}${meta.name}${meta.convention ? ' (library convention)' : ''}`
    : 'Not a symbol code. Pick one from the list, or paste a MIL-STD-2525 SIDC or CoT type.'
  return (
    <>
      <div className="stage">
        <span className="stage-symbol">
          <span className="sym" dangerouslySetInnerHTML={{ __html: s.asSVG() }} />
          <span className="anchor" style={{ left: a.x, top: a.y }} title="getAnchor()" />
        </span>
      </div>
      <p className="status" role="status">{status}</p>
      {meta.valid ? <Downloads symbol={s} code={code} /> : null}
      <MDText markdown={snippet(code, options, a)} />
    </>
  )
}

const initialCode = () => new URLSearchParams(location.search).get('code') ?? 'track:hostile:air'

export function Playground() {
  const [code, setCode] = useState(initialCode)
  const [form, setForm] = useState<Form>(EMPTY)
  const set = (p: Partial<Form>) => setForm((f) => ({ ...f, ...p }))
  return (
    <div className="workspace-row">
      <OptionsForm code={code} setCode={setCode} f={form} set={set} />
      <div><Preview raw={code} form={form} /></div>
    </div>
  )
}
