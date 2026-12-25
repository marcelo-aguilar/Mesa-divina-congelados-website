import { getImageProps } from "next/image";

/**
 * Imagem dos alimentos já espalhados, gerada do próprio canvas. Só aparece na versão
 * estática (sem WebGL, movimento reduzido ou falha do 3D).
 */
export function PosterCena() {
  const comum = { alt: "", sizes: "100vw", loading: "eager" } as const;
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...comum, src: "/images/historia/cena-1-desktop.webp", width: 1440, height: 900, quality: 75 });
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
