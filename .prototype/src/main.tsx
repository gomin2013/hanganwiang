import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// A tab opened before a deploy asks for chunks that no longer exist: load the new version, at most once a minute
// (offline or blocked, a reload would not help).
window.addEventListener('vite:preloadError', (e) => {
  const last = Number(sessionStorage.getItem('hw.reloaded') ?? 0)
  if (Date.now() - last < 60_000) return
  e.preventDefault()
  sessionStorage.setItem('hw.reloaded', String(Date.now()))
  location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
