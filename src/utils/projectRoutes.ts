import { projectsData } from '../data/projects';
import type { Project } from '../data/projects';

export const PROJECTS_PREFIX = '/projetos/';
const LEGACY_HASH = '#projeto/';

const safeDecode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/**
 * Projetos gravados no Firestore ganham outro id, mas a página estática usa o id de src/data/projects.ts.
 * O título faz a ponte entre os dois.
 */
const staticVersion = (project: Project): Project | undefined =>
  projectsData.find((p) => p.id === project.id) ?? projectsData.find((p) => p.title === project.title);

/** Endereço do projeto. Só os de src/data/projects.ts têm página própria; os demais abrem por #projeto/<id>. */
export const projectPath = (project: Project): string => {
  const found = staticVersion(project);
  return found ? `${PROJECTS_PREFIX}${encodeURIComponent(found.id)}` : `/${LEGACY_HASH}${encodeURIComponent(project.id)}`;
};

/** Id presente em /projetos/<id>, ou null. */
export const idFromPath = (pathname: string): string | null => {
  if (!pathname.startsWith(PROJECTS_PREFIX)) return null;
  return safeDecode(pathname.slice(PROJECTS_PREFIX.length).replace(/\/+$/, '')) || null;
};

/** Id presente em #projeto/<id> (links antigos e projetos sem página própria), ou null. */
export const idFromHash = (hash: string): string | null =>
  hash.startsWith(LEGACY_HASH) ? safeDecode(hash.slice(LEGACY_HASH.length)) || null : null;

/** Posição do projeto na lista, aceitando tanto o id da lista quanto o da página estática. */
export const findProjectIndex = (projects: Project[], id: string | null): number => {
  if (!id) return -1;
  const direct = projects.findIndex((p) => p.id === id);
  return direct >= 0 ? direct : projects.findIndex((p) => staticVersion(p)?.id === id);
};

/** Clique comum (sem Ctrl/Cmd/Shift nem botão do meio): só ele abre o visualizador; os outros seguem o link. */
export const isPlainClick = (e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }): boolean =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
