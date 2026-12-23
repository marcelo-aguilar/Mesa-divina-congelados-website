import { cn } from "@/lib/utils";

/** Aviso discreto exigido no briefing: o protótipo usa dados ilustrativos. */
export function AvisoIlustrativo({ className }: { className?: string }) {
  return (
    <p className={cn("text-sm", className)}>
      <strong className="font-semibold">Protótipo</strong> · produtos, preços, prazos e valores de frete são
      ilustrativos e ainda não foram confirmados pela Mesa Divina.
    </p>
  );
}
