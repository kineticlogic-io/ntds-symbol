/** The library's single-colour icon as a React element, sized like a Tabler icon. */

import { ICON_MONO_SVG } from '../../src/index'

const MARKUP = ICON_MONO_SVG.replace('width="24" height="24"', 'width="1em" height="1em"')

export function MonoIcon() {
  return <span className="mono-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: MARKUP }} />
}
