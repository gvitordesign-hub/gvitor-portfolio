/*
 * From Uiverse.io by ilkhoeri - https://uiverse.io/ilkhoeri/swift-panda-38
 * MIT License, Copyright (c) ilkhoeri (ilkhoeri)
 *
 * Adaptado para React/Tailwind: o anel 3D de cartões agora mostra as capas do portfólio.
 * Os estilos ficam em src/styles/studio.css, com o prefixo "cover-ring" para não colidir com outros.
 */
import React from 'react';
import type { Project } from '../../data/projects';
import { OptimizedImg } from '../OptimizedMedia';

// Cores das bordas dos cartões (as mesmas do efeito original).
const CARD_COLORS = [
  '142, 249, 252',
  '142, 252, 204',
  '142, 252, 157',
  '215, 252, 142',
  '252, 252, 142',
  '252, 208, 142',
  '252, 142, 142',
  '252, 142, 239',
  '204, 142, 252',
  '142, 202, 252',
];

const MAX_CARDS = 10;

interface CoverRingProps {
  /** Projetos com capa em imagem (os de capa em vídeo não entram). */
  projects: Project[];
}

/** Anel 3D giratório com as capas dos projetos. Decorativo: fica oculto para leitores de tela. */
export const CoverRing: React.FC<CoverRingProps> = ({ projects }) => {
  const cards = projects.slice(0, MAX_CARDS);
  if (cards.length === 0) return null;

  return (
    <div aria-hidden="true" className="cover-ring">
      <div className="cover-ring__inner" style={{ '--quantity': cards.length } as React.CSSProperties}>
        {cards.map((project, index) => (
          <div
            key={project.id}
            className="cover-ring__card"
            style={{ '--index': index, '--color-card': CARD_COLORS[index % CARD_COLORS.length] } as React.CSSProperties}
          >
            <div className="cover-ring__img">
              <OptimizedImg
                src={project.heroImage}
                width={500}
                alt=""
                draggable={false}
                loading={index < 4 ? 'eager' : 'lazy'}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
