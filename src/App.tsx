import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { StudioNav } from './components/studio/StudioNav';
import { StudioHero } from './components/studio/StudioHero';
import { Marquee } from './components/studio/Marquee';
import { StudioWork } from './components/studio/StudioWork';
import { StudioAbout } from './components/studio/StudioAbout';
import { StudioContact } from './components/studio/StudioContact';
import { Cursor } from './components/studio/Cursor';
import { ProjectViewer } from './components/studio/ProjectViewer';
import { ProjectPage } from './components/studio/ProjectPage';
import type { OriginRect } from './components/studio/types';
import { useScrollEffects } from './hooks/useScrollEffects';
import { useProjects } from './context/ProjectContext';
import type { Project } from './data/projects';
import { findProjectIndex, idFromHash, idFromPath, projectPath } from './utils/projectRoutes';
import { HOME_TITLE, projectTitle } from './utils/seo';

// O painel admin só é baixado por quem acessa /acessoadmin (fora do bundle público).
const AdminPanel = lazy(() => import('./components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel })));

const ADMIN_PATH = '/acessoadmin';

// Aceita /acessoadmin com ou sem barra final.
const isAdminPath = (pathname: string) => pathname.replace(/\/+$/, '').toLowerCase() === ADMIN_PATH;

type Route =
  | { view: 'home'; projectId: string | null } // projectId: projeto aberto no visualizador, por cima da página inicial
  | { view: 'project'; projectId: string } // página própria do projeto
  | { view: 'admin' };

const HOME: Route = { view: 'home', projectId: null };

/** Endereço aberto direto (Google, link, recarregar): /projetos/<id> é a página do projeto. */
const routeFromPath = (pathname: string): Route => {
  if (isAdminPath(pathname)) return { view: 'admin' };
  const id = idFromPath(pathname);
  return id ? { view: 'project', projectId: id } : HOME;
};

/** Endereço atual do navegador, levando em conta o visualizador (history.state.overlay) e os links antigos com #. */
const currentRoute = (): Route => {
  const { pathname, hash } = window.location;
  if (hash === '#admin') return { view: 'admin' };
  const hashId = idFromHash(hash);
  if (hashId) return { view: 'home', projectId: hashId };
  const route = routeFromPath(pathname);
  return route.view === 'project' && window.history.state?.overlay ? { view: 'home', projectId: route.projectId } : route;
};

interface AppProps {
  /** Endereço a renderizar; só é passado na geração do HTML, onde não existe `window`. */
  initialPath?: string;
}

export const App: React.FC<AppProps> = ({ initialPath }) => {
  useScrollEffects();
  const { projects } = useProjects();
  const [route, setRoute] = useState<Route>(() => routeFromPath(initialPath ?? window.location.pathname));
  // De onde o cartão "voa" ao abrir o projeto (só vale para a abertura por clique).
  const [origin, setOrigin] = useState<OriginRect | null>(null);

  useEffect(() => {
    const sync = () => {
      setRoute(currentRoute());
      setOrigin(null); // voltar/avançar no navegador abre sem animação de origem
    };
    // Recarregar com o visualizador aberto leva à página do projeto: a marca do visualizador deixa de valer.
    if (window.history.state?.overlay) window.history.replaceState(null, '');
    // Links antigos (/#admin e /#projeto/<id>) só são lidos aqui: o # não chega ao servidor.
    if (window.location.hash === '#admin' || idFromHash(window.location.hash)) sync();
    if (window.location.hash === '#admin') window.history.replaceState(null, '', ADMIN_PATH);

    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const currentView = route.view;
  const selectedId = route.view === 'admin' ? null : route.projectId;

  // A área admin não deve aparecer em buscadores nem ter o título do site público.
  useEffect(() => {
    if (currentView !== 'admin') return;
    const previousTitle = document.title;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    document.title = 'Admin | GVITOR Design';
    return () => {
      document.title = previousTitle;
      meta.remove();
    };
  }, [currentView]);

  // O projeto é derivado do id: se o link direto chega antes dos dados (Firebase), ele abre assim que carregam.
  const selectedIndex = findProjectIndex(projects, selectedId);
  const selectedProject: Project | null = selectedIndex >= 0 ? projects[selectedIndex] : null;

  // O título da aba acompanha o projeto aberto.
  const pageTitle = selectedProject ? projectTitle(selectedProject) : HOME_TITLE;
  useEffect(() => {
    if (currentView !== 'admin') document.title = pageTitle;
  }, [currentView, pageTitle]);

  const openProject = useCallback((project: Project, originRect?: OriginRect) => {
    window.history.pushState({ overlay: true, pushed: true }, '', projectPath(project));
    setOrigin(originRect ?? null);
    setRoute({ view: 'home', projectId: project.id });
  }, []);

  const closeProject = useCallback(() => {
    if (window.history.state?.pushed) {
      window.history.back(); // desfaz o pushState; o listener de popstate atualiza o estado
    } else {
      window.history.replaceState(null, '', '/#portfolio');
      setRoute(HOME);
    }
  }, []);

  // Navegar entre projetos substitui a entrada atual, sem encher o histórico.
  const goToProject = useCallback((project: Project) => {
    window.history.replaceState({ ...window.history.state, overlay: true }, '', projectPath(project));
    setRoute({ view: 'home', projectId: project.id });
  }, []);

  const step = useCallback(
    (delta: 1 | -1) => {
      if (selectedIndex < 0) return;
      goToProject(projects[(selectedIndex + delta + projects.length) % projects.length]);
    },
    [selectedIndex, projects, goToProject],
  );
  const handleNextProject = useCallback(() => step(1), [step]);
  const handlePrevProject = useCallback(() => step(-1), [step]);

  // Em /acessoadmin exibe apenas o painel de gerenciamento
  if (currentView === 'admin') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-darkBg" aria-busy="true" />}>
        <AdminPanel
          onBackToPortfolio={() => {
            window.history.pushState(null, '', '/');
            setRoute(HOME);
          }}
        />
      </Suspense>
    );
  }

  if (currentView === 'project' && selectedProject) {
    return (
      <div className="relative min-h-screen bg-darkBg text-gray-100 selection:bg-electricCyan selection:text-black">
        <div className="grain" aria-hidden="true" />
        <Cursor />
        <StudioNav homeHref="/" />
        <ProjectPage project={selectedProject} projects={projects} />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-darkBg text-gray-100 selection:bg-electricCyan selection:text-black">
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <StudioNav />

      <main>
        <StudioHero />
        <Marquee />
        <StudioWork onProjectSelect={openProject} />
        <StudioAbout />
        <StudioContact />
      </main>

      {/* Visualizador imersivo do projeto (cuida da própria animação de entrada e saída) */}
      {selectedProject && (
        <ProjectViewer
          project={selectedProject}
          nextProject={projects[(selectedIndex + 1) % projects.length]}
          index={selectedIndex + 1}
          total={projects.length}
          originRect={origin}
          onClose={closeProject}
          onNext={handleNextProject}
          onPrev={handlePrevProject}
        />
      )}
    </div>
  );
};

export default App;
