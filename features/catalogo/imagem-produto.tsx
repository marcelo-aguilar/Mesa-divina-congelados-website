import Image from "next/image";
import { Simbolo } from "@/components/site/logo";
import { CATEGORIAS, type Produto } from "@/lib/catalogo/tipos";
import { cn } from "@/lib/utils";

interface Props {
  produto: Produto;
  sizes: string;
  priority?: boolean;
  className?: string;
}

/**
 * Foto 4:3 do produto. Sem foto real ainda, mostra uma placa da marca
 * com aviso honesto — nunca imagem gerada fingindo ser o produto.
 */
export function ImagemProduto({ produto, sizes, priority = false, className }: Props) {
  const imagem = produto.imagens[0];
  if (!imagem) {
    const categoria = CATEGORIAS.find((c) => c.id === produto.categoria)?.nome;
    return (
      <div
        role="img"
        aria-label={`${produto.nome}: foto em produção`}
        className={cn(
          "relative flex aspect-[4/3] flex-col items-center justify-center gap-2 overflow-hidden bg-salvia-claro text-oliva",
          className,
        )}
      >
        <Simbolo className="h-12 w-auto opacity-60" />
        <span className="text-xs tracking-[0.25em] uppercase">{categoria}</span>
        <span className="text-xs text-cinza-oliva">foto em produção</span>
      </div>
    );
  }
  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden bg-muted", className)}>
      <Image
        src={imagem.src}
        alt={imagem.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}
