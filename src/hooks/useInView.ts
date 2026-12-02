import { useEffect, useRef, useState } from 'react';

/**
 * Devolve [ref, visivel]: `visivel` vira true (e fica) quando o elemento entra na tela.
 * Sem IntersectionObserver (ex.: testes) já nasce visível, para o conteúdo nunca ficar escondido.
 * `rootMargin` antecipa o aviso (ex.: '500px 0px' = 500px antes de aparecer).
 */
export const useInView = <T extends Element>(threshold: number = 0.2, rootMargin: string = '0px') => {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState<boolean>(() => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return [ref, inView] as const;
};
