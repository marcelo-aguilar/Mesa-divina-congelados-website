"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Provisorio } from "@/components/site/provisorio";
import { LOJAS, REGRAS } from "@/config/loja";
import { formatarPreco } from "@/lib/dinheiro";

/** Dúvidas: só fatos do rótulo/Instagram ou valores marcados como provisórios. */
export function Duvidas() {
  const [sjc, guara] = LOJAS;
  const itens = [
    {
      id: "conservar",
      pergunta: "Como conservar?",
      resposta: <p>No freezer, a −18 °C, como indica o rótulo. Só tire do freezer na hora de preparar.</p>,
    },
    {
      id: "esquentar",
      pergunta: "Como esquentar?",
      resposta: (
        <p>
          Os salgados vão do freezer direto para a air fryer, sem descongelar: 180 °C por 15 minutos (ou forno a 200 °C por 20 minutos).
          Cada prato tem o preparo na ficha do produto.
        </p>
      ),
    },
    {
      id: "cidades",
      pergunta: "Entregam na minha cidade?",
      resposta: (
        <p>
          Em {sjc.cidade} e {guara.cidade}. Fora delas, dá para retirar em uma das lojas. <Provisorio />
        </p>
      ),
    },
    {
      id: "minimo",
      pergunta: "Tem pedido mínimo?",
      resposta: (
        <p>
          Sim, {formatarPreco(REGRAS.pedidoMinimoCentavos)}, para entrega ou retirada. <Provisorio />
        </p>
      ),
    },
    {
      id: "retirar",
      pergunta: "Posso retirar na loja?",
      resposta: <p>Pode. Escolha “Retirada na loja” ao finalizar o pedido, sem frete.</p>,
    },
  ];
  return (
    <Accordion multiple className="mt-6">
      {itens.map((i) => (
        <AccordionItem key={i.id} value={i.id} className="border-linha">
          <AccordionTrigger className="min-h-12 text-base font-semibold text-tinta">{i.pergunta}</AccordionTrigger>
          <AccordionContent className="text-base text-tinta">{i.resposta}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
