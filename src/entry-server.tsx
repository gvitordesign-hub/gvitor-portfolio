import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import { ProjectProvider } from './context/ProjectContext';

/** Usado só no build (scripts/prerender.mjs): devolve o HTML pronto de um endereço do site. */
export const render = (path: string): string =>
  renderToString(
    <StrictMode>
      <ProjectProvider>
        <App initialPath={path} />
      </ProjectProvider>
    </StrictMode>,
  );

export { projectsData } from './data/projects';
export { categoryLabel } from './data/categories';
export { projectPath } from './utils/projectRoutes';
export { projectTitle, projectDescription } from './utils/seo';
export { getOptimizedImageUrl } from './utils/imageOptimizer';
