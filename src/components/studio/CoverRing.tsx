/*
 * From Uiverse.io by ilkhoeri - https://uiverse.io/ilkhoeri/swift-panda-38
 * MIT License, Copyright (c) ilkhoeri (ilkhoeri)
 *
 * Adaptado para React/Tailwind: o anel 3D de cartões agora mostra as capas do portfólio.
 * Os estilos ficam em src/styles/studio.css, com o prefixo "cover-ring" para não colidir com outros.
 */
import React, { useEffect, useRef } from 'react';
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
  /** Avisa quando todas as capas do anel terminaram de carregar. */
  onReady?: () => void;
}

/** Anel 3D giratório com as capas dos projetos. Decorativo: fica oculto para leitores de tela. */
export const CoverRing: React.FC<CoverRingProps> = ({ projects, onReady }) => {
  const loaded = useRef(new Set<string>());
  const rootRef = useRef<HTMLDivElement>(null);
  const cards = projects.slice(0, MAX_CARDS);

  // Com o HTML pronto, as capas podem terminar de carregar antes do React assumir a página (e o onLoad não dispara).
  useEffect(() => {
    const imgs = Array.from(rootRef.current?.querySelectorAll('img') ?? []);
    imgs.forEach((img) => {
      if (img.complete && img.naturalWidth > 0 && img.dataset.id) loaded.current.add(img.dataset.id);
    });
    if (imgs.length > 0 && loaded.current.size === imgs.length) onReady?.();
    // Só na montagem: depois disso o onLoad de cada capa cuida da contagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (cards.length === 0) return null;

  const handleLoad = (id: string) => {
    loaded.current.add(id);
    if (loaded.current.size === cards.length) onReady?.();
  };

  return (
    <div ref={rootRef} aria-hidden="true" className="cover-ring">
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
                data-id={project.id}
                alt=""
                draggable={false}
                fetchPriority={index === 0 ? 'high' : 'low'}
                onLoad={() => handleLoad(project.id)}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
