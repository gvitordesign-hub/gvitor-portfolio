import sizes from '../data/mediaSizes.json';

const SIZES = sizes as unknown as Record<string, [number, number]>;

/**
 * Largura e altura da imagem original (o navegador reserva o espaço e a página não "pula").
 * O arquivo é gerado por `npm run optimize:media`; imagem fora dele fica sem dimensões.
 */
export const mediaSize = (url: string): { intrinsicWidth?: number; intrinsicHeight?: number } => {
  const size = SIZES[url];
  return size ? { intrinsicWidth: size[0], intrinsicHeight: size[1] } : {};
};
