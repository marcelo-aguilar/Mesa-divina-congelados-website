import { getImageProps } from "next/image";

/**
 * Imagem estática da cena 1: é o LCP da home e o fallback (sem WebGL, movimento reduzido,
 * rede lenta). Gerada a partir do próprio canvas (scripts/gerar-posters, Fase 3).
 */
export function PosterCena1() {
  const comum = { alt: "", sizes: "100vw", priority: true } as const;
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...comum, src: "/images/historia/cena-1-desktop.webp", width: 1440, height: 900, quality: 80 });
  const {
    props: { srcSet: celular, ...resto },
  } = getImageProps({ ...comum, src: "/images/historia/cena-1-celular.webp", width: 780, height: 1688, quality: 75 });

  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktop} />
      <source srcSet={celular} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- props vêm do getImageProps (alt="" decorativo) */}
      <img {...resto} className="h-full w-full object-cover" />
    </picture>
  );
}
