import React from 'react';
import type { Project } from '../../data/projects';
import { OptimizedImg } from '../OptimizedMedia';

/** Gira a lista para que cada coluna comece em um projeto diferente. */
const rotate = <T,>(list: T[], by: number): T[] => {
  if (list.length === 0) return list;
  const n = by % list.length;
  return [...list.slice(n), ...list.slice(0, n)];
};

const COLUMNS = [
  { speed: 'animate-marquee-up-slow', offset: 0 },
  { speed: 'animate-marquee-up-fast', offset: 2 },
  { speed: 'animate-marquee-up-medium', offset: 4 },
  { speed: 'animate-marquee-up-slow', offset: 6 },
];

interface CoverConveyorProps {
  /** Projetos com capa em imagem. */
  projects: Project[];
}

/**
 * Esteira inclinada e transparente: as capas deslizam na diagonal, saindo de baixo à direita
 * e sumindo no alto à esquerda. Decorativa e bem discreta, para ficar atrás do conteúdo.
 */
export const CoverConveyor: React.FC<CoverConveyorProps> = ({ projects }) => {
  if (projects.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="hero-conveyor absolute inset-0 z-0 overflow-hidden mask-marquee-vertical-fade select-none pointer-events-none opacity-[0.2] perspective-hero"
    >
      <div className="tilted-hero-grid flex justify-center gap-4 sm:gap-6 md:gap-8 px-2 sm:px-4 w-full h-[150%] absolute -bottom-[30%] left-0">
        {COLUMNS.map((col, colIdx) => {
          const items = rotate(projects, col.offset);
          return (
            <div key={colIdx} className={`flex flex-col w-36 sm:w-56 md:w-68 flex-shrink-0 ${colIdx > 2 ? 'hidden lg:flex' : ''}`}>
              <div className={`${col.speed} flex flex-col gap-4 sm:gap-6 md:gap-8 pb-6 md:pb-8`}>
                {[...items, ...items].map((project, idx) => (
                  <div
                    key={`c${colIdx}-${project.id}-${idx}`}
                    className="w-full aspect-square rounded-2xl overflow-hidden border border-white/10 bg-[#121212]/40"
                  >
                    <OptimizedImg
                      src={project.heroImage}
                      width={600}
                      alt=""
                      loading="lazy"
                      draggable={false}
                      className="w-full h-full object-cover brightness-[0.8] contrast-[1.15]"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
