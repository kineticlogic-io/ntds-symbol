// Mounts the symbol reference inside stareSDK's providers (theme, toasts, dock), with its fonts
// bundled so the page needs nothing from the network.
import '@kineticlogic/staresdk/styles.css'
import '@fontsource/montserrat/400.css'
import '@fontsource/montserrat/500.css'
import '@fontsource/montserrat/600.css'
import '@fontsource/oswald/500.css'
import './site.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DockProvider, ThemeProvider, ToastProvider } from '@kineticlogic/staresdk'
import { App } from './App'
import faviconUrl from '../../assets/icon/ntds-symbol-64.png'
import touchIconUrl from '../../assets/icon/ntds-symbol-180.png'

function addLink(rel: string, href: string): void {
  const link = document.createElement('link')
  link.rel = rel
  link.href = href
  document.head.appendChild(link)
}

addLink('icon', faviconUrl)
addLink('apple-touch-icon', touchIconUrl)

const root = document.getElementById('root')
if (!root) throw new Error('ntds-symbol reference: #root is missing from index.html')

createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <DockProvider>
          <App />
        </DockProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
)
