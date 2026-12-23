import { getImageProps } from "next/image";

/**
 * Imagem estática de uma cena, gerada do próprio canvas (docs/DECISOES.md, E9).
 * A da cena 1 é o LCP da home e o fallback; as das cenas 2 e 3 aparecem só na versão estática.
 */
export function PosterCena({ numero, prioridade = false }: { numero: 1 | 2 | 3; prioridade?: boolean }) {
  const comum = { alt: "", sizes: "100vw", priority: prioridade } as const;
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...comum, src: `/images/historia/cena-${numero}-desktop.webp`, width: 1440, height: 900, quality: 80 });
  const {
    props: { srcSet: celular, ...resto },
  } = getImageProps({ ...comum, src: `/images/historia/cena-${numero}-celular.webp`, width: 780, height: 1688, quality: 75 });

  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktop} />
      <source srcSet={celular} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- props vêm do getImageProps (alt="" decorativo) */}
      <img {...resto} className="h-full w-full object-cover" />
    </picture>
  );
}
