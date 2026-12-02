import { useCallback, useSyncExternalStore } from 'react';

const supported = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function';

/**
 * Acompanha uma media query CSS. Onde não há matchMedia (testes e geração do HTML no build)
 * devolve `fallback` (padrão: true); no navegador o valor real entra logo em seguida.
 */
export const useMediaQuery = (query: string, fallback: boolean = true): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!supported()) return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => (supported() ? window.matchMedia(query).matches : fallback),
    () => fallback,
  );
};
