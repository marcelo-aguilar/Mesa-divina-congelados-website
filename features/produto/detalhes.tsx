"use client";

import type { ReactNode } from "react";
import { Provisorio } from "@/components/site/provisorio";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Produto } from "@/lib/catalogo/tipos";

const n = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

function TabelaNutricional({ produto }: { produto: Produto }) {
  const t = produto.nutricao;
  const linhas: [string, string][] = [
    ["Valor energético", `${n.format(t.kcal)} kcal`],
    ["Carboidratos", `${n.format(t.carboidratoG)} g`],
    ["Proteínas", `${n.format(t.proteinaG)} g`],
    ["Gorduras totais", `${n.format(t.gorduraG)} g`],
    ...(t.fibraG !== undefined ? ([["Fibras", `${n.format(t.fibraG)} g`]] as [string, string][]) : []),
    ...(t.sodioMg !== undefined ? ([["Sódio", `${n.format(t.sodioMg)} mg`]] as [string, string][]) : []),
  ];
  return (
    <table className="w-full max-w-md text-sm">
      <caption className="mb-2 text-left text-cinza-oliva">Porção de {t.porcao}</caption>
      <tbody className="divide-y divide-linha">
        {linhas.map(([k, v]) => (
          <tr key={k}>
            <th scope="row" className="py-2 text-left font-normal">
              {k}
            </th>
            <td className="tabular py-2 text-right font-semibold">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function secoes(produto: Produto): { id: string; titulo: string; conteudo: ReactNode }[] {
  return [
    {
      id: "ingredientes",
      titulo: "Ingredientes",
      conteudo: <p>{produto.ingredientes.join(", ")}.</p>,
    },
    {
      id: "alergenicos",
      titulo: "Alergênicos",
      conteudo: (
        <p className="font-semibold">
          {produto.alergenicos.length > 0 ? `Contém ${produto.alergenicos.join(", ").toLowerCase()}.` : "Sem alergênicos declarados."}{" "}
          <Provisorio texto="Informação ilustrativa do protótipo; confira sempre o rótulo." />
        </p>
      ),
    },
    {
      id: "preparo",
      titulo: "Como preparar",
      conteudo: (
        <ul className="list-disc space-y-1 pl-5">
          {produto.preparo.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ),
    },
    {
      id: "conservacao",
      titulo: "Conservação",
      conteudo: (
        <p>
          {produto.conservacao} <Provisorio texto="Validade e conservação ilustrativas no protótipo." />
        </p>
      ),
    },
    { id: "tabela", titulo: "Tabela nutricional", conteudo: <TabelaNutricional produto={produto} /> },
  ];
}

/** Acordeões no celular/tablet (Ingredientes aberto) e abas no desktop. */
export function DetalhesProduto({ produto }: { produto: Produto }) {
  const lista = secoes(produto);
  return (
    <>
      <Accordion multiple defaultValue={["ingredientes"]} className="lg:hidden">
        {lista.map((s) => (
          <AccordionItem key={s.id} value={s.id} className="border-linha">
            <AccordionTrigger className="min-h-12 text-base font-semibold text-tinta">{s.titulo}</AccordionTrigger>
            <AccordionContent className="text-base text-tinta">{s.conteudo}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Tabs defaultValue="ingredientes" className="hidden lg:flex">
        <TabsList className="h-auto bg-salvia-claro p-1">
          {lista.map((s) => (
            <TabsTrigger key={s.id} value={s.id} className="min-h-11 px-4 text-base data-active:bg-papel data-active:text-oliva">
              {s.titulo}
            </TabsTrigger>
          ))}
        </TabsList>
        {lista.map((s) => (
          <TabsContent key={s.id} value={s.id} className="pt-4 text-base text-tinta">
            {s.conteudo}
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}
