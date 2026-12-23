import { LOJAS } from "@/config/loja";

/** Link de WhatsApp da loja de SJC (único número confirmado) com mensagem pronta. */
export function linkWhatsapp(mensagem: string): string | null {
  const numero = LOJAS.find((l) => l.whatsapp)?.whatsapp;
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}` : null;
}
