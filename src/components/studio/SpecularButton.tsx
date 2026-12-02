import React, { useEffect, useRef } from 'react';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** "#rrggbb" + opacidade -> "rgba(...)". */
const withAlpha = (hex: string, alpha: number): string => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${clamp(alpha, 0, 1)})`;
};

const SIZES = {
  sm: 'h-10 px-5 text-sm',
  md: 'h-12 px-6 text-[0.95rem]',
  lg: 'h-14 px-8 text-base',
} as const;

export interface SpecularButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  size?: keyof typeof SIZES;
  /** Raio dos cantos (px). */
  radius?: number;
  /** Cor e opacidade do vidro que preenche o botão. */
  tint?: string;
  tintOpacity?: number;
  textColor?: string;
  /** Cor do brilho da borda e cor da borda em repouso. */
  lineColor?: string;
  baseColor?: string;
  /** Força do brilho com o mouse perto e em repouso (0 a 1). */
  intensity?: number;
  idleIntensity?: number;
  /** Tamanho do ponto de brilho e o quanto ele se espalha (px). */
  shineSize?: number;
  shineFade?: number;
  /** Espessura da borda (px). */
  thickness?: number;
  /** Intensidade do brilho suave dentro do vidro (0 a 2). */
  glow?: number;
  /** O brilho acompanha o mouse quando ele está a menos de `proximity` px do botão. */
  followMouse?: boolean;
  proximity?: number;
}

/**
 * Botão de vidro com reflexo especular: a borda fina acende no ponto mais próximo do mouse
 * (e um brilho suave aparece dentro do vidro). Longe do mouse, ou no toque, fica num brilho discreto.
 */
export const SpecularButton: React.FC<SpecularButtonProps> = ({
  size = 'lg',
  radius = 18,
  tint = '#ffffff',
  tintOpacity = 0.04,
  textColor = '#f5f5f5',
  lineColor = '#ffffff',
  baseColor = '#525252',
  intensity = 1,
  idleIntensity = 0.35,
  shineSize = 10,
  shineFade = 34,
  thickness = 1.2,
  glow = 1,
  followMouse = true,
  proximity = 250,
  className = '',
  style,
  children,
  ...anchorProps
}) => {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !followMouse) return;
    let raf = 0;
    let event: PointerEvent | null = null;

    const apply = () => {
      raf = 0;
      if (!event) return;
      const r = el.getBoundingClientRect();
      const x = event.clientX - r.left;
      const y = event.clientY - r.top;
      // Distância do mouse até a borda do botão (0 quando está sobre ele).
      const dx = Math.max(r.left - event.clientX, 0, event.clientX - r.right);
      const dy = Math.max(r.top - event.clientY, 0, event.clientY - r.bottom);
      const near = 1 - clamp(Math.hypot(dx, dy) / proximity, 0, 1);
      el.style.setProperty('--sx', `${x}px`);
      el.style.setProperty('--sy', `${y}px`);
      el.style.setProperty('--si', String(idleIntensity + (intensity - idleIntensity) * near));
      el.style.setProperty('--sg', String(near));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      event = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [followMouse, proximity, intensity, idleIntensity]);

  const reach = shineSize + shineFade * 3;
  const vars = {
    '--sx': '22%',
    '--sy': '0%',
    '--si': String(idleIntensity),
    '--sg': '0',
    borderRadius: radius,
    color: textColor,
    backgroundColor: withAlpha(tint, tintOpacity),
    ...style,
  } as React.CSSProperties;

  return (
    <a
      ref={ref}
      {...anchorProps}
      style={vars}
      className={`specular-btn group relative inline-flex select-none items-center justify-center gap-2 overflow-hidden font-semibold backdrop-blur-md transition-transform duration-200 active:scale-[0.97] ${SIZES[size]} ${className}`}
    >
      {/* Borda em repouso */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: radius,
          padding: thickness,
          background: withAlpha(baseColor, 0.55),
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
        }}
      />
      {/* Brilho especular na borda */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: radius,
          padding: thickness,
          opacity: 'var(--si)' as unknown as number,
          background: `radial-gradient(circle at var(--sx) var(--sy), ${withAlpha(lineColor, 1)} 0, ${withAlpha(lineColor, 1)} ${shineSize}px, transparent ${reach}px)`,
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
        }}
      />
      {/* Brilho suave dentro do vidro */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: radius,
          opacity: `calc(var(--sg) * ${glow})` as unknown as number,
          background: `radial-gradient(${reach * 1.6}px circle at var(--sx) var(--sy), ${withAlpha(lineColor, 0.16)}, transparent 70%)`,
        }}
      />
      <span className="relative">{children}</span>
    </a>
  );
};
