import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/sofia-sans/400.css'
import '@fontsource/sofia-sans/700.css'
import '@fontsource/sofia-sans-condensed/600.css'
import '@fontsource/red-hat-mono/400.css'
import '@fontsource/red-hat-mono/700.css'
import './styles/tokens.css'
import './styles/app.css'
import { App } from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
