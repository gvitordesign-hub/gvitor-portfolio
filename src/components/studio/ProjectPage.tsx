import React from 'react';
import { ArrowLeft, ArrowRight, MessageCircle } from 'lucide-react';
import type { Project } from '../../data/projects';
import { categoryLabel } from '../../data/categories';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, whatsappLink } from '../../config/contact';
import { mediaSize } from '../../utils/mediaSize';
import { isVideoCover } from '../../utils/media';
import { projectPath } from '../../utils/projectRoutes';
import { MediaViewer } from '../MediaViewer';
import { OptimizedImg } from '../OptimizedMedia';
import { Cover } from './cover';

const pad = (value: number) => String(value).padStart(2, '0');
const RELATED = 4;

/** Mesmo cliente primeiro, depois a mesma categoria, depois o resto (na ordem da lista). */
const relatedTo = (project: Project, projects: Project[]): Project[] => {
  const score = (p: Project) => (p.client === project.client ? 2 : 0) + (p.category === project.category ? 1 : 0);
  return projects
    .filter((p) => p.id !== project.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, RELATED);
};

interface ProjectPageProps {
  project: Project;
  projects: Project[];
}

/**
 * Página própria do projeto (/projetos/<id>), para quem chega pelo Google ou por um link.
 * Quem clica em um cartão na página inicial continua vendo o visualizador imersivo.
 */
export const ProjectPage: React.FC<ProjectPageProps> = ({ project, projects }) => {
  const videoCover = isVideoCover(project.heroImage);
  // A capa já aparece no topo: não se repete na galeria.
  const pieces = project.media.filter((item) => item.url !== project.heroImage);
  const coverCaption = project.media.find((item) => item.url === project.heroImage)?.caption;
  const related = relatedTo(project, projects);

  return (
    <>
      <main id="top" className="px-5 pb-20 pt-24 sm:px-10 sm:pt-32">
        <nav aria-label="Você está em" className="mono-label mb-8 text-gray-400">
          <a href="/#portfolio" className="inline-flex min-h-[44px] items-center gap-2 transition-colors hover:text-electricCyan">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Todos os trabalhos
          </a>
        </nav>

        <article>
          <div className="grid items-start gap-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-16">
            <div className="lg:col-start-2">
              <p className="mono-label text-electricCyan">{categoryLabel(project.category)}</p>
              <h1 className="mt-4 font-title text-[clamp(2.2rem,5vw,4.6rem)] font-extrabold uppercase leading-[1] tracking-[0.01em]">
                {project.title}
              </h1>

              <dl className="mono-label mt-8 grid grid-cols-3 border-y border-white/10">
                {[
                  { label: 'Cliente', value: project.client },
                  { label: 'Ano', value: project.year },
                  { label: 'Peças', value: pad(project.media.length) },
                ].map((meta, i) => (
                  <div key={meta.label} className={`min-w-0 py-4 ${i > 0 ? 'border-l border-white/10 pl-4' : ''}`}>
                    <dt className="text-gray-400">{meta.label}</dt>
                    <dd className="mt-1 text-white">{meta.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:sticky lg:top-28 lg:col-start-1 lg:row-span-2 lg:row-start-1">
              {videoCover ? (
                <MediaViewer media={project.media[0] ?? { type: 'video', url: project.heroImage }} stage hideCaption />
              ) : (
                <OptimizedImg
                  src={project.heroImage}
                  width={900}
                  {...mediaSize(project.heroImage)}
                  alt={coverCaption ? `${project.title}: ${coverCaption}` : `Capa do projeto ${project.title}`}
                  fetchPriority="high"
                  className="mx-auto h-auto max-h-[82svh] w-auto max-w-full object-contain"
                />
              )}
            </div>

            <div className="lg:col-start-2">
              <div className="max-w-2xl space-y-8 text-base leading-relaxed text-gray-300 sm:text-lg">
                <section>
                  <h2 className="mb-2 font-title text-xl font-bold text-white">O desafio</h2>
                  <p>{project.challenge}</p>
                </section>
                <section>
                  <h2 className="mb-2 font-title text-xl font-bold text-white">A solução</h2>
                  <p>{project.solution}</p>
                </section>
              </div>

              <a
                href={whatsappLink(`Olá, vi o projeto "${project.title}" no seu portfólio e gostaria de um orçamento para algo parecido.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-label mt-10 inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-electricCyan px-8 py-3.5 font-bold text-black transition-colors hover:bg-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> Quero um projeto assim
              </a>
            </div>
          </div>

          {pieces.length > 0 && !(videoCover && pieces.length === 1) && (
            <section aria-labelledby="pecas" className="mt-20 sm:mt-28">
              <h2 id="pecas" className="mb-8 font-title text-3xl font-bold uppercase sm:text-5xl">
                Peças do projeto
              </h2>
              <div className="gap-6 md:columns-2 xl:columns-3">
                {pieces.map((item) => (
                  <div key={item.url} className="mb-8 break-inside-avoid">
                    <MediaViewer media={item} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>

        {related.length > 0 && (
          <section aria-labelledby="outros" className="mt-20 border-t border-white/10 pt-12 sm:mt-28">
            <h2 id="outros" className="mb-8 font-title text-3xl font-bold uppercase sm:text-5xl">
              Outros projetos
            </h2>
            <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((p) => (
                <li key={p.id}>
                  <a href={projectPath(p)} className="group block">
                    <span className="block aspect-[4/5] overflow-hidden bg-[#111]">
                      <Cover project={p} width={500} />
                    </span>
                    <span className="mt-3 flex items-start justify-between gap-2 font-title text-base font-bold uppercase leading-tight transition-colors group-hover:text-electricCyan sm:text-lg">
                      {p.title}
                      <ArrowRight className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="mono-label flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-8 text-gray-400 sm:px-10">
        <span>© {new Date().getFullYear()} GVITOR Design</span>
        <a href="/" className="py-2 text-white transition-colors hover:text-electricCyan">
          Página inicial
        </a>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="py-2 text-white transition-colors hover:text-electricCyan">
          Instagram @{INSTAGRAM_HANDLE}
        </a>
      </footer>
    </>
  );
};
