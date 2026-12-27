import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// caratteri da Google Fonts (servono internet, come per l'eliminacode); senza, si usa un carattere di sistema.
// Si aggiungono da qui perché lo strumento che crea il file unico non accetta link a indirizzi web.
const font = document.createElement('link')
font.rel = 'stylesheet'
font.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700;800&display=swap'
document.head.appendChild(font)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
