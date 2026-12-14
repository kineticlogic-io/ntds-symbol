/** Overview: the example plot, install and first use, the icon, and the numbers at a glance. */

import { useMemo } from 'react'
import { Button, CollapsiblePanel, MDText, useTheme } from '@kineticlogic/staresdk'
import { CATALOG } from '../../../src/index'
import { NAVY, useSymbolStyle } from '../navy'
import { plotSvg } from '../plot'
import { MonoIcon } from '../MonoIcon'
import iconUrl from '../../../assets/icon/ntds-symbol-128.png'

const INSTALL = `\`\`\`sh
npm install @kineticlogic/ntds-symbol
\`\`\`

\`\`\`ts
import { Symbol } from '@kineticlogic/ntds-symbol'

const symbol = new Symbol('track:hostile:air', { size: 32, direction: 225, speed: 40, trackNumber: '4471' })
symbol.asSVG()      // SVG markup
symbol.getAnchor()  // { x, y }: where the track's position falls in the image
\`\`\`

Or in a page with no build step, where the library is the global \`ntds\`:

\`\`\`html
<script src="https://unpkg.com/@kineticlogic/ntds-symbol"></script>
\`\`\``

const ICON = `\`\`\`ts
// Single colour, 24 px, stroked in currentColor: sits beside Tabler icons in buttons and menus.
import { ICON_MONO_SVG } from '@kineticlogic/ntds-symbol'

// The files, for bundlers and <img>: SVG, single-colour SVG, and PNGs from 16 to 512 px.
import iconSvg from '@kineticlogic/ntds-symbol/icon/ntds-symbol.svg'
import iconMono from '@kineticlogic/ntds-symbol/icon/ntds-symbol-mono.svg'
import icon64 from '@kineticlogic/ntds-symbol/icon/ntds-symbol-64.png'
\`\`\``

function facts(): string {
  const conventions = CATALOG.filter((e) => e.convention).length
  return `| | |
|---|---|
| Symbols | ${CATALOG.length}, every one citing the public document it comes from |
| Identities | Friendly, hostile and unknown from the source; six more by labelled convention |
| Output | SVG, Canvas or a data URL, with the anchor and size for map icon layers |
| Converters | MIL-STD-2525B/C letter codes, 2525D/E numeric codes, Cursor on Target types |
| Size | No dependencies; about 26 KB minified for the browser |
| Library conventions | ${conventions} entries, each labelled where it appears |`
}

export function Overview() {
  const style = useSymbolStyle()
  const { theme } = useTheme()
  const plot = useMemo(() => plotSvg(style, NAVY[theme]['--color-glass-border'] ?? 'currentColor'), [style, theme])
  return (
    <>
      <CollapsiblePanel title="Tactical plot" persistKey="ntds-panel-plot">
        <div className="panel-body">
          <div className="plot-wrap" dangerouslySetInnerHTML={{ __html: plot }} />
          <p className="supporting">Every mark on this plot is drawn by the library: own ship at the centre, a carrier in company, a hostile raid with its track history, an engaged surface contact, a skunk with its designation and size, and a datum.</p>
        </div>
      </CollapsiblePanel>
      <CollapsiblePanel title="Install and first use" persistKey="ntds-panel-install">
        <div className="panel-body"><MDText markdown={INSTALL} /></div>
      </CollapsiblePanel>
      <CollapsiblePanel title="Icon" persistKey="ntds-panel-icon">
        <div className="panel-body">
        <div className="icon-row">
          <img src={iconUrl} width={96} height={96} alt="The ntds-symbol icon in colour" />
          <Button variant="secondary" size="sm" icon={<MonoIcon />}>NTDS</Button>
          <Button variant="ghost" size="xs" icon={<MonoIcon />} aria-label="NTDS symbology" title="NTDS symbology" />
        </div>
        <MDText markdown={ICON} />
        </div>
      </CollapsiblePanel>
      <CollapsiblePanel title="At a glance" persistKey="ntds-panel-facts">
        <div className="panel-body"><MDText markdown={facts()} /></div>
      </CollapsiblePanel>
    </>
  )
}
