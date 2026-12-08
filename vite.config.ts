// aproveitado do refract
import { defineConfig } from "vite";
import { resolve } from "node:path";

// no github actions a base vira "/nome-do-repo/" (ver .github/workflows/deploy.yml)
// tem 2 paginas: o site (index.html) e o jogo (jogar.html)
export default defineConfig({
  base: process.env.VITE_BASE ?? "/",
  build: {
    rolldownOptions: {
      input: {
        site: resolve(import.meta.dirname, "index.html"),
        jogar: resolve(import.meta.dirname, "jogar.html"),
      },
    },
  },
});
