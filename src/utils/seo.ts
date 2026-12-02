import type { Project } from '../data/projects';

/** Mantenha igual ao <title> de index.html. */
export const HOME_TITLE = 'Designer de Flyers e Motion para Eventos | GVITOR Design';

const TITLE_SUFFIX: Record<Project['category'], string> = {
  'event-campaigns': 'campanha visual do evento',
  'music-releases': 'capa e lançamento',
  'motion-visuals': 'motion para evento',
};

/** Corta no fim de uma palavra, para caber no resultado do Google. */
const clip = (text: string, max: number): string => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.]+$/, '')}…`;
};

export const projectTitle = (project: Project): string => `${project.title}: ${TITLE_SUFFIX[project.category]} | GVITOR`;

export const projectDescription = (project: Project): string => clip(project.solution || project.challenge, 155);
