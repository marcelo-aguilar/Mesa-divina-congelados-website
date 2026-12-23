import Image from "next/image";

/** Logo oficial vetorizado (sem redesenho). Ver referencias/logo-vetorizado/LEIA-ME.md. */
export function Logo({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/mesa-divina-logo.svg"
      alt="Mesa Divina"
      width={926}
      height={1112}
      unoptimized
      priority={priority}
      className={className}
    />
  );
}

export function Simbolo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/mesa-divina-simbolo.svg"
      alt=""
      aria-hidden
      width={731}
      height={582}
      unoptimized
      className={className}
    />
  );
}
