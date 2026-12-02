import React, { useEffect, useState } from 'react';
import logoImg from '../../assets/logo.png';

/** Topo minimalista: só a marca, centralizada. */
export const StudioNav: React.FC<{ homeHref?: string }> = ({ homeHref = '#top' }) => {
  const [scrolled, setScrolled] = useState(false);

  // Fundo só depois de rolar um pouco
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-500 ${
        scrolled ? 'bg-darkBg/80 backdrop-blur-xl border-b border-white/10' : 'border-b border-transparent'
      }`}
    >
      <nav aria-label="Principal" className="h-16 sm:h-20 px-5 sm:px-10 flex items-center justify-center">
        <a href={homeHref} aria-label="GVITOR Design — início" className="flex items-center">
          <img src={logoImg} alt="GVITOR DESIGN" className="h-7 sm:h-9 w-auto" />
        </a>
      </nav>
    </header>
  );
};
