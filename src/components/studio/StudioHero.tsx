import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { useProjects } from '../../context/ProjectContext';
import { CoverRing } from './CoverRing';
import { CoverConveyor } from './CoverConveyor';
import { SpecularButton } from './SpecularButton';
import { whatsappLink } from '../../config/contact';
import { isVideoCover } from '../../utils/media';

/** Abertura minimalista: só o anel 3D com as capas do portfólio. */
export const StudioHero: React.FC = () => {
  const { projects } = useProjects();
  const stageRef = useRef<HTMLElement>(null);
  const [ringReady, setRingReady] = useState(false);

  // Garantia: se alguma capa do anel falhar, a esteira entra assim mesmo.
  useEffect(() => {
    const timer = window.setTimeout(() => setRingReady(true), 8000);
    return () => window.clearTimeout(timer);
  }, []);

  // Só capas estáticas entram no anel 3D (vídeos pesariam).
  const stills = useMemo(() => projects.filter((p) => !isVideoCover(p.heroImage)), [projects]);

  // A luz de fundo acompanha o mouse.
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const stage = stageRef.current;
    if (!stage || e.pointerType === 'touch') return;
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    stage.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="top"
      ref={stageRef}
      onPointerMove={onPointerMove}
      className="relative min-h-[100svh] flex flex-col items-center justify-end overflow-hidden pb-8 px-5 bg-[radial-gradient(520px_circle_at_var(--mx,50%)_var(--my,50%),rgba(0,240,255,0.10),transparent_65%),radial-gradient(700px_circle_at_calc(var(--mx,50%)_*_0.6)_calc(var(--my,50%)_*_1.2),rgba(171,32,255,0.10),transparent_65%)]"
    >
      {/* Título só para leitores de tela e buscadores */}
      <h1 className="sr-only">GVITOR Design: direção de arte e motion para artistas e grandes eventos</h1>

      {/* Esteira transparente de capas ao fundo: só entra depois que o anel carregou */}
      {ringReady && <CoverConveyor projects={stills} />}

      <CoverRing projects={stills} onReady={() => setRingReady(true)} />

      <div className="relative z-10 mb-6">
        <SpecularButton
          href={whatsappLink('Olá, gostaria de solicitar um orçamento')}
          target="_blank"
          rel="noopener noreferrer"
          size="lg"
          radius={18}
          tint="#ffffff"
          tintOpacity={0.04}
          textColor="#f5f5f5"
          lineColor="#ffffff"
          baseColor="#525252"
          intensity={1}
          idleIntensity={0.35}
          shineSize={10}
          shineFade={34}
          thickness={1.2}
          glow={1}
          followMouse
          proximity={250}
        >
          Solicitar orçamento
        </SpecularButton>
      </div>

      <a
        href="#portfolio"
        aria-label="Ver os trabalhos"
        className="hero-cue relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-gray-300 transition-colors hover:border-white hover:text-white"
      >
        <ArrowDown className="h-4 w-4 motion-safe:animate-bounce" aria-hidden="true" />
      </a>
    </section>
  );
};
