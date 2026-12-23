"use client";

import { useSyncExternalStore } from "react";
import { detectarNivel, ehToque } from "@/components/three/nivel";
import type { Nivel } from "@/components/three/store";

export interface Ambiente {
  nivel: Nivel;
  motivo: string;
  celular: boolean;
  debug: boolean;
  /** iOS exige um toque antes de liberar o giroscópio. */
  precisaPermissaoMovimento: boolean;
}

interface PermissaoOrientacao {
  requestPermission?: () => Promise<"granted" | "denied">;
}

let chave = "";
let cache: Ambiente | null = null;

function ler(): Ambiente {
  // recalcula se a query mudar (ex.: ?nivel=leve), senão devolve o mesmo objeto
  if (cache && chave === window.location.search) return cache;
  chave = window.location.search;
  const { nivel, motivo } = detectarNivel();
  cache = {
    nivel,
    motivo,
    celular: ehToque() || window.innerWidth < 768,
    debug: new URLSearchParams(chave).has("debug"),
    precisaPermissaoMovimento:
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof (DeviceOrientationEvent as unknown as PermissaoOrientacao).requestPermission === "function",
  };
  return cache;
}

const semInscricao = () => () => {};

/** Dados do aparelho: null no servidor, objeto estável no cliente (sem setState em efeito). */
export function useAmbiente(): Ambiente | null {
  return useSyncExternalStore(semInscricao, ler, () => null);
}

export async function pedirPermissaoMovimento(): Promise<boolean> {
  const pedir = (DeviceOrientationEvent as unknown as PermissaoOrientacao).requestPermission;
  if (!pedir) return true;
  return (await pedir()) === "granted";
}
