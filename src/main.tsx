import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
// Fontes servidas pelo próprio site (sem depender do Google Fonts)
import '@fontsource-variable/plus-jakarta-sans/index.css'
import '@fontsource/chakra-petch/latin-500.css'
import '@fontsource/chakra-petch/latin-600.css'
import '@fontsource/chakra-petch/latin-700.css'
import './index.css'
import './styles/studio.css'
import App from './App.tsx'
import { ProjectProvider } from './context/ProjectContext'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <ProjectProvider>
      <App />
    </ProjectProvider>
  </StrictMode>
)

// Páginas geradas no build já chegam com o conteúdo: o React só assume. Nas demais (dev, admin) ele monta tudo.
if (container.dataset.path === window.location.pathname) hydrateRoot(container, app)
else createRoot(container).render(app)
