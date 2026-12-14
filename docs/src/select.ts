/** Opens a symbol's detail drawer from any example on the page. */

import { createContext, useContext } from 'react'

export const SelectSymbolContext = createContext<(code: string) => void>(() => {})

export const useSelectSymbol = (): ((code: string) => void) => useContext(SelectSymbolContext)
