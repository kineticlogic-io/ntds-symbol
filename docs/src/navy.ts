/**
 * The reference's Navy palette: navy blue and gold, written as stareSDK token values so every
 * stareSDK component picks it up, the same way stareSDK's own looks restyle it. Dark is navy with
 * a gold accent; light is paper with a navy accent. Applied to `<html>` whenever the theme changes.
 */

import { createContext, useContext } from 'react'
import type { ThemeName } from '@kineticlogic/staresdk'
import type { SymbolOptions } from '../../src/index'

const FONTS = {
  '--font-sans': "'Montserrat', 'Segoe UI', system-ui, sans-serif",
  '--font-header': "'Oswald', 'Montserrat', sans-serif",
}

export const NAVY: Readonly<Record<ThemeName, Readonly<Record<string, string>>>> = {
  dark: {
    ...FONTS,
    '--color-bg-primary': '#06122A',
    '--color-bg-secondary': '#0A1A36',
    '--color-glass-bg': '#0D2042',
    '--color-glass-border': '#21385F',
    '--surface-layer-2': '#14294F',
    '--border-strong': '#2F4C7A',
    '--color-accent': '#F2B526',
    '--brand-primary-hover': '#FFC94D',
    '--brand-primary-active': '#C99212',
    '--brand-subtle': 'rgba(242, 181, 38, 0.14)',
    '--wiki-code-border': 'rgba(242, 181, 38, 0.28)',
    '--color-text-primary': '#E8EEF7',
    '--color-text-secondary': '#9FB0CA',
    '--text-muted': '#7A8CA8',
    '--text-inverse': '#06122A',
    '--color-link': '#8DB6FF',
    '--color-link-hover': '#B3CDFF',
  },
  light: {
    ...FONTS,
    '--color-bg-primary': '#F4F6FA',
    '--color-bg-secondary': '#EAEFF6',
    '--color-glass-bg': '#E4EAF3',
    '--color-glass-border': '#B8C5D9',
    '--surface-layer-2': '#D6DFEC',
    '--border-strong': '#7C8DA8',
    '--color-accent': '#0B2E6F',
    '--brand-primary-hover': '#12408F',
    '--brand-primary-active': '#071F4D',
    '--brand-subtle': 'rgba(11, 46, 111, 0.10)',
    '--wiki-code-border': 'rgba(11, 46, 111, 0.25)',
    '--color-text-primary': '#0C1830',
    '--color-text-secondary': '#3F5170',
    '--text-muted': '#4E6080',
    '--text-inverse': '#FFFFFF',
    '--color-link': '#1546A8',
    '--color-link-hover': '#0B2E6F',
  },
}

export function applyNavy(theme: ThemeName): void {
  const style = document.documentElement.style
  for (const [token, value] of Object.entries(NAVY[theme])) style.setProperty(token, value)
}

/** How symbols are coloured: by identity (MIL-STD-2525D palette) or in one colour, as the manual prints them. */
export type SymbolView = 'colour' | 'mono'

/** Symbol options for a view and theme: on dark, the medium palette; on light, the dark one. */
export function symbolStyle(view: SymbolView, theme: ThemeName): SymbolOptions {
  if (view === 'mono') return { color: NAVY[theme]['--color-text-primary'] ?? '#000000' }
  return { colorMode: theme === 'dark' ? 'medium' : 'dark' }
}

export const SymbolStyleContext = createContext<SymbolOptions>({ colorMode: 'medium' })

export const useSymbolStyle = (): SymbolOptions => useContext(SymbolStyleContext)
