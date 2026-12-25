/**
 * Faz uma cópia do pote voar do cartão até a vaga dele no freezer (ou na barra do celular).
 * Só enfeite: o pote já está no lugar quando isto roda, e some a cópia mesmo se for interrompida.
 */
export function voarParaVaga(origem: Element | null, chave: string): void {
  if (!origem || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const destino = [...document.querySelectorAll<HTMLElement>(`[data-pote="${CSS.escape(chave)}"]`)].find((el) => el.getClientRects().length > 0);
  if (!destino) return;
  const de = origem.getBoundingClientRect();
  const ate = destino.getBoundingClientRect();
  const copia = document.createElement("div");
  copia.setAttribute("aria-hidden", "true");
  copia.append(...[...destino.children].map((c) => c.cloneNode(true)));
  Object.assign(copia.style, {
    position: "fixed",
    left: `${ate.left}px`,
    top: `${ate.top}px`,
    width: `${ate.width}px`,
    height: `${ate.height}px`,
    zIndex: "45",
    pointerEvents: "none",
  });
  copia.inert = true;
  document.body.append(copia);
  const dx = de.left + de.width / 2 - (ate.left + ate.width / 2);
  const dy = de.top + de.height / 3 - (ate.top + ate.height / 2);
  const inicio = Math.min(2.2, 90 / ate.width);
  const voo = copia.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${inicio}) rotate(-8deg)`, opacity: 0.2 },
      { transform: `translate(${dx * 0.45}px, ${Math.min(dy, 0) * 0.5 - 70}px) scale(${(inicio + 1) / 2}) rotate(6deg)`, opacity: 1, offset: 0.5 },
      { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
    ],
    { duration: 620, easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
  );
  const esconder = destino.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 610 });
  const fim = () => {
    copia.remove();
    esconder.cancel();
  };
  voo.onfinish = fim;
  voo.oncancel = fim;
}
