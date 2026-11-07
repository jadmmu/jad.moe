import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './app/App.tsx'
import './styles/index.css'

const container = document.getElementById('root')
if (!container) throw new Error('Missing #root')

const tree = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

if (container.firstElementChild) hydrateRoot(container, tree)
else createRoot(container).render(tree)
