import { useEffect } from 'react';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Alimenta a rolagem "viva" do site com variáveis CSS (sem re-renderizar o React):
 *  --hp  progresso da abertura (0 no topo, 1 após ~90% da tela): anel, esteira e seta reagem
 *  --sv  velocidade da rolagem suavizada (graus): a faixa de serviços "derrapa" com ela
 *  --rp  progresso de cada fileira do carrossel pela tela (0 entrando, 1 saindo)
 * Não faz nada para quem prefere menos movimento.
 */
export const useScrollEffects = () => {
  useEffect(() => {
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = document.documentElement;
    let raf = 0;
    let lastY = window.scrollY;
    let sv = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;

      sv += (clamp(y - lastY, -60, 60) / 6 - sv) * 0.2;
      lastY = y;
      root.style.setProperty('--sv', sv.toFixed(2));

      document.getElementById('top')?.style.setProperty('--hp', clamp(y / (vh * 0.9), 0, 1).toFixed(3));

      document.querySelectorAll<HTMLElement>('.prow').forEach((row) => {
        const r = row.getBoundingClientRect();
        row.style.setProperty('--rp', clamp((vh - r.top) / (vh + r.height), 0, 1).toFixed(3));
      });

      // Continua até a velocidade assentar, para a derrapagem voltar a zero suavemente.
      if (Math.abs(sv) > 0.03) raf = requestAnimationFrame(update);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
};
