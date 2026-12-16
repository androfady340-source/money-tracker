import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  ;(window as Window & { __moneyFlowInstallPrompt?: InstallPromptEvent }).__moneyFlowInstallPrompt = event as InstallPromptEvent
  window.dispatchEvent(new Event('moneyflow-install-available'))
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => console.error('Service worker registration failed:', error))
  })
}
