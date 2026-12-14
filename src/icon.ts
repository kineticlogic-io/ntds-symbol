/**
 * The ntds-symbol icon: a friendly surface contact with its speed leader under a hostile air
 * track, drawn with the NTDS frames. `ICON_SVG` is the full-colour app icon; `ICON_MONO_SVG` is a
 * single-colour 24 px icon on the same grid and stroke as Tabler icons, for buttons and menus.
 * `assets/icon/` holds the same SVGs and PNG renders (`npm run icons` regenerates them).
 */

const NAVY_TOP = '#13305F'
const NAVY = '#0A1F44'
const GOLD = '#F2B526'

/** Full-colour app icon, 512 × 512. */
export const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">`
  + `<defs><linearGradient id="ntds-symbol-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NAVY_TOP}"/><stop offset="1" stop-color="${NAVY}"/></linearGradient></defs>`
  + `<rect x="16" y="16" width="480" height="480" rx="104" fill="url(#ntds-symbol-bg)"/>`
  + `<rect x="16" y="16" width="480" height="480" rx="104" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="6"/>`
  + `<g fill="none" stroke="${GOLD}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">`
  + `<circle cx="226" cy="300" r="92"/><path d="M226 300 L330 196"/><path d="M300 170 L362 108 L424 170"/>`
  + `</g><g fill="${GOLD}"><circle cx="226" cy="300" r="22"/><circle cx="362" cy="170" r="16"/></g></svg>\n`

/** Single-colour icon, 24 × 24, stroked in `currentColor`. */
export const ICON_MONO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`
  + `<circle cx="10" cy="14" r="6"/><path d="M10 14l4.5 -4.5"/><path d="M14 7.5l3.5 -3.5l3.5 3.5"/>`
  + `<circle cx="10" cy="14" r="1" fill="currentColor"/></svg>\n`

/** Pixel sizes of the PNG renders in `assets/icon/`. */
export const ICON_PNG_SIZES = [16, 32, 48, 64, 128, 180, 192, 256, 512] as const
