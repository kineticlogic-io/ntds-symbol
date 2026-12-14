/** A symbol drawn inline by the library, in the page's current symbol style. */

import { useMemo } from 'react'
import { Symbol, type SymbolOptions } from '../../src/index'
import { useSymbolStyle } from './navy'

interface SymProps {
  code: string
  size?: number
  options?: SymbolOptions | undefined
  label?: string | undefined
}

export function Sym({ code, size = 28, options, label }: SymProps) {
  const style = useSymbolStyle()
  const svg = useMemo(() => new Symbol(code, { size, ...options, ...style }).asSVG(), [code, size, options, style])
  return <span className="sym" role="img" aria-label={label ?? code} dangerouslySetInnerHTML={{ __html: svg }} />
}

/** A symbol as an SVG string placed with its anchor at (x, y), for composing larger drawings. */
export function placed(code: string, x: number, y: number, options: SymbolOptions): string {
  const s = new Symbol(code, options)
  const a = s.getAnchor()
  return `<g transform="translate(${(x - a.x).toFixed(1)} ${(y - a.y).toFixed(1)})">${s.asSVG()}</g>`
}
