import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Self-hosted fonts: Lora bold (headlines) and Inter (body)
import '@fontsource/lora/700.css'
import '@fontsource/lora/700-italic.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'

import './styles/index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)