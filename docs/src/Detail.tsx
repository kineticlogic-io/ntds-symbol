/** The selected symbol, in the right-hand drawer: large, with its code, sources and how to draw it. */

import { TbCopy, TbFlask, TbX } from 'react-icons/tb'
import { Badge, Button, MDText, useToast } from '@kineticlogic/staresdk'
import { SOURCES, Symbol } from '../../src/index'
import { Sym } from './Sym'

interface DetailProps {
  code: string
  onClose: () => void
  onTry: (code: string) => void
}

export function Detail({ code, onClose, onTry }: DetailProps) {
  const { toast } = useToast()
  const meta = new Symbol(code).getMetadata()
  const copy = () => {
    navigator.clipboard.writeText(meta.code)
      .then(() => toast({ variant: 'success', message: `Copied ${meta.code}` }))
      .catch(() => toast({ variant: 'error', message: 'The browser did not allow copying. Select the code and copy it instead.' }))
  }
  const usage = "```ts\nimport { Symbol } from '@kineticlogic/ntds-symbol'\n\n" + `new Symbol('${meta.code}', { size: 32 }).asSVG()\n\`\`\``
  return (
    <div className="detail">
      <div className="detail-head">
        <h2>{meta.name}</h2>
        <Button variant="ghost" size="xs" icon={<TbX />} aria-label="Close" title="Close" onClick={onClose} />
      </div>
      <div className="detail-symbol"><Sym code={meta.code} size={120} options={meta.code.startsWith('track:') ? undefined : { direction: 90 }} /></div>
      <div className="detail-code">
        <code>{meta.code}</code>
        <Button variant="ghost" size="xs" icon={<TbCopy />} aria-label="Copy code" title="Copy code" onClick={copy} />
      </div>
      <div className="detail-badges">
        {meta.category ? <Badge size="sm" uppercase>{meta.category}</Badge> : null}
        {meta.convention ? <Badge size="sm" color="warning">Library convention</Badge> : <Badge size="sm" color="success">From source</Badge>}
      </div>
      {meta.sources.length > 0 ? (
        <ul className="detail-sources">
          {meta.sources.map((c) => <li key={c.ref}><b>{SOURCES[c.source].number}</b> {c.ref}</li>)}
        </ul>
      ) : null}
      {meta.convention ? <p className="supporting">{meta.convention}</p> : null}
      <MDText markdown={usage} />
      <Button variant="secondary" size="sm" icon={<TbFlask />} onClick={() => onTry(meta.code)}>Open in playground</Button>
    </div>
  )
}
