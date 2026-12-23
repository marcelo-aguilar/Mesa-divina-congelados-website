import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Great_Vibes, Jost } from "next/font/google";
import { Cabecalho } from "@/components/site/cabecalho";
import { Rodape } from "@/components/site/rodape";
import { AvisoCarrinho } from "@/features/carrinho/aviso-carrinho";
import { GavetaCarrinho } from "@/features/carrinho/gaveta-carrinho";
import { HidratarCarrinho } from "@/features/carrinho/hidratacao";
import { ProvedorCatalogo } from "@/features/loja/catalogo-cliente";
import { RastrearNavegacao } from "@/features/loja/navegacao";
import { getProducts } from "@/lib/dados/produtos";
import "./globals.css";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-great-vibes", display: "swap" });

const URL_SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITE),
  title: { default: "Mesa Divina Congelados", template: "%s · Mesa Divina Congelados" },
  description:
    "Congelados saudáveis feitos à mão: marmitas, caldos, salgados e doces, com opções sem glúten, sem leite e sem açúcar. São José dos Campos e Guaratinguetá.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Mesa Divina Congelados",
  },
  // Protótipo: não indexar até virar site oficial.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f4efe4",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const produtos = await getProducts();
  return (
    <html lang="pt-BR" className={`${jost.variable} ${greatVibes.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-oliva focus:px-4 focus:py-3 focus:text-creme"
        >
          Pular para o conteúdo
        </a>
        <ProvedorCatalogo produtos={produtos}>
          <HidratarCarrinho />
          <Suspense>
            <RastrearNavegacao />
          </Suspense>
          <Cabecalho />
          <main id="conteudo" className="flex-1">
            {children}
          </main>
          <Rodape />
          <GavetaCarrinho />
          <AvisoCarrinho />
        </ProvedorCatalogo>
      </body>
    </html>
  );
}
