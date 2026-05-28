// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import HzBankCommandCenter from './views/HzBankCommandCenter.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HzBankCommandCenter />
  </StrictMode>,
)
