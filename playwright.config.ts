import { defineConfig, devices } from "@playwright/test";

const PORTA = 3200;
/** Com E2E_URL (ex.: o link da Vercel), testa o site publicado e não sobe servidor local. */
const URL_EXTERNA = process.env.E2E_URL;

/**
 * E2E contra o build de produção (`npm run build` antes). Usa o Chrome instalado na máquina.
 * Projetos: desktop, celular e "sem WebGL" (a loja tem de funcionar sem o 3D).
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: URL_EXTERNA ?? `http://localhost:${PORTA}`,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
  },
  webServer: URL_EXTERNA ? undefined : {
    command: `npx next start -p ${PORTA}`,
    url: `http://localhost:${PORTA}/cardapio`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: "desktop", testIgnore: /sem-webgl/, use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1440, height: 900 } } },
    { name: "celular", testIgnore: /sem-webgl/, use: { ...devices["Pixel 7"], channel: "chrome" } },
    {
      name: "sem-webgl",
      use: { ...devices["Desktop Chrome"], channel: "chrome", launchOptions: { args: ["--disable-webgl", "--disable-3d-apis"] } },
      testMatch: /sem-webgl/,
    },
  ],
});
